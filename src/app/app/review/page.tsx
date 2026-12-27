'use client';
import { reviewsForLanguage } from '@/lib/curriculum/review-language';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import clsx from 'clsx';
import { Check, ExternalLink, HelpCircle, RotateCcw } from 'lucide-react';
import { getEnrichedModuleById } from '@/lib/curriculum/module-reader';
import { getProblemByProviderKey } from '@/lib/curriculum/problem-reader';
import {
  formatDifficultyLabel,
  formatModuleStatus,
  formatProblemStateLabel,
  formatRevisionPriorityLabel,
} from '@/lib/curriculum/display';
import {
  deriveProblemStates,
  getUnifiedRevisionQueue,
  getV2DsaLearnState,
  ProgressRepository,
  recordProblemAttempt,
  saveV2DsaLearnState,
  saveV2ModuleProgress,
  V2_REVISION_INTERVAL_DAYS,
} from '@/lib/db/progress-repository';
import { getChapterByLessonSlug } from '@/lib/dsa-learn/course-structure';
import { isDsaLearnPreviewEnabled } from '@/lib/feature-flags';
import { moduleForLanguage } from '@/lib/curriculum/module-language';
import { recallStep } from '@/lib/db/review-schedule';
import type {
  ConceptReview,
  ModuleProgressMapV2,
  UnifiedProblemStatus,
  UnifiedRevisionItem,
  UserProfile,
} from '@/lib/db/types';
import styles from './Review.module.scss';

type ReviewTab = 'due' | 'problems' | 'concepts' | 'upcoming';
type RecallOutcome = 'independent' | 'with_help' | 'needs_revision';

interface UpcomingDisplayItem {
  id: string;
  kindLabel: string;
  title: string;
  subtitle: string;
  scheduleLabel: string;
  href?: string;
}

const MS_PER_DAY = 24 * 60 * 60 * 1000;

function problemHref(problem: NonNullable<ReturnType<typeof getProblemByProviderKey>>) {
  return problem.domain === 'sql'
    ? '/app/subjects/sql?q=' + encodeURIComponent(problem.slug)
    : '/app/problems?problem=' + encodeURIComponent(problem.slug);
}

export default function ReviewPage() {
  const [language, setLanguage] = useState<'cpp' | 'java'>('cpp');
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [dueQueue, setDueQueue] = useState<UnifiedRevisionItem[]>([]);
  const [allLegacyReviews, setAllLegacyReviews] = useState<ConceptReview[]>([]);
  const [problemStates, setProblemStates] = useState<Record<string, UnifiedProblemStatus>>({});
  const [modulesProgress, setModulesProgress] = useState<ModuleProgressMapV2>({});

  const [activeTab, selectTab] = useState<ReviewTab>('due');
  useEffect(() => {
    const sync = () => {
      const tab = new URLSearchParams(window.location.search).get('tab');
      selectTab(tab === 'upcoming' || tab === 'concepts' || tab === 'problems' ? tab : 'due');
    };
    sync();
    window.addEventListener('popstate', sync);
    return () => window.removeEventListener('popstate', sync);
  }, []);
  function setActiveTab(tab: ReviewTab) {
    selectTab(tab);
    window.history.replaceState(null, '', tab === 'due' ? '/app/review' : '/app/review?tab=' + tab);
  }
  const [revealedMap, setRevealedMap] = useState<Record<string, boolean>>({});
  const [scratchNotes, setScratchNotes] = useState<Record<string, string>>({});

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [saveError, setSaveError] = useState('');
  const [saving, setSaving] = useState(false);
  const savingRef = useRef(false);

  const loadQueue = useCallback(async () => {
    setError('');
    try {
      const [prof, unified, legacyAll, attempts, modMap, prefs] = await Promise.all([
        ProgressRepository.getProfile(),
        getUnifiedRevisionQueue(undefined, 'local_user'),
        ProgressRepository.getDueReviews('local_user', 9999),
        ProgressRepository.getV2ProblemAttempts('local_user'),
        ProgressRepository.getV2ModulesProgress('local_user'),
        ProgressRepository.getV2Preferences('local_user'),
      ]);
      setLanguage(prefs.language);
      setProfile(prof);
      setDueQueue(reviewsForLanguage(unified, prefs.language));
      setAllLegacyReviews(prefs.language === 'cpp' ? legacyAll : []);
      setProblemStates(deriveProblemStates(attempts));
      setModulesProgress(modMap);
    } catch {
      setError('Your active-recall queue could not be loaded. Please try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadQueue();
    const onProgress = () => void loadQueue();
    window.addEventListener('foundation-progress', onProgress);
    window.addEventListener('focus', onProgress);
    return () => {
      window.removeEventListener('foundation-progress', onProgress);
      window.removeEventListener('focus', onProgress);
    };
  }, [loadQueue]);

  const currentSeq = profile ? recallStep(profile) : 1;

  const dueProblems = useMemo(
    () => dueQueue.filter(item => item.source === 'v2_problem'),
    [dueQueue]
  );

  const dueConceptsAndModules = useMemo(
    () =>
      dueQueue.filter(
        item =>
          item.source === 'v2_module' ||
          item.source === 'legacy_concept' ||
          item.source === 'v2_dsa_learn'
      ),
    [dueQueue]
  );

  const laterLegacyReviews = useMemo(
    () => allLegacyReviews.filter(r => r.next_due_day_index > currentSeq),
    [allLegacyReviews, currentSeq]
  );

  const upcomingItems = useMemo<UpcomingDisplayItem[]>(() => {
    const items: UpcomingDisplayItem[] = [];
    const nowMs = Date.now();

    for (const status of Object.values(problemStates)) {
      if (status.isRevisionDue || !status.nextRevisitAt) continue;
      const prob = getProblemByProviderKey(status.providerKey);
      items.push({
        id: `upcoming-prob:${status.providerKey}`,
        kindLabel: prob ? `${prob.domain.toUpperCase()} Problem` : 'Problem',
        title: prob?.displayTitle ?? status.providerKey,
        subtitle: `Status: ${formatProblemStateLabel(status.state)} · ${status.attemptCount} ${status.attemptCount === 1 ? 'attempt' : 'attempts'}`,
        scheduleLabel: `Next revisit ${new Date(status.nextRevisitAt).toLocaleDateString()}`,
        href: prob ? problemHref(prob) : '/app/problems',
      });
    }

    for (const modProg of Object.values(modulesProgress)) {
      if (modProg.status === 'not_started') continue;
      const anchorIso = modProg.lastStudiedAt ?? modProg.updatedAt;
      const hasReviseStep = modProg.completedSteps.some(step => /revise|recall/i.test(step));
      const intervalDays =
        modProg.status === 'mastered'
          ? modProg.completedSteps.length >= 3
            ? V2_REVISION_INTERVAL_DAYS[4]
            : V2_REVISION_INTERVAL_DAYS[3]
          : modProg.status === 'evidence_logged'
            ? hasReviseStep
              ? V2_REVISION_INTERVAL_DAYS[2]
              : V2_REVISION_INTERVAL_DAYS[1]
            : modProg.completedSteps.length >= 2
              ? V2_REVISION_INTERVAL_DAYS[1]
              : V2_REVISION_INTERVAL_DAYS[0];
      const dueMs = Date.parse(anchorIso) + intervalDays * MS_PER_DAY;
      if (dueMs <= nowMs) continue;
      const mod = moduleForLanguage(getEnrichedModuleById(modProg.moduleId), language);
      if (!mod) continue;
      items.push({
        id: `upcoming-mod:${modProg.moduleId}`,
        kindLabel: 'Module Recall',
        title: mod?.title ?? modProg.moduleId,
        subtitle: `Module status: ${formatModuleStatus(modProg.status)}`,
        scheduleLabel: `Scheduled ${new Date(dueMs).toLocaleDateString()} (every ${intervalDays} days)`,
        href: `/app/learn/module/${modProg.moduleId}`,
      });
    }

    for (const rev of laterLegacyReviews) {
      items.push({
        id: `upcoming-legacy:${rev.id}`,
        kindLabel: 'Guided Concept',
        title: rev.concept_prompt,
        subtitle: `Review ${rev.interval_step} · ${rev.latest_confidence === 'stable' ? 'Recalled independently' : 'Needs revision'}`,
        scheduleLabel: `Learning step ${rev.next_due_day_index}`,
      });
    }

    return items;
  }, [problemStates, modulesProgress, laterLegacyReviews, language]);

  const displayedDueList =
    activeTab === 'due'
      ? dueQueue
      : activeTab === 'problems'
        ? dueProblems
        : activeTab === 'concepts'
          ? dueConceptsAndModules
          : [];

  const toggleReveal = (id: string) => {
    setRevealedMap(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const handleRecordOutcome = async (item: UnifiedRevisionItem, outcome: RecallOutcome) => {
    if (savingRef.current) return;
    savingRef.current = true;
    setSaving(true);
    setSaveError('');

    try {
      const recallNote = (scratchNotes[item.id] ?? '').trim();

      if (item.source === 'v2_problem') {
        const prev = item.problemStatus;
        const status =
          outcome === 'independent'
            ? 'reattempted_independent'
            : outcome === 'with_help'
              ? 'solved_with_help'
              : 'attempted';
        const confidence =
          outcome === 'independent'
            ? 'confident'
            : outcome === 'with_help'
              ? 'ok'
              : 'needs_work';

        await recordProblemAttempt('local_user', {
          problemId: item.targetId,
          status,
          confidence,
          explanationNote:
            recallNote || prev?.latestAttempt?.explanationNote || '',
          complexityNote: prev?.latestAttempt?.complexityNote ?? '',
          edgeCasesTested: false,
          durationMinutes: 0,
        });
      } else if (item.source === 'v2_module') {
        const existing = modulesProgress[item.targetId];
        const nowIso = new Date().toISOString();
        const existingSteps = existing?.completedSteps ?? [];
        const nextSteps =
          outcome === 'independent'
            ? Array.from(new Set([...existingSteps, 'recall', 'revise']))
            : outcome === 'with_help'
              ? Array.from(new Set([...existingSteps, 'recall']))
              : existingSteps;

        const nextStatus =
          outcome === 'independent'
            ? existing?.status === 'mastered'
              ? 'mastered'
              : 'evidence_logged'
            : outcome === 'needs_revision' && existing?.status === 'mastered'
              ? 'evidence_logged'
              : existing?.status ?? 'in_progress';

        await saveV2ModuleProgress('local_user', {
          moduleId: item.targetId,
          status: nextStatus,
          completedSteps: nextSteps,
          notes: recallNote
            ? [existing?.notes, `Recall (${nowIso.slice(0, 10)}): ${recallNote}`]
                .filter(Boolean)
                .join('\n')
            : existing?.notes,
          lastStudiedAt: nowIso,
        });
      } else if (item.source === 'legacy_concept' && item.legacyReview) {
        const rating = outcome === 'independent' ? 'stable' : 'needs_work';
        await ProgressRepository.recordReviewAttempt('local_user', item.legacyReview.id, rating);
      } else if (item.source === 'v2_dsa_learn') {
        const currentDsa = await getV2DsaLearnState('local_user');
        const existingNote = currentDsa.notesBySlug[item.targetId];
        const prevStep = existingNote?.reviewIntervalStep ?? 0;
        const nextStep =
          outcome === 'independent'
            ? Math.min(V2_REVISION_INTERVAL_DAYS.length - 1, prevStep + 1)
            : outcome === 'with_help'
              ? prevStep
              : 0;
        const nextDays = V2_REVISION_INTERVAL_DAYS[nextStep] ?? 1;
        const nowIso = new Date().toISOString();
        const nextReviewAt = new Date(Date.now() + nextDays * MS_PER_DAY).toISOString();
        const updatedText = recallNote
          ? [existingNote?.text, `Recall (${nowIso.slice(0, 10)}): ${recallNote}`]
              .filter(Boolean)
              .join('\n')
          : existingNote?.text ?? '';

        await saveV2DsaLearnState('local_user', {
          notesBySlug: {
            ...currentDsa.notesBySlug,
            [item.targetId]: {
              text: updatedText,
              reviewQueued: true,
              reviewIntervalStep: nextStep,
              lastReviewedAt: nowIso,
              nextReviewAt,
              updatedAt: nowIso,
            },
          },
        });
      }

      setScratchNotes(prev => ({ ...prev, [item.id]: '' }));
      setRevealedMap(prev => {
        const next = { ...prev };
        delete next[item.id];
        return next;
      });
      await loadQueue();
    } catch {
      setSaveError('Your recall outcome could not be saved. Try again.');
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  };

  return (
    <>
      <div className={styles.headerArea}>
        <h1 className={styles.title}>Review</h1>
        <p className={styles.subtitle}>Try answering from memory before you check your notes.</p>
      </div>

      <div className={styles.summaryBar}>
        <div className={styles.summaryMetrics}>
          <div data-due={dueQueue.length}>
            <span>Due Now</span>
            <strong>{loading ? '—' : dueQueue.length}</strong>
          </div>
          <div>
            <span>Problems</span>
            <strong>{loading ? '—' : dueProblems.length}</strong>
          </div>
          <div>
            <span>Concepts & Modules</span>
            <strong>{loading ? '—' : dueConceptsAndModules.length}</strong>
          </div>
          <div>
            <span>Upcoming</span>
            <strong>{loading ? '—' : upcomingItems.length}</strong>
          </div>
        </div>
        <Link href="/app/problems" className="buttonSecondary">
          Practise algorithms
        </Link>
      </div>

      {saveError && (
        <p role="alert" className={styles.errorBox}>
          {saveError}
        </p>
      )}
      {error && (
        <div role="alert" className={styles.errorBox}>
          <span>{error}</span>
          <button type="button" className="buttonSecondary" onClick={() => void loadQueue()}>
            Try again
          </button>
        </div>
      )}

      <div className={styles.tabsRow} role="tablist" aria-label="Revision queue filters">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'due'}
          className={clsx(styles.tabBtn, activeTab === 'due' && styles.active)}
          onClick={() => setActiveTab('due')}
        >
          Due Now ({dueQueue.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'problems'}
          className={clsx(styles.tabBtn, activeTab === 'problems' && styles.active)}
          onClick={() => setActiveTab('problems')}
        >
          Problems ({dueProblems.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'concepts'}
          className={clsx(styles.tabBtn, activeTab === 'concepts' && styles.active)}
          onClick={() => setActiveTab('concepts')}
        >
          Concepts & Modules ({dueConceptsAndModules.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'upcoming'}
          className={clsx(styles.tabBtn, activeTab === 'upcoming' && styles.active)}
          onClick={() => setActiveTab('upcoming')}
        >
          Upcoming ({upcomingItems.length})
        </button>
      </div>

      {loading ? (
        <p role="status">Opening your unified recall queue…</p>
      ) : error ? null : activeTab === 'upcoming' ? (
        upcomingItems.length === 0 ? (
          <div className={styles.emptyState}>
            <h2>Nothing scheduled ahead yet</h2>
            <p>
              Log a problem attempt, study a module, or complete a guided lesson to schedule spaced
              active recall.
            </p>
            <div className={styles.emptyActions}>
              <Link href="/app/subjects" className="buttonPrimary">
                Explore modules & problems
              </Link>
              <Link href="/app/today" className="buttonSecondary">
                Back to Today
              </Link>
            </div>
          </div>
        ) : (
          <>
            {laterLegacyReviews.length > 0 && (
              <div className={styles.summaryBar}>
                <span className={styles.promptDetail} style={{ marginBottom: 0 }}>
                  {laterLegacyReviews.length} guided concept(s) queued for upcoming learning steps.
                </span>
                <button
                  type="button"
                  className="buttonSecondary"
                  disabled={saving}
                  onClick={async () => {
                    if (savingRef.current) return;
                    savingRef.current = true;
                    setSaving(true);
                    setSaveError('');
                    try {
                      await ProgressRepository.startNextRecallSession();
                      setActiveTab('due');
                      setRevealedMap({});
                      await loadQueue();
                    } catch {
                      setSaveError(
                        'The next set could not be opened. Your ratings are saved; try again.'
                      );
                    } finally {
                      savingRef.current = false;
                      setSaving(false);
                    }
                  }}
                >
                  Practice next guided set
                </button>
              </div>
            )}
            <div className={styles.flashcardGrid}>
              {upcomingItems.map(item => (
                <article key={item.id} className={styles.card}>
                  <div className={styles.cardHeader}>
                    <span className={styles.intervalBadge}>{item.kindLabel}</span>
                    <span className={styles.monoMeta}>{item.scheduleLabel}</span>
                  </div>
                  <div className={styles.prompt}>{item.title}</div>
                  <p className={styles.previewNote}>{item.subtitle}</p>
                  {item.href && (
                    <div className={styles.buttonRow}>
                      <Link href={item.href} className="buttonSecondary">
                        {item.id.startsWith('upcoming-prob:') ? 'Try problem again' : 'Open module'}
                      </Link>
                    </div>
                  )}
                </article>
              ))}
            </div>
          </>
        )
      ) : displayedDueList.length === 0 ? (
        <div className={styles.emptyState}>
          <h2>{upcomingItems.length > 0 ? 'All caught up for now.' : 'Nothing to review yet'}</h2>
          <p>
            {upcomingItems.length > 0
              ? 'No items in this view are due right now. Check Upcoming to preview scheduled intervals.'
              : 'Complete a lesson or try a practice problem. When it’s time to review, your questions will appear here.'}
          </p>
          <div className={styles.emptyActions}>
            {laterLegacyReviews.length > 0 && (
              <button
                type="button"
                className="buttonPrimary"
                disabled={saving}
                onClick={async () => {
                  if (savingRef.current) return;
                  savingRef.current = true;
                  setSaving(true);
                  setSaveError('');
                  try {
                    await ProgressRepository.startNextRecallSession();
                    setActiveTab('due');
                    setRevealedMap({});
                    await loadQueue();
                  } catch {
                    setSaveError(
                      'The next set could not be opened. Your ratings are saved; try again.'
                    );
                  } finally {
                    savingRef.current = false;
                    setSaving(false);
                  }
                }}
              >
                Practice next guided set
              </button>
            )}
            <Link href="/app/flashcards" className="buttonPrimary">Study flashcards</Link>
            <Link href="/app/today" className="buttonSecondary">
              Back to Today
            </Link>
          </div>
        </div>
      ) : (
        <div className={styles.flashcardGrid}>
          {displayedDueList.map(item => {
            const isRevealed = !!revealedMap[item.id];
            const prob =
              item.source === 'v2_problem' ? getProblemByProviderKey(item.targetId) : undefined;
            const mod =
              item.source === 'v2_module' ? moduleForLanguage(getEnrichedModuleById(item.targetId), language) : undefined;

            const dsaLearnCh =
              item.source === 'v2_dsa_learn' ? getChapterByLessonSlug(item.targetId) : undefined;

            const badgeLabel =
              item.source === 'v2_problem'
                ? prob
                  ? `${prob.domain.toUpperCase()} · ${formatDifficultyLabel(prob.difficulty)}`
                  : 'Problem Revisit'
                : item.source === 'v2_module'
                  ? 'Module Active Recall'
                  : item.source === 'v2_dsa_learn'
                    ? `DSA Learn · Ch ${dsaLearnCh?.code ?? '00'}`
                    : `Guided Step ${item.legacyReview?.interval_step ?? 1}`;

            const cardTitle =
              item.source === 'v2_problem'
                ? prob?.displayTitle ?? item.title
                : item.source === 'v2_module'
                  ? mod?.title ?? item.title
                  : item.source === 'v2_dsa_learn'
                    ? dsaLearnCh
                      ? `${dsaLearnCh.title} (${item.targetId})`
                      : item.targetId
                    : item.title;

            return (
              <article key={item.id} className={styles.card}>
                <div className={styles.cardHeader}>
                  <div className={styles.badgeGroup}>
                    <span className={styles.intervalBadge} data-difficulty={prob?.difficulty}>{badgeLabel}</span>
                    <span
                      className={clsx(
                        styles.priorityBadge,
                        item.priority === 'high' && styles.priorityHigh,
                        item.priority === 'medium' && styles.priorityMedium
                      )}
                    >
                      {formatRevisionPriorityLabel(item.priority)}
                    </span>
                  </div>
                  <span className={styles.monoMeta}>
                    {item.dueAt ? `Due ${new Date(item.dueAt).toLocaleDateString()}` : `Step ${item.dueDayIndex}`}
                  </span>
                </div>

                <h2 className={styles.prompt}>{cardTitle}</h2>

                {item.source === 'v2_problem' && (
                  <p className={styles.promptDetail}>
                    Try recalling the invariant, edge cases, and time/space complexity before
                    revealing your prior notes. <Link className={styles.extLink} href={prob ? problemHref(prob) : '/app/problems'}>Try problem again →</Link>
                  </p>
                )}

                {item.source === 'v2_module' && mod && (
                  <p className={styles.promptDetail}>
                    {mod.recallPrompts[0]?.prompt ??
                      `Explain ${mod.title} from a blank page and verify: ${mod.completionEvidence}`}
                  </p>
                )}

                <label className={styles.promptDetail} htmlFor={`recall-note-${item.id}`}>
                  {item.source === 'legacy_concept' ? 'Scratchpad · cleared after rating'
                    : item.source === 'v2_problem' ? 'Optional · replaces your explanation when rated'
                    : 'Optional · added to your module notes when rated'}
                </label>
                <textarea
                  id={`recall-note-${item.id}`}
                  className={styles.recallInput}
                  placeholder="Try recalling before revealing: jot the key invariant, edge case, or concept from memory…"
                  value={scratchNotes[item.id] ?? ''}
                  onChange={e =>
                    setScratchNotes(prev => ({ ...prev, [item.id]: e.target.value }))
                  }
                />

                {isRevealed ? (
                  <div className={styles.answerBlock}>
                    {item.source === 'v2_problem' && (
                      <div className={styles.answerList}>
                        <p>
                          <strong>Saved explanation:</strong>{' '}
                          {item.problemStatus?.latestAttempt?.explanationNote ||
                            'No explanation note logged on prior attempt.'}
                        </p>
                        <p>
                          <strong>Saved complexity:</strong>{' '}
                          {item.problemStatus?.latestAttempt?.complexityNote || 'Not logged yet.'}
                        </p>
                        {prob && (
                          <div className={styles.linkRow}>
                            <a
                              href={prob.urls.leetcode}
                              target="_blank"
                              rel="noopener noreferrer"
                              className={styles.extLink}
                            >
                              <span>LeetCode</span>
                              <ExternalLink size={12} aria-hidden="true" />
                            </a>
                            {prob.urls.algomasterExplanation && (
                              <a
                                href={prob.urls.algomasterExplanation}
                                target="_blank"
                                rel="noopener noreferrer"
                                className={styles.extLink}
                              >
                                <span>AlgoMaster Guide</span>
                                <ExternalLink size={12} aria-hidden="true" />
                              </a>
                            )}
                          </div>
                        )}
                      </div>
                    )}

                    {item.source === 'v2_module' && mod && (
                      <div className={styles.answerList}>
                        {mod.recallPrompts.length > 0 ? (
                          mod.recallPrompts.map((rp, idx) => (
                            <div key={idx}>
                              <p>
                                <strong>Q{idx + 1}:</strong> {rp.prompt}
                              </p>
                              <p>{rp.answer}</p>
                            </div>
                          ))
                        ) : (
                          <p>
                            <strong>Completion evidence:</strong> {mod.completionEvidence}
                          </p>
                        )}
                        <div className={styles.linkRow}>
                          <Link href={`/app/learn/module/${mod.id}`} className={styles.extLink}>
                            <span>Open module</span>
                          </Link>
                        </div>
                      </div>
                    )}

                    {item.source === 'legacy_concept' && (
                      <p>{item.legacyReview?.concept_answer}</p>
                    )}

                    {item.source === 'v2_dsa_learn' && (
                      <div className={styles.answerList}>
                        <p>
                          <strong>Saved lesson notes:</strong>{' '}
                          {item.dsaLearnNote?.text?.trim() || 'No note body yet.'}
                        </p>
                        <div className={styles.linkRow}>
                          <Link
                            href={`/app/subjects/dsa/learn/${item.targetId}`}
                            className={styles.extLink}
                          >
                            <span>Open DSA Learn lesson</span>
                          </Link>
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <button
                    type="button"
                    className="buttonTertiary"
                    onClick={() => toggleReveal(item.id)}
                    style={{ alignSelf: 'flex-start', padding: '6px 0', marginBottom: '12px' }}
                  >
                    <HelpCircle size={14} aria-hidden="true" />
                    <span>Reveal prompt notes / explanation</span>
                  </button>
                )}

                {isRevealed && (
                  <div className={styles.buttonRow}>
                    <button
                      type="button"
                      className="buttonSecondary"
                      data-tone-state="revision"
                      disabled={saving}
                      onClick={() => void handleRecordOutcome(item, 'needs_revision')}
                    >
                      <RotateCcw size={13} aria-hidden="true" />
                      <span>Needs revision</span>
                    </button>
                    {item.source !== 'legacy_concept' && <button
                      type="button"
                      className="buttonSecondary"
                      disabled={saving}
                      onClick={() => void handleRecordOutcome(item, 'with_help')}
                    >
                      <span>{item.source === 'v2_problem' ? 'Solved with help' : 'Needed a hint'}</span>
                    </button>}
                    <button
                      type="button"
                      className="buttonPrimary"
                      disabled={saving}
                      onClick={() => void handleRecordOutcome(item, 'independent')}
                    >
                      <Check size={14} aria-hidden="true" />
                      <span>{item.source === 'v2_problem' ? 'Solved independently' : 'Recalled independently'}</span>
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </>
  );
}

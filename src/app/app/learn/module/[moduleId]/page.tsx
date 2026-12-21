'use client';

import React, { use, useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  CheckCircle2,
  Clock,
  RotateCcw,
} from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { WorkspaceSkeleton } from '@/components/ui/WorkspaceSkeleton';
import { ProblemPracticeList } from '@/components/learn/ProblemPracticeList';
import {
  getEnrichedModuleById,
  getProblemsForModule,
  getResourcesForModule,
  type EnrichedResource,
  type LearningFlowStepId,
} from '@/lib/curriculum/catalog-enriched';
import {
  deferOrSkipScheduleItem,
  getV2ModulesProgress,
  getV2Preferences,
  saveV2ModuleProgress,
  toggleModuleStep,
} from '@/lib/db/progress-repository';
import type {
  ModuleProgressMapV2,
  ModuleProgressV2,
  SchedulePreferencesV2,
} from '@/lib/db/types';
import styles from './ModuleLearn.module.scss';

interface PageProps {
  params: Promise<{
    moduleId: string;
  }>;
}

const ACCESS_LABELS: Record<string, string> = {
  free_reference: 'Free official docs / reference',
  free_text_paid_extras: 'Free text (optional paid extras)',
  free_sheet_paid_extras: 'Free sheet (optional extras)',
  account_free: 'Free account required',
  mixed_or_unconfirmed: 'Mixed raw access — free fallback attached',
};

const STATUS_LABELS: Record<ModuleProgressV2['status'], string> = {
  not_started: 'Not started',
  in_progress: 'In progress',
  evidence_logged: 'Evidence logged',
  mastered: 'Mastered',
};

function isJavaResource(res: EnrichedResource): boolean {
  const hay = `${res.id} ${res.title} ${res.url}`.toLowerCase();
  return (
    res.id.startsWith('java-') ||
    res.id.startsWith('res-devjava') ||
    res.id.startsWith('res-oracle-java') ||
    res.id.startsWith('res-oracle-jdk') ||
    hay.includes('dev.java') ||
    hay.includes('am-java')
  );
}

function isCppResource(res: EnrichedResource): boolean {
  const hay = `${res.id} ${res.title} ${res.url}`.toLowerCase();
  return (
    res.id.startsWith('cpp-') ||
    res.id.includes('learncpp') ||
    res.id === 'am-cpp' ||
    hay.includes('learncpp.com')
  );
}

function partitionResourcesByLanguage(
  resources: readonly EnrichedResource[],
  language: SchedulePreferencesV2['language']
): {
  recommended: EnrichedResource[];
  otherTrack: EnrichedResource[];
} {
  const recommended: EnrichedResource[] = [];
  const otherTrack: EnrichedResource[] = [];

  for (const res of resources) {
    if (language === 'cpp' && isJavaResource(res)) {
      otherTrack.push(res);
    } else if (language === 'java' && isCppResource(res)) {
      otherTrack.push(res);
    } else {
      recommended.push(res);
    }
  }

  return { recommended, otherTrack };
}

function formatAccessLabel(res: EnrichedResource): string {
  if (res.isFreeFallback) return 'Free official docs / verified fallback';
  return ACCESS_LABELS[res.access] ?? 'Verified resource';
}

export default function ModuleLearnPage({ params }: PageProps) {
  const { moduleId } = use(params);
  const decodedId = decodeURIComponent(moduleId);
  const mod = useMemo(() => getEnrichedModuleById(decodedId), [decodedId]);
  const resourceBundle = useMemo(() => getResourcesForModule(decodedId), [decodedId]);
  const moduleProblems = useMemo(() => getProblemsForModule(decodedId), [decodedId]);

  const [prefs, setPrefs] = useState<SchedulePreferencesV2 | null>(null);
  const [modulesMap, setModulesMap] = useState<ModuleProgressMapV2>({});
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [activeStep, setActiveStep] = useState<LearningFlowStepId>('learn');
  const [checkedUnderstanding, setCheckedUnderstanding] = useState<Record<number, boolean>>({});
  const [revealedAnswers, setRevealedAnswers] = useState<Record<number, boolean>>({});
  const [recallDrafts, setRecallDrafts] = useState<Record<number, string>>({});

  const [evidenceNote, setEvidenceNote] = useState('');
  const [notes, setNotes] = useState('');
  const [timeSpentInput, setTimeSpentInput] = useState('0');
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    try {
      const [loadedPrefs, loadedModules] = await Promise.all([
        getV2Preferences(),
        getV2ModulesProgress(),
      ]);
      setPrefs(loadedPrefs);
      setModulesMap(loadedModules);
      const current = loadedModules[decodedId];
      if (current) {
        setEvidenceNote(current.evidenceNote ?? '');
        setNotes(current.notes ?? '');
        setTimeSpentInput(String(current.timeSpentMinutes ?? 0));
      } else {
        setEvidenceNote('');
        setNotes('');
        setTimeSpentInput('0');
      }
      setLoadError(null);
    } catch {
      setLoadError('Your module progress could not be loaded from browser storage.');
    } finally {
      setLoading(false);
    }
  }, [decodedId]);

  useEffect(() => {
    setLoading(true);
    void loadData();
    const refresh = () => {
      void loadData();
    };
    window.addEventListener('foundation-progress', refresh);
    window.addEventListener('storage', refresh);
    return () => {
      window.removeEventListener('foundation-progress', refresh);
      window.removeEventListener('storage', refresh);
    };
  }, [loadData]);

  const moduleProgress: ModuleProgressV2 | undefined = modulesMap[decodedId];
  const completedSteps = useMemo(
    () => new Set(moduleProgress?.completedSteps ?? []),
    [moduleProgress]
  );

  const currentStatus: ModuleProgressV2['status'] = moduleProgress?.status ?? 'not_started';

  const language = prefs?.language ?? 'cpp';
  const backend = prefs?.backend ?? 'fastapi';

  const trackMismatchNote = useMemo(() => {
    if (!mod) return null;
    if (mod.path === 'java_only' && language === 'cpp') {
      return 'Note: This module is part of the Java track while your active language is C++. You can still read it without changing your active track.';
    }
    if (mod.path === 'python_fastapi' && backend === 'spring') {
      return 'Note: This module covers Python / FastAPI while your active backend track is Java Spring Boot.';
    }
    if (mod.path === 'java_spring' && backend === 'fastapi') {
      return 'Note: This module covers Java Spring Boot while your active backend track is Python FastAPI.';
    }
    return null;
  }, [mod, language, backend]);

  const partitionedPrimaryAndAlt = useMemo(() => {
    if (!resourceBundle) return { recommended: [], otherTrack: [] };
    return partitionResourcesByLanguage(
      [...resourceBundle.primary, ...resourceBundle.alternative],
      language
    );
  }, [resourceBundle, language]);

  const partitionedFallbacks = useMemo(() => {
    if (!resourceBundle) return { recommended: [], otherTrack: [] };
    return partitionResourcesByLanguage(resourceBundle.freeFallbacks, language);
  }, [resourceBundle, language]);

  if (loading) {
    return (
      <AppShell>
        <WorkspaceSkeleton />
      </AppShell>
    );
  }

  if (loadError) {
    return (
      <AppShell>
        <div className={styles.page}>
          <section className={styles.emptyCard} role="alert">
            <h1>Module workspace unavailable</h1>
            <p>{loadError} Your saved data has not been cleared.</p>
            <button type="button" className="buttonPrimary" onClick={() => void loadData()}>
              Try again
            </button>
          </section>
        </div>
      </AppShell>
    );
  }

  if (!mod) {
    return (
      <AppShell>
        <div className={styles.page}>
          <section className={styles.emptyCard}>
            <h1>Module not found</h1>
            <p>
              We couldn’t find a curriculum module matching <code>{decodedId}</code>.
            </p>
            <div className={styles.navGroup}>
              <Link href="/app/subjects" className="buttonPrimary">
                Browse courses &amp; modules
              </Link>
              <Link href="/app/today" className="buttonSecondary">
                Back to Today
              </Link>
            </div>
          </section>
        </div>
      </AppShell>
    );
  }

  const flowSteps = mod.flowSteps;
  const activeFlowIndex = Math.max(
    0,
    flowSteps.findIndex((s) => s.step === activeStep)
  );
  const currentFlow = flowSteps[activeFlowIndex] ?? flowSteps[0];

  const handleToggleStep = async (stepId: LearningFlowStepId) => {
    setBusy(true);
    setFeedback(null);
    setActionError(null);
    try {
      const nextCompleted = !completedSteps.has(stepId);
      const parsedMinutes = Math.max(0, Math.min(10080, Number(timeSpentInput) || 0));
      await toggleModuleStep(mod.id, stepId, {
        completed: nextCompleted,
        evidenceNote: evidenceNote.trim() || undefined,
        notes: notes.trim() || undefined,
        timeSpentMinutes: parsedMinutes,
      });
      await loadData();
      setFeedback(
        nextCompleted
          ? `Step "${stepId}" marked complete.`
          : `Step "${stepId}" reopened.`
      );
    } catch {
      setActionError('Could not update step progress. Check browser storage and try again.');
    } finally {
      setBusy(false);
    }
  };

  const handleSaveNotesAndEvidence = async (
    targetStatus?: ModuleProgressV2['status']
  ) => {
    setBusy(true);
    setFeedback(null);
    setActionError(null);
    try {
      const nextStatus = targetStatus ?? (currentStatus === 'not_started' ? 'in_progress' : currentStatus);
      const hasEvidence =
        (moduleProgress?.completedSteps.length ?? 0) > 0 || evidenceNote.trim().length > 0;
      if ((nextStatus === 'evidence_logged' || nextStatus === 'mastered') && !hasEvidence) {
        setActionError(
          'Complete at least one learning step or write an evidence note before marking this module complete or mastered.'
        );
        setBusy(false);
        return;
      }
      const parsedMinutes = Math.max(0, Math.min(10080, Number(timeSpentInput) || 0));
      await saveV2ModuleProgress({
        moduleId: mod.id,
        status: nextStatus,
        completedSteps: moduleProgress?.completedSteps ?? [],
        evidenceNote: evidenceNote.trim(),
        notes: notes.trim(),
        timeSpentMinutes: parsedMinutes,
        lastStudiedAt: new Date().toISOString(),
      });
      await loadData();
      setFeedback(
        targetStatus
          ? `Module status updated to ${STATUS_LABELS[nextStatus]}.`
          : 'Notes and completion evidence saved.'
      );
    } catch (caught) {
      setActionError(
        caught instanceof Error
          ? caught.message
          : 'Could not save module progress. Check browser storage and try again.'
      );
    } finally {
      setBusy(false);
    }
  };

  const handleDeferToday = async () => {
    setBusy(true);
    setFeedback(null);
    setActionError(null);
    try {
      const tomorrow = new Date(Date.now() + 86_400_000).toISOString().slice(0, 10);
      await deferOrSkipScheduleItem({
        itemId: mod.id,
        action: 'defer',
        originalDate: new Date().toISOString().slice(0, 10),
        deferredToDate: tomorrow,
        reason: 'Deferred from module workspace',
      });
      setFeedback(`Deferred "${mod.title}" to tomorrow (${tomorrow}) without penalty.`);
    } catch {
      setActionError('Could not defer this module right now.');
    } finally {
      setBusy(false);
    }
  };

  const weekLabel =
    mod.weekRange[0] === mod.weekRange[1]
      ? `Week ${mod.weekRange[0]}`
      : `Weeks ${mod.weekRange[0]}–${mod.weekRange[1]}`;

  return (
    <AppShell>
      <div className={styles.page}>
        <nav className={styles.topNav} aria-label="Module navigation">
          <div className={styles.backLinks}>
            <Link href="/app/today" className={styles.backLink}>
              <ArrowLeft size={14} aria-hidden="true" />
              <span>Back to Today</span>
            </Link>
            <Link href="/app/subjects" className={styles.backLink}>
              <span>All courses &amp; modules</span>
            </Link>
          </div>
          <button
            type="button"
            className="buttonTertiary"
            disabled={busy}
            onClick={() => void handleDeferToday()}
          >
            Defer to tomorrow
          </button>
        </nav>

        <header className={styles.headerCard}>
          <div className={styles.headerMeta}>
            <div className={styles.metaPills}>
              <span className={styles.pill}>{mod.track}</span>
              <span className={styles.pill}>{weekLabel}</span>
              <span className={styles.pill}>
                <Clock size={12} aria-hidden="true" /> ~{mod.estimatedMinutes} min
              </span>
              <span className={styles.pill}>{mod.priority}</span>
            </div>
            <span className={styles.statusPill} data-status={currentStatus}>
              {STATUS_LABELS[currentStatus]}
            </span>
          </div>

          <h1 className={styles.title}>{mod.title}</h1>

          <ul className={styles.goalsList}>
            {mod.learningGoals.map((goal) => (
              <li key={goal}>{goal}</li>
            ))}
          </ul>

          {mod.prerequisiteModuleIds.length > 0 && (
            <div className={styles.prereqBar}>
              <span>Prerequisites:</span>
              {mod.prerequisiteModuleIds.map((pid) => {
                const prereqMod = getEnrichedModuleById(pid);
                const prereqStatus = modulesMap[pid]?.status;
                const isDone =
                  prereqStatus === 'evidence_logged' || prereqStatus === 'mastered';
                return (
                  <Link
                    key={pid}
                    href={`/app/learn/module/${encodeURIComponent(pid)}`}
                    className={styles.prereqChip}
                    data-done={isDone ? 'true' : 'false'}
                  >
                    {isDone && <Check size={12} aria-hidden="true" />}
                    <span>{prereqMod ? prereqMod.title : pid}</span>
                  </Link>
                );
              })}
            </div>
          )}
        </header>

        {trackMismatchNote && (
          <div className={styles.trackBanner} role="note">
            {trackMismatchNote}
          </div>
        )}

        <div className={styles.stepper} role="tablist" aria-label="Module learning flow">
          {flowSteps.map((step) => {
            const isSelected = step.step === activeStep;
            const isDone = completedSteps.has(step.step);
            return (
              <button
                key={step.step}
                type="button"
                role="tab"
                id={`tab-${step.step}`}
                aria-selected={isSelected}
                aria-controls={`panel-${step.step}`}
                data-completed={isDone ? 'true' : 'false'}
                className={styles.stepTab}
                onClick={() => setActiveStep(step.step)}
              >
                <span className={styles.stepTabTop}>
                  <span>
                    0{step.order} · ~{step.suggestedMinutes}m
                  </span>
                  {isDone && (
                    <CheckCircle2
                      size={14}
                      className={styles.stepDoneIcon}
                      aria-label="Completed"
                    />
                  )}
                </span>
                <span className={styles.stepTitle}>{step.title}</span>
              </button>
            );
          })}
        </div>

        <section
          className={styles.stepPanel}
          role="tabpanel"
          id={`panel-${currentFlow.step}`}
          aria-labelledby={`tab-${currentFlow.step}`}
        >
          <div className={styles.stepHeader}>
            <div>
              <h2>
                Step {currentFlow.order}: {currentFlow.title}
              </h2>
              <p>{currentFlow.guidance}</p>
            </div>
            <span className={styles.pill}>
              <Clock size={12} aria-hidden="true" /> ~{currentFlow.suggestedMinutes} min suggested
            </span>
          </div>

          {activeStep === 'learn' && (
            <>
              <p className={styles.resourceNote}>
                Active track: <strong>{language === 'cpp' ? 'C++' : 'Java'}</strong> ·{' '}
                <strong>{backend === 'fastapi' ? 'Python FastAPI' : 'Java Spring Boot'}</strong>.
                Opening an external resource never auto-completes this step.
              </p>

              {partitionedPrimaryAndAlt.recommended.length > 0 && (
                <div className={styles.sectionBlock}>
                  <h3>Primary &amp; alternative resources</h3>
                  <div className={styles.resourceGrid}>
                    {partitionedPrimaryAndAlt.recommended.map((res) => (
                      <ResourceCard key={res.id} resource={res} />
                    ))}
                  </div>
                </div>
              )}

              {partitionedFallbacks.recommended.length > 0 && (
                <div className={styles.sectionBlock}>
                  <h3>Verified free official docs &amp; fallbacks</h3>
                  <div className={styles.resourceGrid}>
                    {partitionedFallbacks.recommended.map((res) => (
                      <ResourceCard key={res.id} resource={res} />
                    ))}
                  </div>
                </div>
              )}

              {(partitionedPrimaryAndAlt.otherTrack.length > 0 ||
                partitionedFallbacks.otherTrack.length > 0) && (
                <details className={styles.disclosure}>
                  <summary>
                    Other language track resources (
                    {language === 'cpp' ? 'Java' : 'C++'}) —{' '}
                    {partitionedPrimaryAndAlt.otherTrack.length +
                      partitionedFallbacks.otherTrack.length}
                  </summary>
                  <div className={styles.resourceGrid} style={{ marginTop: '12px' }}>
                    {[
                      ...partitionedPrimaryAndAlt.otherTrack,
                      ...partitionedFallbacks.otherTrack,
                    ].map((res) => (
                      <ResourceCard key={res.id} resource={res} />
                    ))}
                  </div>
                </details>
              )}
            </>
          )}

          {activeStep === 'understand' && (
            <div className={styles.sectionBlock}>
              <h3>Check your understanding before coding</h3>
              <p className={styles.resourceNote}>
                Trace a small example by hand and confirm each point below in your own words.
              </p>
              <div className={styles.checkList}>
                {mod.understandingChecks.map((check, idx) => (
                  <label key={check} className={styles.checkItem}>
                    <input
                      type="checkbox"
                      checked={Boolean(checkedUnderstanding[idx])}
                      onChange={(e) =>
                        setCheckedUnderstanding((prev) => ({
                          ...prev,
                          [idx]: e.target.checked,
                        }))
                      }
                    />
                    <span>{check}</span>
                  </label>
                ))}
              </div>
            </div>
          )}

          {activeStep === 'implement' && (
            <>
              <div className={styles.sectionBlock}>
                <h3>Original hands-on exercise</h3>
                {mod.exercises.length > 0 ? (
                  mod.exercises.map((ex, idx) => (
                    <article key={idx} className={styles.exerciseCard}>
                      <h4>Exercise {mod.exercises.length > 1 ? idx + 1 : ''}</h4>
                      <p>{ex.prompt}</p>
                      <p>
                        <strong>How to verify:</strong> {ex.checks}
                      </p>
                      {ex.hint && (
                        <details className={styles.disclosure}>
                          <summary>Need a hint?</summary>
                          <p style={{ marginTop: '8px' }}>{ex.hint}</p>
                        </details>
                      )}
                    </article>
                  ))
                ) : (
                  <article className={styles.exerciseCard}>
                    <h4>Completion evidence target</h4>
                    <p>{mod.completionEvidence}</p>
                  </article>
                )}
              </div>

              <div className={styles.formGrid}>
                <div className={styles.field}>
                  <label htmlFor="module-evidence-note">
                    Completion evidence (repo link, approach summary, or edge cases verified)
                  </label>
                  <textarea
                    id="module-evidence-note"
                    placeholder="What did you build, test, or verify independently?"
                    value={evidenceNote}
                    onChange={(e) => setEvidenceNote(e.target.value)}
                  />
                </div>

                <div className={styles.field}>
                  <label htmlFor="module-personal-notes">Personal study notes</label>
                  <textarea
                    id="module-personal-notes"
                    placeholder="Key pitfalls, commands, complexity notes, or questions to revisit..."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                  />
                </div>

                <div className={styles.field} style={{ maxWidth: '220px' }}>
                  <label htmlFor="module-time-spent">Total minutes studied</label>
                  <input
                    id="module-time-spent"
                    type="number"
                    min={0}
                    max={10080}
                    value={timeSpentInput}
                    onChange={(e) => setTimeSpentInput(e.target.value)}
                  />
                </div>

                <div>
                  <button
                    type="button"
                    className="buttonSecondary"
                    disabled={busy}
                    onClick={() => void handleSaveNotesAndEvidence()}
                  >
                    Save notes &amp; evidence
                  </button>
                </div>
              </div>
            </>
          )}

          {activeStep === 'practise' && (
            <div className={styles.sectionBlock}>
              {moduleProblems.length > 0 ? (
                <>
                  {mod.recommendedProblemCount !== null && (
                    <p className={styles.resourceNote}>
                      Recommended core target: <strong>{mod.recommendedProblemCount}</strong>{' '}
                      problems. Stretch problems are optional once your core pattern feels solid.
                    </p>
                  )}
                  <ProblemPracticeList
                    problems={moduleProblems}
                    onAttemptRecorded={() => void loadData()}
                  />
                </>
              ) : (
                <article className={styles.exerciseCard}>
                  <h4>Session practice plan</h4>
                  <ul className={styles.goalsList}>
                    {mod.sessionSteps.map((s) => (
                      <li key={s}>{s}</li>
                    ))}
                  </ul>
                  <p>
                    <strong>Evidence check:</strong> {mod.completionEvidence}
                  </p>
                  <div className={styles.navGroup}>
                    <Link href="/app/projects" className="buttonSecondary">
                      Open project milestones
                    </Link>
                  </div>
                </article>
              )}
            </div>
          )}

          {activeStep === 'recall' && (
            <div className={styles.sectionBlock}>
              <h3>Active recall from memory</h3>
              <p className={styles.resourceNote}>
                Answer each prompt in your own words before revealing the reference answer.
              </p>
              {mod.recallPrompts.length > 0 ? (
                mod.recallPrompts.map((item, idx) => (
                  <article key={item.prompt} className={styles.recallCard}>
                    <h4>{item.prompt}</h4>
                    <div className={styles.field}>
                      <label htmlFor={`recall-draft-${idx}`} className="sr-only">
                        Your recall answer for {item.prompt}
                      </label>
                      <textarea
                        id={`recall-draft-${idx}`}
                        placeholder="Write or outline your answer before checking..."
                        value={recallDrafts[idx] ?? ''}
                        onChange={(e) =>
                          setRecallDrafts((prev) => ({ ...prev, [idx]: e.target.value }))
                        }
                      />
                    </div>
                    <div>
                      <button
                        type="button"
                        className="buttonSecondary"
                        aria-expanded={Boolean(revealedAnswers[idx])}
                        onClick={() =>
                          setRevealedAnswers((prev) => ({
                            ...prev,
                            [idx]: !prev[idx],
                          }))
                        }
                      >
                        {revealedAnswers[idx] ? 'Hide reference answer' : 'Show reference answer'}
                      </button>
                    </div>
                    {revealedAnswers[idx] && (
                      <div className={styles.recallAnswer}>{item.answer}</div>
                    )}
                  </article>
                ))
              ) : (
                <article className={styles.recallCard}>
                  <h4>Explain this module from a blank page</h4>
                  <p className={styles.resourceNote}>{mod.completionEvidence}</p>
                </article>
              )}
            </div>
          )}

          {activeStep === 'revise' && (
            <>
              <div className={styles.sectionBlock}>
                <h3>Spaced repetition &amp; review cadence</h3>
                <p className={styles.resourceNote}>
                  Modules and problems follow Gradient’s <strong>[1, 3, 7, 14, 30]</strong> day
                  revisit schedule. When a concept or problem comes due, it appears in your Recall
                  queue.
                </p>
                <div className={styles.navGroup}>
                  <Link href="/app/review" className="buttonSecondary">
                    <RotateCcw size={15} aria-hidden="true" />
                    <span>Open Recall queue</span>
                  </Link>
                </div>
              </div>

              <div className={styles.completionBar}>
                <h3>Module completion &amp; mastery sign-off</h3>
                <p>
                  Evidence required: <em>{mod.completionEvidence}</em>
                </p>
                <div className={styles.field}>
                  <label htmlFor="revise-evidence-note">Evidence note</label>
                  <textarea
                    id="revise-evidence-note"
                    placeholder="Summarize what you built/solved or paste your repo/solution note..."
                    value={evidenceNote}
                    onChange={(e) => setEvidenceNote(e.target.value)}
                  />
                </div>
                <div className={styles.completionActions}>
                  <button
                    type="button"
                    className="buttonSecondary"
                    disabled={busy}
                    onClick={() => void handleSaveNotesAndEvidence('in_progress')}
                  >
                    Mark in progress
                  </button>
                  <button
                    type="button"
                    className="buttonPrimary"
                    disabled={busy}
                    onClick={() => void handleSaveNotesAndEvidence('evidence_logged')}
                  >
                    Log evidence &amp; complete
                  </button>
                  <button
                    type="button"
                    className="buttonSecondary"
                    disabled={busy}
                    onClick={() => void handleSaveNotesAndEvidence('mastered')}
                  >
                    <CheckCircle2 size={15} aria-hidden="true" />
                    <span>Mark mastered</span>
                  </button>
                </div>
              </div>
            </>
          )}

          {feedback && (
            <p className={styles.feedback} role="status">
              {feedback}
            </p>
          )}
          {actionError && (
            <p className={styles.error} role="alert">
              {actionError}
            </p>
          )}

          <div className={styles.stepFooter}>
            <button
              type="button"
              className={completedSteps.has(currentFlow.step) ? 'buttonSecondary' : 'buttonPrimary'}
              disabled={busy}
              onClick={() => void handleToggleStep(currentFlow.step)}
            >
              {completedSteps.has(currentFlow.step) ? (
                <>
                  <Check size={15} aria-hidden="true" />
                  <span>{currentFlow.title} completed (click to undo)</span>
                </>
              ) : (
                <span>Mark {currentFlow.title} step done</span>
              )}
            </button>

            <div className={styles.navGroup}>
              {activeFlowIndex > 0 && (
                <button
                  type="button"
                  className="buttonSecondary"
                  onClick={() => setActiveStep(flowSteps[activeFlowIndex - 1].step)}
                >
                  <ArrowLeft size={14} aria-hidden="true" />
                  <span>{flowSteps[activeFlowIndex - 1].title}</span>
                </button>
              )}
              {activeFlowIndex < flowSteps.length - 1 && (
                <button
                  type="button"
                  className="buttonSecondary"
                  onClick={() => setActiveStep(flowSteps[activeFlowIndex + 1].step)}
                >
                  <span>Next: {flowSteps[activeFlowIndex + 1].title}</span>
                  <ArrowRight size={14} aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
        </section>
      </div>
    </AppShell>
  );
}

function ResourceCard({ resource }: { resource: EnrichedResource }) {
  return (
    <article className={styles.resourceCard}>
      <div className={styles.resourceTop}>
        <span
          className={styles.accessBadge}
          data-mixed={resource.isMixedOrUnconfirmed ? 'true' : 'false'}
        >
          {formatAccessLabel(resource)}
        </span>
        <span style={{ fontSize: '12px', color: 'var(--muted)' }}>{resource.provider}</span>
      </div>
      <a
        href={resource.url}
        target="_blank"
        rel="noopener noreferrer"
        className={styles.resourceLink}
      >
        <span>{resource.title}</span>
        <ArrowUpRight size={15} aria-hidden="true" />
        <span className="sr-only"> (opens in a new tab)</span>
      </a>
      <p className={styles.resourceNote}>{resource.accessNote}</p>
    </article>
  );
}

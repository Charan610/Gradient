'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  CalendarClock,
  Code2,
  Compass,
  RotateCcw,
} from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { WorkspaceSkeleton } from '@/components/ui/WorkspaceSkeleton';
import {
  getAllPatternsEnriched,
  getAllProblemsEnriched,
  getEnrichedModuleById,
  getModulesForPath,
  type EnrichedModule,
} from '@/lib/curriculum/catalog-enriched';
import { LEARNING_DAYS, PHASES } from '@/lib/db/curriculum-data';
import { ProgressRepository, deriveProblemStates } from '@/lib/db/progress-repository';
import type {
  ModuleProgressMapV2,
  SchedulePreferencesV2,
  UnifiedProblemStatus,
  UnifiedRevisionItem,
} from '@/lib/db/types';
import {
  computeForecast,
  normalizeBackend,
  normalizeLanguage,
  normalizePathId,
} from '@/lib/schedule/engine';
import type { DueRevisionItem, ProblemStatusValue, ScheduleForecast } from '@/lib/schedule/types';
import styles from './Insights.module.scss';

interface DomainGroupDef {
  id: string;
  label: string;
  tracks: readonly EnrichedModule['track'][];
  href: string;
}

const DOMAIN_GROUPS: readonly DomainGroupDef[] = [
  { id: 'languages', label: 'Languages', tracks: ['programming', 'developer-tools'], href: '/app/subjects' },
  { id: 'dsa', label: 'DSA', tracks: ['dsa'], href: '/app/subjects/dsa' },
  { id: 'sql-dbms', label: 'SQL & DBMS', tracks: ['sql-dbms'], href: '/app/subjects/sql' },
  { id: 'cs-core', label: 'CS Core', tracks: ['os', 'networks'], href: '/app/subjects' },
  {
    id: 'backend',
    label: 'Backend & Engineering',
    tracks: ['backend', 'frontend', 'testing', 'deployment', 'design', 'advanced-ai'],
    href: '/app/subjects',
  },
  { id: 'career', label: 'Interview & Career', tracks: ['career'], href: '/app/career' },
];

const PATH_DISPLAY_NAMES: Record<SchedulePreferencesV2['activePath'], string> = {
  foundations: 'Foundations Path',
  'internship-30w': '30-Week Internship Path',
  placement: 'Placement Path',
};

interface InsightsData {
  prefs: SchedulePreferencesV2;
  pathModules: readonly EnrichedModule[];
  modulesProgress: ModuleProgressMapV2;
  problemStates: Record<string, UnifiedProblemStatus>;
  revisionQueue: UnifiedRevisionItem[];
  forecast: ScheduleForecast;
  legacyCompletedIds: string[];
  applicationsCount: number;
}

function toScheduleProblemStatus(state: UnifiedProblemStatus['state']): ProblemStatusValue {
  if (state === 'needs_revision') return 'review_due';
  return state;
}

function toDueRevisionItem(item: UnifiedRevisionItem): DueRevisionItem {
  const overdueDays = Math.max(0, Math.round(item.overdueScore / 10));
  if (item.source === 'v2_problem') {
    return {
      id: item.id,
      title: item.title,
      kind: item.targetId.startsWith('leetcode:') ? 'problem' : 'problem',
      estimatedMinutes: 15,
      overdueDays,
      providerKey: item.targetId,
    };
  }
  if (item.source === 'v2_module') {
    return {
      id: item.id,
      title: item.title,
      kind: 'module',
      estimatedMinutes: 20,
      overdueDays,
      moduleId: item.targetId,
    };
  }
  return {
    id: item.id,
    title: item.title,
    kind: 'concept',
    estimatedMinutes: 10,
    overdueDays,
    moduleId: item.targetId,
  };
}

function forecastBadge(status: ScheduleForecast['status']) {
  switch (status) {
    case 'on_track':
      return { label: 'On track', cls: styles.statusOnTrack };
    case 'tight':
      return { label: 'Tight window', cls: styles.statusTight };
    case 'behind':
      return { label: 'Behind target', cls: styles.statusBehind };
    case 'paused_exam':
      return { label: 'Exam pause', cls: styles.statusPaused };
  }
}

export default function InsightsPage() {
  const [data, setData] = useState<InsightsData | null>(null);
  const [error, setError] = useState(false);

  const load = useCallback(async () => {
    try {
      const [prefs, modulesProgress, attempts, revisionQueue, scheduleState, legacyDayRecords, applications] =
        await Promise.all([
          ProgressRepository.getV2Preferences(),
          ProgressRepository.getV2ModulesProgress(),
          ProgressRepository.getV2ProblemAttempts(),
          ProgressRepository.getUnifiedRevisionQueue(),
          ProgressRepository.getV2ScheduleState(),
          Promise.all(LEARNING_DAYS.map(day => ProgressRepository.getDayProgress('local_user', day.id))),
          ProgressRepository.getApplications(),
        ]);

      const pathModules = getModulesForPath(prefs.activePath, prefs.language, prefs.backend);
      const problemStates = deriveProblemStates(attempts);

      const completedModuleIds = Object.values(modulesProgress)
        .filter(m => m.status === 'evidence_logged' || m.status === 'mastered')
        .map(m => m.moduleId);
      const inProgressModuleIds = Object.values(modulesProgress)
        .filter(m => m.status === 'in_progress')
        .map(m => m.moduleId);

      const problemStatusByProviderKey: Record<string, ProblemStatusValue> = {};
      for (const [key, st] of Object.entries(problemStates)) {
        problemStatusByProviderKey[key] = toScheduleProblemStatus(st.state);
      }

      const forecast = computeForecast({
        preferences: {
          path: normalizePathId(prefs.activePath),
          language: normalizeLanguage(prefs.language),
          backend: normalizeBackend(prefs.backend),
          startDate: prefs.startDate,
          timezone: prefs.timezone,
          targetDate: prefs.targetDate,
          daysPerWeek: prefs.daysPerWeek,
          dailyMinutes: prefs.dailyMinutes,
          intensity: prefs.intensity,
          examWindows: prefs.examWindows,
        },
        completedModuleIds,
        inProgressModuleIds,
        problemStatusByProviderKey,
        dueRevisionItems: revisionQueue.map(toDueRevisionItem),
        manualSkips: scheduleState.manualSkips,
      });

      const legacyCompletedIds = legacyDayRecords
        .filter(r => r?.state === 'completed')
        .map(r => r!.learning_day_id);

      setData({
        prefs,
        pathModules,
        modulesProgress,
        problemStates,
        revisionQueue,
        forecast,
        legacyCompletedIds,
        applicationsCount: applications.length,
      });
      setError(false);
    } catch {
      setError(true);
    }
  }, []);

  useEffect(() => {
    void load();
    const refresh = () => {
      void load();
    };
    window.addEventListener('foundation-progress', refresh);
    window.addEventListener('storage', refresh);
    return () => {
      window.removeEventListener('foundation-progress', refresh);
      window.removeEventListener('storage', refresh);
    };
  }, [load]);

  const allProblems = getAllProblemsEnriched();
  const dsaProblems = allProblems.filter(p => p.domain === 'dsa');
  const sqlProblems = allProblems.filter(p => p.domain === 'sql');
  const allPatterns = getAllPatternsEnriched();

  const summarizeProblems = (problems: typeof allProblems, states: Record<string, UnifiedProblemStatus>) => {
    let mastered = 0;
    let independent = 0;
    let withHelp = 0;
    let attempted = 0;
    let dueRevision = 0;

    for (const prob of problems) {
      const st = states[prob.providerKey];
      if (!st || st.state === 'not_started') continue;
      if (st.isRevisionDue || st.state === 'needs_revision') dueRevision += 1;
      if (st.state === 'mastered') mastered += 1;
      else if (st.state === 'solved_independent' || st.state === 'reattempted_independent') independent += 1;
      else if (st.state === 'solved_with_help') withHelp += 1;
      else if (st.state === 'attempted') attempted += 1;
    }

    return { mastered, independent, withHelp, attempted, dueRevision, total: problems.length };
  };

  return (
    <AppShell>
      <div className={styles.page}>
        <header className={styles.header}>
          <div className={styles.headerCopy}>
            <span className={styles.eyebrow}>HONEST PROGRESS &amp; RETENTION</span>
            <h1 className={styles.title}>See what you can solve independently.</h1>
            <p className={styles.subtitle}>
              Attempted work, hint-assisted solves, independent solves, and spaced-revision health are tracked separately so your readiness picture stays truthful.
            </p>
          </div>
          <div className={styles.headerActions}>
            <Link href="/app/review" className="buttonSecondary">
              <RotateCcw size={15} aria-hidden="true" /> Practice recall
            </Link>
            <Link href="/app/today" className="buttonPrimary">
              Continue today <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </div>
        </header>

        {error ? (
          <section className={styles.errorBanner} role="alert">
            <span>Your progress records could not be loaded from browser storage.</span>
            <button type="button" className="buttonSecondary" onClick={load}>
              Try again
            </button>
          </section>
        ) : !data ? (
          <WorkspaceSkeleton />
        ) : (
          <>
            {/* 1. Honest Forecast Card */}
            {(() => {
              const badge = forecastBadge(data.forecast.status);
              const hoursLeft = Math.round((data.forecast.remainingEstimatedMinutes / 60) * 10) / 10;
              const weeklyHours = Math.round((data.forecast.weeklyEffectiveMinutes / 60) * 10) / 10;
              return (
                <section className={styles.forecastCard} aria-labelledby="forecast-heading">
                  <div className={styles.forecastBody}>
                    <span className={`${styles.statusBadge} ${badge.cls}`}>
                      <CalendarClock size={13} aria-hidden="true" />
                      <span>
                        {PATH_DISPLAY_NAMES[data.prefs.activePath]} · {badge.label}
                      </span>
                    </span>
                    <h2 id="forecast-heading">
                      {data.forecast.projectedWeeks === 0
                        ? 'Active path modules & problems complete.'
                        : `Estimated ~${data.forecast.projectedWeeks} weeks to complete (${data.forecast.estimatedCompletionDate}).`}
                    </h2>
                    <p>{data.forecast.summary}</p>
                    <div className={styles.forecastMeta}>
                      <span>
                        Remaining effort: <strong className={styles.mono}>{hoursLeft}h</strong>
                      </span>
                      <span>
                        Weekly effective capacity: <strong className={styles.mono}>{weeklyHours}h/wk</strong>
                      </span>
                      <span>
                        Active track: <strong className={styles.mono}>{data.prefs.language.toUpperCase()} / {data.prefs.backend}</strong>
                      </span>
                      {data.forecast.weeksDeltaVsTarget !== null && (
                        <span>
                          vs target date:{' '}
                          <strong className={styles.mono}>
                            {data.forecast.weeksDeltaVsTarget > 0
                              ? `+${data.forecast.weeksDeltaVsTarget}w`
                              : `${data.forecast.weeksDeltaVsTarget}w`}
                          </strong>
                        </span>
                      )}
                    </div>
                  </div>
                  <div className={styles.forecastActions}>
                    <Link href="/app/settings" className="buttonSecondary">
                      Adjust pace &amp; exam windows
                    </Link>
                  </div>
                </section>
              );
            })()}

            {/* 2. Modules & Tracks grouped by Domain */}
            {(() => {
              const totalModules = data.pathModules.length;
              const masteredCount = data.pathModules.filter(
                m => data.modulesProgress[m.id]?.status === 'mastered'
              ).length;
              const evidenceCount = data.pathModules.filter(
                m => data.modulesProgress[m.id]?.status === 'evidence_logged'
              ).length;
              const inProgressCount = data.pathModules.filter(
                m => data.modulesProgress[m.id]?.status === 'in_progress'
              ).length;

              return (
                <section className={styles.section} aria-labelledby="modules-domain-heading">
                  <div className={styles.sectionHeader}>
                    <h2 id="modules-domain-heading" className={styles.sectionTitle}>
                      <BookOpen size={18} aria-hidden="true" />
                      <span>Modules &amp; Tracks ({PATH_DISPLAY_NAMES[data.prefs.activePath]})</span>
                    </h2>
                    <span className={styles.sectionMeta}>
                      {masteredCount} mastered · {evidenceCount} evidence logged · {inProgressCount} in progress / {totalModules} total
                    </span>
                  </div>

                  <div className={styles.breakdownRow}>
                    <span className={`${styles.legendDot} ${styles.dotMastered}`}>Mastered</span>
                    <span className={`${styles.legendDot} ${styles.dotEvidence}`}>Evidence logged</span>
                    <span className={`${styles.legendDot} ${styles.dotInProgress}`}>In progress (not complete)</span>
                  </div>

                  <div className={styles.domainGrid}>
                    {DOMAIN_GROUPS.map(group => {
                      const mods = data.pathModules.filter(m => group.tracks.includes(m.track));
                      if (mods.length === 0) return null;
                      const mastered = mods.filter(
                        m => data.modulesProgress[m.id]?.status === 'mastered'
                      ).length;
                      const evidence = mods.filter(
                        m => data.modulesProgress[m.id]?.status === 'evidence_logged'
                      ).length;
                      const inProgress = mods.filter(
                        m => data.modulesProgress[m.id]?.status === 'in_progress'
                      ).length;
                      const completed = mastered + evidence;

                      return (
                        <article key={group.id} className={styles.domainCard}>
                          <div className={styles.domainTop}>
                            <h3>{group.label}</h3>
                            <span className={styles.domainCount}>
                              {completed} / {mods.length}
                            </span>
                          </div>
                          <div
                            className={styles.progressTrack}
                            role="img"
                            aria-label={`${group.label}: ${mastered} mastered, ${evidence} evidence logged, ${inProgress} in progress out of ${mods.length}`}
                          >
                            {mastered > 0 && (
                              <span
                                className={styles.segMastered}
                                style={{ width: `${(mastered / mods.length) * 100}%` }}
                              />
                            )}
                            {evidence > 0 && (
                              <span
                                className={styles.segEvidence}
                                style={{ width: `${(evidence / mods.length) * 100}%` }}
                              />
                            )}
                            {inProgress > 0 && (
                              <span
                                className={styles.segInProgress}
                                style={{ width: `${(inProgress / mods.length) * 100}%` }}
                              />
                            )}
                          </div>
                          <div className={styles.breakdownRow}>
                            <span>{mastered} mastered</span>
                            <span>· {evidence} evidence</span>
                            <span>· {inProgress} started</span>
                          </div>
                          <Link href={group.href} className={styles.linkAction}>
                            Open {group.label} <ArrowRight size={14} aria-hidden="true" />
                          </Link>
                        </article>
                      );
                    })}
                  </div>
                </section>
              );
            })()}

            {/* 3. DSA & SQL Practice (300 DSA + 50 SQL) */}
            {(() => {
              const dsaStats = summarizeProblems(dsaProblems, data.problemStates);
              const sqlStats = summarizeProblems(sqlProblems, data.problemStates);
              return (
                <section className={styles.section} aria-labelledby="practice-heading">
                  <div className={styles.sectionHeader}>
                    <h2 id="practice-heading" className={styles.sectionTitle}>
                      <Code2 size={18} aria-hidden="true" />
                      <span>DSA &amp; SQL Practice ({dsaStats.total} DSA + {sqlStats.total} SQL)</span>
                    </h2>
                    <span className={styles.sectionMeta}>
                      Attempted ≠ Mastered
                    </span>
                  </div>

                  <div className={styles.practiceGrid}>
                    {[
                      { label: 'DSA Problems', stats: dsaStats, href: '/app/subjects/dsa' },
                      { label: 'SQL Problems', stats: sqlStats, href: '/app/subjects/sql' },
                    ].map(({ label, stats, href }) => (
                      <article key={label} className={styles.practiceCard}>
                        <div className={styles.domainTop}>
                          <h3>{label}</h3>
                          <span className={styles.domainCount}>
                            {stats.mastered + stats.independent} independent / {stats.total}
                          </span>
                        </div>

                        <div className={styles.metricPillGrid}>
                          <div className={styles.metricPill}>
                            <span>Mastered</span>
                            <strong>{stats.mastered}</strong>
                          </div>
                          <div className={styles.metricPill}>
                            <span>Independent</span>
                            <strong>{stats.independent}</strong>
                          </div>
                          <div className={styles.metricPill}>
                            <span>With help</span>
                            <strong>{stats.withHelp}</strong>
                          </div>
                          <div className={styles.metricPill}>
                            <span>Attempted</span>
                            <strong>{stats.attempted}</strong>
                          </div>
                          <div className={styles.metricPill}>
                            <span>Due revision</span>
                            <strong>{stats.dueRevision}</strong>
                          </div>
                        </div>

                        <Link href={href} className={styles.linkAction}>
                          Browse {label} <ArrowRight size={14} aria-hidden="true" />
                        </Link>
                      </article>
                    ))}
                  </div>
                </section>
              );
            })()}

            {/* 4. Weak Topics & Revision Health */}
            {(() => {
              const weakPatterns = allPatterns
                .map(pattern => {
                  const probs = dsaProblems.filter(p => p.patternId === pattern.id);
                  const needsWorkCount = probs.filter(p => {
                    const st = data.problemStates[p.providerKey];
                    return (
                      st &&
                      (st.latestConfidence === 'needs_work' ||
                        st.state === 'attempted' ||
                        st.state === 'solved_with_help' ||
                        st.isRevisionDue)
                    );
                  }).length;
                  return { pattern, needsWorkCount };
                })
                .filter(entry => entry.needsWorkCount > 0)
                .sort((a, b) => b.needsWorkCount - a.needsWorkCount)
                .slice(0, 6);

              const dueItems = data.revisionQueue.slice(0, 6);

              return (
                <div className={styles.twoCol}>
                  <section className={styles.section} aria-labelledby="revision-health-heading">
                    <div className={styles.sectionHeader}>
                      <h2 id="revision-health-heading" className={styles.sectionTitle}>
                        <RotateCcw size={18} aria-hidden="true" />
                        <span>Revision Queue Health</span>
                      </h2>
                      <span className={styles.sectionMeta}>
                        {data.revisionQueue.length} due now
                      </span>
                    </div>

                    {dueItems.length === 0 ? (
                      <p className={styles.emptyNote}>
                        No problems, modules, or concept cards are currently overdue for spaced recall. Keep logging complexity notes and edge cases as you solve.
                      </p>
                    ) : (
                      <ul className={styles.weakList}>
                        {dueItems.map(item => {
                          const modTitle =
                            item.source === 'v2_module'
                              ? getEnrichedModuleById(item.targetId)?.title ?? item.title
                              : item.title;
                          return (
                            <li key={item.id} className={styles.weakItem}>
                              <div>
                                <div className={styles.weakTitle}>{modTitle}</div>
                                <div className={styles.weakMeta}>
                                  {item.source.replace('_', ' ')} · {item.statusLabel.replace('_', ' ')} · priority {item.priority}
                                </div>
                              </div>
                              <Link href="/app/review" className={styles.linkAction}>
                                Review <ArrowRight size={14} aria-hidden="true" />
                              </Link>
                            </li>
                          );
                        })}
                      </ul>
                    )}

                    <Link href="/app/review" className="buttonSecondary">
                      Open Practice Recall ({data.revisionQueue.length}) <ArrowRight size={15} aria-hidden="true" />
                    </Link>
                  </section>

                  <section className={styles.section} aria-labelledby="weak-topics-heading">
                    <div className={styles.sectionHeader}>
                      <h2 id="weak-topics-heading" className={styles.sectionTitle}>
                        <AlertCircle size={18} aria-hidden="true" />
                        <span>Weak Topics &amp; Patterns</span>
                      </h2>
                      <span className={styles.sectionMeta}>
                        Needs re-attempt or confidence
                      </span>
                    </div>

                    {weakPatterns.length === 0 ? (
                      <p className={styles.emptyNote}>
                        No DSA patterns are flagged with `needs_work` or hint-assisted solves yet. Whenever you log an attempt with hints or low confidence, it surfaces here automatically.
                      </p>
                    ) : (
                      <ul className={styles.weakList}>
                        {weakPatterns.map(({ pattern, needsWorkCount }) => (
                          <li key={pattern.id} className={styles.weakItem}>
                            <div>
                              <div className={styles.weakTitle}>
                                Pattern #{pattern.order} · {pattern.title}
                              </div>
                              <div className={styles.weakMeta}>
                                {needsWorkCount} problem(s) flagged for independent re-attempt
                              </div>
                            </div>
                            <Link
                              href={`/app/subjects/dsa?pattern=${encodeURIComponent(pattern.id)}`}
                              className={styles.linkAction}
                            >
                              Practice <ArrowRight size={14} aria-hidden="true" />
                            </Link>
                          </li>
                        ))}
                      </ul>
                    )}

                    <Link href="/app/career" className={styles.linkAction}>
                      <Compass size={15} aria-hidden="true" /> Check career readiness ({data.applicationsCount} app(s) tracked)
                    </Link>
                  </section>
                </div>
              );
            })()}

            {data.legacyCompletedIds.length > 0 && (
              <details className={styles.legacyDetails}>
                <summary>
                  <span>Guided C++ &amp; DSA daily lessons ({data.legacyCompletedIds.length} / {LEARNING_DAYS.length} completed)</span>
                </summary>
                <ul className={styles.legacyList}>
                  {PHASES.map(phase => {
                    const days = LEARNING_DAYS.filter(day => day.phase_id === phase.id);
                    const done = days.filter(day => data.legacyCompletedIds.includes(day.id)).length;
                    return (
                      <li key={phase.id}>
                        <Link href={`/app/roadmap/${phase.id}`}>
                          <span>
                            {phase.phase_code} · {phase.title}
                          </span>
                          <span className={styles.sectionMeta}>
                            {days.length ? `${done} / ${days.length} lessons` : 'Outline'}
                          </span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </details>
            )}

            <p className={styles.note}>
              Task completion, module evidence, and confidence ratings are self-assessed. A problem only reaches &quot;Mastered&quot; after independent reattempt with confidence, explanation, complexity notes, and edge cases tested.
            </p>
          </>
        )}
      </div>
    </AppShell>
  );
}

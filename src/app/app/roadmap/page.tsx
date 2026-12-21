'use client';
import { chapterProgress, chapterHref } from '@/lib/curriculum/cpp-chapters';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  ArrowRight,
  Calendar,
  Check,
  ChevronDown,
  ChevronRight,
} from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { PhaseRail } from '@/components/roadmap/PhaseRail';
import { useV2Workspace, useStudyLibrary } from '@/components/courses/useStudyLibrary';
import {
  getEnrichedModuleById,
  getEnrichedMonthlyPlan,
} from '@/lib/curriculum/catalog-enriched';
import {
  formatModuleDuration,
  formatWeekRange,
  resolveDailyBudget,
} from '@/lib/curriculum/display';
import { LEARNING_DAYS, PHASES } from '@/lib/db/curriculum-data';
import { ProgressRepository } from '@/lib/db/progress-repository';
import type { UserProfile } from '@/lib/db/types';
import { buildWeeklyTimeline, resolveTodayDate } from '@/lib/schedule/engine';
import styles from './Roadmap.module.scss';

type RoadmapView = 'timeline' | 'phases';

const FALLBACK_PREFS = {
  path: 'internship-30w',
  language: 'cpp',
  backend: 'fastapi',
  startDate: '2026-01-05',
  timezone: 'UTC',
  targetDate: null,
  daysPerWeek: 6,
  dailyMinutes: 90,
  intensity: 'normal' as const,
  examWindows: [],
};

function formatWeekStatus(status: string): string {
  switch (status) {
    case 'completed':
      return 'Completed';
    case 'active':
      return 'Active';
    case 'exam_paused':
      return 'Exam paused';
    case 'exam_reduced':
      return 'Exam reduced';
    default:
      return 'Upcoming';
  }
}

export default function RoadmapPage() {
  const [view, setView] = useState<RoadmapView>('timeline');
  const [monthChoice, setSelectedMonth] = useState<number | 'all' | null>(null);
  const [expandedWeeks, setExpandedWeeks] = useState<Record<number, boolean>>({});
  const [passed, setPassed] = useState<string[]>([]);
  const [legacyError, setLegacyError] = useState(false);
  const [profile, setProfile] = useState<UserProfile | null>(null);

  const { completedIds } = useStudyLibrary();
  const { preferences, modulesProgress: saved, loading: v2Loading, error: v2Error } = useV2Workspace();

  useEffect(() => {
    Promise.all([
      ProgressRepository.getProfile(),
      Promise.all(PHASES.map(p => ProgressRepository.getGateAttempt('local_user', p.id))),
    ])
      .then(([p, gates]) => {
        setProfile(p);
        setPassed(PHASES.filter((_, i) => gates[i]?.passed).map(p => p.id));
      })
      .catch(() => setLegacyError(true));
  }, []);

  const modulesProgress = useMemo(() => chapterProgress(saved,completedIds,preferences?.language),
    [saved,completedIds,preferences?.language]);
  const schedulePrefs = useMemo(
    () =>
      preferences
        ? {
            path: preferences.activePath,
            language: preferences.language,
            backend: preferences.backend,
            startDate: preferences.startDate,
            timezone: preferences.timezone,
            targetDate: preferences.targetDate,
            daysPerWeek: preferences.daysPerWeek,
            dailyMinutes: preferences.dailyMinutes,
            intensity: preferences.intensity,
            examWindows: preferences.examWindows,
          }
        : FALLBACK_PREFS,
    [preferences]
  );

  const completedModuleIds = useMemo(
    () =>
      Object.values(modulesProgress)
        .filter(m => m.status === 'evidence_logged' || m.status === 'mastered')
        .map(m => m.moduleId),
    [modulesProgress]
  );

  const inProgressModuleIds = useMemo(
    () =>
      Object.values(modulesProgress)
        .filter(m => m.status === 'in_progress')
        .map(m => m.moduleId),
    [modulesProgress]
  );

  const monthlyPlan = useMemo(
    () =>
      getEnrichedMonthlyPlan({
        path: schedulePrefs.path,
        language: schedulePrefs.language,
        backend: schedulePrefs.backend,
      }),
    [schedulePrefs.path, schedulePrefs.language, schedulePrefs.backend]
  );

  const weeklyTimeline = useMemo(
    () =>
      buildWeeklyTimeline({
        preferences: schedulePrefs,
        completedModuleIds,
        inProgressModuleIds,
      }),
    [schedulePrefs, completedModuleIds, inProgressModuleIds]
  );

  const currentWeekNumber = useMemo(() => {
    if (!preferences) return 1;
    const today = resolveTodayDate(undefined, preferences.timezone);
    const startMs = Date.parse(`${preferences.startDate}T00:00:00Z`);
    const todayMs = Date.parse(`${today}T00:00:00Z`);
    const diffDays = Math.floor((todayMs - startMs) / 86_400_000);
    return diffDays < 0 ? 1 : Math.min(30, Math.floor(diffDays / 7) + 1);
  }, [preferences]);

  const selectedMonth = monthChoice ?? weeklyTimeline.find(week=>week.weekNumber===currentWeekNumber)?.monthNumber ?? 1;
  const visibleWeeks = useMemo(
    () =>
      selectedMonth === 'all'
        ? weeklyTimeline
        : weeklyTimeline.filter(w => w.monthNumber === selectedMonth),
    [weeklyTimeline, selectedMonth]
  );

  const activeDay = LEARNING_DAYS.find(day => day.sequence_index === profile?.active_day_index);

  return (
    <AppShell>
      <div className={styles.headerArea}>
        <div className={styles.headerTop}>
          <div>
            <h1 className={styles.title}>Roadmap</h1>
            <p className={styles.subtitle}>Week {currentWeekNumber} of 30 · {weeklyTimeline[currentWeekNumber-1]?.focus}</p>
          </div>
          <Link href="/app/settings" className="buttonSecondary">
            Edit schedule
            <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </div>
      </div>

      {(legacyError || v2Error) && (
        <p role="alert" className={styles.warningBox}>
          Saved readiness or schedule records could not be loaded completely. Reload to retry.
        </p>
      )}

      <div className={styles.tabsBar} role="tablist" aria-label="Roadmap views">
        <button
          type="button"
          role="tab"
          aria-selected={view === 'timeline'}
          className={styles.tabBtn}
          onClick={() => setView('timeline')}
        >
          Weekly plan
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={view === 'phases'}
          className={styles.tabBtn}
          onClick={() => setView('phases')}
        >
          Skills checklist
        </button>
      </div>

      {view === 'timeline' ? (
        <>
          <div className={styles.monthPills} role="group" aria-label="Filter by month">
            <button
              type="button"
              className={styles.monthPill}
              aria-pressed={selectedMonth === 'all'}
              onClick={() => setSelectedMonth('all')}
            >
              All months
            </button>
            {monthlyPlan.map(m => (
              <button
                key={m.month}
                type="button"
                className={styles.monthPill}
                aria-pressed={selectedMonth === m.month}
                onClick={() => setSelectedMonth(m.month)}
              >
                Month {m.month}
              </button>
            ))}
          </div>

          <details><summary style={{cursor:'pointer',paddingBlock:14}}>Monthly milestones</summary>
          <section aria-label="Monthly milestones overview" className={styles.monthGrid}>
            {monthlyPlan
              .filter(m => selectedMonth === 'all' || m.month === selectedMonth)
              .map(m => {
                const isCurrentMonth =
                  currentWeekNumber >= m.weekRange[0] && currentWeekNumber <= m.weekRange[1];
                const doneCount = m.scheduledModules.filter(mod =>
                  completedModuleIds.includes(mod.id)
                ).length;

                return (
                  <article
                    key={m.month}
                    className={`${styles.monthCard} ${isCurrentMonth ? styles.monthCardActive : ''}`}
                  >
                    <div className={styles.monthHeader}>
                      <span
                        className={`${styles.badge} ${
                          isCurrentMonth ? styles.badgeAccent : ''
                        }`}
                      >
                        Month {m.month} · {formatWeekRange(m.weekRange)}
                      </span>
                      <span className={styles.badge}>
                        {doneCount}/{m.scheduledModules.length} modules
                      </span>
                    </div>
                    <h2 className={styles.monthTitle}>{m.title}</h2>
                    <p className={styles.monthGoal}>{m.readinessGoal}</p>
                    <p className={styles.metaText}>
                      Window: {m.exampleCalendarMonth} · Cumulative DSA target:{' '}
                      {m.approxCumulativeDsaTarget[0]}–{m.approxCumulativeDsaTarget[1]} problems
                      {m.stretchTarget ? ` (stretch ${m.stretchTarget})` : ''}
                    </p>
                    <div className={styles.modulePills}>
                      {m.scheduledModules.slice(0, 4).map(mod => (
                        <Link
                          key={mod.id}
                          href={chapterHref(mod.id, preferences?.language)}
                          className={styles.modulePill}
                          data-status={
                            completedModuleIds.includes(mod.id) ? 'completed' : 'upcoming'
                          }
                        >
                          {completedModuleIds.includes(mod.id) && (
                            <Check size={13} aria-hidden="true" />
                          )}
                          <span>{mod.title}</span>
                        </Link>
                      ))}
                    </div>
                    <div style={{ marginTop: 'auto', paddingTop: '8px' }}>
                      <Link href={`/app/roadmap/month-${m.month}`} className="buttonSecondary">
                        Open Month {m.month} detail
                        <ArrowRight size={14} aria-hidden="true" />
                      </Link>
                    </div>
                  </article>
                );
              })}
          </section></details>

          <div className={styles.layoutGrid}>
            <section aria-label="Weekly 30-week sequence">
              <h2 className={styles.sectionTitle}>
                Weekly Sequence ({visibleWeeks.length} weeks)
                {!v2Loading && preferences ? ` · Currently on Week ${currentWeekNumber}` : ''}
              </h2>

              <div className={styles.weekList}>
                {visibleWeeks.map(week => {
                  const isCurrent = week.weekNumber === currentWeekNumber;
                  const isExpanded =
                    expandedWeeks[week.weekNumber] !== undefined
                      ? expandedWeeks[week.weekNumber]
                      : isCurrent;

                  return (
                    <article
                      key={week.weekNumber}
                      className={`${styles.weekCard} ${isCurrent ? styles.weekCurrent : ''}`}
                    >
                      <button
                        type="button"
                        className={styles.weekHeaderBtn}
                        aria-expanded={isExpanded}
                        onClick={() =>
                          setExpandedWeeks(prev => ({
                            ...prev,
                            [week.weekNumber]: !isExpanded,
                          }))
                        }
                      >
                        <div className={styles.weekHeaderLeft}>
                          <div className={styles.weekHeaderMeta}>
                            <span
                              className={`${styles.badge} ${
                                isCurrent
                                  ? styles.badgeAccent
                                  : week.status === 'completed'
                                    ? styles.badgeSage
                                    : week.status === 'exam_paused' ||
                                        week.status === 'exam_reduced'
                                      ? styles.badgeWarning
                                      : ''
                              }`}
                            >
                              Week {week.weekNumber} · Month {week.monthNumber}
                            </span>
                            <span className={styles.badge}>
                              {formatWeekStatus(week.status)}
                            </span>
                            <span className={styles.metaText}>
                              {week.startDate} – {week.endDate}
                            </span>
                          </div>
                          <h3>{week.focus}</h3>
                        </div>

                        <div className={styles.weekHeaderMeta}>
                          <span className={styles.badge}>
                            {week.effectiveCapacityMinutes} min cap
                          </span>
                          <span className={styles.badge}>
                            {week.flexibleBufferDays} buffer day{week.flexibleBufferDays === 1 ? '' : 's'}
                          </span>
                          {isExpanded ? (
                            <ChevronDown size={18} aria-hidden="true" />
                          ) : (
                            <ChevronRight size={18} aria-hidden="true" />
                          )}
                        </div>
                      </button>

                      {isExpanded && (
                        <div className={styles.weekBody}>
                          {week.warning && (
                            <div className={styles.warningBox}>
                              <AlertTriangle size={16} aria-hidden="true" />
                              <span>{week.warning}</span>
                            </div>
                          )}

                          {week.examOverlays.map(exam => (
                            <div key={exam.windowId} className={styles.examOverlay}>
                              <Calendar
                                size={14}
                                aria-hidden="true"
                                style={{ display: 'inline', marginRight: '6px' }}
                              />
                              <strong>Exam window:</strong> {exam.label} ({exam.startDate} to{' '}
                              {exam.endDate}) — weekly cap {exam.weeklyMinutesCap} min
                            </div>
                          ))}

                          <div>
                            <p className={styles.metaText} style={{ marginBottom: '8px' }}>
                              <strong>Scheduled modules ({week.modules.length}):</strong>
                            </p>
                            <div className={styles.modulePills}>
                              {week.modules.map(mod => (
                                <Link
                                  key={mod.id}
                                  href={chapterHref(mod.id, preferences?.language)}
                                  className={styles.modulePill}
                                  data-status={mod.status}
                                >
                                  {mod.status === 'completed' && (
                                    <Check size={13} aria-hidden="true" />
                                  )}
                                  <span>{mod.title}</span>
                                  <span className={styles.metaText}>
                                    {formatModuleDuration(
                                      mod.estimatedMinutes,
                                      resolveDailyBudget(preferences?.dailyMinutes)
                                    )}
                                  </span>
                                </Link>
                              ))}
                            </div>
                          </div>

                          {week.scheduledPatterns.length > 0 && (
                            <div>
                              <p className={styles.metaText} style={{ marginBottom: '8px' }}>
                                <strong>Scheduled DSA patterns:</strong>
                              </p>
                              <div className={styles.modulePills}>
                                {week.scheduledPatterns.map(pid => {
                                  const mod = getEnrichedModuleById(pid);
                                  return (
                                    <Link
                                      key={pid}
                                      href={chapterHref(pid, preferences?.language)}
                                      className={styles.modulePill}
                                    >
                                      <span>{mod?.title ?? pid}</span>
                                      <ArrowRight size={13} aria-hidden="true" />
                                    </Link>
                                  );
                                })}
                              </div>
                            </div>
                          )}

                          {week.stretchModuleIds.length > 0 && (
                            <div>
                              <p className={styles.metaText} style={{ marginBottom: '8px' }}>
                                <strong>Optional stretch modules:</strong>
                              </p>
                              <div className={styles.modulePills}>
                                {week.stretchModuleIds.map(sid => {
                                  const mod = getEnrichedModuleById(sid);
                                  return (
                                    <Link
                                      key={sid}
                                      href={chapterHref(sid, preferences?.language)}
                                      className={styles.modulePill}
                                    >
                                      <span>{mod?.title ?? sid}</span>
                                    </Link>
                                  );
                                })}
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            </section>

            <aside className={styles.sidePanel}>
              <h2 className={styles.panelTitle}>How pacing works</h2>
              <p className={styles.panelText}>
                <strong>Flexible buffer days:</strong> Every week builds in{' '}
                {visibleWeeks[0]?.flexibleBufferDays ?? 1}–2 buffer days so college labs, travel,
                or tough problems absorb cleanly without creating overdue debt.
              </p>
              <p className={styles.panelText}>
                <strong>Exam windows:</strong> Adding an exam window in Settings automatically caps
                or pauses affected weeks and shifts remaining capacity forward.
              </p>
              <p className={styles.panelText}>
                <strong>Legacy P0–P8 gates:</strong> Switch to the Legacy Phases tab or visit{' '}
                <Link href="/app/roadmap/P0" style={{ textDecoration: 'underline' }}>
                  /app/roadmap/P0
                </Link>{' '}
                anytime to complete historical gate rubrics.
              </p>
            </aside>
          </div>
        </>
      ) : (
        <div className={styles.layoutGrid}>
          <section aria-label="Phase sequence rail">
            <PhaseRail
              phases={PHASES}
              activePhaseId={activeDay?.phase_id}
              passedPhaseIds={passed}
            />
          </section>

          <aside className={styles.sidePanel}>
            <h2 className={styles.panelTitle}>Readiness checks</h2>
            <p className={styles.panelText}>
              <strong>Check your understanding:</strong> Each phase concludes with an objective,
              user-executed readiness gate. A phase cannot be marked complete simply because time
              passed or cards were viewed.
            </p>
            <p className={styles.panelText}>
              <strong>Bridged to V2 modules:</strong> Opening any phase detail page also links
              directly to its corresponding enriched weekly modules.
            </p>
          </aside>
        </div>
      )}
    </AppShell>
  );
}

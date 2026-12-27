'use client';
import { reviewsForLanguage } from '@/lib/curriculum/review-language';
import {TodayActions} from '@/components/study/Connections';
import { chapterProgress, chapterHref, type ProgressView } from '@/lib/curriculum/cpp-chapters';

import Link from 'next/link';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Check,
  ChevronRight,
  Coffee,
  SlidersHorizontal,
  BookOpen,
  Clock,
} from 'lucide-react';
import { BackupReminder } from '@/components/backup/BackupReminder';
import { useDsaLearnPreviewFlag } from '@/components/dsa-learn/useDsaLearnPreviewFlag';
import { WorkspaceSkeleton } from '@/components/ui/WorkspaceSkeleton';
import { getModulesForPath } from '@/lib/curriculum/course-index';
import {
  formatMinutesLabel,
  formatRevisionPriorityLabel,
  formatSessionPhaseLabel,
} from '@/lib/curriculum/display';
import { LEARNING_DAYS } from '@/lib/db/curriculum-data';
import { resolveHomeJourney } from '@/lib/db/home-journey';
import {
  deferOrSkipScheduleItem,
  deriveProblemStates,
  getUnifiedRevisionQueue,
  getV2DsaLearnState,
  getV2ModulesProgress,
  getV2Preferences,
  getV2ProblemAttempts,
  getV2ScheduleState,
  ProgressRepository,
  saveV2Preferences,
  saveV2ScheduleState,
} from '@/lib/db/progress-repository';
import type {
  BackendTrack,
  ConceptReview,
  DailyMinutesPreset,
  DsaLearnStateV2,
  LanguageTrack,
  PathId,
  ProblemAttemptsListV2,
  SchedulePreferencesV2,
  ScheduleStateV2,
  UnifiedRevisionItem,
  UserProfile,
  UserTaskProgress,
} from '@/lib/db/types';
import {
  addCalendarDays,
  computeDailySessionPlan,
  computeForecast,
  computeNextCompletedSessionKeys,
  isDailyStepCompleted,
  previewPathSwitch,
} from '@/lib/schedule/engine';
import type {
  DailySessionStep,
  DueRevisionItem,
  ProblemStatusValue,
  ScheduleInput,
} from '@/lib/schedule/types';
import styles from './Today.module.scss';

type TodayData = {
  profile: UserProfile;
  legacyCompleted: string[];
  legacyTasks: Record<string, UserTaskProgress>;
  legacyReviews: ConceptReview[];
  v2Prefs: SchedulePreferencesV2;
  v2Modules: ProgressView;
  v2Attempts: ProblemAttemptsListV2;
  v2Schedule: ScheduleStateV2;
  revisionQueue: UnifiedRevisionItem[];
  dsaLearn: DsaLearnStateV2;
};

const PATH_LABELS: Record<PathId, string> = {
  foundations: 'Foundations',
  'internship-30w': '7-Month Internship',
  placement: 'Placements',
};

function formatCapacity(prefs: SchedulePreferencesV2): string {
  if (typeof prefs.dailyMinutes === 'number') {
    return `${prefs.dailyMinutes} min · ${prefs.daysPerWeek} days a week`;
  }
  const weeklyTotal = Object.values(prefs.dailyMinutes).reduce<number>(
    (sum, v) => sum + (typeof v === 'number' && v > 0 ? v : 0),
    0
  );
  return `${weeklyTotal} min a week · ${prefs.daysPerWeek} days`;
}

function mapUnifiedStateToScheduleStatus(
  state: ReturnType<typeof deriveProblemStates>[string]['state']
): ProblemStatusValue {
  if (state === 'needs_revision') return 'review_due';
  return state;
}

export default function TodayPage() {
  const { enabled: dsaLearnPreview } = useDsaLearnPreviewFlag();
  const [data, setData] = useState<TodayData | null>(null);
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  const [tuneOpen, setTuneOpen] = useState(false);
  const [draftPath, setDraftPath] = useState<PathId>('foundations');
  const [draftLang, setDraftLang] = useState<LanguageTrack>('cpp');
  const [draftBackend, setDraftBackend] = useState<BackendTrack>('fastapi');
  const [draftDaily, setDraftDaily] = useState<DailyMinutesPreset>(90);
  const [tuneNotice, setTuneNotice] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const [
        profile,
        records,
        v2Prefs,
        v2Modules,
        v2Attempts,
        v2Schedule,
        revisionQueue,
        dsaLearn,
      ] = await Promise.all([
        ProgressRepository.getProfile(),
        Promise.all(
          LEARNING_DAYS.map((day) => ProgressRepository.getDayProgress('local_user', day.id))
        ),
        getV2Preferences(),
        getV2ModulesProgress(),
        getV2ProblemAttempts(),
        getV2ScheduleState(),
        getUnifiedRevisionQueue(),
        getV2DsaLearnState(),
      ]);

      const day = LEARNING_DAYS.find((item) => item.sequence_index === profile.active_day_index);
      const [legacyTasks, legacyReviews] = await Promise.all([
        day ? ProgressRepository.getDayTaskProgresses('local_user', day.id) : Promise.resolve({}),
        ProgressRepository.getDueReviews('local_user', Number.MAX_SAFE_INTEGER),
      ]);

      const legacyCompleted = records.filter(r=>r?.state==='completed').map(r=>r!.learning_day_id);
      setData({
        profile, legacyCompleted, legacyTasks, legacyReviews, v2Prefs,
        v2Modules: chapterProgress(v2Modules,legacyCompleted,v2Prefs.language),
        v2Attempts,
        v2Schedule,
        revisionQueue: reviewsForLanguage(revisionQueue, v2Prefs.language),
        dsaLearn,
      });

      setDraftPath(v2Prefs.activePath);
      setDraftLang(v2Prefs.language);
      setDraftBackend(v2Prefs.backend);
      setDraftDaily(typeof v2Prefs.dailyMinutes === 'number' ? v2Prefs.dailyMinutes : 90);
      setError(false);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
    const refresh = () => {
      void load();
    };
    window.addEventListener('focus', refresh);
    window.addEventListener('foundation-progress', refresh);
    window.addEventListener('storage', refresh);
    return () => {
      window.removeEventListener('focus', refresh);
      window.removeEventListener('foundation-progress', refresh);
      window.removeEventListener('storage', refresh);
    };
  }, [load]);

  const scheduleInput: ScheduleInput | null = useMemo(() => {
    if (!data) return null;
    const completedModuleIds = Object.values(data.v2Modules)
      .filter((m) => m.status === 'evidence_logged' || m.status === 'mastered')
      .map((m) => m.moduleId);
    const inProgressModuleIds = Object.values(data.v2Modules)
      .filter((m) => m.status === 'in_progress')
      .map((m) => m.moduleId);

    const derivedProblems = deriveProblemStates(data.v2Attempts);
    const problemStatusByProviderKey: Record<string, ProblemStatusValue> = {};
    for (const [key, status] of Object.entries(derivedProblems)) {
      problemStatusByProviderKey[key] = mapUnifiedStateToScheduleStatus(status.state);
    }

    const dueRevisionItems: DueRevisionItem[] = data.revisionQueue.map((item) => ({
      id: item.id,
      title: item.title,
      kind:
        item.source === 'v2_problem'
          ? 'problem'
          : item.source === 'v2_module'
            ? 'module'
            : 'concept',
      estimatedMinutes: item.source === 'v2_problem' ? 15 : 10,
      overdueDays: Math.max(0, Math.round(item.overdueScore / 10)),
      providerKey: item.source === 'v2_problem' ? item.targetId : undefined,
      moduleId: item.source === 'v2_module' ? item.targetId : undefined,
    }));

    return {
      preferences: {
        path: data.v2Prefs.activePath,
        language: data.v2Prefs.language,
        backend: data.v2Prefs.backend,
        startDate: data.v2Prefs.startDate,
        timezone: data.v2Prefs.timezone,
        targetDate: data.v2Prefs.targetDate,
        daysPerWeek: data.v2Prefs.daysPerWeek,
        dailyMinutes: data.v2Prefs.dailyMinutes,
        intensity: data.v2Prefs.intensity,
        examWindows: data.v2Prefs.examWindows,
      },
      completedModuleIds,
      inProgressModuleIds,
      problemStatusByProviderKey,
      dueRevisionItems,
      pinnedSessions: data.v2Schedule.pinnedSessions,
      manualSkips: data.v2Schedule.manualSkips,
    };
  }, [data]);

  const plan = useMemo(
    () => (scheduleInput ? computeDailySessionPlan(scheduleInput) : null),
    [scheduleInput]
  );

  const forecast = useMemo(
    () => (scheduleInput ? computeForecast(scheduleInput) : null),
    [scheduleInput]
  );

  const switchPreview = useMemo(() => {
    if (!scheduleInput || !data) return null;
    const changed =
      draftPath !== data.v2Prefs.activePath ||
      draftLang !== data.v2Prefs.language ||
      draftBackend !== data.v2Prefs.backend ||
      (typeof data.v2Prefs.dailyMinutes === 'number' &&
        draftDaily !== data.v2Prefs.dailyMinutes);
    if (!changed) return null;
    return previewPathSwitch(
      {
        ...scheduleInput,
        preferences: {
          ...scheduleInput.preferences,
          dailyMinutes: draftDaily,
        },
      },
      draftPath,
      draftLang,
      draftBackend
    );
  }, [scheduleInput, data, draftPath, draftLang, draftBackend, draftDaily]);

  const journey = data
    ? resolveHomeJourney(
        data.profile.active_day_index,
        data.legacyCompleted,
        data.legacyTasks,
        data.profile.preferred_mode
      )
    : null;

  const upcomingModules = useMemo(() => {
    if (!data) return [];
    const pathModules = getModulesForPath(
      data.v2Prefs.activePath,
      data.v2Prefs.language,
      data.v2Prefs.backend
    );
    const completedSet = new Set(
      Object.values(data.v2Modules)
        .filter((m) => m.status === 'evidence_logged' || m.status === 'mastered')
        .map((m) => m.moduleId)
    );
    const activeId = plan?.primaryAction.moduleId;
    return pathModules
      .filter((m) => !completedSet.has(m.id) && m.id !== activeId)
      .slice(0, 2);
  }, [data, plan]);

  const handleApplyTune = async () => {
    setBusy(true);
    setTuneNotice(null);
    try {
      await saveV2Preferences({
        activePath: draftPath,
        language: draftLang,
        backend: draftBackend,
        dailyMinutes: draftDaily,
      });
      await ProgressRepository.updateProfile('local_user', {
        preferred_daily_minutes: draftDaily,
      });
      await load();
      setTuneNotice('Plan saved.');
      setTuneOpen(false);
    } catch {
      setError(true);
    } finally {
      setBusy(false);
    }
  };

  const handleToggleCadenceStep = async (step: DailySessionStep, currentlyDone: boolean) => {
    if (!plan || !data) return;
    setBusy(true);
    try {
      const nextCompleted = computeNextCompletedSessionKeys(
        data.v2Schedule.completedSessionKeys,
        plan.date,
        step,
        !currentlyDone
      );
      await saveV2ScheduleState({
        ...data.v2Schedule,
        completedSessionKeys: nextCompleted,
      });
      await load();
    } finally {
      setBusy(false);
    }
  };

  const handleDeferItem = async (itemId: string) => {
    if (!plan) return;
    setBusy(true);
    try {
      const tomorrow = addCalendarDays(plan.date, 1);
      await deferOrSkipScheduleItem({
        itemId,
        action: 'defer',
        originalDate: plan.date,
        deferredToDate: tomorrow,
        reason: 'Deferred from Today session cadence',
      });
      await load();
    } finally {
      setBusy(false);
    }
  };

  const legacyDay = data?.v2Prefs.language === 'cpp' ? journey?.day : undefined;
  const guidedDay = legacyDay?.phase_id === 'P0' && plan?.primaryAction.moduleId &&
    (data?.v2Prefs.activePath === 'foundations' || chapterHref(plan.primaryAction.moduleId,'cpp').startsWith('/app/subjects/'))
    ? legacyDay : undefined;
  const courseDone = data?.legacyCompleted.filter(id => id.startsWith('P0-D')).length ?? 0;
  const nextLesson = guidedDay && LEARNING_DAYS.find(day =>
    day.phase_id === 'P0' && day.sequence_index === guidedDay.sequence_index + 1);
  const legacyHref = legacyDay ? `/app/learn/${legacyDay.phase_id}/${legacyDay.id}` : '/app/subjects';

  const completedCountTotal = data
    ? data.legacyCompleted.length +
      Object.values(data.v2Modules).filter(
        (m) => m.status === 'evidence_logged' || m.status === 'mastered'
      ).length
    : 0;

  const focusHref = guidedDay ? legacyHref :
    plan?.primaryAction.moduleId
      ? `/app/learn/module/${encodeURIComponent(plan.primaryAction.moduleId)}`
      : plan?.primaryAction.routeHref ?? '/app/review';

  const completedSessionKeys = useMemo(
    () => data?.v2Schedule.completedSessionKeys ?? [],
    [data]
  );

  const duePreview = data ? data.revisionQueue.slice(0, 3) : [];

  return (
    <>
      <div className={styles.home}>
        <header className={styles.heading}>
          <h1>Today</h1>
          {data && <button type="button" className={styles.textLink} aria-expanded={tuneOpen}
            onClick={() => setTuneOpen(open => !open)}>
            <SlidersHorizontal size={16} aria-hidden="true" />
            {tuneOpen ? 'Close' : 'Edit plan'}
          </button>}
        </header>

        {error ? (
          <section className={styles.empty} role="alert">
            <h2>Your progress couldn’t be loaded</h2>
            <p>
              Check that browser storage is available, then try again. Your saved work has not been
              reset.
            </p>
            <button type="button" className="buttonPrimary" onClick={() => void load()}>
              Try again
            </button>
          </section>
        ) : loading || !data || !plan || !forecast ? (
          <WorkspaceSkeleton />
        ) : (
          <>
            {tuneNotice && (
              <p className={styles.backlogNote} role="status">
                {tuneNotice}
              </p>
            )}

            {tuneOpen && (
              <section className={styles.tunePanel} aria-label="Edit your plan">
                <div className={styles.tuneGrid}>
                  <div className={styles.tuneField}>
                    <label htmlFor="today-tune-path">Study Path</label>
                    <select
                      id="today-tune-path"
                      value={draftPath}
                      onChange={(e) => setDraftPath(e.target.value as PathId)}
                    >
                      <option value="foundations">Foundations</option>
                      <option value="internship-30w">7-Month Internship</option>
                      <option value="placement">Placements</option>
                    </select>
                  </div>
                  <div className={styles.tuneField}>
                    <label htmlFor="today-tune-lang">Language</label>
                    <select
                      id="today-tune-lang"
                      value={draftLang}
                      onChange={(e) => setDraftLang(e.target.value as LanguageTrack)}
                    >
                      <option value="cpp">C++</option>
                      <option value="java">Java</option>
                    </select>
                  </div>
                  <div className={styles.tuneField}>
                    <label htmlFor="today-tune-backend">Backend</label>
                    <select
                      id="today-tune-backend"
                      value={draftBackend}
                      onChange={(e) => setDraftBackend(e.target.value as BackendTrack)}
                    >
                      <option value="fastapi">Python FastAPI</option>
                      <option value="spring">Java Spring Boot</option>
                    </select>
                  </div>
                  <div className={styles.tuneField}>
                    <label htmlFor="today-tune-daily">Daily Capacity</label>
                    <select
                      id="today-tune-daily"
                      value={draftDaily}
                      onChange={(e) =>
                        setDraftDaily(Number(e.target.value) as DailyMinutesPreset)
                      }
                    >
                      <option value={45}>45 min / day</option>
                      <option value={60}>60 min / day</option>
                      <option value={90}>90 min / day</option>
                      <option value={120}>120 min / day</option>
                      <option value={150}>150 min / day</option>
                    </select>
                  </div>
                </div>

                {switchPreview && (
                  <div className={styles.previewBox} role="status">
                    Your progress stays saved. This plan adds {switchPreview.newlyAddedModules} modules
                    and sets aside {switchPreview.hiddenOrDeferredModules}.
                  </div>
                )}

                <div className={styles.tuneFooter}>
                  <button
                    type="button"
                    className="buttonPrimary"
                    disabled={busy}
                    onClick={() => void handleApplyTune()}
                  >
                    Apply changes
                  </button>
                  <button
                    type="button"
                    className="buttonTertiary"
                    onClick={() => setTuneOpen(false)}
                  >
                    Close
                  </button>
                </div>
              </section>
            )}

            {(plan.isExamMode || data.profile.preferred_mode === 'maintenance') && (
              <div className={styles.examBanner} role="note">
                <div>
                  <strong>
                    {plan.examWindowLabel
                      ? `Exam Mode: ${plan.examWindowLabel}`
                      : 'Maintenance Mode Active'}
                  </strong>
                  <p>
                    {plan.capacityMinutes === 0
                      ? 'Today is paused for exams (0 min new load). Your progress stays untouched.'
                      : `Study load is gently capped at ${formatMinutesLabel(plan.capacityMinutes)} today—focused on light recall only.`}
                  </p>
                </div>
                <Link prefetch={false} href="/app/settings" className="buttonSecondary">
                  Manage exam windows
                </Link>
              </div>
            )}

            {plan.isRestDay || plan.capacityMinutes === 0 ? (
              <section className={styles.focusCard} aria-labelledby="rest-card-title">
                <div className={styles.cardTop}>
                  <span className={styles.tag}>
                    <Coffee size={15} aria-hidden="true" />{' '}
                    {plan.isExamMode ? 'EXAM PAUSE' : 'FLEXIBLE REST DAY'}
                  </span>
                  <span className={styles.lessonNumber}>
                    WEEK {String(plan.weekNumber).padStart(2, '0')}
                  </span>
                </div>
                <div className={styles.focusLayout}>
                  <div>
                    <h2 id="rest-card-title">{plan.primaryAction.title}</h2>
                    <p>{plan.backlogSummary.message ?? plan.primaryAction.reason}</p>
                    <div className={styles.focusCtas}>
                      <Link prefetch={false} href="/app/review" className="buttonSecondary">
                        Optional light recall <ArrowRight size={15} aria-hidden="true" />
                      </Link>
                      <Link prefetch={false} href="/app/settings" className={styles.textLink}>
                        Adjust weekly schedule
                      </Link>
                    </div>
                  </div>
                </div>
              </section>
            ) : (
              <section className={styles.focusCard} aria-labelledby="current-focus-title">
                <div className={styles.lessonHero}>
                  <div>
                    <span className={styles.kicker}><BookOpen size={17} aria-hidden/>{PATH_LABELS[data.v2Prefs.activePath]} · {data.v2Prefs.language === 'cpp' ? 'C++' : 'Java'} · Week {plan.weekNumber}</span>
                    <h2 id="current-focus-title">{guidedDay?.title ?? plan.primaryAction.title}</h2>
                    <p>{guidedDay?.sequence_index === 1 ? 'Run a program that prints a greeting. Then fix a missing semicolon and see why it matters.' : guidedDay?.goal ?? plan.primaryAction.reason}</p>
                    <div className={styles.focusCtas}>
                      <Link prefetch={false} href={focusHref} className="buttonPrimary" id="continue-learning-action">
                        {guidedDay ? (guidedDay.sequence_index > 1 || Object.keys(data.legacyTasks).length ? 'Continue lesson' : 'Start lesson') : plan.primaryAction.moduleId ? data.v2Modules[plan.primaryAction.moduleId] ? 'Continue lesson' : 'Start lesson' : 'Start review'}
                        <ArrowRight size={17} aria-hidden="true" />
                      </Link>
                      <span className={styles.studyTime}><Clock size={16} aria-hidden/>{plan.plannedMinutes} min today</span>
                    </div>
                  </div>
                  <aside className={styles.planSummary}>
                    <strong>Your study plan</strong>
                    <span>{formatCapacity(data.v2Prefs)}</span>
                    <span>{forecast.status === 'paused_exam' ? 'Paused for exams' : 'Estimated finish · ' + forecast.estimatedCompletionDate}</span>
                    <Link prefetch={false} href="/app/roadmap">View roadmap <ChevronRight size={15}/></Link>
                  </aside>
                </div>
                {guidedDay ? <Link prefetch={false} className={styles.chapterLink} href="/app/subjects/cpp">
                  <span>C++ foundations <ChevronRight size={15} aria-hidden/></span>
                  <small>{courseDone} of 30 complete</small>
                  <progress max={30} value={courseDone} data-complete={courseDone === 30} aria-label="Completed C++ lessons" />
                </Link> : <details className={styles.planDetails}>
                  <summary>Today’s checklist <span>{plan.steps.filter(step => isDailyStepCompleted(plan.date,step,completedSessionKeys)).length} of {plan.steps.length} done</span></summary>
                  {plan.backlogSummary.message && (
                    <p className={styles.backlogNote}>{plan.backlogSummary.message}</p>
                  )}

                  <ul className={styles.cadenceList}>
                    {plan.steps.map((step) => {
                      const isDone = isDailyStepCompleted(plan.date, step, completedSessionKeys);
                      const firstModuleItem = step.items.find((i) => i.moduleId);
                      return (
                        <li
                          key={step.bindingKey}
                          className={styles.cadenceRow}
                          data-done={isDone ? 'true' : 'false'}
                        >
                          <div className={styles.cadenceMain}>
                            <div className={styles.cadenceStepTop}>
                              <span className={styles.phaseTag}>
                                {formatSessionPhaseLabel(step.phase)}
                              </span>
                              <strong>{step.title}</strong>
                              <span className={styles.lessonNumber}>
                                {formatMinutesLabel(step.targetMinutes)}
                              </span>
                            </div>
                            {step.items.length > 0 ? (
                              <ul className={styles.cadenceItems}>
                                {step.items.map((item) => {
                                  const href = item.moduleId
                                    ? chapterHref(item.moduleId, data.v2Prefs.language)
                                    : item.routeHref ?? '/app/review';
                                  return (
                                    <li key={item.id}>
                                      <Link prefetch={false} href={href}>
                                        <span>{item.title}</span>
                                        <ChevronRight size={13} aria-hidden="true" />
                                      </Link>
                                      {item.reason && <span>({item.reason})</span>}
                                    </li>
                                  );
                                })}
                              </ul>
                            ) : (
                              <span className={styles.pacing}>
                                {step.optional
                                  ? 'Optional within today’s time cap.'
                                  : 'Open your active module to log this step.'}
                              </span>
                            )}
                          </div>

                          <div className={styles.cadenceControls}>
                            <button
                              type="button"
                              className={isDone ? 'buttonSecondary' : 'buttonPrimary'}
                              disabled={busy}
                              onClick={() => void handleToggleCadenceStep(step, isDone)}
                            >
                              {isDone ? (
                                <>
                                  <Check size={14} aria-hidden="true" />
                                  <span>Done</span>
                                </>
                              ) : (
                                <span>Complete step</span>
                              )}
                            </button>
                            {firstModuleItem?.moduleId && !isDone && (
                              <button
                                type="button"
                                className="buttonTertiary"
                                disabled={busy}
                                onClick={() => void handleDeferItem(firstModuleItem.moduleId!)}
                              >
                                Move to tomorrow
                              </button>
                            )}
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                </details>}
              </section>
            )}

            <TodayActions due={data.revisionQueue.length}/>
            {nextLesson && <section className={styles.nextLesson} aria-label="Up next">
              <span>Up next · Lesson {nextLesson.sequence_index}</span>
              <Link prefetch={false} href={'/app/learn/P0/'+nextLesson.id}>
                <strong>{nextLesson.title}</strong>
                <span>Preview <ChevronRight size={16} aria-hidden/></span>
              </Link>
            </section>}

            {dsaLearnPreview && (
              <section className={styles.nextLesson} aria-label="Continue DSA Learn">
                <span>
                  DSA Learn · Resume{' '}
                  {Object.values(data.dsaLearn.lessonStatusBySlug).filter(s => s.state === 'completed').length} completed ·{' '}
                  {data.dsaLearn.starredSlugs.length} starred
                </span>
                <Link
                  prefetch={false}
                  href={`/app/subjects/dsa/learn/${data.dsaLearn.lastLessonSlug || 'course-introduction'}`}
                >
                  <strong>
                    Continue DSA Learn ({data.dsaLearn.lastLessonSlug || 'course-introduction'})
                  </strong>
                  <span>
                    Open reader <ChevronRight size={16} aria-hidden />
                  </span>
                </Link>
              </section>
            )}

            {duePreview.length > 0 && <section className={styles.recallPreview} aria-labelledby="revisit-title">
              <div>
                <h2 id="revisit-title">Ready for review ({data.revisionQueue.length})</h2>
              </div>
              {duePreview.length > 0 && (
                <ul>
                  {duePreview.map((item) => (
                    <li key={item.id}>
                      <span>{item.title}</span>
                      <span className={styles.lessonNumber}>
                        {formatRevisionPriorityLabel(item.priority)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
              <Link prefetch={false} href="/app/review">
                <span>Review now</span>
                <ArrowRight size={15} aria-hidden="true" />
              </Link>
            </section>}

            {!guidedDay && <div className={styles.below}>
              <section className={styles.upNext}>
                <div className={styles.sectionTitle}>
                  <h2>Up next</h2>
                  <Link prefetch={false} href="/app/subjects" className={styles.textLink}>All courses</Link>
                </div>
                {upcomingModules.length > 0 ? (
                  <ol className={styles.rhythm}>
                    {upcomingModules.map((mod) => (
                      <li key={mod.id}>
                        <span>Week {mod.weekRange[0]}</span>
                        <div>
                          <Link prefetch={false} href={chapterHref(mod.id, data.v2Prefs.language)}>
                            <h3>
                              {mod.title} <ChevronRight size={14} aria-hidden="true" />
                            </h3>
                          </Link>
                          <p>{mod.learningGoals[0] ?? mod.completionEvidence}</p>
                        </div>
                      </li>
                    ))}
                  </ol>
                ) : (
                  <p className={styles.quiet}>
                    You’ve worked through the active modules in this path. Revisit Recall or browse
                    all subjects anytime.
                  </p>
                )}
              </section>

            </div>}
            {legacyDay && !guidedDay && (data.legacyCompleted.length > 0 || Object.keys(data.legacyTasks).length > 0) &&
              <Link prefetch={false} className={styles.textLink} href={legacyHref}>Resume guided C++ lesson · {legacyDay.title}</Link>}
            <BackupReminder completed={completedCountTotal} />
          </>
        )}
      </div>
    </>
  );
}

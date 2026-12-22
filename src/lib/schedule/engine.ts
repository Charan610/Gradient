import rawCatalog from '../generated/schedule.json';
import type {
  CurriculumModuleRecord,
  DailySessionActionItem,
  DailySessionPlan,
  DailySessionStep,
  DailySessionStepPhase,
  DsaProblemRecord as FullDsaProblem,
  DueRevisionItem,
  ExamWindow,
  ManualSkip,
  NormalizedBackend,
  NormalizedLanguage,
  NormalizedPathId,
  PathIdInput,
  PathSwitchPreview,
  PinnedSession,
  ProblemStatusValue,
  ResourceRecord as FullResource,
  ScheduleForecast,
  ScheduleInput,
  SchedulePreferences,
  SqlProblemRecord as FullSqlProblem,
  WeekdayKey,
  WeekdayMinutesMap,
  WeeklyPlanRecord,
  WeeklyTimelineExamOverlay,
  WeeklyTimelineWeek,
} from './types';

// ==============================================================================
// CATALOG INDEXING (READ-ONLY STATIC DATA)
// ==============================================================================

type DsaProblemRecord = Omit<FullDsaProblem, 'sheet' | 'learning_resource_id' | 'suggested_month'>;
type SqlProblemRecord = Omit<FullSqlProblem, 'section' | 'studyplan'>;
type ResourceRecord = Pick<FullResource, 'id' | 'title' | 'url' | 'estimated_minutes'>;

const CATALOG = rawCatalog as unknown as {
  curriculum_modules: CurriculumModuleRecord[];
  dsa_problems: DsaProblemRecord[];
  sql_problems: SqlProblemRecord[];
  resources: ResourceRecord[];
  weekly_plan: WeeklyPlanRecord[];
  starter_dsa_exercise_resource_ids: string[];
};

const ALL_MODULES: readonly CurriculumModuleRecord[] = CATALOG.curriculum_modules;
const ALL_DSA_PROBLEMS: readonly DsaProblemRecord[] = CATALOG.dsa_problems;
const ALL_SQL_PROBLEMS: readonly SqlProblemRecord[] = CATALOG.sql_problems;
const ALL_WEEKLY_PLAN: readonly WeeklyPlanRecord[] = CATALOG.weekly_plan;
const STARTER_RESOURCE_IDS: readonly string[] =
  CATALOG.starter_dsa_exercise_resource_ids ?? [];

const MODULE_BY_ID = new Map<string, CurriculumModuleRecord>(
  ALL_MODULES.map((m) => [m.id, m])
);
const RESOURCE_BY_ID = new Map<string, ResourceRecord>(
  CATALOG.resources.map((r) => [r.id, r])
);

const WEEKDAY_KEYS_UTC: readonly WeekdayKey[] = [
  'sun',
  'mon',
  'tue',
  'wed',
  'thu',
  'fri',
  'sat',
];

const MASTERED_PROBLEM_STATUSES = new Set<ProblemStatusValue>([
  'mastered',
  'solved_independent',
  'solved_independently',
  'reattempted_independent',
]);

const DEFAULT_INTERNSHIP_TARGET_WEEKS = 30;
const MAX_FORECAST_WEEKS = 260;

// ==============================================================================
// NORMALIZATION HELPERS
// ==============================================================================

export function normalizePathId(path: PathIdInput | string): NormalizedPathId {
  const normalized = path.trim().toLowerCase();
  if (normalized === 'foundations') return 'foundations';
  if (normalized === 'internship-7m' || normalized === 'internship-30w') {
    return 'internship-7m';
  }
  if (normalized === 'placements' || normalized === 'placement') {
    return 'placements';
  }
  throw new Error(`Unsupported path id: '${path}'.`);
}

export function normalizeLanguage(language: string): NormalizedLanguage {
  const normalized = language.trim().toLowerCase();
  if (normalized === 'java') return 'java';
  if (normalized === 'cpp' || normalized === 'c++') return 'cpp';
  throw new Error(`Unsupported language: '${language}'.`);
}

export function normalizeBackend(backend: string): NormalizedBackend {
  const normalized = backend.trim().toLowerCase();
  if (normalized === 'python_fastapi' || normalized === 'fastapi') {
    return 'python_fastapi';
  }
  if (normalized === 'java_spring' || normalized === 'spring') {
    return 'java_spring';
  }
  throw new Error(`Unsupported backend: '${backend}'.`);
}

// ==============================================================================
// PURE UTC CALENDAR DATE HELPERS
// ==============================================================================

function toDayIndex(isoDate: string): number {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate.trim());
  if (!match) {
    throw new Error(`Invalid YYYY-MM-DD calendar date: '${isoDate}'.`);
  }
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const ms = Date.UTC(year, month - 1, day);
  const dt = new Date(ms);
  if (
    dt.getUTCFullYear() !== year ||
    dt.getUTCMonth() !== month - 1 ||
    dt.getUTCDate() !== day
  ) {
    throw new Error(`Non-existent calendar date: '${isoDate}'.`);
  }
  return Math.floor(ms / 86_400_000);
}

function fromDayIndex(dayIndex: number): string {
  const dt = new Date(dayIndex * 86_400_000);
  const y = dt.getUTCFullYear();
  const m = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const d = String(dt.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function addDays(isoDate: string, days: number): string {
  return fromDayIndex(toDayIndex(isoDate) + days);
}

export const addCalendarDays = addDays;

export function computeStepBindingKey(
  phase: DailySessionStepPhase,
  items: readonly DailySessionActionItem[],
  focusModuleId?: string | null
): string {
  if (items.length > 0) {
    const itemTokens = [...new Set(items.map((item) => item.id))].sort();
    return `${phase}:${itemTokens.join('+')}`;
  }
  return `${phase}:empty:${focusModuleId ?? 'none'}`;
}

export function buildStepSessionKey(
  date: string,
  step: Pick<DailySessionStep, 'bindingKey'>
): string {
  return `${date}:${step.bindingKey}`;
}

export function isDailyStepCompleted(
  date: string,
  step: Pick<DailySessionStep, 'stepId' | 'phase' | 'bindingKey' | 'items'>,
  completedSessionKeys: readonly string[]
): boolean {
  const keySet = new Set(completedSessionKeys);
  if (keySet.has(buildStepSessionKey(date, step))) {
    return true;
  }
  if (step.items.length > 0) {
    return step.items.every((item) => keySet.has(`${date}:item:${step.phase}:${item.id}`));
  }
  return false;
}

export function computeNextCompletedSessionKeys(
  existingKeys: readonly string[],
  date: string,
  step: Pick<DailySessionStep, 'stepId' | 'phase' | 'bindingKey' | 'items'>,
  completed: boolean
): string[] {
  const primaryKey = buildStepSessionKey(date, step);
  const legacyKey = `${date}:${step.stepId}`;
  const itemKeys = step.items.map((item) => `${date}:item:${step.phase}:${item.id}`);

  const filtered = existingKeys.filter(
    (k) => k !== primaryKey && k !== legacyKey && !itemKeys.includes(k)
  );
  if (completed) {
    filtered.push(primaryKey, ...itemKeys);
  }
  return filtered;
}

function diffDays(fromDate: string, toDate: string): number {
  return toDayIndex(toDate) - toDayIndex(fromDate);
}

function getWeekdayKey(isoDate: string): WeekdayKey {
  const dt = new Date(toDayIndex(isoDate) * 86_400_000);
  return WEEKDAY_KEYS_UTC[dt.getUTCDay()];
}

export function resolveTodayDate(
  todayDate: string | undefined,
  timezone: string
): string {
  if (todayDate) {
    toDayIndex(todayDate);
    return todayDate;
  }
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: timezone || 'UTC',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
  return formatter.format(new Date());
}

// ==============================================================================
// MODULE & PROBLEM FILTERING
// ==============================================================================

function isModuleIncludedForTrack(
  mod: CurriculumModuleRecord,
  path: NormalizedPathId,
  language: NormalizedLanguage,
  backend: NormalizedBackend
): boolean {
  if (language === 'cpp' && (mod.path === 'java_only' || mod.path === 'java_spring')) return false;
  if (backend === 'python_fastapi' && mod.path === 'java_spring') return false;
  if (backend === 'java_spring' && mod.path === 'python_fastapi') return false;

  if (path === 'foundations') {
    return (
      mod.path !== 'post_internship' &&
      mod.priority === 'core' &&
      mod.week_range[1] <= 8
    );
  }
  if (path === 'internship-7m') {
    return mod.path !== 'post_internship' && mod.priority !== 'stretch';
  }
  return true;
}

export function getFilteredModules(
  path: PathIdInput | string,
  language: string,
  backend: string
): CurriculumModuleRecord[] {
  const normPath = normalizePathId(path);
  const normLang = normalizeLanguage(language);
  const normBackend = normalizeBackend(backend);
  return ALL_MODULES.filter((mod) =>
    isModuleIncludedForTrack(mod, normPath, normLang, normBackend)
  );
}

export function getFilteredProblems(path: PathIdInput | string): {
  dsa: DsaProblemRecord[];
  sql: SqlProblemRecord[];
} {
  const normPath = normalizePathId(path);
  if (normPath === 'foundations') {
    const foundationModuleIds = new Set(
      ALL_MODULES.filter(
        (m) =>
          m.path !== 'post_internship' &&
          m.priority === 'core' &&
          m.week_range[1] <= 8
      ).map((m) => m.id)
    );
    return {
      dsa: ALL_DSA_PROBLEMS.filter(
        (p) =>
          p.priority === 'recommended' && foundationModuleIds.has(p.pattern_id)
      ),
      sql: ALL_SQL_PROBLEMS.filter(
        (p) =>
          p.priority === 'recommended' && foundationModuleIds.has(p.module_id)
      ),
    };
  }
  if (normPath === 'internship-7m') {
    return {
      dsa: ALL_DSA_PROBLEMS.filter((p) => p.priority === 'recommended'),
      sql: ALL_SQL_PROBLEMS.filter((p) => p.priority === 'recommended'),
    };
  }
  return {
    dsa: [...ALL_DSA_PROBLEMS],
    sql: [...ALL_SQL_PROBLEMS],
  };
}

// ==============================================================================
// CAPACITY & EXAM WINDOW RESOLUTION
// ==============================================================================

function isWeekdayMap(
  dailyMinutes: SchedulePreferences['dailyMinutes']
): dailyMinutes is WeekdayMinutesMap {
  return typeof dailyMinutes === 'object' && dailyMinutes !== null;
}

function getStudyDaysPerWeek(prefs: SchedulePreferences): number {
  if (isWeekdayMap(prefs.dailyMinutes)) {
    const activeDays = Object.values(prefs.dailyMinutes).filter(
      (v) => typeof v === 'number' && v > 0
    ).length;
    return Math.max(1, activeDays);
  }
  return Math.max(1, Math.min(7, Math.round(prefs.daysPerWeek)));
}

function getBaseWeeklyMinutes(
  prefs: SchedulePreferences,
  weeklyPresetMinutes?: number
): number {
  if (typeof weeklyPresetMinutes === 'number' && weeklyPresetMinutes > 0) {
    return weeklyPresetMinutes;
  }
  if (isWeekdayMap(prefs.dailyMinutes)) {
    const total = Object.values(prefs.dailyMinutes).reduce<number>(
      (sum, v) => sum + (typeof v === 'number' && v > 0 ? v : 0),
      0
    );
    return Math.max(0, total);
  }
  return Math.max(0, prefs.dailyMinutes) * getStudyDaysPerWeek(prefs);
}

function findActiveExamWindows(
  examWindows: readonly ExamWindow[],
  date: string
): ExamWindow[] {
  return examWindows.filter(
    (w) => w.startDate <= date && date <= w.endDate
  );
}

function pickStrictestExamWindow(
  windows: readonly ExamWindow[]
): ExamWindow | null {
  if (windows.length === 0) return null;
  return [...windows].sort(
    (a, b) => a.weeklyMinutesCap - b.weeklyMinutesCap
  )[0];
}

interface DayCapacityResolution {
  isRestDay: boolean;
  isExamMode: boolean;
  examWindowLabel: string | null;
  capacityMinutes: number;
  baseWeeklyMinutes: number;
}

function resolveDayCapacity(
  prefs: SchedulePreferences,
  date: string,
  weeklyPresetMinutes?: number
): DayCapacityResolution {
  const studyDays = getStudyDaysPerWeek(prefs);
  const baseWeekly = getBaseWeeklyMinutes(prefs, weeklyPresetMinutes);
  const activeExam = pickStrictestExamWindow(
    findActiveExamWindows(prefs.examWindows ?? [], date)
  );
  const isExamMode = Boolean(activeExam) || prefs.intensity === 'exam';
  const examWindowLabel = activeExam
    ? activeExam.label
    : prefs.intensity === 'exam'
      ? 'Exam mode'
      : null;

  let isRestDay = false;
  let baseDayCap = 0;

  if (isWeekdayMap(prefs.dailyMinutes)) {
    const dayMin = prefs.dailyMinutes[getWeekdayKey(date)] ?? 0;
    if (dayMin <= 0) {
      isRestDay = true;
      baseDayCap = 0;
    } else if (
      typeof weeklyPresetMinutes === 'number' &&
      weeklyPresetMinutes > 0 &&
      baseWeekly > 0
    ) {
      const rawSum = Object.values(prefs.dailyMinutes).reduce<number>(
        (s, v) => s + (typeof v === 'number' && v > 0 ? v : 0),
        0
      );
      baseDayCap =
        rawSum > 0
          ? Math.max(1, Math.round((dayMin / rawSum) * weeklyPresetMinutes))
          : 0;
    } else {
      baseDayCap = dayMin;
    }
  } else {
    const offset = ((diffDays(prefs.startDate, date) % 7) + 7) % 7;
    if (offset >= studyDays) {
      isRestDay = true;
      baseDayCap = 0;
    } else if (
      typeof weeklyPresetMinutes === 'number' &&
      weeklyPresetMinutes > 0
    ) {
      baseDayCap = Math.floor(weeklyPresetMinutes / studyDays);
    } else {
      baseDayCap = Math.max(0, Math.round(prefs.dailyMinutes));
    }
  }

  if (isRestDay) {
    return {
      isRestDay: true,
      isExamMode,
      examWindowLabel,
      capacityMinutes: 0,
      baseWeeklyMinutes: baseWeekly,
    };
  }

  if (activeExam) {
    if (activeExam.weeklyMinutesCap <= 0) {
      return {
        isRestDay: false,
        isExamMode: true,
        examWindowLabel,
        capacityMinutes: 0,
        baseWeeklyMinutes: baseWeekly,
      };
    }
    const cappedWeekly = Math.min(baseWeekly, activeExam.weeklyMinutesCap);
    const perStudyDayCap =
      cappedWeekly >= studyDays
        ? Math.floor(cappedWeekly / studyDays)
        : 1;
    return {
      isRestDay: false,
      isExamMode: true,
      examWindowLabel,
      capacityMinutes: Math.min(baseDayCap, perStudyDayCap),
      baseWeeklyMinutes: baseWeekly,
    };
  }

  if (prefs.intensity === 'exam') {
    const examFallbackDaily = Math.min(
      baseDayCap,
      Math.max(15, Math.floor(baseDayCap * 0.35))
    );
    return {
      isRestDay: false,
      isExamMode: true,
      examWindowLabel,
      capacityMinutes: examFallbackDaily,
      baseWeeklyMinutes: baseWeekly,
    };
  }

  return {
    isRestDay: false,
    isExamMode: false,
    examWindowLabel: null,
    capacityMinutes: baseDayCap,
    baseWeeklyMinutes: baseWeekly,
  };
}

// ==============================================================================
// STEP BUDGETING & RESOURCE/PROBLEM SELECTION
// ==============================================================================

interface StepBudgets {
  recall: number;
  learn: number;
  implement: number;
  practise: number;
  revise: number;
}

function roundTo5(value: number): number {
  return Math.round(value / 5) * 5;
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function computeStepBudgets(
  capacityMinutes: number,
  isExamMode: boolean
): StepBudgets {
  if (capacityMinutes <= 0) {
    return { recall: 0, learn: 0, implement: 0, practise: 0, revise: 0 };
  }

  if (isExamMode) {
    const recall =
      capacityMinutes >= 10
        ? Math.max(5, Math.floor(capacityMinutes * 0.4))
        : 0;
    const revise = capacityMinutes - recall;
    return { recall, learn: 0, implement: 0, practise: 0, revise };
  }

  if (capacityMinutes <= 50) {
    const recall = Math.min(
      capacityMinutes,
      Math.max(5, Math.round(capacityMinutes * 0.12))
    );
    const revise = Math.min(
      capacityMinutes - recall,
      Math.max(5, Math.round(capacityMinutes * 0.2))
    );
    const remaining = Math.max(0, capacityMinutes - recall - revise);
    const learn = Math.ceil(remaining / 2);
    const implement = remaining - learn;
    return { recall, learn, implement, practise: 0, revise };
  }

  let recall = clamp(roundTo5(capacityMinutes * 0.1), 5, 20);
  let revise = clamp(roundTo5(capacityMinutes * 0.1), 5, 20);
  let learn = clamp(roundTo5(capacityMinutes * 0.21), 15, 35);
  let implement = clamp(roundTo5(capacityMinutes * 0.21), 15, 35);

  const nonPractise = recall + revise + learn + implement;
  if (nonPractise > capacityMinutes) {
    const scale = capacityMinutes / nonPractise;
    recall = Math.floor(recall * scale);
    revise = Math.floor(revise * scale);
    learn = Math.floor(learn * scale);
    implement = capacityMinutes - recall - revise - learn;
  }
  const practise = Math.max(
    0,
    capacityMinutes - (recall + learn + implement + revise)
  );

  return { recall, learn, implement, practise, revise };
}

function getSkipMaps(manualSkips: readonly ManualSkip[], todayDate: string) {
  const skippedIds = new Set<string>();
  const deferredFutureIds = new Set<string>();
  const deferredTodayIds = new Set<string>();

  for (const entry of manualSkips) {
    if (entry.action === 'skip') {
      skippedIds.add(entry.itemId);
    } else if (entry.action === 'defer') {
      if (entry.deferredToDate && entry.deferredToDate > todayDate) {
        deferredFutureIds.add(entry.itemId);
      } else {
        deferredTodayIds.add(entry.itemId);
      }
    }
  }
  return { skippedIds, deferredFutureIds, deferredTodayIds };
}

function arePrerequisitesMet(
  mod: CurriculumModuleRecord,
  filteredModuleIds: ReadonlySet<string>,
  completedSet: ReadonlySet<string>
): boolean {
  for (const prereqId of mod.prerequisite_module_ids) {
    if (filteredModuleIds.has(prereqId) && !completedSet.has(prereqId)) {
      return false;
    }
  }
  return true;
}

function selectPrimaryResourceForModule(
  mod: CurriculumModuleRecord,
  language: NormalizedLanguage
): ResourceRecord | null {
  const candidateIds =
    mod.path === 'java_or_cpp' &&
    language === 'cpp' &&
    mod.alternative_resource_ids.length > 0
      ? mod.alternative_resource_ids
      : mod.primary_resource_ids.length > 0
        ? mod.primary_resource_ids
        : mod.alternative_resource_ids;

  for (const id of candidateIds) {
    const resource = RESOURCE_BY_ID.get(id);
    if (resource) return resource;
  }
  return null;
}

function selectFocusModule(
  filteredModules: readonly CurriculumModuleRecord[],
  filteredModuleIds: ReadonlySet<string>,
  completedSet: ReadonlySet<string>,
  inProgressSet: ReadonlySet<string>,
  skippedIds: ReadonlySet<string>,
  deferredFutureIds: ReadonlySet<string>,
  deferredTodayIds: ReadonlySet<string>,
  currentWeekNumber: number
): CurriculumModuleRecord | null {
  const candidates = filteredModules.filter(
    (m) =>
      !completedSet.has(m.id) &&
      !skippedIds.has(m.id) &&
      !deferredFutureIds.has(m.id)
  );
  if (candidates.length === 0) return null;

  const priorityRank = (p: CurriculumModuleRecord['priority']) => {
    if (p === 'core') return 0;
    if (p === 'supplementary') return 1;
    if (p === 'elective') return 2;
    return 3;
  };

  const score = (m: CurriculumModuleRecord): number => {
    let s = 0;
    if (deferredTodayIds.has(m.id)) s -= 200;
    if (inProgressSet.has(m.id)) s -= 150;
    if (arePrerequisitesMet(m, filteredModuleIds, completedSet)) s -= 100;
    const inCurrentWindow =
      m.week_range[0] <= currentWeekNumber &&
      currentWeekNumber <= m.week_range[1];
    if (inCurrentWindow) s -= 60;
    else if (m.week_range[1] < currentWeekNumber) s -= 40; // gentle backlog priority
    s += priorityRank(m.priority) * 15;
    s += m.week_range[0];
    return s;
  };

  return [...candidates].sort((a, b) => score(a) - score(b))[0];
}

function buildRecallStep(
  budget: number,
  dueRevisions: readonly DueRevisionItem[],
  focusModule: CurriculumModuleRecord | null,
  completedIds: readonly string[],
  usedRevisionIds: Set<string>
): DailySessionStep {
  const items: DailySessionActionItem[] = [];
  let remaining = budget;

  if (budget > 0) {
    const sortedRevisions = [...dueRevisions].sort(
      (a, b) => b.overdueDays - a.overdueDays
    );
    for (const rev of sortedRevisions) {
      if (remaining < 5) break;
      const alloc = Math.min(rev.estimatedMinutes, remaining);
      if (alloc <= 0) continue;
      usedRevisionIds.add(rev.id);
      items.push({
        id: `recall-${rev.id}`,
        title: `Recall: ${rev.title}`,
        kind: 'revision',
        estimatedMinutes: alloc,
        moduleId: rev.moduleId,
        providerKey: rev.providerKey,
        url: rev.url,
        reason:
          rev.overdueDays > 0
            ? `Due recall (${rev.overdueDays}d overdue)`
            : 'Scheduled spaced recall',
        routeHref: '/app/review',
      });
      remaining -= alloc;
    }

    if (items.length === 0 && remaining > 0) {
      const lastCompletedId =
        completedIds.length > 0
          ? completedIds[completedIds.length - 1]
          : undefined;
      const recallMod =
        (lastCompletedId ? MODULE_BY_ID.get(lastCompletedId) : null) ??
        focusModule;
      items.push({
        id: `recall-check-${recallMod?.id ?? 'session'}`,
        title: recallMod
          ? `Blank-page recall: ${recallMod.title}`
          : 'Recall key concepts from previous session',
        kind: 'recall_prompt',
        estimatedMinutes: remaining,
        moduleId: recallMod?.id,
        reason: 'Warm-up retrieval before new material',
        routeHref: '/app/review',
      });
    }
  }

  const bindingKey = computeStepBindingKey('recall', items, focusModule?.id);
  return {
    stepId: 'step-recall',
    bindingKey,
    phase: 'recall',
    title: 'Recall yesterday',
    targetMinutes: budget,
    items,
    optional: budget === 0,
  };
}

function buildLearnStep(
  budget: number,
  focusModule: CurriculumModuleRecord | null,
  language: NormalizedLanguage
): DailySessionStep {
  const items: DailySessionActionItem[] = [];
  if (budget > 0 && focusModule) {
    const resource = selectPrimaryResourceForModule(focusModule, language);
    const est = resource?.estimated_minutes
      ? Math.min(resource.estimated_minutes, budget)
      : budget;
    items.push({
      id: resource ? `learn-${focusModule.id}:${resource.id}` : `learn-${focusModule.id}`,
      title: resource
        ? `${focusModule.title}: ${resource.title}`
        : `Study ${focusModule.title}`,
      kind: resource ? 'resource' : 'module',
      estimatedMinutes: Math.min(est, budget),
      moduleId: focusModule.id,
      priority: focusModule.priority,
      resourceId: resource?.id,
      url: resource?.url,
      reason: focusModule.learning_goals[0] ?? 'Primary concept focus',
      routeHref: `/app/learn?module=${encodeURIComponent(focusModule.id)}`,
    });
  }

  const bindingKey = computeStepBindingKey('learn', items, focusModule?.id);
  return {
    stepId: 'step-learn',
    bindingKey,
    phase: 'learn',
    title: 'Primary concept resource',
    targetMinutes: budget,
    items,
    optional: budget === 0,
  };
}

function buildImplementStep(
  budget: number,
  focusModule: CurriculumModuleRecord | null,
  pinnedToday: readonly PinnedSession[]
): DailySessionStep {
  const items: DailySessionActionItem[] = [];
  let remaining = budget;

  if (budget > 0) {
    for (const pinned of pinnedToday) {
      if (remaining < 5) break;
      const alloc = Math.min(remaining, Math.max(10, Math.floor(budget / 2)));
      items.push({
        id: `pinned-${pinned.sessionKey}`,
        title: pinned.reason || `Pinned task (${pinned.taskIds.join(', ')})`,
        kind: 'pinned',
        estimatedMinutes: alloc,
        moduleId: pinned.moduleId,
        reason: 'User-pinned session task',
        routeHref: pinned.moduleId
          ? `/app/learn?module=${encodeURIComponent(pinned.moduleId)}`
          : '/app/today',
      });
      remaining -= alloc;
    }

    if (remaining > 0 && focusModule) {
      items.push({
        id: `implement-${focusModule.id}`,
        title: `Implement: ${focusModule.completion_evidence}`,
        kind: 'module',
        estimatedMinutes: remaining,
        moduleId: focusModule.id,
        priority: focusModule.priority,
        reason: 'Hands-on implementation without copying',
        routeHref: `/app/learn?module=${encodeURIComponent(focusModule.id)}`,
      });
    }
  }

  const bindingKey = computeStepBindingKey('implement', items, focusModule?.id);
  return {
    stepId: 'step-implement',
    bindingKey,
    phase: 'implement',
    title: 'Implement independently',
    targetMinutes: budget,
    items,
    optional: budget === 0,
  };
}

function buildPractiseStep(
  budget: number,
  normPath: NormalizedPathId,
  filteredModules: readonly CurriculumModuleRecord[],
  filteredModuleIds: ReadonlySet<string>,
  completedSet: ReadonlySet<string>,
  inProgressSet: ReadonlySet<string>,
  problemStatusByKey: Record<string, ProblemStatusValue>,
  skippedIds: ReadonlySet<string>,
  deferredFutureIds: ReadonlySet<string>,
  deferredTodayIds: ReadonlySet<string>,
  currentWeekNumber: number
): DailySessionStep {
  const items: DailySessionActionItem[] = [];
  let remaining = budget;

  if (budget > 0) {
    const unlockedModuleIds = new Set<string>();
    for (const mod of filteredModules) {
      const prereqsMet = arePrerequisitesMet(
        mod,
        filteredModuleIds,
        completedSet
      );
      const isInProgress = inProgressSet.has(mod.id);
      const nearOrPastWindow = mod.week_range[0] <= currentWeekNumber + 1;
      if (
        (prereqsMet && nearOrPastWindow) ||
        isInProgress ||
        completedSet.has(mod.id)
      ) {
        unlockedModuleIds.add(mod.id);
      }
    }

    const { dsa, sql } = getFilteredProblems(normPath);

    interface CandidateProblem {
      kind: 'dsa_problem' | 'sql_problem';
      id: string;
      providerKey: string;
      title: string;
      moduleId: string;
      priority: 'recommended' | 'stretch';
      difficulty: 'easy' | 'medium' | 'hard';
      estimatedMinutes: number;
      sheetOrder: number;
      weekMatch: boolean;
      deferredToday: boolean;
      url?: string;
    }

    const candidates: CandidateProblem[] = [];

    for (const p of dsa) {
      if (!unlockedModuleIds.has(p.pattern_id)) continue;
      if (skippedIds.has(p.id) || skippedIds.has(p.provider_key)) continue;
      if (deferredFutureIds.has(p.id) || deferredFutureIds.has(p.provider_key)) {
        continue;
      }
      const status = problemStatusByKey[p.provider_key];
      if (status && MASTERED_PROBLEM_STATUSES.has(status)) continue;
      if (status === 'review_due') continue; // handled in Revise/Recall
      const mod = MODULE_BY_ID.get(p.pattern_id);
      const weekMatch =
        (mod &&
          mod.week_range[0] <= currentWeekNumber &&
          currentWeekNumber <= mod.week_range[1]) ||
        (p.suggested_week_range[0] <= currentWeekNumber &&
          currentWeekNumber <= p.suggested_week_range[1]);

      candidates.push({
        kind: 'dsa_problem',
        id: p.id,
        providerKey: p.provider_key,
        title: p.display_title,
        moduleId: p.pattern_id,
        priority: p.priority,
        difficulty: p.difficulty,
        estimatedMinutes: p.estimated_minutes,
        sheetOrder: p.sheet_order,
        weekMatch: Boolean(weekMatch),
        deferredToday:
          deferredTodayIds.has(p.id) || deferredTodayIds.has(p.provider_key),
        url: p.urls.leetcode ?? p.urls.algomaster_practice,
      });
    }

    for (const s of sql) {
      if (!unlockedModuleIds.has(s.module_id)) continue;
      if (skippedIds.has(s.id) || skippedIds.has(s.provider_key)) continue;
      if (deferredFutureIds.has(s.id) || deferredFutureIds.has(s.provider_key)) {
        continue;
      }
      const status = problemStatusByKey[s.provider_key];
      if (status && MASTERED_PROBLEM_STATUSES.has(status)) continue;
      if (status === 'review_due') continue;
      const mod = MODULE_BY_ID.get(s.module_id);
      const weekMatch =
        (mod &&
          mod.week_range[0] <= currentWeekNumber &&
          currentWeekNumber <= mod.week_range[1]) ||
        (s.suggested_week_range[0] <= currentWeekNumber &&
          currentWeekNumber <= s.suggested_week_range[1]);

      candidates.push({
        kind: 'sql_problem',
        id: s.id,
        providerKey: s.provider_key,
        title: s.display_title,
        moduleId: s.module_id,
        priority: s.priority,
        difficulty: s.difficulty,
        estimatedMinutes: s.estimated_minutes,
        sheetOrder: s.sheet_order,
        weekMatch: Boolean(weekMatch),
        deferredToday:
          deferredTodayIds.has(s.id) || deferredTodayIds.has(s.provider_key),
        url: s.url,
      });
    }

    candidates.sort((a, b) => {
      // 1. Recommended always before stretch_hard
      if (a.priority !== b.priority) {
        return a.priority === 'recommended' ? -1 : 1;
      }
      // 2. Explicitly deferred to today
      if (a.deferredToday !== b.deferredToday) {
        return a.deferredToday ? -1 : 1;
      }
      // 3. Current week window match before backlog/earlier unlocked
      if (a.weekMatch !== b.weekMatch) {
        return a.weekMatch ? -1 : 1;
      }
      // 4. DSA then SQL or balanced by sheet order
      if (a.sheetOrder !== b.sheetOrder) {
        return a.sheetOrder - b.sheetOrder;
      }
      return a.id.localeCompare(b.id);
    });

    for (const c of candidates) {
      if (remaining < 10) break;
      if (c.estimatedMinutes <= remaining) {
        items.push({
          id: c.id,
          title: c.title,
          kind: c.kind,
          estimatedMinutes: c.estimatedMinutes,
          moduleId: c.moduleId,
          providerKey: c.providerKey,
          patternId: c.kind === 'dsa_problem' ? c.moduleId : undefined,
          priority: c.priority,
          difficulty: c.difficulty,
          url: c.url,
          reason:
            c.priority === 'recommended'
              ? 'Core unlocked pattern practice'
              : 'Stretch interview challenge',
          routeHref: `/app/learn?module=${encodeURIComponent(c.moduleId)}`,
        });
        remaining -= c.estimatedMinutes;
      } else if (items.length === 0 && remaining >= 15) {
        items.push({
          id: c.id,
          title: `${c.title} (focused ${remaining}m attempt)`,
          kind: c.kind,
          estimatedMinutes: remaining,
          moduleId: c.moduleId,
          providerKey: c.providerKey,
          patternId: c.kind === 'dsa_problem' ? c.moduleId : undefined,
          priority: c.priority,
          difficulty: c.difficulty,
          url: c.url,
          reason: 'Timeboxed to stay within daily budget',
          routeHref: `/app/learn?module=${encodeURIComponent(c.moduleId)}`,
        });
        remaining = 0;
        break;
      }
    }

    // Starter DSA drills for Weeks 1-2 before pattern-* modules unlock
    if (items.length === 0 && remaining >= 10) {
      for (const resId of STARTER_RESOURCE_IDS) {
        if (remaining < 10) break;
        const res = RESOURCE_BY_ID.get(resId);
        if (!res) continue;
        const alloc = Math.min(res.estimated_minutes ?? 15, remaining);
        items.push({
          id: res.id,
          title: res.title,
          kind: 'resource',
          estimatedMinutes: alloc,
          resourceId: res.id,
          url: res.url,
          reason: 'Foundations starter exercise drill',
          routeHref: '/app/learn?module=m-arrays',
        });
        remaining -= alloc;
      }
    }
  }

  const bindingKey = computeStepBindingKey('practise', items, items[0]?.moduleId ?? 'practise');
  return {
    stepId: 'step-practise',
    bindingKey,
    phase: 'practise',
    title: 'Practise unlocked problems',
    targetMinutes: budget,
    items,
    optional: budget === 0,
  };
}

function buildReviseStep(
  budget: number,
  dueRevisions: readonly DueRevisionItem[],
  problemStatusByKey: Record<string, ProblemStatusValue>,
  usedRevisionIds: Set<string>,
  focusModule: CurriculumModuleRecord | null
): DailySessionStep {
  const items: DailySessionActionItem[] = [];
  let remaining = budget;

  if (budget > 0) {
    const unusedRevisions = [...dueRevisions]
      .filter((r) => !usedRevisionIds.has(r.id))
      .sort((a, b) => b.overdueDays - a.overdueDays);

    for (const rev of unusedRevisions) {
      if (remaining < 5) break;
      const alloc = Math.min(rev.estimatedMinutes, remaining);
      items.push({
        id: `revise-${rev.id}`,
        title: `Revise: ${rev.title}`,
        kind: 'revision',
        estimatedMinutes: alloc,
        moduleId: rev.moduleId,
        providerKey: rev.providerKey,
        url: rev.url,
        reason:
          rev.overdueDays > 0
            ? `Spaced repetition (${rev.overdueDays}d overdue)`
            : 'Spaced repetition review',
        routeHref: '/app/review',
      });
      remaining -= alloc;
    }

    if (remaining >= 5) {
      const reviewDueProblems = [
        ...ALL_DSA_PROBLEMS.filter(
          (p) => problemStatusByKey[p.provider_key] === 'review_due'
        ).map((p) => ({
          id: p.id,
          title: p.display_title,
          providerKey: p.provider_key,
          moduleId: p.pattern_id,
          minutes: p.estimated_revision_minutes || 10,
          url: p.urls.leetcode ?? p.urls.algomaster_explanation,
        })),
        ...ALL_SQL_PROBLEMS.filter(
          (s) => problemStatusByKey[s.provider_key] === 'review_due'
        ).map((s) => ({
          id: s.id,
          title: s.display_title,
          providerKey: s.provider_key,
          moduleId: s.module_id,
          minutes: 10,
          url: s.url,
        })),
      ];

      for (const prob of reviewDueProblems) {
        if (remaining < 5) break;
        const alloc = Math.min(prob.minutes, remaining);
        items.push({
          id: `revise-prob-${prob.id}`,
          title: `Re-solve: ${prob.title}`,
          kind: 'revision',
          estimatedMinutes: alloc,
          moduleId: prob.moduleId,
          providerKey: prob.providerKey,
          url: prob.url,
          reason: 'Flagged review_due for independent reattempt',
          routeHref: '/app/review',
        });
        remaining -= alloc;
      }
    }

    if (items.length === 0 && remaining > 0) {
      items.push({
        id: `revise-wrap-${focusModule?.id ?? 'today'}`,
        title: focusModule
          ? `Explain ${focusModule.title} in your own words & schedule recall`
          : 'Summarize today’s takeaways & schedule review',
        kind: 'recall_prompt',
        estimatedMinutes: remaining,
        moduleId: focusModule?.id,
        reason: 'Consolidate understanding via 1/3/7/14/30d spacing',
        routeHref: '/app/review',
      });
    }
  }

  const bindingKey = computeStepBindingKey('revise', items, focusModule?.id);
  return {
    stepId: 'step-revise',
    bindingKey,
    phase: 'revise',
    title: 'Explain, note & schedule review',
    targetMinutes: budget,
    items,
    optional: budget === 0,
  };
}

// ==============================================================================
// PUBLIC API: DAILY SESSION PLAN
// ==============================================================================

export function computeDailySessionPlan(input: ScheduleInput): DailySessionPlan {
  const { preferences } = input;
  const normPath = normalizePathId(preferences.path);
  const normLang = normalizeLanguage(preferences.language);
  const normBackend = normalizeBackend(preferences.backend);
  const date = resolveTodayDate(input.todayDate, preferences.timezone);

  const daysSinceStart = diffDays(preferences.startDate, date);
  const rawWeek = daysSinceStart < 0 ? 1 : Math.floor(daysSinceStart / 7) + 1;
  const clampedPlanWeek = clamp(rawWeek, 1, ALL_WEEKLY_PLAN.length);
  const weekRecord = ALL_WEEKLY_PLAN[clampedPlanWeek - 1];

  const weekNumber = rawWeek < 1 ? 1 : rawWeek;
  const monthNumber =
    rawWeek <= ALL_WEEKLY_PLAN.length
      ? weekRecord.month
      : Math.min(12, Math.ceil(rawWeek / 4.33));
  const weekFocus =
    rawWeek <= ALL_WEEKLY_PLAN.length
      ? weekRecord.focus
      : normPath === 'placements'
        ? 'Placement sprints: advanced DSA, LLD/HLD & mock interviews'
        : weekRecord.focus;

  const capacity = resolveDayCapacity(
    preferences,
    date,
    input.weeklyPresetMinutes
  );

  const completedIds = input.completedModuleIds ?? [];
  const inProgressIds = input.inProgressModuleIds ?? [];
  const completedSet = new Set(completedIds);
  const inProgressSet = new Set(inProgressIds);
  const problemStatusByKey = input.problemStatusByProviderKey ?? {};
  const dueRevisions = input.dueRevisionItems ?? [];
  const manualSkips = input.manualSkips ?? [];
  const pinnedToday = (input.pinnedSessions ?? []).filter(
    (p) => p.date === date
  );

  const { skippedIds, deferredFutureIds, deferredTodayIds } = getSkipMaps(
    manualSkips,
    date
  );

  const filteredModules = getFilteredModules(normPath, normLang, normBackend);
  const filteredModuleIds = new Set(filteredModules.map((m) => m.id));

  // Count prior-week unfinished modules + deferred items + excess overdue revisions
  const priorUnfinishedModules = filteredModules.filter(
    (m) =>
      m.week_range[1] < weekNumber &&
      !completedSet.has(m.id) &&
      !skippedIds.has(m.id)
  );
  const deferredEntriesCount = manualSkips.filter(
    (s) => s.action === 'defer'
  ).length;

  // Exam pause or rest day zero-capacity calm plan
  if (capacity.isRestDay || capacity.capacityMinutes === 0) {
    const deferredCount =
      priorUnfinishedModules.length +
      dueRevisions.length +
      deferredEntriesCount;

    const isPausedExam = capacity.isExamMode && !capacity.isRestDay;
    const message = isPausedExam
      ? `Exam pause active (${capacity.examWindowLabel ?? 'Exam window'}). Progress is preserved with 0 daily load; resume after exams.`
      : deferredCount > 0
        ? `Flexible rest day (${weekRecord.flexible_buffer_days} buffer day/week). ${deferredCount} pending item(s) remain paced across upcoming days.`
        : 'Scheduled rest & buffer day. Recharge without losing momentum.';

    return {
      date,
      isRestDay: capacity.isRestDay,
      isExamMode: capacity.isExamMode,
      examWindowLabel: capacity.examWindowLabel,
      capacityMinutes: 0,
      plannedMinutes: 0,
      weekNumber,
      monthNumber,
      weekFocus,
      steps: [],
      backlogSummary: {
        deferredCount,
        message,
      },
      primaryAction: isPausedExam
        ? {
            title: `Exam pause: ${capacity.examWindowLabel ?? 'Exams'}`,
            moduleId: null,
            reason: 'Study load paused to protect exam preparation.',
            routeHref: '/app/today',
          }
        : {
            title: 'Rest & flexible buffer day',
            moduleId: null,
            reason: 'Scheduled recovery day — no catch-up overload.',
            routeHref: '/app/today',
          },
    };
  }

  const budgets = computeStepBudgets(
    capacity.capacityMinutes,
    capacity.isExamMode
  );
  const focusModule = selectFocusModule(
    filteredModules,
    filteredModuleIds,
    completedSet,
    inProgressSet,
    skippedIds,
    deferredFutureIds,
    deferredTodayIds,
    weekNumber
  );

  const usedRevisionIds = new Set<string>();
  const recallStep = buildRecallStep(
    budgets.recall,
    dueRevisions,
    focusModule,
    completedIds,
    usedRevisionIds
  );
  const learnStep = capacity.isExamMode
    ? {
        stepId: 'step-learn',
        bindingKey: computeStepBindingKey('learn', [], 'exam-pause'),
        phase: 'learn' as const,
        title: 'Primary concept resource',
        targetMinutes: 0,
        items: [],
        optional: true,
      }
    : buildLearnStep(budgets.learn, focusModule, normLang);
  const implementStep = capacity.isExamMode
    ? {
        stepId: 'step-implement',
        bindingKey: computeStepBindingKey('implement', [], 'exam-pause'),
        phase: 'implement' as const,
        title: 'Implement independently',
        targetMinutes: 0,
        items: [],
        optional: true,
      }
    : buildImplementStep(budgets.implement, focusModule, pinnedToday);
  const practiseStep = capacity.isExamMode
    ? {
        stepId: 'step-practise',
        bindingKey: computeStepBindingKey('practise', [], 'exam-pause'),
        phase: 'practise' as const,
        title: 'Practise unlocked problems',
        targetMinutes: 0,
        items: [],
        optional: true,
      }
    : buildPractiseStep(
        budgets.practise,
        normPath,
        filteredModules,
        filteredModuleIds,
        completedSet,
        inProgressSet,
        problemStatusByKey,
        skippedIds,
        deferredFutureIds,
        deferredTodayIds,
        weekNumber
      );
  const reviseStep = buildReviseStep(
    budgets.revise,
    dueRevisions,
    problemStatusByKey,
    usedRevisionIds,
    focusModule
  );

  const steps: DailySessionStep[] = [
    recallStep,
    learnStep,
    implementStep,
    practiseStep,
    reviseStep,
  ];

  const plannedMinutes = steps.reduce(
    (total, step) =>
      total +
      step.items.reduce((s, item) => s + item.estimatedMinutes, 0),
    0
  );

  // Count items deferred beyond today so backlog stays bounded
  const unusedDueRevisions = Math.max(
    0,
    dueRevisions.length - usedRevisionIds.size - reviseStep.items.filter((i) => i.kind === 'revision').length
  );
  const extraPriorModules = Math.max(
    0,
    priorUnfinishedModules.filter((m) => m.id !== focusModule?.id).length
  );
  const deferredCount =
    extraPriorModules + unusedDueRevisions + deferredEntriesCount;

  const backlogMessage = capacity.isExamMode
    ? `Exam maintenance mode (${capacity.examWindowLabel}): light revision capped at ${capacity.capacityMinutes}m/day.${deferredCount > 0 ? ` ${deferredCount} item(s) safely deferred.` : ''}`
    : deferredCount > 0
      ? `${deferredCount} prior/deferred item(s) paced into upcoming buffer days (${weekRecord.flexible_buffer_days} buffer day/week) — today stays capped at ${capacity.capacityMinutes}m.`
      : null;

  const primaryAction = capacity.isExamMode
    ? {
        title:
          reviseStep.items[0]?.title ??
          recallStep.items[0]?.title ??
          'Light exam-window revision',
        moduleId:
          reviseStep.items[0]?.moduleId ??
          recallStep.items[0]?.moduleId ??
          null,
        reason: `Exam maintenance capped at ${capacity.capacityMinutes}m today.`,
        routeHref: '/app/review',
      }
    : focusModule
      ? {
          title: focusModule.title,
          moduleId: focusModule.id,
          reason:
            focusModule.learning_goals[0] ??
            'Next eligible module in your active path.',
          routeHref: `/app/learn?module=${encodeURIComponent(focusModule.id)}`,
        }
      : {
          title: 'Practice & spaced repetition review',
          moduleId: null,
          reason: 'Core modules completed — reinforce patterns and recall.',
          routeHref: '/app/review',
        };

  return {
    date,
    isRestDay: false,
    isExamMode: capacity.isExamMode,
    examWindowLabel: capacity.examWindowLabel,
    capacityMinutes: capacity.capacityMinutes,
    plannedMinutes,
    weekNumber,
    monthNumber,
    weekFocus,
    steps,
    backlogSummary: {
      deferredCount,
      message: backlogMessage,
    },
    primaryAction,
  };
}

// ==============================================================================
// PUBLIC API: FORECAST MATH
// ==============================================================================

function computeWeekEffectiveCapacity(
  weekStart: string,
  baseWeekly: number,
  prefs: SchedulePreferences
): number {
  const examWindows = prefs.examWindows ?? [];
  let effective = 0;

  for (let d = 0; d < 7; d++) {
    const day = addDays(weekStart, d);
    const active = pickStrictestExamWindow(
      findActiveExamWindows(examWindows, day)
    );
    if (active) {
      if (active.weeklyMinutesCap <= 0) {
        effective += 0;
      } else {
        effective += Math.min(baseWeekly, active.weeklyMinutesCap) / 7;
      }
    } else if (prefs.intensity === 'exam') {
      effective += (baseWeekly * 0.35) / 7;
    } else {
      effective += baseWeekly / 7;
    }
  }
  return Math.round(effective);
}

export function computeForecast(input: ScheduleInput): ScheduleForecast {
  const { preferences } = input;
  const normPath = normalizePathId(preferences.path);
  const normLang = normalizeLanguage(preferences.language);
  const normBackend = normalizeBackend(preferences.backend);
  const today = resolveTodayDate(input.todayDate, preferences.timezone);

  const completedSet = new Set(input.completedModuleIds ?? []);
  const inProgressSet = new Set(input.inProgressModuleIds ?? []);
  const problemStatusByKey = input.problemStatusByProviderKey ?? {};
  const dueRevisions = input.dueRevisionItems ?? [];
  const skippedIds = new Set(
    (input.manualSkips ?? [])
      .filter((s) => s.action === 'skip')
      .map((s) => s.itemId)
  );

  const filteredModules = getFilteredModules(normPath, normLang, normBackend);
  let remainingModuleMinutes = 0;
  for (const mod of filteredModules) {
    if (completedSet.has(mod.id) || skippedIds.has(mod.id)) continue;
    remainingModuleMinutes += inProgressSet.has(mod.id)
      ? Math.round(mod.estimated_minutes * 0.5)
      : mod.estimated_minutes;
  }

  const { dsa, sql } = getFilteredProblems(normPath);
  let remainingProblemMinutes = 0;
  for (const p of dsa) {
    if (skippedIds.has(p.id) || skippedIds.has(p.provider_key)) continue;
    const st = problemStatusByKey[p.provider_key];
    if (st && MASTERED_PROBLEM_STATUSES.has(st)) continue;
    remainingProblemMinutes += p.estimated_minutes;
  }
  for (const s of sql) {
    if (skippedIds.has(s.id) || skippedIds.has(s.provider_key)) continue;
    const st = problemStatusByKey[s.provider_key];
    if (st && MASTERED_PROBLEM_STATUSES.has(st)) continue;
    remainingProblemMinutes += s.estimated_minutes;
  }

  const remainingRevisionMinutes = dueRevisions.reduce(
    (sum, r) => sum + Math.max(0, r.estimatedMinutes),
    0
  );

  const remainingEstimatedMinutes =
    remainingModuleMinutes + remainingProblemMinutes + remainingRevisionMinutes;

  const baseWeekly = getBaseWeeklyMinutes(
    preferences,
    input.weeklyPresetMinutes
  );

  const todayExam = pickStrictestExamWindow(
    findActiveExamWindows(preferences.examWindows ?? [], today)
  );
  const isPausedToday = Boolean(todayExam && todayExam.weeklyMinutesCap <= 0);
  const currentWeekEffectiveMinutes = computeWeekEffectiveCapacity(
    today,
    baseWeekly,
    preferences
  );

  if (remainingEstimatedMinutes <= 0) {
    const targetWeeks =
      preferences.targetDate !== null
        ? diffDays(today, preferences.targetDate) / 7
        : null;
    const weeksDeltaVsTarget =
      targetWeeks !== null ? Number((0 - targetWeeks).toFixed(1)) : null;

    return {
      estimatedCompletionDate: today,
      projectedWeeks: 0,
      weeksDeltaVsTarget,
      isOnTrack: true,
      weeklyEffectiveMinutes: currentWeekEffectiveMinutes,
      remainingEstimatedMinutes: 0,
      status: isPausedToday ? 'paused_exam' : 'on_track',
      summary: 'All scheduled modules and problems in this path are complete.',
    };
  }

  let remaining = remainingEstimatedMinutes;
  let projectedWeeks = 0;
  let estimatedCompletionDate = addDays(today, MAX_FORECAST_WEEKS * 7);

  // If weekly pace is zero permanently (e.g. 0-min base), avoid infinite projection
  if (baseWeekly <= 0) {
    return {
      estimatedCompletionDate,
      projectedWeeks: MAX_FORECAST_WEEKS,
      weeksDeltaVsTarget:
        preferences.targetDate !== null
          ? Number(
              (
                MAX_FORECAST_WEEKS -
                Math.max(0, diffDays(today, preferences.targetDate) / 7)
              ).toFixed(1)
            )
          : null,
      isOnTrack: false,
      weeklyEffectiveMinutes: 0,
      remainingEstimatedMinutes,
      status: isPausedToday ? 'paused_exam' : 'behind',
      summary:
        'Weekly study capacity is 0 minutes; increase weekly availability to compute a realistic completion date.',
    };
  }

  for (let w = 0; w < MAX_FORECAST_WEEKS; w++) {
    const weekStart = addDays(today, w * 7);
    const weekCap = computeWeekEffectiveCapacity(
      weekStart,
      baseWeekly,
      preferences
    );
    if (weekCap <= 0) {
      continue;
    }
    if (remaining <= weekCap) {
      const fraction = remaining / weekCap;
      const exactWeeks = w + fraction;
      projectedWeeks = Number(exactWeeks.toFixed(1));
      const daysIntoWeek = Math.max(1, Math.ceil(fraction * 7));
      estimatedCompletionDate = addDays(weekStart, daysIntoWeek);
      remaining = 0;
      break;
    }
    remaining -= weekCap;
    projectedWeeks = w + 1;
  }

  if (remaining > 0) {
    projectedWeeks = MAX_FORECAST_WEEKS;
    estimatedCompletionDate = addDays(today, MAX_FORECAST_WEEKS * 7);
  }

  let weeksDeltaVsTarget: number | null = null;
  let isOnTrack = true;
  let status: ScheduleForecast['status'] = 'on_track';

  if (preferences.targetDate !== null) {
    const targetWeeks = Math.max(0, diffDays(today, preferences.targetDate) / 7);
    weeksDeltaVsTarget = Number((projectedWeeks - targetWeeks).toFixed(1));
    isOnTrack = projectedWeeks <= targetWeeks;
    if (isPausedToday) {
      status = 'paused_exam';
    } else if (isOnTrack) {
      status = 'on_track';
    } else if (weeksDeltaVsTarget <= 2) {
      status = 'tight';
    } else {
      status = 'behind';
    }
  } else {
    if (isPausedToday) {
      status = 'paused_exam';
      isOnTrack = true;
    } else if (normPath === 'internship-7m') {
      const daysSinceStart = Math.max(0, diffDays(preferences.startDate, today));
      const elapsedWeeks = daysSinceStart / 7;
      const remainingDefaultWeeks = Math.max(
        1,
        DEFAULT_INTERNSHIP_TARGET_WEEKS - elapsedWeeks
      );
      isOnTrack = projectedWeeks <= remainingDefaultWeeks;
      if (isOnTrack) {
        status = 'on_track';
      } else if (projectedWeeks - remainingDefaultWeeks <= 3) {
        status = 'tight';
      } else {
        status = 'behind';
      }
    } else {
      status = 'on_track';
      isOnTrack = true;
    }
  }

  const summary = isPausedToday
    ? `Exam pause active (${todayExam?.label}); ${remainingEstimatedMinutes}m remaining, resuming to finish around ${estimatedCompletionDate} (~${projectedWeeks}w).`
    : `~${projectedWeeks} weeks (${remainingEstimatedMinutes}m remaining at ${currentWeekEffectiveMinutes}m/wk effective pace), estimated completion ${estimatedCompletionDate}.`;

  return {
    estimatedCompletionDate,
    projectedWeeks,
    weeksDeltaVsTarget,
    isOnTrack,
    weeklyEffectiveMinutes: currentWeekEffectiveMinutes,
    remainingEstimatedMinutes,
    status,
    summary,
  };
}

// ==============================================================================
// PUBLIC API: PATH SWITCH PREVIEW
// ==============================================================================

export function previewPathSwitch(
  input: ScheduleInput,
  nextPath: PathIdInput | string,
  nextLanguage?: string,
  nextBackend?: string
): PathSwitchPreview {
  const fromPath = normalizePathId(input.preferences.path);
  const toPath = normalizePathId(nextPath);
  const curLang = normalizeLanguage(input.preferences.language);
  const curBackend = normalizeBackend(input.preferences.backend);
  const targetLang = nextLanguage
    ? normalizeLanguage(nextLanguage)
    : curLang;
  const targetBackend = nextBackend
    ? normalizeBackend(nextBackend)
    : curBackend;

  const fromModules = getFilteredModules(fromPath, curLang, curBackend);
  const toModules = getFilteredModules(toPath, targetLang, targetBackend);

  const fromIds = new Set(fromModules.map((m) => m.id));
  const toIds = new Set(toModules.map((m) => m.id));
  const completedIds = input.completedModuleIds ?? [];

  const retainedCompletedModules = completedIds.filter((id) =>
    toIds.has(id)
  ).length;
  const newlyAddedModules = toModules.filter(
    (m) => !fromIds.has(m.id) && !completedIds.includes(m.id)
  ).length;
  const hiddenOrDeferredModules = fromModules.filter(
    (m) => !toIds.has(m.id)
  ).length;

  const nextInput: ScheduleInput = {
    ...input,
    preferences: {
      ...input.preferences,
      path: toPath,
      language: targetLang,
      backend: targetBackend,
    },
  };
  const forecast = computeForecast(nextInput);

  const summary = `Switching ${fromPath} -> ${toPath} retains ${retainedCompletedModules} completed module(s) in active scope (all history preserved), adds ${newlyAddedModules} module(s), and defers/hides ${hiddenOrDeferredModules} out-of-track module(s). ${forecast.summary}`;

  return {
    fromPath,
    toPath,
    retainedCompletedModules,
    newlyAddedModules,
    hiddenOrDeferredModules,
    forecast,
    summary,
  };
}

// ==============================================================================
// PUBLIC API: 30-WEEK TIMELINE BUILDER
// ==============================================================================

export function buildWeeklyTimeline(
  input: ScheduleInput
): WeeklyTimelineWeek[] {
  const { preferences } = input;
  const normPath = normalizePathId(preferences.path);
  const normLang = normalizeLanguage(preferences.language);
  const normBackend = normalizeBackend(preferences.backend);
  const today = resolveTodayDate(input.todayDate, preferences.timezone);

  const completedSet = new Set(input.completedModuleIds ?? []);
  const inProgressSet = new Set(input.inProgressModuleIds ?? []);

  const filteredModules = getFilteredModules(normPath, normLang, normBackend);
  const filteredModuleIds = new Set(filteredModules.map((m) => m.id));

  const daysSinceStart = diffDays(preferences.startDate, today);
  const currentWeekNumber =
    daysSinceStart < 0 ? 1 : Math.floor(daysSinceStart / 7) + 1;

  const baseWeekly = getBaseWeeklyMinutes(
    preferences,
    input.weeklyPresetMinutes
  );
  const examWindows = preferences.examWindows ?? [];

  return ALL_WEEKLY_PLAN.map((w) => {
    const startDate = addDays(preferences.startDate, (w.week - 1) * 7);
    const endDate = addDays(startDate, 6);

    const overlappingExams = examWindows.filter(
      (ew) => ew.startDate <= endDate && ew.endDate >= startDate
    );
    const examOverlays: WeeklyTimelineExamOverlay[] = overlappingExams.map(
      (ew) => ({
        windowId: ew.id,
        label: ew.label,
        startDate: ew.startDate,
        endDate: ew.endDate,
        weeklyMinutesCap: ew.weeklyMinutesCap,
      })
    );

    const effectiveCapacityMinutes = computeWeekEffectiveCapacity(
      startDate,
      baseWeekly,
      preferences
    );

    const candidateModuleIds =
      normPath === 'placements'
        ? [...w.active_module_ids, ...w.stretch_module_ids]
        : w.active_module_ids;
    const uniqueModuleIds = [...new Set(candidateModuleIds)].filter((id) =>
      filteredModuleIds.has(id)
    );

    const modules = uniqueModuleIds
      .map((id) => MODULE_BY_ID.get(id))
      .filter((m): m is CurriculumModuleRecord => Boolean(m))
      .map((m) => {
        const status: 'completed' | 'active' | 'upcoming' = completedSet.has(
          m.id
        )
          ? 'completed'
          : inProgressSet.has(m.id) || w.week === currentWeekNumber
            ? 'active'
            : 'upcoming';

        return {
          id: m.id,
          title: m.title,
          track: m.track,
          priority: m.priority,
          estimatedMinutes: m.estimated_minutes,
          status,
          isPattern: m.id.startsWith('pattern-'),
        };
      });

    const hasZeroCapExam = overlappingExams.some(
      (ew) => ew.weeklyMinutesCap <= 0
    );
    const hasReducedExam =
      overlappingExams.length > 0 || preferences.intensity === 'exam';

    let status: WeeklyTimelineWeek['status'];
    if (hasZeroCapExam && effectiveCapacityMinutes === 0) {
      status = 'exam_paused';
    } else if (hasReducedExam) {
      status = 'exam_reduced';
    } else if (
      modules.length > 0 &&
      modules.every((m) => m.status === 'completed')
    ) {
      status = 'completed';
    } else if (
      w.week === currentWeekNumber ||
      modules.some((m) => m.status === 'active')
    ) {
      status = 'active';
    } else if (w.week < currentWeekNumber && modules.length === 0) {
      status = 'completed';
    } else if (w.week < currentWeekNumber) {
      status = 'active';
    } else {
      status = 'upcoming';
    }

    return {
      weekNumber: w.week,
      monthNumber: w.month,
      startDate,
      endDate,
      focus: w.focus,
      status,
      effectiveCapacityMinutes,
      flexibleBufferDays: w.flexible_buffer_days,
      reviewRequired: w.review_required,
      warning: w.warning ?? null,
      modules,
      stretchModuleIds: w.stretch_module_ids.filter((id) =>
        filteredModuleIds.has(id)
      ),
      scheduledPatterns: w.scheduled_patterns.filter((id) =>
        filteredModuleIds.has(id)
      ),
      examOverlays,
    };
  });
}

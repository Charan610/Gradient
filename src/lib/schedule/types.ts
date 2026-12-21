/**
 * Pure deterministic scheduler types for Gradient's 30-week capacity-aware
 * scheduling engine anchored on `src/lib/curriculum/data/gradient-resources.json`.
 */

export type NormalizedPathId = 'foundations' | 'internship-7m' | 'placements';
export type PathIdInput = NormalizedPathId | 'internship-30w' | 'placement';

export type NormalizedLanguage = 'java' | 'cpp';

export type NormalizedBackend = 'python_fastapi' | 'java_spring';
export type BackendTrackInput = NormalizedBackend | 'fastapi' | 'spring';

export type DailyMinutesPreset = 45 | 60 | 90 | 120 | 150;
export type WeeklyPresetMinutes = 480 | 900 | 1200;

export type WeekdayKey = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun';
export type WeekdayMinutesMap = Partial<Record<WeekdayKey, number>>;

export type ScheduleIntensity = 'light' | 'normal' | 'deep' | 'exam';

export interface ExamWindow {
  id: string;
  label: string;
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
  weeklyMinutesCap: number; // >= 0; 0 means full exam pause
}

export interface SchedulePreferences {
  path: PathIdInput | string;
  language: NormalizedLanguage | string;
  backend: BackendTrackInput | string;
  startDate: string; // YYYY-MM-DD
  timezone: string;
  targetDate: string | null;
  daysPerWeek: number; // 1..7
  dailyMinutes: DailyMinutesPreset | WeekdayMinutesMap | number;
  intensity: ScheduleIntensity;
  examWindows: ExamWindow[];
}

export interface DueRevisionItem {
  id: string;
  title: string;
  kind: 'problem' | 'sql' | 'module' | 'concept' | 'recall';
  estimatedMinutes: number;
  overdueDays: number;
  providerKey?: string;
  moduleId?: string;
  url?: string;
}

export type ProblemStatusValue =
  | 'not_started'
  | 'in_progress'
  | 'attempted'
  | 'solved_with_help'
  | 'solved_independent'
  | 'solved_independently'
  | 'reattempted_independent'
  | 'review_due'
  | 'mastered';

export interface PinnedSession {
  sessionKey: string;
  date: string; // YYYY-MM-DD
  taskIds: string[];
  moduleId?: string;
  reason?: string;
}

export interface ManualSkip {
  itemId: string;
  action: 'skip' | 'defer';
  originalDate?: string;
  deferredToDate: string | null;
  reason?: string;
  updatedAt?: string;
}

export interface ScheduleInput {
  preferences: SchedulePreferences;
  weeklyPresetMinutes?: WeeklyPresetMinutes;
  todayDate?: string; // YYYY-MM-DD for deterministic evaluation
  completedModuleIds?: string[];
  inProgressModuleIds?: string[];
  problemStatusByProviderKey?: Record<string, ProblemStatusValue>;
  dueRevisionItems?: DueRevisionItem[];
  pinnedSessions?: PinnedSession[];
  manualSkips?: ManualSkip[];
}

export type DailySessionStepPhase =
  | 'recall'
  | 'learn'
  | 'implement'
  | 'practise'
  | 'revise';

export interface DailySessionActionItem {
  id: string;
  title: string;
  kind:
    | 'module'
    | 'resource'
    | 'dsa_problem'
    | 'sql_problem'
    | 'revision'
    | 'recall_prompt'
    | 'pinned';
  estimatedMinutes: number;
  moduleId?: string;
  providerKey?: string;
  patternId?: string;
  priority?: 'core' | 'supplementary' | 'elective' | 'stretch' | 'recommended';
  difficulty?: 'easy' | 'medium' | 'hard';
  resourceId?: string;
  url?: string;
  reason?: string;
  routeHref?: string;
}

export interface DailySessionStep {
  stepId: string;
  bindingKey: string;
  phase: DailySessionStepPhase;
  title: string;
  targetMinutes: number;
  items: DailySessionActionItem[];
  optional?: boolean;
}

export interface DailySessionPlan {
  date: string;
  isRestDay: boolean;
  isExamMode: boolean;
  examWindowLabel: string | null;
  capacityMinutes: number;
  plannedMinutes: number;
  weekNumber: number;
  monthNumber: number;
  weekFocus: string;
  steps: DailySessionStep[];
  backlogSummary: {
    deferredCount: number;
    message: string | null;
  };
  primaryAction: {
    title: string;
    moduleId: string | null;
    reason: string;
    routeHref: string;
  };
}

export interface ScheduleForecast {
  estimatedCompletionDate: string;
  projectedWeeks: number;
  weeksDeltaVsTarget: number | null;
  isOnTrack: boolean;
  weeklyEffectiveMinutes: number;
  remainingEstimatedMinutes: number;
  status: 'on_track' | 'tight' | 'behind' | 'paused_exam';
  summary: string;
}

export interface PathSwitchPreview {
  fromPath: NormalizedPathId;
  toPath: NormalizedPathId;
  retainedCompletedModules: number;
  newlyAddedModules: number;
  hiddenOrDeferredModules: number;
  forecast: ScheduleForecast;
  summary: string;
}

export interface WeeklyTimelineModuleSummary {
  id: string;
  title: string;
  track: string;
  priority: 'core' | 'supplementary' | 'elective' | 'stretch';
  estimatedMinutes: number;
  status: 'completed' | 'active' | 'upcoming';
  isPattern: boolean;
}

export interface WeeklyTimelineExamOverlay {
  windowId: string;
  label: string;
  startDate: string;
  endDate: string;
  weeklyMinutesCap: number;
}

export interface WeeklyTimelineWeek {
  weekNumber: number;
  monthNumber: number;
  startDate: string;
  endDate: string;
  focus: string;
  status: 'completed' | 'active' | 'upcoming' | 'exam_paused' | 'exam_reduced';
  effectiveCapacityMinutes: number;
  flexibleBufferDays: number;
  reviewRequired: boolean;
  warning: string | null;
  modules: WeeklyTimelineModuleSummary[];
  stretchModuleIds: string[];
  scheduledPatterns: string[];
  examOverlays: WeeklyTimelineExamOverlay[];
}

export interface CurriculumModuleRecord {
  id: string;
  title: string;
  track: string;
  week_range: [number, number];
  priority: 'core' | 'supplementary' | 'elective' | 'stretch';
  path:
    | 'java_or_cpp'
    | 'all'
    | 'java_only'
    | 'python_fastapi'
    | 'java_spring'
    | 'post_internship';
  estimated_minutes: number;
  prerequisite_module_ids: string[];
  primary_resource_ids: string[];
  alternative_resource_ids: string[];
  learning_goals: string[];
  completion_evidence: string;
  session_steps: string[];
  problem_ids?: string[];
  sql_problem_ids?: string[];
  recommended_problem_count?: number;
}

export interface DsaProblemRecord {
  id: string;
  provider_key: string;
  display_title: string;
  difficulty: 'easy' | 'medium' | 'hard';
  pattern_id: string;
  sheet: string;
  sheet_order: number;
  priority: 'recommended' | 'stretch';
  estimated_minutes: number;
  estimated_revision_minutes: number;
  learning_resource_id?: string;
  suggested_week_range: [number, number];
  suggested_month: number;
  urls: {
    leetcode?: string;
    algomaster_practice?: string;
    algomaster_explanation?: string;
  };
}

export interface SqlProblemRecord {
  id: string;
  provider_key: string;
  display_title: string;
  url: string;
  difficulty: 'easy' | 'medium' | 'hard';
  section: string;
  studyplan: string;
  sheet_order: number;
  suggested_week_range: [number, number];
  module_id: string;
  priority: 'recommended' | 'stretch';
  estimated_minutes: number;
}

export interface ResourceRecord {
  id: string;
  title: string;
  url: string;
  provider: string;
  track: string;
  kind: string;
  difficulty?: string;
  estimated_minutes: number | null;
  priority: string;
  access: string;
}

export interface WeeklyPlanRecord {
  week: number;
  month: number;
  focus: string;
  active_module_ids: string[];
  stretch_module_ids: string[];
  scheduled_patterns: string[];
  review_required: boolean;
  flexible_buffer_days: number;
  warning?: string;
}

import { z } from 'zod';
import {
  BackendTrackSchema,
  CANONICAL_LESSON_ID_REGEX,
  CANONICAL_TASK_ID_REGEX,
  HttpsUrlSchema,
  IsoDateSchema,
  LanguageTrackSchema,
  LessonIdSchema,
  OBJECTIVE_ID_REGEX,
  ObjectiveIdSchema,
  PathIdSchema,
  ProblemIdSchema,
  TaskIdSchema,
} from './schema';

// ==============================================================================
// GRADIENT V2 LOCAL STORAGE CONTRACT & ADDITIVE BACKUP VALIDATOR (G1 / A3)
// Pure TypeScript + Zod. No DOM, storage mutation, network, or AI SDK imports.
// ==============================================================================

export const V2_STORAGE_KEY_PREFIX = 'foundation_v2_' as const;
export const LEGACY_LOCAL_PREFIX = 'foundation_career_os_local_user_' as const;
export const LEGACY_PROJECT_PREFIX = 'foundation_proj_' as const;
export const WORKSPACE_NAMESPACE_PREFIX = 'gradient_workspace_' as const;

export const MAX_ADDITIVE_BACKUP_BYTES = 5 * 1024 * 1024;
export const LEGACY_MAX_REVIEW_INTERVAL_STEP = 5;

/**
 * Every new workspace-scoped key MUST start with `foundation_v2_` so
 * `isWorkspaceStorageEventKey()` in `src/lib/account/workspace.ts` refreshes
 * sibling tabs without changing `workspace.ts`.
 */
export const V2_STORAGE_KEYS = Object.freeze({
  preferences: 'foundation_v2_preferences',
  scheduleState: 'foundation_v2_schedule_state',
  modules: 'foundation_v2_modules',
  lessons: 'foundation_v2_lessons',
  tasks: 'foundation_v2_tasks',
  problemAttempts: 'foundation_v2_problem_attempts',
  mastery: 'foundation_v2_mastery',
  projectExtPrefix: 'foundation_v2_project_ext_',
  notebook: 'foundation_v2_notebook',
  practice: 'foundation_v2_practice',
  careerPrep: 'foundation_v2_career_prep',
  dsaLearn: 'foundation_v2_dsa_learn',
} as const);

export const V2_SINGLETON_KEYS: readonly string[] = Object.freeze([
  V2_STORAGE_KEYS.preferences,
  V2_STORAGE_KEYS.scheduleState,
  V2_STORAGE_KEYS.modules,
  V2_STORAGE_KEYS.lessons,
  V2_STORAGE_KEYS.tasks,
  V2_STORAGE_KEYS.problemAttempts,
  V2_STORAGE_KEYS.mastery,
  V2_STORAGE_KEYS.notebook,
  V2_STORAGE_KEYS.practice,
  V2_STORAGE_KEYS.careerPrep,
  V2_STORAGE_KEYS.dsaLearn,
]);

const PROJECT_ID_REGEX = /^[a-zA-Z0-9][a-zA-Z0-9_-]{0,63}$/;
const V2_PROJECT_EXT_KEY_REGEX = /^foundation_v2_project_ext_[a-zA-Z0-9][a-zA-Z0-9_-]{0,63}$/;
const CALENDAR_DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

const NonEmptyTextSchema = z.string().trim().min(1);
export const SafeProjectIdSchema = z
  .string()
  .regex(PROJECT_ID_REGEX, 'Project ID must use 1-64 alphanumeric, dash, or underscore characters.');

export function v2ProjectExtensionKey(projectId: string): string {
  const parsed = SafeProjectIdSchema.parse(projectId);
  return `${V2_STORAGE_KEYS.projectExtPrefix}${parsed}`;
}

// ------------------------------------------------------------------------------
// 1. FUTURE SYNC-READY REPOSITORY CONTEXT TYPES (NO CLOUD RUNTIME)
// ------------------------------------------------------------------------------

export interface WorkspaceStorageContext {
  workspaceId: string | null;
  revision: string;
}

export interface StorageRevisionEnvelope<T> {
  schemaVersion: 2;
  revision: number;
  updatedAt: string;
  payload: T;
}

// ------------------------------------------------------------------------------
// 2. DATE & TIMEZONE HELPERS
// ------------------------------------------------------------------------------

function isRealCalendarDate(value: string): boolean {
  if (!CALENDAR_DATE_REGEX.test(value)) return false;
  const [yearStr, monthStr, dayStr] = value.split('-');
  const year = Number(yearStr);
  const month = Number(monthStr);
  const day = Number(dayStr);
  const dt = new Date(Date.UTC(year, month - 1, day));
  return (
    dt.getUTCFullYear() === year &&
    dt.getUTCMonth() === month - 1 &&
    dt.getUTCDate() === day
  );
}

function isValidTimeZone(timeZone: string): boolean {
  if (!timeZone.trim()) return false;
  try {
    new Intl.DateTimeFormat('en-US', { timeZone });
    return true;
  } catch {
    return false;
  }
}

export const CalendarDateSchema = z
  .string()
  .refine(isRealCalendarDate, 'Expected a valid calendar date in YYYY-MM-DD format.');

export const TimeZoneSchema = NonEmptyTextSchema.refine(
  isValidTimeZone,
  'Expected a valid IANA timezone identifier.'
);

const OptionalHttpsOrEmptySchema = z.union([HttpsUrlSchema, z.literal('')]);

// ------------------------------------------------------------------------------
// 3. SECRET EXCLUSION & V2 KEY ALLOWLIST
// ------------------------------------------------------------------------------

const FORBIDDEN_KEY_EXACT = new Set<string>([
  'gradient_verified_workspace',
  'access_token',
  'accesstoken',
  'refresh_token',
  'refreshtoken',
  'id_token',
  'idtoken',
  'session_token',
  'sessiontoken',
  'auth_token',
  'authtoken',
  'api_key',
  'apikey',
  'secret_key',
  'secretkey',
  'private_key',
  'privatekey',
  'client_secret',
  'clientsecret',
  'service_role',
  'servicerole',
  'service_role_key',
  'servicerolekey',
  'password',
  'passwd',
  'authorization',
  'cookie',
  'set_cookie',
  'setcookie',
  'x_api_key',
  'xapikey',
  'bearer',
]);

const FORBIDDEN_KEY_PREFIXES = ['sb-', 'gradient_workspace_'] as const;

const FORBIDDEN_KEY_SUFFIXES = [
  '_access_token',
  '_refresh_token',
  '_id_token',
  '_session_token',
  '_auth_token',
  '_api_key',
  '_secret_key',
  '_private_key',
  '_client_secret',
  '_service_role',
  '_service_role_key',
  '_password',
  '_passwd',
] as const;

const FORBIDDEN_SECRET_VALUE_PATTERNS: readonly RegExp[] = [
  // JWT compact serialization
  /\beyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\b/,
  // Common provider / cloud API keys
  /\bsk-(?:ant-|proj-)?[A-Za-z0-9_-]{20,}\b/,
  /\bsb_(?:secret|publishable)_[A-Za-z0-9_-]{16,}\b/,
  /\bAIza[0-9A-Za-z_-]{30,}\b/,
  /\bgh[pousr]_[A-Za-z0-9]{20,}\b/,
  /\bAKIA[0-9A-Z]{16}\b/,
  // PEM private key block
  /-----BEGIN (?:[A-Z ]+ )?PRIVATE KEY-----/,
  // Authorization Bearer header token
  /\bBearer\s+[A-Za-z0-9._-]{20,}\b/i,
];

function normalizeKeyForSecretCheck(rawKey: string): string {
  return rawKey.trim().toLowerCase().replace(/-/g, '_');
}

function isForbiddenSecretKeyName(rawKey: string): boolean {
  const lower = rawKey.trim().toLowerCase();
  if (!lower) return false;
  if (FORBIDDEN_KEY_PREFIXES.some(prefix => lower.startsWith(prefix))) return true;
  if (lower.includes('gradient_verified_workspace')) return true;
  if (lower.includes('gradient_workspace_')) return true;
  const normalized = normalizeKeyForSecretCheck(rawKey);
  if (FORBIDDEN_KEY_EXACT.has(normalized)) return true;
  return FORBIDDEN_KEY_SUFFIXES.some(suffix => normalized.endsWith(suffix));
}

function isForbiddenSecretStringValue(value: string): boolean {
  return FORBIDDEN_SECRET_VALUE_PATTERNS.some(pattern => pattern.test(value));
}

/**
 * Recursively detects forbidden auth/credential key names and secret-shaped
 * token strings (JWTs, provider API keys, PEM keys, Bearer headers) without
 * falsely flagging ordinary CS study prose mentioning concepts like "password".
 */
export function containsForbiddenSecretKeyOrValue(
  value: unknown,
  keyPath?: string,
  seen: WeakSet<object> = new WeakSet()
): boolean {
  if (keyPath && isForbiddenSecretKeyName(keyPath)) return true;
  if (typeof value === 'string') return isForbiddenSecretStringValue(value);
  if (value === null || typeof value !== 'object') return false;
  if (seen.has(value)) return false;
  seen.add(value);

  if (Array.isArray(value)) {
    return value.some(item => containsForbiddenSecretKeyOrValue(item, undefined, seen));
  }
  for (const [entryKey, entryValue] of Object.entries(value as Record<string, unknown>)) {
    if (isForbiddenSecretKeyName(entryKey)) return true;
    if (containsForbiddenSecretKeyOrValue(entryValue, undefined, seen)) return true;
  }
  return false;
}

/** Strictly allowlists portable `foundation_v2_*` storage keys. */
export function allowedV2StorageKey(key: string): boolean {
  if (!key || !key.startsWith(V2_STORAGE_KEY_PREFIX)) return false;
  if (isForbiddenSecretKeyName(key)) return false;
  if (V2_SINGLETON_KEYS.includes(key)) return true;
  return V2_PROJECT_EXT_KEY_REGEX.test(key);
}

/** Checks whether a key is an allowed portable v1 study key. */
export function allowedV1StorageKey(key: string): boolean {
  if (!key || key.startsWith(WORKSPACE_NAMESPACE_PREFIX)) return false;
  if (isForbiddenSecretKeyName(key)) return false;
  if (key.startsWith(LEGACY_PROJECT_PREFIX)) {
    return key.length > LEGACY_PROJECT_PREFIX.length;
  }
  if (!key.startsWith(LEGACY_LOCAL_PREFIX)) return false;
  const suffix = key.slice(LEGACY_LOCAL_PREFIX.length);
  return (
    suffix === 'profile' ||
    suffix === 'reviews' ||
    suffix === 'applications' ||
    /^tasks_P\d+-D\d+$/.test(suffix) ||
    /^day_P\d+-D\d+$/.test(suffix) ||
    /^gate_P\d+$/.test(suffix)
  );
}

// ------------------------------------------------------------------------------
// 4. V2 RECORD SCHEMAS
// ------------------------------------------------------------------------------

export const DailyMinutesPresetSchema = z.union([
  z.literal(45),
  z.literal(60),
  z.literal(90),
  z.literal(120),
  z.literal(150),
]);
export type DailyMinutesPreset = z.infer<typeof DailyMinutesPresetSchema>;

const WeekdayMinutesSchema = z.number().int().min(0).max(600);
export const WeekdayMinutesMapSchema = z
  .object({
    mon: WeekdayMinutesSchema.optional(),
    tue: WeekdayMinutesSchema.optional(),
    wed: WeekdayMinutesSchema.optional(),
    thu: WeekdayMinutesSchema.optional(),
    fri: WeekdayMinutesSchema.optional(),
    sat: WeekdayMinutesSchema.optional(),
    sun: WeekdayMinutesSchema.optional(),
  })
  .strict()
  .refine(
    map => Object.values(map).some(minutes => typeof minutes === 'number' && minutes > 0),
    'Per-weekday minutes map must allocate positive minutes on at least one day.'
  );
export type WeekdayMinutesMap = z.infer<typeof WeekdayMinutesMapSchema>;

export const ScheduleIntensitySchema = z.enum(['light', 'normal', 'deep', 'exam']);
export type ScheduleIntensity = z.infer<typeof ScheduleIntensitySchema>;

export const ExamWindowV2Schema = z
  .object({
    id: NonEmptyTextSchema,
    label: NonEmptyTextSchema,
    startDate: CalendarDateSchema,
    endDate: CalendarDateSchema,
    weeklyMinutesCap: z.number().int().min(0).max(10080),
  })
  .strict()
  .superRefine((window, ctx) => {
    if (window.endDate < window.startDate) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['endDate'],
        message: `Exam window '${window.id}' endDate cannot precede startDate.`,
      });
    }
  });
export type ExamWindowV2 = z.infer<typeof ExamWindowV2Schema>;

export const SchedulePreferencesV2Schema = z
  .object({
    activePath: PathIdSchema,
    language: LanguageTrackSchema,
    backend: BackendTrackSchema,
    startDate: CalendarDateSchema,
    timezone: TimeZoneSchema,
    targetDate: CalendarDateSchema.nullable(),
    daysPerWeek: z.number().int().min(1).max(7),
    dailyMinutes: z.union([DailyMinutesPresetSchema, WeekdayMinutesMapSchema]),
    intensity: ScheduleIntensitySchema,
    examWindows: z.array(ExamWindowV2Schema),
    updatedAt: IsoDateSchema,
  })
  .strict()
  .superRefine((prefs, ctx) => {
    if (prefs.targetDate !== null && prefs.targetDate < prefs.startDate) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['targetDate'],
        message: 'targetDate cannot precede startDate.',
      });
    }
    const seen = new Set<string>();
    for (const [index, window] of prefs.examWindows.entries()) {
      if (seen.has(window.id)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['examWindows', index, 'id'],
          message: `Duplicate exam window ID '${window.id}'.`,
        });
      }
      seen.add(window.id);
    }
  });
export type SchedulePreferencesV2 = z.infer<typeof SchedulePreferencesV2Schema>;

export const PinnedSessionV2Schema = z
  .object({
    sessionKey: NonEmptyTextSchema,
    date: CalendarDateSchema,
    taskIds: z.array(TaskIdSchema).min(1),
    reason: z.string().optional(),
  })
  .strict();
export type PinnedSessionV2 = z.infer<typeof PinnedSessionV2Schema>;

export const ManualSkipV2Schema = z
  .object({
    itemId: z.union([TaskIdSchema, LessonIdSchema, NonEmptyTextSchema]),
    action: z.enum(['skip', 'defer']),
    originalDate: CalendarDateSchema.optional(),
    deferredToDate: CalendarDateSchema.nullable(),
    reason: z.string().optional(),
    updatedAt: IsoDateSchema,
  })
  .strict()
  .superRefine((entry, ctx) => {
    if (entry.action === 'defer' && entry.deferredToDate === null) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['deferredToDate'],
        message: 'Deferred entries must specify deferredToDate.',
      });
    }
    if (entry.originalDate && entry.deferredToDate && entry.deferredToDate < entry.originalDate) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['deferredToDate'],
        message: 'deferredToDate cannot precede originalDate.',
      });
    }
  });
export type ManualSkipV2 = z.infer<typeof ManualSkipV2Schema>;

export const ScheduleStateV2Schema = z
  .object({
    pinnedSessions: z.array(PinnedSessionV2Schema),
    manualSkips: z.array(ManualSkipV2Schema),
    completedSessionKeys: z.array(NonEmptyTextSchema),
    lastRecomputedAt: IsoDateSchema.nullable(),
  })
  .strict()
  .superRefine((state, ctx) => {
    const pinnedKeys = new Set<string>();
    for (const [index, session] of state.pinnedSessions.entries()) {
      if (pinnedKeys.has(session.sessionKey)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['pinnedSessions', index, 'sessionKey'],
          message: `Duplicate pinned sessionKey '${session.sessionKey}'.`,
        });
      }
      pinnedKeys.add(session.sessionKey);
    }
    const completedKeys = new Set<string>();
    for (const [index, key] of state.completedSessionKeys.entries()) {
      if (completedKeys.has(key)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['completedSessionKeys', index],
          message: `Duplicate completed sessionKey '${key}'.`,
        });
      }
      completedKeys.add(key);
    }
  });
export type ScheduleStateV2 = z.infer<typeof ScheduleStateV2Schema>;

export const CanonicalLessonIdSchema = z
  .string()
  .regex(CANONICAL_LESSON_ID_REGEX, 'V2 lessons only store canonical les.* IDs; legacy P*-D* stays in day_P*-D*.');

export const LessonProgressV2Schema = z
  .object({
    lessonId: CanonicalLessonIdSchema,
    state: z.enum(['not_started', 'in_progress', 'completed', 'skipped']),
    timeSpentMinutes: z.number().nonnegative().max(10080),
    notes: z.string().optional(),
    startedAt: IsoDateSchema.optional(),
    completedAt: IsoDateSchema.optional(),
    selfRating: z.enum(['confident', 'needs_review']).optional(),
    updatedAt: IsoDateSchema,
  })
  .strict();
export type LessonProgressV2 = z.infer<typeof LessonProgressV2Schema>;

export const LessonProgressMapV2Schema = z
  .record(z.string(), LessonProgressV2Schema)
  .superRefine((map, ctx) => {
    for (const [key, record] of Object.entries(map)) {
      if (!CANONICAL_LESSON_ID_REGEX.test(key)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: [key],
          message: `Lesson key '${key}' must use canonical les.* format.`,
        });
      } else if (record.lessonId !== key) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: [key, 'lessonId'],
          message: `Lesson record lessonId '${record.lessonId}' does not match key '${key}'.`,
        });
      }
    }
  });
export type LessonProgressMapV2 = z.infer<typeof LessonProgressMapV2Schema>;

export const CanonicalTaskIdSchema = z
  .string()
  .regex(CANONICAL_TASK_ID_REGEX, 'V2 tasks only store canonical tsk.* IDs; legacy P*-D*-T* stays in tasks_P*-D*.');

export const TaskProgressV2Schema = z
  .object({
    taskId: CanonicalTaskIdSchema,
    lessonId: CanonicalLessonIdSchema,
    status: z.enum(['not_started', 'in_progress', 'completed', 'skipped_optional']),
    evidenceText: z.string().optional(),
    evidenceUrl: OptionalHttpsOrEmptySchema.optional(),
    completedAt: IsoDateSchema.optional(),
    updatedAt: IsoDateSchema,
  })
  .strict();
export type TaskProgressV2 = z.infer<typeof TaskProgressV2Schema>;

export const TaskProgressMapV2Schema = z
  .record(z.string(), TaskProgressV2Schema)
  .superRefine((map, ctx) => {
    for (const [key, record] of Object.entries(map)) {
      if (!CANONICAL_TASK_ID_REGEX.test(key)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: [key],
          message: `Task key '${key}' must use canonical tsk.* format.`,
        });
      } else if (record.taskId !== key) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: [key, 'taskId'],
          message: `Task record taskId '${record.taskId}' does not match key '${key}'.`,
        });
      }
    }
  });
export type TaskProgressMapV2 = z.infer<typeof TaskProgressMapV2Schema>;

export const ProblemAttemptStatusV2Schema = z.enum([
  'attempted',
  'solved_with_help',
  'solved_independent',
  'reattempted_independent',
]);
export type ProblemAttemptStatusV2 = z.infer<typeof ProblemAttemptStatusV2Schema>;

export const ProblemAttemptConfidenceV2Schema = z.enum(['needs_work', 'ok', 'confident']);
export type ProblemAttemptConfidenceV2 = z.infer<typeof ProblemAttemptConfidenceV2Schema>;

export const ProblemAttemptRecordV2Schema = z
  .object({
    id: NonEmptyTextSchema,
    problemId: ProblemIdSchema,
    attemptedAt: IsoDateSchema,
    status: ProblemAttemptStatusV2Schema,
    confidence: ProblemAttemptConfidenceV2Schema,
    explanationNote: z.string(),
    complexityNote: z.string(),
    edgeCasesTested: z.boolean(),
    durationMinutes: z.number().nonnegative().max(1440),
    nextRevisitAt: IsoDateSchema.nullable(),
  })
  .strict();
export type ProblemAttemptRecordV2 = z.infer<typeof ProblemAttemptRecordV2Schema>;

export const ProblemAttemptsListV2Schema = z
  .array(ProblemAttemptRecordV2Schema)
  .superRefine((attempts, ctx) => {
    const ids = new Set<string>();
    for (const [index, attempt] of attempts.entries()) {
      if (ids.has(attempt.id)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: [index, 'id'],
          message: `Duplicate problem attempt ID '${attempt.id}'.`,
        });
      }
      ids.add(attempt.id);
    }
  });
export type ProblemAttemptsListV2 = z.infer<typeof ProblemAttemptsListV2Schema>;

export const ObjectiveMasteryStatusV2Schema = z.enum([
  'unstarted',
  'in_progress',
  'evidence_logged',
  'mastered',
]);
export type ObjectiveMasteryStatusV2 = z.infer<typeof ObjectiveMasteryStatusV2Schema>;

export const ObjectiveMasteryV2Schema = z
  .object({
    objectiveId: ObjectiveIdSchema,
    status: ObjectiveMasteryStatusV2Schema,
    evidenceLessonIds: z.array(LessonIdSchema),
    verifiedAttemptCount: z.number().int().nonnegative(),
    lastVerifiedAt: IsoDateSchema.nullable(),
  })
  .strict()
  .superRefine((mastery, ctx) => {
    const uniqueLessons = new Set(mastery.evidenceLessonIds);
    if (uniqueLessons.size !== mastery.evidenceLessonIds.length) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['evidenceLessonIds'],
        message: `Objective '${mastery.objectiveId}' contains duplicate evidenceLessonIds.`,
      });
    }
    // Mastery is explicitly distinct from lesson completion.
    if (mastery.status === 'mastered') {
      if (mastery.verifiedAttemptCount < 1) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['verifiedAttemptCount'],
          message: `Objective '${mastery.objectiveId}' cannot be 'mastered' without at least one verified attempt.`,
        });
      }
      if (mastery.lastVerifiedAt === null) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['lastVerifiedAt'],
          message: `Objective '${mastery.objectiveId}' marked 'mastered' must record lastVerifiedAt.`,
        });
      }
    }
    if (mastery.status === 'evidence_logged') {
      if (mastery.evidenceLessonIds.length === 0 && mastery.verifiedAttemptCount === 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['status'],
          message: `Objective '${mastery.objectiveId}' marked 'evidence_logged' must reference lesson evidence or a verified attempt.`,
        });
      }
    }
    if (mastery.status === 'unstarted') {
      if (
        mastery.evidenceLessonIds.length > 0 ||
        mastery.verifiedAttemptCount > 0 ||
        mastery.lastVerifiedAt !== null
      ) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['status'],
          message: `Objective '${mastery.objectiveId}' marked 'unstarted' cannot carry logged evidence or attempts.`,
        });
      }
    }
  });
export type ObjectiveMasteryV2 = z.infer<typeof ObjectiveMasteryV2Schema>;

export const ObjectiveMasteryMapV2Schema = z
  .record(z.string(), ObjectiveMasteryV2Schema)
  .superRefine((map, ctx) => {
    for (const [key, record] of Object.entries(map)) {
      if (!OBJECTIVE_ID_REGEX.test(key)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: [key],
          message: `Mastery key '${key}' must match obj.<domain>.<slug>.`,
        });
      } else if (record.objectiveId !== key) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: [key, 'objectiveId'],
          message: `Mastery record objectiveId '${record.objectiveId}' does not match key '${key}'.`,
        });
      }
    }
  });
export type ObjectiveMasteryMapV2 = z.infer<typeof ObjectiveMasteryMapV2Schema>;

const MODULE_PROGRESS_ID_REGEX = /^(m-[a-z0-9-]+|pattern-[a-z0-9-]+|mod\.[a-z0-9-]+\.[a-z0-9-]+)$/;

export const ModuleProgressIdSchema = z
  .string()
  .regex(MODULE_PROGRESS_ID_REGEX, 'Module progress ID must match m-*, pattern-*, or mod.<domain>.<slug>.');

export const ModuleProgressV2Schema = z
  .object({
    moduleId: ModuleProgressIdSchema,
    status: z.enum(['not_started', 'in_progress', 'evidence_logged', 'mastered']),
    completedSteps: z.array(NonEmptyTextSchema).default([]),
    evidenceNote: z.string().optional(),
    notes: z.string().optional(),
    timeSpentMinutes: z.number().nonnegative().max(10080).default(0),
    lastStudiedAt: IsoDateSchema.nullable().default(null),
    updatedAt: IsoDateSchema,
  })
  .strict()
  .superRefine((record, ctx) => {
    const hasEvidence = record.completedSteps.length > 0 || Boolean(record.evidenceNote?.trim());
    if ((record.status === 'evidence_logged' || record.status === 'mastered') && !hasEvidence) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['status'],
        message: `Module '${record.moduleId}' cannot be ${record.status} without completed steps or evidenceNote.`,
      });
    }
  });
export type ModuleProgressV2 = z.infer<typeof ModuleProgressV2Schema>;

export const ModuleProgressMapV2Schema = z
  .record(z.string(), ModuleProgressV2Schema)
  .superRefine((map, ctx) => {
    for (const [key, record] of Object.entries(map)) {
      if (!MODULE_PROGRESS_ID_REGEX.test(key)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: [key],
          message: `Module key '${key}' must match m-*, pattern-*, or mod.<domain>.<slug>.`,
        });
      } else if (record.moduleId !== key) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: [key, 'moduleId'],
          message: `Module record moduleId '${record.moduleId}' does not match key '${key}'.`,
        });
      }
    }
  });
export type ModuleProgressMapV2 = z.infer<typeof ModuleProgressMapV2Schema>;

export const ProjectExtensionV2Schema = z
  .object({
    projectId: SafeProjectIdSchema,
    deployedDemoUrl: OptionalHttpsOrEmptySchema.nullable(),
    diagramSummary: z.string(),
    testSuiteSummary: z.string(),
    resumeBullets: z.array(NonEmptyTextSchema),
    updatedAt: IsoDateSchema,
  })
  .strict();
export type ProjectExtensionV2 = z.infer<typeof ProjectExtensionV2Schema>;

const StarStoryV2Schema = z
  .object({
    id: NonEmptyTextSchema,
    title: NonEmptyTextSchema,
    situation: z.string(),
    task: z.string(),
    action: z.string(),
    result: z.string(),
    linkedObjectiveIds: z.array(ObjectiveIdSchema).default([]),
    linkedProjectIds: z.array(SafeProjectIdSchema).default([]),
    updatedAt: IsoDateSchema,
  })
  .strict();

const RubricScore0To2Schema = z.union([z.literal(0), z.literal(1), z.literal(2)]);

const MockInterviewV2Schema = z
  .object({
    id: NonEmptyTextSchema,
    date: CalendarDateSchema,
    kind: z.enum(['dsa', 'lld', 'system_design', 'behavioral', 'backend', 'mixed']),
    interviewerType: z.enum(['peer', 'mentor', 'self_timed', 'external']),
    rubricScores: z.record(NonEmptyTextSchema, RubricScore0To2Schema),
    notes: z.string(),
    actionItems: z.array(NonEmptyTextSchema),
    durationMinutes: z.number().int().positive().max(300),
  })
  .strict();

const ResumeChecklistItemV2Schema = z
  .object({
    id: NonEmptyTextSchema,
    label: NonEmptyTextSchema,
    completed: z.boolean(),
    evidenceRef: z.string().optional(),
    updatedAt: IsoDateSchema,
  })
  .strict();

const ExtendedApplicationFieldV2Schema = z
  .object({
    applicationId: NonEmptyTextSchema,
    followUpDate: CalendarDateSchema.nullable().optional(),
    referralContact: z.string().optional(),
    compensationNote: z.string().optional(),
    interviewStageNotes: z.string().optional(),
    resumeVersionLabel: z.string().optional(),
    updatedAt: IsoDateSchema,
  })
  .strict();

export const CareerPrepV2Schema = z
  .object({
    starStories: z.array(StarStoryV2Schema),
    mockInterviews: z.array(MockInterviewV2Schema),
    resumeChecklist: z.array(ResumeChecklistItemV2Schema),
    extendedApplicationFields: z.record(NonEmptyTextSchema, ExtendedApplicationFieldV2Schema),
  })
  .strict()
  .superRefine((career, ctx) => {
    for (const [field, items] of [
      ['starStories', career.starStories],
      ['mockInterviews', career.mockInterviews],
      ['resumeChecklist', career.resumeChecklist],
    ] as const) {
      const seen = new Set<string>();
      for (const [index, item] of items.entries()) {
        if (seen.has(item.id)) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: [field, index, 'id'],
            message: `Duplicate ${field} ID '${item.id}'.`,
          });
        }
        seen.add(item.id);
      }
    }
    for (const [key, record] of Object.entries(career.extendedApplicationFields)) {
      if (record.applicationId !== key) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['extendedApplicationFields', key, 'applicationId'],
          message: `Extended application record applicationId '${record.applicationId}' does not match key '${key}'.`,
        });
      }
    }
  });
export type CareerPrepV2 = z.infer<typeof CareerPrepV2Schema>;

export const DsaLearnLanguageSchema = z.enum([
  'java',
  'cpp',
  'python',
  'csharp',
  'go',
  'javascript',
  'typescript',
]);
export type DsaLearnLanguage = z.infer<typeof DsaLearnLanguageSchema>;

export const DsaLearnLessonStatusRecordSchema = z
  .object({
    state: z.enum(['not_started', 'in_progress', 'completed', 'skipped_optional']),
    completedAt: IsoDateSchema.optional(),
    timeSpentMinutes: z.number().nonnegative().max(10080).optional(),
    updatedAt: IsoDateSchema,
  })
  .strict();
export type DsaLearnLessonStatusRecordV2 = z.infer<typeof DsaLearnLessonStatusRecordSchema>;

export const DsaLearnNoteRecordSchema = z
  .object({
    text: z.string(),
    reviewQueued: z.boolean().optional(),
    reviewIntervalStep: z.number().int().min(0).max(4).optional(),
    lastReviewedAt: IsoDateSchema.optional(),
    nextReviewAt: IsoDateSchema.optional(),
    updatedAt: IsoDateSchema,
  })
  .strict();
export type DsaLearnNoteRecordV2 = z.infer<typeof DsaLearnNoteRecordSchema>;

export const DsaLearnVideoBookmarkSchema = z
  .object({
    id: NonEmptyTextSchema,
    lessonSlug: NonEmptyTextSchema,
    videoId: NonEmptyTextSchema,
    seconds: z.number().nonnegative(),
    label: NonEmptyTextSchema,
    createdAt: IsoDateSchema,
  })
  .strict();
export type DsaLearnVideoBookmarkV2 = z.infer<typeof DsaLearnVideoBookmarkSchema>;

export const DsaLearnExerciseProgressSchema = z
  .object({
    status: z.enum(['attempted', 'completed']),
    notes: z.string().optional(),
    updatedAt: IsoDateSchema,
  })
  .strict();
export type DsaLearnExerciseProgressV2 = z.infer<typeof DsaLearnExerciseProgressSchema>;

export const DsaLearnReaderSettingsSchema = z
  .object({
    fontSize: z.enum(['sm', 'md', 'lg']),
    lineHeight: z.enum(['compact', 'comfortable', 'relaxed']),
    width: z.enum(['narrow', 'standard', 'wide']),
    bookView: z.boolean(),
    sidebarOpen: z.boolean(),
    outlineOpen: z.boolean(),
  })
  .strict();
export type DsaLearnReaderSettingsV2 = z.infer<typeof DsaLearnReaderSettingsSchema>;

export const DsaLearnStateV2Schema = z
  .object({
    lastLessonSlug: NonEmptyTextSchema,
    lastSectionByLesson: z.record(z.string(), z.string()),
    scrollRatioByLesson: z.record(z.string(), z.number().min(0).max(1)),
    playbackSecondsByVideo: z.record(z.string(), z.number().nonnegative()),
    videoBookmarks: z.array(DsaLearnVideoBookmarkSchema),
    lessonStatusBySlug: z.record(z.string(), DsaLearnLessonStatusRecordSchema),
    starredSlugs: z.array(NonEmptyTextSchema),
    notesBySlug: z.record(z.string(), DsaLearnNoteRecordSchema),
    preferredLanguage: DsaLearnLanguageSchema.nullable(),
    completedExerciseIds: z.record(z.string(), DsaLearnExerciseProgressSchema),
    readerSettings: DsaLearnReaderSettingsSchema,
    updatedAt: IsoDateSchema,
  })
  .strict();
export type DsaLearnStateV2 = z.infer<typeof DsaLearnStateV2Schema>;

// ------------------------------------------------------------------------------
// 5. LEGACY V1 RECORD SCHEMAS (PARITY WITH src/lib/db/study-backup.ts)
// ------------------------------------------------------------------------------

const text = z.string();
const nonNegInt = z.number().int().nonnegative();
const localUser = z.literal('local_user');

export const LegacyProfileBackupSchema = z
  .object({
    user_id: localUser,
    alias: text,
    academic_semester: text,
    target_role: text,
    preferred_daily_minutes: z.number().positive().max(1440),
    preferred_mode: z.enum(['light', 'normal', 'deep', 'maintenance']),
    theme: z.enum(['light', 'dark', 'system']),
    onboarding_status: z.enum(['pending', 'completed']),
    active_day_index: z.number().int().positive(),
    recall_step: z.number().int().positive().optional(),
    saved_course_ids: z.array(z.string()).optional(),
  })
  .passthrough();

const LegacyTaskBackupSchema = z
  .object({
    user_id: localUser,
    day_task_id: text,
    status: z.enum(['not_started', 'in_progress', 'completed', 'skipped_optional']),
    evidence_text: text.optional(),
    evidence_url: text.optional(),
    completed_at: text.optional(),
  })
  .passthrough();

const LegacyDayBackupSchema = z
  .object({
    user_id: localUser,
    learning_day_id: text,
    state: z.enum(['not_started', 'in_progress', 'completed', 'skipped']),
    time_spent_minutes: z.number().nonnegative(),
    notes: text.optional(),
    completed_at: text.optional(),
    started_at: text.optional(),
    self_rating: z.enum(['confident', 'needs_review']).optional(),
  })
  .passthrough();

const LegacyReviewBackupSchema = z
  .object({
    id: text,
    user_id: localUser,
    module_id: text,
    concept_prompt: text,
    concept_answer: text,
    last_day_index: nonNegInt,
    next_due_day_index: nonNegInt,
    interval_step: nonNegInt.max(LEGACY_MAX_REVIEW_INTERVAL_STEP),
    latest_confidence: z.enum(['needs_work', 'stable']),
    mistake_tag: text.optional(),
  })
  .passthrough();

const LegacyApplicationBackupSchema = z
  .object({
    id: text,
    user_id: localUser,
    company: text,
    role: text,
    location: text,
    kind: z.enum(['internship', 'full_time', 'research', 'open_source']),
    status: z.enum(['saved', 'applied', 'oa', 'interview', 'offer', 'rejected', 'withdrawn']),
    created_at: text,
    updated_at: text,
    url: text.optional(),
    notes: text.optional(),
    eligibility_note: text.optional(),
  })
  .passthrough();

const LegacyGateBackupSchema = z
  .object({
    id: text,
    user_id: localUser,
    phase_id: text,
    score_json: z.record(z.union([z.number(), z.boolean(), text])),
    passed: z.boolean(),
    evidence: text,
    created_at: text,
  })
  .passthrough();

const LegacyProjectBackupSchema = z.object({
  milestones: z.record(z.boolean()),
  repoUrl: text,
  notes: text,
});

// ------------------------------------------------------------------------------
// 6. ADDITIVE BACKUP BUNDLE V2 SCHEMA & PARSER
// ------------------------------------------------------------------------------

export const BackupBundleV1Schema = z.object({
  format_version: z.literal(1),
  storage_mode: z.literal('local'),
  exported_at: IsoDateSchema.optional(),
  local_records: z.record(text),
  profile: LegacyProfileBackupSchema,
  applications: z.array(LegacyApplicationBackupSchema).optional(),
});
export type BackupBundleV1 = z.infer<typeof BackupBundleV1Schema>;

export const BackupBundleV2Schema = z
  .object({
    format_version: z.literal(2),
    storage_mode: z.literal('local'),
    exported_at: IsoDateSchema.optional(),
    profile: LegacyProfileBackupSchema,
    local_records: z.record(text),
    v2_records: z.record(text),
    applications: z.array(LegacyApplicationBackupSchema).optional(),
  })
  .strict();
export type BackupBundleV2 = z.infer<typeof BackupBundleV2Schema>;

export interface ParsedAdditiveBackup {
  formatVersion: 1 | 2;
  localRecords: Record<string, string>;
  v2Records: Record<string, string>;
  profile: z.infer<typeof LegacyProfileBackupSchema>;
}

function parseJsonStrict(raw: string, message: string): unknown {
  try {
    return JSON.parse(raw);
  } catch {
    throw new Error(message);
  }
}

function validateLegacyRecordsMap(
  localRecordsInput: Record<string, string>,
  topLevelProfile: z.infer<typeof LegacyProfileBackupSchema>
): Record<string, string> {
  const records: Record<string, string> = {};
  for (const [key, raw] of Object.entries(localRecordsInput)) {
    if (!allowedV1StorageKey(key)) {
      throw new Error('Backup contains an unsupported or invalid study record.');
    }
    const suffix = key.startsWith(LEGACY_LOCAL_PREFIX) ? key.slice(LEGACY_LOCAL_PREFIX.length) : '';
    const schema = key.startsWith(LEGACY_PROJECT_PREFIX)
      ? LegacyProjectBackupSchema
      : suffix === 'profile'
        ? LegacyProfileBackupSchema
        : suffix === 'reviews'
          ? z.array(LegacyReviewBackupSchema)
          : suffix === 'applications'
            ? z.array(LegacyApplicationBackupSchema)
            : /^tasks_P\d+-D\d+$/.test(suffix)
              ? z.record(LegacyTaskBackupSchema)
              : /^day_P\d+-D\d+$/.test(suffix)
                ? LegacyDayBackupSchema
                : /^gate_P\d+$/.test(suffix)
                  ? LegacyGateBackupSchema
                  : null;
    if (!schema) {
      throw new Error('Backup contains an unsupported or invalid study record.');
    }
    const value = parseJsonStrict(raw, 'Backup contains an unsupported or invalid study record.');
    if (containsForbiddenSecretKeyOrValue(value, key) || isForbiddenSecretStringValue(raw)) {
      throw new Error('Backup contains forbidden authentication or secret data.');
    }
    const parsed = schema.safeParse(value);
    if (!parsed.success) {
      throw new Error('Backup contains an unsupported or invalid study record.');
    }
    if (suffix.startsWith('day_') && (value as { learning_day_id: string }).learning_day_id !== suffix.slice(4)) {
      throw new Error('Backup day record does not match its lesson key.');
    }
    if (suffix.startsWith('tasks_')) {
      const lessonId = suffix.slice(6);
      for (const [taskId, record] of Object.entries(value as Record<string, { day_task_id: string }>)) {
        if (taskId !== record.day_task_id || !taskId.startsWith(`${lessonId}-`)) {
          throw new Error('Backup task record does not match its task or lesson key.');
        }
      }
    }
    if (suffix.startsWith('gate_') && (value as { phase_id: string }).phase_id !== suffix.slice(5)) {
      throw new Error('Backup gate record does not match its phase key.');
    }
    if (suffix === 'reviews' || suffix === 'applications') {
      const ids = new Set<string>();
      for (const item of value as { id: string; module_id?: string }[]) {
        if (!item.id.trim() || (suffix === 'reviews' && !item.module_id?.trim()) || ids.has(item.id)) {
          throw new Error('Backup record identities must be nonempty and unique.');
        }
        ids.add(item.id);
      }
    }
    records[key] = raw;
  }
  records[`${LEGACY_LOCAL_PREFIX}profile`] ??= JSON.stringify(topLevelProfile);
  return records;
}

export const EntrySchema = z.object({
  title: z.string().max(200).optional(),
  route: z.string().regex(/^\/app\/(?:subjects\/practice(?:\/[a-z]+)?|plans|labs|problems(?:\/(?:patterns|extra|drills))?|flashcards|projects\/ideas|career\/interview|resources\/methods)(?:\?[a-zA-Z0-9_=&-]+)?$/).max(300).optional(),
  note: z.string().max(3000).optional(),
  pinned: z.boolean().optional(),
  code: z.string().max(20000).optional(),
  input: z.string().max(10000).optional(),
  step: z.number().int().min(0).max(10000).optional(),
  score: z.number().int().min(0).max(100).optional(),
  updated: z.number().int().nonnegative(),
}).strict();
export const NotebookSchema = z.record(z.string().regex(/^(unit|problem|lab|code|quiz|card|system)-[a-zA-Z0-9_-]{1,120}$/), EntrySchema);

export const PracticeSchema = z.record(z.string().regex(/^[a-zA-Z0-9-]{1,64}:\d{1,3}$/), z.literal(true));

function schemaForV2Key(key: string): z.ZodTypeAny | null {
  switch (key) {
    case V2_STORAGE_KEYS.preferences:
      return SchedulePreferencesV2Schema;
    case V2_STORAGE_KEYS.scheduleState:
      return ScheduleStateV2Schema;
    case V2_STORAGE_KEYS.modules:
      return ModuleProgressMapV2Schema;
    case V2_STORAGE_KEYS.lessons:
      return LessonProgressMapV2Schema;
    case V2_STORAGE_KEYS.tasks:
      return TaskProgressMapV2Schema;
    case V2_STORAGE_KEYS.problemAttempts:
      return ProblemAttemptsListV2Schema;
    case V2_STORAGE_KEYS.mastery:
      return ObjectiveMasteryMapV2Schema;
    case V2_STORAGE_KEYS.notebook:
      return NotebookSchema;
    case V2_STORAGE_KEYS.practice:
      return PracticeSchema;
    case V2_STORAGE_KEYS.careerPrep:
      return CareerPrepV2Schema;
    case V2_STORAGE_KEYS.dsaLearn:
      return DsaLearnStateV2Schema;
    default:
      if (V2_PROJECT_EXT_KEY_REGEX.test(key)) return ProjectExtensionV2Schema;
      return null;
  }
}

function validateV2RecordsMap(v2RecordsInput: Record<string, string>): Record<string, string> {
  const validated: Record<string, string> = {};
  for (const [key, raw] of Object.entries(v2RecordsInput)) {
    if (isForbiddenSecretKeyName(key)) {
      throw new Error('Backup contains forbidden authentication or secret data.');
    }
    if (!allowedV2StorageKey(key)) {
      throw new Error(`Backup contains an unsupported v2 storage key: ${key}.`);
    }
    const schema = schemaForV2Key(key);
    if (!schema) {
      throw new Error(`Backup contains an unsupported v2 storage key: ${key}.`);
    }
    const value = parseJsonStrict(raw, `Backup v2 record '${key}' is not valid JSON.`);
    if (containsForbiddenSecretKeyOrValue(value, key) || isForbiddenSecretStringValue(raw)) {
      throw new Error('Backup contains forbidden authentication or secret data.');
    }
    const parsed = schema.safeParse(value);
    if (!parsed.success) {
      const detail = parsed.error.issues[0]?.message ?? 'Invalid schema.';
      throw new Error(`Backup v2 record '${key}' is invalid: ${detail}`);
    }
    if (V2_PROJECT_EXT_KEY_REGEX.test(key)) {
      const expectedProjectId = key.slice(V2_STORAGE_KEYS.projectExtPrefix.length);
      if ((value as ProjectExtensionV2).projectId !== expectedProjectId) {
        throw new Error(`Backup project extension record does not match key '${key}'.`);
      }
    }
    validated[key] = raw;
  }
  return validated;
}

/**
 * Pure additive backup validator supporting both frozen v1 bundles and
 * additive v2 bundles (`format_version: 2`, required allowlisted `v2_records`).
 * Rejects `{ ...v1Bundle, format_version: 2 }` without `v2_records`, malformed
 * keys/identities, invalid schedules/mastery, and any auth/secret material.
 */
export function parseAdditiveBackupContract(source: string): ParsedAdditiveBackup {
  if (new TextEncoder().encode(source).length > MAX_ADDITIVE_BACKUP_BYTES) {
    throw new Error('Backup must be smaller than 5 MB.');
  }
  const root = parseJsonStrict(source, 'Backup file is not valid JSON.');
  if (!root || typeof root !== 'object' || Array.isArray(root)) {
    throw new Error('Choose a version 1 or version 2 study backup exported by this app.');
  }
  if (containsForbiddenSecretKeyOrValue(root)) {
    throw new Error('Backup contains forbidden authentication or secret data.');
  }
  const version = (root as { format_version?: unknown }).format_version;
  if (version === 1) {
    const bundle = BackupBundleV1Schema.safeParse(root);
    if (!bundle.success) {
      throw new Error('Choose a version 1 study backup exported by this app.');
    }
    const localRecords = validateLegacyRecordsMap(bundle.data.local_records, bundle.data.profile);
    return {
      formatVersion: 1,
      localRecords,
      v2Records: {},
      profile: bundle.data.profile,
    };
  }
  if (version === 2) {
    const bundle = BackupBundleV2Schema.safeParse(root);
    if (!bundle.success) {
      throw new Error('Choose a valid version 2 study backup with required v2_records.');
    }
    const localRecords = validateLegacyRecordsMap(bundle.data.local_records, bundle.data.profile);
    const v2Records = validateV2RecordsMap(bundle.data.v2_records);
    return {
      formatVersion: 2,
      localRecords,
      v2Records,
      profile: bundle.data.profile,
    };
  }
  throw new Error('Choose a version 1 or version 2 study backup exported by this app.');
}

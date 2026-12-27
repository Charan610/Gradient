import { withStudyLock } from './study-lock';
import {
  assertNoPendingStudyRestore,
  recoverStudyRestore,
  studyRestoreJournalKey,
} from './restore-recovery';
import {
  lessonDraftRevision,
  lessonDraftRevisionKey,
  newLessonDraftRevision,
  clearLessonDrafts,
} from './lesson-drafts';
// ==============================================================================
// PROGRESS REPOSITORY: DUAL SUPABASE / LOCAL PERSISTENCE LAYER
// Authoritative Server & Client State Engine (V1 + Additive V2)
// ==============================================================================

import type {
  UserProfile,
  UserDayProgress,
  UserTaskProgress,
  ConceptReview,
  JobApplication,
  GateAttempt,
  TaskProgressStatus,
  V2PreferencesInput,
  SchedulePreferencesV2,
  ScheduleStateV2,
  PinnedSessionV2,
  ManualSkipV2,
  ModuleProgressV2,
  ModuleProgressMapV2,
  LessonProgressV2,
  LessonProgressMapV2,
  TaskProgressV2,
  TaskProgressMapV2,
  ProblemAttemptRecordV2,
  ProblemAttemptsListV2,
  ProblemAttemptStatusV2,
  ProblemAttemptConfidenceV2,
  UnifiedProblemState,
  UnifiedProblemStatus,
  ObjectiveMasteryV2,
  ObjectiveMasteryMapV2,
  ProjectExtensionV2,
  LegacyProjectRecord,
  BridgedProjectState,
  CanonicalProjectId,
  CareerPrepV2,
  CareerPrepWithEligibilityV2,
  DsaLearnLanguage,
  DsaLearnLessonStatusRecordV2,
  DsaLearnNoteRecordV2,
  DsaLearnReaderSettingsV2,
  DsaLearnStateV2,
  DsaLearnVideoBookmarkV2,
  ResumeChecklistItemV2,
  UnifiedRevisionItem,
} from './types';
import { COURSE_GUIDES } from './course-guides';
import { STUDY_GUIDANCE } from './study-guidance';
import { LEARNING_DAYS, PROJECT_TEMPLATES } from './curriculum-data';
import { workspaceStorageKey, portableStorageKey } from '@/lib/account/workspace';

import { REVIEW_OFFSETS, recallStep } from './review-schedule';
import { ProblemIdSchema } from '@/lib/curriculum/schema';
import {
  CareerPrepV2Schema,
  DsaLearnStateV2Schema,
  LEGACY_PROJECT_PREFIX,
  LessonProgressMapV2Schema,
  LessonProgressV2Schema,
  ModuleProgressMapV2Schema,
  ModuleProgressV2Schema,
  ObjectiveMasteryMapV2Schema,
  ObjectiveMasteryV2Schema,
  ProblemAttemptRecordV2Schema,
  ProblemAttemptsListV2Schema,
  ProjectExtensionV2Schema,
  SafeProjectIdSchema,
  SchedulePreferencesV2Schema,
  ScheduleStateV2Schema,
  TaskProgressMapV2Schema,
  TaskProgressV2Schema,
  V2_STORAGE_KEY_PREFIX,
  V2_STORAGE_KEYS,
  allowedV2StorageKey,
  containsForbiddenSecretKeyOrValue,
  v2ProjectExtensionKey,
} from '@/lib/curriculum/storage-contract';

// Local progress never requires the remote database SDK.
async function remoteClient() {
  const { createClient } = await import('../supabase/client');
  return createClient();
}


const LOCAL_STORAGE_KEY_PREFIX = 'foundation_career_os_';
const ELIGIBILITY_ITEM_PREFIX = 'elig:';
const MS_PER_DAY = 24 * 60 * 60 * 1000;

export const V2_REVISION_INTERVAL_DAYS = [1, 3, 7, 14, 30] as const;

const CANONICAL_TO_LEGACY_PROJECT: Record<CanonicalProjectId, 'PROJ-A' | 'PROJ-B' | 'PROJ-C'> = {
  'project-a': 'PROJ-A',
  'project-b': 'PROJ-B',
  'project-c': 'PROJ-C',
};

const LEGACY_TO_CANONICAL_PROJECT: Record<string, CanonicalProjectId> = {
  'PROJ-A': 'project-a',
  'PROJ-B': 'project-b',
  'PROJ-C': 'project-c',
};

function addDaysToIso(isoTimestamp: string, days: number): string {
  const baseMs = Date.parse(isoTimestamp);
  if (Number.isNaN(baseMs)) {
    throw new Error(`Invalid ISO timestamp: ${isoTimestamp}`);
  }
  return new Date(baseMs + days * MS_PER_DAY).toISOString();
}

function defaultCalendarDate(): string {
  return new Date().toISOString().slice(0, 10);
}

function defaultTimeZone(): string {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (tz) {
      new Intl.DateTimeFormat('en-US', { timeZone: tz });
      return tz;
    }
  } catch {
    // Fall back to UTC in restricted environments.
  }
  return 'UTC';
}

function isDailyMinutesPreset(value: number): value is 45 | 60 | 90 | 120 | 150 {
  return value === 45 || value === 60 || value === 90 || value === 120 || value === 150;
}

function assertSafePayload(payload: unknown, label: string): void {
  if (containsForbiddenSecretKeyOrValue(payload)) {
    throw new Error(`${label} contains forbidden authentication or secret material.`);
  }
}

function dispatchProgressEvent(): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event('foundation-progress'));
  }
}

function resolveProjectBridgeIds(projectId: string): {
  requestedId: string;
  canonicalProjectId: CanonicalProjectId | null;
  legacyProjectId: string;
  extensionCandidates: string[];
} {
  const trimmed = SafeProjectIdSchema.parse(projectId.trim());
  const lower = trimmed.toLowerCase();
  if (lower === 'project-a' || lower === 'proj-a') {
    return {
      requestedId: trimmed,
      canonicalProjectId: 'project-a',
      legacyProjectId: CANONICAL_TO_LEGACY_PROJECT['project-a'],
      extensionCandidates:
        trimmed === 'PROJ-A'
          ? ['PROJ-A', 'project-a']
          : trimmed === 'project-a'
            ? ['project-a', 'PROJ-A']
            : [trimmed, 'project-a', 'PROJ-A'],
    };
  }
  if (lower === 'project-b' || lower === 'proj-b') {
    return {
      requestedId: trimmed,
      canonicalProjectId: 'project-b',
      legacyProjectId: CANONICAL_TO_LEGACY_PROJECT['project-b'],
      extensionCandidates:
        trimmed === 'PROJ-B'
          ? ['PROJ-B', 'project-b']
          : trimmed === 'project-b'
            ? ['project-b', 'PROJ-B']
            : [trimmed, 'project-b', 'PROJ-B'],
    };
  }
  if (lower === 'project-c' || lower === 'proj-c') {
    return {
      requestedId: trimmed,
      canonicalProjectId: 'project-c',
      legacyProjectId: CANONICAL_TO_LEGACY_PROJECT['project-c'],
      extensionCandidates:
        trimmed === 'PROJ-C'
          ? ['PROJ-C', 'project-c']
          : trimmed === 'project-c'
            ? ['project-c', 'PROJ-C']
            : [trimmed, 'project-c', 'PROJ-C'],
    };
  }
  return {
    requestedId: trimmed,
    canonicalProjectId: LEGACY_TO_CANONICAL_PROJECT[trimmed] ?? null,
    legacyProjectId: trimmed,
    extensionCandidates: [trimmed],
  };
}

/**
 * Normalizes V2 preferences including legacy/catalog aliases:
 * - `'internship-7m'` -> `'internship-30w'`
 * - `'placements'` -> `'placement'`
 * - `'python_fastapi'` -> `'fastapi'`
 * - `'java_spring'` -> `'spring'`
 */
export function normalizeV2Preferences(
  input: V2PreferencesInput = {},
  existing?: SchedulePreferencesV2
): SchedulePreferencesV2 {
  const rawPath = input.activePath ?? existing?.activePath ?? 'foundations';
  const normalizedPath =
    rawPath === 'internship-7m'
      ? 'internship-30w'
      : rawPath === 'placements'
        ? 'placement'
        : rawPath;

  const rawBackend = input.backend ?? existing?.backend ?? 'fastapi';
  const normalizedBackend =
    rawBackend === 'python_fastapi'
      ? 'fastapi'
      : rawBackend === 'java_spring'
        ? 'spring'
        : rawBackend;

  const candidate = {
    activePath: normalizedPath,
    language: input.language ?? existing?.language ?? 'cpp',
    backend: normalizedBackend,
    startDate: input.startDate ?? existing?.startDate ?? defaultCalendarDate(),
    timezone: input.timezone ?? existing?.timezone ?? defaultTimeZone(),
    targetDate: input.targetDate !== undefined ? input.targetDate : (existing?.targetDate ?? null),
    daysPerWeek: input.daysPerWeek ?? existing?.daysPerWeek ?? 6,
    dailyMinutes: input.dailyMinutes ?? existing?.dailyMinutes ?? 90,
    intensity: input.intensity ?? existing?.intensity ?? 'normal',
    examWindows: input.examWindows ?? existing?.examWindows ?? [],
    updatedAt: input.updatedAt ?? new Date().toISOString(),
  };

  assertSafePayload(candidate, 'Preferences');
  return SchedulePreferencesV2Schema.parse(candidate);
}

/**
 * Computes the next spaced-repetition interval in days from `[1, 3, 7, 14, 30]`
 * for a problem attempt based on consecutive independent solves and confidence.
 */
export function computeProblemRevisionIntervalDays(
  priorAttemptsForProblem: readonly ProblemAttemptRecordV2[],
  newAttempt: {
    status: ProblemAttemptStatusV2;
    confidence: ProblemAttemptConfidenceV2;
  }
): number {
  if (
    newAttempt.status === 'attempted' ||
    newAttempt.status === 'solved_with_help' ||
    newAttempt.confidence === 'needs_work'
  ) {
    return V2_REVISION_INTERVAL_DAYS[0];
  }

  let priorIndependentStreak = 0;
  for (let i = priorAttemptsForProblem.length - 1; i >= 0; i--) {
    const entry = priorAttemptsForProblem[i];
    if (
      (entry.status === 'solved_independent' || entry.status === 'reattempted_independent') &&
      entry.confidence !== 'needs_work'
    ) {
      priorIndependentStreak += 1;
    } else {
      break;
    }
  }

  const streak = priorIndependentStreak + 1;
  const baseIndex = newAttempt.confidence === 'confident' ? 2 : 1;
  const intervalIndex = Math.min(baseIndex + (streak - 1), V2_REVISION_INTERVAL_DAYS.length - 1);
  return V2_REVISION_INTERVAL_DAYS[intervalIndex];
}

function buildNotStartedProblemStatus(providerKey: string): UnifiedProblemStatus {
  return {
    providerKey,
    state: 'not_started',
    attemptCount: 0,
    independentSolveCount: 0,
    latestAttempt: null,
    lastAttemptedAt: null,
    nextRevisitAt: null,
    isRevisionDue: false,
    intervalDays: null,
    latestConfidence: null,
    explanationLogged: false,
    complexityLogged: false,
    edgeCasesTested: false,
  };
}

function deriveSingleProblemStatus(
  providerKey: string,
  chronologicalAttempts: readonly ProblemAttemptRecordV2[],
  nowIso: string
): UnifiedProblemStatus {
  if (chronologicalAttempts.length === 0) {
    return buildNotStartedProblemStatus(providerKey);
  }

  const latest = chronologicalAttempts[chronologicalAttempts.length - 1];
  const independentSolveCount = chronologicalAttempts.filter(
    attempt =>
      attempt.status === 'solved_independent' || attempt.status === 'reattempted_independent'
  ).length;
  const hasReattempt =
    latest.status === 'reattempted_independent' ||
    (independentSolveCount >= 2 && latest.status === 'solved_independent');
  const explanationLogged = latest.explanationNote.trim().length > 0;
  const complexityLogged = latest.complexityNote.trim().length > 0;
  const edgeCasesTested = latest.edgeCasesTested;

  const isRevisionDue =
    latest.nextRevisitAt !== null && Date.parse(latest.nextRevisitAt) <= Date.parse(nowIso);

  const intervalDays =
    latest.nextRevisitAt !== null
      ? Math.max(
          1,
          Math.round((Date.parse(latest.nextRevisitAt) - Date.parse(latest.attemptedAt)) / MS_PER_DAY)
        )
      : null;

  let state: UnifiedProblemState;
  if (isRevisionDue) {
    state = 'needs_revision';
  } else if (latest.status === 'attempted') {
    state = 'attempted';
  } else if (latest.status === 'solved_with_help') {
    state = 'solved_with_help';
  } else if (hasReattempt) {
    if (
      latest.confidence === 'confident' &&
      explanationLogged &&
      complexityLogged &&
      edgeCasesTested
    ) {
      state = 'mastered';
    } else {
      state = 'reattempted_independent';
    }
  } else {
    state = 'solved_independent';
  }

  return {
    providerKey,
    state,
    attemptCount: chronologicalAttempts.length,
    independentSolveCount,
    latestAttempt: latest,
    lastAttemptedAt: latest.attemptedAt,
    nextRevisitAt: latest.nextRevisitAt,
    isRevisionDue,
    intervalDays,
    latestConfidence: latest.confidence,
    explanationLogged,
    complexityLogged,
    edgeCasesTested,
  };
}

/**
 * Derives canonical per-`provider_key` unified problem statuses across all attempts.
 * Never duplicates state when the same problem appears in multiple patterns, weeks, or searches.
 */
export function deriveProblemStates(
  attempts: ProblemAttemptsListV2,
  nowIso: string = new Date().toISOString()
): Record<string, UnifiedProblemStatus> {
  if (Number.isNaN(Date.parse(nowIso))) {
    throw new Error(`Invalid reference timestamp: ${nowIso}`);
  }
  const grouped = new Map<string, { attempt: ProblemAttemptRecordV2; index: number }[]>();
  attempts.forEach((attempt, index) => {
    const bucket = grouped.get(attempt.problemId) ?? [];
    bucket.push({ attempt, index });
    grouped.set(attempt.problemId, bucket);
  });

  const derived: Record<string, UnifiedProblemStatus> = {};
  for (const [providerKey, entries] of grouped.entries()) {
    entries.sort((a, b) => {
      const diff = Date.parse(a.attempt.attemptedAt) - Date.parse(b.attempt.attemptedAt);
      return diff !== 0 ? diff : a.index - b.index;
    });
    derived[providerKey] = deriveSingleProblemStatus(
      providerKey,
      entries.map(entry => entry.attempt),
      nowIso
    );
  }
  return derived;
}

export class ProgressRepository {
  private static getStorageKey(userId: string, suffix: string): string {
    const key = `${LOCAL_STORAGE_KEY_PREFIX}${userId}_${suffix}`;
    return userId === 'local_user' ? workspaceStorageKey(key) : key;
  }

  private static getV2StorageKey(userId: string, v2Key: string): string {
    return userId === 'local_user'
      ? workspaceStorageKey(v2Key)
      : `${LOCAL_STORAGE_KEY_PREFIX}${userId}_${v2Key}`;
  }

  private static ownsLocalKey(userId: string, key: string): boolean {
    if (userId === 'local_user') {
      const portable = portableStorageKey(key);
      if (!portable) return false;
      key = portable;
      if (key.startsWith('foundation_proj_')) return true;
    }
    const prefix = `${LOCAL_STORAGE_KEY_PREFIX}${userId}_`;
    if (!key.startsWith(prefix)) return false;
    const suffix = key.slice(prefix.length);
    return (
      ['profile', 'reviews', 'applications'].includes(suffix) ||
      /^(tasks|day)_P\d+-D\d+$/.test(suffix) ||
      /^gate_P\d+$/.test(suffix)
    );
  }

  private static ownsV2Key(userId: string, key: string): string | null {
    if (userId === 'local_user') {
      const portable = portableStorageKey(key);
      if (!portable || !allowedV2StorageKey(portable)) return null;
      return portable;
    }
    const prefix = `${LOCAL_STORAGE_KEY_PREFIX}${userId}_`;
    if (!key.startsWith(prefix)) return null;
    const suffix = key.slice(prefix.length);
    return allowedV2StorageKey(suffix) ? suffix : null;
  }

  /** Finish an interrupted local commit before exposing its profile or completion. */
  private static recoverCompletion(userId: string) {
    if (typeof localStorage === 'undefined') return;
    if (userId === 'local_user') recoverStudyRestore(localStorage);
    const journalKey = this.getStorageKey(userId, 'completion_journal');
    const raw = localStorage.getItem(journalKey);
    if (!raw) return;
    const journal = JSON.parse(raw);
    const day = LEARNING_DAYS.find(day => day.id === journal.dayId);
    if (
      journal.version !== 1 ||
      !day ||
      !journal.records ||
      typeof journal.records !== 'object'
    ) {
      throw new Error('The saved lesson needs recovery. Keep a backup before resetting.');
    }
    const allowed = ['profile', 'reviews', `day_${day.id}`].map(suffix =>
      this.getStorageKey(userId, suffix)
    );
    if (
      Object.keys(journal.records).length !== 3 ||
      Object.entries(journal.records).some(
        ([key, value]) => !allowed.includes(key) || typeof value !== 'string'
      )
    ) {
      throw new Error('Invalid completion recovery record.');
    }
    const profile = JSON.parse(journal.records[allowed[0]]);
    const completion = JSON.parse(journal.records[allowed[2]]);
    if (
      profile.user_id !== userId ||
      !Number.isInteger(profile.active_day_index) ||
      profile.active_day_index < day.sequence_index + 1 ||
      completion.user_id !== userId ||
      completion.learning_day_id !== day.id ||
      completion.state !== 'completed' ||
      !Array.isArray(JSON.parse(journal.records[allowed[1]]))
    ) {
      throw new Error('Invalid completion recovery data.');
    }
    // localStorage writes are synchronous. The journal survives interruption and
    // is scoped to this workspace; retrying finishes the same authorized commit.
    for (const key of allowed) localStorage.setItem(key, journal.records[key]);
    localStorage.removeItem(journalKey);
  }

  private static readValidatedV2Record<T>(
    userId: string,
    v2Key: string,
    schema: { safeParse: (val: unknown) => { success: boolean; data?: T; error?: { issues: { message: string }[] } } },
    fallback: T
  ): T {
    if (typeof localStorage === 'undefined') return fallback;
    const storageKey = this.getV2StorageKey(userId, v2Key);
    const raw = localStorage.getItem(storageKey);
    if (raw === null) return fallback;
    let parsedJson: unknown;
    try {
      parsedJson = JSON.parse(raw);
    } catch {
      throw new Error(`Stored v2 record '${v2Key}' is corrupted JSON.`);
    }
    const validated = schema.safeParse(parsedJson);
    if (!validated.success) {
      const detail = validated.error?.issues[0]?.message ?? 'Invalid schema.';
      throw new Error(`Stored v2 record '${v2Key}' is invalid: ${detail}`);
    }
    return validated.data as T;
  }

  private static writeValidatedV2Record<T>(
    userId: string,
    v2Key: string,
    schema: { safeParse: (val: unknown) => { success: boolean; data?: T; error?: { issues: { message: string }[] } } },
    value: unknown
  ): T {
    if (typeof localStorage === 'undefined') {
      throw new Error('Browser storage is unavailable.');
    }
    if (!allowedV2StorageKey(v2Key)) {
      throw new Error(`Unsupported v2 storage key: ${v2Key}`);
    }
    assertSafePayload(value, v2Key);
    const validated = schema.safeParse(value);
    if (!validated.success) {
      const detail = validated.error?.issues[0]?.message ?? 'Validation failed.';
      throw new Error(`Invalid v2 record for '${v2Key}': ${detail}`);
    }
    const storageKey = this.getV2StorageKey(userId, v2Key);
    localStorage.setItem(storageKey, JSON.stringify(validated.data));
    dispatchProgressEvent();
    return validated.data as T;
  }

  // ----------------------------------------------------------------------------
  // 1. Profile Management
  // ----------------------------------------------------------------------------
  private static async getProfileUnlocked(userId: string = 'local_user'): Promise<UserProfile> {
    this.recoverCompletion(userId);
    const supabase = userId === 'local_user' ? null : await remoteClient();
    if (supabase) {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_id', userId)
        .single();
      if (data && !error) return data as UserProfile;
    }

    // Local persistence fallback
    if (typeof localStorage !== 'undefined') {
      const stored = localStorage.getItem(this.getStorageKey(userId, 'profile'));
      if (stored !== null) {
        const parsed = JSON.parse(stored) as UserProfile;
        if (
          !parsed ||
          Array.isArray(parsed) ||
          parsed.user_id !== userId ||
          !Number.isInteger(parsed.active_day_index) ||
          parsed.active_day_index < 1
        ) {
          throw new Error('Saved profile is invalid. Keep a recovery copy before changing it.');
        }
        return parsed;
      }
    }

    // Default Profile
    const defaultProfile: UserProfile = {
      user_id: userId,
      alias: 'Student Engineer',
      academic_semester: '2-2',
      target_role: 'Software Development Engineer / Backend',
      optional_cgpa: null,
      preferred_daily_minutes: 90,
      preferred_mode: 'normal',
      theme: 'light',
      onboarding_status: 'completed',
      active_day_index: 1,
    };

    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(this.getStorageKey(userId, 'profile'), JSON.stringify(defaultProfile));
    }

    return defaultProfile;
  }

  private static async updateProfileUnlocked(
    userId: string = 'local_user',
    updates: Partial<UserProfile>
  ): Promise<UserProfile> {
    const workspace = this.getStorageKey(userId, 'profile');
    const revision = userId === 'local_user' ? lessonDraftRevision() : null;
    const supabase = userId === 'local_user' ? null : await remoteClient();
    if (supabase) {
      const { data, error } = await supabase
        .from('profiles')
        .update({ ...updates, updated_at: new Date().toISOString() })
        .eq('user_id', userId)
        .select()
        .single();
      if (data && !error) return data as UserProfile;
    }

    const fallback = await this.getProfileUnlocked(userId);
    if (
      workspace !== this.getStorageKey(userId, 'profile') ||
      (userId === 'local_user' && (revision === null || revision !== lessonDraftRevision()))
    ) {
      throw new Error('Workspace changed before saving.');
    }
    // Another caller may have saved while getProfile yielded. Merge at the write boundary.
    this.recoverCompletion(userId);
    const raw =
      typeof localStorage !== 'undefined'
        ? localStorage.getItem(this.getStorageKey(userId, 'profile'))
        : null;
    const current = raw ? (JSON.parse(raw) as UserProfile) : fallback;
    const updated = { ...current, ...updates, updated_at: new Date().toISOString() };
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(this.getStorageKey(userId, 'profile'), JSON.stringify(updated));
    }
    dispatchProgressEvent();
    return updated;
  }

  private static async setCourseInterestUnlocked(
    userId: string = 'local_user',
    courseId: string,
    interested: boolean
  ): Promise<UserProfile> {
    const workspace = this.getStorageKey(userId, 'profile');
    const revision = userId === 'local_user' ? lessonDraftRevision() : null;
    if (!COURSE_GUIDES.some(course => course.id === courseId)) throw new Error('Unknown course.');
    const fallback = await this.getProfileUnlocked(userId);
    if (
      workspace !== this.getStorageKey(userId, 'profile') ||
      (userId === 'local_user' && (revision === null || revision !== lessonDraftRevision()))
    ) {
      throw new Error('Workspace changed before saving.');
    }
    if (typeof localStorage === 'undefined') throw new Error('Browser storage is unavailable.');
    const key = this.getStorageKey(userId, 'profile');
    const current = JSON.parse(localStorage.getItem(key) || 'null') as UserProfile | null;
    const profile = current || fallback;
    const saved = new Set(profile.saved_course_ids || []);
    if (interested) saved.add(courseId);
    else saved.delete(courseId);
    const updated = {
      ...profile,
      saved_course_ids: [...saved],
      updated_at: new Date().toISOString(),
    };
    localStorage.setItem(key, JSON.stringify(updated));
    dispatchProgressEvent();
    return updated;
  }

  // ----------------------------------------------------------------------------
  // 2. Task & Day Progress
  // ----------------------------------------------------------------------------
  private static async getDayTaskProgressesUnlocked(
    userId: string = 'local_user',
    dayId: string
  ): Promise<Record<string, UserTaskProgress>> {
    this.recoverCompletion(userId);
    const supabase = userId === 'local_user' ? null : await remoteClient();
    if (supabase) {
      const day = LEARNING_DAYS.find(d => d.id === dayId);
      if (day) {
        const taskIds = day.tasks.map(t => t.id);
        const { data, error } = await supabase
          .from('user_task_progress')
          .select('*')
          .eq('user_id', userId)
          .in('day_task_id', taskIds);
        if (data && !error) {
          const map: Record<string, UserTaskProgress> = {};
          for (const item of data) {
            map[item.day_task_id] = item as UserTaskProgress;
          }
          return map;
        }
      }
    }

    if (typeof localStorage !== 'undefined') {
      const stored = localStorage.getItem(this.getStorageKey(userId, `tasks_${dayId}`));
      if (stored) {
        try {
          return JSON.parse(stored);
        } catch {
          // ignore error
        }
      }
    }
    return {};
  }

  private static async updateTaskProgressUnlocked(
    userId: string = 'local_user',
    dayId: string,
    taskId: string,
    status: TaskProgressStatus,
    evidenceText?: string,
    evidenceUrl?: string
  ): Promise<UserTaskProgress> {
    const workspace = this.getStorageKey(userId, 'profile');
    const revision = userId === 'local_user' ? lessonDraftRevision() : null;
    const existing = (await this.getDayTaskProgressesUnlocked(userId, dayId))[taskId];
    if (
      workspace !== this.getStorageKey(userId, 'profile') ||
      (userId === 'local_user' && (revision === null || revision !== lessonDraftRevision()))
    ) {
      throw new Error('Workspace changed before saving.');
    }
    const progress: UserTaskProgress = {
      user_id: userId,
      day_task_id: taskId,
      status,
      evidence_text: evidenceText ?? existing?.evidence_text,
      evidence_url: evidenceUrl ?? existing?.evidence_url,
      completed_at: status === 'completed' ? new Date().toISOString() : undefined,
    };

    const supabase = userId === 'local_user' ? null : await remoteClient();
    if (supabase) {
      await supabase.from('user_task_progress').upsert(progress);
    }

    if (typeof localStorage !== 'undefined') {
      if (
        workspace !== this.getStorageKey(userId, 'profile') ||
        (userId === 'local_user' && (revision === null || revision !== lessonDraftRevision()))
      ) {
        throw new Error('Workspace changed before saving.');
      }
      this.recoverCompletion(userId);
      // Keep the local read/merge/write synchronous so overlapping saves cannot
      // replace a sibling task with an older snapshot.
      const stored = localStorage.getItem(this.getStorageKey(userId, `tasks_${dayId}`));
      const tasksMap: Record<string, UserTaskProgress> = stored ? JSON.parse(stored) : {};
      progress.evidence_text = evidenceText ?? tasksMap[taskId]?.evidence_text ?? progress.evidence_text;
      progress.evidence_url = evidenceUrl ?? tasksMap[taskId]?.evidence_url ?? progress.evidence_url;
      tasksMap[taskId] = progress;
      localStorage.setItem(this.getStorageKey(userId, `tasks_${dayId}`), JSON.stringify(tasksMap));
    }

    return progress;
  }

  private static async getDayProgressUnlocked(
    userId: string = 'local_user',
    dayId: string
  ): Promise<UserDayProgress | null> {
    this.recoverCompletion(userId);
    const supabase = userId === 'local_user' ? null : await remoteClient();
    if (supabase) {
      const { data, error } = await supabase
        .from('user_day_progress')
        .select('*')
        .eq('user_id', userId)
        .eq('learning_day_id', dayId)
        .single();
      if (data && !error) return data as UserDayProgress;
    }

    if (typeof localStorage !== 'undefined') {
      const stored = localStorage.getItem(this.getStorageKey(userId, `day_${dayId}`));
      if (stored) {
        try {
          return JSON.parse(stored);
        } catch {
          // ignore
        }
      }
    }
    return null;
  }

  /** Save a reflection without changing completion, task evidence, or the current lesson. */
  private static async updateDayNotesUnlocked(
    userId: string = 'local_user',
    dayId: string,
    notes: string
  ): Promise<UserDayProgress> {
    if (!LEARNING_DAYS.some(day => day.id === dayId)) throw new Error('Unknown lesson.');
    this.recoverCompletion(userId);
    if (typeof localStorage === 'undefined') throw new Error('Browser storage is unavailable.');
    const key = this.getStorageKey(userId, `day_${dayId}`);
    const current = JSON.parse(localStorage.getItem(key) || 'null') as UserDayProgress | null;
    const updated: UserDayProgress = {
      user_id: userId,
      learning_day_id: dayId,
      state: 'in_progress',
      time_spent_minutes: 0,
      ...current,
      notes,
    };
    localStorage.setItem(key, JSON.stringify(updated));
    return updated;
  }

  // ----------------------------------------------------------------------------
  // 3. Atomic finishLearningDay Transaction
  // ----------------------------------------------------------------------------
  private static completionRequests = new Map<
    string,
    Promise<{
      success: boolean;
      error?: string;
      remaining_count?: number;
      next_day_sequence?: number;
    }>
  >();

  // Stable local operation identity deduplicates double clicks and overlapping callers.
  // Persisted day completion remains the guard for later retries.
  static finishLearningDay(userId: string = 'local_user', dayId: string) {
    const key = JSON.stringify([this.getStorageKey(userId, 'profile'), dayId]);
    const pending = this.completionRequests.get(key);
    if (pending) return pending;
    const request = this.runOperation(userId, () => this.completeLearningDay(userId, dayId), true).finally(
      () => this.completionRequests.delete(key)
    );
    this.completionRequests.set(key, request);
    return request;
  }

  private static async completeLearningDay(
    userId: string = 'local_user',
    dayId: string
  ): Promise<{
    success: boolean;
    error?: string;
    remaining_count?: number;
    next_day_sequence?: number;
  }> {
    const day = LEARNING_DAYS.find(d => d.id === dayId);
    if (!day) {
      return { success: false, error: 'invalid_day' };
    }

    const workspace = this.getStorageKey(userId, 'profile');
    const revision = userId === 'local_user' ? lessonDraftRevision() : null;
    let profile = await this.getProfileUnlocked(userId);
    const previous = await this.getDayProgressUnlocked(userId, dayId);
    if (previous?.state !== 'completed' && day.sequence_index !== profile.active_day_index) {
      return { success: false, error: 'out_of_sequence' };
    }
    if (previous?.state !== 'completed' && profile.preferred_mode === 'maintenance') {
      return { success: false, error: 'maintenance_mode' };
    }
    const taskMap = await this.getDayTaskProgressesUnlocked(userId, dayId);
    const requiredTasks = day.tasks.filter(t => t.required);
    const incompleteTasks = requiredTasks.filter(t => taskMap[t.id]?.status !== 'completed');

    // Strict validation: must NOT silently advance if mandatory tasks are incomplete
    if (previous?.state !== 'completed' && incompleteTasks.length > 0) {
      return {
        success: false,
        error: 'incomplete_required_tasks',
        remaining_count: incompleteTasks.length,
      };
    }

    const supabase = userId === 'local_user' ? null : await remoteClient();
    if (supabase) {
      const { data, error } = await supabase.rpc('finish_learning_day', { p_day_id: dayId });
      if (data && !error) {
        return data as {
          success: boolean;
          error?: string;
          remaining_count?: number;
          next_day_sequence?: number;
        };
      }
    }

    if (
      workspace !== this.getStorageKey(userId, 'profile') ||
      (userId === 'local_user' && (revision === null || revision !== lessonDraftRevision()))
    ) {
      throw new Error('Workspace changed before completing the lesson.');
    }
    // Preserve preferences/recall edits saved during asynchronous task validation.
    if (typeof localStorage !== 'undefined') {
      const raw = localStorage.getItem(this.getStorageKey(userId, 'profile'));
      if (raw) profile = JSON.parse(raw) as UserProfile;
    }
    if (previous?.state !== 'completed' && day.sequence_index !== profile.active_day_index) {
      return { success: false, error: 'out_of_sequence' };
    }
    if (previous?.state !== 'completed' && profile.preferred_mode === 'maintenance') {
      return { success: false, error: 'maintenance_mode' };
    }
    const nextSeq = Math.max(profile.active_day_index, day.sequence_index + 1);
    const step = recallStep(profile);
    const nextRecallStep = previous?.state === 'completed' ? Math.max(step, nextSeq) : step + 1;
    const guidance = STUDY_GUIDANCE[day.sequence_index];
    const moduleId = day.tasks.find(t => t.module_id)?.module_id;
    const reviewsKey = this.getStorageKey(userId, 'reviews');
    const reviews: ConceptReview[] =
      typeof localStorage !== 'undefined'
        ? JSON.parse(localStorage.getItem(reviewsKey) || '[]')
        : [];
    const review =
      guidance && moduleId
        ? this.initialReview(
            userId,
            moduleId,
            guidance.prompt,
            guidance.answer,
            previous?.state === 'completed' ? day.sequence_index : step
          )
        : null;
    const missingReview = review && !reviews.some(item => item.id === review.id);
    if (previous?.state === 'completed' && nextSeq === profile.active_day_index && !missingReview) {
      return { success: true, next_day_sequence: nextSeq };
    }
    if (missingReview) reviews.push(review!);
    const latest =
      typeof localStorage !== 'undefined'
        ? (JSON.parse(
            localStorage.getItem(this.getStorageKey(userId, `day_${dayId}`)) || 'null'
          ) as UserDayProgress | null)
        : null;
    const dayProgress: UserDayProgress = latest ??
      previous ?? {
        user_id: userId,
        learning_day_id: dayId,
        state: 'completed',
        completed_at: new Date().toISOString(),
        time_spent_minutes: day.estimated_minutes,
      };
    if (typeof localStorage !== 'undefined') {
      const records = {
        [this.getStorageKey(userId, 'profile')]: JSON.stringify({
          ...profile,
          active_day_index: nextSeq,
          recall_step: nextRecallStep,
          updated_at: new Date().toISOString(),
        }),
        [reviewsKey]: JSON.stringify(reviews),
        [this.getStorageKey(userId, `day_${dayId}`)]: JSON.stringify({
          ...dayProgress,
          state: 'completed',
          completed_at: dayProgress.completed_at || new Date().toISOString(),
        }),
      };
      localStorage.setItem(
        this.getStorageKey(userId, 'completion_journal'),
        JSON.stringify({ version: 1, dayId, records })
      );
      this.recoverCompletion(userId);
    }
    dispatchProgressEvent();

    return {
      success: true,
      next_day_sequence: nextSeq,
    };
  }

  // ----------------------------------------------------------------------------
  // 4. Spaced Repetition Review System (+1, +3, +7, +21, +45 day offsets)
  // ----------------------------------------------------------------------------
  private static initialReview(
    userId: string,
    moduleId: string,
    prompt: string,
    answer: string,
    currentSeq: number
  ): ConceptReview {
    return {
      id: `rev_${moduleId}_${encodeURIComponent(prompt)}`,
      user_id: userId,
      module_id: moduleId,
      concept_prompt: prompt,
      concept_answer: answer,
      last_day_index: currentSeq,
      next_due_day_index: currentSeq + 1, // First review due at Day + 1
      interval_step: 1,
      latest_confidence: 'needs_work',
    };
  }

  private static async scheduleReviewUnlocked(
    userId: string,
    moduleId: string,
    prompt: string,
    answer: string,
    currentSeq: number
  ): Promise<void> {
    this.recoverCompletion(userId);
    const review = this.initialReview(userId, moduleId, prompt, answer, currentSeq);

    const supabase = userId === 'local_user' ? null : await remoteClient();
    if (supabase) {
      await supabase.from('concept_reviews').upsert(review);
    }

    if (typeof localStorage !== 'undefined') {
      const key = this.getStorageKey(userId, 'reviews');
      const stored = localStorage.getItem(key);
      const list: ConceptReview[] = stored ? JSON.parse(stored) : [];
      if (list.some(r => r.id === review.id)) return;
      const filtered = list;
      filtered.push(review);
      localStorage.setItem(key, JSON.stringify(filtered));
    }
  }

  private static async getDueReviewsUnlocked(
    userId: string = 'local_user',
    activeDayIndex: number
  ): Promise<ConceptReview[]> {
    this.recoverCompletion(userId);
    const supabase = userId === 'local_user' ? null : await remoteClient();
    if (supabase) {
      const { data, error } = await supabase
        .from('concept_reviews')
        .select('*')
        .eq('user_id', userId)
        .lte('next_due_day_index', activeDayIndex);
      if (data && !error) return data as ConceptReview[];
    }

    if (typeof localStorage !== 'undefined') {
      const stored = localStorage.getItem(this.getStorageKey(userId, 'reviews'));
      if (stored) {
        try {
          const list: ConceptReview[] = JSON.parse(stored);
          return list.filter(r => r.next_due_day_index <= activeDayIndex);
        } catch {
          // ignore
        }
      }
    }

    return [];
  }

  private static async recordReviewAttemptUnlocked(
    userId: string = 'local_user',
    reviewId: string,
    rating: 'needs_work' | 'stable'
  ): Promise<void> {
    const INTERVAL_STEPS = REVIEW_OFFSETS;
    const profile = await this.getProfileUnlocked(userId);

    if (typeof localStorage !== 'undefined') {
      const key = this.getStorageKey(userId, 'reviews');
      const stored = localStorage.getItem(key);
      if (stored) {
        const list: ConceptReview[] = JSON.parse(stored);
        const item = list.find(r => r.id === reviewId);
        if (item) {
          item.latest_confidence = rating;
          item.last_day_index = recallStep(profile);
          if (rating === 'stable') {
            const nextStepIndex = Math.min(item.interval_step, INTERVAL_STEPS.length - 1);
            const offset = INTERVAL_STEPS[nextStepIndex];
            item.next_due_day_index = item.last_day_index + offset;
            item.interval_step = Math.min(item.interval_step + 1, INTERVAL_STEPS.length);
          } else {
            // Repeat on next active day
            item.next_due_day_index = item.last_day_index + 1;
            item.interval_step = 1;
          }
          localStorage.setItem(key, JSON.stringify(list));
        }
      }
    }
  }

  /** Explicitly bring forward the next set; never changes lesson position or ratings. */
  private static async startNextRecallSessionUnlocked(userId: string = 'local_user') {
    const profile = await this.getProfileUnlocked(userId);
    const step = recallStep(profile);
    const reviews = await this.getDueReviewsUnlocked(userId, Number.MAX_SAFE_INTEGER);
    if (reviews.some(review => review.next_due_day_index <= step)) {
      return { advanced: false, step };
    }
    const next = Math.min(...reviews.map(review => review.next_due_day_index));
    if (!Number.isFinite(next)) return { advanced: false, step };
    await this.updateProfileUnlocked(userId, { recall_step: next });
    return { advanced: true, step: next };
  }

  // ----------------------------------------------------------------------------
  // 5. Job Application CRM Pipeline
  // ----------------------------------------------------------------------------
  private static async getApplicationsUnlocked(
    userId: string = 'local_user'
  ): Promise<JobApplication[]> {
    this.recoverCompletion(userId);
    const supabase = userId === 'local_user' ? null : await remoteClient();
    if (supabase) {
      const { data, error } = await supabase
        .from('applications')
        .select('*')
        .eq('user_id', userId)
        .order('updated_at', { ascending: false });
      if (data && !error) return data as JobApplication[];
    }

    if (typeof localStorage !== 'undefined') {
      const stored = localStorage.getItem(this.getStorageKey(userId, 'applications'));
      if (stored) {
        try {
          return JSON.parse(stored);
        } catch {
          // ignore
        }
      }
    }

    return [];
  }

  private static async saveApplicationUnlocked(
    userId: string = 'local_user',
    app: Omit<JobApplication, 'id' | 'user_id' | 'created_at' | 'updated_at'> & { id?: string }
  ): Promise<JobApplication> {
    const existingList = await this.getApplicationsUnlocked(userId);
    const id = app.id || `app_${Date.now()}`;
    const now = new Date().toISOString();

    const fullApp: JobApplication = {
      ...app,
      id,
      user_id: userId,
      created_at: existingList.find(a => a.id === id)?.created_at ?? now,
      updated_at: now,
    };

    const supabase = userId === 'local_user' ? null : await remoteClient();
    if (supabase) {
      await supabase.from('applications').upsert(fullApp);
    }

    if (typeof localStorage !== 'undefined') {
      const updatedList = existingList.filter(a => a.id !== id);
      updatedList.unshift(fullApp);
      localStorage.setItem(this.getStorageKey(userId, 'applications'), JSON.stringify(updatedList));
    }

    return fullApp;
  }

  private static async deleteApplicationUnlocked(
    userId: string = 'local_user',
    appId: string
  ): Promise<void> {
    const supabase = userId === 'local_user' ? null : await remoteClient();
    if (supabase) {
      await supabase.from('applications').delete().eq('id', appId).eq('user_id', userId);
    }

    if (typeof localStorage !== 'undefined') {
      const existingList = await this.getApplicationsUnlocked(userId);
      const filtered = existingList.filter(a => a.id !== appId);
      localStorage.setItem(this.getStorageKey(userId, 'applications'), JSON.stringify(filtered));
    }
  }

  // ----------------------------------------------------------------------------
  // 6. Phase Gates & Readiness Verification
  // ----------------------------------------------------------------------------
  private static async getGateAttemptUnlocked(
    userId: string = 'local_user',
    phaseId: string
  ): Promise<GateAttempt | null> {
    this.recoverCompletion(userId);
    if (typeof localStorage !== 'undefined') {
      const stored = localStorage.getItem(this.getStorageKey(userId, `gate_${phaseId}`));
      if (stored) {
        try {
          return JSON.parse(stored);
        } catch {
          // ignore
        }
      }
    }
    return null;
  }

  private static async recordGateAttemptUnlocked(
    userId: string = 'local_user',
    phaseId: string,
    scoreJson: Record<string, number | boolean | string>,
    passed: boolean,
    evidence: string
  ): Promise<GateAttempt> {
    this.recoverCompletion(userId);
    const attempt: GateAttempt = {
      id: `gate_attempt_${Date.now()}`,
      user_id: userId,
      phase_id: phaseId,
      score_json: scoreJson,
      passed,
      evidence,
      created_at: new Date().toISOString(),
    };

    const supabase = userId === 'local_user' ? null : await remoteClient();
    if (supabase) {
      await supabase.from('gate_attempts').insert(attempt);
    }

    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(this.getStorageKey(userId, `gate_${phaseId}`), JSON.stringify(attempt));
    }

    return attempt;
  }

  // ----------------------------------------------------------------------------
  // 7. V2 Preferences, Schedule State, Modules, Lessons, Tasks, Problems, Mastery
  // ----------------------------------------------------------------------------
  private static async getV2PreferencesUnlocked(
    userId: string = 'local_user'
  ): Promise<SchedulePreferencesV2> {
    this.recoverCompletion(userId);
    const raw =
      typeof localStorage !== 'undefined'
        ? localStorage.getItem(this.getV2StorageKey(userId, V2_STORAGE_KEYS.preferences))
        : null;
    if (raw !== null) {
      return this.readValidatedV2Record<SchedulePreferencesV2>(
        userId,
        V2_STORAGE_KEYS.preferences,
        SchedulePreferencesV2Schema,
        normalizeV2Preferences()
      );
    }
    // Derive non-mutating default dailyMinutes from existing v1 profile if present.
    let legacyPreset: 45 | 60 | 90 | 120 | 150 | undefined;
    if (typeof localStorage !== 'undefined') {
      const profileRaw = localStorage.getItem(this.getStorageKey(userId, 'profile'));
      if (profileRaw) {
        try {
          const parsedProfile = JSON.parse(profileRaw) as Partial<UserProfile>;
          if (
            typeof parsedProfile.preferred_daily_minutes === 'number' &&
            isDailyMinutesPreset(parsedProfile.preferred_daily_minutes)
          ) {
            legacyPreset = parsedProfile.preferred_daily_minutes;
          }
        } catch {
          // ignore malformed legacy profile fallback
        }
      }
    }
    return normalizeV2Preferences(legacyPreset ? { dailyMinutes: legacyPreset } : {});
  }

  private static async saveV2PreferencesUnlocked(
    userId: string = 'local_user',
    input: V2PreferencesInput
  ): Promise<SchedulePreferencesV2> {
    this.recoverCompletion(userId);
    const raw =
      typeof localStorage !== 'undefined'
        ? localStorage.getItem(this.getV2StorageKey(userId, V2_STORAGE_KEYS.preferences))
        : null;
    const existing =
      raw !== null
        ? this.readValidatedV2Record<SchedulePreferencesV2>(
            userId,
            V2_STORAGE_KEYS.preferences,
            SchedulePreferencesV2Schema,
            normalizeV2Preferences()
          )
        : undefined;
    const normalized = normalizeV2Preferences(input, existing);
    return this.writeValidatedV2Record(
      userId,
      V2_STORAGE_KEYS.preferences,
      SchedulePreferencesV2Schema,
      normalized
    );
  }

  private static async getV2ScheduleStateUnlocked(
    userId: string = 'local_user'
  ): Promise<ScheduleStateV2> {
    this.recoverCompletion(userId);
    return this.readValidatedV2Record<ScheduleStateV2>(
      userId,
      V2_STORAGE_KEYS.scheduleState,
      ScheduleStateV2Schema,
      {
        pinnedSessions: [],
        manualSkips: [],
        completedSessionKeys: [],
        lastRecomputedAt: null,
      }
    );
  }

  private static async saveV2ScheduleStateUnlocked(
    userId: string = 'local_user',
    state: Partial<ScheduleStateV2>
  ): Promise<ScheduleStateV2> {
    const current = await this.getV2ScheduleStateUnlocked(userId);
    const next: ScheduleStateV2 = {
      pinnedSessions: state.pinnedSessions ?? current.pinnedSessions,
      manualSkips: state.manualSkips ?? current.manualSkips,
      completedSessionKeys: state.completedSessionKeys ?? current.completedSessionKeys,
      lastRecomputedAt:
        state.lastRecomputedAt !== undefined ? state.lastRecomputedAt : new Date().toISOString(),
    };
    return this.writeValidatedV2Record(
      userId,
      V2_STORAGE_KEYS.scheduleState,
      ScheduleStateV2Schema,
      next
    );
  }

  private static async pinScheduleSessionUnlocked(
    userId: string = 'local_user',
    session: PinnedSessionV2
  ): Promise<ScheduleStateV2> {
    const current = await this.getV2ScheduleStateUnlocked(userId);
    const filtered = current.pinnedSessions.filter(item => item.sessionKey !== session.sessionKey);
    filtered.push(session);
    return this.saveV2ScheduleStateUnlocked(userId, {
      pinnedSessions: filtered,
      lastRecomputedAt: new Date().toISOString(),
    });
  }

  private static async deferOrSkipScheduleItemUnlocked(
    userId: string = 'local_user',
    entry: Omit<ManualSkipV2, 'updatedAt'> & { updatedAt?: string }
  ): Promise<ScheduleStateV2> {
    const current = await this.getV2ScheduleStateUnlocked(userId);
    const normalized: ManualSkipV2 = {
      ...entry,
      updatedAt: entry.updatedAt ?? new Date().toISOString(),
    };
    const filtered = current.manualSkips.filter(item => item.itemId !== normalized.itemId);
    filtered.push(normalized);
    return this.saveV2ScheduleStateUnlocked(userId, {
      manualSkips: filtered,
      lastRecomputedAt: new Date().toISOString(),
    });
  }

  private static async markScheduleSessionCompleteUnlocked(
    userId: string = 'local_user',
    sessionKey: string,
    completed: boolean = true
  ): Promise<ScheduleStateV2> {
    const current = await this.getV2ScheduleStateUnlocked(userId);
    const set = new Set(current.completedSessionKeys);
    if (completed) set.add(sessionKey);
    else set.delete(sessionKey);
    return this.saveV2ScheduleStateUnlocked(userId, {
      completedSessionKeys: [...set],
      lastRecomputedAt: new Date().toISOString(),
    });
  }

  private static async getV2ModulesProgressUnlocked(
    userId: string = 'local_user'
  ): Promise<ModuleProgressMapV2> {
    this.recoverCompletion(userId);
    return this.readValidatedV2Record<ModuleProgressMapV2>(
      userId,
      V2_STORAGE_KEYS.modules,
      ModuleProgressMapV2Schema,
      {}
    );
  }

  private static async saveV2ModuleProgressUnlocked(
    userId: string = 'local_user',
    record: Omit<ModuleProgressV2, 'updatedAt' | 'completedSteps' | 'timeSpentMinutes' | 'lastStudiedAt'> & {
      completedSteps?: string[];
      timeSpentMinutes?: number;
      lastStudiedAt?: string | null;
      updatedAt?: string;
    }
  ): Promise<ModuleProgressV2> {
    const currentMap = await this.getV2ModulesProgressUnlocked(userId);
    const existing = currentMap[record.moduleId];
    const now = record.updatedAt ?? new Date().toISOString();
    const candidate: ModuleProgressV2 = ModuleProgressV2Schema.parse({
      moduleId: record.moduleId,
      status: record.status,
      completedSteps: record.completedSteps ?? existing?.completedSteps ?? [],
      evidenceNote: record.evidenceNote !== undefined ? record.evidenceNote : existing?.evidenceNote,
      notes: record.notes !== undefined ? record.notes : existing?.notes,
      timeSpentMinutes: record.timeSpentMinutes ?? existing?.timeSpentMinutes ?? 0,
      lastStudiedAt:
        record.lastStudiedAt !== undefined ? record.lastStudiedAt : (existing?.lastStudiedAt ?? null),
      updatedAt: now,
    });
    const nextMap: ModuleProgressMapV2 = {
      ...currentMap,
      [candidate.moduleId]: candidate,
    };
    this.writeValidatedV2Record(userId, V2_STORAGE_KEYS.modules, ModuleProgressMapV2Schema, nextMap);
    return candidate;
  }

  private static async toggleModuleStepUnlocked(
    userId: string = 'local_user',
    moduleId: string,
    stepId: string,
    options?: {
      completed?: boolean;
      evidenceNote?: string;
      notes?: string;
      timeSpentMinutes?: number;
      status?: ModuleProgressV2['status'];
      studiedAt?: string;
    }
  ): Promise<ModuleProgressV2> {
    const trimmedStep = stepId.trim();
    if (!trimmedStep) {
      throw new Error('Module step ID must be non-empty.');
    }
    const currentMap = await this.getV2ModulesProgressUnlocked(userId);
    const existing = currentMap[moduleId];
    const now = options?.studiedAt ?? new Date().toISOString();

    const stepSet = new Set(existing?.completedSteps ?? []);
    const shouldComplete =
      options?.completed !== undefined ? options.completed : !stepSet.has(trimmedStep);
    if (shouldComplete) stepSet.add(trimmedStep);
    else stepSet.delete(trimmedStep);

    const completedSteps = [...stepSet];
    const evidenceNote =
      options?.evidenceNote !== undefined ? options.evidenceNote : existing?.evidenceNote;
    const hasEvidence = completedSteps.length > 0 || Boolean(evidenceNote?.trim());

    let nextStatus: ModuleProgressV2['status'] =
      options?.status ?? existing?.status ?? 'not_started';
    if (!hasEvidence && (nextStatus === 'evidence_logged' || nextStatus === 'mastered')) {
      nextStatus = completedSteps.length > 0 || (options?.timeSpentMinutes ?? existing?.timeSpentMinutes ?? 0) > 0 ? 'in_progress' : 'not_started';
    } else if (hasEvidence && nextStatus === 'not_started' && options?.status === undefined) {
      nextStatus = 'in_progress';
    }

    return this.saveV2ModuleProgressUnlocked(userId, {
      moduleId,
      status: nextStatus,
      completedSteps,
      evidenceNote,
      notes: options?.notes !== undefined ? options.notes : existing?.notes,
      timeSpentMinutes: options?.timeSpentMinutes ?? existing?.timeSpentMinutes ?? 0,
      lastStudiedAt: now,
      updatedAt: now,
    });
  }

  private static async getV2LessonsProgressUnlocked(
    userId: string = 'local_user'
  ): Promise<LessonProgressMapV2> {
    this.recoverCompletion(userId);
    return this.readValidatedV2Record<LessonProgressMapV2>(
      userId,
      V2_STORAGE_KEYS.lessons,
      LessonProgressMapV2Schema,
      {}
    );
  }

  private static async saveV2LessonProgressUnlocked(
    userId: string = 'local_user',
    record: Omit<LessonProgressV2, 'updatedAt'> & { updatedAt?: string }
  ): Promise<LessonProgressV2> {
    const currentMap = await this.getV2LessonsProgressUnlocked(userId);
    const now = record.updatedAt ?? new Date().toISOString();
    const validated = LessonProgressV2Schema.parse({
      ...record,
      updatedAt: now,
    });
    const nextMap: LessonProgressMapV2 = {
      ...currentMap,
      [validated.lessonId]: validated,
    };
    this.writeValidatedV2Record(userId, V2_STORAGE_KEYS.lessons, LessonProgressMapV2Schema, nextMap);
    return validated;
  }

  private static async getV2TasksProgressUnlocked(
    userId: string = 'local_user'
  ): Promise<TaskProgressMapV2> {
    this.recoverCompletion(userId);
    return this.readValidatedV2Record<TaskProgressMapV2>(
      userId,
      V2_STORAGE_KEYS.tasks,
      TaskProgressMapV2Schema,
      {}
    );
  }

  private static async saveV2TaskProgressUnlocked(
    userId: string = 'local_user',
    record: Omit<TaskProgressV2, 'updatedAt'> & { updatedAt?: string }
  ): Promise<TaskProgressV2> {
    const currentMap = await this.getV2TasksProgressUnlocked(userId);
    const now = record.updatedAt ?? new Date().toISOString();
    const validated = TaskProgressV2Schema.parse({
      ...record,
      completedAt:
        record.status === 'completed' ? (record.completedAt ?? now) : record.completedAt,
      updatedAt: now,
    });
    const nextMap: TaskProgressMapV2 = {
      ...currentMap,
      [validated.taskId]: validated,
    };
    this.writeValidatedV2Record(userId, V2_STORAGE_KEYS.tasks, TaskProgressMapV2Schema, nextMap);
    return validated;
  }

  private static async getV2ProblemAttemptsUnlocked(
    userId: string = 'local_user'
  ): Promise<ProblemAttemptsListV2> {
    this.recoverCompletion(userId);
    return this.readValidatedV2Record<ProblemAttemptsListV2>(
      userId,
      V2_STORAGE_KEYS.problemAttempts,
      ProblemAttemptsListV2Schema,
      []
    );
  }

  private static async recordProblemAttemptUnlocked(
    userId: string = 'local_user',
    input: {
      id?: string;
      problemId: string;
      attemptedAt?: string;
      status: ProblemAttemptStatusV2;
      confidence: ProblemAttemptConfidenceV2;
      explanationNote?: string;
      complexityNote?: string;
      edgeCasesTested?: boolean;
      durationMinutes?: number;
      nextRevisitAt?: string | null;
    }
  ): Promise<ProblemAttemptRecordV2> {
    const canonicalProblemId = ProblemIdSchema.parse(input.problemId);
    const existing = await this.getV2ProblemAttemptsUnlocked(userId);
    const priorForProblem = existing
      .filter(attempt => attempt.problemId === canonicalProblemId)
      .sort((a, b) => Date.parse(a.attemptedAt) - Date.parse(b.attemptedAt));

    const attemptedAt = input.attemptedAt ?? new Date().toISOString();
    let nextRevisitAt: string | null;
    if (input.nextRevisitAt !== undefined) {
      nextRevisitAt = input.nextRevisitAt;
    } else {
      const intervalDays = computeProblemRevisionIntervalDays(priorForProblem, {
        status: input.status,
        confidence: input.confidence,
      });
      nextRevisitAt = addDaysToIso(attemptedAt, intervalDays);
    }

    const existingIds = new Set(existing.map(item => item.id));
    let id = input.id?.trim() || `att_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    while (!input.id && existingIds.has(id)) {
      id = `att_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    }

    const record = ProblemAttemptRecordV2Schema.parse({
      id,
      problemId: canonicalProblemId,
      attemptedAt,
      status: input.status,
      confidence: input.confidence,
      explanationNote: input.explanationNote ?? '',
      complexityNote: input.complexityNote ?? '',
      edgeCasesTested: input.edgeCasesTested ?? false,
      durationMinutes: input.durationMinutes ?? 0,
      nextRevisitAt,
    });

    const nextList = [...existing, record];
    this.writeValidatedV2Record(
      userId,
      V2_STORAGE_KEYS.problemAttempts,
      ProblemAttemptsListV2Schema,
      nextList
    );
    return record;
  }

  private static async getUnifiedProblemStatusUnlocked(
    userId: string = 'local_user',
    providerKey: string,
    nowIso: string = new Date().toISOString()
  ): Promise<UnifiedProblemStatus> {
    const canonical = ProblemIdSchema.parse(providerKey);
    const attempts = await this.getV2ProblemAttemptsUnlocked(userId);
    const states = deriveProblemStates(attempts, nowIso);
    return states[canonical] ?? buildNotStartedProblemStatus(canonical);
  }

  private static async getV2MasteryMapUnlocked(
    userId: string = 'local_user'
  ): Promise<ObjectiveMasteryMapV2> {
    this.recoverCompletion(userId);
    return this.readValidatedV2Record<ObjectiveMasteryMapV2>(
      userId,
      V2_STORAGE_KEYS.mastery,
      ObjectiveMasteryMapV2Schema,
      {}
    );
  }

  private static async saveV2MasteryRecordUnlocked(
    userId: string = 'local_user',
    record: ObjectiveMasteryV2
  ): Promise<ObjectiveMasteryV2> {
    const currentMap = await this.getV2MasteryMapUnlocked(userId);
    const validated = ObjectiveMasteryV2Schema.parse(record);
    const nextMap: ObjectiveMasteryMapV2 = {
      ...currentMap,
      [validated.objectiveId]: validated,
    };
    this.writeValidatedV2Record(
      userId,
      V2_STORAGE_KEYS.mastery,
      ObjectiveMasteryMapV2Schema,
      nextMap
    );
    return validated;
  }

  // ----------------------------------------------------------------------------
  // 8. V2 Project Extension & Legacy Bridging (project-a <-> PROJ-A, etc.)
  // ----------------------------------------------------------------------------
  private static readLegacyProjectRecord(userId: string, projectId: string): LegacyProjectRecord {
    const empty: LegacyProjectRecord = { milestones: {}, repoUrl: '', notes: '' };
    if (typeof localStorage === 'undefined') return empty;
    const bridge = resolveProjectBridgeIds(projectId);
    const candidateIds = [
      bridge.legacyProjectId,
      ...(bridge.canonicalProjectId ? [bridge.canonicalProjectId] : []),
    ];
    for (const candidate of candidateIds) {
      const key =
        userId === 'local_user'
          ? workspaceStorageKey(`${LEGACY_PROJECT_PREFIX}${candidate}`)
          : `${LOCAL_STORAGE_KEY_PREFIX}${userId}_${LEGACY_PROJECT_PREFIX}${candidate}`;
      const raw = localStorage.getItem(key);
      if (raw !== null) {
        const parsed = JSON.parse(raw) as LegacyProjectRecord;
        if (
          !parsed ||
          typeof parsed !== 'object' ||
          !parsed.milestones ||
          typeof parsed.milestones !== 'object' ||
          Array.isArray(parsed.milestones) ||
          typeof parsed.repoUrl !== 'string' ||
          typeof parsed.notes !== 'string'
        ) {
          throw new Error('Saved project records are invalid; keep a recovery copy.');
        }
        return parsed;
      }
    }
    return empty;
  }

  private static async getV2ProjectExtensionUnlocked(
    userId: string = 'local_user',
    projectId: string
  ): Promise<ProjectExtensionV2 | null> {
    this.recoverCompletion(userId);
    if (typeof localStorage === 'undefined') return null;
    const bridge = resolveProjectBridgeIds(projectId);
    const matches: ProjectExtensionV2[] = [];
    for (const candidateId of bridge.extensionCandidates) {
      const v2Key = v2ProjectExtensionKey(candidateId);
      const storageKey = this.getV2StorageKey(userId, v2Key);
      if (localStorage.getItem(storageKey) !== null) {
        const record = this.readValidatedV2Record<ProjectExtensionV2 | null>(
          userId,
          v2Key,
          ProjectExtensionV2Schema,
          null
        );
        if (record) matches.push(record);
      }
    }
    if (matches.length === 0) return null;
    if (matches.length === 1) return matches[0];
    // Prefer the most recently updated extension if both legacy and canonical IDs exist.
    return matches.sort((a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt))[0];
  }

  private static async saveV2ProjectExtensionUnlocked(
    userId: string = 'local_user',
    projectId: string,
    patch: Partial<Omit<ProjectExtensionV2, 'projectId'>> & { updatedAt?: string }
  ): Promise<ProjectExtensionV2> {
    const safeId = SafeProjectIdSchema.parse(projectId.trim());
    const v2Key = v2ProjectExtensionKey(safeId);
    const existing = await this.getV2ProjectExtensionUnlocked(userId, safeId);
    const next: ProjectExtensionV2 = {
      projectId: safeId,
      deployedDemoUrl:
        patch.deployedDemoUrl !== undefined
          ? patch.deployedDemoUrl
          : (existing?.deployedDemoUrl ?? null),
      diagramSummary: patch.diagramSummary ?? existing?.diagramSummary ?? '',
      testSuiteSummary: patch.testSuiteSummary ?? existing?.testSuiteSummary ?? '',
      resumeBullets: patch.resumeBullets ?? existing?.resumeBullets ?? [],
      updatedAt: patch.updatedAt ?? new Date().toISOString(),
    };
    return this.writeValidatedV2Record(userId, v2Key, ProjectExtensionV2Schema, next);
  }

  private static async getBridgedProjectStateUnlocked(
    userId: string = 'local_user',
    projectId: string
  ): Promise<BridgedProjectState> {
    this.recoverCompletion(userId);
    const bridge = resolveProjectBridgeIds(projectId);
    const legacy = this.readLegacyProjectRecord(userId, projectId);
    const existingExt = await this.getV2ProjectExtensionUnlocked(userId, projectId);
    const extension: ProjectExtensionV2 = existingExt ?? {
      projectId: bridge.requestedId,
      deployedDemoUrl: null,
      diagramSummary: '',
      testSuiteSummary: '',
      resumeBullets: [],
      updatedAt: new Date(0).toISOString(),
    };
    const template = PROJECT_TEMPLATES.find(
      item =>
        item.id === bridge.legacyProjectId ||
        item.id === bridge.canonicalProjectId ||
        item.id === bridge.requestedId
    );
    const completedMilestoneCount = Object.values(legacy.milestones).filter(Boolean).length;
    const totalMilestoneCount = template
      ? template.milestones.length
      : Object.keys(legacy.milestones).length;

    return {
      requestedId: bridge.requestedId,
      canonicalProjectId: bridge.canonicalProjectId,
      legacyProjectId: bridge.legacyProjectId,
      legacy,
      extension,
      completedMilestoneCount,
      totalMilestoneCount,
    };
  }

  // ----------------------------------------------------------------------------
  // 9. V2 Career Prep (STAR Stories, Mock Interviews, Resume & Eligibility)
  // ----------------------------------------------------------------------------
  private static async getV2CareerPrepUnlocked(
    userId: string = 'local_user'
  ): Promise<CareerPrepWithEligibilityV2> {
    this.recoverCompletion(userId);
    const raw = this.readValidatedV2Record<CareerPrepV2>(
      userId,
      V2_STORAGE_KEYS.careerPrep,
      CareerPrepV2Schema,
      {
        starStories: [],
        mockInterviews: [],
        resumeChecklist: [],
        extendedApplicationFields: {},
      }
    );

    const resumeChecklist: ResumeChecklistItemV2[] = [];
    const eligibilityChecklist: ResumeChecklistItemV2[] = [];
    for (const item of raw.resumeChecklist) {
      if (item.id.startsWith(ELIGIBILITY_ITEM_PREFIX) || item.id.startsWith('elig_')) {
        eligibilityChecklist.push(item);
      } else {
        resumeChecklist.push(item);
      }
    }

    return {
      ...raw,
      resumeChecklist,
      eligibilityChecklist,
    };
  }

  private static async saveV2CareerPrepUnlocked(
    userId: string = 'local_user',
    input: Partial<CareerPrepWithEligibilityV2>
  ): Promise<CareerPrepWithEligibilityV2> {
    const current = await this.getV2CareerPrepUnlocked(userId);
    const nextResume = input.resumeChecklist ?? current.resumeChecklist;
    const nextEligibility = (input.eligibilityChecklist ?? current.eligibilityChecklist).map(
      item => ({
        ...item,
        id:
          item.id.startsWith(ELIGIBILITY_ITEM_PREFIX) || item.id.startsWith('elig_')
            ? item.id
            : `${ELIGIBILITY_ITEM_PREFIX}${item.id}`,
      })
    );

    const payload: CareerPrepV2 = {
      starStories: input.starStories ?? current.starStories,
      mockInterviews: input.mockInterviews ?? current.mockInterviews,
      resumeChecklist: [...nextResume, ...nextEligibility],
      extendedApplicationFields:
        input.extendedApplicationFields ?? current.extendedApplicationFields,
    };

    const saved = this.writeValidatedV2Record(
      userId,
      V2_STORAGE_KEYS.careerPrep,
      CareerPrepV2Schema,
      payload
    );

    return {
      ...saved,
      resumeChecklist: saved.resumeChecklist.filter(
        item => !item.id.startsWith(ELIGIBILITY_ITEM_PREFIX) && !item.id.startsWith('elig_')
      ),
      eligibilityChecklist: saved.resumeChecklist.filter(
        item => item.id.startsWith(ELIGIBILITY_ITEM_PREFIX) || item.id.startsWith('elig_')
      ),
    };
  }

  // ----------------------------------------------------------------------------
  // 9B. V2 DSA Learn State (Reader Resume, Notes, Stars, Language & Drills)
  // ----------------------------------------------------------------------------
  private static defaultDsaLearnState(): DsaLearnStateV2 {
    return {
      lastLessonSlug: 'course-introduction',
      lastSectionByLesson: {},
      scrollRatioByLesson: {},
      playbackSecondsByVideo: {},
      videoBookmarks: [],
      lessonStatusBySlug: {},
      starredSlugs: [],
      notesBySlug: {},
      preferredLanguage: null,
      completedExerciseIds: {},
      readerSettings: {
        fontSize: 'md',
        lineHeight: 'comfortable',
        width: 'standard',
        bookView: false,
        sidebarOpen: true,
        outlineOpen: true,
      },
      updatedAt: new Date(0).toISOString(),
    };
  }

  private static async getV2DsaLearnStateUnlocked(
    userId: string = 'local_user'
  ): Promise<DsaLearnStateV2> {
    this.recoverCompletion(userId);
    return this.readValidatedV2Record<DsaLearnStateV2>(
      userId,
      V2_STORAGE_KEYS.dsaLearn,
      DsaLearnStateV2Schema,
      this.defaultDsaLearnState()
    );
  }

  private static async saveV2DsaLearnStateUnlocked(
    userId: string = 'local_user',
    patch: Partial<DsaLearnStateV2>
  ): Promise<DsaLearnStateV2> {
    const current = await this.getV2DsaLearnStateUnlocked(userId);
    const next: DsaLearnStateV2 = {
      ...current,
      ...patch,
      lastSectionByLesson: patch.lastSectionByLesson ?? current.lastSectionByLesson,
      scrollRatioByLesson: patch.scrollRatioByLesson ?? current.scrollRatioByLesson,
      playbackSecondsByVideo: patch.playbackSecondsByVideo ?? current.playbackSecondsByVideo,
      videoBookmarks: patch.videoBookmarks ?? current.videoBookmarks,
      lessonStatusBySlug: patch.lessonStatusBySlug ?? current.lessonStatusBySlug,
      starredSlugs: patch.starredSlugs ?? current.starredSlugs,
      notesBySlug: patch.notesBySlug ?? current.notesBySlug,
      completedExerciseIds: patch.completedExerciseIds ?? current.completedExerciseIds,
      readerSettings: patch.readerSettings ?? current.readerSettings,
      updatedAt: patch.updatedAt ?? new Date().toISOString(),
    };
    return this.writeValidatedV2Record(
      userId,
      V2_STORAGE_KEYS.dsaLearn,
      DsaLearnStateV2Schema,
      next
    );
  }

  private static async resolveEffectiveDsaLanguageUnlocked(
    userId: string = 'local_user'
  ): Promise<DsaLearnLanguage> {
    const state = await this.getV2DsaLearnStateUnlocked(userId);
    if (state.preferredLanguage) return state.preferredLanguage;

    if (typeof localStorage !== 'undefined') {
      const prefsRaw = localStorage.getItem(this.getV2StorageKey(userId, V2_STORAGE_KEYS.preferences));
      if (prefsRaw !== null) {
        const prefs = await this.getV2PreferencesUnlocked(userId);
        return prefs.language;
      }
      const profileRaw = localStorage.getItem(this.getStorageKey(userId, 'profile'));
      if (profileRaw) {
        try {
          const parsedProfile = JSON.parse(profileRaw) as Partial<UserProfile>;
          if (parsedProfile.saved_course_ids?.includes('cpp')) {
            return 'cpp';
          }
        } catch {
          // ignore malformed legacy profile
        }
      }
    }
    // New learners without a saved preference default to Java in DSA Learn.
    return 'java';
  }

  // ----------------------------------------------------------------------------
  // 10. Unified Revision Queue (V2 Problems + V2 Modules + Legacy ConceptReviews)
  // ----------------------------------------------------------------------------
  private static async getUnifiedRevisionQueueUnlocked(
    userId: string = 'local_user',
    nowIso: string = new Date().toISOString()
  ): Promise<UnifiedRevisionItem[]> {
    const nowMs = Date.parse(nowIso);
    if (Number.isNaN(nowMs)) {
      throw new Error(`Invalid reference timestamp for revision queue: ${nowIso}`);
    }

    const queue: UnifiedRevisionItem[] = [];

    // 1. Due V2 problem revisits ([1, 3, 7, 14, 30] day schedule)
    const attempts = await this.getV2ProblemAttemptsUnlocked(userId);
    const problemStates = deriveProblemStates(attempts, nowIso);
    for (const status of Object.values(problemStates)) {
      if (!status.isRevisionDue || !status.nextRevisitAt) continue;
      const overdueDays = Math.max(0, (nowMs - Date.parse(status.nextRevisitAt)) / MS_PER_DAY);
      const priority: UnifiedRevisionItem['priority'] =
        status.latestConfidence === 'needs_work' ||
        status.latestAttempt?.status === 'attempted' ||
        status.latestAttempt?.status === 'solved_with_help' ||
        overdueDays >= 3
          ? 'high'
          : overdueDays >= 1
            ? 'medium'
            : 'normal';
      const baseScore = priority === 'high' ? 200 : priority === 'medium' ? 100 : 50;
      queue.push({
        id: `problem:${status.providerKey}`,
        source: 'v2_problem',
        title: status.providerKey,
        targetId: status.providerKey,
        dueAt: status.nextRevisitAt,
        overdueScore: baseScore + overdueDays * 10,
        priority,
        intervalSchedule: V2_REVISION_INTERVAL_DAYS,
        statusLabel: status.state,
        problemStatus: status,
      });
    }

    // 2. Due V2 module recall / revision items ([1, 3, 7, 14, 30] day schedule)
    const modules = await this.getV2ModulesProgressUnlocked(userId);
    for (const mod of Object.values(modules)) {
      if (mod.status === 'not_started') continue;
      const anchorIso = mod.lastStudiedAt ?? mod.updatedAt;
      const hasReviseStep = mod.completedSteps.some(step => /revise|recall/i.test(step));
      let intervalDays: number;
      if (mod.status === 'mastered') {
        intervalDays = mod.completedSteps.length >= 3 ? V2_REVISION_INTERVAL_DAYS[4] : V2_REVISION_INTERVAL_DAYS[3];
      } else if (mod.status === 'evidence_logged') {
        intervalDays = hasReviseStep ? V2_REVISION_INTERVAL_DAYS[2] : V2_REVISION_INTERVAL_DAYS[1];
      } else {
        intervalDays = mod.completedSteps.length >= 2 ? V2_REVISION_INTERVAL_DAYS[1] : V2_REVISION_INTERVAL_DAYS[0];
      }
      const dueAt = addDaysToIso(anchorIso, intervalDays);
      const dueMs = Date.parse(dueAt);
      if (dueMs > nowMs) continue;
      const overdueDays = Math.max(0, (nowMs - dueMs) / MS_PER_DAY);
      const priority: UnifiedRevisionItem['priority'] =
        overdueDays >= 3 ? 'high' : mod.status === 'evidence_logged' || overdueDays >= 1 ? 'medium' : 'normal';
      const baseScore = priority === 'high' ? 200 : priority === 'medium' ? 100 : 50;
      queue.push({
        id: `module:${mod.moduleId}`,
        source: 'v2_module',
        title: mod.moduleId,
        targetId: mod.moduleId,
        dueAt,
        overdueScore: baseScore + overdueDays * 10,
        priority,
        intervalSchedule: V2_REVISION_INTERVAL_DAYS,
        statusLabel: mod.status,
        moduleProgress: mod,
      });
    }

    // 3. Due legacy ConceptReview items ([1, 3, 7, 21, 45] sequence offsets; read-only)
    const profile = await this.getProfileUnlocked(userId);
    const step = recallStep(profile);
    const dueLegacy = await this.getDueReviewsUnlocked(userId, step);
    for (const review of dueLegacy) {
      const daysOverdue = Math.max(0, step - review.next_due_day_index);
      const priority: UnifiedRevisionItem['priority'] =
        review.latest_confidence === 'needs_work' || daysOverdue >= 3
          ? 'high'
          : daysOverdue >= 1
            ? 'medium'
            : 'normal';
      const baseScore = priority === 'high' ? 200 : priority === 'medium' ? 100 : 50;
      queue.push({
        id: `legacy:${review.id}`,
        source: 'legacy_concept',
        title: review.concept_prompt,
        targetId: review.module_id,
        dueAt: null,
        dueDayIndex: review.next_due_day_index,
        overdueScore: baseScore + daysOverdue * 10,
        priority,
        intervalSchedule: REVIEW_OFFSETS,
        statusLabel: review.latest_confidence,
        legacyReview: review,
      });
    }

    // 4. Due DSA Learn active recall notes ([1, 3, 7, 14, 30] day schedule)
    const dsaLearn = await this.getV2DsaLearnStateUnlocked(userId);
    for (const [slug, noteRec] of Object.entries(dsaLearn.notesBySlug)) {
      if (!noteRec.reviewQueued) continue;
      const dueAt = noteRec.nextReviewAt ?? addDaysToIso(noteRec.updatedAt, V2_REVISION_INTERVAL_DAYS[0]);
      const dueMs = Date.parse(dueAt);
      if (dueMs > nowMs) continue;
      const overdueDays = Math.max(0, (nowMs - dueMs) / MS_PER_DAY);
      const priority: UnifiedRevisionItem['priority'] =
        overdueDays >= 3 ? 'high' : overdueDays >= 1 ? 'medium' : 'normal';
      const baseScore = priority === 'high' ? 200 : priority === 'medium' ? 100 : 50;
      queue.push({
        id: `dsa-learn:${slug}`,
        source: 'v2_dsa_learn',
        title: slug,
        targetId: slug,
        dueAt,
        overdueScore: baseScore + overdueDays * 10,
        priority,
        intervalSchedule: V2_REVISION_INTERVAL_DAYS,
        statusLabel: 'review_queued',
        dsaLearnNote: noteRec,
      });
    }

    const priorityRank: Record<UnifiedRevisionItem['priority'], number> = {
      high: 3,
      medium: 2,
      normal: 1,
    };

    queue.sort((a, b) => {
      if (b.overdueScore !== a.overdueScore) return b.overdueScore - a.overdueScore;
      if (priorityRank[b.priority] !== priorityRank[a.priority]) {
        return priorityRank[b.priority] - priorityRank[a.priority];
      }
      const dueCmp = (a.dueAt ?? '').localeCompare(b.dueAt ?? '');
      if (dueCmp !== 0) return dueCmp;
      return a.id.localeCompare(b.id);
    });

    return queue;
  }

  // ----------------------------------------------------------------------------
  // 11. Privacy: Export & Delete All User Data
  // ----------------------------------------------------------------------------
  private static async exportUserDataUnlocked(userId: string = 'local_user'): Promise<string> {
    const profile = await this.getProfileUnlocked(userId);
    const applications = await this.getApplicationsUnlocked(userId);

    const local_records: Record<string, string> = {};
    const v2_records: Record<string, string> = {};

    if (typeof localStorage !== 'undefined') {
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (!key) continue;
        if (this.ownsLocalKey(userId, key)) {
          const portable = userId === 'local_user' ? portableStorageKey(key)! : key;
          local_records[portable] = localStorage.getItem(key)!;
          continue;
        }
        const v2Portable = this.ownsV2Key(userId, key);
        if (v2Portable) {
          v2_records[v2Portable] = localStorage.getItem(key)!;
        }
      }
    }

    const hasV2 = Object.keys(v2_records).length > 0;
    const exportBundle = hasV2
      ? {
          format_version: 2 as const,
          storage_mode: 'local' as const,
          exported_at: new Date().toISOString(),
          profile,
          local_records,
          v2_records,
          applications,
        }
      : {
          format_version: 1 as const,
          storage_mode: 'local' as const,
          local_records,
          exported_at: new Date().toISOString(),
          profile,
          applications,
        };

    return JSON.stringify(exportBundle, null, 2);
  }

  private static async clearAllUserDataUnlocked(userId: string = 'local_user'): Promise<void> {
    if (userId === 'local_user' && typeof localStorage !== 'undefined') {
      localStorage.removeItem(studyRestoreJournalKey());
    }
    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem(this.getStorageKey(userId, 'completion_journal'));
      if (userId === 'local_user') {
        localStorage.removeItem(workspaceStorageKey('gradient_backup_checkpoint'));
      }
      const keysToRemove: string[] = [];
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (!key) continue;
        if (this.ownsLocalKey(userId, key) || this.ownsV2Key(userId, key) !== null) {
          keysToRemove.push(key);
        } else if (userId === 'local_user') {
          const portable = portableStorageKey(key);
          if (portable?.startsWith(V2_STORAGE_KEY_PREFIX)) {
            keysToRemove.push(key);
          }
        }
      }
      keysToRemove.forEach(k => localStorage.removeItem(k));
      if (userId === 'local_user') {
        localStorage.setItem(lessonDraftRevisionKey(), newLessonDraftRevision());
        clearLessonDrafts();
      }
    }
  }

  // ----------------------------------------------------------------------------
  // Public Lock-Coordinated Boundaries
  // ----------------------------------------------------------------------------
  // Public boundaries acquire one account-scoped cross-tab lock. Internal calls
  // use the unlocked methods to avoid recursive-lock deadlocks.
  private static runOperation<T>(
    userId: string,
    operation: () => Promise<T>,
    writing = false,
    allowPendingRestore = false
  ): Promise<T> {
    const profileKey = this.getStorageKey(userId, 'profile');
    const revision = userId === 'local_user' ? lessonDraftRevision() : null;
    return withStudyLock(profileKey, () => {
      if (
        profileKey !== this.getStorageKey(userId, 'profile') ||
        (writing && userId === 'local_user' && (revision === null || revision !== lessonDraftRevision()))
      ) {
        throw new Error('Workspace changed before the operation could run.');
      }
      if (writing && !allowPendingRestore && userId === 'local_user' && typeof localStorage !== 'undefined') {
        assertNoPendingStudyRestore(localStorage);
      }
      return operation();
    });
  }

  // V1 Public API
  static getProfile(...args: Parameters<typeof ProgressRepository.getProfileUnlocked>) {
    return this.runOperation(args[0] ?? 'local_user', () => this.getProfileUnlocked(...args), false);
  }
  static updateProfile(...args: Parameters<typeof ProgressRepository.updateProfileUnlocked>) {
    return this.runOperation(
      args[0] ?? 'local_user',
      () => this.updateProfileUnlocked(...args),
      true
    );
  }
  static setCourseInterest(
    ...args: Parameters<typeof ProgressRepository.setCourseInterestUnlocked>
  ) {
    return this.runOperation(
      args[0] ?? 'local_user',
      () => this.setCourseInterestUnlocked(...args),
      true
    );
  }
  static getDayTaskProgresses(
    ...args: Parameters<typeof ProgressRepository.getDayTaskProgressesUnlocked>
  ) {
    return this.runOperation(
      args[0] ?? 'local_user',
      () => this.getDayTaskProgressesUnlocked(...args),
      false
    );
  }
  static updateTaskProgress(
    ...args: Parameters<typeof ProgressRepository.updateTaskProgressUnlocked>
  ) {
    return this.runOperation(
      args[0] ?? 'local_user',
      () => this.updateTaskProgressUnlocked(...args),
      true
    );
  }
  static getDayProgress(...args: Parameters<typeof ProgressRepository.getDayProgressUnlocked>) {
    return this.runOperation(
      args[0] ?? 'local_user',
      () => this.getDayProgressUnlocked(...args),
      false
    );
  }
  static updateDayNotes(...args: Parameters<typeof ProgressRepository.updateDayNotesUnlocked>) {
    return this.runOperation(
      args[0] ?? 'local_user',
      () => this.updateDayNotesUnlocked(...args),
      true
    );
  }
  static scheduleReview(...args: Parameters<typeof ProgressRepository.scheduleReviewUnlocked>) {
    return this.runOperation(
      args[0] ?? 'local_user',
      () => this.scheduleReviewUnlocked(...args),
      true
    );
  }
  static getDueReviews(...args: Parameters<typeof ProgressRepository.getDueReviewsUnlocked>) {
    return this.runOperation(
      args[0] ?? 'local_user',
      () => this.getDueReviewsUnlocked(...args),
      false
    );
  }
  static recordReviewAttempt(
    ...args: Parameters<typeof ProgressRepository.recordReviewAttemptUnlocked>
  ) {
    return this.runOperation(
      args[0] ?? 'local_user',
      () => this.recordReviewAttemptUnlocked(...args),
      true
    );
  }
  static startNextRecallSession(
    ...args: Parameters<typeof ProgressRepository.startNextRecallSessionUnlocked>
  ) {
    return this.runOperation(
      args[0] ?? 'local_user',
      () => this.startNextRecallSessionUnlocked(...args),
      true
    );
  }
  static getApplications(...args: Parameters<typeof ProgressRepository.getApplicationsUnlocked>) {
    return this.runOperation(
      args[0] ?? 'local_user',
      () => this.getApplicationsUnlocked(...args),
      false
    );
  }
  static saveApplication(...args: Parameters<typeof ProgressRepository.saveApplicationUnlocked>) {
    return this.runOperation(
      args[0] ?? 'local_user',
      () => this.saveApplicationUnlocked(...args),
      true
    );
  }
  static deleteApplication(
    ...args: Parameters<typeof ProgressRepository.deleteApplicationUnlocked>
  ) {
    return this.runOperation(
      args[0] ?? 'local_user',
      () => this.deleteApplicationUnlocked(...args),
      true
    );
  }
  static getGateAttempt(...args: Parameters<typeof ProgressRepository.getGateAttemptUnlocked>) {
    return this.runOperation(
      args[0] ?? 'local_user',
      () => this.getGateAttemptUnlocked(...args),
      false
    );
  }
  static recordGateAttempt(
    ...args: Parameters<typeof ProgressRepository.recordGateAttemptUnlocked>
  ) {
    return this.runOperation(
      args[0] ?? 'local_user',
      () => this.recordGateAttemptUnlocked(...args),
      true
    );
  }
  static exportUserData(...args: Parameters<typeof ProgressRepository.exportUserDataUnlocked>) {
    return this.runOperation(
      args[0] ?? 'local_user',
      () => this.exportUserDataUnlocked(...args),
      false
    );
  }
  static clearAllUserData(...args: Parameters<typeof ProgressRepository.clearAllUserDataUnlocked>) {
    return this.runOperation(
      args[0] ?? 'local_user',
      () => this.clearAllUserDataUnlocked(...args),
      true,
      true
    );
  }

  // V2 Public API
  static getV2Preferences(userId: string = 'local_user') {
    return this.runOperation(userId, () => this.getV2PreferencesUnlocked(userId), false);
  }
  static saveV2Preferences(
    userIdOrInput: string | V2PreferencesInput,
    maybeInput?: V2PreferencesInput
  ) {
    const userId = typeof userIdOrInput === 'string' ? userIdOrInput : 'local_user';
    const input = typeof userIdOrInput === 'string' ? (maybeInput ?? {}) : userIdOrInput;
    return this.runOperation(userId, () => this.saveV2PreferencesUnlocked(userId, input), true);
  }

  static getV2ScheduleState(userId: string = 'local_user') {
    return this.runOperation(userId, () => this.getV2ScheduleStateUnlocked(userId), false);
  }
  static saveV2ScheduleState(
    userIdOrState: string | Partial<ScheduleStateV2>,
    maybeState?: Partial<ScheduleStateV2>
  ) {
    const userId = typeof userIdOrState === 'string' ? userIdOrState : 'local_user';
    const state = typeof userIdOrState === 'string' ? (maybeState ?? {}) : userIdOrState;
    return this.runOperation(userId, () => this.saveV2ScheduleStateUnlocked(userId, state), true);
  }
  static pinScheduleSession(
    userIdOrSession: string | PinnedSessionV2,
    maybeSession?: PinnedSessionV2
  ) {
    const userId = typeof userIdOrSession === 'string' ? userIdOrSession : 'local_user';
    const session = typeof userIdOrSession === 'string' ? maybeSession! : userIdOrSession;
    return this.runOperation(userId, () => this.pinScheduleSessionUnlocked(userId, session), true);
  }
  static deferOrSkipScheduleItem(
    userIdOrEntry: string | (Omit<ManualSkipV2, 'updatedAt'> & { updatedAt?: string }),
    maybeEntry?: Omit<ManualSkipV2, 'updatedAt'> & { updatedAt?: string }
  ) {
    const userId = typeof userIdOrEntry === 'string' ? userIdOrEntry : 'local_user';
    const entry = typeof userIdOrEntry === 'string' ? maybeEntry! : userIdOrEntry;
    return this.runOperation(
      userId,
      () => this.deferOrSkipScheduleItemUnlocked(userId, entry),
      true
    );
  }
  static markScheduleSessionComplete(
    sessionKeyOrUserId: string,
    sessionKeyOrCompleted?: string | boolean,
    maybeCompleted?: boolean
  ) {
    if (typeof sessionKeyOrCompleted === 'string') {
      return this.runOperation(
        sessionKeyOrUserId,
        () =>
          this.markScheduleSessionCompleteUnlocked(
            sessionKeyOrUserId,
            sessionKeyOrCompleted,
            maybeCompleted ?? true
          ),
        true
      );
    }
    return this.runOperation(
      'local_user',
      () =>
        this.markScheduleSessionCompleteUnlocked(
          'local_user',
          sessionKeyOrUserId,
          sessionKeyOrCompleted ?? true
        ),
      true
    );
  }

  static getV2ModulesProgress(userId: string = 'local_user') {
    return this.runOperation(userId, () => this.getV2ModulesProgressUnlocked(userId), false);
  }
  static saveV2ModuleProgress(
    userIdOrRecord:
      | string
      | (Omit<ModuleProgressV2, 'updatedAt' | 'completedSteps' | 'timeSpentMinutes' | 'lastStudiedAt'> & {
          completedSteps?: string[];
          timeSpentMinutes?: number;
          lastStudiedAt?: string | null;
          updatedAt?: string;
        }),
    maybeRecord?: Omit<
      ModuleProgressV2,
      'updatedAt' | 'completedSteps' | 'timeSpentMinutes' | 'lastStudiedAt'
    > & {
      completedSteps?: string[];
      timeSpentMinutes?: number;
      lastStudiedAt?: string | null;
      updatedAt?: string;
    }
  ) {
    const userId = typeof userIdOrRecord === 'string' ? userIdOrRecord : 'local_user';
    const record = typeof userIdOrRecord === 'string' ? maybeRecord! : userIdOrRecord;
    return this.runOperation(
      userId,
      () => this.saveV2ModuleProgressUnlocked(userId, record),
      true
    );
  }
  static toggleModuleStep(
    arg1: string,
    arg2: string,
    arg3?:
      | string
      | boolean
      | {
          completed?: boolean;
          evidenceNote?: string;
          notes?: string;
          timeSpentMinutes?: number;
          status?: ModuleProgressV2['status'];
          studiedAt?: string;
          userId?: string;
        },
    arg4?:
      | boolean
      | {
          completed?: boolean;
          evidenceNote?: string;
          notes?: string;
          timeSpentMinutes?: number;
          status?: ModuleProgressV2['status'];
          studiedAt?: string;
        }
  ) {
    if (typeof arg3 === 'string') {
      const opts = typeof arg4 === 'boolean' ? { completed: arg4 } : arg4;
      return this.runOperation(
        arg1,
        () => this.toggleModuleStepUnlocked(arg1, arg2, arg3, opts),
        true
      );
    }
    const opts = typeof arg3 === 'boolean' ? { completed: arg3 } : arg3;
    const userId = opts?.userId ?? 'local_user';
    return this.runOperation(
      userId,
      () => this.toggleModuleStepUnlocked(userId, arg1, arg2, opts),
      true
    );
  }

  static getV2LessonsProgress(userId: string = 'local_user') {
    return this.runOperation(userId, () => this.getV2LessonsProgressUnlocked(userId), false);
  }
  static saveV2LessonProgress(
    userIdOrRecord: string | (Omit<LessonProgressV2, 'updatedAt'> & { updatedAt?: string }),
    maybeRecord?: Omit<LessonProgressV2, 'updatedAt'> & { updatedAt?: string }
  ) {
    const userId = typeof userIdOrRecord === 'string' ? userIdOrRecord : 'local_user';
    const record = typeof userIdOrRecord === 'string' ? maybeRecord! : userIdOrRecord;
    return this.runOperation(
      userId,
      () => this.saveV2LessonProgressUnlocked(userId, record),
      true
    );
  }

  static getV2TasksProgress(userId: string = 'local_user') {
    return this.runOperation(userId, () => this.getV2TasksProgressUnlocked(userId), false);
  }
  static saveV2TaskProgress(
    userIdOrRecord: string | (Omit<TaskProgressV2, 'updatedAt'> & { updatedAt?: string }),
    maybeRecord?: Omit<TaskProgressV2, 'updatedAt'> & { updatedAt?: string }
  ) {
    const userId = typeof userIdOrRecord === 'string' ? userIdOrRecord : 'local_user';
    const record = typeof userIdOrRecord === 'string' ? maybeRecord! : userIdOrRecord;
    return this.runOperation(userId, () => this.saveV2TaskProgressUnlocked(userId, record), true);
  }

  static getV2ProblemAttempts(userId: string = 'local_user') {
    return this.runOperation(userId, () => this.getV2ProblemAttemptsUnlocked(userId), false);
  }
  static recordProblemAttempt(
    userIdOrInput:
      | string
      | {
          id?: string;
          problemId: string;
          attemptedAt?: string;
          status: ProblemAttemptStatusV2;
          confidence: ProblemAttemptConfidenceV2;
          explanationNote?: string;
          complexityNote?: string;
          edgeCasesTested?: boolean;
          durationMinutes?: number;
          nextRevisitAt?: string | null;
        },
    maybeInput?: {
      id?: string;
      problemId: string;
      attemptedAt?: string;
      status: ProblemAttemptStatusV2;
      confidence: ProblemAttemptConfidenceV2;
      explanationNote?: string;
      complexityNote?: string;
      edgeCasesTested?: boolean;
      durationMinutes?: number;
      nextRevisitAt?: string | null;
    }
  ) {
    const userId = typeof userIdOrInput === 'string' ? userIdOrInput : 'local_user';
    const input = typeof userIdOrInput === 'string' ? maybeInput! : userIdOrInput;
    return this.runOperation(userId, () => this.recordProblemAttemptUnlocked(userId, input), true);
  }
  static deriveProblemStates(attempts: ProblemAttemptsListV2, nowIso?: string) {
    return deriveProblemStates(attempts, nowIso);
  }
  static getUnifiedProblemStatus(
    providerKeyOrUserId: string,
    providerKeyOrNowIso?: string,
    maybeNowIso?: string
  ) {
    if (providerKeyOrUserId.includes(':')) {
      return this.runOperation(
        'local_user',
        () => this.getUnifiedProblemStatusUnlocked('local_user', providerKeyOrUserId, providerKeyOrNowIso),
        false
      );
    }
    return this.runOperation(
      providerKeyOrUserId,
      () =>
        this.getUnifiedProblemStatusUnlocked(
          providerKeyOrUserId,
          providerKeyOrNowIso ?? '',
          maybeNowIso
        ),
      false
    );
  }

  static getV2MasteryMap(userId: string = 'local_user') {
    return this.runOperation(userId, () => this.getV2MasteryMapUnlocked(userId), false);
  }
  static saveV2MasteryRecord(
    userIdOrRecord: string | ObjectiveMasteryV2,
    maybeRecord?: ObjectiveMasteryV2
  ) {
    const userId = typeof userIdOrRecord === 'string' ? userIdOrRecord : 'local_user';
    const record = typeof userIdOrRecord === 'string' ? maybeRecord! : userIdOrRecord;
    return this.runOperation(userId, () => this.saveV2MasteryRecordUnlocked(userId, record), true);
  }

  static getV2ProjectExtension(projectIdOrUserId: string, maybeProjectId?: string) {
    const userId = maybeProjectId !== undefined ? projectIdOrUserId : 'local_user';
    const projectId = maybeProjectId !== undefined ? maybeProjectId : projectIdOrUserId;
    return this.runOperation(
      userId,
      () => this.getV2ProjectExtensionUnlocked(userId, projectId),
      false
    );
  }
  static saveV2ProjectExtension(
    projectIdOrUserId: string,
    patchOrProjectId:
      | string
      | (Partial<Omit<ProjectExtensionV2, 'projectId'>> & { updatedAt?: string }),
    maybePatch?: Partial<Omit<ProjectExtensionV2, 'projectId'>> & { updatedAt?: string }
  ) {
    const hasUserId = typeof patchOrProjectId === 'string';
    const userId = hasUserId ? projectIdOrUserId : 'local_user';
    const projectId = hasUserId ? patchOrProjectId : projectIdOrUserId;
    const patch = hasUserId ? (maybePatch ?? {}) : patchOrProjectId;
    return this.runOperation(
      userId,
      () => this.saveV2ProjectExtensionUnlocked(userId, projectId, patch),
      true
    );
  }
  static getBridgedProjectState(projectIdOrUserId: string, maybeProjectId?: string) {
    const userId = maybeProjectId !== undefined ? projectIdOrUserId : 'local_user';
    const projectId = maybeProjectId !== undefined ? maybeProjectId : projectIdOrUserId;
    return this.runOperation(
      userId,
      () => this.getBridgedProjectStateUnlocked(userId, projectId),
      false
    );
  }

  static getV2CareerPrep(userId: string = 'local_user') {
    return this.runOperation(userId, () => this.getV2CareerPrepUnlocked(userId), false);
  }
  static saveV2CareerPrep(
    userIdOrInput: string | Partial<CareerPrepWithEligibilityV2>,
    maybeInput?: Partial<CareerPrepWithEligibilityV2>
  ) {
    const userId = typeof userIdOrInput === 'string' ? userIdOrInput : 'local_user';
    const input = typeof userIdOrInput === 'string' ? (maybeInput ?? {}) : userIdOrInput;
    return this.runOperation(userId, () => this.saveV2CareerPrepUnlocked(userId, input), true);
  }

  static getUnifiedRevisionQueue(nowIso?: string, userId: string = 'local_user') {
    return this.runOperation(
      userId,
      () => this.getUnifiedRevisionQueueUnlocked(userId, nowIso),
      false
    );
  }

  static getV2DsaLearnState(userId: string = 'local_user') {
    return this.runOperation(userId, () => this.getV2DsaLearnStateUnlocked(userId), false);
  }

  static saveV2DsaLearnState(
    userIdOrPatch: string | Partial<DsaLearnStateV2>,
    maybePatch?: Partial<DsaLearnStateV2>
  ) {
    const userId = typeof userIdOrPatch === 'string' ? userIdOrPatch : 'local_user';
    const patch = typeof userIdOrPatch === 'string' ? (maybePatch ?? {}) : userIdOrPatch;
    return this.runOperation(userId, () => this.saveV2DsaLearnStateUnlocked(userId, patch), true);
  }

  static resolveEffectiveDsaLanguage(userId: string = 'local_user') {
    return this.runOperation(
      userId,
      () => this.resolveEffectiveDsaLanguageUnlocked(userId),
      false
    );
  }
}

// ==============================================================================
// NAMED TOP-LEVEL REPOSITORY EXPORTS (V1 WRAPPERS + V2 API)
// ==============================================================================

export const getUserProfile = (userId: string = 'local_user') =>
  ProgressRepository.getProfile(userId);
export const saveUserProfile = (
  userIdOrUpdates: string | Partial<UserProfile>,
  maybeUpdates?: Partial<UserProfile>
) =>
  typeof userIdOrUpdates === 'string'
    ? ProgressRepository.updateProfile(userIdOrUpdates, maybeUpdates ?? {})
    : ProgressRepository.updateProfile('local_user', userIdOrUpdates);

export const getPhaseProgress = async (
  phaseIdOrUserId: string,
  maybePhaseId?: string
): Promise<{
  phaseId: string;
  gateAttempt: GateAttempt | null;
  completedDays: UserDayProgress[];
  totalDays: number;
}> => {
  const userId = maybePhaseId !== undefined ? phaseIdOrUserId : 'local_user';
  const phaseId = maybePhaseId !== undefined ? maybePhaseId : phaseIdOrUserId;
  const phaseDays = LEARNING_DAYS.filter(day => day.phase_id === phaseId);
  const [gateAttempt, dayRecords] = await Promise.all([
    ProgressRepository.getGateAttempt(userId, phaseId),
    Promise.all(phaseDays.map(day => ProgressRepository.getDayProgress(userId, day.id))),
  ]);
  const completedDays = dayRecords.filter(
    (record): record is UserDayProgress => Boolean(record && record.state === 'completed')
  );
  return {
    phaseId,
    gateAttempt,
    completedDays,
    totalDays: phaseDays.length,
  };
};

export const getReviews = (userId: string = 'local_user') =>
  ProgressRepository.getDueReviews(userId, Number.MAX_SAFE_INTEGER);

export const saveReview = (
  userId: string,
  moduleId: string,
  prompt: string,
  answer: string,
  currentSeq: number
) => ProgressRepository.scheduleReview(userId, moduleId, prompt, answer, currentSeq);

export const getApplications = (userId: string = 'local_user') =>
  ProgressRepository.getApplications(userId);

export const saveApplication = (
  userId: string = 'local_user',
  app: Omit<JobApplication, 'id' | 'user_id' | 'created_at' | 'updated_at'> & { id?: string }
) => ProgressRepository.saveApplication(userId, app);

export const getProjectProgress = async (
  projectIdOrUserId: string,
  maybeProjectId?: string
): Promise<LegacyProjectRecord> => {
  const bridged = await ProgressRepository.getBridgedProjectState(
    projectIdOrUserId,
    maybeProjectId
  );
  return bridged.legacy;
};

export const saveProjectProgress = (
  projectId: string,
  patch: Partial<LegacyProjectRecord>,
  userId: string = 'local_user'
): Promise<LegacyProjectRecord> => {
  const bridge = resolveProjectBridgeIds(projectId);
  const profileKey =
    userId === 'local_user'
      ? workspaceStorageKey(`${LOCAL_STORAGE_KEY_PREFIX}local_user_profile`)
      : `${LOCAL_STORAGE_KEY_PREFIX}${userId}_profile`;
  const storageKey =
    userId === 'local_user'
      ? workspaceStorageKey(`${LEGACY_PROJECT_PREFIX}${bridge.legacyProjectId}`)
      : `${LOCAL_STORAGE_KEY_PREFIX}${userId}_${LEGACY_PROJECT_PREFIX}${bridge.legacyProjectId}`;

  return withStudyLock(profileKey, async () => {
    if (userId === 'local_user' && typeof localStorage !== 'undefined') {
      assertNoPendingStudyRestore(localStorage);
      recoverStudyRestore(localStorage);
    }
    if (typeof localStorage === 'undefined') {
      throw new Error('Browser storage is unavailable.');
    }
    const raw = localStorage.getItem(storageKey);
    const current: LegacyProjectRecord = raw
      ? (JSON.parse(raw) as LegacyProjectRecord)
      : { milestones: {}, repoUrl: '', notes: '' };
    const next: LegacyProjectRecord = {
      ...current,
      ...patch,
      milestones: { ...current.milestones, ...(patch.milestones ?? {}) },
    };
    assertSafePayload(next, 'Project progress');
    localStorage.setItem(storageKey, JSON.stringify(next));
    dispatchProgressEvent();
    return next;
  });
};

export const getV2Preferences = (...args: Parameters<typeof ProgressRepository.getV2Preferences>) =>
  ProgressRepository.getV2Preferences(...args);
export const saveV2Preferences = (
  ...args: Parameters<typeof ProgressRepository.saveV2Preferences>
) => ProgressRepository.saveV2Preferences(...args);

export const getV2ScheduleState = (
  ...args: Parameters<typeof ProgressRepository.getV2ScheduleState>
) => ProgressRepository.getV2ScheduleState(...args);
export const saveV2ScheduleState = (
  ...args: Parameters<typeof ProgressRepository.saveV2ScheduleState>
) => ProgressRepository.saveV2ScheduleState(...args);
export const pinScheduleSession = (
  ...args: Parameters<typeof ProgressRepository.pinScheduleSession>
) => ProgressRepository.pinScheduleSession(...args);
export const deferOrSkipScheduleItem = (
  ...args: Parameters<typeof ProgressRepository.deferOrSkipScheduleItem>
) => ProgressRepository.deferOrSkipScheduleItem(...args);
export const markScheduleSessionComplete = (
  ...args: Parameters<typeof ProgressRepository.markScheduleSessionComplete>
) => ProgressRepository.markScheduleSessionComplete(...args);

export const getV2ModulesProgress = (
  ...args: Parameters<typeof ProgressRepository.getV2ModulesProgress>
) => ProgressRepository.getV2ModulesProgress(...args);
export const saveV2ModuleProgress = (
  ...args: Parameters<typeof ProgressRepository.saveV2ModuleProgress>
) => ProgressRepository.saveV2ModuleProgress(...args);
export const toggleModuleStep = (
  ...args: Parameters<typeof ProgressRepository.toggleModuleStep>
) => ProgressRepository.toggleModuleStep(...args);

export const getV2LessonsProgress = (
  ...args: Parameters<typeof ProgressRepository.getV2LessonsProgress>
) => ProgressRepository.getV2LessonsProgress(...args);
export const saveV2LessonProgress = (
  ...args: Parameters<typeof ProgressRepository.saveV2LessonProgress>
) => ProgressRepository.saveV2LessonProgress(...args);

export const getV2TasksProgress = (
  ...args: Parameters<typeof ProgressRepository.getV2TasksProgress>
) => ProgressRepository.getV2TasksProgress(...args);
export const saveV2TaskProgress = (
  ...args: Parameters<typeof ProgressRepository.saveV2TaskProgress>
) => ProgressRepository.saveV2TaskProgress(...args);

export const getV2ProblemAttempts = (
  ...args: Parameters<typeof ProgressRepository.getV2ProblemAttempts>
) => ProgressRepository.getV2ProblemAttempts(...args);
export const recordProblemAttempt = (
  ...args: Parameters<typeof ProgressRepository.recordProblemAttempt>
) => ProgressRepository.recordProblemAttempt(...args);
export const getUnifiedProblemStatus = (
  ...args: Parameters<typeof ProgressRepository.getUnifiedProblemStatus>
) => ProgressRepository.getUnifiedProblemStatus(...args);

export const getV2MasteryMap = (...args: Parameters<typeof ProgressRepository.getV2MasteryMap>) =>
  ProgressRepository.getV2MasteryMap(...args);
export const saveV2MasteryRecord = (
  ...args: Parameters<typeof ProgressRepository.saveV2MasteryRecord>
) => ProgressRepository.saveV2MasteryRecord(...args);

export const getV2ProjectExtension = (
  ...args: Parameters<typeof ProgressRepository.getV2ProjectExtension>
) => ProgressRepository.getV2ProjectExtension(...args);
export const saveV2ProjectExtension = (
  ...args: Parameters<typeof ProgressRepository.saveV2ProjectExtension>
) => ProgressRepository.saveV2ProjectExtension(...args);
export const getBridgedProjectState = (
  ...args: Parameters<typeof ProgressRepository.getBridgedProjectState>
) => ProgressRepository.getBridgedProjectState(...args);

export const getV2CareerPrep = (...args: Parameters<typeof ProgressRepository.getV2CareerPrep>) =>
  ProgressRepository.getV2CareerPrep(...args);
export const saveV2CareerPrep = (...args: Parameters<typeof ProgressRepository.saveV2CareerPrep>) =>
  ProgressRepository.saveV2CareerPrep(...args);

export const getUnifiedRevisionQueue = (
  ...args: Parameters<typeof ProgressRepository.getUnifiedRevisionQueue>
) => ProgressRepository.getUnifiedRevisionQueue(...args);

export const getV2DsaLearnState = (
  ...args: Parameters<typeof ProgressRepository.getV2DsaLearnState>
) => ProgressRepository.getV2DsaLearnState(...args);

export const saveV2DsaLearnState = (
  ...args: Parameters<typeof ProgressRepository.saveV2DsaLearnState>
) => ProgressRepository.saveV2DsaLearnState(...args);

export const resolveEffectiveDsaLanguage = (
  ...args: Parameters<typeof ProgressRepository.resolveEffectiveDsaLanguage>
) => ProgressRepository.resolveEffectiveDsaLanguage(...args);

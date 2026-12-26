import { withStudyLock } from './study-lock';
import { beginStudyRestore, recoverStudyRestore, finishStudyRestore } from './restore-recovery';
import { lessonDraftRevisionKey, newLessonDraftRevision, clearLessonDrafts } from './lesson-drafts';
import { workspaceStorageKey, portableStorageKey } from '@/lib/account/workspace';
import {
  LEGACY_LOCAL_PREFIX,
  LEGACY_PROJECT_PREFIX,
  MAX_ADDITIVE_BACKUP_BYTES,
  V2_STORAGE_KEY_PREFIX,
  V2_STORAGE_KEYS,
  allowedV2StorageKey,
  parseAdditiveBackupContract,
  type ParsedAdditiveBackup,
} from '@/lib/curriculum/storage-contract';
import type { BackupSummaryCounts } from './types';

const prefix = LEGACY_LOCAL_PREFIX;
export const MAX_BACKUP_BYTES = MAX_ADDITIVE_BACKUP_BYTES;

function normalizeBridgeProjectKey(rawId: string): string {
  const lower = rawId.trim().toLowerCase();
  if (lower === 'project-a' || lower === 'proj-a') return 'project-a';
  if (lower === 'project-b' || lower === 'proj-b') return 'project-b';
  if (lower === 'project-c' || lower === 'proj-c') return 'project-c';
  return rawId.trim();
}

/** Validate the entire v1 or additive v2 backup and return the parsed contract. */
export function parseStudyBackupBundle(source: string): ParsedAdditiveBackup {
  return parseAdditiveBackupContract(source);
}

/** Validate the entire backup before any browser storage is changed. */
export function parseStudyBackup(source: string): Record<string, string> {
  const parsed = parseAdditiveBackupContract(source);
  return {
    ...parsed.localRecords,
    ...parsed.v2Records,
  };
}

/** Compute clear record & progress counts for the Backup UI from a backup payload or record map. */
export function summarizeStudyBackup(
  sourceOrRecords: string | Record<string, string>
): BackupSummaryCounts {
  let formatVersion: 1 | 2 = 1;
  let records: Record<string, string>;

  if (typeof sourceOrRecords === 'string') {
    const parsed = parseAdditiveBackupContract(sourceOrRecords);
    formatVersion = parsed.formatVersion;
    records = { ...parsed.localRecords, ...parsed.v2Records };
  } else {
    records = sourceOrRecords;
    formatVersion = Object.keys(records).some(key => key.startsWith(V2_STORAGE_KEY_PREFIX)) ? 2 : 1;
  }

  let legacyCompletedDays = 0;
  let v2CompletedLessons = 0;
  let v2Modules = 0;
  let v2ProblemAttempts = 0;
  let legacyProjects = 0;
  let v2ProjectExtensions = 0;
  let applications = 0;
  let dsaLearnCompleted = 0;
  let dsaLearnNotes = 0;
  const projectIds = new Set<string>();

  for (const [key, raw] of Object.entries(records)) {
    const suffix = key.startsWith(prefix) ? key.slice(prefix.length) : '';
    if (/^day_P\d+-D\d+$/.test(suffix)) {
      const day = JSON.parse(raw) as { state?: unknown };
      if (day?.state === 'completed') legacyCompletedDays += 1;
    } else if (suffix === 'applications') {
      const apps = JSON.parse(raw);
      if (Array.isArray(apps)) applications = apps.length;
    } else if (key.startsWith(LEGACY_PROJECT_PREFIX)) {
      legacyProjects += 1;
      projectIds.add(normalizeBridgeProjectKey(key.slice(LEGACY_PROJECT_PREFIX.length)));
    } else if (key === V2_STORAGE_KEYS.lessons) {
      const lessons = JSON.parse(raw) as Record<string, { state?: unknown }>;
      v2CompletedLessons = Object.values(lessons).filter(item => item?.state === 'completed').length;
    } else if (key === V2_STORAGE_KEYS.modules) {
      const modules = JSON.parse(raw) as Record<string, unknown>;
      v2Modules = Object.keys(modules).length;
    } else if (key === V2_STORAGE_KEYS.problemAttempts) {
      const attempts = JSON.parse(raw);
      if (Array.isArray(attempts)) v2ProblemAttempts = attempts.length;
    } else if (key.startsWith(V2_STORAGE_KEYS.projectExtPrefix)) {
      v2ProjectExtensions += 1;
      projectIds.add(normalizeBridgeProjectKey(key.slice(V2_STORAGE_KEYS.projectExtPrefix.length)));
    } else if (key === V2_STORAGE_KEYS.dsaLearn) {
      const dsaState = JSON.parse(raw) as {
        lessonStatusBySlug?: Record<string, { state?: string }>;
        notesBySlug?: Record<string, { text?: string }>;
      };
      dsaLearnCompleted = Object.values(dsaState.lessonStatusBySlug ?? {}).filter(
        s => s?.state === 'completed'
      ).length;
      dsaLearnNotes = Object.values(dsaState.notesBySlug ?? {}).filter(
        n => typeof n?.text === 'string' && n.text.trim().length > 0
      ).length;
    }
  }

  return {
    formatVersion,
    totalRecords: Object.keys(records).length,
    legacyCompletedDays,
    v2CompletedLessons,
    v2Modules,
    v2ProblemAttempts,
    projects: projectIds.size,
    legacyProjects,
    v2ProjectExtensions,
    applications,
    ...(dsaLearnCompleted > 0 || dsaLearnNotes > 0
      ? { dsaLearnCompleted, dsaLearnNotes }
      : {}),
  };
}

export const getBackupSummaryCounts = summarizeStudyBackup;

/** Replace study records only (v1 + additive v2); roll back on quota/write failure. */
export function restoreStudyBackup(source: string, storage: Storage): number {
  const parsed = parseAdditiveBackupContract(source);
  const combinedPortable = {
    ...parsed.localRecords,
    ...parsed.v2Records,
  };
  const records = Object.fromEntries(
    Object.entries(combinedPortable).map(([key, value]) => [workspaceStorageKey(key), value])
  );
  recoverStudyRestore(storage);

  const previous = new Map<string, string>();
  const checkpointKey = workspaceStorageKey('gradient_backup_checkpoint');
  const checkpoint = storage.getItem(checkpointKey);
  if (checkpoint !== null) previous.set(checkpointKey, checkpoint);

  for (let i = 0; i < storage.length; i++) {
    const key = storage.key(i)!;
    const portable = portableStorageKey(key);
    if (!portable) continue;
    const suffix = portable.startsWith(prefix) ? portable.slice(prefix.length) : '';
    if (
      portable.startsWith(LEGACY_PROJECT_PREFIX) ||
      (parsed.formatVersion === 2 && allowedV2StorageKey(portable)) ||
      ['profile', 'reviews', 'applications', 'completion_journal'].includes(suffix) ||
      /^(tasks|day)_P\d+-D\d+$/.test(suffix) ||
      /^gate_P\d+$/.test(suffix)
    ) {
      previous.set(key, storage.getItem(key)!);
    }
  }

  const revisionKey = lessonDraftRevisionKey();
  const oldRevision = storage.getItem(revisionKey);
  if (oldRevision !== null) previous.set(revisionKey, oldRevision);
  records[revisionKey] = newLessonDraftRevision();

  const touched = new Set([...previous.keys(), ...Object.keys(records)]);
  beginStudyRestore(
    storage,
    Object.fromEntries([...touched].map(key => [key, previous.get(key) ?? null]))
  );
  try {
    previous.forEach((_, key) => storage.removeItem(key));
    Object.entries(records).forEach(([key, value]) => storage.setItem(key, value));
    finishStudyRestore(storage);
  } catch (error) {
    try {
      recoverStudyRestore(storage);
    } catch {
      /* The persisted journal allows a later read to retry. */
    }
    throw error;
  }
  clearLessonDrafts();
  return Object.keys(records).length - 1;
}

/** UI restore boundary: coordinate with every repository reader/writer across tabs. */
export function restoreStudyBackupSafely(source: string, storage: Storage): Promise<number> {
  const profileKey = workspaceStorageKey('foundation_career_os_local_user_profile');
  return withStudyLock(
    profileKey,
    () => {
      if (profileKey !== workspaceStorageKey('foundation_career_os_local_user_profile')) {
        throw new Error('Workspace changed before restoring.');
      }
      return restoreStudyBackup(source, storage);
    },
    true
  );
}

import { readStudyRestoreBefore } from './restore-recovery';
import { summarizeStudyBackup, getBackupSummaryCounts } from './study-backup';
import { workspaceStorageKey } from '@/lib/account/workspace';
import {
  LEGACY_LOCAL_PREFIX,
  LEGACY_PROJECT_PREFIX,
  allowedV1StorageKey,
  allowedV2StorageKey,
  containsForbiddenSecretKeyOrValue,
  parseAdditiveBackupContract,
} from '@/lib/curriculum/storage-contract';

export { summarizeStudyBackup, getBackupSummaryCounts };

export type RecoveryIdentity = { id: string | null; username: string };
export const RECOVERY_SESSION_KEY = 'gradient_verified_workspace';

const SECRET_REDACTION_PATTERNS: readonly RegExp[] = [
  /\beyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\b/g,
  /\bsk-(?:ant-|proj-)?[A-Za-z0-9_-]{20,}\b/g,
  /\bsb_(?:secret|publishable)_[A-Za-z0-9_-]{16,}\b/g,
  /\bAIza[0-9A-Za-z_-]{30,}\b/g,
  /\bgh[pousr]_[A-Za-z0-9]{20,}\b/g,
  /\bAKIA[0-9A-Z]{16}\b/g,
  /-----BEGIN (?:[A-Z ]+ )?PRIVATE KEY-----[\s\S]*?(?:-----END (?:[A-Z ]+ )?PRIVATE KEY-----|$)/g,
  /\bBearer\s+[A-Za-z0-9._-]{20,}\b/gi,
];

function isValidRecoveryIdentity(identity: unknown): identity is RecoveryIdentity {
  if (!identity || typeof identity !== 'object') return false;
  const candidate = identity as { id?: unknown; username?: unknown };
  return (
    typeof candidate.username === 'string' &&
    (candidate.id === null ||
      (typeof candidate.id === 'string' && /^[a-zA-Z0-9_-]{1,128}$/.test(candidate.id)))
  );
}

export function readRecoveryIdentity(storage: Storage): RecoveryIdentity | null {
  try {
    const value = JSON.parse(storage.getItem(RECOVERY_SESSION_KEY) || 'null');
    return isValidRecoveryIdentity(value) ? value : null;
  } catch {
    return null;
  }
}

function isExportableV1Key(key: string): boolean {
  const prefix = LEGACY_LOCAL_PREFIX;
  if (key.startsWith(LEGACY_PROJECT_PREFIX)) {
    return key.length > LEGACY_PROJECT_PREFIX.length;
  }
  if (!key.startsWith(prefix)) return false;
  const suffix = key.slice(prefix.length);
  return (
    ['profile', 'reviews', 'applications'].includes(suffix) ||
    /^(tasks|day)_P\d+-D\d+$/.test(suffix) ||
    /^gate_P\d+$/.test(suffix)
  );
}

function redactSecretStrings(text: string): string {
  let result = text;
  for (const pattern of SECRET_REDACTION_PATTERNS) {
    result = result.replace(pattern, '[REDACTED]');
  }
  return result;
}

function sanitizeValueForSafeExport(value: unknown, seen: WeakSet<object> = new WeakSet()): unknown {
  if (typeof value === 'string') return redactSecretStrings(value);
  if (value === null || typeof value !== 'object') return value;
  if (seen.has(value)) return undefined;
  seen.add(value);
  if (Array.isArray(value)) {
    return value.map(item => sanitizeValueForSafeExport(item, seen));
  }
  const clean: Record<string, unknown> = {};
  for (const [entryKey, entryValue] of Object.entries(value as Record<string, unknown>)) {
    if (containsForbiddenSecretKeyOrValue('safe', entryKey)) continue;
    clean[entryKey] = sanitizeValueForSafeExport(entryValue, seen);
  }
  return clean;
}

function collectRecoveryRecords(storage: Storage, identity: RecoveryIdentity): {
  local_records: Record<string, string>;
  v2_records: Record<string, string>;
  profile: Record<string, unknown>;
} {
  const scope = identity.id ? `gradient_workspace_${identity.id}_` : '';
  const prefix = LEGACY_LOCAL_PREFIX;
  const local_records: Record<string, string> = {};
  const v2_records: Record<string, string> = {};
  const before = readStudyRestoreBefore(storage, scope);

  for (let i = 0; i < storage.length; i++) {
    const full = storage.key(i)!;
    if (scope && !full.startsWith(scope)) continue;
    const key = scope ? full.slice(scope.length) : full;
    if (key.startsWith('gradient_workspace_')) continue;
    if (isExportableV1Key(key) && allowedV1StorageKey(key)) {
      local_records[key] = storage.getItem(full)!;
    } else if (allowedV2StorageKey(key)) {
      v2_records[key] = storage.getItem(full)!;
    }
  }

  // A failed restore may leave only a partial physical set. Export the durable
  // original image without attempting storage writes, even if quota is still blocked.
  if (before) {
    for (const [full, value] of Object.entries(before)) {
      const key = full.slice(scope.length);
      if (isExportableV1Key(key) && allowedV1StorageKey(key)) {
        if (value === null) delete local_records[key];
        else local_records[key] = value;
      } else if (allowedV2StorageKey(key)) {
        if (value === null) delete v2_records[key];
        else v2_records[key] = value;
      }
    }
  }

  // A pending completion contains the coherent intended state of those records.
  const completionKey = `${scope}${prefix}completion_journal`;
  const pending =
    before && Object.prototype.hasOwnProperty.call(before, completionKey)
      ? before[completionKey]
      : storage.getItem(completionKey);
  if (pending) {
    const journal = JSON.parse(pending);
    if (journal.version !== 1 || !/^P\d+-D\d+$/.test(journal.dayId) || !journal.records) {
      throw new Error('This workspace needs save recovery before it can be exported. Retry opening it first.');
    }
    const allowed = ['profile', 'reviews', `day_${journal.dayId}`].map(
      suffix => `${scope}${prefix}${suffix}`
    );
    if (
      Object.keys(journal.records).length !== 3 ||
      Object.keys(journal.records).some(key => !allowed.includes(key))
    ) {
      throw new Error('The saved recovery record could not be read.');
    }
    for (const full of allowed) {
      local_records[full.slice(scope.length)] = journal.records[full];
    }
  }

  const profile = JSON.parse(local_records[`${prefix}profile`] || 'null');
  if (!profile) {
    throw new Error('No saved study profile is available for this workspace.');
  }

  return { local_records, v2_records, profile };
}

/** Read only the identity already verified in this tab, without switching the active workspace. */
export function exportRecoveryBackup(storage: Storage, identity: RecoveryIdentity): string {
  const { local_records, v2_records, profile } = collectRecoveryRecords(storage, identity);
  const hasV2 = Object.keys(v2_records).length > 0;
  const bundle = hasV2
    ? {
        format_version: 2,
        storage_mode: 'local',
        exported_at: new Date().toISOString(),
        profile,
        local_records,
        v2_records,
      }
    : {
        format_version: 1,
        storage_mode: 'local',
        exported_at: new Date().toISOString(),
        profile,
        local_records,
      };
  const source = JSON.stringify(bundle, null, 2);
  parseAdditiveBackupContract(source);
  return source;
}

/**
 * Diagnostic read-only recovery export that strips forbidden secret keys and
 * redacts secret-shaped tokens before validating against the additive backup contract.
 */
export function exportRecoveryBackupSafely(
  storage: Storage,
  identity?: RecoveryIdentity | null
): string {
  const resolvedIdentity = identity ?? readRecoveryIdentity(storage);
  if (!isValidRecoveryIdentity(resolvedIdentity)) {
    throw new Error('No verified workspace identity is available for safe diagnostic export.');
  }

  const { local_records, v2_records, profile } = collectRecoveryRecords(storage, resolvedIdentity);

  const scrubRecordMap = (input: Record<string, string>): Record<string, string> => {
    const cleaned: Record<string, string> = {};
    for (const [key, raw] of Object.entries(input)) {
      try {
        const parsed = JSON.parse(raw);
        cleaned[key] = JSON.stringify(sanitizeValueForSafeExport(parsed));
      } catch {
        // Leave non-JSON entries for strict contract validation to reject if corrupted.
        cleaned[key] = redactSecretStrings(raw);
      }
    }
    return cleaned;
  };

  const safeLocalRecords = scrubRecordMap(local_records);
  const safeV2Records = scrubRecordMap(v2_records);
  const safeProfile = sanitizeValueForSafeExport(profile);
  const hasV2 = Object.keys(safeV2Records).length > 0;

  const bundle = hasV2
    ? {
        format_version: 2,
        storage_mode: 'local',
        exported_at: new Date().toISOString(),
        profile: safeProfile,
        local_records: safeLocalRecords,
        v2_records: safeV2Records,
      }
    : {
        format_version: 1,
        storage_mode: 'local',
        exported_at: new Date().toISOString(),
        profile: safeProfile,
        local_records: safeLocalRecords,
      };

  const source = JSON.stringify(bundle, null, 2);
  if (containsForbiddenSecretKeyOrValue(JSON.parse(source))) {
    throw new Error('Diagnostic export refused because secret material remained after scrubbing.');
  }
  parseAdditiveBackupContract(source);
  return source;
}

export function offerBackup(completed: number, checkpoint: number | null): boolean {
  return completed > 0 && (checkpoint === null || completed - checkpoint >= 5);
}

export function backupCheckpoint(storage: Storage): number | null {
  try {
    const raw = storage.getItem(workspaceStorageKey('gradient_backup_checkpoint'));
    if (raw === null) return null;
    const n = Number(raw);
    return Number.isInteger(n) && n >= 0 ? n : null;
  } catch {
    return null;
  }
}

export function acknowledgeBackup(completed: number) {
  try {
    localStorage.setItem(workspaceStorageKey('gradient_backup_checkpoint'), String(completed));
  } catch {
    /* Download success does not depend on remembering this preference. */
  }
  window.dispatchEvent(new Event('gradient-backup'));
}

/** Browser download initiation is observable; saving a file to disk is not. */
export function downloadBackup(source: string) {
  const blob = new Blob([source], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `gradient_study_${new Date().toISOString().replace(/[:.]/g, '-')}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

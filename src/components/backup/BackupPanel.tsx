'use client';

import { useEffect, useRef, useState } from 'react';
import { ProgressRepository } from '@/lib/db/progress-repository';
import {
  MAX_BACKUP_BYTES,
  parseStudyBackupBundle,
  restoreStudyBackupSafely,
  summarizeStudyBackup,
} from '@/lib/db/study-backup';
import type { BackupSummaryCounts } from '@/lib/db/types';
import { acknowledgeBackup, downloadBackup } from '@/lib/db/backup-tools';
import styles from './Backup.module.scss';

function completedIn(
  records: Record<string, string>,
  v2Records?: Record<string, string>
): BackupSummaryCounts {
  return summarizeStudyBackup({
    ...records,
    ...(v2Records ?? {}),
  });
}

function checkpointCount(summary: BackupSummaryCounts): number {
  return (
    summary.legacyCompletedDays +
    summary.v2Modules +
    summary.v2CompletedLessons +
    summary.v2ProblemAttempts
  );
}

export function BackupPanel() {
  const [candidate, setCandidate] = useState<{
    source: string;
    name: string;
    summary: BackupSummaryCounts;
  } | null>(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (!candidate) return;
    const previous = document.activeElement;
    dialog.current?.showModal();
    return () => {
      dialog.current?.close();
      if (previous instanceof HTMLElement) previous.focus();
    };
  }, [candidate]);

  const exportNow = async () => {
    setBusy(true);
    setError('');
    try {
      const source = await ProgressRepository.exportUserData();
      const parsed = parseStudyBackupBundle(source);
      const summary = completedIn(parsed.localRecords, parsed.v2Records);
      downloadBackup(source);
      acknowledgeBackup(checkpointCount(summary));
      setMessage(
        `Backup download started (${summary.totalRecords} records, v${summary.formatVersion}). Keep the JSON file somewhere you can find it.`
      );
    } catch {
      setError('Your backup could not be prepared. Keep this browser open and try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className={styles.panel} aria-labelledby="backup-title">
      <h2 id="backup-title">Keep a copy of your progress</h2>
      <p>
        Your study records live in this browser, on this website address. Signing in elsewhere does
        not move them. A JSON backup includes lessons, module progress, problem attempts, notes,
        recall schedules, projects, and applications.
      </p>
      <button type="button" className="buttonSecondary" disabled={busy} onClick={exportNow}>
        {busy ? 'Preparing your backup…' : 'Download study backup'}
      </button>
      <label htmlFor="study-backup" className={styles.fileLabel}>
        Restore a study backup
      </label>
      <input
        id="study-backup"
        type="file"
        accept=".json,application/json"
        disabled={busy}
        aria-describedby="backup-help"
        onChange={async (event) => {
          const file = event.target.files?.[0];
          event.target.value = '';
          if (!file) return;
          setError('');
          setMessage('');
          setBusy(true);
          try {
            if (file.size > MAX_BACKUP_BYTES) {
              throw new Error('Choose a JSON backup smaller than 5 MB.');
            }
            const source = await file.text();
            const parsed = parseStudyBackupBundle(source);
            const summary = completedIn(parsed.localRecords, parsed.v2Records);
            setCandidate({ source, name: file.name, summary });
          } catch (caught) {
            setError(
              caught instanceof Error
                ? `This backup could not be opened. ${caught.message}`
                : 'This backup could not be read. Choose a JSON file exported by Gradient.'
            );
          } finally {
            setBusy(false);
          }
        }}
      />
      <p id="backup-help" className={styles.help}>
        Choose a Gradient v1 or v2 JSON export up to 5 MB. You’ll review it before anything changes.
        Keep the file private; it contains your notes.
      </p>
      {!candidate && message && <p role="status">{message}</p>}
      {!candidate && error && (
        <p role="alert" className={styles.error}>
          {error}
        </p>
      )}
      {candidate && (
        <dialog
          ref={dialog}
          className={styles.dialog}
          aria-labelledby="restore-title"
          onCancel={(event) => {
            event.preventDefault();
            setCandidate(null);
          }}
        >
          <h2 id="restore-title">Review this backup</h2>
          <p className={styles.filename}>
            {candidate.name} · Format v{candidate.summary.formatVersion}
          </p>
          <p>
            <strong>
              {candidate.summary.legacyCompletedDays} completed{' '}
              {candidate.summary.legacyCompletedDays === 1 ? 'lesson' : 'lessons'}
            </strong>
            {candidate.summary.v2Modules > 0 ||
            candidate.summary.v2CompletedLessons > 0 ||
            candidate.summary.v2ProblemAttempts > 0 ? (
              <>
                {' '}
                · <strong>{candidate.summary.v2Modules}</strong> tracked{' '}
                {candidate.summary.v2Modules === 1 ? 'module' : 'modules'} ·{' '}
                <strong>{candidate.summary.v2ProblemAttempts}</strong> problem{' '}
                {candidate.summary.v2ProblemAttempts === 1 ? 'attempt' : 'attempts'}
                {candidate.summary.v2CompletedLessons > 0
                  ? ` · ${candidate.summary.v2CompletedLessons} v2 lessons`
                  : ''}
              </>
            ) : null}{' '}
            across {candidate.summary.totalRecords}{' '}
            {candidate.summary.totalRecords === 1 ? 'record' : 'records'}
            {candidate.summary.projects > 0 ? ` (${candidate.summary.projects} projects)` : ''}
            {candidate.summary.applications > 0
              ? ` and ${candidate.summary.applications} applications`
              : ''}
            .
          </p>
          <p>
            {candidate.summary.formatVersion === 1
              ? 'Restoring this v1 backup replaces your legacy study records in this browser and preserves your existing V2 path preferences, module progress, problem attempts, and career prep. Other accounts and your theme stay as they are.'
              : 'Restoring this v2 backup replaces both your legacy and V2 study records in your current workspace on this browser. Other accounts and your theme stay as they are.'}
          </p>
          <p>You can download your current work first if you want to keep both copies.</p>
          <div className={styles.actions}>
            <button
              type="button"
              className="buttonPrimary"
              disabled={busy}
              onClick={async () => {
                setBusy(true);
                setError('');
                try {
                  await restoreStudyBackupSafely(candidate.source, localStorage);
                  window.location.reload();
                } catch {
                  setError(
                    'Restore could not finish. Your previous records were kept where browser storage allowed it. Keep both files and retry when storage is available.'
                  );
                  setBusy(false);
                }
              }}
            >
              Restore these records
            </button>
            <button type="button" className="buttonSecondary" disabled={busy} onClick={exportNow}>
              Export current work first
            </button>
            <button
              type="button"
              className="buttonTertiary"
              disabled={busy}
              onClick={() => setCandidate(null)}
            >
              Cancel
            </button>
          </div>
          {message && <p role="status">{message}</p>}
          {error && (
            <p role="alert" className={styles.error}>
              {error}
            </p>
          )}
        </dialog>
      )}
    </section>
  );
}

'use client';

import Link from 'next/link';
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { workspaceStorageKey } from '@/lib/account/workspace';
import { lessonDraftRevision } from '@/lib/db/lesson-drafts';
import { saveV2DsaLearnState, V2_REVISION_INTERVAL_DAYS } from '@/lib/db/progress-repository';
import type { DsaLearnStateV2 } from '@/lib/db/types';
import styles from './DsaLearnNotesPanel.module.scss';

export interface DsaLearnNotesPanelProps {
  lessonSlug: string;
  lessonTitle: string;
  dsaLearnState: DsaLearnStateV2;
  onSaved?: (nextState: DsaLearnStateV2) => void;
}

export function DsaLearnNotesPanel({
  lessonSlug,
  lessonTitle,
  dsaLearnState,
  onSaved,
}: DsaLearnNotesPanelProps) {
  const existingNote = dsaLearnState.notesBySlug[lessonSlug];
  const initialText = existingNote?.text ?? '';
  const initialReviewQueued = existingNote?.reviewQueued ?? false;

  const [value, setValue] = useState(initialText);
  const [reviewQueued, setReviewQueued] = useState(initialReviewQueued);
  const [status, setStatus] = useState<'saved' | 'editing' | 'saving' | 'error'>('saved');
  const [recovered, setRecovered] = useState(false);

  const latestText = useRef(initialText);
  const savedText = useRef(initialText);
  const latestReview = useRef(initialReviewQueued);
  const savedReview = useRef(initialReviewQueued);
  const mounted = useRef(true);
  const [revision] = useState(() => lessonDraftRevision());
  const draftKey = useRef(
    workspaceStorageKey(`gradient_dsa_learn_draft_${lessonSlug}_${revision}`)
  ).current;
  const pending = useRef(Promise.resolve());
  const pendingCount = useRef(0);

  const save = useCallback(
    (textToSave = latestText.current, queueFlag = latestReview.current) => {
      pendingCount.current += 1;
      const req = pending.current
        .then(async () => {
          if (
            revision === null ||
            workspaceStorageKey(`gradient_dsa_learn_draft_${lessonSlug}_${revision}`) !== draftKey ||
            revision !== lessonDraftRevision()
          ) {
            if (mounted.current) setStatus('error');
            return;
          }

          if (textToSave === savedText.current && queueFlag === savedReview.current) {
            if (latestText.current === textToSave) {
              try {
                sessionStorage.removeItem(draftKey);
              } catch {
                // ignore sessionStorage availability
              }
              if (mounted.current) setStatus('saved');
            }
            return;
          }

          if (mounted.current) setStatus('saving');
          try {
            const nowIso = new Date().toISOString();
            const currentNote = dsaLearnState.notesBySlug[lessonSlug];
            const nextNotesBySlug = { ...dsaLearnState.notesBySlug };

            if (!textToSave.trim() && !queueFlag) {
              delete nextNotesBySlug[lessonSlug];
            } else {
              nextNotesBySlug[lessonSlug] = {
                text: textToSave,
                reviewQueued: queueFlag,
                reviewIntervalStep: currentNote?.reviewIntervalStep ?? 0,
                lastReviewedAt: currentNote?.lastReviewedAt,
                nextReviewAt: queueFlag
                  ? currentNote?.nextReviewAt ??
                    new Date(Date.now() + V2_REVISION_INTERVAL_DAYS[0] * 24 * 60 * 60 * 1000).toISOString()
                  : undefined,
                updatedAt: nowIso,
              };
            }

            const updated = await saveV2DsaLearnState({
              notesBySlug: nextNotesBySlug,
            });

            if (
              workspaceStorageKey(`gradient_dsa_learn_draft_${lessonSlug}_${revision}`) !== draftKey ||
              revision !== lessonDraftRevision()
            ) {
              if (mounted.current) setStatus('error');
              return;
            }

            savedText.current = textToSave;
            savedReview.current = queueFlag;
            onSaved?.(updated);

            if (latestText.current === textToSave) {
              try {
                sessionStorage.removeItem(draftKey);
              } catch {
                // ignore
              }
              if (mounted.current) {
                setStatus('saved');
                setRecovered(false);
              }
            } else {
              try {
                sessionStorage.setItem(draftKey, latestText.current);
              } catch {
                // ignore
              }
            }
          } catch {
            if (mounted.current) setStatus('error');
          }
        })
        .finally(() => {
          pendingCount.current -= 1;
        });
      pending.current = req;
      return req;
    },
    [dsaLearnState.notesBySlug, draftKey, lessonSlug, onSaved, revision]
  );

  useEffect(() => {
    mounted.current = true;
    try {
      const draft = sessionStorage.getItem(draftKey);
      if (draft !== null && draft !== initialText) {
        latestText.current = draft;
        setValue(draft);
        setStatus('editing');
        setRecovered(true);
      }
    } catch {
      // ignore
    }
    return () => {
      mounted.current = false;
      if (
        pendingCount.current > 0 ||
        latestText.current !== savedText.current ||
        latestReview.current !== savedReview.current
      ) {
        void save(latestText.current, latestReview.current);
      }
    };
    // Keyed component manages draft lifecycle per mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lessonSlug, draftKey]);

  useLayoutEffect(() => {
    if (
      !pendingCount.current &&
      latestText.current === savedText.current &&
      latestReview.current === savedReview.current
    ) {
      return;
    }
    try {
      sessionStorage.setItem(draftKey, latestText.current);
    } catch {
      // ignore
    }
    const timer = window.setTimeout(() => {
      void save();
    }, 850);
    return () => window.clearTimeout(timer);
  }, [value, reviewQueued, save, draftKey]);

  useEffect(() => {
    const guard = (event: BeforeUnloadEvent) => {
      if (
        pendingCount.current > 0 ||
        latestText.current !== savedText.current ||
        latestReview.current !== savedReview.current
      ) {
        event.preventDefault();
        event.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', guard);
    return () => window.removeEventListener('beforeunload', guard);
  }, []);

  const hasUnsaved = value !== savedText.current || reviewQueued !== savedReview.current;

  return (
    <section className={styles.panel} aria-labelledby={`dsa-notes-title-${lessonSlug}`}>
      <div className={styles.header}>
        <h3 id={`dsa-notes-title-${lessonSlug}`}>Notebook · {lessonTitle}</h3>
        <span className={styles.sub}>Synced locally and included in V2 backups</span>
      </div>

      <label htmlFor={`dsa-notes-input-${lessonSlug}`} className={styles.sub}>
        Record key invariants, pitfalls you hit, and recall cues for future review.
      </label>

      <textarea
        id={`dsa-notes-input-${lessonSlug}`}
        className={styles.textarea}
        value={value}
        placeholder="What is the exact invariant here? Which edge case tripped you up?"
        aria-describedby={`dsa-notes-status-${lessonSlug}`}
        onChange={e => {
          const text = e.target.value;
          latestText.current = text;
          setValue(text);
          setStatus(
            text === savedText.current && latestReview.current === savedReview.current
              ? 'saved'
              : 'editing'
          );
          try {
            if (text === savedText.current) sessionStorage.removeItem(draftKey);
            else sessionStorage.setItem(draftKey, text);
          } catch {
            // ignore
          }
        }}
        onBlur={() => void save()}
      />

      <label className={styles.reviewToggle}>
        <input
          type="checkbox"
          checked={reviewQueued}
          onChange={e => {
            const checked = e.target.checked;
            latestReview.current = checked;
            setReviewQueued(checked);
            setStatus('editing');
            void save(latestText.current, checked);
          }}
        />
        Schedule this lesson note in my Active Recall Review queue (/app/review)
      </label>

      <div className={styles.footer}>
        <div className={styles.actions}>
          <button
            type="button"
            className="buttonSecondary"
            disabled={status === 'saving' || !hasUnsaved}
            onClick={() => void save()}
          >
            {status === 'saving' ? 'Saving…' : status === 'error' ? 'Retry Save' : 'Save Notes'}
          </button>
          <span
            id={`dsa-notes-status-${lessonSlug}`}
            role={status === 'error' ? 'alert' : 'status'}
            className={`${styles.status} ${
              status === 'error'
                ? styles.statusError
                : status === 'saved' && value.trim()
                  ? styles.statusSaved
                  : ''
            }`}
          >
            {status === 'error'
              ? 'Save failed (storage limit or workspace change). Your unsaved note is preserved right here — retry or copy it.'
              : status === 'saving'
                ? 'Saving note on this device…'
                : recovered
                  ? 'Recovered unsaved draft from this browser tab.'
                  : status === 'editing'
                    ? 'Unsaved edits waiting to save…'
                    : value.trim()
                      ? 'Saved in local workspace.'
                      : 'Notes save automatically as you type.'}
          </span>
        </div>

        <p className={styles.backupNote}>
          Includes <Link href="/app/review">Active Recall Review</Link> sync &amp;{' '}
          <Link href="/app/settings">JSON Backup</Link>.
        </p>
      </div>
    </section>
  );
}

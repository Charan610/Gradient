'use client';

import { useState } from 'react';
import { ExternalLink } from 'lucide-react';
import { getEnrichedResourceById } from '@/lib/curriculum/resource-reader';
import type { EnrichedProblem } from '@/lib/curriculum/catalog-build';
import { formatDifficultyLabel, formatMinutesLabel, formatModulePriority } from '@/lib/curriculum/display';
import { recordProblemAttempt } from '@/lib/db/progress-repository';
import type {
  ProblemAttemptConfidenceV2,
  ProblemAttemptStatusV2,
  UnifiedProblemState,
  UnifiedProblemStatus,
} from '@/lib/db/types';
import styles from './Courses.module.scss';

export const SOLVED_STATES = new Set<UnifiedProblemState>([
  'solved_with_help',
  'solved_independent',
  'reattempted_independent',
  'mastered',
]);

function formatProblemState(state?: UnifiedProblemState): string {
  switch (state) {
    case 'mastered':
      return 'Mastered';
    case 'reattempted_independent':
      return 'Reattempted independently';
    case 'solved_independent':
      return 'Solved independently';
    case 'solved_with_help':
      return 'Solved with help';
    case 'needs_revision':
      return 'Needs revision';
    case 'attempted':
      return 'Attempted';
    default:
      return 'Not started';
  }
}

export function ProblemAttemptRow({
  problem,
  status,
  onLogged,
}: {
  problem: EnrichedProblem;
  status?: UnifiedProblemStatus;
  onLogged: () => Promise<void>;
}) {
  const [open, setOpen] = useState(false);
  const [attemptStatus, setAttemptStatus] = useState<ProblemAttemptStatusV2>(
    status?.latestAttempt?.status ?? 'solved_independent'
  );
  const [confidence, setConfidence] = useState<ProblemAttemptConfidenceV2>(
    status?.latestConfidence ?? 'ok'
  );
  const [explanationNote, setExplanationNote] = useState(
    status?.latestAttempt?.explanationNote ?? ''
  );
  const [complexityNote, setComplexityNote] = useState(
    status?.latestAttempt?.complexityNote ?? ''
  );
  const [edgeCasesTested, setEdgeCasesTested] = useState(
    status?.latestAttempt?.edgeCasesTested ?? false
  );
  const [durationMinutes, setDurationMinutes] = useState<number>(
    status?.latestAttempt?.durationMinutes ?? problem.estimatedMinutes
  );
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);

  const currentState = status?.state ?? 'not_started';
  const isSolved = SOLVED_STATES.has(currentState);
  const fallbackResources = problem.fallbackResourceIds
    .map(id => getEnrichedResourceById(id))
    .filter((r): r is NonNullable<typeof r> => Boolean(r));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    setSaveError(null);
    try {
      const safeDuration = Number.isFinite(durationMinutes)
        ? Math.max(0, Math.min(1440, Math.round(durationMinutes)))
        : problem.estimatedMinutes;
      await recordProblemAttempt('local_user', {
        problemId: problem.providerKey,
        status: attemptStatus,
        confidence,
        explanationNote: explanationNote.trim(),
        complexityNote: complexityNote.trim(),
        edgeCasesTested,
        durationMinutes: safeDuration,
      });
      await onLogged();
      setFeedback('Attempt saved.');
      setOpen(false);
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'Could not save attempt.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <article className={styles.problemCard}>
      <div className={styles.problemRow}>
        <div className={styles.problemInfo}>
          <div className={styles.pillRow}>
            <span className={styles.pill}>#{problem.sheetOrder}</span>
            <span
              className={`${styles.pill} ${
                problem.difficulty === 'hard'
                  ? styles.pillWarning
                  : problem.difficulty === 'easy'
                    ? styles.pillSage
                    : ''
              }`}
            >
              {formatDifficultyLabel(problem.difficulty)}
            </span>
            <span
              className={`${styles.pill} ${
                problem.priority === 'recommended' ? styles.pillAccent : styles.pillWarning
              }`}
            >
              {formatModulePriority(problem.priority)}
            </span>
            <span className={`${styles.pill} ${isSolved ? styles.pillSage : ''}`}>
              {formatProblemState(currentState)}
            </span>
          </div>
          <h4>{problem.displayTitle}</h4>
          <p className={styles.moduleMeta}>
            {formatMinutesLabel(problem.estimatedMinutes)}
            {status?.attemptCount ? ` · ${status.attemptCount} attempt(s)` : ''}
            {status?.nextRevisitAt
              ? ` · Next revisit ${status.nextRevisitAt.slice(0, 10)}`
              : ''}
          </p>
        </div>

        <div className={styles.problemActions}>
          <a
            href={problem.urls.leetcode}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.extLink}
          >
            <span>LeetCode</span>
            <ExternalLink size={13} aria-hidden="true" />
          </a>
          {problem.urls.algomasterExplanation && (
            <a
              href={problem.urls.algomasterExplanation}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.extLink}
            >
              <span>AlgoMaster Guide</span>
              <ExternalLink size={13} aria-hidden="true" />
            </a>
          )}
          {fallbackResources.slice(0, 2).map(res => (
            <a
              key={res.id}
              href={res.url}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.extLink}
            >
              <span>{res.provider}</span>
              <ExternalLink size={13} aria-hidden="true" />
            </a>
          ))}
          <button
            type="button"
            className="buttonSecondary"
            aria-expanded={open}
            onClick={() => {
              setOpen(prev => !prev);
              setFeedback(null);
              setSaveError(null);
            }}
          >
            {open ? 'Close logger' : status?.attemptCount ? 'Log reattempt' : 'Log attempt'}
          </button>
        </div>
      </div>

      {feedback && !open && (
        <p className={styles.statusMessage} role="status">
          {feedback}
        </p>
      )}

      {open && (
        <form className={styles.attemptDrawer} onSubmit={handleSubmit}>
          <div className={styles.attemptGrid}>
            <label className={styles.fieldLabel}>
              Outcome
              <select
                value={attemptStatus}
                onChange={e => setAttemptStatus(e.target.value as ProblemAttemptStatusV2)}
              >
                <option value="attempted">Attempted (stuck / in progress)</option>
                <option value="solved_with_help">Solved with help / hint</option>
                <option value="solved_independent">Solved independently</option>
                <option value="reattempted_independent">Reattempted independently</option>
              </select>
            </label>

            <label className={styles.fieldLabel}>
              Confidence
              <select
                value={confidence}
                onChange={e => setConfidence(e.target.value as ProblemAttemptConfidenceV2)}
              >
                <option value="needs_work">Needs work (1 day revisit)</option>
                <option value="ok">OK (3+ days revisit)</option>
                <option value="confident">Confident (7+ days revisit)</option>
              </select>
            </label>

            <label className={styles.fieldLabel}>
              Minutes spent
              <input
                type="number"
                min={0}
                max={1440}
                value={durationMinutes}
                onChange={e => setDurationMinutes(Number(e.target.value))}
              />
            </label>
          </div>

          <div className={styles.attemptGrid}>
            <label className={styles.fieldLabel}>
              Core idea / invariant (for recall)
              <input
                type="text"
                placeholder="e.g., Maintain complement map in single pass"
                value={explanationNote}
                onChange={e => setExplanationNote(e.target.value)}
              />
            </label>
            <label className={styles.fieldLabel}>
              Time & space complexity
              <input
                type="text"
                placeholder="e.g., O(n) time, O(n) space"
                value={complexityNote}
                onChange={e => setComplexityNote(e.target.value)}
              />
            </label>
          </div>

          <label className={styles.checkboxLabel}>
            <input
              type="checkbox"
              checked={edgeCasesTested}
              onChange={e => setEdgeCasesTested(e.target.checked)}
            />
            <span>Tested boundary and empty/duplicate edge cases manually</span>
          </label>

          {saveError && (
            <p className={styles.errorMessage} role="alert">
              {saveError}
            </p>
          )}

          <div className={styles.problemActions}>
            <button type="submit" className="buttonPrimary" disabled={saving}>
              {saving ? 'Saving…' : 'Save attempt'}
            </button>
            <button
              type="button"
              className="buttonTertiary"
              onClick={() => setOpen(false)}
              disabled={saving}
            >
              Cancel
            </button>
          </div>
        </form>
      )}
    </article>
  );
}

'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowUpRight,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  RotateCcw,
} from 'lucide-react';
import { getEnrichedResourceById } from '@/lib/curriculum/resource-reader';
import { type EnrichedProblem } from '@/lib/curriculum/catalog-build';
import {
  formatDifficultyLabel,
  formatMinutesLabel,
} from '@/lib/curriculum/display';
import {
  deriveProblemStates,
  getV2ProblemAttempts,
  recordProblemAttempt,
} from '@/lib/db/progress-repository';
import type {
  ProblemAttemptConfidenceV2,
  ProblemAttemptsListV2,
  ProblemAttemptStatusV2,
  UnifiedProblemState,
  UnifiedProblemStatus,
} from '@/lib/db/types';
import styles from './ProblemPracticeList.module.scss';

const STATE_LABELS: Record<UnifiedProblemState, string> = {
  not_started: 'Not started',
  attempted: 'Attempted',
  solved_with_help: 'Solved with help',
  solved_independent: 'Solved independently',
  reattempted_independent: 'Reattempted',
  needs_revision: 'Needs revision',
  mastered: 'Mastered',
};

const SOLVED_STATES = new Set<UnifiedProblemState>([
  'solved_independent',
  'reattempted_independent',
  'mastered',
]);

type DifficultyFilter = 'all' | 'easy' | 'medium' | 'hard';
type StatusFilter = 'all' | 'not_started' | 'in_progress' | 'solved' | 'needs_revision';
type TierFilter = 'all' | 'recommended' | 'stretch';

interface ProblemPracticeListProps {
  problems: readonly EnrichedProblem[];
  title?: string;
  subtitle?: string;
  onAttemptRecorded?: () => void;
}

function formatShortDate(iso: string | null): string {
  if (!iso) return '';
  try {
    return new Date(iso).toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
    });
  } catch {
    return iso.slice(0, 10);
  }
}

export function ProblemPracticeList({
  problems,
  title = 'Practice problems',
  subtitle = 'Opening an external problem never marks it complete. Log your own attempt, complexity, and edge cases after solving.',
  onAttemptRecorded,
}: ProblemPracticeListProps) {
  const [attempts, setAttempts] = useState<ProblemAttemptsListV2>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [difficultyFilter, setDifficultyFilter] = useState<DifficultyFilter>('all');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [tierFilter, setTierFilter] = useState<TierFilter>('all');
  const [expandedKey, setExpandedKey] = useState<string | null>(null);

  const loadAttempts = useCallback(async () => {
    try {
      const list = await getV2ProblemAttempts();
      setAttempts(list);
      setLoadError(null);
    } catch {
      setLoadError('Problem history could not be loaded from browser storage.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAttempts();
    const refresh = () => {
      void loadAttempts();
    };
    window.addEventListener('foundation-progress', refresh);
    window.addEventListener('storage', refresh);
    return () => {
      window.removeEventListener('foundation-progress', refresh);
      window.removeEventListener('storage', refresh);
    };
  }, [loadAttempts]);

  const statusMap = useMemo(() => deriveProblemStates(attempts), [attempts]);

  const getStatus = useCallback(
    (providerKey: string): UnifiedProblemStatus => {
      return (
        statusMap[providerKey] ?? {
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
        }
      );
    },
    [statusMap]
  );

  const counts = useMemo(() => {
    let solved = 0;
    let due = 0;
    for (const p of problems) {
      const st = getStatus(p.providerKey);
      if (SOLVED_STATES.has(st.state)) solved += 1;
      if (st.state === 'needs_revision' || st.isRevisionDue) due += 1;
    }
    return { total: problems.length, solved, due };
  }, [problems, getStatus]);

  const hasStretch = useMemo(() => problems.some((p) => p.isStretch), [problems]);

  const filtered = useMemo(() => {
    return problems.filter((p) => {
      if (difficultyFilter !== 'all' && p.difficulty !== difficultyFilter) return false;
      if (tierFilter === 'recommended' && p.isStretch) return false;
      if (tierFilter === 'stretch' && !p.isStretch) return false;

      const st = getStatus(p.providerKey).state;
      if (statusFilter === 'not_started' && st !== 'not_started') return false;
      if (
        statusFilter === 'in_progress' &&
        st !== 'attempted' &&
        st !== 'solved_with_help'
      ) {
        return false;
      }
      if (statusFilter === 'needs_revision' && st !== 'needs_revision') return false;
      if (statusFilter === 'solved' && !SOLVED_STATES.has(st)) return false;
      return true;
    });
  }, [problems, difficultyFilter, statusFilter, tierFilter, getStatus]);

  return (
    <section className={styles.wrapper} aria-label={title}>
      <div className={styles.header}>
        <div className={styles.titleGroup}>
          <h3>{title}</h3>
          <p>{subtitle}</p>
        </div>
        <div className={styles.summaryStrip}>
          <span className={styles.summaryPill}>
            <CheckCircle2 size={13} aria-hidden="true" />
            {loading ? '—' : `${counts.solved}/${counts.total}`} independent
          </span>
          {counts.due > 0 && (
            <span className={styles.summaryPill}>
              <RotateCcw size={13} aria-hidden="true" />
              {counts.due} due for revision
            </span>
          )}
        </div>
      </div>

      <div className={styles.filtersRow}>
        <div className={styles.filterGroup} role="group" aria-label="Filter by difficulty">
          {(['all', 'easy', 'medium', 'hard'] as DifficultyFilter[]).map((diff) => (
            <button
              key={diff}
              type="button"
              className={styles.filterButton}
              aria-pressed={difficultyFilter === diff}
              onClick={() => setDifficultyFilter(diff)}
            >
              {diff === 'all' ? 'All levels' : diff[0].toUpperCase() + diff.slice(1)}
            </button>
          ))}
        </div>

        <div className={styles.filterGroup} role="group" aria-label="Filter by completion status">
          {(
            [
              ['all', 'All'],
              ['not_started', 'Not started'],
              ['in_progress', 'In progress'],
              ['needs_revision', 'Needs revision'],
              ['solved', 'Solved'],
            ] as [StatusFilter, string][]
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              className={styles.filterButton}
              aria-pressed={statusFilter === id}
              onClick={() => setStatusFilter(id)}
            >
              {label}
            </button>
          ))}
        </div>

        {hasStretch && (
          <div className={styles.filterGroup} role="group" aria-label="Filter by priority tier">
            {(
              [
                ['all', 'Core + Stretch'],
                ['recommended', 'Core only'],
                ['stretch', 'Stretch'],
              ] as [TierFilter, string][]
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                className={styles.filterButton}
                aria-pressed={tierFilter === id}
                onClick={() => setTierFilter(id)}
              >
                {label}
              </button>
            ))}
          </div>
        )}
      </div>

      {loadError && (
        <p className={styles.error} role="alert">
          {loadError}
        </p>
      )}

      {filtered.length === 0 ? (
        <div className={styles.empty}>
          No problems match these filters. Clear a filter to view all {problems.length} problems.
        </div>
      ) : (
        <div className={styles.list}>
          {filtered.map((problem) => {
            const status = getStatus(problem.providerKey);
            const isExpanded = expandedKey === problem.providerKey;
            return (
              <ProblemRow
                key={problem.providerKey}
                problem={problem}
                status={status}
                expanded={isExpanded}
                onToggleExpand={() =>
                  setExpandedKey((prev) =>
                    prev === problem.providerKey ? null : problem.providerKey
                  )
                }
                onSaved={async () => {
                  await loadAttempts();
                  onAttemptRecorded?.();
                }}
              />
            );
          })}
        </div>
      )}
    </section>
  );
}

interface ProblemRowProps {
  problem: EnrichedProblem;
  status: UnifiedProblemStatus;
  expanded: boolean;
  onToggleExpand: () => void;
  onSaved: () => Promise<void>;
}

function ProblemRow({
  problem,
  status,
  expanded,
  onToggleExpand,
  onSaved,
}: ProblemRowProps) {
  const latest = status.latestAttempt;
  const [attemptStatus, setAttemptStatus] = useState<ProblemAttemptStatusV2>(
    latest?.status ?? 'solved_independent'
  );
  const [confidence, setConfidence] = useState<ProblemAttemptConfidenceV2>(
    latest?.confidence ?? 'ok'
  );
  const [durationMinutes, setDurationMinutes] = useState<string>(
    latest?.durationMinutes ? String(latest.durationMinutes) : String(problem.estimatedMinutes)
  );
  const [explanationNote, setExplanationNote] = useState<string>(
    latest?.explanationNote ?? ''
  );
  const [complexityNote, setComplexityNote] = useState<string>(
    latest?.complexityNote ?? ''
  );
  const [edgeCasesTested, setEdgeCasesTested] = useState<boolean>(
    latest?.edgeCasesTested ?? false
  );
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);

  useEffect(() => {
    if (latest) {
      setAttemptStatus(latest.status);
      setConfidence(latest.confidence);
      setExplanationNote(latest.explanationNote);
      setComplexityNote(latest.complexityNote);
      setEdgeCasesTested(latest.edgeCasesTested);
      setDurationMinutes(
        latest.durationMinutes > 0
          ? String(latest.durationMinutes)
          : String(problem.estimatedMinutes)
      );
    }
  }, [latest, problem.estimatedMinutes]);

  const fallbackResources = useMemo(
    () =>
      problem.fallbackResourceIds
        .map((id) => getEnrichedResourceById(id))
        .filter((res): res is NonNullable<typeof res> => Boolean(res)),
    [problem.fallbackResourceIds]
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaveError(null);
    setSaveMessage(null);
    try {
      const parsedDuration = Number(durationMinutes);
      const safeDuration =
        Number.isFinite(parsedDuration) && parsedDuration >= 0
          ? Math.min(1440, Math.round(parsedDuration))
          : 0;
      const recorded = await recordProblemAttempt({
        problemId: problem.providerKey,
        status: attemptStatus,
        confidence,
        explanationNote: explanationNote.trim(),
        complexityNote: complexityNote.trim(),
        edgeCasesTested,
        durationMinutes: safeDuration,
      });
      await onSaved();
      setSaveMessage(
        recorded.nextRevisitAt
          ? `Attempt saved. Next spaced revisit: ${formatShortDate(recorded.nextRevisitAt)}.`
          : 'Attempt saved.'
      );
    } catch {
      setSaveError('Could not save attempt. Check browser storage and try again.');
    } finally {
      setSaving(false);
    }
  };

  const formIdPrefix = problem.providerKey.replace(/[^a-z0-9]/gi, '-');

  return (
    <article className={styles.row} data-expanded={expanded ? 'true' : 'false'}>
      <div className={styles.rowHeader}>
        <div className={styles.rowMain}>
          <div className={styles.rowTitleLine}>
            <strong>{problem.displayTitle}</strong>
            <span className={styles.badge} data-difficulty={problem.difficulty}>
              {formatDifficultyLabel(problem.difficulty)}
            </span>
            <span className={styles.badge}>{problem.domain.toUpperCase()}</span>
            {problem.isStretch && <span className={styles.badge}>Stretch</span>}
            <span className={styles.statusPill} data-state={status.state}>
              {STATE_LABELS[status.state]}
            </span>
          </div>
          <div className={styles.metaRow}>
            <span>
              <Clock size={12} aria-hidden="true" /> {formatMinutesLabel(problem.estimatedMinutes)}
            </span>
            {status.attemptCount > 0 && (
              <span>
                {status.attemptCount} {status.attemptCount === 1 ? 'attempt' : 'attempts'}
              </span>
            )}
            {status.nextRevisitAt && (
              <span>
                {status.isRevisionDue ? 'Revisit due: ' : 'Next revisit: '}
                {formatShortDate(status.nextRevisitAt)}
              </span>
            )}
          </div>
        </div>

        <div className={styles.rowActions}>
          <a
            href={problem.urls.leetcode}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.externalLink}
          >
            <span>LeetCode</span>
            <ArrowUpRight size={14} aria-hidden="true" />
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
          {problem.urls.algomasterExplanation && (
            <a
              href={problem.urls.algomasterExplanation}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.externalLink}
            >
              <span>Explanation</span>
              <ArrowUpRight size={14} aria-hidden="true" />
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          )}
          <button
            type="button"
            className="buttonSecondary"
            aria-expanded={expanded}
            onClick={onToggleExpand}
          >
            <span>{status.attemptCount > 0 ? 'Update attempt' : 'Log attempt'}</span>
            {expanded ? (
              <ChevronUp size={15} aria-hidden="true" />
            ) : (
              <ChevronDown size={15} aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {expanded && (
        <div className={styles.drawer}>
          <p className={styles.accessNote}>{problem.accessStatus === 'mixed_or_unconfirmed' ? 'Some material may require payment or an account.' : problem.accessNote}</p>

          {(problem.accessStatus === 'mixed_or_unconfirmed' ||
            problem.domain === 'sql' ||
            fallbackResources.length > 0) &&
            fallbackResources.length > 0 && (
              <div className={styles.fallbacks}>
                <span>Free alternatives</span>
                {fallbackResources.map((fb) => (
                  <a
                    key={fb.id}
                    href={fb.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.externalLink}
                  >
                    <span>{fb.title}</span>
                    <ArrowUpRight size={13} aria-hidden="true" />
                  </a>
                ))}
              </div>
            )}

          <form onSubmit={handleSubmit}>
            <div className={styles.formGrid}>
              <div className={styles.field}>
                <label htmlFor={`${formIdPrefix}-status`}>Outcome</label>
                <select
                  id={`${formIdPrefix}-status`}
                  value={attemptStatus}
                  onChange={(e) => setAttemptStatus(e.target.value as ProblemAttemptStatusV2)}
                >
                  <option value="attempted">Attempted (not solved yet)</option>
                  <option value="solved_with_help">Solved with hints / explanation</option>
                  <option value="solved_independent">Solved independently</option>
                  <option value="reattempted_independent">
                    Reattempted independently (spaced recall)
                  </option>
                </select>
              </div>

              <div className={styles.field}>
                <label htmlFor={`${formIdPrefix}-confidence`}>Confidence</label>
                <select
                  id={`${formIdPrefix}-confidence`}
                  value={confidence}
                  onChange={(e) => setConfidence(e.target.value as ProblemAttemptConfidenceV2)}
                >
                  <option value="needs_work">Needs work (revisit in 1 day)</option>
                  <option value="ok">OK (spaced [1, 3, 7, 14, 30]d)</option>
                  <option value="confident">Confident</option>
                </select>
              </div>

              <div className={styles.field}>
                <label htmlFor={`${formIdPrefix}-duration`}>Minutes spent</label>
                <input
                  id={`${formIdPrefix}-duration`}
                  type="number"
                  min={0}
                  max={1440}
                  value={durationMinutes}
                  onChange={(e) => setDurationMinutes(e.target.value)}
                />
              </div>

              <div className={styles.field}>
                <label htmlFor={`${formIdPrefix}-complexity`}>
                  Time &amp; space complexity
                </label>
                <input
                  id={`${formIdPrefix}-complexity`}
                  type="text"
                  placeholder="e.g. O(n) time, O(n) space"
                  value={complexityNote}
                  onChange={(e) => setComplexityNote(e.target.value)}
                />
              </div>
            </div>

            <div className={styles.field} style={{ marginTop: '12px' }}>
              <label htmlFor={`${formIdPrefix}-explanation`}>
                Key insight / invariant in your own words
              </label>
              <textarea
                id={`${formIdPrefix}-explanation`}
                placeholder="What pattern, invariant, or bug did you observe?"
                value={explanationNote}
                onChange={(e) => setExplanationNote(e.target.value)}
              />
            </div>

            <label className={styles.checkboxLabel} style={{ marginTop: '8px' }}>
              <input
                type="checkbox"
                checked={edgeCasesTested}
                onChange={(e) => setEdgeCasesTested(e.target.checked)}
              />
              <span>Tested empty, single-element, duplicate, and boundary cases</span>
            </label>

            <div className={styles.drawerFooter} style={{ marginTop: '10px' }}>
              <button type="submit" className="buttonPrimary" disabled={saving}>
                {saving ? 'Saving…' : 'Save attempt'}
              </button>
              {saveMessage && (
                <span className={styles.feedback} role="status">
                  {saveMessage}
                </span>
              )}
              {saveError && (
                <span className={styles.error} role="alert">
                  {saveError}
                </span>
              )}
            </div>
          </form>
        </div>
      )}
    </article>
  );
}

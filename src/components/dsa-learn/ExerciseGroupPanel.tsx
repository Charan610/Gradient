'use client';

import { useCallback, useMemo, useState } from 'react';
import {
  ArrowUpRight,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  CircleDot,
} from 'lucide-react';
import {
  formatDifficultyLabel,
  formatProblemStateLabel,
} from '@/lib/curriculum/display';
import { recordProblemAttempt, saveV2DsaLearnState } from '@/lib/db/progress-repository';
import type {
  DsaLearnLanguage,
  DsaLearnStateV2,
  ProblemAttemptConfidenceV2,
  ProblemAttemptStatusV2,
  UnifiedProblemState,
  UnifiedProblemStatus,
} from '@/lib/db/types';
import type { DsaLearnExercise, DsaLearnExerciseGroup } from '@/lib/dsa-learn/manifest-schema';
import styles from './ExerciseGroupPanel.module.scss';

export interface ExerciseGroupPanelProps {
  lessonSlug: string;
  groups: readonly DsaLearnExerciseGroup[];
  preferredLanguage: DsaLearnLanguage;
  problemStates: Readonly<Record<string, UnifiedProblemStatus>>;
  dsaLearnState: DsaLearnStateV2;
  onProgressUpdated?: () => void | Promise<void>;
}

type SourceFilter = 'all' | 'algomaster-300' | 'gradient-original' | 'unsolved';

const SOLVED_PROBLEM_STATES = new Set<UnifiedProblemState>([
  'solved_independent',
  'reattempted_independent',
  'mastered',
]);

export function ExerciseGroupPanel({
  groups,
  preferredLanguage,
  problemStates,
  dsaLearnState,
  onProgressUpdated,
}: ExerciseGroupPanelProps) {
  const [sourceFilter, setSourceFilter] = useState<SourceFilter>('all');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [attemptStatus, setAttemptStatus] = useState<ProblemAttemptStatusV2>('solved_independent');
  const [confidence, setConfidence] = useState<ProblemAttemptConfidenceV2>('confident');
  const [explanationNote, setExplanationNote] = useState('');
  const [complexityNote, setComplexityNote] = useState('');
  const [edgeCasesTested, setEdgeCasesTested] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<Record<string, string>>({});
  const [errorMsg, setErrorMsg] = useState<Record<string, string>>({});

  const allExercises = useMemo(
    () => groups.flatMap(group => group.exercises),
    [groups]
  );

  const summary = useMemo(() => {
    let curatedTotal = 0;
    let curatedSolved = 0;
    let originalTotal = 0;
    let originalDone = 0;

    for (const ex of allExercises) {
      if (ex.source === 'algomaster-300' && ex.providerKey) {
        curatedTotal += 1;
        const st = problemStates[ex.providerKey]?.state;
        if (st && SOLVED_PROBLEM_STATES.has(st)) curatedSolved += 1;
      } else {
        originalTotal += 1;
        if (dsaLearnState.completedExerciseIds[ex.id]?.status === 'completed') {
          originalDone += 1;
        }
      }
    }

    return {
      total: allExercises.length,
      curatedTotal,
      curatedSolved,
      originalTotal,
      originalDone,
      totalDone: curatedSolved + originalDone,
    };
  }, [allExercises, problemStates, dsaLearnState.completedExerciseIds]);

  const isSolvedExercise = useCallback(
    (ex: DsaLearnExercise): boolean => {
      if (ex.source === 'algomaster-300' && ex.providerKey) {
        const st = problemStates[ex.providerKey]?.state;
        return Boolean(st && SOLVED_PROBLEM_STATES.has(st));
      }
      return dsaLearnState.completedExerciseIds[ex.id]?.status === 'completed';
    },
    [problemStates, dsaLearnState.completedExerciseIds]
  );

  const openDrawer = useCallback(
    (ex: DsaLearnExercise) => {
      if (expandedId === ex.id) {
        setExpandedId(null);
        return;
      }
      setExpandedId(ex.id);
      const existingProblem = ex.providerKey ? problemStates[ex.providerKey] : undefined;
      const existingOriginal = dsaLearnState.completedExerciseIds[ex.id];
      setExplanationNote(existingProblem?.latestAttempt?.explanationNote ?? existingOriginal?.notes ?? '');
      setComplexityNote(existingProblem?.latestAttempt?.complexityNote ?? ex.expectedComplexity ?? '');
      setEdgeCasesTested(existingProblem?.latestAttempt?.edgeCasesTested ?? true);
      setAttemptStatus('solved_independent');
      setConfidence('confident');
    },
    [expandedId, problemStates, dsaLearnState.completedExerciseIds]
  );

  const handleLogCuratedAttempt = useCallback(
    async (ex: DsaLearnExercise) => {
      if (!ex.providerKey) return;
      setBusyId(ex.id);
      setErrorMsg(prev => ({ ...prev, [ex.id]: '' }));
      try {
        await recordProblemAttempt({
          problemId: ex.providerKey,
          status: attemptStatus,
          confidence,
          explanationNote: explanationNote.trim() || undefined,
          complexityNote: complexityNote.trim() || undefined,
          edgeCasesTested,
        });
        setFeedback(prev => ({
          ...prev,
          [ex.id]: 'Saved attempt (synced with DSA Practice, Review, and / 300 progress).',
        }));
        await onProgressUpdated?.();
      } catch (err) {
        setErrorMsg(prev => ({
          ...prev,
          [ex.id]: err instanceof Error ? err.message : 'Could not save problem attempt.',
        }));
      } finally {
        setBusyId(null);
      }
    },
    [attemptStatus, confidence, explanationNote, complexityNote, edgeCasesTested, onProgressUpdated]
  );

  const handleToggleOriginalStatus = useCallback(
    async (ex: DsaLearnExercise, nextStatus: 'attempted' | 'completed') => {
      setBusyId(ex.id);
      setErrorMsg(prev => ({ ...prev, [ex.id]: '' }));
      try {
        await saveV2DsaLearnState({
          completedExerciseIds: {
            ...dsaLearnState.completedExerciseIds,
            [ex.id]: {
              status: nextStatus,
              notes: explanationNote.trim() || undefined,
              updatedAt: new Date().toISOString(),
            },
          },
        });
        setFeedback(prev => ({
          ...prev,
          [ex.id]: nextStatus === 'completed' ? 'Marked exercise complete.' : 'Saved exercise attempt.',
        }));
        await onProgressUpdated?.();
      } catch (err) {
        setErrorMsg(prev => ({
          ...prev,
          [ex.id]: err instanceof Error ? err.message : 'Could not save exercise progress.',
        }));
      } finally {
        setBusyId(null);
      }
    },
    [dsaLearnState.completedExerciseIds, explanationNote, onProgressUpdated]
  );

  if (groups.length === 0) return null;

  return (
    <div className={styles.panel}>
      <div className={styles.summaryBar}>
        <div className={styles.summaryStats}>
          <span>
            <strong>{summary.totalDone}</strong> / {summary.total} chapter exercises completed
          </span>
          {summary.curatedTotal > 0 && (
            <span>
              <strong>{summary.curatedSolved}</strong> / {summary.curatedTotal} from Curated 300 set
            </span>
          )}
          {summary.originalTotal > 0 && (
            <span>
              <strong>{summary.originalDone}</strong> / {summary.originalTotal} chapter drills
            </span>
          )}
        </div>

        <div className={styles.filterRow} role="group" aria-label="Filter chapter exercises">
          {(
            [
              ['all', `All (${summary.total})`],
              ...(summary.curatedTotal > 0 ? [['algomaster-300', `Curated 300 (${summary.curatedTotal})`]] : []),
              ...(summary.originalTotal > 0 ? [['gradient-original', `Chapter Drills (${summary.originalTotal})`]] : []),
              ['unsolved', 'Unsolved'],
            ] as Array<[SourceFilter, string]>
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              className={styles.filterChip}
              aria-pressed={sourceFilter === key}
              onClick={() => setSourceFilter(key)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {groups.map(group => {
        const visibleExercises = group.exercises.filter(ex => {
          if (sourceFilter === 'algomaster-300') return ex.source === 'algomaster-300';
          if (sourceFilter === 'gradient-original') return ex.source === 'gradient-original';
          if (sourceFilter === 'unsolved') return !isSolvedExercise(ex);
          return true;
        });

        if (visibleExercises.length === 0) return null;

        return (
          <section key={group.id} className={styles.groupCard} aria-labelledby={`ex-group-${group.id}`}>
            <div className={styles.groupHeader}>
              <div>
                <h3 id={`ex-group-${group.id}`}>{group.title}</h3>
                <p>{group.description}</p>
              </div>
              <span className={styles.groupCount}>
                {visibleExercises.length} exercise{visibleExercises.length === 1 ? '' : 's'}
              </span>
            </div>

            <div className={styles.exerciseList}>
              {visibleExercises.map(ex => {
                const isExpanded = expandedId === ex.id;
                const curatedState = ex.providerKey ? problemStates[ex.providerKey] : undefined;
                const originalState = dsaLearnState.completedExerciseIds[ex.id];
                const solved = isSolvedExercise(ex);

                const statusText =
                  ex.source === 'algomaster-300'
                    ? formatProblemStateLabel(curatedState?.state ?? 'not_started')
                    : originalState?.status === 'completed'
                      ? 'Completed'
                      : originalState?.status === 'attempted'
                        ? 'Attempted'
                        : 'Not started';

                const starterSnippet =
                  ex.starterCode?.[preferredLanguage] ??
                  ex.starterCode?.java ??
                  ex.starterCode?.cpp ??
                  null;

                const diffBadgeClass =
                  ex.difficulty === 'easy'
                    ? styles.badgeEasy
                    : ex.difficulty === 'medium'
                      ? styles.badgeMedium
                      : styles.badgeHard;

                return (
                  <article key={ex.id} className={styles.exerciseRow}>
                    <div className={styles.rowTop}>
                      <div className={styles.rowTitleBlock}>
                        <div className={styles.rowTitleLine}>
                          <strong>{ex.title}</strong>
                          <span className={`${styles.badge} ${diffBadgeClass}`}>
                            {formatDifficultyLabel(ex.difficulty)}
                          </span>
                          <span
                            className={`${styles.badge} ${
                              ex.source === 'algomaster-300' ? styles.badgeCurated : ''
                            }`}
                          >
                            {ex.source === 'algomaster-300' ? 'Curated 300' : 'Chapter Drill'}
                          </span>
                          {ex.isStretch && <span className={styles.badge}>Stretch</span>}
                          <span className={`${styles.badge} ${solved ? styles.statusDone : ''}`}>
                            {solved ? (
                              <CheckCircle2 size={12} aria-hidden="true" style={{ marginRight: 4 }} />
                            ) : (
                              <CircleDot size={12} aria-hidden="true" style={{ marginRight: 4 }} />
                            )}
                            {statusText}
                          </span>
                        </div>
                        <p className={styles.rowSummary}>{ex.summary}</p>
                      </div>

                      <div className={styles.rowActions}>
                        {ex.url && (
                          <a
                            href={ex.url}
                            target="_blank"
                            rel="noreferrer noopener"
                            className={styles.actionBtn}
                          >
                            Open Problem
                            <ArrowUpRight size={14} aria-hidden="true" />
                          </a>
                        )}
                        <button
                          type="button"
                          className={`${styles.actionBtn} ${isExpanded ? '' : styles.actionBtnPrimary}`}
                          aria-expanded={isExpanded}
                          onClick={() => openDrawer(ex)}
                        >
                          {isExpanded ? 'Hide Details' : 'Guide & Log Attempt'}
                          {isExpanded ? (
                            <ChevronUp size={14} aria-hidden="true" />
                          ) : (
                            <ChevronDown size={14} aria-hidden="true" />
                          )}
                        </button>
                      </div>
                    </div>

                    {isExpanded && (
                      <div className={styles.drawer}>
                        <div className={styles.guidanceGrid}>
                          {ex.hint && (
                            <div className={styles.guidanceBox}>
                              <strong>Hint</strong>
                              {ex.hint}
                            </div>
                          )}
                          {ex.expectedComplexity && (
                            <div className={styles.guidanceBox}>
                              <strong>Target Complexity</strong>
                              {ex.expectedComplexity}
                            </div>
                          )}
                          {ex.workedApproach && (
                            <div className={styles.guidanceBox}>
                              <strong>Worked Approach</strong>
                              {ex.workedApproach}
                            </div>
                          )}
                        </div>

                        {starterSnippet && (
                          <div className={styles.starterBlock}>
                            <div className={styles.starterHead}>
                              <span>
                                Reference Starter Signature (copy to your IDE/judge; not a live compiler)
                              </span>
                            </div>
                            <pre>
                              <code>{starterSnippet}</code>
                            </pre>
                          </div>
                        )}

                        {ex.source === 'algomaster-300' && ex.providerKey ? (
                          <form
                            className={styles.attemptForm}
                            onSubmit={event => {
                              event.preventDefault();
                              void handleLogCuratedAttempt(ex);
                            }}
                          >
                            <label>
                              Outcome (shared with DSA Practice & Review)
                              <select
                                value={attemptStatus}
                                onChange={e => setAttemptStatus(e.target.value as ProblemAttemptStatusV2)}
                              >
                                <option value="attempted">Attempted (still working)</option>
                                <option value="solved_with_help">Solved with hints/editorial</option>
                                <option value="solved_independent">Solved independently</option>
                                <option value="reattempted_independent">Reattempted independently</option>
                              </select>
                            </label>

                            <label>
                              Confidence
                              <select
                                value={confidence}
                                onChange={e => setConfidence(e.target.value as ProblemAttemptConfidenceV2)}
                              >
                                <option value="needs_work">Needs work</option>
                                <option value="ok">Okay</option>
                                <option value="confident">Confident</option>
                              </select>
                            </label>

                            <label>
                              Complexity note
                              <input
                                type="text"
                                value={complexityNote}
                                onChange={e => setComplexityNote(e.target.value)}
                                placeholder="e.g., O(n) time, O(k) space"
                              />
                            </label>

                            <label className={`${styles.checkLabel} ${styles.fullSpan}`}>
                              <input
                                type="checkbox"
                                checked={edgeCasesTested}
                                onChange={e => setEdgeCasesTested(e.target.checked)}
                              />
                              Verified empty input, single-element, boundary, and overflow cases
                            </label>

                            <label className={styles.fullSpan}>
                              Approach / Mistake Reflection
                              <textarea
                                rows={2}
                                value={explanationNote}
                                onChange={e => setExplanationNote(e.target.value)}
                                placeholder="Summarize invariant, edge cases, or bug fixed…"
                              />
                            </label>

                            <div className={styles.rowActions}>
                              <button
                                type="submit"
                                disabled={busyId === ex.id}
                                className={`${styles.actionBtn} ${styles.actionBtnPrimary}`}
                              >
                                {busyId === ex.id ? 'Saving…' : 'Save Shared Attempt'}
                              </button>
                            </div>
                          </form>
                        ) : (
                          <div className={styles.attemptForm}>
                            <label className={styles.fullSpan}>
                              Personal Solution Note / Trace Check
                              <textarea
                                rows={2}
                                value={explanationNote}
                                onChange={e => setExplanationNote(e.target.value)}
                                placeholder="Write your dry-run result, complexity check, or tricky case…"
                              />
                            </label>
                            <div className={styles.rowActions}>
                              <button
                                type="button"
                                disabled={busyId === ex.id}
                                className={styles.actionBtn}
                                onClick={() => void handleToggleOriginalStatus(ex, 'attempted')}
                              >
                                Save Attempted
                              </button>
                              <button
                                type="button"
                                disabled={busyId === ex.id}
                                className={`${styles.actionBtn} ${styles.actionBtnPrimary}`}
                                onClick={() => void handleToggleOriginalStatus(ex, 'completed')}
                              >
                                Mark Drill Complete
                              </button>
                            </div>
                          </div>
                        )}

                        {feedback[ex.id] && (
                          <p className={styles.feedback} role="status">
                            {feedback[ex.id]}
                          </p>
                        )}
                        {errorMsg[ex.id] && (
                          <p className={styles.errorMsg} role="alert">
                            {errorMsg[ex.id]}
                          </p>
                        )}
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}

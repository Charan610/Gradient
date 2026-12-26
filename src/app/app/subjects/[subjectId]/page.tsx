'use client';
import { CppCourse } from '@/components/courses/CppCourse';

import { use, useMemo, useState } from 'react';
import Link from 'next/link';
import { partitionResourcesByLanguage } from '@/lib/curriculum/module-language';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronDown,
  ChevronRight,
  ExternalLink,
  Play,
  Search,
} from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { StudyGuide } from '@/components/learn/StudyGuide';
import { CourseInterest } from '@/components/courses/CourseInterest';
import { useDsaLearnPreviewFlag } from '@/components/dsa-learn/useDsaLearnPreviewFlag';
import {
  useLibraryFilters,
  useStudyLibrary,
  useV2Workspace,
} from '@/components/courses/useStudyLibrary';
import {
  getAllModulesEnriched,
  getAllPatternsEnriched,
  getEnrichedResourceById,
  getPatternDetail,
  getResourcesForModule,
  getSqlProblemsEnriched,
  type EnrichedModule,
  type EnrichedProblem,
} from '@/lib/curriculum/catalog-reader';
import {
  formatDifficultyLabel,
  formatMinutesLabel,
  formatModuleDuration,
  formatModulePath,
  formatModulePriority,
  formatModuleStatus,
  formatWeekRange,
  resolveDailyBudget,
} from '@/lib/curriculum/display';
import { COURSE_GUIDES } from '@/lib/db/course-guides';
import { SUBJECTS } from '@/lib/db/curriculum-data';
import { courseLessons, guidedCourseFor, GUIDED_COURSES, lessonPosition } from '@/lib/db/guided-courses';
import { filterLessons, getLessonState, type LessonFilter } from '@/lib/db/learning-library';
import { recordProblemAttempt } from '@/lib/db/progress-repository';
import type {
  ModuleProgressMapV2,
  ProblemAttemptConfidenceV2,
  ProblemAttemptStatusV2,
  UnifiedProblemState,
  UnifiedProblemStatus,
} from '@/lib/db/types';
import styles from '@/components/courses/Courses.module.scss';

const LESSON_FILTERS = ['all', 'remaining', 'completed'] as const;
const PROBLEM_FILTERS = ['all', 'recommended', 'stretch', 'needs_revision', 'unsolved'] as const;
type ProblemFilter = (typeof PROBLEM_FILTERS)[number];

const SQL_SECTION_META: ReadonlyArray<{ id: string; label: string }> = [
  { id: 'select', label: 'Select' },
  { id: 'basic-joins', label: 'Basic Joins' },
  { id: 'aggregates', label: 'Basic Aggregate Functions' },
  { id: 'sorting-grouping', label: 'Sorting & Grouping' },
  { id: 'advanced-select-joins', label: 'Advanced Select & Joins' },
  { id: 'subqueries', label: 'Subqueries' },
  { id: 'advanced-string-functions', label: 'Advanced String Functions' },
];

const SOLVED_STATES = new Set<UnifiedProblemState>([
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

function ProblemAttemptRow({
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

function ModuleCollectionSection({
  language,
  dailyMinutes,
  title,
  subtitle,
  modules,
  modulesProgress,
}: {
  title: string;
  subtitle: string;
  language: 'cpp' | 'java';
  dailyMinutes: number;
  modules: readonly EnrichedModule[];
  modulesProgress: ModuleProgressMapV2;
}) {
  if (modules.length === 0) return null;
  return (
    <section className={styles.domainSection}>
      <div className={styles.domainHeader}>
        <div>
          <h2>{title}</h2>
          <p className={styles.moduleMeta}>{subtitle}</p>
        </div>
        <span>{modules.length} modules</span>
      </div>
      <div className={styles.moduleGrid}>
        {modules.map(mod => {
          const prog = modulesProgress[mod.id];
          const stepsDone = prog?.completedSteps.length ?? 0;
          const totalSteps = mod.flowSteps.length;
          const pct =
            prog?.status === 'mastered'
              ? 100
              : Math.round((stepsDone / Math.max(1, totalSteps)) * 100);
          const resources = partitionResourcesByLanguage(
            getResourcesForModule(mod.id)?.freeFallbacks ?? [], language, mod.id
          ).recommended;
          return (
            <article key={mod.id} className={styles.moduleCard}>
              <div className={styles.moduleTop}>
                <div className={styles.pillRow}>
                  <span className={`${styles.pill} ${styles.pillAccent}`}>
                    {formatModulePriority(mod.priority)}
                  </span>
                  <span className={styles.pill}>
                    {formatWeekRange(mod.weekRange)}
                  </span>
                  <span className={styles.pill}>
                    {formatModuleDuration(mod.estimatedMinutes, dailyMinutes)}
                  </span>
                </div>
                <span className={styles.pill}>{formatModuleStatus(prog?.status)}</span>
              </div>
              <h3 className={styles.moduleTitle}>{mod.title}</h3>
              <p className={styles.moduleMeta}>{mod.learningGoals[0]}</p>
              {resources.length > 0 && (
                <p className={styles.moduleMeta}>
                  Free resources: {resources.slice(0, 2).map(r => r.title).join(' · ')}
                </p>
              )}
              <div className={styles.progressRow}>
                <div className={styles.progressLabel}>
                  <span>
                    {stepsDone}/{totalSteps} steps
                  </span>
                  <span>{pct}%</span>
                </div>
                <progress max={100} value={pct} aria-label={`${mod.title} progress`} />
              </div>
              <div className={styles.moduleFooter}>
                <span className={styles.moduleMeta}>{formatModulePath(mod.path)}</span>
                <Link href={`/app/learn/module/${mod.id}`} className="buttonSecondary">
                  Open module
                  <ArrowRight size={14} aria-hidden="true" />
                </Link>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

function matchesProblemFilter(
  problem: EnrichedProblem,
  filter: ProblemFilter,
  status: UnifiedProblemStatus | undefined,
  query: string
): boolean {
  const q = query.trim().toLowerCase();
  if (q) {
    const hay = `${problem.displayTitle} ${problem.providerKey} ${problem.slug} ${problem.section ?? ''}`.toLowerCase();
    if (!hay.includes(q)) return false;
  }
  const st = status?.state ?? 'not_started';
  if (filter === 'recommended') return problem.priority === 'recommended';
  if (filter === 'stretch') return problem.priority === 'stretch';
  if (filter === 'needs_revision') return st === 'needs_revision';
  if (filter === 'unsolved') return !SOLVED_STATES.has(st);
  return true;
}

export default function SubjectDetailPage({
  params,
}: {
  params: Promise<{ subjectId: string }>;
}) {
  const { subjectId } = use(params);
  const slug = subjectId.toLowerCase();
  const { enabled: dsaLearnPreview } = useDsaLearnPreviewFlag();

  const [dsaTab, setDsaTab] = useState<'patterns' | 'legacy'>('patterns');
  const [expandedPatterns, setExpandedPatterns] = useState<Record<string, boolean>>({
    'pattern-two-pointers': true,
  });
  const [problemFilter, setProblemFilter] = useState<ProblemFilter>('all');
  const [problemQuery, setProblemQuery] = useState('');

  const { loading: legacyLoading, error: legacyError, completedIds, activeSequence } = useStudyLibrary();
  const { query, setQuery, filter, setFilter } = useLibraryFilters(LESSON_FILTERS);
  const {
    modulesProgress,
    problemStates,
    preferences,
    loading: v2Loading,
    refresh,
  } = useV2Workspace();

  const language = preferences?.language ?? 'cpp';
  const dailyBudget = resolveDailyBudget(preferences?.dailyMinutes);
  const allModules = useMemo(() => getAllModulesEnriched().filter(mod =>
    language !== 'cpp' || (mod.path !== 'java_only' && mod.path !== 'java_spring')
  ), [language]);
  const allPatterns = useMemo(() => getAllPatternsEnriched(), []);
  const sqlProblems = useMemo(() => getSqlProblemsEnriched(), []);

  if (v2Loading) return <AppShell><p role="status">Loading courses…</p></AppShell>;
  if (!preferences) return <AppShell><p role="alert">Could not load your language preference. Please reload.</p></AppShell>;

  const subject = SUBJECTS.find(
    item => item.id.toLowerCase() === slug || item.slug === slug
  );
  const course = COURSE_GUIDES.find(item => item.id === subject?.id);

  // 1. DSA PATTERN EXPLORER (/app/subjects/dsa)
  if (slug === 'dsa') {
    const dsaCourse = COURSE_GUIDES.find(item => item.id === 'DSA');
    const courseDays = courseLessons('DSA');
    const courseCompletedIds = courseDays
      .filter(day => completedIds.includes(day.id))
      .map(day => day.id);
    const lessons = filterLessons(courseDays, query, filter, activeSequence, courseCompletedIds);
    const active =
      !legacyLoading && !legacyError
        ? courseDays.find(
            day => day.sequence_index === activeSequence && guidedCourseFor(day)?.id === 'DSA'
          )
        : undefined;

    const totalDsa = allPatterns.reduce((acc, p) => acc + p.problemIds.length, 0);
    const solvedDsa = allPatterns.reduce((acc, p) => {
      const detail = getPatternDetail(p.id);
      if (!detail) return acc;
      return (
        acc +
        detail.problems.filter(prob => {
          const st = problemStates[prob.providerKey]?.state;
          return st && SOLVED_STATES.has(st);
        }).length
      );
    }, 0);
    const dueDsa = allPatterns.reduce((acc, p) => {
      const detail = getPatternDetail(p.id);
      if (!detail) return acc;
      return (
        acc +
        detail.problems.filter(
          prob => problemStates[prob.providerKey]?.state === 'needs_revision'
        ).length
      );
    }, 0);

    const hasActiveProblemQuery = problemQuery.trim().length > 0;

    return (
      <AppShell>
        <div className={styles.page}>
          <Link href="/app/subjects" className={styles.back}>
            <ArrowLeft size={14} aria-hidden="true" />
            Courses
          </Link>

          <header className={styles.heading}>
            <div>
              <h1>Data structures and algorithms</h1>
              <p>{solvedDsa} of {totalDsa} problems solved. Pick a pattern, try a problem and save your attempt.</p>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
              {dsaLearnPreview && (
                <>
                  <Link href="/app/subjects/dsa/learn" className="buttonPrimary">
                    Learn · DSA Course
                    <ArrowRight size={15} aria-hidden="true" />
                  </Link>
                  <Link href="/app/subjects/dsa/learn?view=roadmap" className="buttonSecondary">
                    DSA Roadmap
                  </Link>
                </>
              )}
              <Link href="/app/review" className="buttonSecondary">
                Review due items ({dueDsa})
                <ArrowRight size={15} aria-hidden="true" />
              </Link>
            </div>
          </header>

          {language === 'cpp' && <div className={styles.tabsBar} role="tablist" aria-label="DSA views">
            <button
              type="button"
              role="tab"
              aria-selected={dsaTab === 'patterns'}
              className={styles.tabButton}
              onClick={() => setDsaTab('patterns')}
            >
              Practice by pattern
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={dsaTab === 'legacy'}
              className={styles.tabButton}
              onClick={() => setDsaTab('legacy')}
            >
              Guided lessons ({courseCompletedIds.length}/{courseDays.length})
            </button>
          </div>}

          {language === 'java' || dsaTab === 'patterns' ? (
            <>
              <div className={styles.toolbar}>
                <div className={styles.filters} aria-label="Filter DSA problems">
                  {(
                    [
                      ['all', 'All'],
                      ['recommended', 'Recommended'],
                      ['stretch', 'Stretch'],
                      ['needs_revision', 'Review due'],
                      ['unsolved', 'Unsolved'],
                    ] as const
                  ).map(([id, label]) => (
                    <button
                      key={id}
                      type="button"
                      aria-pressed={problemFilter === id}
                      onClick={() => setProblemFilter(id)}
                    >
                      {label}
                    </button>
                  ))}
                </div>
                <label className={styles.search}>
                  <Search size={16} aria-hidden="true" />
                  <input
                    aria-label="Search DSA patterns or problems"
                    placeholder="Search by problem or pattern…"
                    value={problemQuery}
                    onChange={e => setProblemQuery(e.target.value)}
                  />
                </label>
              </div>

              <div className={styles.patternList}>
                {allPatterns.map(pattern => {
                  const detail = getPatternDetail(pattern.id);
                  if (!detail) return null;
                  const patternMatchesTitle =
                    hasActiveProblemQuery &&
                    `${pattern.title} ${pattern.readyWhen} ${pattern.id}`
                      .toLowerCase()
                      .includes(problemQuery.trim().toLowerCase());

                  const visibleProblems = detail.problems.filter(prob =>
                    matchesProblemFilter(
                      prob,
                      problemFilter,
                      problemStates[prob.providerKey],
                      patternMatchesTitle ? '' : problemQuery
                    )
                  );

                  if (
                    (hasActiveProblemQuery || problemFilter !== 'all') &&
                    visibleProblems.length === 0 &&
                    !patternMatchesTitle
                  ) {
                    return null;
                  }

                  const solvedInPattern = detail.problems.filter(prob => {
                    const st = problemStates[prob.providerKey]?.state;
                    return st && SOLVED_STATES.has(st);
                  }).length;

                  const isExpanded =
                    hasActiveProblemQuery || problemFilter !== 'all'
                      ? true
                      : !!expandedPatterns[pattern.id];

                  return (
                    <section key={pattern.id} className={styles.patternCard}>
                      <button
                        type="button"
                        className={styles.patternHeaderBtn}
                        aria-expanded={isExpanded}
                        onClick={() =>
                          setExpandedPatterns(prev => ({
                            ...prev,
                            [pattern.id]: !isExpanded,
                          }))
                        }
                      >
                        <div className={styles.patternHeaderLeft}>
                          <span className={styles.patternOrder}>
                            #{String(pattern.order).padStart(2, '0')}
                          </span>
                          <div className={styles.patternTitleGroup}>
                            <h3>{pattern.title}</h3>
                            <p>
                              Weeks {pattern.startWeek}–{pattern.endWeek} · Ready when:{' '}
                              {pattern.readyWhen}
                            </p>
                          </div>
                        </div>
                        <div className={styles.patternHeaderRight}>
                          <span
                            className={`${styles.pill} ${
                              solvedInPattern === detail.problems.length ? styles.pillSage : ''
                            }`}
                          >
                            {solvedInPattern} / {detail.problems.length} solved
                          </span>
                          <span className={styles.pill}>
                            {detail.recommendedProblems.length} core ·{' '}
                            {detail.stretchProblems.length} stretch
                          </span>
                          {isExpanded ? (
                            <ChevronDown size={18} aria-hidden="true" />
                          ) : (
                            <ChevronRight size={18} aria-hidden="true" />
                          )}
                        </div>
                      </button>

                      {isExpanded && (
                        <div className={styles.patternBody}>
                          <div className={styles.patternGuides}>
                            <span>Pattern guides & module:</span>
                            <Link href={`/app/learn/module/${pattern.id}`}>
                              Open {pattern.title} module
                              <ArrowRight size={13} aria-hidden="true" />
                            </Link>
                            <a href={pattern.source} target="_blank" rel="noopener noreferrer">
                              AlgoMaster Pattern Guide
                              <ExternalLink size={13} aria-hidden="true" />
                            </a>
                            {detail.additionalResources.map(res => (
                              <a
                                key={res.id}
                                href={res.url}
                                target="_blank"
                                rel="noopener noreferrer"
                              >
                                {res.title}
                                <ExternalLink size={13} aria-hidden="true" />
                              </a>
                            ))}
                          </div>

                          <div className={styles.problemList}>
                            {visibleProblems.map(prob => (
                              <ProblemAttemptRow
                                key={prob.providerKey}
                                problem={prob}
                                status={problemStates[prob.providerKey]}
                                onLogged={refresh}
                              />
                            ))}
                          </div>
                        </div>
                      )}
                    </section>
                  );
                })}
              </div>
            </>
          ) : (
            <>
              {active && !legacyLoading && !legacyError && (
                <details className={styles.guidePreview}>
                  <summary>
                    Your current lesson · Lesson {lessonPosition(active)} of {courseDays.length}
                    <span>Open study guide +</span>
                  </summary>
                  <StudyGuide day={active} />
                </details>
              )}
              <div className={styles.toolbar}>
                <div className={styles.filters} aria-label="Filter lessons">
                  {(['all', 'remaining', 'completed'] as LessonFilter[]).map(value => (
                    <button
                      key={value}
                      type="button"
                      aria-pressed={filter === value}
                      onClick={() => setFilter(value)}
                    >
                      {value === 'all'
                        ? 'All lessons'
                        : value === 'remaining'
                          ? 'Remaining'
                          : 'Completed'}
                    </button>
                  ))}
                </div>
                <label className={styles.search}>
                  <Search size={16} aria-hidden="true" />
                  <input
                    aria-label="Search guided DSA lessons"
                    placeholder="Search a topic or day code…"
                    value={query}
                    onChange={e => setQuery(e.target.value)}
                  />
                </label>
              </div>
              <div className={styles.lessonList}>
                {lessons.map(day => {
                  const state = getLessonState(day, activeSequence, courseCompletedIds);
                  return (
                    <Link
                      key={day.id}
                      className={styles.lesson}
                      data-state={state}
                      href={`/app/learn/${day.phase_id}/${day.id}`}
                    >
                      <span className={styles.lessonNumber}>
                        {state === 'completed' ? (
                          <Check size={15} aria-hidden="true" />
                        ) : (
                          String(lessonPosition(day)).padStart(2, '0')
                        )}
                      </span>
                      <div>
                        <h3>{day.title}</h3>
                        <p>
                          {day.estimated_minutes} min estimated ·{' '}
                          {state === 'current'
                            ? 'Your current lesson'
                            : state === 'completed'
                              ? 'Completed'
                              : state === 'preview'
                                ? 'Preview lesson'
                                : 'Available to revisit'}
                        </p>
                      </div>
                      <span className={styles.lessonAction}>
                        {state === 'current' ? (
                          <Play size={15} aria-hidden="true" />
                        ) : (
                          <ArrowUpRight size={16} aria-hidden="true" />
                        )}
                      </span>
                    </Link>
                  );
                })}
              </div>
              {dsaCourse && (
                <p className={styles.note}>{dsaCourse.outcome}</p>
              )}
            </>
          )}
        </div>
      </AppShell>
    );
  }

  // 2. SQL 50 PRACTICE (/app/subjects/sql) & DBMS (/app/subjects/db or /dbms)
  if (slug === 'sql' || slug === 'db' || slug === 'dbms') {
    const sqlModules = allModules.filter(m => m.track === 'sql-dbms');
    const solvedSql = sqlProblems.filter(p => {
      const st = problemStates[p.providerKey]?.state;
      return st && SOLVED_STATES.has(st);
    }).length;
    const dueSql = sqlProblems.filter(
      p => problemStates[p.providerKey]?.state === 'needs_revision'
    ).length;

    return (
      <AppShell>
        <div className={styles.page}>
          <Link href="/app/subjects" className={styles.back}>
            <ArrowLeft size={14} aria-hidden="true" />
            Courses
          </Link>

          <header className={styles.heading}>
            <div>
              <h1>SQL practice</h1>
              <p>Start with simple queries and work your way up to joins and subqueries.</p>
            </div>
            <Link href="/app/learn/module/m-sql-basic" className="buttonPrimary">
              Open SQL Basics module
              <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </header>

          <div className={styles.noticeBanner}>
            If LeetCode asks for login or premium on
            any SQL prompt, use{' '}
            <a
              href="https://sqlbolt.com/"
              target="_blank"
              rel="noopener noreferrer"
              style={{ textDecoration: 'underline' }}
            >
              SQLBolt
            </a>
            ,{' '}
            <a
              href="https://pgexercises.com/"
              target="_blank"
              rel="noopener noreferrer"
              style={{ textDecoration: 'underline' }}
            >
              PGExercises
            </a>
            , or the{' '}
            <a
              href="https://www.postgresql.org/docs/current/tutorial.html"
              target="_blank"
              rel="noopener noreferrer"
              style={{ textDecoration: 'underline' }}
            >
              PostgreSQL Official Tutorial
            </a>
            , then log your attempt below.
          </div>

          <div className={styles.summaryBanner}>
            <div className={styles.summaryStats}>
              <div>
                <span>SQL Problems</span>
                <strong>
                  {v2Loading ? '—' : solvedSql} / {sqlProblems.length}
                </strong>
              </div>
              <div>
                <span>Sections</span>
                <strong>{SQL_SECTION_META.length}</strong>
              </div>
              <div>
                <span>Due Revision</span>
                <strong>{v2Loading ? '—' : dueSql}</strong>
              </div>
            </div>
          </div>

          <ModuleCollectionSection
            language={language}
            dailyMinutes={dailyBudget}
            title="SQL & Databases modules"
            subtitle="Build schema design, raw SQL, indexing, and ACID transaction fluency"
            modules={sqlModules}
            modulesProgress={modulesProgress}
          />

          <div className={styles.toolbar}>
            <div className={styles.filters} aria-label="Filter SQL problems">
              {(
                [
                  ['all', 'All (50)'],
                  ['recommended', 'Recommended'],
                  ['stretch', 'Stretch'],
                  ['needs_revision', 'Review due'],
                  ['unsolved', 'Unsolved'],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={problemFilter === id}
                  onClick={() => setProblemFilter(id)}
                >
                  {label}
                </button>
              ))}
            </div>
            <label className={styles.search}>
              <Search size={16} aria-hidden="true" />
              <input
                aria-label="Search SQL problems"
                placeholder="Search SQL problem or topic…"
                value={problemQuery}
                onChange={e => setProblemQuery(e.target.value)}
              />
            </label>
          </div>

          {SQL_SECTION_META.map(section => {
            const sectionProblems = sqlProblems
              .filter(p => p.section === section.id)
              .filter(p =>
                matchesProblemFilter(p, problemFilter, problemStates[p.providerKey], problemQuery)
              );
            if (sectionProblems.length === 0) return null;

            const sectionSolved = sectionProblems.filter(p => {
              const st = problemStates[p.providerKey]?.state;
              return st && SOLVED_STATES.has(st);
            }).length;

            return (
              <section key={section.id} className={styles.domainSection}>
                <div className={styles.domainHeader}>
                  <h2>{section.label}</h2>
                  <span>
                    {sectionSolved}/{sectionProblems.length} solved
                  </span>
                </div>
                <div className={styles.problemList}>
                  {sectionProblems.map(prob => (
                    <ProblemAttemptRow
                      key={prob.providerKey}
                      problem={prob}
                      status={problemStates[prob.providerKey]}
                      onLogged={refresh}
                    />
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      </AppShell>
    );
  }

  // 3. DEDICATED V2 TRACK SLUGS: java, fastapi, spring, cs-core, career
  const v2TrackConfigs: Record<
    string,
    { eyebrow: string; title: string; description: string; filter: (m: EnrichedModule) => boolean }
  > = {
    java: {
      eyebrow: 'JAVA FOUNDATIONS & JVM TRACK',
      title: 'Java Engineering Foundations',
      description:
        'Verified Dev.java and Oracle JDK 21 modules covering setup, language fundamentals, OOP, Collections, Streams, and JVM internals.',
      filter: m =>
        m.track === 'programming' ||
        m.track === 'developer-tools' ||
        m.path === 'java_only' ||
        m.id === 'm-recursion',
    },
    fastapi: {
      eyebrow: 'PYTHON & FASTAPI BACKEND TRACK',
      title: 'FastAPI Backend Engineering',
      description:
        'Python literacy, HTTP fundamentals, FastAPI routing/validation, SQLAlchemy + PostgreSQL, pytest, Docker, and CI/CD.',
      filter: m =>
        m.path === 'python_fastapi' ||
        m.id === 'm-web' ||
        m.track === 'testing' ||
        m.track === 'deployment',
    },
    spring: {
      eyebrow: 'JAVA & SPRING BOOT BACKEND TRACK',
      title: 'Spring Boot Backend Engineering',
      description:
        'JVM concurrency, HTTP fundamentals, Spring Web MVC, Spring Data JPA, Spring Security, testing, Docker, and deployment.',
      filter: m =>
        m.path === 'java_spring' ||
        m.id === 'm-jvm' ||
        m.id === 'm-web' ||
        m.track === 'testing' ||
        m.track === 'deployment',
    },
    'cs-core': {
      eyebrow: 'CS FUNDAMENTALS & ARCHITECTURE',
      title: 'Operating Systems, Networks, DBMS & Design',
      description:
        'OSTEP concurrency and memory, TCP/DNS/HTTP networking, database internals, Low-Level Design, and System Design basics.',
      filter: m =>
        m.track === 'os' ||
        m.track === 'networks' ||
        m.track === 'design' ||
        m.id === 'm-dbms',
    },
    career: {
      eyebrow: 'INTERVIEW & CAREER READINESS',
      title: 'Online Assessments, Resume & Interviews',
      description:
        'Timed OA drills, MIT CAPD resume evidence packaging, behavioral STAR prep, and technical interview execution.',
      filter: m => m.track === 'career',
    },
  };

  if ((language === 'cpp' && ['java', 'spring'].includes(slug)) || (language === 'java' && slug === 'cpp')) {
    return <AppShell><div className={styles.page}>
      <h1>This course uses a different language</h1>
      <Link href="/app/subjects">Back to your courses</Link>
      <Link href="/app/settings">Change language</Link>
    </div></AppShell>;
  }

  if (v2TrackConfigs[slug]) {
    const cfg = v2TrackConfigs[slug];
    const mods = allModules.filter(cfg.filter);
    return (
      <AppShell>
        <div className={styles.page}>
          <Link href="/app/subjects" className={styles.back}>
            <ArrowLeft size={14} aria-hidden="true" />
            Courses
          </Link>
          <header className={styles.heading}>
            <div>
              <span className={styles.eyebrow}>{cfg.eyebrow}</span>
              <h1>{cfg.title}</h1>
              <p>{cfg.description}</p>
            </div>
            <Link href="/app/roadmap" className="buttonSecondary">
              View in 30-week roadmap
              <ArrowUpRight size={15} aria-hidden="true" />
            </Link>
          </header>
          <ModuleCollectionSection
            language={language}
            dailyMinutes={dailyBudget}
            title="Course modules"
            subtitle="Learn the idea, try it yourself, then review it later."
            modules={mods}
            modulesProgress={modulesProgress}
          />
        </div>
      </AppShell>
    );
  }

  // 4. LEGACY COURSE & SLUG SUPPORT (cpp / C / CS / BE / AI) + ENRICHED MODULES BRIDGE
  if (!course && slug !== 'c') {
    return (
      <AppShell>
        <div className={styles.empty}>
          <h1>Course not found</h1>
          <p>This course is not in your learning library.</p>
          <Link className="buttonSecondary" href="/app/subjects">
            Browse courses
          </Link>
        </div>
      </AppShell>
    );
  }

  const resolvedCourse = course ?? COURSE_GUIDES[0];
  if (resolvedCourse.id === 'CPP') return <AppShell>
    {legacyLoading ? <p role="status">Loading lessons…</p> : legacyError ?
      <p role="alert">Could not load your lessons. Reload to try again.</p> :
      <CppCourse activeSequence={activeSequence} completedIds={completedIds} saved={modulesProgress} dailyMinutes={dailyBudget} />}
  </AppShell>;
  const guided = GUIDED_COURSES.some(item => item.id === resolvedCourse.id);
  const courseDays = courseLessons(resolvedCourse.id);
  const courseCompletedIds = courseDays
    .filter(day => completedIds.includes(day.id))
    .map(day => day.id);
  const lessons = filterLessons(courseDays, query, filter, activeSequence, courseCompletedIds);
  const active =
    !legacyLoading && !legacyError
      ? courseDays.find(
          day =>
            day.sequence_index === activeSequence &&
            guidedCourseFor(day)?.id === resolvedCourse.id
        )
      : undefined;
  const firstLesson = courseDays[0];

  const relatedEnrichedModules = allModules.filter(m => {
    if (resolvedCourse.id === 'CS') return m.track === 'os' || m.track === 'networks' || m.track === 'design';
    if (resolvedCourse.id === 'BE') return m.track === 'backend' || m.track === 'testing' || m.track === 'deployment';
    if (resolvedCourse.id === 'AI') return m.track === 'advanced-ai';
    return false;
  });

  return (
    <AppShell>
      <div className={styles.page}>
        <Link href="/app/subjects" className={styles.back}>
          <ArrowLeft size={14} aria-hidden="true" />
          All courses
        </Link>
        <header className={styles.heading}>
          <div>
            <span className={styles.eyebrow}>
              {guided
                ? GUIDED_COURSES.find(item => item.id === resolvedCourse.id)?.phaseId
                : resolvedCourse.phase}{' '}
              · {guided ? 'GUIDED COURSE' : 'STUDY OUTLINE'}
            </span>
            <h1>{resolvedCourse.title}</h1>
            <p>{resolvedCourse.description}</p>
          </div>
          {guided && (active || firstLesson) && (
            <Link
              href={
                active
                  ? `/app/learn/${active.phase_id}/${active.id}`
                  : `/app/learn/${firstLesson.phase_id}/${firstLesson.id}`
              }
              className="buttonPrimary"
            >
              {active ? `Continue lesson ${lessonPosition(active)}` : 'Explore the first lesson'}
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          )}
        </header>

        {relatedEnrichedModules.length > 0 && (
          <ModuleCollectionSection
            language={language}
            dailyMinutes={dailyBudget}
            title="Course modules"
            subtitle="Structured six-step modules connected to this subject"
            modules={relatedEnrichedModules}
            modulesProgress={modulesProgress}
          />
        )}

        {guided && active && !legacyLoading && !legacyError && (
          <details className={styles.guidePreview}>
            <summary>
              Your current lesson · Lesson {lessonPosition(active)} of {courseDays.length}
              <span>Open study guide +</span>
            </summary>
            <StudyGuide day={active} />
          </details>
        )}

        <div className={styles.detailLayout}>
          <section>
            {guided ? (
              <>
                <div className={styles.sectionHeading}>
                  <h2>Your guided lesson path</h2>
                  <span>
                    {legacyLoading
                      ? 'Loading progress…'
                      : legacyError
                        ? 'Progress unavailable'
                        : `${courseCompletedIds.length} of ${courseDays.length} complete`}
                  </span>
                </div>
                <div className={styles.toolbar}>
                  <div className={styles.filters} aria-label="Filter lessons">
                    {(['all', 'remaining', 'completed'] as LessonFilter[]).map(value => (
                      <button
                        key={value}
                        type="button"
                        aria-pressed={filter === value}
                        onClick={() => setFilter(value)}
                      >
                        {value === 'all'
                          ? 'All lessons'
                          : value === 'remaining'
                            ? 'Remaining'
                            : 'Completed'}
                      </button>
                    ))}
                  </div>
                  <label className={styles.search}>
                    <Search size={16} aria-hidden="true" />
                    <input
                      aria-label="Search lessons"
                      placeholder="Search a topic or day code…"
                      value={query}
                      onChange={e => setQuery(e.target.value)}
                    />
                  </label>
                </div>
                <p className={styles.note}>
                  Follow these {courseDays.length} lessons at your own pace. You can explore future
                  lessons while your learning path keeps track of the next available step.
                </p>
                <div className={styles.lessonList}>
                  {lessons.map(day => {
                    const state = getLessonState(day, activeSequence, courseCompletedIds);
                    return (
                      <Link
                        key={day.id}
                        className={styles.lesson}
                        data-state={state}
                        href={`/app/learn/${day.phase_id}/${day.id}`}
                      >
                        <span className={styles.lessonNumber}>
                          {state === 'completed' ? (
                            <Check size={15} aria-hidden="true" />
                          ) : (
                            String(lessonPosition(day)).padStart(2, '0')
                          )}
                        </span>
                        <div>
                          <h3>{day.title}</h3>
                          <p>
                            {day.estimated_minutes} min estimated ·{' '}
                            {legacyLoading
                              ? 'Loading status'
                              : legacyError
                                ? 'Status unavailable'
                                : state === 'current'
                                  ? 'Your current lesson'
                                  : state === 'completed'
                                    ? 'Completed'
                                    : state === 'preview'
                                      ? 'Preview lesson'
                                      : 'Available to revisit'}
                          </p>
                        </div>
                        <span className={styles.lessonAction}>
                          {state === 'current' ? (
                            <Play size={15} aria-hidden="true" />
                          ) : (
                            <ArrowUpRight size={16} aria-hidden="true" />
                          )}
                        </span>
                      </Link>
                    );
                  })}
                </div>
                {lessons.length === 0 && (
                  <div className={styles.empty}>
                    <h2>No lessons in this view</h2>
                    <p>Try a different topic or show all lessons.</p>
                    <button
                      type="button"
                      className="buttonSecondary"
                      onClick={() => {
                        setQuery('');
                        setFilter('all');
                      }}
                    >
                      Show all lessons
                    </button>
                  </div>
                )}
              </>
            ) : (
              <>
                <div className={styles.sectionHeading}>
                  <h2>A practical study outline</h2>
                  <span>{resolvedCourse.topics.length} checkpoints</span>
                </div>
                <p className={styles.note}>
                  This outline offers topics and practice checkpoints alongside the structured V2
                  modules above.
                </p>
                <CourseInterest key={resolvedCourse.id} courseId={resolvedCourse.id} />
                {resolvedCourse.topics.map((topic, index) => (
                  <details key={topic.title} className={styles.topic} open={index === 0}>
                    <summary>
                      <span>{String(index + 1).padStart(2, '0')}</span>
                      {topic.title}
                    </summary>
                    <div className={styles.topicBody}>
                      <div>
                        <h3>Understand</h3>
                        <p>{topic.learn}</p>
                      </div>
                      <div>
                        <h3>Build or practice</h3>
                        <p>{topic.practice}</p>
                      </div>
                      <div>
                        <h3>Evidence to check</h3>
                        <p>{topic.proof}</p>
                      </div>
                    </div>
                  </details>
                ))}
              </>
            )}
          </section>

          <aside aria-label="Course guidance">
            <section className={styles.panel}>
              <span className={styles.panelLabel}>THE OUTCOME</span>
              <h2>What you’ll be able to demonstrate</h2>
              <p>{resolvedCourse.outcome}</p>
            </section>
            <section className={styles.panel}>
              <span className={styles.panelLabel}>BEFORE YOU START</span>
              <p>{resolvedCourse.prerequisite}</p>
            </section>
            <section className={styles.panel}>
              <span className={styles.panelLabel}>YOUR REFERENCE SHELF</span>
              <h2>Study less. Practice more.</h2>
              <p>Use a source when you need an explanation, then return to your own implementation.</p>
              {resolvedCourse.resources.map(resource => (
                <div key={resource.url} className={styles.resource}>
                  <a href={resource.url} target="_blank" rel="noopener noreferrer">
                    {resource.title}
                    <ArrowUpRight size={14} aria-hidden="true" />
                  </a>
                  <p>{resource.focus}</p>
                </div>
              ))}
            </section>
            <section className={styles.panel}>
              <span className={styles.panelLabel}>SAVE FOR LATER</span>
              <p>{resolvedCourse.defer}</p>
            </section>
          </aside>
        </div>
      </div>
    </AppShell>
  );
}

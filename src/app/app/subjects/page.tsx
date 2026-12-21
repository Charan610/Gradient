'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  CheckCircle2,
  Code2,
  Database,
  Layers,
  Search,
} from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { ReactiveSurface } from '@/components/ui/ReactiveSurface';
import { CourseInterest } from '@/components/courses/CourseInterest';
import { useStudyLibrary, useV2Workspace } from '@/components/courses/useStudyLibrary';
import {
  getAllModulesEnriched,
  getAllProblemsEnriched,
  getDsaProblemsEnriched,
  getEnrichedModuleById,
  getModulesForPath,
  getSqlProblemsEnriched,
  type EnrichedModule,
} from '@/lib/curriculum/catalog-enriched';
import { COURSE_GUIDES } from '@/lib/db/course-guides';
import { LEARNING_DAYS } from '@/lib/db/curriculum-data';
import { courseLessons, guidedCourseFor, GUIDED_COURSES, lessonPosition } from '@/lib/db/guided-courses';
import styles from '@/components/courses/Courses.module.scss';

type SubjectsTab = 'modules' | 'practice' | 'legacy';

interface DomainGroup {
  id: string;
  title: string;
  subtitle: string;
  matches: (mod: EnrichedModule) => boolean;
}

const DOMAIN_GROUPS: readonly DomainGroup[] = [
  {
    id: 'programming',
    title: 'Programming & Language',
    subtitle: 'Language mechanics, Git/GitHub, OOP, memory, and debugging foundations',
    matches: mod => mod.track === 'programming' || mod.track === 'developer-tools',
  },
  {
    id: 'dsa',
    title: 'DSA Patterns (37)',
    subtitle: '37 pattern-driven modules covering 300 deduplicated AlgoMaster problems',
    matches: mod => mod.track === 'dsa' || mod.id.startsWith('pattern-'),
  },
  {
    id: 'sql-dbms',
    title: 'SQL & Databases',
    subtitle: 'Relational querying, SQL 50 drills, B-Tree indexing, and ACID transactions',
    matches: mod => mod.track === 'sql-dbms',
  },
  {
    id: 'cs-systems',
    title: 'CS Fundamentals & Systems',
    subtitle: 'Operating systems, computer networks, low-level design, and system design',
    matches: mod => mod.track === 'os' || mod.track === 'networks' || mod.track === 'design',
  },
  {
    id: 'backend',
    title: 'Backend & Deployment',
    subtitle: 'FastAPI or Spring Boot APIs, auth, automated testing, Docker, CI, and electives',
    matches: mod =>
      mod.track === 'backend' ||
      mod.track === 'frontend' ||
      mod.track === 'testing' ||
      mod.track === 'deployment' ||
      mod.track === 'advanced-ai',
  },
  {
    id: 'career',
    title: 'Interview & Career',
    subtitle: 'Online assessments, resume evidence, mock interviews, and application prep',
    matches: mod => mod.track === 'career',
  },
];

const SOLVED_PROBLEM_STATES = new Set([
  'solved_with_help',
  'solved_independent',
  'reattempted_independent',
  'mastered',
]);

function formatModuleStatus(status?: string): string {
  switch (status) {
    case 'mastered':
      return 'Mastered';
    case 'evidence_logged':
      return 'Evidence logged';
    case 'in_progress':
      return 'In progress';
    default:
      return 'Not started';
  }
}

export default function SubjectsPage() {
  const [activeTab, setActiveTab] = useState<SubjectsTab>('modules');
  const [showAllTracks, setShowAllTracks] = useState(false);
  const [domainFilter, setDomainFilter] = useState<string>('all');
  const [query, setQuery] = useState('');

  const { loading: legacyLoading, error: legacyError, completedIds, activeSequence } = useStudyLibrary();
  const {
    preferences,
    modulesProgress,
    problemStates,
    loading: v2Loading,
    error: v2Error,
  } = useV2Workspace();

  const allModules = useMemo(() => getAllModulesEnriched(), []);
  const trackModules = useMemo(() => {
    if (!preferences || showAllTracks) return allModules;
    return getModulesForPath(preferences.activePath, preferences.language, preferences.backend);
  }, [allModules, preferences, showAllTracks]);

  const filteredModules = useMemo(() => {
    const q = query.trim().toLowerCase();
    return trackModules.filter(mod => {
      if (domainFilter !== 'all') {
        const group = DOMAIN_GROUPS.find(g => g.id === domainFilter);
        if (group && !group.matches(mod)) return false;
      }
      if (!q) return true;
      return `${mod.id} ${mod.title} ${mod.track} ${mod.learningGoals.join(' ')}`
        .toLowerCase()
        .includes(q);
    });
  }, [trackModules, domainFilter, query]);

  const completedModulesCount = useMemo(
    () =>
      trackModules.filter(mod => {
        const st = modulesProgress[mod.id]?.status;
        return st === 'evidence_logged' || st === 'mastered';
      }).length,
    [trackModules, modulesProgress]
  );

  const dsaProblems = useMemo(() => getDsaProblemsEnriched(), []);
  const sqlProblems = useMemo(() => getSqlProblemsEnriched(), []);
  const allProblems = useMemo(() => getAllProblemsEnriched(), []);

  const dsaSolvedCount = useMemo(
    () =>
      dsaProblems.filter(p => {
        const st = problemStates[p.providerKey]?.state;
        return st && SOLVED_PROBLEM_STATES.has(st);
      }).length,
    [dsaProblems, problemStates]
  );

  const sqlSolvedCount = useMemo(
    () =>
      sqlProblems.filter(p => {
        const st = problemStates[p.providerKey]?.state;
        return st && SOLVED_PROBLEM_STATES.has(st);
      }).length,
    [sqlProblems, problemStates]
  );

  const activeLegacy =
    !legacyLoading && !legacyError
      ? LEARNING_DAYS.find(day => day.sequence_index === activeSequence)
      : undefined;
  const activeLegacyCourse = activeLegacy ? guidedCourseFor(activeLegacy) : undefined;
  const featuredCourse = activeLegacyCourse ?? GUIDED_COURSES[0];
  const featuredLessons = courseLessons(featuredCourse.id);
  const featuredCompleted = featuredLessons.filter(day => completedIds.includes(day.id)).length;
  const featuredActive =
    activeLegacy && activeLegacyCourse?.id === featuredCourse.id ? activeLegacy : undefined;

  const trackLabel = preferences
    ? `${preferences.activePath} · ${preferences.language.toUpperCase()} · ${preferences.backend === 'fastapi' ? 'FastAPI' : 'Spring Boot'}`
    : 'Default track';

  return (
    <AppShell>
      <div className={styles.page}>
        <header className={styles.heading}>
          <div>
            <span className={styles.eyebrow}>COURSES, MODULES & PRACTICE</span>
            <h1>Structured tracks with clear evidence.</h1>
            <p>
              Explore all 66 curriculum modules across your active track, practice 37 DSA patterns
              (300 problems) and SQL 50 drills, or continue the guided P0/P2 lessons.
            </p>
          </div>
          <div className={styles.headerLinks}>
            <Link href="/app/subjects/dsa" className="buttonSecondary">
              DSA Pattern Explorer
              <ArrowUpRight size={15} aria-hidden="true" />
            </Link>
            <Link href="/app/subjects/sql" className="buttonSecondary">
              SQL 50 Practice
              <ArrowUpRight size={15} aria-hidden="true" />
            </Link>
            <Link href="/app/roadmap" className="buttonSecondary">
              30-Week Roadmap
              <ArrowUpRight size={15} aria-hidden="true" />
            </Link>
          </div>
        </header>

        <ReactiveSurface className={styles.featured} label="Your active curriculum progress">
          <div className={styles.featuredContent}>
            <span className={styles.eyebrow}>
              {showAllTracks ? 'ALL 66 MODULES VIEW' : `ACTIVE TRACK · ${trackLabel.toUpperCase()}`}
            </span>
            <h2>
              {v2Loading
                ? 'Loading your workspace…'
                : `${completedModulesCount} of ${trackModules.length} track modules have logged evidence`}
            </h2>
            <p>
              Problem progress is unified across {allProblems.length} canonical slugs (300 DSA + 50
              SQL): {dsaSolvedCount} DSA and {sqlSolvedCount} SQL solved so far. Guided P0/P2
              lessons ({featuredCompleted}/{featuredLessons.length} in {featuredCourse.title}) stay
              accessible whenever you want step-by-step drills.
            </p>
            <div className={styles.featuredActions}>
              <Link href={trackModules[0] ? `/app/learn/module/${trackModules[0].id}` : '/app/today'}>
                {trackModules[0] ? 'Open next module' : 'Return to Today'}
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
              <Link
                href={
                  featuredActive
                    ? `/app/learn/${featuredActive.phase_id}/${featuredActive.id}`
                    : `/app/subjects/${featuredCourse.id.toLowerCase()}`
                }
              >
                {featuredActive
                  ? `Continue ${featuredCourse.id} Lesson ${lessonPosition(featuredActive)}`
                  : `Browse ${featuredCourse.title}`}
              </Link>
            </div>
          </div>
          <div className={styles.featuredProgress}>
            <span>MODULE COMPLETION</span>
            <strong>
              {v2Loading || v2Error ? '—' : completedModulesCount}
              <small> / {trackModules.length}</small>
            </strong>
            <progress
              max={trackModules.length || 1}
              value={v2Loading || v2Error ? 0 : completedModulesCount}
              aria-label="Completed track modules"
            />
            <p>
              {v2Error
                ? 'Saved workspace progress could not be loaded.'
                : 'Completion requires explicit implementation, recall, or evidence — never link clicks.'}
            </p>
          </div>
        </ReactiveSurface>

        <div className={styles.tabsBar} role="tablist" aria-label="Courses and practice sections">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'modules'}
            className={styles.tabButton}
            onClick={() => setActiveTab('modules')}
          >
            Structured Modules ({trackModules.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'practice'}
            className={styles.tabButton}
            onClick={() => setActiveTab('practice')}
          >
            DSA Patterns & Track Hubs
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'legacy'}
            className={styles.tabButton}
            onClick={() => setActiveTab('legacy')}
          >
            Guided Lessons & Study Outlines ({COURSE_GUIDES.length})
          </button>
        </div>

        {activeTab === 'modules' && (
          <>
            <div className={styles.toolbar}>
              <div className={styles.toggleRow}>
                <div className={styles.filters} aria-label="Filter modules by domain">
                  <button
                    type="button"
                    aria-pressed={domainFilter === 'all'}
                    onClick={() => setDomainFilter('all')}
                  >
                    All domains
                  </button>
                  {DOMAIN_GROUPS.map(group => (
                    <button
                      key={group.id}
                      type="button"
                      aria-pressed={domainFilter === group.id}
                      onClick={() => setDomainFilter(group.id)}
                    >
                      {group.title.replace(' (37)', '')}
                    </button>
                  ))}
                </div>
                <label className={styles.trackToggle}>
                  <input
                    type="checkbox"
                    checked={showAllTracks}
                    onChange={e => setShowAllTracks(e.target.checked)}
                  />
                  <span>Show all tracks (66 modules)</span>
                </label>
              </div>
              <label className={styles.search}>
                <Search size={16} aria-hidden="true" />
                <input
                  aria-label="Search modules"
                  placeholder="Search modules, patterns, or topics…"
                  value={query}
                  onChange={e => setQuery(e.target.value)}
                />
              </label>
            </div>

            {DOMAIN_GROUPS.map(group => {
              const items = filteredModules.filter(group.matches);
              if (items.length === 0) return null;
              return (
                <section key={group.id} className={styles.domainSection}>
                  <div className={styles.domainHeader}>
                    <div>
                      <h2>{group.title}</h2>
                      <p className={styles.moduleMeta}>{group.subtitle}</p>
                    </div>
                    <span>{items.length} modules</span>
                  </div>

                  <div className={styles.moduleGrid}>
                    {items.map(mod => {
                      const prog = modulesProgress[mod.id];
                      const stepsDone = prog?.completedSteps.length ?? 0;
                      const totalSteps = mod.flowSteps.length;
                      const status = prog?.status ?? 'not_started';
                      const pct =
                        status === 'mastered'
                          ? 100
                          : Math.round((stepsDone / Math.max(1, totalSteps)) * 100);
                      const prereqTitles = mod.prerequisiteModuleIds
                        .map(pid => getEnrichedModuleById(pid)?.title ?? pid)
                        .slice(0, 3);

                      return (
                        <article key={mod.id} className={styles.moduleCard}>
                          <div className={styles.moduleTop}>
                            <div className={styles.pillRow}>
                              <span
                                className={`${styles.pill} ${
                                  mod.priority === 'core'
                                    ? styles.pillAccent
                                    : mod.priority === 'stretch'
                                      ? styles.pillWarning
                                      : ''
                                }`}
                              >
                                {mod.priority}
                              </span>
                              <span className={styles.pill}>
                                W{mod.weekRange[0]}–W{mod.weekRange[1]}
                              </span>
                              <span className={styles.pill}>~{mod.estimatedMinutes}m</span>
                            </div>
                            <span
                              className={`${styles.pill} ${
                                status === 'mastered' || status === 'evidence_logged'
                                  ? styles.pillSage
                                  : ''
                              }`}
                            >
                              {formatModuleStatus(status)}
                            </span>
                          </div>

                          <h3 className={styles.moduleTitle}>{mod.title}</h3>
                          <p className={styles.moduleMeta}>
                            {mod.learningGoals[0]}
                          </p>
                          {prereqTitles.length > 0 && (
                            <p className={styles.moduleMeta}>
                              <strong>Prerequisites:</strong> {prereqTitles.join(', ')}
                              {mod.prerequisiteModuleIds.length > 3
                                ? ` +${mod.prerequisiteModuleIds.length - 3} more`
                                : ''}
                            </p>
                          )}

                          <div className={styles.progressRow}>
                            <div className={styles.progressLabel}>
                              <span>
                                {stepsDone}/{totalSteps} flow steps
                              </span>
                              <span>{pct}%</span>
                            </div>
                            <progress max={100} value={pct} aria-label={`${mod.title} progress`} />
                          </div>

                          <div className={styles.moduleFooter}>
                            <span className={styles.moduleMeta}>
                              {mod.problemIds.length > 0
                                ? `${mod.problemIds.length} DSA problems`
                                : mod.sqlProblemIds.length > 0
                                  ? `${mod.sqlProblemIds.length} SQL problems`
                                  : mod.path.replace('_', ' ')}
                            </span>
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
            })}

            {filteredModules.length === 0 && (
              <div className={styles.empty}>
                <h2>No modules match that filter</h2>
                <p>Clear your search query or enable all tracks to browse every module.</p>
                <button
                  type="button"
                  className="buttonSecondary"
                  onClick={() => {
                    setQuery('');
                    setDomainFilter('all');
                    setShowAllTracks(true);
                  }}
                >
                  Reset filters
                </button>
              </div>
            )}
          </>
        )}

        {activeTab === 'practice' && (
          <section aria-label="Track hubs and practice workspaces">
            <div className={styles.sectionHeading}>
              <h2>Dedicated Practice & Track Hubs</h2>
              <span>8 focused workspaces</span>
            </div>
            <div className={styles.hubGrid}>
              <article className={styles.hubCard}>
                <span className={`${styles.pill} ${styles.pillAccent}`}>37 PATTERNS · 300 PROBLEMS</span>
                <h3>DSA Pattern Explorer</h3>
                <p>
                  Expand each of the 37 AlgoMaster patterns, view readiness criteria, and log
                  canonical attempts ({dsaSolvedCount}/300 solved).
                </p>
                <Link href="/app/subjects/dsa" className={styles.hubLink}>
                  <Layers size={15} aria-hidden="true" />
                  Open Pattern Explorer
                  <ArrowRight size={14} aria-hidden="true" />
                </Link>
              </article>

              <article className={styles.hubCard}>
                <span className={`${styles.pill} ${styles.pillSage}`}>7 SECTIONS · 50 QUERIES</span>
                <h3>SQL 50 Practice</h3>
                <p>
                  All 50 LeetCode SQL problems grouped by topic with zero-login SQLBolt and
                  PGExercises fallbacks ({sqlSolvedCount}/50 solved).
                </p>
                <Link href="/app/subjects/sql" className={styles.hubLink}>
                  <Database size={15} aria-hidden="true" />
                  Open SQL 50
                  <ArrowRight size={14} aria-hidden="true" />
                </Link>
              </article>

              <article className={styles.hubCard}>
                <span className={styles.pill}>LANGUAGE TRACK</span>
                <h3>C++ Systems & 30 Guided Lessons</h3>
                <p>
                  LearnCpp foundations, STL containers, memory model, and the 30 interactive P0
                  guided C++ lessons.
                </p>
                <Link href="/app/subjects/cpp" className={styles.hubLink}>
                  <Code2 size={15} aria-hidden="true" />
                  Explore C++ Track
                  <ArrowRight size={14} aria-hidden="true" />
                </Link>
              </article>

              <article className={styles.hubCard}>
                <span className={styles.pill}>LANGUAGE TRACK</span>
                <h3>Java Foundations & JVM</h3>
                <p>
                  Dev.java & Oracle JDK 21 verified guides covering OOP, Collections, Streams, and
                  JVM memory fundamentals.
                </p>
                <Link href="/app/subjects/java" className={styles.hubLink}>
                  <Code2 size={15} aria-hidden="true" />
                  Explore Java Track
                  <ArrowRight size={14} aria-hidden="true" />
                </Link>
              </article>

              <article className={styles.hubCard}>
                <span className={styles.pill}>BACKEND TRACK</span>
                <h3>Python & FastAPI Backend</h3>
                <p>
                  Python venvs, REST routing, Pydantic validation, SQLAlchemy, JWT auth, pytest,
                  Docker, and CI.
                </p>
                <Link href="/app/subjects/fastapi" className={styles.hubLink}>
                  <BookOpen size={15} aria-hidden="true" />
                  Explore FastAPI Track
                  <ArrowRight size={14} aria-hidden="true" />
                </Link>
              </article>

              <article className={styles.hubCard}>
                <span className={styles.pill}>BACKEND TRACK</span>
                <h3>Java & Spring Boot Backend</h3>
                <p>
                  Spring Web MVC, Bean Validation, Spring Data JPA, Spring Security, Testcontainers,
                  and deployment.
                </p>
                <Link href="/app/subjects/spring" className={styles.hubLink}>
                  <BookOpen size={15} aria-hidden="true" />
                  Explore Spring Track
                  <ArrowRight size={14} aria-hidden="true" />
                </Link>
              </article>

              <article className={styles.hubCard}>
                <span className={styles.pill}>SYSTEMS</span>
                <h3>CS Fundamentals & Design</h3>
                <p>
                  OSTEP operating systems, networking/HTTP/DNS, DBMS internals, Low-Level Design,
                  and System Design primer.
                </p>
                <Link href="/app/subjects/cs-core" className={styles.hubLink}>
                  <BookOpen size={15} aria-hidden="true" />
                  Explore CS Core
                  <ArrowRight size={14} aria-hidden="true" />
                </Link>
              </article>

              <article className={styles.hubCard}>
                <span className={styles.pill}>CAREER PREP</span>
                <h3>Interview & OA Preparation</h3>
                <p>
                  Online assessment drills, MIT CAPD resume evidence, behavioral STAR prep, and
                  company interview guides.
                </p>
                <Link href="/app/subjects/career" className={styles.hubLink}>
                  <BookOpen size={15} aria-hidden="true" />
                  Explore Career Track
                  <ArrowRight size={14} aria-hidden="true" />
                </Link>
              </article>
            </div>
          </section>
        )}

        {activeTab === 'legacy' && (
          <section aria-label="Guided P0 and P2 lessons and study outlines">
            <div className={styles.sectionHeading}>
              <h2>Guided P0/P2 Courses & Study Outlines</h2>
              <span>{COURSE_GUIDES.length} legacy collections</span>
            </div>
            <div className={styles.grid}>
              {COURSE_GUIDES.map((course, index) => {
                const guided = GUIDED_COURSES.some(item => item.id === course.id);
                const days = courseLessons(course.id);
                const lessonCount = days.length;
                return (
                  <article key={course.id} className={styles.card} data-tone={index}>
                    <div className={styles.cover} data-tone={index}>
                      <span className={styles.coverLabel}>
                        TRACK {String(index + 1).padStart(2, '0')}
                        <br />
                        {guided
                          ? GUIDED_COURSES.find(item => item.id === course.id)?.phaseId
                          : course.phase}
                      </span>
                      <span className={styles.symbol} aria-hidden="true">
                        {course.symbol}
                      </span>
                    </div>
                    <div className={styles.cardBody}>
                      <span className={styles.badge}>
                        {guided ? (
                          <CheckCircle2 size={13} aria-hidden="true" />
                        ) : (
                          <BookOpen size={13} aria-hidden="true" />
                        )}
                        {guided ? `${lessonCount} guided lessons` : 'Self-directed study outline'}
                      </span>
                      <h2>{course.title}</h2>
                      <p>{course.tagline}</p>
                      {!guided && <CourseInterest courseId={course.id} />}
                      <details className={styles.quickPreview}>
                        <summary>
                          Inside this course <span aria-hidden="true">+</span>
                        </summary>
                        <div>
                          <span className={styles.previewLabel}>WHAT YOU’LL PRACTICE</span>
                          <ol>
                            {guided
                              ? days.map(day => <li key={day.id}>{day.title}</li>)
                              : course.topics.map(topic => <li key={topic.title}>{topic.title}</li>)}
                          </ol>
                          <span className={styles.previewLabel}>BEFORE YOU START</span>
                          <p>{course.prerequisite}</p>
                        </div>
                      </details>
                      <div className={styles.cardFooter}>
                        <span>
                          {guided ? `${lessonCount} lessons` : `${course.topics.length} topic groups`}
                        </span>
                        <Link href={`/app/subjects/${course.id.toLowerCase()}`}>
                          {guided ? 'Explore lessons' : 'Explore outline'}
                          <ArrowUpRight size={16} aria-hidden="true" />
                        </Link>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        )}
      </div>
    </AppShell>
  );
}

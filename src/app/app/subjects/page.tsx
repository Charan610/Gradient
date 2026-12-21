'use client';
import { chapterProgress, chapterHref } from '@/lib/curriculum/cpp-chapters';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { CourseIcon } from '@/components/courses/CourseIcon';
import {ArrowRight, ArrowUpRight, CheckCircle2, BookOpen, ChevronDown, Search} from 'lucide-react';
import { CourseInterest } from '@/components/courses/CourseInterest';
import { AppShell } from '@/components/layout/AppShell';
import { useStudyLibrary, useV2Workspace } from '@/components/courses/useStudyLibrary';
import {
  getAllModulesEnriched,
  getDsaProblemsEnriched,
  getModulesForPath,
  getSqlProblemsEnriched,
  type EnrichedModule,
} from '@/lib/curriculum/catalog-enriched';
import { COURSE_GUIDES } from '@/lib/db/course-guides';
import { LEARNING_DAYS } from '@/lib/db/curriculum-data';
import { courseLessons, GUIDED_COURSES } from '@/lib/db/guided-courses';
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
    title: 'Programming',
    subtitle: 'Language mechanics, Git/GitHub, OOP, memory, and debugging foundations',
    matches: mod => mod.track === 'programming' || mod.track === 'developer-tools',
  },
  {
    id: 'dsa',
    title: 'DSA patterns',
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
    title: 'CS fundamentals',
    subtitle: 'Operating systems, computer networks, low-level design, and system design',
    matches: mod => mod.track === 'os' || mod.track === 'networks' || mod.track === 'design',
  },
  {
    id: 'backend',
    title: 'Backend',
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

export default function SubjectsPage() {
  const [activeTab, setActiveTab] = useState<SubjectsTab>('modules');
  const [showAllTracks, setShowAllTracks] = useState(false);

  const [query, setQuery] = useState('');

  const { loading: legacyLoading, error: legacyError, completedIds, activeSequence } = useStudyLibrary();
  const {
    preferences,
    modulesProgress: saved,
    problemStates,
    loading: v2Loading,
    error: v2Error,
  } = useV2Workspace();

  const modulesProgress = useMemo(() => chapterProgress(saved,completedIds,preferences?.language),
    [saved,completedIds,preferences?.language]);
  const allModules = useMemo(() => getAllModulesEnriched(), []);
  const trackModules = useMemo(() => {
    if (!preferences) return [];
    if (showAllTracks) return allModules.filter(mod => preferences.language !== 'cpp' ||
      (mod.path !== 'java_only' && mod.path !== 'java_spring'));
    return getModulesForPath(preferences.activePath, preferences.language, preferences.backend);
  }, [allModules, preferences, showAllTracks]);

  const filteredModules = useMemo(() => {
    const q = query.trim().toLowerCase();
    return trackModules.filter(mod => {
      if (!q) return true;
      return `${mod.id} ${mod.title} ${mod.track} ${mod.learningGoals.join(' ')}`
        .toLowerCase()
        .includes(q);
    });
  }, [trackModules, query]);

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
  const selectedPath = preferences?.activePath === 'internship-30w' ? 'Internship preparation'
    : preferences?.activePath === 'placement' ? 'Placement preparation' : 'Foundations';
  return (
    <AppShell>
      <div className={styles.syllabus}>
        <header>
          <h1>Courses</h1>
          {v2Error ? <p role="alert">Couldn’t load your progress. Refresh to try again.</p>
            : !v2Loading && <p>{showAllTracks ? 'All courses' : selectedPath} · {completedModulesCount} of {trackModules.length} modules complete</p>}
        </header>
        <div className={styles.tabsBar} role="tablist" aria-label="Courses and practice sections">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'modules'}
            className={styles.tabButton}
            onClick={() => setActiveTab('modules')}
          >
            My path
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'practice'}
            className={styles.tabButton}
            onClick={() => setActiveTab('practice')}
          >
            Practice
          </button>
           {preferences?.language === 'cpp' && <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'legacy'}
            className={styles.tabButton}
            onClick={() => setActiveTab('legacy')}
          >
            Guided lessons
          </button>}
        </div>

        {activeTab === 'modules' && (
          <>
            <div className={styles.searchRow}>
              <label className={styles.search}>
                <Search size={16} aria-hidden="true"/>
                <input aria-label="Search courses" placeholder="Search topics" value={query} onChange={e => setQuery(e.target.value)}/>
              </label>
              <label className={styles.trackToggle}>
                <input type="checkbox" checked={showAllTracks} onChange={e=>setShowAllTracks(e.target.checked)}/>
                Include other paths
              </label>
            </div>
            {DOMAIN_GROUPS.map(group => {
              const chapterModules=trackModules.filter(group.matches); const items=filteredModules.filter(group.matches);
              if(!items.length)return null;
              const done=items.filter(item=>['mastered','evidence_logged'].includes(modulesProgress[item.id]?.status)).length;
              return <details className={styles.chapter} data-course={group.id} key={group.id}
                open={!!query.trim() || group.matches(filteredModules.find(item=>!['mastered','evidence_logged'].includes(modulesProgress[item.id]?.status)) ?? filteredModules[0])}>
                <summary>
                  <CourseIcon subject={group.id} />
                  <strong>{group.title}</strong>
                  <span>{done} / {items.length}</span>
                  <ChevronDown size={18} aria-hidden="true" />
                </summary>
                {items.map(item=>{
                  const record=modulesProgress[item.id];
                  const finished=['mastered','evidence_logged'].includes(record?.status);
                  return <Link data-state={finished?'done':record?.status} key={item.id} href={chapterHref(item.id, preferences?.language)}>
                    {finished ? <CheckCircle2 size={18} aria-label="Complete"/> : <b>{String(chapterModules.indexOf(item)+1).padStart(2,"0")}</b>}
                    <span>{item.title}</span>
                    <small>{finished?'Done':record?.status==='in_progress'?'Resume':item.estimatedMinutes+' min'}</small>
                    <ArrowRight size={15} aria-hidden="true"/>
                  </Link>;
                })}
              </details>;
            })}
            {!filteredModules.length && <p role="status">No matching topics. Try a shorter search or include other paths.</p>}
          </>
        )}

        {activeTab === 'practice' && (
          <section className={styles.practiceList} aria-label="Practice by subject">
            {[
              ['dsa','Algorithms (DSA)',dsaSolvedCount+' / 300'],
              ['sql','SQL practice',sqlSolvedCount+' / 50'],
              ['cpp','C++ programming',''],['java','Java fundamentals',''],
              ['fastapi','Python and FastAPI',''],['spring','Java and Spring Boot',''],
              ['cs-core','Computer science',''],['career','Interview preparation',''],
            ].filter(([slug]) => preferences?.language === 'java' ? slug !== 'cpp' : !['java', 'spring'].includes(slug))
            .map(([slug,title,count])=>{
              const subject = ({sql:'sql-dbms',cpp:'programming',java:'programming',fastapi:'backend',spring:'backend','cs-core':'cs-systems'} as Record<string,string>)[slug] ?? slug;
              return <Link key={slug} data-course={subject} href={`/app/subjects/${slug}`}>
              <CourseIcon subject={subject}/><span>{title}</span>{count && <small>{count}</small>}<ArrowRight size={16}/>
            </Link>})}
          </section>
        )}

        {preferences?.language === 'cpp' && activeTab === 'legacy' && (
          <section aria-label="Guided lessons and study guides">
            {activeLegacy && <Link className="buttonPrimary" href={`/app/learn/${activeLegacy.phase_id}/${activeLegacy.id}`}>{completedIds.length ? 'Resume' : 'Start'} · {activeLegacy.title}</Link>}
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

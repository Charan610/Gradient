'use client';
import {CourseActions} from '@/components/study/Connections';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight, CheckCircle2, ChevronDown, Search, Star } from 'lucide-react';
import { CourseIcon } from '@/components/courses/CourseIcon';
import { CourseInterest } from '@/components/courses/CourseInterest';
import { useDsaLearnPreviewFlag } from '@/components/dsa-learn/useDsaLearnPreviewFlag';
import { useStudyLibrary, useV2Workspace } from '@/components/courses/useStudyLibrary';
import { chapterHref, chapterProgress } from '@/lib/curriculum/cpp-chapters';
import { courseSummaries, getModulesForPath, type CourseSummary } from '@/lib/curriculum/course-index';
import { dsaProblems, sqlProblems } from '@/lib/curriculum/practice-summary';
import { formatModuleDuration, resolveDailyBudget } from '@/lib/curriculum/display';
import { COURSE_GUIDES } from '@/lib/db/course-guides';
import { LEARNING_DAYS } from '@/lib/db/curriculum-data';
import { GUIDED_COURSES } from '@/lib/db/guided-courses';
import styles from '@/components/courses/Courses.module.scss';

interface DomainGroup {
  id: string;
  title: string;
  subtitle: string;
  matches: (mod: CourseSummary) => boolean;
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
    subtitle: '37 pattern-driven modules covering 300 DSA problems',
    matches: mod => mod.track === 'dsa' || mod.id.startsWith('pattern-'),
  },
  {
    id: 'sql-dbms',
    title: 'SQL & Databases',
    subtitle: 'Relational querying, SQL practice drills, B-Tree indexing, and ACID transactions',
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
  const { enabled: dsaLearnPreview } = useDsaLearnPreviewFlag();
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

  const modulesProgress = useMemo(
    () => chapterProgress(saved, completedIds, preferences?.language),
    [saved, completedIds, preferences?.language]
  );

  const allModules = courseSummaries;
  const trackModules = useMemo(() => {
    if (!preferences) return [];
    if (showAllTracks) {
      return allModules.filter(
        mod => preferences.language !== 'cpp' || (mod.path !== 'java_only' && mod.path !== 'java_spring')
      );
    }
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

  const dsaSolvedCount = useMemo(
    () =>
      dsaProblems.filter(p => {
        const st = problemStates[p.providerKey]?.state;
        return st && SOLVED_PROBLEM_STATES.has(st);
      }).length,
    [problemStates]
  );

  const sqlSolvedCount = useMemo(
    () =>
      sqlProblems.filter(p => {
        const st = problemStates[p.providerKey]?.state;
        return st && SOLVED_PROBLEM_STATES.has(st);
      }).length,
    [problemStates]
  );

  const dailyBudget = resolveDailyBudget(preferences?.dailyMinutes);
  const cppCompletedCount = useMemo(
    () => LEARNING_DAYS.filter(d => d.phase_id === 'P0' && completedIds.includes(d.id)).length,
    [completedIds]
  );

  const activeLegacy =
    !legacyLoading && !legacyError
      ? LEARNING_DAYS.find(day => day.phase_id === 'P0' && day.sequence_index === activeSequence)
      : undefined;

  const nextModule = trackModules.find(
    mod => !['evidence_logged', 'mastered'].includes(modulesProgress[mod.id]?.status ?? '')
  );

  const continueAction = useMemo(() => {
    if (preferences?.language === 'cpp' && activeLegacy) {
      return {
        label: `${cppCompletedCount > 0 ? 'Continue' : 'Start'} · ${activeLegacy.title}`,
        href: `/app/learn/${activeLegacy.phase_id}/${activeLegacy.id}`,
      };
    }
    if (nextModule) {
      const prefix =
        modulesProgress[nextModule.id]?.status === 'in_progress' || completedModulesCount > 0
          ? 'Continue'
          : 'Start';
      return {
        label: `${prefix} · ${nextModule.title}`,
        href: chapterHref(nextModule.id, preferences?.language),
      };
    }
    return {
      label: 'Continue · Algorithms practice',
      href: '/app/subjects/dsa',
    };
  }, [preferences?.language, activeLegacy, cppCompletedCount, nextModule, modulesProgress, completedModulesCount]);

  const selectedPath =
    preferences?.activePath === 'internship-30w'
      ? 'Internship preparation'
      : preferences?.activePath === 'placement'
        ? 'Placement preparation'
        : 'Foundations';

  const practiceCards = useMemo(() => {
    const items: Array<{ slug: string; title: string; count: string; subject: string }> = [
      {
        slug: 'dsa',
        title: 'Algorithms (DSA)',
        count: `${dsaSolvedCount} / 300 solved`,
        subject: 'dsa',
      },
      {
        slug: 'sql',
        title: 'SQL practice',
        count: `${sqlSolvedCount} / 50 solved`,
        subject: 'sql-dbms',
      },
      ...(preferences?.language === 'java'
        ? [
            { slug: 'java', title: 'Java fundamentals', count: '', subject: 'programming' },
            ...(preferences.backend === 'spring'
              ? [{ slug: 'spring', title: 'Java and Spring Boot', count: '', subject: 'backend' }]
              : [{ slug: 'fastapi', title: 'Python and FastAPI', count: '', subject: 'backend' }]),
          ]
        : [
            {
              slug: 'cpp',
              title: 'C++ foundations',
              count: `${cppCompletedCount} / 30 lessons`,
              subject: 'programming',
            },
            { slug: 'fastapi', title: 'Python and FastAPI', count: '', subject: 'backend' },
          ]),
      { slug: 'cs-core', title: 'Computer science', count: '', subject: 'cs-systems' },
      { slug: 'career', title: 'Interview preparation', count: '', subject: 'career' },
    ];
    return items;
  }, [preferences?.language, preferences?.backend, dsaSolvedCount, sqlSolvedCount, cppCompletedCount]);

  const supplementaryOutlines = useMemo(
    () => COURSE_GUIDES.filter(course => !GUIDED_COURSES.some(guided => guided.id === course.id)),
    []
  );

  return (
    <>
      <div className={styles.syllabus}>
        <header>
          <h1>Courses</h1>
          {v2Error ? (
            <p role="alert">Couldn’t load your progress. Refresh to try again.</p>
          ) : (
            !v2Loading && (
              <p>
                {showAllTracks ? 'All paths' : selectedPath} · {completedModulesCount} of{' '}
                {trackModules.length} modules complete
              </p>
            )
          )}
          {!v2Loading && !v2Error && trackModules.length > 0 &&
            <progress max={trackModules.length} value={completedModulesCount} data-complete={completedModulesCount === trackModules.length} aria-label="Modules completed" />}
          {!v2Loading && !v2Error && (
            <Link prefetch={false} href={continueAction.href} className="buttonPrimary">
              {continueAction.label}
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          )}
        </header>
        <CourseActions/>
        <div className={styles.searchRow}>
          <label className={styles.search}>
            <Search size={16} aria-hidden="true" />
            <input
              aria-label="Search courses"
              placeholder="Search topics"
              value={query}
              onChange={e => setQuery(e.target.value)}
            />
          </label>
          <label className={styles.trackToggle}>
            <input
              type="checkbox"
              checked={showAllTracks}
              onChange={e => setShowAllTracks(e.target.checked)}
            />
            Include other paths
          </label>
        </div>

        <section aria-label="Course modules in your path">
          {DOMAIN_GROUPS.map(group => {
            const chapterModules = trackModules.filter(group.matches);
            const items = filteredModules.filter(group.matches);
            if (!items.length) return null;
            const done = items.filter(item =>
              ['mastered', 'evidence_logged'].includes(modulesProgress[item.id]?.status)
            ).length;
            const firstIncomplete =
              filteredModules.find(
                item => !['mastered', 'evidence_logged'].includes(modulesProgress[item.id]?.status)
              ) ?? filteredModules[0];

            return (
              <details
                className={styles.chapter}
                data-course={group.id}
                key={group.id}
                open={Boolean(query.trim()) || (firstIncomplete ? group.matches(firstIncomplete) : false)}
              >
                <summary>
                  <CourseIcon subject={group.id} />
                  <strong>{group.title}</strong>
                  <span>
                    {done} / {items.length}
                  </span>
                  <ChevronDown size={18} aria-hidden="true" />
                </summary>
                {items.map(item => {
                  const record = modulesProgress[item.id];
                  const finished = ['mastered', 'evidence_logged'].includes(record?.status);
                  const statusText = finished
                    ? 'Done'
                    : record?.status === 'in_progress'
                      ? 'Resume'
                      : formatModuleDuration(item.estimatedMinutes, dailyBudget);
                  return (
                    <Link prefetch={false}
                      data-state={finished ? 'done' : record?.status}
                      key={item.id}
                      href={chapterHref(item.id, preferences?.language)}
                    >
                      {finished ? (
                        <CheckCircle2 size={18} aria-label="Complete" />
                      ) : (
                        <b>{String(chapterModules.indexOf(item) + 1).padStart(2, '0')}</b>
                      )}
                      <span>{item.title}</span>
                      <small>{statusText}</small>
                      <ArrowRight size={15} aria-hidden="true" />
                    </Link>
                  );
                })}
              </details>
            );
          })}
          {!filteredModules.length && (
            <p role="status">No matching topics. Try a shorter search or include other paths.</p>
          )}
        </section>

        <section className={styles.practiceSection} aria-labelledby="practice-subjects-heading">
          <div className={styles.sectionHeading}>
            <h2 id="practice-subjects-heading">Practice &amp; subject guides</h2>
            <span>DSA, SQL, and language references</span>
          </div>
          <div className={styles.practiceList}>
            {dsaLearnPreview && (
              <Link prefetch={false} data-course="dsa" href="/app/subjects/dsa/learn">
                <CourseIcon subject="dsa" />
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  Learn · DSA Course
                  <Star size={14} fill="currentColor" style={{ color: '#f59e0b', flexShrink: 0 }} aria-hidden="true" />
                </span>
                <small>44 chapters · 11 phases</small>
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
            )}
            {practiceCards.map(({ slug, title, count, subject }) => (
              <Link prefetch={false} key={slug} data-course={subject} href={`/app/subjects/${slug}`}>
                <CourseIcon subject={subject} />
                <span>{title}</span>
                {count && <small>{count}</small>}
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
            ))}
          </div>
        </section>

        {supplementaryOutlines.length > 0 && (
          <details className={styles.chapter}>
            <summary>
              <strong>Additional study outlines</strong>
              <span>{supplementaryOutlines.length} guides</span>
              <ChevronDown size={18} aria-hidden="true" />
            </summary>
            {supplementaryOutlines.map(course => {
              const targetSlug = course.id.toLowerCase();
              return (
                <Link prefetch={false} key={course.id} href={`/app/subjects/${targetSlug}`}>
                  <b>{course.symbol}</b>
                  <span>
                    {course.title} · {course.tagline}
                  </span>
                  <small>{course.topics.length} topic groups</small>
                  <ArrowUpRight size={15} aria-hidden="true" />
                </Link>
              );
            })}
            <div className={styles.outlineNotes}>
              {supplementaryOutlines.map(course => (
                <div key={`interest-${course.id}`} className={styles.outlineItem}>
                  <p>
                    <strong>{course.title}:</strong> {course.prerequisite}
                  </p>
                  <CourseInterest courseId={course.id} />
                </div>
              ))}
            </div>
          </details>
        )}
      </div>
    </>
  );
}

'use client';
import { useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { getDsaProblemsEnriched } from '@/lib/curriculum/problem-reader';
import { ProblemAttemptRow, SOLVED_STATES } from '@/components/courses/ProblemAttemptRow';
import { useV2Workspace } from '@/components/courses/useStudyLibrary';
import extras from '@/lib/practice/extras.json';
import { guideFor } from '@/lib/practice/pattern-links';
import { Notes, useBook } from '../notebook';
import s from '../Practice.module.scss';

const all = getDsaProblemsEnriched();
const patterns = [...new Set(all.map((p) => p.patternId).filter(Boolean))];
export default function Problems() {
  const params = useSearchParams();
  const { entries } = useBook();
  const { problemStates, refresh, loading, error } = useV2Workspace();
  const [query, set] = useState(params.get('problem') ?? '');
  const [difficulty, level] = useState('');
  const [pattern, group] = useState('');
  const [status, show] = useState('');
  const [limit, more] = useState(15);
  const supplemental = extras.filter(
    (p) =>
      !pattern &&
      !difficulty &&
      (!status || (status === 'saved' && entries['unit-' + p.id]?.pinned)) &&
      p.title.toLowerCase().includes(query.toLowerCase().replaceAll('-', ' ')),
  );
  const results = all.filter((p) => {
    const state = problemStates[p.providerKey]?.state ?? 'not_started';
    return (
      (!pattern || pattern === p.patternId) &&
      (!difficulty || p.difficulty === difficulty) &&
      (!status ||
        (status === 'saved'
          ? entries['problem-' + p.slug]?.pinned
          : status === 'solved'
            ? SOLVED_STATES.has(state)
            : state === status)) &&
      (p.slug === query ||
        p.displayTitle.toLowerCase().includes(query.toLowerCase().replaceAll('-', ' ')))
    );
  });
  if (loading) return <p>Loading problems…</p>;
  if (error) return <p role="alert">Unable to load attempts. Reload to retry.</p>;
  return (
    <>
      <h2>Problem finder</h2>
      <p>Log an attempt here or in your DSA course. Both views share your history.</p>
      <div className={s.row}>
        <input
          type="search"
          aria-label="Find a problem"
          placeholder="Search by title"
          value={query}
          onChange={(e) => set(e.target.value)}
        />
        <select aria-label="Pattern" value={pattern} onChange={(e) => group(e.target.value)}>
          <option value="">All patterns</option>
          {patterns.map((k) => (
            <option key={k} value={k!}>
              {k!.replace('pattern-', '').replaceAll('-', ' ')}
            </option>
          ))}
        </select>
        <select aria-label="Difficulty" value={difficulty} onChange={(e) => level(e.target.value)}>
          <option value="">All levels</option>
          {['easy', 'medium', 'hard'].map((k) => (
            <option key={k}>{k}</option>
          ))}
        </select>
        <select aria-label="Progress" value={status} onChange={(e) => show(e.target.value)}>
          <option value="">All progress</option>
          <option value="saved">Bookmarked</option>
          <option value="not_started">Unstarted</option>
          <option value="attempted">Attempted</option>
          <option value="needs_revision">Needs revision</option>
          <option value="solved">Solved</option>
        </select>
      </div>
      <p>
        {results.length} of {all.length} problems
      </p>
      {supplemental.length > 0 && (
        <details open={!!query || status === 'saved'}>
          <summary>
            Extra practice · {supplemental.length} checklists outside the course total
          </summary>
          {supplemental.map((p) => (
            <Link
              className={s.external}
              key={p.id}
              href={'/app/subjects/practice?track=extra&unit=' + p.id}
            >
              {p.title} →
            </Link>
          ))}
        </details>
      )}
      {results.slice(0, limit).map((p) => (
        <div key={p.slug} className={s.panel}>
          <ProblemAttemptRow problem={p} status={problemStates[p.providerKey]} onLogged={refresh} />
          {p.patternId && (
            <Link href={'/app/learn/module/' + p.patternId}>Study this pattern →</Link>
          )}
          <div className={s.row}>
            {p.patternId && guideFor(p.patternId) && (
              <Link
                className={s.external}
                href={'/app/subjects/practice?track=patterns&unit=' + guideFor(p.patternId)}
              >
                Related guide & labs →
              </Link>
            )}
            <Link
              className={s.external}
              href={'/app/subjects/practice/labs?mode=code&sample=problem-' + p.slug}
            >
              Open coding workspace →
            </Link>
          </div>
          <details open={params.get('problem') === p.slug}>
            <summary>{entries['problem-' + p.slug]?.pinned ? '★ ' : ''}Bookmark & notes</summary>
            <Notes
              id={'problem-' + p.slug}
              title={p.displayTitle}
              route={'/app/subjects/practice/problems?problem=' + p.slug}
            />
          </details>
        </div>
      ))}
      {results.length > limit && (
        <button className="buttonSecondary" onClick={() => more(limit + 15)}>
          Show more
        </button>
      )}
    </>
  );
}

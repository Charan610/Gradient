'use client';
import { formatDifficultyLabel } from '@/lib/curriculum/display';
import { useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { getDsaProblemsEnriched } from '@/lib/curriculum/problem-reader';
import { ProblemAttemptRow, problemTone, SOLVED_STATES } from '@/components/courses/ProblemAttemptRow';
import { useV2Workspace } from '@/components/courses/useStudyLibrary';
import extras from '@/lib/practice/extras.json';
import { guideFor } from '@/lib/practice/pattern-links';
import { Notes, useBook } from '../notebook';
import s from '../Practice.module.scss';

const all = getDsaProblemsEnriched();
const patterns = [...new Set(all.map((p) => p.patternId).filter(Boolean))];
export default function Problems() {
  const params = useSearchParams();
  return <Bank key={params.toString()} />;
}
function Bank() {
  const params = useSearchParams();
  const { entries } = useBook();
  const { problemStates, refresh, loading, error } = useV2Workspace();
  const [query, set] = useState(params.get('problem') ?? '');
  const [difficulty, level] = useState('');
  const [pattern, group] = useState(patterns.find((p) => p === params.get('pattern')) ?? '');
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
      <h1>Problem bank</h1>
      <p>Choose a problem to see resources, record an attempt or open the code tracer.</p>
      <div className={s.row + ' ' + s.filters}>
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
            <option key={k} value={k}>{formatDifficultyLabel(k)}</option>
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
      <div className={s.tally}>
        <span role="status">
          {results.length} of {all.length} problems
        </span>
        {(query || difficulty || pattern || status) && (
          <button
            className="buttonTertiary"
            onClick={() => {
              set('');
              level('');
              group('');
              show('');
            }}
          >
            Clear filters
          </button>
        )}
      </div>
      {(query || status === 'saved') && supplemental.length > 0 && (
        <details open={!!query || status === 'saved'}>
          <summary>
            Extra practice · {supplemental.length} checklists outside the course total
          </summary>
          {supplemental.map((p) => (
            <Link className={s.external} key={p.id} href={'/app/problems/extra?unit=' + p.id}>
              {p.title} →
            </Link>
          ))}
        </details>
      )}
      {!results.length && !supplemental.length && (
        <p role="status">No matching problems. Try a different title or clear the filters.</p>
      )}
      {results.slice(0, limit).map((p) => {
        const draft = (['cpp', 'python'] as const)
          .map(lang => ({ lang, entry: entries['code-' + lang + '-problem-' + p.slug] }))
          .filter(({ entry }) => entry?.code !== undefined)
          .sort((a, b) => b.entry.updated - a.entry.updated)[0];
        return (
        <details key={p.slug} className={s.problem} open={params.get('problem') === p.slug}>
          <summary>
            <span className={s.order}>{p.sheetOrder}</span>
            <span>
              <strong>
                {entries['problem-' + p.slug]?.pinned ? '★ ' : ''}
                {p.displayTitle}
              </strong>
              <small>{p.patternId?.replace('pattern-', '').replaceAll('-', ' ')}</small>
            </span>
            <span data-difficulty={p.difficulty}>{p.difficulty}</span>
            <span data-tone-state={problemTone(problemStates[p.providerKey]?.state)}>
              {(problemStates[p.providerKey]?.state ?? 'not_started').replaceAll('_', ' ')}
            </span>
          </summary>
          <div className={s.problemDetail}>
            <ProblemAttemptRow
              problem={p}
              status={problemStates[p.providerKey]}
              onLogged={refresh}
            />
            <div className={s.row}>
              {p.patternId && (
                <Link className={s.external} href={'/app/learn/module/' + p.patternId}>
                  Study this pattern →
                </Link>
              )}
              {p.patternId && guideFor(p.patternId) && (
                <Link
                  className={s.external}
                  href={'/app/problems/patterns?unit=' + guideFor(p.patternId)}
                >
                  Related guide & labs →
                </Link>
              )}
              <Link
                className={s.external}
                href={'/app/labs?mode=code&sample=problem-' + p.slug + (draft ? '&lang=' + draft.lang : '')}
              >
                {draft ? `Resume ${draft.lang === 'python' ? 'Python' : 'C++'} draft →` : 'Open coding workspace →'}
              </Link>
            </div>
            <details open={params.get('problem') === p.slug}>
              <summary>{entries['problem-' + p.slug]?.pinned ? '★ ' : ''}Bookmark & notes</summary>
              <Notes
                id={'problem-' + p.slug}
                title={p.displayTitle}
                route={'/app/problems?problem=' + p.slug}
              />
            </details>
          </div>
        </details>
        );
      })}
      {results.length > limit && (
        <button className="buttonSecondary" onClick={() => more(limit + 15)}>
          Show more
        </button>
      )}
    </>
  );
}

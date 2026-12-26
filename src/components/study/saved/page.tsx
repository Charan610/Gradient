'use client';
import { canonicalRoute } from '@/lib/practice/routes';
import Link from 'next/link';
import { useState } from 'react';
import { useBook } from '../notebook';
import s from '../Practice.module.scss';
export default function Saved() {
  const { entries, save } = useBook();
  const [query, set] = useState('');
  const kinds: Record<string, string> = {
    unit: 'Study notes',
    lab: 'Lab sessions',
    system: 'Simulations',
    code: 'Code drafts',
    problem: 'Problems',
    quiz: 'Quiz results',
  };
  const [kind, choose] = useState('');
  const [only, filter] = useState(false);
  const items = Object.entries(entries)
    .filter(
      ([id, e]) =>
        (!kind || id.startsWith(kind + '-')) &&
        e.route &&
        (!only || e.pinned) &&
        [e.title, e.note].join(' ').toLowerCase().includes(query.toLowerCase()),
    )
    .sort((a, b) => b[1].updated - a[1].updated);
  return (
    <>
      <h1>Notebook</h1>
      <p>Recent work appears first. Notes and code saved here are included in your study backup.</p>
      <div className={s.row}>
        <input
          type="search"
          aria-label="Search notes"
          value={query}
          placeholder="Search notes"
          onChange={(e) => set(e.target.value)}
        />
        <select aria-label="Entry type" value={kind} onChange={(e) => choose(e.target.value)}>
          <option value="">All entries</option>
          {Object.entries(kinds).map(([key, name]) => (
            <option key={key} value={key}>
              {name}
            </option>
          ))}
        </select>
        <label>
          <input type="checkbox" checked={only} onChange={(e) => filter(e.target.checked)} />
          Bookmarks only
        </label>
      </div>
      {!items.length && (
        <div className={s.panel}>
          <h2>{query || only || kind ? 'No matching entries' : 'Save your first note'}</h2>
          <p>Bookmark a problem, add a note to a study plan or save a lab session.</p>
          <div className={s.row}>
            <Link className="buttonSecondary" href="/app/plans">
              Study plans
            </Link>
            <Link className="buttonSecondary" href="/app/labs">
              Visual labs
            </Link>
          </div>
        </div>
      )}
      {items.map(([id, e]) => (
        <article key={id} className={s.panel}>
          <div>
            <small>
              {kinds[id.split('-')[0]]} {id.startsWith('quiz-') && ' · ' + e.score + ' correct'}
            </small>
          </div>
          <Link href={canonicalRoute(e.route!)}>
            {e.pinned ? '★ ' : ''}
            {e.title} →
          </Link>
          <p style={{ whiteSpace: 'pre-wrap' }}>{e.note}</p>
          <div className={s.row}>
            <small>{new Date(e.updated).toLocaleString()}</small>
            <button
              className="buttonTertiary"
              onClick={() => {
                if (confirm('Remove this entry, including its saved notes and session?'))
                  void save(id);
              }}
            >
              Remove
            </button>
          </div>
        </article>
      ))}
    </>
  );
}

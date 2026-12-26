'use client';
import Link from 'next/link';
import { useState } from 'react';
import { useBook } from '../notebook';
import s from '../Practice.module.scss';
export default function Saved() {
  const { entries, save } = useBook();
  const [query, set] = useState('');
  const [only, filter] = useState(false);
  const items = Object.entries(entries)
    .filter(
      ([, e]) =>
        e.route &&
        (!only || e.pinned) &&
        [e.title, e.note].join(' ').toLowerCase().includes(query.toLowerCase()),
    )
    .sort((a, b) => b[1].updated - a[1].updated);
  return (
    <>
      <h2>Notebook</h2>
      <p>Recent work appears first. Notes and code saved here are included in your study backup.</p>
      <div className={s.row}>
        <input
          type="search"
          aria-label="Search notes"
          value={query}
          placeholder="Search notes"
          onChange={(e) => set(e.target.value)}
        />
        <label>
          <input type="checkbox" checked={only} onChange={(e) => filter(e.target.checked)} />
          Bookmarks only
        </label>
      </div>
      {!items.length && <p>No matching entries. Bookmark a lesson or save your work in a lab.</p>}
      {items.map(([id, e]) => (
        <article key={id} className={s.panel}>
          <Link href={e.route!}>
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

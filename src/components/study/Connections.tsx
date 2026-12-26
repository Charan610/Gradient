'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import {
  ArrowUpRight,
  NotebookPen,
  Layers,
  SquareCode,
  PanelsTopLeft,
  CalendarDays,
  Library,
  ChartNoAxesColumn,
  BookOpen,
  Map,
  FolderKanban,
  type LucideIcon,
} from 'lucide-react';
import { notebook, type Notebook } from '@/lib/practice/notebook';
import { practiceProgress } from '@/lib/practice/progress';
import { canonicalRoute } from '@/lib/practice/routes';
import { isWorkspaceStorageEventKey } from '@/lib/account/workspace';
import s from './Connections.module.scss';

type Action = [string, string, string, LucideIcon];
function Actions({ items }: { items: Action[] }) {
  return (
    <div className={s.actions}>
      {items.map(([title, detail, url, Icon]) => (
        <Link key={url} href={url} prefetch={false}>
          <span className={s.symbol}>
            <Icon size={20} aria-hidden />
          </span>
          <span>
            <strong>{title}</strong>
            <small>{detail}</small>
          </span>
          <ArrowUpRight size={15} aria-hidden />
        </Link>
      ))}
    </div>
  );
}

export function CourseActions() {
  return (
    <Actions
      items={[
        ['Study plans', 'DSA, backend & CS', '/app/plans', CalendarDays],
        ['Roadmap', 'Your learning sequence', '/app/roadmap', Map],
        ['Resources', 'References & tools', '/app/resources', Library],
      ]}
    />
  );
}
function useSaved() {
  const [data, set] = useState<{ entries: Notebook; checks: number }>();
  useEffect(() => {
    let active = true;
    const refresh = () =>
      Promise.all([notebook(), practiceProgress()])
        .then(([entries, checks]) => {
          if (active) set({ entries, checks: Object.keys(checks).length });
        })
        .catch(() => {
          if (active) set(undefined);
        });
    const sync = (e: StorageEvent) => {
      if (isWorkspaceStorageEventKey(e.key)) void refresh();
    };
    void refresh();
    window.addEventListener('storage', sync);
    return () => {
      active = false;
      window.removeEventListener('storage', sync);
    };
  }, []);
  return data;
}

export function TodayActions({ due }: { due: number }) {
  const saved = useSaved();
  const recent = Object.entries(saved?.entries ?? {})
    .filter(([, e]) => e.route && e.title)
    .sort((a, b) => b[1].updated - a[1].updated)
    .slice(0, 3);
  return (
    <section className={s.block}>
      <div className={s.heading}>
        <h2>Study tools</h2>
        <Link href="/app/insights">
          View progress <ChartNoAxesColumn size={16} aria-hidden />
        </Link>
      </div>
      <Actions
        items={[
          ['Solve a problem', 'Filter by topic or level', '/app/problems', SquareCode],
          ['Visual labs', 'Trace code or algorithms', '/app/labs', PanelsTopLeft],
          due
            ? ['Review queue', due + ' ready for review', '/app/review', BookOpen]
            : ['Flashcards', 'Test your recall', '/app/flashcards', Layers],
        ]}
      />
      {recent.length > 0 && (
        <>
          <div className={s.heading}>
            <h2>Recently saved</h2>
            <Link href="/app/notebook">
              All notes <NotebookPen size={16} aria-hidden />
            </Link>
          </div>
          {recent.map(([id, item]) => (
            <Link key={id} href={canonicalRoute(item.route!)} className={s.recent}>
              <span>{item.title}</span>
              <small>{new Date(item.updated).toLocaleDateString()}</small>
              <ArrowUpRight size={16} aria-hidden />
            </Link>
          ))}
        </>
      )}
    </section>
  );
}

export function StudyStats() {
  const saved = useSaved();
  if (!saved) return null;
  const records = Object.entries(saved.entries);
  const learned = records.filter(([id, e]) => id.startsWith('card-') && e.score === 1).length;
  const sessions = records.filter(
    ([id, e]) => /^(lab|system|code)-/.test(id) && e.step !== undefined,
  ).length;
  return (
    <section className={s.block}>
      <div className={s.heading}>
        <h2>Independent study</h2>
      </div>
      <Actions
        items={[
          [String(saved.checks), 'Checklist items done', '/app/plans', CalendarDays],
          [String(learned), 'Flashcards learned', '/app/flashcards', Layers],
          [String(sessions), 'Saved lab sessions', '/app/notebook', FolderKanban],
        ]}
      />
    </section>
  );
}

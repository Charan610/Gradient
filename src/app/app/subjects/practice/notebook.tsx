'use client';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { notebook, type Notebook, type Patch } from '@/lib/practice/notebook';
import { isWorkspaceStorageEventKey } from '@/lib/account/workspace';
import s from './Practice.module.scss';

const Context = createContext<{
  entries: Notebook;
  save: (id: string, patch?: Patch) => Promise<boolean>;
} | null>(null);
export function useBook() {
  return useContext(Context)!;
}
export function BookProvider({ children }: { children: ReactNode }) {
  const [entries, set] = useState<Notebook>();
  const [error, report] = useState('');
  useEffect(() => {
    let live = true;
    function load() {
      notebook()
        .then((data) => {
          if (live) set(data);
        })
        .catch(() => report('Cannot read this workspace. Reload and check browser storage.'));
    }
    function sync(e: StorageEvent) {
      if (isWorkspaceStorageEventKey(e.key)) load();
    }
    load();
    window.addEventListener('storage', sync);
    return () => {
      live = false;
      window.removeEventListener('storage', sync);
    };
  }, []);
  async function save(id: string, patch?: Patch) {
    try {
      set(await notebook(id, patch));
      report('');
      return true;
    } catch (error) {
      report(
        error instanceof Error &&
          ['Notebook full', 'Remove credentials before saving'].includes(error.message)
          ? error.message
          : 'Could not save. Check available browser storage and your workspace.',
      );
      return false;
    }
  }
  return (
    <Context.Provider value={{ entries: entries ?? {}, save }}>
      {error && <p role="alert">{error}</p>}
      {entries ? children : !error && <p>Opening your practice library…</p>}
    </Context.Provider>
  );
}
export function Notes({
  id,
  title,
  route,
  session,
}: {
  id: string;
  title: string;
  route: string;
  session?: Patch;
}) {
  const { entries, save } = useBook();
  const item = entries[id];
  const [draft, edit] = useState<string>();
  const [saved, set] = useState(false);
  const sessionKey = JSON.stringify(session);
  useEffect(() => set(false), [sessionKey]);
  const [busy, wait] = useState(false);
  async function write(patch: Patch) {
    wait(true);
    const ok = await save(id, { title, route, ...patch });
    wait(false);
    return ok;
  }
  return (
    <div className={s.notes}>
      <button
        className="buttonSecondary"
        aria-pressed={!!item?.pinned}
        disabled={busy}
        onClick={() => write({ pinned: !item?.pinned })}
      >
        {item?.pinned ? 'Remove bookmark' : 'Bookmark'}
      </button>
      <textarea
        aria-label={'Notes for ' + title}
        rows={3}
        disabled={busy}
        placeholder="What did you learn? Add an example or a link to your work."
        maxLength={3000}
        value={draft ?? item?.note ?? ''}
        onChange={(e) => {
          edit(e.target.value);
          set(false);
        }}
      />
      <button
        className="buttonSecondary"
        disabled={busy}
        onClick={async () => {
          if (await write({ ...session, note: draft ?? item?.note ?? '' })) {
            set(true);
            edit(undefined);
          }
        }}
      >
        {session ? 'Save session' : 'Save note'}
      </button>
      <span role="status">{saved ? 'Saved to notebook' : ''}</span>
    </div>
  );
}

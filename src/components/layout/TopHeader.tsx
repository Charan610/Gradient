'use client';
import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X, Search, Moon, Sun, NotebookPen } from 'lucide-react';
import { BrandMark } from '@/components/ui/BrandMark';
import { useTheme } from '@/components/context/ThemeContext';
import { SidebarNavigation } from './SidebarNavigation';
import { Focus } from './Focus';
import s from './AppShell.module.scss';

const CommandPalette = React.lazy(async () => ({
  default: (await import('@/components/ui/CommandPalette')).CommandPalette,
}));
export function TopHeader({ userAlias = 'Student Engineer' }: { userAlias?: string }) {
  const [shortcut, setShortcut] = useState('Ctrl K');
  useEffect(() => {
    if (/Mac|iPhone|iPad/.test(navigator.platform)) setShortcut('⌘ K');
  }, []);
  const [search, open] = useState(false);
  const drawer = useRef<HTMLDialogElement>(null);
  const { theme, toggleTheme } = useTheme();
  const path = usePathname();
  useEffect(() => {
    drawer.current?.close();
    open(false);
  }, [path]);
  useEffect(() => {
    function key(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        drawer.current?.close();
        open((v) => !v);
      }
    }
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, []);
  return (
    <>
      <header className={s.top}>
        <button
          type="button"
          aria-label="Open navigation"
          aria-haspopup="dialog"
          className={s.mobile}
          onClick={() => drawer.current?.showModal()}
        >
          <Menu size={21} />
        </button>
        <Link href="/app/today" aria-label="Gradient home" className={s.mobile}>
          <BrandMark />
        </Link>
        <button
          className={s.search}
          onClick={() => open(true)}
          aria-label="Search Gradient"
          aria-keyshortcuts="Control+K Meta+K"
        >
          <Search size={18} />
          <span>Search lessons, problems and tools</span>
          <kbd>{shortcut}</kbd>
        </button>
        <Focus />
        <Link href="/app/notebook" className={s.mobile} aria-label="Notebook">
          <NotebookPen size={19} />
        </Link>
        <button aria-label={theme === 'dark' ? 'Light mode' : 'Dark mode'} onClick={toggleTheme}>
          {theme === 'dark' ? <Sun size={19} /> : <Moon size={19} />}
        </button>
        <Link className={s.account} href="/app/settings" aria-label={'Settings for ' + userAlias}>
          <span>{userAlias.trim().slice(0, 1).toUpperCase() || 'G'}</span>
        </Link>
      </header>
      <dialog
        className={s.drawer}
        aria-label="Navigation"
        ref={drawer}
        onClick={(e) => {
          if (e.target === e.currentTarget) drawer.current?.close();
        }}
      >
        <button aria-label="Close navigation" onClick={() => drawer.current?.close()}>
          <X size={21} />
        </button>
        <SidebarNavigation close={() => drawer.current?.close()} />
      </dialog>
      {search && (
        <React.Suspense fallback={<span role="status">Opening search…</span>}>
          <CommandPalette isOpen onClose={() => open(false)} />
        </React.Suspense>
      )}
    </>
  );
}

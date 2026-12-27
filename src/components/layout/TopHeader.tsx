'use client';
import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { MoreVertical, X, Search, Moon, Sun, NotebookPen } from 'lucide-react';
import { BrandMark } from '@/components/ui/BrandMark';
import { useTheme } from '@/components/context/ThemeContext';
import { SidebarNavigation } from './SidebarNavigation';
import { Focus } from './Focus';
import s from './AppShell.module.scss';

const CommandPalette = React.lazy(async () => ({
  default: (await import('@/components/ui/CommandPalette')).CommandPalette,
}));

export function TopHeader({
  userAlias = 'Student Engineer',
  sidebarOpen = true,
  onToggleSidebar,
}: {
  userAlias?: string;
  sidebarOpen?: boolean;
  onToggleSidebar?: () => void;
}) {
  const [shortcut, setShortcut] = useState('Ctrl K');
  useEffect(() => {
    if (/Mac|iPhone|iPad/.test(navigator.platform)) setShortcut('⌘ K');
  }, []);
  const [search, open] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const drawer = useRef<HTMLDialogElement>(null);
  const { theme, toggleTheme } = useTheme();
  const path = usePathname();

  const closeDrawer = () => {
    if (drawer.current?.open) drawer.current.close();
    setDrawerOpen(false);
  };

  const handleTogglePanel = () => {
    if (typeof window !== 'undefined' && window.matchMedia('(min-width: 1024px)').matches) {
      onToggleSidebar?.();
      return;
    }
    if (drawer.current?.open) {
      closeDrawer();
    } else {
      drawer.current?.showModal();
      setDrawerOpen(true);
    }
  };

  useEffect(() => {
    if (drawer.current?.open) drawer.current.close();
    setDrawerOpen(false);
    open(false);
  }, [path]);

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const onResize = () => {
      if (mq.matches && drawer.current?.open) {
        drawer.current.close();
        setDrawerOpen(false);
      }
    };
    mq.addEventListener('change', onResize);
    return () => mq.removeEventListener('change', onResize);
  }, []);

  useEffect(() => {
    function key(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        closeDrawer();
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
          aria-label={sidebarOpen || drawerOpen ? 'Close navigation panel' : 'Open navigation panel'}
          aria-expanded={drawerOpen || sidebarOpen}
          aria-controls="workspace-sidebar"
          title={sidebarOpen || drawerOpen ? 'Close left panel' : 'Open left panel'}
          className={s.panelToggle}
          data-open={drawerOpen || sidebarOpen ? 'true' : 'false'}
          onClick={handleTogglePanel}
        >
          <MoreVertical size={20} aria-hidden="true" />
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
        onClose={() => setDrawerOpen(false)}
        onClick={(e) => {
          if (e.target === e.currentTarget) closeDrawer();
        }}
      >
        <button aria-label="Close navigation panel" onClick={closeDrawer}>
          <X size={21} aria-hidden="true" />
        </button>
        <SidebarNavigation close={closeDrawer} />
      </dialog>
      {search && (
        <React.Suspense fallback={<span role="status">Opening search…</span>}>
          <CommandPalette isOpen onClose={() => open(false)} />
        </React.Suspense>
      )}
    </>
  );
}

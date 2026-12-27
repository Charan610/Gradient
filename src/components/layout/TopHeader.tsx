'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import clsx from 'clsx';
import {
  Search,
  Compass,
  BookOpen,
  Layers,
  BarChart2,
  Briefcase,
  Map,
  RotateCcw,
  FolderGit2,
  Library,
  Settings,
  Moon,
  Sun
} from 'lucide-react';
import { BrandMark } from '@/components/ui/BrandMark';
import { useTheme } from '@/components/context/ThemeContext';
import { useDsaLearnPreviewFlag } from '@/components/dsa-learn/useDsaLearnPreviewFlag';

import { WORKSPACE_NAV, workspaceGroup } from './workspace-navigation';
import styles from './TopHeader.module.scss';

const CommandPalette = React.lazy(async () => {
  const { CommandPalette } = await import('@/components/ui/CommandPalette');
  return { default: CommandPalette };
});

interface TopHeaderProps {
  userAlias?: string;
  semester?: string;
}

const TAB_ICONS = [Compass, BookOpen, Layers, BarChart2, Briefcase] as const;

const PRIMARY_TABS = WORKSPACE_NAV.map((item, idx) => ({
  ...item,
  icon: TAB_ICONS[idx],
}));

export function TopHeader({
  userAlias = 'Student Engineer',
  semester = '2-2'
}: TopHeaderProps) {
  const pathname = usePathname();
  const [isPaletteOpen, setPaletteOpen] = useState(false);
  const [isMenuOpen, setMenuOpen] = useState(false);
  const { enabled: dsaLearnEnabled } = useDsaLearnPreviewFlag();
  const { theme, toggleTheme } = useTheme();
  const visibleTabs = PRIMARY_TABS.filter(tab => tab.group !== 'dsa' || dsaLearnEnabled);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setPaletteOpen(open => !open);
      }
      if (event.key === 'Escape' && isMenuOpen) {
        setMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isMenuOpen]);

  // Click outside to close dropdown menu
  useEffect(() => {
    if (!isMenuOpen) return;
    const onClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node) &&
        !menuButtonRef.current?.contains(event.target as Node)
      ) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, [isMenuOpen]);

  const currentGroup = workspaceGroup(pathname);

  return (
    <>
      <header className={styles.header}>
        <Link prefetch={false} href="/app/today" className={styles.wordmark}><BrandMark/>Gradient</Link>
        <div className={styles.rightArea}>
          <button
            type="button"
            onClick={() => setPaletteOpen(true)}
            className={styles.searchButton}
            title="Search your library"
            aria-label="Search your library"
            aria-keyshortcuts="Control+K Meta+K"
          >
            <Search size={15} aria-hidden="true" />
            <span>Search</span>
            <kbd aria-hidden="true" className={styles.kbdShortcut}>⌘ K</kbd>
          </button>

          {/* Top-Right Unified Capsule with Brand, Tabs (Home, Learn, Progress, Career) and 3-Line Menu */}
          <div className={styles.brandCapsule}>
            <nav className={styles.capsuleTabs} aria-label="Main navigation">
              {visibleTabs.map(tab => {
                const Icon = tab.icon;
                const isActive = currentGroup === tab.group;
                return (
                  <Link prefetch={false}
                    key={tab.href}
                    href={tab.href}
                    aria-current={isActive ? 'page' : undefined}
                    className={clsx(styles.capsuleTab, isActive && styles.activeTab)}
                  >
                    <Icon size={14} className={styles.tabIcon} aria-hidden="true" strokeWidth={1.8} />
                    <span>{tab.label}</span>
                  </Link>
                );
              })}
            </nav>

            <span className={styles.capsuleDivider} aria-hidden="true" />

            <button
              type="button"
              ref={menuButtonRef}
              className={styles.capsuleMenuBtn}
              onClick={() => setMenuOpen(open => !open)}
              aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={isMenuOpen}
              data-open={isMenuOpen}
            >
              <span className={styles.menuLine} />
              <span className={styles.menuLine} />
              <span className={styles.menuLine} />
            </button>
          </div>

          {/* Sleek Dropdown Navigation Menu */}
          {isMenuOpen && (
            <div ref={dropdownRef} className={styles.dropdownMenu} role="menu" aria-label="Quick navigation">
              {/* User Identity Header */}
              <div className={styles.dropdownUserCard}>
                <div className={styles.dropdownUserAlias}>{userAlias}</div>
                <div className={styles.dropdownUserSemester}>Semester {semester} · Saved on this device</div>
              </div>

              <div className={styles.menuDivider} aria-hidden="true" />

              {/* Core Tabs: Home, Learn, Progress, Career */}
              <div className={styles.dropdownSectionLabel}>Workspace</div>
              {visibleTabs.map(tab => {
                const Icon = tab.icon;
                const isActive = currentGroup === tab.group;
                return (
                  <Link prefetch={false}
                    key={tab.href}
                    href={tab.href}
                    onClick={() => setMenuOpen(false)}
                    role="menuitem"
                    aria-current={isActive ? 'page' : undefined}
                    className={clsx(styles.dropdownItem, isActive && styles.activeDropdownItem)}
                  >
                    <Icon size={15} aria-hidden="true" />
                    <span>{tab.label}</span>
                  </Link>
                );
              })}

              <div className={styles.menuDivider} aria-hidden="true" />

              <div className={styles.dropdownSectionLabel}>Curriculum & Projects</div>
              {dsaLearnEnabled && (
                <Link prefetch={false} href="/app/subjects/dsa/learn?view=roadmap" onClick={() => setMenuOpen(false)} role="menuitem" className={styles.dropdownItem}>
                  <Layers size={15} aria-hidden="true" />
                  <span>DSA Roadmap (44 Chapters)</span>
                </Link>
              )}
              <Link prefetch={false} href="/app/roadmap" onClick={() => setMenuOpen(false)} role="menuitem" className={styles.dropdownItem}>
                <Map size={15} aria-hidden="true" />
                <span>Roadmap</span>
              </Link>
              <Link prefetch={false} href="/app/review" onClick={() => setMenuOpen(false)} role="menuitem" className={styles.dropdownItem}>
                <RotateCcw size={15} aria-hidden="true" />
                <span>Practice Recall</span>
              </Link>
              <Link prefetch={false} href="/app/projects" onClick={() => setMenuOpen(false)} role="menuitem" className={styles.dropdownItem}>
                <FolderGit2 size={15} aria-hidden="true" />
                <span>Projects</span>
              </Link>
              <Link prefetch={false} href="/app/resources" onClick={() => setMenuOpen(false)} role="menuitem" className={styles.dropdownItem}>
                <Library size={15} aria-hidden="true" />
                <span>Resources</span>
              </Link>

              <div className={styles.menuDivider} aria-hidden="true" />

              <Link prefetch={false} href="/app/settings" onClick={() => setMenuOpen(false)} role="menuitem" className={styles.dropdownItem}>
                <Settings size={15} aria-hidden="true" />
                <span>Profile & settings</span>
              </Link>

              <button
                type="button"
                className={styles.dropdownItem}
                onClick={() => {
                  toggleTheme();
                  setMenuOpen(false);
                }}
                role="menuitem"
              >
                {theme === 'dark' ? <Sun size={15} aria-hidden="true" /> : <Moon size={15} aria-hidden="true" />}
                <span>{theme === 'dark' ? 'Light mode' : 'Dark mode'}</span>
              </button>

              <button
                type="button"
                className={styles.dropdownItem}
                onClick={() => {
                  setPaletteOpen(true);
                  setMenuOpen(false);
                }}
                role="menuitem"
              >
                <Search size={15} aria-hidden="true" />
                <span>Quick search (⌘K)</span>
              </button>
            </div>
          )}
        </div>
      </header>

      {isPaletteOpen && (
        <React.Suspense fallback={<span role="status">Loading search…</span>}>
          <CommandPalette isOpen onClose={() => setPaletteOpen(false)} />
        </React.Suspense>
      )}
    </>
  );
}

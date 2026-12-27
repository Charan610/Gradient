'use client';

import React, { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { MobileTabBar } from './MobileTabBar';
import { WorkspaceLinks } from './WorkspaceLinks';
import { SidebarNavigation } from './SidebarNavigation';
import { TopHeader } from './TopHeader';
import { ProgressRepository } from '@/lib/db/progress-repository';
import { UserProfile } from '@/lib/db/types';
import styles from './AppShell.module.scss';

const SIDEBAR_STORAGE_KEY = 'gradient_sidebar_open';

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isWideDsaReader = pathname.startsWith('/app/subjects/dsa/learn');
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(SIDEBAR_STORAGE_KEY);
      if (saved === '0') setSidebarOpen(false);
    } catch {
      // Ignore storage access errors.
    }
  }, []);

  const handleToggleSidebar = () => {
    setSidebarOpen((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(SIDEBAR_STORAGE_KEY, next ? '1' : '0');
      } catch {
        // Ignore storage access errors.
      }
      return next;
    });
  };

  useEffect(() => {
    const refresh = () => {
      ProgressRepository.getProfile()
        .then((p) => setProfile(p))
        .catch(() => setProfile(null));
    };
    refresh();
    window.addEventListener('foundation-progress', refresh);
    return () => window.removeEventListener('foundation-progress', refresh);
  }, []);

  return (
    <div className={styles.shellContainer}>
      <a href="#workspace-content" className={styles.skipLink}>
        Skip to content
      </a>
      <aside
        id="workspace-sidebar"
        className={styles.sidebar}
        data-collapsed={!sidebarOpen ? 'true' : undefined}
        aria-hidden={!sidebarOpen}
      >
        <SidebarNavigation />
      </aside>
      <div className={styles.mainWrapper}>
        <TopHeader
          userAlias={profile?.alias}
          sidebarOpen={sidebarOpen}
          onToggleSidebar={handleToggleSidebar}
        />
        <main
          tabIndex={-1}
          id="workspace-content"
          className={styles.contentContainer}
          data-wide-reader={isWideDsaReader ? 'true' : undefined}
        >
          <WorkspaceLinks />
          {children}
        </main>
      </div>
      <MobileTabBar />
    </div>
  );
}

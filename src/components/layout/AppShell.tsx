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

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isWideDsaReader = pathname.startsWith('/app/subjects/dsa/learn');
  const [profile, setProfile] = useState<UserProfile | null>(null);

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
      <aside className={styles.sidebar}>
        <SidebarNavigation />
      </aside>
      <div className={styles.mainWrapper}>
        <TopHeader userAlias={profile?.alias} />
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

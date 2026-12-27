'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Compass, BookOpen, Layers, BarChart2, Briefcase, User } from 'lucide-react';
import { useDsaLearnPreviewFlag } from '@/components/dsa-learn/useDsaLearnPreviewFlag';
import styles from './MobileTabBar.module.scss';
import clsx from 'clsx';
import { WORKSPACE_NAV, workspaceGroup } from './workspace-navigation';

export function MobileTabBar() {
  const pathname = usePathname();
  const { enabled: dsaLearnEnabled } = useDsaLearnPreviewFlag();

  const tabs = [
    ...WORKSPACE_NAV.map((item, index) => ({
      ...item,
      label: item.group === 'dsa' ? 'DSA' : item.label,
      icon: [Compass, BookOpen, Layers, BarChart2, Briefcase][index],
    })).filter(item => item.group !== 'dsa' || dsaLearnEnabled),
    { label: 'You', href: '/app/settings', group: 'profile', icon: User }
  ];

  return (
    <nav className={styles.mobileBar} aria-label="Mobile Bottom Navigation">
      {tabs.map(tab => {
        const Icon = tab.icon;
        const isActive =
          workspaceGroup(pathname) === tab.group;
        return (
          <Link prefetch={false}
            key={tab.href}
            href={tab.href}
            aria-current={isActive ? 'page' : undefined}
            className={clsx(styles.tabItem, isActive && styles.active)}
          >
            <Icon className={styles.tabIcon} aria-hidden="true" strokeWidth={1.7} />
            <span>{tab.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}

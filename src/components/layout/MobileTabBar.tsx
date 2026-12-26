'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { activePage, sections, mobileTabs } from './workspace-navigation';
import styles from './MobileTabBar.module.scss';
export function MobileTabBar() {
  const current = activePage(usePathname());
  const group = sections.findIndex((s) => s.links.some((item) => item.href === current));
  return (
    <nav className={styles.mobileBar} aria-label="Primary">
      {mobileTabs.map(({ label, href, icon: Icon }, i) => (
        <Link
          prefetch={false}
          href={href}
          key={href}
          aria-current={i === group ? 'page' : undefined}
          className={styles.tabItem + ' ' + (i === group ? styles.active : '')}
        >
          <Icon className={styles.tabIcon} aria-hidden />
          <span>{label}</span>
        </Link>
      ))}
    </nav>
  );
}

'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { WORKSPACE_LINKS, workspaceGroup } from './workspace-navigation';
import { isDsaLearnPreviewEnabled } from '@/lib/feature-flags';
import styles from './WorkspaceLinks.module.scss';

export function WorkspaceLinks() {
  const pathname = usePathname();
  const group = workspaceGroup(pathname);
  if (
    pathname.startsWith('/app/learn/') ||
    (pathname.startsWith('/app/subjects/dsa/learn') && isDsaLearnPreviewEnabled()) ||
    group === 'home' ||
    group === 'profile'
  ) {
    return null;
  }

  return (
    <nav className={styles.links} aria-label={`${group} navigation`}>
      {WORKSPACE_LINKS[group].map(link => {
        const isActive =
          pathname === link.href ||
          (link.href !== '/app/career' && pathname.startsWith(`${link.href}/`));
        return (
          <Link prefetch={false}
            key={link.href}
            href={link.href}
            aria-current={isActive ? 'page' : undefined}
          >
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}

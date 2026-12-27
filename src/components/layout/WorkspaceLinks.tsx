'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { WORKSPACE_LINKS, workspaceGroup } from './workspace-navigation';
import { useDsaLearnPreviewFlag } from '@/components/dsa-learn/useDsaLearnPreviewFlag';
import styles from './WorkspaceLinks.module.scss';

export function WorkspaceLinks() {
  const pathname = usePathname();
  const { enabled: dsaLearnEnabled } = useDsaLearnPreviewFlag();
  const group = workspaceGroup(pathname);
  if (
    pathname.startsWith('/app/learn/') ||
    pathname.startsWith('/app/subjects/dsa/learn') ||
    group === 'dsa' ||
    group === 'home' ||
    group === 'profile'
  ) {
    return null;
  }

  return (
    <nav className={styles.links} aria-label={`${group} navigation`}>
      {WORKSPACE_LINKS[group]
        .filter(link => link.href !== '/app/subjects/dsa/learn' || dsaLearnEnabled)
        .map(link => {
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

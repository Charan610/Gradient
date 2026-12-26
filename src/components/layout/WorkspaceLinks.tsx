'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { views } from './workspace-navigation';
import s from './AppShell.module.scss';
export function WorkspaceLinks() {
  const path = usePathname();
  const group = views.find((items) => items.some(([url]) => url === path));
  if (!group) return null;
  return (
    <nav className={s.views} aria-label={group[0][1] + ' sections'}>
      {group.map(([url, label]) => (
        <Link
          key={url}
          href={url}
          prefetch={false}
          aria-current={path === url ? 'page' : undefined}
        >
          {label}
        </Link>
      ))}
    </nav>
  );
}

'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Star } from 'lucide-react';
import { useDsaLearnPreviewFlag } from '@/components/dsa-learn/useDsaLearnPreviewFlag';
import { BrandMark } from '@/components/ui/BrandMark';
import { activePage, sections, settings } from './workspace-navigation';
import s from './AppShell.module.scss';

export function SidebarNavigation({ close }: { close?: () => void }) {
  const path = usePathname();
  const current = activePage(path);
  const { enabled: dsaLearnEnabled } = useDsaLearnPreviewFlag();
  return (
    <div className={s.rail}>
      <Link className={s.brand} href="/app/today" onClick={close}>
        <BrandMark />
        Gradient
      </Link>
      <nav aria-label="Workspace">
        {sections.map((group) => (
          <section key={group.label}>
            <div className={s.group}>{group.label}</div>
            {group.links
              .filter(({ href }) => href !== '/app/subjects/dsa/learn' || dsaLearnEnabled)
              .map(({ href, label, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                prefetch={false}
                onClick={close}
                aria-current={current === href ? 'page' : undefined}
              >
                <Icon size={18} aria-hidden />
                <span>{label}</span>
                {href === '/app/subjects/dsa/learn' && (
                  <Star
                    size={13}
                    fill="currentColor"
                    className={s.dsaStar}
                    aria-hidden="true"
                  />
                )}
              </Link>
            ))}
          </section>
        ))}
        <Link
          href={settings.href}
          prefetch={false}
          aria-current={current === settings.href ? 'page' : undefined}
          onClick={close}
        >
          <settings.icon size={18} aria-hidden />
          Settings
        </Link>
      </nav>
    </div>
  );
}

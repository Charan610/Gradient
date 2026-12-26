'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Suspense, type ReactNode } from 'react';
import { AppShell } from '@/components/layout/AppShell';
import { Focus } from './focus';
import { BookProvider } from './notebook';
import s from './Practice.module.scss';

export default function PracticeLayout({ children }: { children: ReactNode }) {
  const path = usePathname();
  return (
    <AppShell>
      <div className={s.page}>
        <div className={s.head}>
          <h1>Practice library</h1>
          <Focus />
        </div>
        <nav aria-label="Practice sections" className={s.sections}>
          {[
            ['', 'Study plans'],
            ['/problems', 'Problem finder'],
            ['/labs', 'Visual labs'],
            ['/review', 'Recall & tools'],
            ['/saved', 'Notebook'],
          ].map(([suffix, title]) => {
            const url = '/app/subjects/practice' + suffix;
            return (
              <Link key={url} href={url} aria-current={url === path ? 'page' : undefined}>
                {title}
              </Link>
            );
          })}
        </nav>
        <BookProvider>
          <Suspense fallback={<p>Loading practice…</p>}>{children}</Suspense>
        </BookProvider>
      </div>
    </AppShell>
  );
}

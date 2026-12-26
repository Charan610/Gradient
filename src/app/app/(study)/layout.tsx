import { Suspense, type ReactNode } from 'react';
import { BookProvider } from '@/components/study/notebook';
import s from '@/components/study/Practice.module.scss';
export default function StudyLayout({ children }: { children: ReactNode }) {
  return (
    <div className={s.page}>
      <BookProvider>
        <Suspense fallback={<p role="status">Loading…</p>}>{children}</Suspense>
      </BookProvider>
    </div>
  );
}

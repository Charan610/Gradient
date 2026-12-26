'use client';
import Link from 'next/link';
import type { Unit } from '@/lib/practice/catalog';
import s from './Practice.module.scss';
import { useV2Workspace } from '@/components/courses/useStudyLibrary';
import { ProblemAttemptRow } from '@/components/courses/ProblemAttemptRow';
import { getProblemByProviderKey } from '@/lib/curriculum/problem-reader';
import extras from '@/lib/practice/extras.json';

export default function Problems({ problems }: { problems: NonNullable<Unit['problems']> }) {
  const { problemStates, refresh, loading, error } = useV2Workspace();
  if (loading) return <p role="status">Loading practice history…</p>;
  if (error) return <p role="alert">Could not load attempts. Reload to retry.</p>;
  return (
    <section>
      <h3>Practice problems and sheets</h3>
      {problems.map((p) => {
        const match = getProblemByProviderKey(p.slug);
        const extra = extras.find((e) => e.slug === p.slug);
        if (extra)
          return (
            <Link key={p.slug} className={s.external} href={'/app/problems/extra?unit=' + extra.id}>
              {p.title} · checklist & code →
            </Link>
          );
        return match?.domain === 'dsa' ? (
          <ProblemAttemptRow
            key={p.slug}
            problem={match}
            status={problemStates[match.providerKey]}
            onLogged={refresh}
          />
        ) : (
          <a
            className={s.external}
            key={p.url}
            href={p.url}
            target="_blank"
            rel="noopener noreferrer"
          >
            {p.title} ↗
          </a>
        );
      })}
    </section>
  );
}

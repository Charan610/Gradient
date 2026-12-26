'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { AppShell } from '@/components/layout/AppShell';
import { deriveProblemStates, getV2DsaLearnState, getV2ProblemAttempts, resolveEffectiveDsaLanguage } from '@/lib/db/progress-repository';
import navigation from '@/lib/generated/dsa-navigation.json';
import curated from '@/lib/generated/dsa-curated.json';
import { loadLesson } from '@/lib/dsa-learn/load-lesson';
import type { DsaLearnLesson } from '@/lib/dsa-learn/manifest-schema';
import { useDsaLearnPreviewFlag } from './useDsaLearnPreviewFlag';
import { DsaLearnPreviewDisabledCard } from './DsaLearnPreviewDisabledCard';
import { ReaderShell } from './ReaderShell';
import { RoadmapView, type LessonNavSummary } from './RoadmapView';

const lessonMetaBySlug = navigation as Record<string, LessonNavSummary>;

async function readProgress() {
  const [state, language, attempts] = await Promise.all([
    getV2DsaLearnState(), resolveEffectiveDsaLanguage(), getV2ProblemAttempts(),
  ]);
  const problems = deriveProblemStates(attempts);
  const solved = curated.filter(key =>
    ['solved_independent','reattempted_independent','mastered'].includes(problems[key]?.state)
  ).length;
  return { state, language, problems, solved };
}

export function LearnWorkspace({ slug, roadmap }: { slug?: string; roadmap: boolean }) {
  const { enabled } = useDsaLearnPreviewFlag();
  const router = useRouter();
  const [progress, setProgress] = useState<Awaited<ReturnType<typeof readProgress>>>();
  const [lesson, setLesson] = useState<DsaLearnLesson>();
  const [failed, setFailed] = useState(false);
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  useEffect(() => {
    if (!ready || !enabled) return;
    const controller = new AbortController();
    async function start() {
      const [data, body] = await Promise.all([readProgress(), slug && loadLesson(slug, controller.signal)]);
      if (controller.signal.aborted) return;
      if (!slug && !roadmap) {
        const last = data.state.lastLessonSlug;
        const dest = last && Object.hasOwn(navigation, last) ? last : 'course-introduction';
        router.replace('/app/subjects/dsa/learn/' + dest + window.location.search + window.location.hash);
        return;
      }
      setProgress(data);
      if (body) setLesson(body);
    }
    start().catch(() => { if (!controller.signal.aborted) setFailed(true); });
    return () => controller.abort();
  }, [enabled, ready, slug, roadmap, router]);

  if (ready && !enabled) return <DsaLearnPreviewDisabledCard />;
  if (failed) return <AppShell><p role="alert">Could not open this lesson. Check your connection or saved downloads.</p>
    <button className="buttonSecondary" onClick={() => location.reload()}>Retry</button></AppShell>;
  if (!progress) return <AppShell><p role="status">Opening DSA Learn…</p></AppShell>;
  const shared = { lessonMetaBySlug, dsaLearnState: progress.state, solvedCurated300Count: progress.solved };
  return <AppShell>{lesson ?
    <ReaderShell {...shared} lesson={lesson} effectiveLanguage={progress.state.preferredLanguage ?? progress.language}
      problemStates={progress.problems}
      onStateChange={state => setProgress(prev => prev && ({ ...prev, state }))}
      onProgressUpdated={async () => setProgress(await readProgress())} />
    : <RoadmapView {...shared} />}</AppShell>;
}

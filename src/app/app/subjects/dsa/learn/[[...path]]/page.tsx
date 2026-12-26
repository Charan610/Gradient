import { notFound } from 'next/navigation';
import { getChapterByLessonSlug } from '@/lib/dsa-learn/course-structure';
import { LearnWorkspace } from '@/components/dsa-learn/LearnWorkspace';

export default async function LearnPage({ params, searchParams }: {
  params: Promise<{ path?: string[] }>;
  searchParams: Promise<{ view?: string }>;
}) {
  const { path = [] } = await params;
  if (path.length > 1 || (path.length && !getChapterByLessonSlug(path[0]))) notFound();
  const roadmap = !path.length && (await searchParams).view === 'roadmap';
  return <LearnWorkspace key={path[0] ?? String(roadmap)} slug={path[0]} roadmap={roadmap} />;
}

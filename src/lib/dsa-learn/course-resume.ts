import type { DsaLearnStateV2 } from '@/lib/db/types';
import navigation from '@/lib/generated/dsa-navigation.json';
import { ALL_ORDERED_LESSON_SLUGS, getChapterByLessonSlug, getPhaseById } from './course-structure';

const lessons = ALL_ORDERED_LESSON_SLUGS.map(slug => navigation[slug as keyof typeof navigation]);

export function courseResume({ lastLessonSlug, lessonStatusBySlug }: Pick<DsaLearnStateV2, 'lastLessonSlug' | 'lessonStatusBySlug'>) {
  const index = lessons.findIndex(lesson => lesson.slug === lastLessonSlug);
  const last = lessons[index];
  const unfinished = (lesson: typeof lessons[number]) => {
    const status = lessonStatusBySlug[lesson.slug]?.state;
    return status !== 'completed' && status !== 'skipped_optional';
  };
  // Keep an open lesson, then prefer required work and wrap at the end of the course.
  const remaining = [...lessons.slice(index + 1), ...lessons.slice(0, index + 1)].filter(unfinished);
  const next = last && unfinished(last) ? last : remaining.find(l => !l.optional) ?? remaining[0];
  const lesson = next ?? last ?? lessons[0];
  const chapter = getChapterByLessonSlug(lesson.slug)!;
  const phase = getPhaseById(chapter.phaseId)!;
  let action = 'Next lesson';
  if (!next) action = 'Review lesson';
  else if (lessonStatusBySlug[lesson.slug]?.state === 'in_progress') action = 'Resume lesson';
  else if (lesson === lessons[0] && !Object.keys(lessonStatusBySlug).length) action = 'Start course';
  else if (lesson.optional) action = 'Optional lesson';
  else if (lesson === last) action = 'Start lesson';
  return { ...lesson, phase, chapter, action, href: '/app/subjects/dsa/learn/' + lesson.slug };
}

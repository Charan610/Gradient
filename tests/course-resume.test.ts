import { expect, it } from 'vitest';
import { courseResume } from '../src/lib/dsa-learn/course-resume';
import { ALL_ORDERED_LESSON_SLUGS } from '../src/lib/dsa-learn/course-structure';
const completed = { state: 'completed' as const, updatedAt: '2026-10-01T12:00:00Z' };
const [first, second] = ALL_ORDERED_LESSON_SLUGS;

it('distinguishes a new course from a lesson in progress', () => {
  expect(courseResume({ lastLessonSlug: first, lessonStatusBySlug: {} }).action).toBe('Start course');
  expect(courseResume({ lastLessonSlug: second, lessonStatusBySlug: {
    [second]: { ...completed, state: 'in_progress' },
  } })).toMatchObject({ slug: second, action: 'Resume lesson' });
});

it('advances past finished lessons and recovers stale bookmarks', () => {
  const lessonStatusBySlug = { [first]: completed };
  for (const lastLessonSlug of [first, 'removed-lesson']) {
    expect(courseResume({ lastLessonSlug, lessonStatusBySlug }).slug).toBe(second);
  }
});

it('wraps to required work before optional work, then supports review', () => {
  const lastLessonSlug = ALL_ORDERED_LESSON_SLUGS.at(-1)!;
  const lessonStatusBySlug = Object.fromEntries(ALL_ORDERED_LESSON_SLUGS.map(id => [id, completed]));
  expect(courseResume({ lastLessonSlug, lessonStatusBySlug }).action).toBe('Review lesson');
  delete lessonStatusBySlug[second];
  expect(courseResume({ lastLessonSlug, lessonStatusBySlug }).slug).toBe(second);
});

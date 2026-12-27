import { expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { ALL_ORDERED_LESSON_SLUGS, getChapterByLessonSlug } from '../src/lib/dsa-learn/course-structure';
import { DsaLearnLessonSchema } from '../src/lib/dsa-learn/manifest-schema';
import { getVideosForLesson } from '../src/lib/dsa-learn/media-manifest';
import navigation from '../src/lib/generated/dsa-navigation.json';
import manifest from '../src/lib/generated/dsa-manifest.json';

it('serves the ordered course with unique, connected manifest entries', () => {
  expect(Object.keys(navigation)).toEqual(ALL_ORDERED_LESSON_SLUGS);
  const items = manifest.items as unknown as {id:string; parentId?:string}[];
  const ids = new Set(items.map(item => item.id));
  expect(ids.size).toBe(items.length);
  for (const item of items) if (item.parentId) expect(ids.has(item.parentId)).toBe(true);
});

it('resolves each lesson, media list, and practice anchor from its published JSON', () => {
  const sectionNumbers = new Set<string>();
  for (const entry of Object.values(navigation)) {
    const lesson = DsaLearnLessonSchema.parse(JSON.parse(readFileSync(
      'public/dsa-learn/lessons/' + entry.slug + '.json', 'utf8'
    )));
    expect(lesson.slug).toBe(entry.slug);
    const chapter = getChapterByLessonSlug(lesson.slug)!;
    expect(chapter.lessonSlugs[lesson.orderInChapter - 1]).toBe(lesson.slug);
    expect(lesson.phaseId).toBe(chapter.phaseId);
    for (const section of lesson.sections) {
      expect(section.numberLabel.startsWith(chapter.code + '.')).toBe(true);
      expect(sectionNumbers.has(section.numberLabel)).toBe(false);
      sectionNumbers.add(section.numberLabel);
    }
    expect(lesson.videoIds).toEqual(getVideosForLesson(entry.slug).map(v => v.id));
    expect(new Set(lesson.exerciseGroups.map(g => g.id)).size).toBe(lesson.exerciseGroups.length);
    if (entry.slug === 'sliding-window') {
      expect(lesson.exerciseGroups.flatMap(g => g.exercises)).toHaveLength(22);
      expect(lesson.labId).toBe('sliding-window');
    }
  }
});

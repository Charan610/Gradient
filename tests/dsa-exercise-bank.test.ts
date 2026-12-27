import { describe, expect, it } from 'vitest';
import { getDsaProblemsEnriched } from '../src/lib/curriculum/problem-reader';
import { DSA_LEARN_CHAPTERS } from '../src/lib/dsa-learn/course-structure';
import {
  getAllDsaLearnExercises,
  getCurated300ProviderKeys,
  getExerciseGroupsForLesson,
  getExercisesForChapter,
} from '../src/lib/dsa-learn/exercise-bank';
import {
  CHAPTER_TARGET_EXERCISE_COUNTS,
  DsaLearnExerciseGroupSchema,
  DsaLearnExerciseSchema,
} from '../src/lib/dsa-learn/manifest-schema';

const EXPECTED_CHAPTER_SUM = Object.values(CHAPTER_TARGET_EXERCISE_COUNTS).reduce(
  (sum, count) => sum + count,
  0
);

const PLACEHOLDER_PATTERNS = [
  /\bTODO\b/i,
  /\bcoming soon\b/i,
  /\bsample problem\b/i,
  /\bplaceholder\b/i,
  /\bTBD\b/i,
  /^exercise\s+\d+$/i,
];

describe('DSA Learn reconciled exercise bank', () => {
  it('matches the exact sum of all 39 CHAPTER_TARGET_EXERCISE_COUNTS without inflating the 300 set', () => {
    const allExercises = getAllDsaLearnExercises();
    expect(Object.keys(CHAPTER_TARGET_EXERCISE_COUNTS)).toHaveLength(39);
    expect(EXPECTED_CHAPTER_SUM).toBe(668);
    expect(allExercises).toHaveLength(EXPECTED_CHAPTER_SUM);
  });

  it('matches every single chapter target count to the exact integer', () => {
    for (const chapter of DSA_LEARN_CHAPTERS) {
      const expected = CHAPTER_TARGET_EXERCISE_COUNTS[chapter.number] ?? 0;
      const actual = getExercisesForChapter(chapter.number);
      expect(actual, `Chapter ${chapter.code} (${chapter.title}) count`).toHaveLength(expected);
      expect(chapter.targetExerciseCount).toBe(expected);
    }
  });

  it('maps every one of the 300 algomaster-300 providerKeys once and only once', () => {
    const enriched300 = getDsaProblemsEnriched();
    const curatedKeys = getCurated300ProviderKeys();
    const allExercises = getAllDsaLearnExercises();

    expect(enriched300).toHaveLength(300);
    expect(curatedKeys.size).toBe(300);

    const curatedExercises = allExercises.filter(ex => ex.source === 'algomaster-300');
    const originalExercises = allExercises.filter(ex => ex.source === 'gradient-original');

    expect(curatedExercises).toHaveLength(300);
    expect(originalExercises).toHaveLength(EXPECTED_CHAPTER_SUM - 300);

    const seenKeys = new Set<string>();
    for (const ex of curatedExercises) {
      expect(ex.providerKey).toBeTruthy();
      expect(curatedKeys.has(ex.providerKey!)).toBe(true);
      expect(seenKeys.has(ex.providerKey!)).toBe(false);
      seenKeys.add(ex.providerKey!);
      expect(ex.id).toBe(`dsa300-${ex.providerKey}`);
      expect(ex.url).toBeTruthy();
    }
    expect(seenKeys.size).toBe(300);

    for (const ex of originalExercises) {
      expect(ex.providerKey).toBeUndefined();
      expect(ex.starterCode?.java?.trim().length).toBeGreaterThan(0);
      expect(ex.starterCode?.cpp?.trim().length).toBeGreaterThan(0);
    }
  });

  it('passes Zod schema validation with unique IDs, unique titles, and zero placeholder strings', () => {
    const allExercises = getAllDsaLearnExercises();
    const seenIds = new Set<string>();
    const seenTitles = new Set<string>();

    for (const ex of allExercises) {
      const parsed = DsaLearnExerciseSchema.safeParse(ex);
      expect(parsed.success, `Schema check failed for ${ex.id}`).toBe(true);

      expect(seenIds.has(ex.id), `Duplicate id ${ex.id}`).toBe(false);
      seenIds.add(ex.id);

      const normalizedTitle = ex.title.trim().toLowerCase();
      expect(seenTitles.has(normalizedTitle), `Duplicate title "${ex.title}"`).toBe(false);
      seenTitles.add(normalizedTitle);

      expect(ex.summary.trim().length).toBeGreaterThan(15);
      expect(ex.subgroup.trim().length).toBeGreaterThan(2);
      expect(ex.expectedComplexity?.trim().length).toBeGreaterThan(3);
      expect(ex.hint?.trim().length).toBeGreaterThan(5);
      expect(ex.workedApproach?.trim().length).toBeGreaterThan(10);

      for (const pattern of PLACEHOLDER_PATTERNS) {
        expect(pattern.test(ex.title), `Placeholder in title for ${ex.id}`).toBe(false);
        expect(pattern.test(ex.summary), `Placeholder in summary for ${ex.id}`).toBe(false);
        expect(pattern.test(ex.hint ?? ''), `Placeholder in hint for ${ex.id}`).toBe(false);
        expect(pattern.test(ex.expectedComplexity ?? ''), `Placeholder in complexity for ${ex.id}`).toBe(false);
        expect(pattern.test(ex.workedApproach ?? ''), `Placeholder in approach for ${ex.id}`).toBe(
          false
        );
        expect(pattern.test(ex.starterCode?.java ?? ''), `Placeholder in Java starterCode for ${ex.id}`).toBe(
          false
        );
        expect(pattern.test(ex.starterCode?.cpp ?? ''), `Placeholder in C++ starterCode for ${ex.id}`).toBe(
          false
        );
      }
    }
  });

  it('splits every multi-lesson chapter cleanly across lessons without duplicating or dropping exercises', () => {
    const multiLessonChapters = [2, 5, 8, 17, 18, 22, 28, 29];

    for (const chapter of DSA_LEARN_CHAPTERS) {
      const expectedIds = new Set(getExercisesForChapter(chapter.number).map(e => e.id));
      const collectedIds: string[] = [];

      for (const slug of chapter.lessonSlugs) {
        const groups = getExerciseGroupsForLesson(slug, chapter.number);
        for (const group of groups) {
          const parsedGroup = DsaLearnExerciseGroupSchema.safeParse(group);
          expect(parsedGroup.success, `Group schema failed for ${group.id}`).toBe(true);
          expect(group.exercises.length).toBeGreaterThan(0);
          for (const ex of group.exercises) {
            expect(ex.chapterNumber).toBe(chapter.number);
            collectedIds.push(ex.id);
          }
        }
      }

      const uniqueCollected = new Set(collectedIds);
      expect(
        collectedIds.length,
        `Duplicate exercises across lessons in chapter ${chapter.code}`
      ).toBe(uniqueCollected.size);
      expect(
        uniqueCollected.size,
        `Lesson group sum mismatch in chapter ${chapter.code}`
      ).toBe(expectedIds.size);
      for (const id of expectedIds) {
        expect(uniqueCollected.has(id), `Dropped ${id} from lesson groups`).toBe(true);
      }
    }

    for (const chNum of multiLessonChapters) {
      const ch = DSA_LEARN_CHAPTERS.find(c => c.number === chNum)!;
      const perLessonCounts = ch.lessonSlugs.map(slug =>
        getExerciseGroupsForLesson(slug, chNum).reduce((acc, g) => acc + g.exercises.length, 0)
      );
      if (chNum !== 2) {
        expect(perLessonCounts.every(c => c > 0), `Empty lesson group in Ch ${chNum}`).toBe(true);
      } else {
        expect(perLessonCounts).toEqual([0, 0, 0, 0, 3]);
      }
    }

    // Chapter 05 exact lesson split check
    expect(
      getExerciseGroupsForLesson('beginner-warmups-io-and-loops', 5).reduce(
        (s, g) => s + g.exercises.length,
        0
      )
    ).toBe(22);
    expect(
      getExerciseGroupsForLesson('beginner-arrays-and-strings', 5).reduce(
        (s, g) => s + g.exercises.length,
        0
      )
    ).toBe(23);
    expect(
      getExerciseGroupsForLesson('beginner-hashing-and-recursion', 5).reduce(
        (s, g) => s + g.exercises.length,
        0
      )
    ).toBe(20);

    // Chapter 10 Sliding Window subgroup reconciliation check (10 curated + 12 original = 22)
    const ch10Groups = getExerciseGroupsForLesson('sliding-window', 10);
    expect(ch10Groups.map(g => g.title)).toEqual([
      'Fixed Window',
      'Variable Window & At-Most-K',
      'String Frequency Windows',
    ]);
    expect(ch10Groups.reduce((s, g) => s + g.exercises.length, 0)).toBe(22);

    // Unknown lesson slug or chapter safely returns empty list
    expect(getExerciseGroupsForLesson('nonexistent-lesson', 10)).toEqual([]);
    expect(getExerciseGroupsForLesson('sliding-window', 99)).toEqual([]);
  });
});

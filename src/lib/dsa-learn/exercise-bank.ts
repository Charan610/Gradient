import { ENRICHED_PROBLEMS } from '../curriculum/catalog-build';
import type { EnrichedProblem } from '@/lib/curriculum/catalog-build';
import { DSA_LEARN_CHAPTERS } from './course-structure';
import type {
  DsaLearnChapterMeta,
  DsaLearnExercise,
  DsaLearnExerciseGroup,
} from './manifest-schema';
import {
  CH02_05_EXERCISES,
  CH02_05_SUBGROUP_DESCRIPTIONS,
  type CuratedProblemMeta,
  type OriginalExerciseSeed,
} from './chapter-exercises/ch02-05';
import {
  CH06_16_CURATED_META,
  CH06_16_EXERCISES,
  CH06_16_SUBGROUP_DESCRIPTIONS,
} from './chapter-exercises/ch06-16';
import {
  CH17_27_CURATED_META,
  CH17_27_EXERCISES,
  CH17_27_SUBGROUP_DESCRIPTIONS,
} from './chapter-exercises/ch17-27';
import {
  CH28_42_CURATED_META,
  CH28_42_EXERCISES,
  CH28_42_SUBGROUP_DESCRIPTIONS,
} from './chapter-exercises/ch28-42';

// ==============================================================================
// RECONCILED DSA LEARN EXERCISE BANK
// Combines all 300 unique `algomaster-300` problems (never duplicated or inflated)
// with original `gradient-original` chapter exercises and complexity drills to
// match all 39 chapter exercise counts in `CHAPTER_TARGET_EXERCISE_COUNTS`.
// ==============================================================================

const ALL_SUBGROUP_DESCRIPTIONS: Readonly<Record<string, string>> = {
  ...CH02_05_SUBGROUP_DESCRIPTIONS,
  ...CH06_16_SUBGROUP_DESCRIPTIONS,
  ...CH17_27_SUBGROUP_DESCRIPTIONS,
  ...CH28_42_SUBGROUP_DESCRIPTIONS,
};

const SUBGROUP_ORDER_INDEX = new Map<string, number>(
  Object.keys(ALL_SUBGROUP_DESCRIPTIONS).map((name, idx) => [name, idx])
);

const ALL_CURATED_META: Readonly<Record<string, CuratedProblemMeta>> = {
  ...CH06_16_CURATED_META,
  ...CH17_27_CURATED_META,
  ...CH28_42_CURATED_META,
};

const ALL_ORIGINAL_SEEDS: readonly OriginalExerciseSeed[] = [
  ...CH02_05_EXERCISES,
  ...CH06_16_EXERCISES,
  ...CH17_27_EXERCISES,
  ...CH28_42_EXERCISES,
];

const CHAPTER_BY_NUMBER = new Map<number, DsaLearnChapterMeta>(
  DSA_LEARN_CHAPTERS.map(ch => [ch.number, ch])
);

const CHAPTER_BY_PATTERN_ID = new Map<string, DsaLearnChapterMeta>(
  DSA_LEARN_CHAPTERS.filter(
    (ch): ch is DsaLearnChapterMeta & { linkedPatternId: string } => Boolean(ch.linkedPatternId)
  ).map(ch => [ch.linkedPatternId, ch])
);

function toConceptTag(subgroup: string): string {
  return subgroup
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function resolveLessonSlug(
  chapter: DsaLearnChapterMeta,
  explicitSlug: string | undefined,
  contextId: string
): string {
  const slug = explicitSlug ?? chapter.lessonSlugs[0];
  if (!slug || !chapter.lessonSlugs.includes(slug)) {
    throw new Error(
      `Invalid lessonSlug "${String(slug)}" for chapter ${chapter.code} on exercise ${contextId}`
    );
  }
  return slug;
}

interface InternalExerciseRecord {
  exercise: DsaLearnExercise;
  lessonSlug: string;
  lessonOrder: number;
  subgroupOrder: number;
  sourceOrder: number;
}

function buildCuratedRecord(problem: EnrichedProblem): InternalExerciseRecord {
  const chapter = problem.patternId ? CHAPTER_BY_PATTERN_ID.get(problem.patternId) : undefined;
  if (!chapter) {
    throw new Error(
      `Unable to map algomaster-300 problem "${problem.providerKey}" (patternId=${String(problem.patternId)}) to a DSA Learn chapter`
    );
  }
  const meta = ALL_CURATED_META[problem.providerKey];
  if (!meta) {
    throw new Error(`Missing curated metadata entry for providerKey "${problem.providerKey}"`);
  }

  const lessonSlug = resolveLessonSlug(chapter, meta.lessonSlug, problem.providerKey);
  const url =
    problem.urls.leetcode ||
    problem.urls.algomasterPractice ||
    problem.urls.algomasterExplanation ||
    undefined;

  const exercise: DsaLearnExercise = {
    id: `dsa300-${problem.providerKey}`,
    source: 'algomaster-300',
    providerKey: problem.providerKey,
    title: problem.displayTitle,
    difficulty: problem.difficulty,
    subgroup: meta.subgroup,
    chapterNumber: chapter.number,
    url,
    summary: meta.summary,
    hint: meta.hint,
    expectedComplexity: meta.expectedComplexity,
    workedApproach: meta.workedApproach,
    isStretch: problem.isStretch,
  };

  return {
    exercise,
    lessonSlug,
    lessonOrder: chapter.lessonSlugs.indexOf(lessonSlug),
    subgroupOrder: SUBGROUP_ORDER_INDEX.get(meta.subgroup) ?? Number.MAX_SAFE_INTEGER,
    sourceOrder: problem.sheetOrder,
  };
}

function buildOriginalRecord(
  seed: OriginalExerciseSeed,
  sequenceIndex: number
): InternalExerciseRecord {
  const chapter = CHAPTER_BY_NUMBER.get(seed.chapterNumber);
  if (!chapter) {
    throw new Error(`Unknown chapterNumber ${seed.chapterNumber} on exercise "${seed.id}"`);
  }

  const lessonSlug = resolveLessonSlug(chapter, seed.lessonSlug, seed.id);

  const exercise: DsaLearnExercise = {
    id: seed.id,
    source: 'gradient-original',
    title: seed.title,
    difficulty: seed.difficulty,
    subgroup: seed.subgroup,
    chapterNumber: seed.chapterNumber,
    summary: seed.summary,
    hint: seed.hint,
    expectedComplexity: seed.expectedComplexity,
    workedApproach: seed.workedApproach,
    starterCode: {
      java: seed.java,
      cpp: seed.cpp,
    },
  };

  return {
    exercise,
    lessonSlug,
    lessonOrder: chapter.lessonSlugs.indexOf(lessonSlug),
    subgroupOrder: SUBGROUP_ORDER_INDEX.get(seed.subgroup) ?? Number.MAX_SAFE_INTEGER,
    sourceOrder: 100_000 + sequenceIndex,
  };
}

const curatedProblems = ENRICHED_PROBLEMS.filter(p => p.domain === 'dsa');

const ALL_RECORDS: readonly InternalExerciseRecord[] = [
  ...curatedProblems.map(buildCuratedRecord),
  ...ALL_ORIGINAL_SEEDS.map((seed, idx) => buildOriginalRecord(seed, idx)),
].sort((a, b) => {
  if (a.exercise.chapterNumber !== b.exercise.chapterNumber) {
    return a.exercise.chapterNumber - b.exercise.chapterNumber;
  }
  if (a.lessonOrder !== b.lessonOrder) {
    return a.lessonOrder - b.lessonOrder;
  }
  if (a.subgroupOrder !== b.subgroupOrder) {
    return a.subgroupOrder - b.subgroupOrder;
  }
  return a.sourceOrder - b.sourceOrder;
});

const ALL_EXERCISES: readonly DsaLearnExercise[] = Object.freeze(
  ALL_RECORDS.map(record => record.exercise)
);

const EXERCISES_BY_CHAPTER = new Map<number, readonly DsaLearnExercise[]>();
const RECORDS_BY_CHAPTER_AND_LESSON = new Map<string, readonly InternalExerciseRecord[]>();

for (const record of ALL_RECORDS) {
  const ch = record.exercise.chapterNumber;
  const chList = EXERCISES_BY_CHAPTER.get(ch) as DsaLearnExercise[] | undefined;
  if (chList) {
    chList.push(record.exercise);
  } else {
    EXERCISES_BY_CHAPTER.set(ch, [record.exercise]);
  }

  const key = `${ch}::${record.lessonSlug}`;
  const lessonList = RECORDS_BY_CHAPTER_AND_LESSON.get(key) as
    | InternalExerciseRecord[]
    | undefined;
  if (lessonList) {
    lessonList.push(record);
  } else {
    RECORDS_BY_CHAPTER_AND_LESSON.set(key, [record]);
  }
}

const CURATED_300_PROVIDER_KEYS: ReadonlySet<string> = new Set(
  curatedProblems.map(p => p.providerKey)
);

export function getAllDsaLearnExercises(): readonly DsaLearnExercise[] {
  return ALL_EXERCISES;
}

export function getExercisesForChapter(chapterNumber: number): readonly DsaLearnExercise[] {
  return EXERCISES_BY_CHAPTER.get(chapterNumber) ?? [];
}

export function getExerciseGroupsForLesson(
  lessonSlug: string,
  chapterNumber: number
): DsaLearnExerciseGroup[] {
  const chapter = CHAPTER_BY_NUMBER.get(chapterNumber);
  if (!chapter || !chapter.lessonSlugs.includes(lessonSlug)) {
    return [];
  }

  const records = RECORDS_BY_CHAPTER_AND_LESSON.get(`${chapterNumber}::${lessonSlug}`);
  if (!records || records.length === 0) {
    return [];
  }

  const grouped = new Map<string, DsaLearnExercise[]>();
  for (const record of records) {
    const subgroup = record.exercise.subgroup;
    const bucket = grouped.get(subgroup);
    if (bucket) {
      bucket.push(record.exercise);
    } else {
      grouped.set(subgroup, [record.exercise]);
    }
  }

  const groups: DsaLearnExerciseGroup[] = [];
  for (const [subgroup, exercises] of grouped.entries()) {
    const conceptTag = toConceptTag(subgroup);
    groups.push({
      id: `${lessonSlug}--${conceptTag}`,
      title: subgroup,
      conceptTag,
      description:
        ALL_SUBGROUP_DESCRIPTIONS[subgroup] ??
        `${subgroup} practice drills for Chapter ${chapter.code}: ${chapter.title}.`,
      exercises,
    });
  }

  return groups;
}

export function getCurated300ProviderKeys(): ReadonlySet<string> {
  return CURATED_300_PROVIDER_KEYS;
}

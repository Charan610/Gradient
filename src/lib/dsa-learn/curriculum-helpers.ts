import type { DsaLearnLesson, DsaLearnSection } from './manifest-schema';

/**
 * Estimates comfortable technical reading time (minutes) from sections,
 * worked traces, code snippets, and recall questions (~180 wpm + code/trace time).
 */
export function calculateReadingMinutes(lesson: {
  sections: readonly DsaLearnSection[];
  recallQuestions?: readonly unknown[];
  interviewPrompts?: readonly unknown[];
}): number {
  let words = 0;
  let extraMinutes = 0;

  for (const section of lesson.sections) {
    for (const p of section.paragraphs) words += p.trim().split(/\s+/).length;
    for (const b of section.bullets ?? []) words += b.trim().split(/\s+/).length;
    for (const c of section.callouts ?? []) {
      words += c.title.trim().split(/\s+/).length + c.body.trim().split(/\s+/).length;
    }
    if (section.table) {
      words += section.table.rows.flat().join(' ').trim().split(/\s+/).length;
    }
    if (section.workedTrace) extraMinutes += 2;
    if (section.codeBlocks && Object.keys(section.codeBlocks).length > 0) extraMinutes += 2;
    if (section.diagramId) extraMinutes += 1;
    if (section.labPresetId) extraMinutes += 2;
  }

  extraMinutes += Math.ceil((lesson.recallQuestions?.length ?? 0) * 0.75);
  extraMinutes += (lesson.interviewPrompts?.length ?? 0) * 3;

  return Math.max(3, Math.ceil(words / 180) + extraMinutes);
}

/**
 * Helper to create a clean official AlgoMaster reference URL for each chapter/lesson.
 */
export function officialAlgoMasterUrl(slug: string): string {
  return `https://algomaster.io/learn/dsa/${encodeURIComponent(slug)}`;
}

/**
 * Strips duplicate boilerplate and normalizes readingMinutes on static lesson definitions.
 */
export function defineLesson(
  lesson: Omit<DsaLearnLesson, 'readingMinutes' | 'lastUpdated'> & {
    readingMinutes?: number;
    lastUpdated?: string;
  }
): DsaLearnLesson {
  return {
    ...lesson,
    lastUpdated: lesson.lastUpdated ?? '2026-12-26',
    readingMinutes: lesson.readingMinutes ?? calculateReadingMinutes(lesson),
  };
}

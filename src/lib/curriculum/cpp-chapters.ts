import { LEGACY_LESSON_MAP } from './legacy-map';
import { foundationDays } from './cpp-topics';
import type { ModuleProgressMapV2, ModuleProgressStatusV2 } from '../db/types';

const sequence = Object.values(LEGACY_LESSON_MAP).filter(item => item.legacyPhaseId === 'P0');
const chapters = [
  ['m-setup', 'Set up your first program', foundationDays['m-setup']],
  ['m-basics', 'Language basics and headers', foundationDays['m-basics']],
  ['m-arrays', 'Arrays, strings and matrices', foundationDays['m-arrays']],
  ['m-git', 'Debugging and developer tools', [26]],
  ['checkpoint', 'Foundations checkpoint', [27, 28, 29, 30]],
  ['m-oop', 'Object-oriented programming', []],
  ['m-collections', 'Collections and exceptions', []],
] as const;

export const cppChapters = chapters.map(([id,title,days]) => ({
  id, title,
  lessons: days.map(day => sequence.find(entry => entry.legacySequenceIndex === day)!),
}));

export type ProgressView = Record<string, {moduleId:string; status: ModuleProgressStatusV2}>;

// Read-only projection. Never persist derived credit as a module attempt.
export function chapterProgress(saved: ModuleProgressMapV2, completed: readonly string[], language?: string): ProgressView {
  const view: ProgressView = {...saved};
  if (language !== 'cpp') return view;
  const done = new Set(completed);
  for (const {id,lessons} of cppChapters) {
    if (!lessons.length || id === 'checkpoint' || ['mastered','evidence_logged'].includes(saved[id]?.status)) continue;
    const count = lessons.filter(l => done.has(l.legacyLessonId)).length;
    if (count) view[id] = {moduleId:id, status:count === lessons.length ? 'evidence_logged' : 'in_progress'};
  }
  return view;
}

export function chapterHref(id: string, language?: string) {
  return language === 'cpp' && cppChapters.some(chapter => chapter.id === id && chapter.lessons.length)
    ? '/app/subjects/cpp#' + id : '/app/learn/module/' + encodeURIComponent(id);
}

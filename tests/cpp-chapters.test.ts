import { expect, it } from 'vitest';
import { chapterProgress, cppChapters } from '../src/lib/curriculum/cpp-chapters';
import { LEARNING_DAYS } from '../src/lib/db/curriculum-data';
import { STUDY_GUIDANCE } from '../src/lib/db/study-guidance';

it('groups every foundation lesson once without changing the saved sequence', () => {
  const lessons = cppChapters.flatMap(c => c.lessons);
  expect(lessons.map(l=>l.legacyLessonId).sort()).toEqual(LEARNING_DAYS.slice(0,30).map(d=>d.id));
  expect(cppChapters[1].lessons.at(-1)?.legacySequenceIndex).toBe(25);
  expect(cppChapters[3].lessons[0].legacySequenceIndex).toBe(26);
  expect(cppChapters[4].lessons.map(l=>l.legacySequenceIndex)).toEqual([27,28,29,30]);
});
it('projects chapter status without writing to stored progress or crediting Java',()=>{
  const saved = Object.freeze({});
  const done = LEARNING_DAYS.slice(0,24).map(d=>d.id);
  const view = chapterProgress(saved,done,'cpp');
  expect(view['m-setup'].status).toBe('evidence_logged');
  expect(view['m-basics'].status).toBe('in_progress');
  expect(view['m-arrays'].status).toBe('evidence_logged');
  expect(chapterProgress(saved,[...done,'P0-D25'],'cpp')['m-basics'].status).toBe('evidence_logged');
  expect(chapterProgress(saved,done,'java')).toEqual({});
  expect(saved).toEqual({});
});
it('keeps lessons self-contained with a short explanation and no checklist answer leak',()=>{
  for (const day of LEARNING_DAYS.slice(0,30)) {
    const g = STUDY_GUIDANCE[day.sequence_index];
    expect(g.explanation?.trim().split(/\s+/).length).toBeLessThanOrEqual(150);
    expect(g.example?.code).toContain('int main()');
    expect(g.example?.output).toBeTruthy();
    expect(JSON.stringify(day.tasks)).not.toContain(g.answer);
  }
});

import { walkthrough } from '../src/lib/curriculum/module-examples';
import { getAllModulesEnriched } from '../src/lib/curriculum/catalog-enriched';
it('includes an example for every module', () => {
  for (const mod of getAllModulesEnriched()) expect(walkthrough[mod.id], mod.id).toBeTruthy();
});

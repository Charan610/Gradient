import { expect, it } from 'vitest';
import { getAllModulesEnriched, getResourcesForModule, getModulesForPath } from '@/lib/curriculum/catalog-enriched';
import { moduleForLanguage, partitionResourcesByLanguage } from '@/lib/curriculum/module-language';
import { foundationDays, lessonTopics, topics } from '@/lib/curriculum/cpp-topics';
import { STUDY_GUIDANCE } from '@/lib/db/study-guidance';
import { LEARNING_DAYS } from '@/lib/db/curriculum-data';

for (const language of ['cpp','java'] as const) {
  it(`isolates ${language} lessons, checks, recall and recommended links, including course cards`, () => {
    const forbidden = language === 'cpp'
      ? /\.java\b|\bjavac\b|System\.out|dev\.java|\bJVM\b|\bJDK\b|StringBuilder|ArrayList|HashMap|ArrayDeque/i
      : /\.cpp\b|\bg\+\+|std::|learncpp|cppreference|#include|\bC\+\+/i;
    for (const source of getAllModulesEnriched()) {
      const mod = moduleForLanguage(source, language);
      if (!mod) {
        expect(language).toBe('cpp');
        expect(['java_only','java_spring']).toContain(source.path);
        continue;
      }
      const bundle = getResourcesForModule(mod.id)!;
      for (const list of [bundle.all, bundle.freeFallbacks]) {
        const { recommended } = partitionResourcesByLanguage(list, language, mod.id);
        const text = JSON.stringify([mod.title, mod.learningGoals, mod.completionEvidence,
          mod.exercises, mod.recallPrompts, mod.understandingChecks, mod.flowSteps,
          recommended.map(r => [r.title,r.url,r.accessNote])]).replace(/C\+\+ or Java|Java or C\+\+/gi,'');
        expect(text.match(forbidden)?.[0], mod.id).toBeUndefined();
        if (foundationDays[mod.id]) expect(recommended.length, mod.id).toBeGreaterThan(0);
        for (const r of recommended) expect(r.url).not.toMatch(/learncpp.com\/$|algomaster.io\/learn\/cpp$/);
      }
    }
  });
}
it('uses the original C++ guidance and resolves every assigned textbook topic', () => {
  for (const [id,days] of Object.entries(foundationDays)) {
    const source = getAllModulesEnriched().find(mod => mod.id === id)!;
    const cpp = moduleForLanguage(source,'cpp')!;
    expect(cpp.exercises.map(item => item.prompt)).toEqual(days.map(day => STUDY_GUIDANCE[day].exercise));
    expect(moduleForLanguage(source,'java')!.exercises).toEqual(source.exercises);
  }
  for (const day of LEARNING_DAYS) {
    if (day.tasks.some(task => task.assigned_resources?.some(a => a.resource_id === 'R03'))) {
      expect(lessonTopics[day.sequence_index]?.map(key => topics[key].url).length, day.id).toBeGreaterThan(0);
    }
  }
  for (const backend of ['spring','fastapi']) {
    expect(getModulesForPath('placement','cpp',backend).some(mod => !moduleForLanguage(mod,'cpp'))).toBe(false);
  }
});

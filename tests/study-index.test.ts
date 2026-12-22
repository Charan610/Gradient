import { expect, it } from 'vitest';
import {
  ENRICHED_MODULES, ENRICHED_RESOURCES, ENRICHED_PROBLEMS, ENRICHED_PROJECTS, ENRICHED_PATTERNS,
} from '../src/lib/curriculum/catalog-build';
import {
  getAllModulesEnriched, getAllResourcesEnriched, getAllProblemsEnriched, getEnrichedProjects,
  getAllPatternsEnriched, getModulesForPath,
} from '../src/lib/curriculum/catalog-reader';
import { getModulesForPath as getSummaries } from '../src/lib/curriculum/course-index';
import { dsaProblems, sqlProblems, allPatterns } from '../src/lib/curriculum/practice-summary';
import schedule from '../src/lib/generated/schedule.json';
import raw from '../src/lib/curriculum/data/gradient-resources.json';

it('preserves every lesson, problem, pattern, project and resource after serialization', () => {
  expect(getAllModulesEnriched()).toEqual(ENRICHED_MODULES);
  expect(getAllResourcesEnriched()).toEqual(ENRICHED_RESOURCES);
  expect(getAllProblemsEnriched()).toEqual(ENRICHED_PROBLEMS);
  expect(getAllPatternsEnriched()).toEqual(ENRICHED_PATTERNS);
  expect(getEnrichedProjects()).toEqual(ENRICHED_PROJECTS);
});

it('shows the same course order and goals without downloading exercises or prompts', () => {
  for (const path of ['foundations', 'internship-7m', 'placements']) {
    for (const language of ['cpp', 'java']) {
      for (const backend of ['fastapi', 'spring']) {
        const modules = getModulesForPath(path, language, backend);
        const summaries = getSummaries(path, language, backend);
        expect(summaries.map(m => m.id)).toEqual(modules.map(m => m.id));
        summaries.forEach((m, i) => {
          expect(modules[i]).toMatchObject(m);
          expect(m).not.toHaveProperty('exercises');
          expect(m).not.toHaveProperty('recallPrompts');
        });
      }
    }
  }
});

it('uses the same problem keys for scores, career and detailed practice', () => {
  expect([...dsaProblems, ...sqlProblems]).toEqual(ENRICHED_PROBLEMS.map(
    ({ domain, providerKey, patternId }) => ({ domain, providerKey, patternId })
  ));
  expect(allPatterns.map(p => p.id)).toEqual(ENRICHED_PATTERNS.map(p => p.id));
});

it('retains every scheduled problem link and all referenced reading times', () => {
  const links = (p: { urls: { leetcode?: string | null; algomaster_practice?: string | null; algomaster_explanation?: string | null } }) =>
    [p.urls.leetcode ?? p.urls.algomaster_practice, p.urls.leetcode ?? p.urls.algomaster_explanation];
  expect(schedule.dsa_problems.map(links)).toEqual(raw.dsa_problems.map(links));
  expect(schedule.sql_problems.map(p => p.url)).toEqual(raw.sql_problems.map(p => p.url));
  const ids = new Set([...raw.starter_dsa_exercise_resource_ids,
    ...raw.curriculum_modules.flatMap(m => [...m.primary_resource_ids, ...m.alternative_resource_ids])]);
  expect(schedule.resources).toEqual(raw.resources.filter(r => ids.has(r.id))
    .map(({ id, url, title, estimated_minutes }) => ({ id, url, title, estimated_minutes })));
});

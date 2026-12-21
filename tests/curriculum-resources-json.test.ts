import { describe, expect, it } from 'vitest';
import {
  CATALOG_SOURCE,
  daily_schedule_templates,
  dsaProblemById,
  getAllModulesEnriched,
  getAllPatternsEnriched,
  getAllProblemsEnriched,
  getAllResourcesEnriched,
  getDsaProblemsEnriched,
  getEnrichedModuleById,
  getEnrichedMonthlyPlan,
  getEnrichedProjectById,
  getEnrichedProjects,
  getEnrichedResourceById,
  getEnrichedWeeklyPlan,
  getModulesForPath,
  getPatternDetail,
  getProblemByProviderKey,
  getProblemsForModule,
  getProblemsForPattern,
  getResourcesForModule,
  getSqlProblemsEnriched,
  moduleById,
  normalizeBackendId,
  normalizePathId,
  patternById,
  problemByProviderKey,
  resolveProjectBridgeId,
  resourceById,
  searchEnrichedCatalog,
  spaced_repetition,
  sqlProblemById,
  toSourceBackendId,
  toSourcePathId,
  validateSourceCatalogIntegrity,
} from '../src/lib/curriculum';

describe('gradient-resources.json catalog-source fidelity & integrity', () => {
  it('parses exact entity counts and lookup maps from gradient-resources.json', () => {
    expect(CATALOG_SOURCE.schema_version).toBe('1.0.0');
    expect(CATALOG_SOURCE.resources).toHaveLength(238);
    expect(CATALOG_SOURCE.curriculum_modules).toHaveLength(66);
    expect(
      CATALOG_SOURCE.curriculum_modules.filter(m => m.id.startsWith('m-'))
    ).toHaveLength(29);
    expect(
      CATALOG_SOURCE.curriculum_modules.filter(m => m.id.startsWith('pattern-'))
    ).toHaveLength(37);
    expect(CATALOG_SOURCE.dsa_patterns).toHaveLength(37);
    expect(CATALOG_SOURCE.dsa_problems).toHaveLength(300);
    expect(CATALOG_SOURCE.sql_problems).toHaveLength(50);
    expect(CATALOG_SOURCE.monthly_plan).toHaveLength(7);
    expect(CATALOG_SOURCE.weekly_plan).toHaveLength(30);
    expect(CATALOG_SOURCE.projects).toHaveLength(3);
    expect(CATALOG_SOURCE.integration_acceptance_checks.length).toBeGreaterThan(0);

    expect(daily_schedule_templates.length).toBeGreaterThan(0);
    expect(spaced_repetition).toEqual([1, 3, 7, 14, 30]);

    expect(resourceById.size).toBe(238);
    expect(moduleById.size).toBe(66);
    expect(patternById.size).toBe(37);
    expect(dsaProblemById.size).toBe(300);
    expect(sqlProblemById.size).toBe(50);
    expect(problemByProviderKey.size).toBe(350);
  });

  it('passes internal referential integrity with zero dangling references or duplicates', () => {
    const report = validateSourceCatalogIntegrity(CATALOG_SOURCE);
    expect(report.valid).toBe(true);
    expect(report.danglingReferences).toEqual([]);
    expect(report.duplicateIds).toEqual([]);
    expect(report.duplicateProviderKeys).toEqual([]);
    expect(report.cycleModules).toEqual([]);
  });
});

describe('catalog-enriched fallbacks, guided learning metadata, bridges & selectors', () => {
  it('attaches verified free fallback resources to all 6 mixed_or_unconfirmed modules, Java AlgoMaster modules, and SQL 50', () => {
    const sixMixedModules = [
      'm-jvm',
      'm-lld',
      'm-hld',
      'm-career',
      'm-interview',
      'm-ai-elective',
    ] as const;

    for (const modId of sixMixedModules) {
      const mod = getEnrichedModuleById(modId);
      expect(mod, `Module ${modId} should exist`).toBeDefined();
      expect(mod!.hadOnlyMixedOrUnconfirmedRawResources).toBe(true);
      const resBundle = getResourcesForModule(modId);
      expect(resBundle).toBeDefined();
      expect(resBundle!.freeFallbacks.length).toBeGreaterThanOrEqual(1);
      expect(
        resBundle!.freeFallbacks.some(
          r => r.isFreeFallback && (r.accessLevel === 'free' || r.accessLevel === 'account_free')
        )
      ).toBe(true);
    }

    // Java AlgoMaster modules receive verified Dev.java / Oracle free fallbacks
    for (const javaModId of ['m-setup', 'm-basics', 'm-arrays', 'm-oop', 'm-collections']) {
      const resBundle = getResourcesForModule(javaModId);
      expect(resBundle).toBeDefined();
      expect(resBundle!.freeFallbacks.length).toBeGreaterThanOrEqual(1);
      expect(
        resBundle!.freeFallbacks.some(
          r => r.url.includes('dev.java') || r.url.includes('docs.oracle.com')
        )
      ).toBe(true);
    }

    // SQL modules & LeetCode SQL 50 receive sqlbolt.com / pgexercises.com / postgresql.org free fallbacks
    for (const sqlModId of ['m-sql-basic', 'm-sql-query', 'm-dbms']) {
      const resBundle = getResourcesForModule(sqlModId);
      expect(resBundle).toBeDefined();
      expect(resBundle!.freeFallbacks.length).toBeGreaterThanOrEqual(1);
    }
    const sqlQueryRes = getResourcesForModule('m-sql-query')!;
    const fallbackUrls = sqlQueryRes.freeFallbacks.map(r => r.url);
    expect(fallbackUrls.some(u => u.includes('sqlbolt.com'))).toBe(true);
    expect(fallbackUrls.some(u => u.includes('pgexercises.com'))).toBe(true);
    expect(fallbackUrls.some(u => u.includes('postgresql.org'))).toBe(true);

    const lcSql50 = getEnrichedResourceById('lc-sql50');
    expect(lcSql50?.accessNote.toLowerCase()).toContain('account');

    // No resource in the enriched catalog requires payment
    const allResources = getAllResourcesEnriched();
    expect(allResources.every(r => r.requiresPaid === false)).toBe(true);
  });

  it('attaches original exercises, >=2 recallPrompts, understandingChecks, and 6-step flowSteps to all 66 modules', () => {
    const modules = getAllModulesEnriched();
    expect(modules).toHaveLength(66);

    for (const mod of modules) {
      expect(
        mod.exercises.length,
        `${mod.id} should have >= 1 exercise`
      ).toBeGreaterThanOrEqual(1);
      expect(
        mod.recallPrompts.length,
        `${mod.id} should have >= 2 recallPrompts`
      ).toBeGreaterThanOrEqual(2);
      expect(
        mod.understandingChecks.length,
        `${mod.id} should have >= 2 understandingChecks`
      ).toBeGreaterThanOrEqual(2);
      expect(mod.flowSteps.map(s => s.step)).toEqual([
        'learn',
        'understand',
        'implement',
        'practise',
        'recall',
        'revise',
      ]);
    }
  });

  it('bridges project-a/b/c with PROJ-A/B/C bidirectionally', () => {
    expect(resolveProjectBridgeId('project-a')).toEqual({
      sourceId: 'project-a',
      legacyId: 'PROJ-A',
    });
    expect(resolveProjectBridgeId('PROJ-A')).toEqual({
      sourceId: 'project-a',
      legacyId: 'PROJ-A',
    });
    expect(resolveProjectBridgeId('project-b')).toEqual({
      sourceId: 'project-b',
      legacyId: 'PROJ-B',
    });
    expect(resolveProjectBridgeId('PROJ-B')).toEqual({
      sourceId: 'project-b',
      legacyId: 'PROJ-B',
    });
    expect(resolveProjectBridgeId('project-c')).toEqual({
      sourceId: 'project-c',
      legacyId: 'PROJ-C',
    });
    expect(resolveProjectBridgeId('PROJ-C')).toEqual({
      sourceId: 'project-c',
      legacyId: 'PROJ-C',
    });

    const projects = getEnrichedProjects();
    expect(projects).toHaveLength(3);
    const projA = getEnrichedProjectById('PROJ-A');
    expect(projA?.id).toBe('project-a');
    expect(projA?.milestones.length).toBeGreaterThan(0);
    expect(projA?.acceptance.length).toBeGreaterThan(0);
    expect(projA?.allLinkedModuleIds).toContain('m-api-f');
    expect(projA?.allLinkedModuleIds).toContain('m-api-j');
  });

  it('normalizes path & backend aliases and filters getModulesForPath cleanly', () => {
    expect(normalizePathId('internship-7m')).toBe('internship-30w');
    expect(normalizePathId('internship-30w')).toBe('internship-30w');
    expect(toSourcePathId('internship-30w')).toBe('internship-7m');

    expect(normalizePathId('placements')).toBe('placement');
    expect(normalizePathId('placement')).toBe('placement');
    expect(toSourcePathId('placement')).toBe('placements');

    expect(normalizePathId('foundations')).toBe('foundations');
    expect(toSourcePathId('foundations')).toBe('foundations');

    expect(normalizeBackendId('python_fastapi')).toBe('fastapi');
    expect(normalizeBackendId('fastapi')).toBe('fastapi');
    expect(toSourceBackendId('fastapi')).toBe('python_fastapi');

    expect(normalizeBackendId('java_spring')).toBe('spring');
    expect(normalizeBackendId('spring')).toBe('spring');
    expect(toSourceBackendId('spring')).toBe('java_spring');

    const cppFastapi = getModulesForPath('internship-7m', 'cpp', 'python_fastapi').map(m => m.id);
    expect(cppFastapi).not.toContain('m-jvm');
    expect(cppFastapi).toContain('m-python');
    expect(cppFastapi).toContain('m-api-f');
    expect(cppFastapi).not.toContain('m-api-j');
    expect(cppFastapi).not.toContain('m-ai-elective');

    const javaSpring = getModulesForPath('internship-30w', 'java', 'spring').map(m => m.id);
    expect(javaSpring).toContain('m-jvm');
    expect(javaSpring).toContain('m-api-j');
    expect(javaSpring).not.toContain('m-python');
    expect(javaSpring).not.toContain('m-api-f');
    expect(javaSpring).not.toContain('m-ai-elective');

    const placementMods = getModulesForPath('placements', 'java', 'java_spring').map(m => m.id);
    expect(placementMods).toContain('m-ai-elective');

    const foundationsMods = getModulesForPath('foundations', 'cpp', 'fastapi').map(m => m.id);
    expect(foundationsMods).toContain('m-setup');
    expect(foundationsMods).toContain('m-basics');
    expect(foundationsMods).not.toContain('m-hld');
  });

  it('exposes unified 350 deduplicated problems, pattern details, plans, and search', () => {
    const allProblems = getAllProblemsEnriched();
    expect(allProblems).toHaveLength(350);
    expect(new Set(allProblems.map(p => p.providerKey)).size).toBe(350);
    expect(getDsaProblemsEnriched()).toHaveLength(300);
    expect(getSqlProblemsEnriched()).toHaveLength(50);

    const lcp = getProblemByProviderKey('leetcode:longest-common-prefix');
    expect(lcp?.domain).toBe('dsa');
    expect(getProblemByProviderKey('longest-common-prefix')?.providerKey).toBe(
      'leetcode:longest-common-prefix'
    );
    const sqlFirst = getProblemByProviderKey('leetcode:recyclable-and-low-fat-products');
    expect(sqlFirst?.domain).toBe('sql');
    expect(sqlFirst?.fallbackResourceIds).toContain('fallback-pgexercises');

    const patterns = getAllPatternsEnriched();
    expect(patterns).toHaveLength(37);
    const detail = getPatternDetail(patterns[0].id);
    expect(detail).toBeDefined();
    expect(detail!.problems.length).toBe(patterns[0].problemIds.length);
    expect(getProblemsForPattern(patterns[0].id)).toHaveLength(patterns[0].problemIds.length);
    expect(getProblemsForModule('m-sql-basic').length).toBeGreaterThan(0);

    const weeks = getEnrichedWeeklyPlan({ path: 'internship-7m', language: 'java', backend: 'spring' });
    expect(weeks).toHaveLength(30);
    expect(weeks[0].activeModuleIds).not.toContain('m-api-f');

    const months = getEnrichedMonthlyPlan({ path: 'internship-30w', language: 'cpp', backend: 'fastapi' });
    expect(months).toHaveLength(7);
    expect(months[1].scheduledModuleIds).not.toContain('m-jvm');

    const searchHits = searchEnrichedCatalog('TaskFlow', { kinds: ['project'] });
    expect(searchHits.some(hit => hit.id === 'project-a')).toBe(true);
  });
});

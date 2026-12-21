import { describe, expect, it } from 'vitest';
import {
  buildLegacyAdaptedCatalog,
  CATALOG_SCHEMA_VERSION,
  CATALOG_VERSION,
  findObjectives,
  getAccessibleResource,
  getCatalogVersion,
  getLegacyRawCatalog,
  getLesson,
  getLessonWithTasks,
  getModule,
  getPathTemplate,
  getPrerequisiteClosure,
  getProblemBySlug,
  getResource,
  getSharedObjectiveProgress,
  LEGACY_LESSON_MAP,
  LEGACY_MODULE_MAP,
  LEGACY_PHASE_MAP,
  LEGACY_PROJECT_MAP,
  LEGACY_RESOURCE_MAP,
  LEGACY_STORAGE_KEY_INVENTORY,
  LEGACY_SUBJECT_MAP,
  LESSON_ID_REGEX,
  mapCompletedLegacyLessonsToObjectives,
  MODULE_ID_REGEX,
  OBJECTIVE_ID_REGEX,
  ProblemEntrySchema,
  RESOURCE_ID_REGEX,
  ResourceEntrySchema,
  resolvePathCoverage,
  searchCatalog,
  validateCatalog,
  validateRawCatalog,
  type CatalogBundle,
  type ProblemEntry,
} from '../src/lib/curriculum';
import { LEARNING_DAYS, MODULES, PHASES, PROJECT_TEMPLATES, RESOURCES, SUBJECTS } from '../src/lib/db/curriculum-data';
import { GUIDED_COURSES } from '../src/lib/db/guided-courses';
import { STUDY_GUIDANCE } from '../src/lib/db/study-guidance';

function cloneBundle(bundle: CatalogBundle = buildLegacyAdaptedCatalog()): CatalogBundle {
  return structuredClone(bundle);
}

function sampleProblem(overrides: Partial<ProblemEntry> = {}): ProblemEntry {
  return {
    id: 'leetcode:two-sum',
    platform: 'leetcode',
    slug: 'two-sum',
    externalNumber: 1,
    listIds: { 'algomaster-300': 'AM-001', 'striver-a2z': 'S-3.2.1' },
    title: 'Two Sum',
    pattern: 'hash-map',
    domain: 'dsa',
    topics: ['arrays', 'hash-table'],
    difficulty: 'easy',
    url: 'https://leetcode.com/problems/two-sum/',
    sourceLists: ['algomaster-300', 'striver-a2z'],
    tier: 'core',
    estimatedMinutes: 20,
    objectiveIds: ['obj.dsa.arrays-prefix-hashing'],
    accessLevel: 'free',
    checkedAt: '2026-12-20',
    status: 'checked',
    ...overrides,
  };
}

describe('G1 curriculum catalog schema & legacy adapter fidelity', () => {
  it('validates the full adapted legacy catalog with zero errors', () => {
    const bundle = buildLegacyAdaptedCatalog();
    const result = validateCatalog(bundle);
    expect(result.errors).toEqual([]);
    expect(result.valid).toBe(true);
    expect(getCatalogVersion(bundle)).toBe(CATALOG_VERSION);
    expect(bundle.schemaVersion).toBe(CATALOG_SCHEMA_VERSION);
    expect(result.stats.lessons).toBe(50);
    expect(result.stats.tasks).toBe(200);
    expect(result.stats.guidedLessons).toBe(50);
    expect(result.stats.legacyMappedLessons).toBe(50);
    expect(result.stats.paths).toBe(3);
  });

  it('preserves exact legacy records without mutation or dropped IDs', () => {
    const raw = getLegacyRawCatalog();
    expect(raw.learningDays).toBe(LEARNING_DAYS);
    expect(raw.phases).toBe(PHASES);
    expect(raw.modules).toBe(MODULES);
    expect(raw.resources).toBe(RESOURCES);
    expect(raw.subjects).toBe(SUBJECTS);
    expect(raw.projects).toBe(PROJECT_TEMPLATES);
    expect(raw.studyGuidance).toBe(STUDY_GUIDANCE);
    expect(raw.guidedCourses).toBe(GUIDED_COURSES);

    const bundle = buildLegacyAdaptedCatalog();

    // All 50 lessons keep original ID, sequence_index, title, required/optional durations, and task IDs
    expect(bundle.lessons.map(l => l.id)).toEqual(LEARNING_DAYS.map(d => d.id));
    expect(bundle.lessons.map(l => l.legacySequenceIndex)).toEqual(LEARNING_DAYS.map(d => d.sequence_index));
    for (const day of LEARNING_DAYS) {
      const adapted = getLesson(bundle, day.id);
      expect(adapted).toBeDefined();
      expect(adapted!.title).toBe(day.title);
      expect(adapted!.objective).toBe(day.goal);
      expect(adapted!.taskIds).toEqual(day.tasks.map(t => t.id));
      const requiredSum = day.tasks.filter(t => t.required).reduce((s, t) => s + t.estimate_minutes, 0);
      const optionalSum = day.tasks.filter(t => !t.required).reduce((s, t) => s + t.estimate_minutes, 0);
      expect(adapted!.estimatedMinutes).toBe(requiredSum);
      expect(adapted!.optionalMinutes).toBe(optionalSum);
      expect(adapted!.estimatedMinutes + adapted!.optionalMinutes).toBe(day.estimated_minutes);
      expect(adapted!.originalExercise.prompt).toBe(STUDY_GUIDANCE[day.sequence_index].exercise);
      expect(adapted!.recallPrompts[0]?.prompt).toBe(STUDY_GUIDANCE[day.sequence_index].prompt);
    }

    // All 17 legacy modules preserved verbatim
    for (const mod of MODULES) {
      const adapted = getModule(bundle, mod.id);
      expect(adapted).toBeDefined();
      expect(adapted!.title).toBe(mod.title);
      expect(adapted!.prerequisiteModuleIds).toEqual(mod.prereq_codes);
      expect(adapted!.legacyPhaseId).toBe(mod.phase_id);
      expect(adapted!.legacySubjectId).toBe(mod.subject_id);
    }

    // All 41 legacy resources preserved with exact URLs and honest needs_check status
    for (const res of RESOURCES) {
      const adapted = getResource(bundle, res.id);
      expect(adapted).toBeDefined();
      expect(adapted!.url).toBe(res.url);
      expect(adapted!.title).toBe(res.title);
      expect(adapted!.provider).toBe(res.provider);
      expect(adapted!.checkedAt).toBeNull();
      expect(adapted!.status).toBe('needs_check');
    }

    // All legacy maps are complete and satisfy canonical ID regexes
    expect(Object.keys(LEGACY_PHASE_MAP)).toEqual(PHASES.map(p => p.id));
    expect(Object.keys(LEGACY_SUBJECT_MAP)).toEqual(SUBJECTS.map(s => s.id));
    expect(Object.keys(LEGACY_MODULE_MAP)).toEqual(MODULES.map(m => m.id));
    expect(Object.keys(LEGACY_LESSON_MAP)).toEqual(LEARNING_DAYS.map(d => d.id));
    expect(Object.keys(LEGACY_PROJECT_MAP)).toEqual(PROJECT_TEMPLATES.map(p => p.id));
    expect(Object.keys(LEGACY_RESOURCE_MAP)).toEqual(RESOURCES.map(r => r.id));
    expect(Object.values(LEGACY_RESOURCE_MAP).every(r => RESOURCE_ID_REGEX.test(r.canonicalResourceId))).toBe(true);
    expect(new Set(Object.values(LEGACY_RESOURCE_MAP).map(r => r.canonicalResourceId)).size).toBe(41);
    expect(Object.values(LEGACY_LESSON_MAP).every(l => LESSON_ID_REGEX.test(l.canonicalLessonId))).toBe(true);
    expect(new Set(Object.values(LEGACY_LESSON_MAP).map(l => l.canonicalLessonId)).size).toBe(50);
    expect(Object.values(LEGACY_MODULE_MAP).every(m => MODULE_ID_REGEX.test(m.canonicalModuleId))).toBe(true);
    expect(
      Object.values(LEGACY_LESSON_MAP).every(l => l.objectiveIds.every(id => OBJECTIVE_ID_REGEX.test(id)))
    ).toBe(true);
    expect(LEGACY_STORAGE_KEY_INVENTORY.recognizedV1Suffixes).toContain('tasks_P<n>-D<n>');
  });

  it('keeps dated DSA references checked and preserves canonical lesson/resource reverse lookup', () => {
    const bundle = buildLegacyAdaptedCatalog();
    const dsa1 = getLessonWithTasks(bundle, 'les.dsa.arrays-to-vector');
    expect(dsa1?.lesson.legacyLessonId).toBe('P2-D01');
    expect(dsa1?.resources.some(r => r.status === 'checked' && r.checkedAt === '2026-11-02')).toBe(true);

    const striver = getResource(bundle, 'res.striver.a2z');
    expect(striver?.legacyResourceId).toBe('R07');
  });

  it('exposes all three PathTemplates with ordered 30-week internship plan matching cumulative targets', () => {
    const bundle = buildLegacyAdaptedCatalog();
    expect(getPathTemplate(bundle, 'foundations')?.pacing).toBe('self_paced');
    expect(getPathTemplate(bundle, 'placement')?.pacing).toBe('milestone_sprint');

    const internship = getPathTemplate(bundle, 'internship-30w')!;
    expect(internship.weeklyPlan).toHaveLength(30);
    expect(internship.weeklyPlan.map(w => w.weekNumber)).toEqual(Array.from({ length: 30 }, (_, i) => i + 1));

    const monthEndTargets = [4, 8, 12, 17, 21, 25, 30].map(
      weekNum => internship.weeklyPlan.find(w => w.weekNumber === weekNum)!.cumulativeDsaTarget
    );
    expect(monthEndTargets).toEqual([12, 40, 74, 115, 151, 186, 220]);
  });
});

describe('Catalog validator negative rejection cases', () => {
  it('rejects malformed IDs, mismatched problem IDs, non-HTTPS URLs, and undated checked resources', () => {
    const badBundle = cloneBundle();
    badBundle.objectives[0].id = 'Bad Objective ID!';
    const rawResult = validateRawCatalog(badBundle);
    expect(rawResult.valid).toBe(false);
    expect(rawResult.errors.some(e => e.code === 'SCHEMA_INVALID')).toBe(true);

    expect(ProblemEntrySchema.safeParse(sampleProblem({ id: 'two-sum' })).success).toBe(false);
    expect(ProblemEntrySchema.safeParse(sampleProblem({ id: 'cses:two-sum' })).success).toBe(false);
    expect(ProblemEntrySchema.safeParse(sampleProblem({ url: 'http://leetcode.com/problems/two-sum/' })).success).toBe(false);

    expect(
      ResourceEntrySchema.safeParse({
        id: 'res.test.undated',
        url: 'https://example.com/guide',
        provider: 'Example',
        title: 'Undated Guide',
        accessLevel: 'free',
        exactSection: 'Chapter 1',
        purpose: 'Test',
        checkedAt: null,
        status: 'checked',
      }).success
    ).toBe(false);
  });

  it('detects cyclic prerequisites in objectives, modules, path weeks, and dependencyGraph', () => {
    const objCycle = cloneBundle();
    objCycle.objectives[0].prerequisiteIds = ['obj.lang.variables-types-io'];
    const r1 = validateCatalog(objCycle);
    expect(r1.valid).toBe(false);
    expect(r1.errors.some(e => e.code === 'CYCLE_DETECTED' && e.entityType === 'objective')).toBe(true);

    const modCycle = cloneBundle();
    modCycle.modules.find(m => m.id === 'P0.01')!.prerequisiteModuleIds = ['P0.03'];
    const r2 = validateCatalog(modCycle);
    expect(r2.valid).toBe(false);
    expect(r2.errors.some(e => e.code === 'CYCLE_DETECTED' && e.entityType === 'module')).toBe(true);

    const weekCycle = cloneBundle();
    const intern = weekCycle.paths.find(p => p.id === 'internship-30w')!;
    intern.weeklyPlan[0].prerequisiteWeekNumbers = [2];
    const r3 = validateCatalog(weekCycle);
    expect(r3.valid).toBe(false);
    expect(r3.errors.some(e => e.code === 'CYCLE_DETECTED' && e.entityType === 'path')).toBe(true);

    const depCycle = cloneBundle();
    const placement = depCycle.paths.find(p => p.id === 'placement')!;
    placement.dependencyGraph['mod.dsa.graphs-dp'] = ['mod.dsa.advanced'];
    const r4 = validateCatalog(depCycle);
    expect(r4.valid).toBe(false);
    expect(r4.errors.some(e => e.code === 'CYCLE_DETECTED' && e.entityType === 'path')).toBe(true);
  });

  it('rejects paid-only and broken-only required resources, but accepts a paid primary with a free alternate', () => {
    const paidOnly = cloneBundle();
    paidOnly.resources.push({
      id: 'res.paid.only',
      url: 'https://example.com/paid',
      provider: 'PaidCorp',
      title: 'Paid Course',
      accessLevel: 'paid',
      exactSection: 'Lesson 1',
      purpose: 'Paid primary test',
      checkedAt: '2026-12-20',
      status: 'checked',
      alternateIds: [],
      copyrightPolicy: 'link_only',
    });
    const t1 = paidOnly.tasks.find(t => t.id === 'P0-D01-T01')!;
    t1.resourceRefs = [{ resourceId: 'res.paid.only', exactSection: 'Lesson 1', purpose: 'Test' }];
    const paidResult = validateCatalog(paidOnly);
    expect(paidResult.valid).toBe(false);
    expect(paidResult.errors.some(e => e.code === 'PAID_OR_BROKEN_REQUIRED_RESOURCE')).toBe(true);

    // Adding an accessible free alternate resolves the violation
    paidOnly.resources.find(r => r.id === 'res.paid.only')!.alternateIds = ['R02'];
    const withAltResult = validateCatalog(paidOnly);
    expect(withAltResult.valid).toBe(true);
    const resolved = getAccessibleResource(paidOnly, 'res.paid.only');
    expect(resolved?.usedAlternate).toBe(true);
    expect(resolved?.resolved.id).toBe('R02');

    // Broken-only resource is rejected
    const brokenOnly = cloneBundle();
    const r02 = brokenOnly.resources.find(r => r.id === 'R02')!;
    r02.status = 'broken';
    const d01t01 = brokenOnly.tasks.find(t => t.id === 'P0-D01-T01')!;
    d01t01.resourceRefs = [{ resourceId: 'R02', exactSection: 'Week 0', purpose: 'Test' }];
    expect(validateCatalog(brokenOnly).errors.some(e => e.code === 'PAID_OR_BROKEN_REQUIRED_RESOURCE')).toBe(true);
  });

  it('rejects mismatched lesson estimatedMinutes against required task sum', () => {
    const bundle = cloneBundle();
    bundle.lessons[0].estimatedMinutes = 99;
    const result = validateCatalog(bundle);
    expect(result.valid).toBe(false);
    expect(result.errors.some(e => e.code === 'LESSON_DURATION_MISMATCH')).toBe(true);
  });

  it('rejects duplicate canonical problem IDs, slugs, and URLs across lists', () => {
    const dupId = cloneBundle();
    dupId.problems = [sampleProblem(), sampleProblem()];
    expect(validateCatalog(dupId).errors.some(e => e.code === 'DUPLICATE_ID')).toBe(true);

    const dupUrl = cloneBundle();
    dupUrl.problems = [
      sampleProblem(),
      sampleProblem({
        id: 'algomaster:two-sum',
        platform: 'algomaster',
        slug: 'two-sum',
        url: 'https://leetcode.com/problems/two-sum',
      }),
    ];
    expect(validateCatalog(dupUrl).errors.some(e => e.code === 'DUPLICATE_PROBLEM_URL')).toBe(true);

    const validProblemBundle = cloneBundle();
    validProblemBundle.problems = [
      sampleProblem(),
      sampleProblem({
        id: 'leetcode:recyclable-and-low-fat-products',
        platform: 'leetcode',
        slug: 'recyclable-and-low-fat-products',
        externalNumber: 1757,
        listIds: { 'leetcode-sql-50': 'SQL-1757' },
        title: 'Recyclable and Low Fat Products',
        domain: 'sql',
        pattern: 'sql-select',
        topics: ['sql', 'select'],
        difficulty: 'easy',
        url: 'https://leetcode.com/problems/recyclable-and-low-fat-products/',
        sourceLists: ['leetcode-sql-50'],
        tier: 'sql',
        objectiveIds: ['obj.db.sql-core'],
      }),
    ];
    expect(validateCatalog(validProblemBundle).valid).toBe(true);
    expect(getProblemBySlug(validProblemBundle, 'leetcode:two-sum')?.title).toBe('Two Sum');
    expect(getProblemBySlug(validProblemBundle, 'two-sum', 'leetcode')?.id).toBe('leetcode:two-sum');
    expect(getProblemBySlug(validProblemBundle, 'leetcode:recyclable-and-low-fat-products')?.domain).toBe('sql');
  });

  it('rejects missing language or backend variant parity and Python-literacy leakage into Spring', () => {
    const missingLang = cloneBundle();
    delete missingLang.objectives.find(o => o.id === 'obj.lang.variables-types-io')!.languageVariants!.java;
    expect(validateCatalog(missingLang).errors.some(e => e.code === 'MISSING_LANGUAGE_PARITY')).toBe(true);

    const missingBackend = cloneBundle();
    delete missingBackend.objectives.find(o => o.id === 'obj.be.api-crud')!.backendVariants!.spring;
    expect(validateCatalog(missingBackend).errors.some(e => e.code === 'MISSING_BACKEND_PARITY')).toBe(true);

    const springPython = cloneBundle();
    const firstLesson = springPython.lessons[0];
    firstLesson.applicableVariants = { backends: ['spring'] };
    firstLesson.objectiveIds = ['obj.be.python-literacy'];
    expect(validateCatalog(springPython).errors.some(e => e.code === 'PYTHON_LITERACY_ON_SPRING_TRACK')).toBe(true);
  });

  it('rejects dangling foreign keys and mismatched task/lesson ownership', () => {
    const bundle = cloneBundle();
    bundle.tasks[0].problemRefs = ['leetcode:does-not-exist'];
    bundle.lessons[1].taskIds.push('P0-D01-T01');
    const result = validateCatalog(bundle);
    expect(result.valid).toBe(false);
    expect(result.errors.some(e => e.code === 'MISSING_REF')).toBe(true);
    expect(result.errors.some(e => e.code === 'TASK_LESSON_MISMATCH')).toBe(true);
  });
});

describe('Shared objective mapping & AI-retrievable selectors', () => {
  it('credits legacy C++ P0 and P2 lessons across Foundations, Internship, and Placement without claiming mastery', () => {
    const bundle = buildLegacyAdaptedCatalog();
    const allP0 = LEARNING_DAYS.filter(d => d.phase_id === 'P0').map(d => d.id);
    const allP2 = LEARNING_DAYS.filter(d => d.phase_id === 'P2').map(d => d.id);

    const credits = mapCompletedLegacyLessonsToObjectives([...allP0, ...allP2], {
      variant: { language: 'cpp', backend: 'fastapi' },
    });
    expect(credits.length).toBeGreaterThanOrEqual(15);
    expect(credits.every(c => c.creditScope === 'lesson_evidence' && c.masteryAchieved === false)).toBe(true);
    expect(credits.every(c => !c.alternateLanguageExerciseNeeded)).toBe(true);

    // Switching to Java preserves shared concept credit while flagging language-specific exercises
    const javaReport = getSharedObjectiveProgress(bundle, [...allP0, ...allP2], {
      language: 'java',
      backend: 'spring',
    });
    expect(javaReport.byPath.foundations.creditedObjectiveIds.length).toBeGreaterThan(0);
    expect(javaReport.byPath['internship-30w'].creditedObjectiveIds.length).toBeGreaterThan(0);
    expect(javaReport.byPath.placement.creditedObjectiveIds.length).toBeGreaterThan(0);
    expect(javaReport.credits.every(c => c.alternateLanguageExerciseNeeded)).toBe(true);

    // Spring omits Python literacy objective; FastAPI includes it
    const springCoverage = resolvePathCoverage(bundle, 'internship-30w', allP0, {
      language: 'java',
      backend: 'spring',
    });
    const fastapiCoverage = resolvePathCoverage(bundle, 'internship-30w', allP0, {
      language: 'cpp',
      backend: 'fastapi',
    });
    expect(springCoverage.omittedForBackendObjectiveIds).toEqual(['obj.be.python-literacy']);
    expect(fastapiCoverage.omittedForBackendObjectiveIds).toEqual([]);
    expect(springCoverage.totalObjectiveIds).not.toContain('obj.be.python-literacy');
    expect(fastapiCoverage.totalObjectiveIds).toContain('obj.be.python-literacy');
    expect(springCoverage.masteredObjectiveCount).toBe(0);
    expect(springCoverage.alternateLanguagePendingObjectiveIds.length).toBeGreaterThan(0);
    expect(springCoverage.readyObjectiveIds).toContain('obj.lang.memory-references');
  });

  it('supports deterministic objective search, prerequisite closure, and unified catalog search', () => {
    const bundle = buildLegacyAdaptedCatalog();

    const pythonOnSpring = findObjectives(bundle, 'python', { variants: { backend: 'spring' } });
    expect(pythonOnSpring).toEqual([]);
    const pythonOnFastApi = findObjectives(bundle, 'python', { variants: { backend: 'fastapi' } });
    expect(pythonOnFastApi.map(o => o.id)).toContain('obj.be.python-literacy');

    const closure = getPrerequisiteClosure(bundle, 'obj.dsa.binary-search', 'objective');
    expect(closure).toContain('obj.dsa.complexity');
    expect(closure).toContain('obj.lang.program-execution');

    const searchResults = searchCatalog(bundle, 'binary search', { limit: 10 });
    expect(searchResults.length).toBeGreaterThan(0);
    expect(searchResults.every(r => r.catalogVersion === CATALOG_VERSION)).toBe(true);
    expect(searchResults.some(r => r.id === 'obj.dsa.binary-search')).toBe(true);
    expect(searchResults.some(r => r.legacyId === 'P2-D06')).toBe(true);
  });
});

import {
  CatalogBundleSchema,
  type CatalogBundle,
  type CatalogStats,
  type CatalogValidationIssue,
  type CatalogValidationResult,
  type ResourceEntry,
} from './schema';

// ==============================================================================
// PURE CATALOG & GRAPH INTEGRITY VALIDATOR
// ==============================================================================

function findDuplicates(ids: string[]): string[] {
  const seen = new Set<string>();
  const duplicates = new Set<string>();
  for (const id of ids) {
    if (seen.has(id)) duplicates.add(id);
    seen.add(id);
  }
  return [...duplicates];
}

function detectCycles(adjacency: Map<string, string[]>): string[][] {
  // 0 = unvisited, 1 = visiting, 2 = done
  const state = new Map<string, 0 | 1 | 2>();
  const stack: string[] = [];
  const cycles: string[][] = [];
  const reportedKeys = new Set<string>();

  const dfs = (node: string) => {
    state.set(node, 1);
    stack.push(node);

    for (const dep of adjacency.get(node) ?? []) {
      if (!adjacency.has(dep)) continue;
      const depState = state.get(dep) ?? 0;
      if (depState === 1) {
        const startIdx = stack.indexOf(dep);
        const cycle = [...stack.slice(startIdx), dep];
        const key = cycle.join('->');
        if (!reportedKeys.has(key)) {
          reportedKeys.add(key);
          cycles.push(cycle);
        }
      } else if (depState === 0) {
        dfs(dep);
      }
    }

    stack.pop();
    state.set(node, 2);
  };

  for (const node of adjacency.keys()) {
    if ((state.get(node) ?? 0) === 0) dfs(node);
  }

  return cycles;
}

function normalizeUrl(raw: string): string {
  try {
    const parsed = new URL(raw);
    parsed.hostname = parsed.hostname.toLowerCase();
    parsed.hash = '';
    const pathname = parsed.pathname.replace(/\/+$/, '') || '/';
    parsed.pathname = pathname;
    return parsed.toString();
  } catch {
    return raw.trim().toLowerCase().replace(/\/+$/, '');
  }
}

function isResourceAccessible(resource: ResourceEntry | undefined): boolean {
  if (!resource) return false;
  return resource.accessLevel !== 'paid' && resource.status !== 'broken';
}

function hasAccessibleResourceOrAlternate(
  resourceId: string,
  resourceMap: Map<string, ResourceEntry>,
  visited = new Set<string>()
): boolean {
  if (visited.has(resourceId)) return false;
  visited.add(resourceId);

  const resource = resourceMap.get(resourceId);
  if (!resource) return false;
  if (isResourceAccessible(resource)) return true;

  for (const altId of resource.alternateIds) {
    if (hasAccessibleResourceOrAlternate(altId, resourceMap, visited)) return true;
  }
  return false;
}

export function validateCatalog(bundle: CatalogBundle): CatalogValidationResult {
  const errors: CatalogValidationIssue[] = [];
  const warnings: CatalogValidationIssue[] = [];

  const pushError = (
    code: string,
    entityType: CatalogValidationIssue['entityType'],
    entityId: string,
    message: string
  ) => errors.push({ code, severity: 'error', entityType, entityId, message });

  const pushWarning = (
    code: string,
    entityType: CatalogValidationIssue['entityType'],
    entityId: string,
    message: string
  ) => warnings.push({ code, severity: 'warning', entityType, entityId, message });

  // 1. Zod schema check
  const parsed = CatalogBundleSchema.safeParse(bundle);
  if (!parsed.success) {
    for (const issue of parsed.error.issues) {
      pushError(
        'SCHEMA_INVALID',
        'schema',
        issue.path.join('.') || 'bundle',
        issue.message
      );
    }
  }

  // 2. Uniqueness across collections
  const collections: Array<[CatalogValidationIssue['entityType'], { id: string }[]]> = [
    ['objective', bundle.objectives],
    ['resource', bundle.resources],
    ['problem', bundle.problems],
    ['module', bundle.modules],
    ['lesson', bundle.lessons],
    ['task', bundle.tasks],
    ['path', bundle.paths],
  ];
  for (const [entityType, items] of collections) {
    for (const dupId of findDuplicates(items.map(item => item.id))) {
      pushError('DUPLICATE_ID', entityType, dupId, `Duplicate ${entityType} ID '${dupId}'.`);
    }
  }

  // Build lookup maps
  const objectiveMap = new Map(bundle.objectives.map(item => [item.id, item]));
  const resourceMap = new Map(bundle.resources.map(item => [item.id, item]));
  const problemMap = new Map(bundle.problems.map(item => [item.id, item]));
  const moduleMap = new Map(bundle.modules.map(item => [item.id, item]));
  const lessonMap = new Map(bundle.lessons.map(item => [item.id, item]));
  const taskMap = new Map(bundle.tasks.map(item => [item.id, item]));

  // 3. Canonical problem deduplication (platform:slug and URL)
  const seenProblemPairs = new Map<string, string>();
  const seenProblemUrls = new Map<string, string>();
  for (const problem of bundle.problems) {
    const pairKey = `${problem.platform}:${problem.slug}`;
    const existingPairId = seenProblemPairs.get(pairKey);
    if (existingPairId && existingPairId !== problem.id) {
      pushError(
        'DUPLICATE_PROBLEM_SLUG',
        'problem',
        problem.id,
        `Problem '${problem.id}' duplicates canonical slug '${pairKey}' of '${existingPairId}'.`
      );
    } else {
      seenProblemPairs.set(pairKey, problem.id);
    }

    const normUrl = normalizeUrl(problem.url);
    const existingUrlId = seenProblemUrls.get(normUrl);
    if (existingUrlId && existingUrlId !== problem.id) {
      pushError(
        'DUPLICATE_PROBLEM_URL',
        'problem',
        problem.id,
        `Problem '${problem.id}' duplicates canonical URL '${normUrl}' of '${existingUrlId}'.`
      );
    } else {
      seenProblemUrls.set(normUrl, problem.id);
    }

    for (const objId of problem.objectiveIds) {
      if (!objectiveMap.has(objId)) {
        pushError('MISSING_REF', 'problem', problem.id, `Problem references unknown objective '${objId}'.`);
      }
    }
  }

  // 4. Objective references, cycles, and variant parity
  const objectiveAdj = new Map<string, string[]>();
  for (const obj of bundle.objectives) {
    objectiveAdj.set(obj.id, obj.prerequisiteIds);
    for (const prereqId of obj.prerequisiteIds) {
      if (!objectiveMap.has(prereqId)) {
        pushError('MISSING_REF', 'objective', obj.id, `Objective references unknown prerequisite '${prereqId}'.`);
      }
    }

    const langKeys = obj.languageVariants
      ? (['cpp', 'java'] as const).filter(key => obj.languageVariants?.[key] !== undefined)
      : [];
    if (obj.requiresLanguageParity || (langKeys.length > 0 && langKeys.length < 2)) {
      if (!obj.languageVariants?.cpp || !obj.languageVariants?.java) {
        pushError(
          'MISSING_LANGUAGE_PARITY',
          'objective',
          obj.id,
          `Objective '${obj.id}' must define both 'cpp' and 'java' languageVariants.`
        );
      }
    }
    for (const lang of langKeys) {
      for (const resId of obj.languageVariants?.[lang]?.resourceIds ?? []) {
        if (!resourceMap.has(resId)) {
          pushError('MISSING_REF', 'objective', obj.id, `Language variant '${lang}' references unknown resource '${resId}'.`);
        }
      }
    }

    const backendKeys = obj.backendVariants
      ? (['fastapi', 'spring'] as const).filter(key => obj.backendVariants?.[key] !== undefined)
      : [];
    if (obj.requiresBackendParity || (backendKeys.length > 0 && backendKeys.length < 2)) {
      if (!obj.backendVariants?.fastapi || !obj.backendVariants?.spring) {
        pushError(
          'MISSING_BACKEND_PARITY',
          'objective',
          obj.id,
          `Objective '${obj.id}' must define both 'fastapi' and 'spring' backendVariants.`
        );
      }
    }
    for (const be of backendKeys) {
      for (const resId of obj.backendVariants?.[be]?.resourceIds ?? []) {
        if (!resourceMap.has(resId)) {
          pushError('MISSING_REF', 'objective', obj.id, `Backend variant '${be}' references unknown resource '${resId}'.`);
        }
      }
    }
  }
  for (const cycle of detectCycles(objectiveAdj)) {
    pushError('CYCLE_DETECTED', 'objective', cycle[0], `Objective prerequisite cycle detected: ${cycle.join(' -> ')}.`);
  }

  // 5. Resource alternate references
  for (const resource of bundle.resources) {
    for (const altId of resource.alternateIds) {
      if (!resourceMap.has(altId)) {
        pushError('MISSING_REF', 'resource', resource.id, `Resource alternate '${altId}' does not exist.`);
      }
    }
  }

  // 6. Module references and prerequisite cycles
  const moduleAdj = new Map<string, string[]>();
  for (const mod of bundle.modules) {
    moduleAdj.set(mod.id, mod.prerequisiteModuleIds);
    for (const topicId of mod.topicIds) {
      if (!objectiveMap.has(topicId)) {
        pushError('MISSING_REF', 'module', mod.id, `Module references unknown objective '${topicId}'.`);
      }
    }
    for (const prereqId of mod.prerequisiteModuleIds) {
      if (!moduleMap.has(prereqId)) {
        pushError('MISSING_REF', 'module', mod.id, `Module references unknown prerequisite module '${prereqId}'.`);
      }
    }
    for (const nextId of mod.nextModuleIds) {
      if (!moduleMap.has(nextId)) {
        pushError('MISSING_REF', 'module', mod.id, `Module references unknown next module '${nextId}'.`);
      }
    }
    for (const lessonId of mod.lessonIds) {
      if (!lessonMap.has(lessonId)) {
        pushError('MISSING_REF', 'module', mod.id, `Module references unknown lesson '${lessonId}'.`);
      }
    }
  }
  for (const cycle of detectCycles(moduleAdj)) {
    pushError('CYCLE_DETECTED', 'module', cycle[0], `Module prerequisite cycle detected: ${cycle.join(' -> ')}.`);
  }

  // 7. Task references & Spring/Python isolation
  for (const task of bundle.tasks) {
    const parentLesson = lessonMap.get(task.lessonId);
    if (!parentLesson) {
      pushError('MISSING_REF', 'task', task.id, `Task references unknown lesson '${task.lessonId}'.`);
    } else if (!parentLesson.taskIds.includes(task.id)) {
      pushError('TASK_LESSON_MISMATCH', 'task', task.id, `Task '${task.id}' claims lesson '${task.lessonId}' but is missing from lesson.taskIds.`);
    }
    if (!moduleMap.has(task.moduleId)) {
      pushError('MISSING_REF', 'task', task.id, `Task references unknown module '${task.moduleId}'.`);
    }
    for (const ref of task.resourceRefs) {
      const resource = resourceMap.get(ref.resourceId);
      if (!resource) {
        pushError('MISSING_REF', 'task', task.id, `Task references unknown resource '${ref.resourceId}'.`);
      } else if (task.required && !hasAccessibleResourceOrAlternate(ref.resourceId, resourceMap)) {
        pushError(
          'PAID_OR_BROKEN_REQUIRED_RESOURCE',
          'task',
          task.id,
          `Required task '${task.id}' assigns resource '${ref.resourceId}' with no accessible free/freemium/account_free alternate.`
        );
      } else if (task.required && resource.status === 'needs_check') {
        pushWarning(
          'REQUIRED_RESOURCE_NEEDS_CHECK',
          'task',
          task.id,
          `Required task '${task.id}' uses resource '${ref.resourceId}' pending link verification.`
        );
      }
    }
    for (const problemId of task.problemRefs) {
      if (!problemMap.has(problemId)) {
        pushError('MISSING_REF', 'task', task.id, `Task references unknown problem '${problemId}'.`);
      }
    }
  }

  // 8. Lesson refs, required task duration sum, accessible resources, Spring/Python check
  for (const lesson of bundle.lessons) {
    if (!moduleMap.has(lesson.moduleId)) {
      pushError('MISSING_REF', 'lesson', lesson.id, `Lesson references unknown module '${lesson.moduleId}'.`);
    }

    const isSpringOnly =
      lesson.applicableVariants?.backends?.length === 1 &&
      lesson.applicableVariants.backends[0] === 'spring';

    for (const objId of lesson.objectiveIds) {
      const obj = objectiveMap.get(objId);
      if (!obj) {
        pushError('MISSING_REF', 'lesson', lesson.id, `Lesson references unknown objective '${objId}'.`);
      } else if (isSpringOnly && obj.requiresPythonLiteracy) {
        pushError(
          'PYTHON_LITERACY_ON_SPRING_TRACK',
          'lesson',
          lesson.id,
          `Spring-only lesson '${lesson.id}' cannot depend on Python-literacy objective '${objId}'.`
        );
      }
    }

    const resolvedTasks = [];
    const seenOrders = new Set<number>();
    for (const taskId of lesson.taskIds) {
      const task = taskMap.get(taskId);
      if (!task) {
        pushError('MISSING_REF', 'lesson', lesson.id, `Lesson references unknown task '${taskId}'.`);
        continue;
      }
      if (task.lessonId !== lesson.id) {
        pushError(
          'TASK_LESSON_MISMATCH',
          'lesson',
          lesson.id,
          `Lesson '${lesson.id}' lists task '${taskId}' whose lessonId is '${task.lessonId}'.`
        );
      }
      if (seenOrders.has(task.order)) {
        pushError(
          'DUPLICATE_TASK_ORDER',
          'lesson',
          lesson.id,
          `Lesson '${lesson.id}' has duplicate task order ${task.order}.`
        );
      }
      seenOrders.add(task.order);
      resolvedTasks.push(task);
    }

    const requiredTasks = resolvedTasks.filter(task => task.required);
    const requiredSum = requiredTasks.reduce((sum, task) => sum + task.durationMinutes, 0);
    if (resolvedTasks.length > 0 && lesson.estimatedMinutes !== requiredSum) {
      pushError(
        'LESSON_DURATION_MISMATCH',
        'lesson',
        lesson.id,
        `Lesson '${lesson.id}' estimatedMinutes (${lesson.estimatedMinutes}) must equal sum of required task durations (${requiredSum}).`
      );
    }

    const optionalSum = resolvedTasks
      .filter(task => !task.required)
      .reduce((sum, task) => sum + task.durationMinutes, 0);
    if (resolvedTasks.length > 0 && lesson.optionalMinutes !== optionalSum) {
      pushWarning(
        'LESSON_OPTIONAL_DURATION_MISMATCH',
        'lesson',
        lesson.id,
        `Lesson '${lesson.id}' optionalMinutes (${lesson.optionalMinutes}) differs from optional task sum (${optionalSum}).`
      );
    }

    let lessonHasAccessibleResource = false;
    for (const ref of lesson.resourceAssignments) {
      if (!resourceMap.has(ref.resourceId)) {
        pushError('MISSING_REF', 'lesson', lesson.id, `Lesson references unknown resource '${ref.resourceId}'.`);
      } else if (hasAccessibleResourceOrAlternate(ref.resourceId, resourceMap)) {
        lessonHasAccessibleResource = true;
      } else if (!lesson.isOutlineOnly) {
        pushError(
          'PAID_OR_BROKEN_REQUIRED_RESOURCE',
          'lesson',
          lesson.id,
          `Lesson '${lesson.id}' assigns resource '${ref.resourceId}' with no accessible free/freemium/account_free alternate.`
        );
      }
    }

    if (!lesson.isOutlineOnly && requiredTasks.length > 0) {
      const taskHasAccessible = requiredTasks.some(task =>
        task.resourceRefs.some(ref => hasAccessibleResourceOrAlternate(ref.resourceId, resourceMap))
      );
      if (!lessonHasAccessibleResource && !taskHasAccessible) {
        pushError(
          'MISSING_REQUIRED_LESSON_RESOURCE',
          'lesson',
          lesson.id,
          `Required lesson '${lesson.id}' has no accessible free/freemium/account_free resource (directly or via tasks).`
        );
      }

      for (const task of requiredTasks) {
        if (task.kind !== 'learn') continue;
        const ownAccessible = task.resourceRefs.some(ref =>
          hasAccessibleResourceOrAlternate(ref.resourceId, resourceMap)
        );
        if (!ownAccessible && !lessonHasAccessibleResource) {
          pushError(
            'MISSING_REQUIRED_LEARN_RESOURCE',
            'task',
            task.id,
            `Required learn task '${task.id}' has no accessible primary or alternate resource.`
          );
        }
      }
    }
  }

  // 9. Path templates, week ordering/cycles, dependency graph cycles, and allocation sums
  for (const path of bundle.paths) {
    for (const ms of path.milestoneModules) {
      for (const modId of ms.moduleIds) {
        if (!moduleMap.has(modId)) {
          pushError('MISSING_REF', 'path', path.id, `Milestone '${ms.id}' references unknown module '${modId}'.`);
        }
      }
      for (const objId of ms.objectiveIds) {
        if (!objectiveMap.has(objId)) {
          pushError('MISSING_REF', 'path', path.id, `Milestone '${ms.id}' references unknown objective '${objId}'.`);
        }
      }
      if (ms.weekRange && ms.weekRange[0] > ms.weekRange[1]) {
        pushError('INVALID_WEEK_RANGE', 'path', path.id, `Milestone '${ms.id}' has inverted weekRange.`);
      }
    }

    const weekNumbers = path.weeklyPlan.map(week => week.weekNumber);
    for (const dupWeek of findDuplicates(weekNumbers.map(String))) {
      pushError('DUPLICATE_WEEK_NUMBER', 'path', path.id, `Path '${path.id}' has duplicate weekNumber ${dupWeek}.`);
    }
    const weekSet = new Set(weekNumbers);
    for (let i = 1; i < path.weeklyPlan.length; i++) {
      if (path.weeklyPlan[i].weekNumber < path.weeklyPlan[i - 1].weekNumber) {
        pushError('UNORDERED_WEEK_PLAN', 'path', path.id, `Path '${path.id}' weeklyPlan is not sorted ascending.`);
        break;
      }
    }
    if (path.id === 'internship-30w' && path.weeklyPlan.length > 0 && path.weeklyPlan.length !== 30) {
      pushWarning(
        'INCOMPLETE_INTERNSHIP_WEEK_COUNT',
        'path',
        path.id,
        `Path 'internship-30w' defines ${path.weeklyPlan.length} weeks instead of 30.`
      );
    }

    const weekAdj = new Map<string, string[]>();
    for (const week of path.weeklyPlan) {
      weekAdj.set(String(week.weekNumber), week.prerequisiteWeekNumbers.map(String));
      for (const prereqWeek of week.prerequisiteWeekNumbers) {
        if (!weekSet.has(prereqWeek)) {
          pushError(
            'MISSING_WEEK_PREREQ',
            'path',
            path.id,
            `Week ${week.weekNumber} references missing prerequisite week ${prereqWeek}.`
          );
        }
      }
      for (const modId of week.moduleIds) {
        if (!moduleMap.has(modId)) {
          pushError('MISSING_REF', 'path', path.id, `Week ${week.weekNumber} references unknown module '${modId}'.`);
        }
      }
      for (const objId of week.topicIds) {
        if (!objectiveMap.has(objId)) {
          pushError('MISSING_REF', 'path', path.id, `Week ${week.weekNumber} references unknown objective '${objId}'.`);
        }
      }
    }
    for (const cycle of detectCycles(weekAdj)) {
      pushError('CYCLE_DETECTED', 'path', path.id, `Path '${path.id}' week prerequisite cycle: ${cycle.join(' -> ')}.`);
    }

    const depAdj = new Map<string, string[]>();
    for (const [nodeId, deps] of Object.entries(path.dependencyGraph)) {
      depAdj.set(nodeId, deps);
      if (!moduleMap.has(nodeId) && !objectiveMap.has(nodeId)) {
        pushError('MISSING_REF', 'path', path.id, `dependencyGraph node '${nodeId}' does not match any module or objective.`);
      }
      for (const depId of deps) {
        if (!moduleMap.has(depId) && !objectiveMap.has(depId)) {
          pushError('MISSING_REF', 'path', path.id, `dependencyGraph edge '${nodeId}' -> '${depId}' references unknown node.`);
        }
      }
    }
    for (const cycle of detectCycles(depAdj)) {
      pushError('CYCLE_DETECTED', 'path', path.id, `Path '${path.id}' dependencyGraph cycle: ${cycle.join(' -> ')}.`);
    }

    if (path.capacityProfile) {
      const { dsa, engineering, csSql, careerRevision } = path.capacityProfile.allocationPct;
      const totalPct = dsa + engineering + csSql + careerRevision;
      if (Math.abs(totalPct - 100) > 0.001) {
        pushError(
          'ALLOCATION_PCT_SUM',
          'path',
          path.id,
          `Path '${path.id}' allocationPct sums to ${totalPct}%, expected 100%.`
        );
      }
    }
  }

  const stats: CatalogStats = {
    objectives: bundle.objectives.length,
    resources: bundle.resources.length,
    problems: bundle.problems.length,
    modules: bundle.modules.length,
    lessons: bundle.lessons.length,
    tasks: bundle.tasks.length,
    paths: bundle.paths.length,
    guidedLessons: bundle.lessons.filter(lesson => !lesson.isOutlineOnly).length,
    legacyMappedLessons: bundle.lessons.filter(lesson => Boolean(lesson.legacyLessonId)).length,
  };

  return { valid: errors.length === 0, errors, warnings, stats };
}

export function validateRawCatalog(input: unknown): CatalogValidationResult {
  const parsed = CatalogBundleSchema.safeParse(input);
  if (!parsed.success) {
    return {
      valid: false,
      errors: parsed.error.issues.map(issue => ({
        code: 'SCHEMA_INVALID',
        severity: 'error',
        entityType: 'schema',
        entityId: issue.path.join('.') || 'bundle',
        message: issue.message,
      })),
      warnings: [],
      stats: {
        objectives: 0,
        resources: 0,
        problems: 0,
        modules: 0,
        lessons: 0,
        tasks: 0,
        paths: 0,
        guidedLessons: 0,
        legacyMappedLessons: 0,
      },
    };
  }
  return validateCatalog(parsed.data);
}

export function assertValidCatalog(bundle: CatalogBundle): void {
  const result = validateCatalog(bundle);
  if (!result.valid) {
    const summary = result.errors.map(err => `[${err.code}] ${err.entityType}:${err.entityId} — ${err.message}`).join('\n');
    throw new Error(`Invalid curriculum catalog (${result.errors.length} error(s)):\n${summary}`);
  }
}

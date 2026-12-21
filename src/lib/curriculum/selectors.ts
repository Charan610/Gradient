import {
  LEGACY_LESSON_MAP,
  LEGACY_RESOURCE_MAP,
  mapCompletedLegacyLessonsToObjectives,
  type SharedObjectiveCredit,
} from './legacy-map';
import type {
  ApplicableVariants,
  CatalogBundle,
  CurriculumLesson,
  CurriculumModule,
  CurriculumTask,
  DomainId,
  PathId,
  PathTemplate,
  ProblemEntry,
  ResourceEntry,
  TopicObjective,
  VariantSelection,
} from './schema';

// ==============================================================================
// PURE, AI-RETRIEVABLE & UI-READY CURRICULUM SELECTORS (M0 CONTRACT)
// Zero network, storage, or model execution side effects.
// ==============================================================================

export interface FindObjectivesOptions {
  domain?: DomainId;
  pathId?: PathId;
  variants?: Partial<VariantSelection>;
  limit?: number;
}

export interface SearchCatalogOptions {
  kinds?: Array<'objective' | 'module' | 'lesson' | 'resource' | 'problem' | 'path'>;
  limit?: number;
}

export interface CatalogSearchResult {
  kind: 'objective' | 'module' | 'lesson' | 'resource' | 'problem' | 'path';
  id: string;
  title: string;
  summary: string;
  catalogVersion: string;
  legacyId?: string;
  url?: string;
}

export interface PathCoverageReport {
  pathId: PathId;
  catalogVersion: string;
  totalObjectiveIds: string[];
  /** Objectives with at least one completed lesson providing evidence (NOT necessarily mastered). */
  lessonEvidenceObjectiveIds: string[];
  remainingObjectiveIds: string[];
  /** Objectives whose prerequisites are all satisfied by lessonEvidenceObjectiveIds. */
  readyObjectiveIds: string[];
  /** Legacy C++ lessons credited toward shared objectives that still need Java exercises when Java is selected. */
  alternateLanguagePendingObjectiveIds: string[];
  /** Python literacy objectives omitted when backend is 'spring'. */
  omittedForBackendObjectiveIds: string[];
  completionEvidencePct: number;
  masteredObjectiveCount: 0;
}

export interface SharedObjectiveProgressReport {
  catalogVersion: string;
  credits: SharedObjectiveCredit[];
  byPath: Record<
    PathId,
    {
      creditedObjectiveIds: string[];
      totalPathObjectives: number;
      evidenceCoveragePct: number;
    }
  >;
}

export function getCatalogVersion(bundle: CatalogBundle): string {
  return bundle.catalogVersion;
}

export function getObjective(
  bundle: CatalogBundle,
  objectiveId: string
): TopicObjective | undefined {
  return bundle.objectives.find(item => item.id === objectiveId);
}

export function getModule(
  bundle: CatalogBundle,
  moduleId: string
): CurriculumModule | undefined {
  return bundle.modules.find(item => item.id === moduleId || item.legacyModuleId === moduleId);
}

function matchesVariants(
  applicable: ApplicableVariants | undefined,
  selection: Partial<VariantSelection> | undefined
): boolean {
  if (!applicable || !selection) return true;
  if (selection.language && applicable.languages && !applicable.languages.includes(selection.language)) {
    return false;
  }
  if (selection.backend && applicable.backends && !applicable.backends.includes(selection.backend)) {
    return false;
  }
  if (selection.backend === 'spring' && applicable.requiresPythonLiteracy) {
    return false;
  }
  return true;
}

export function findObjectives(
  bundle: CatalogBundle,
  query: string,
  options: FindObjectivesOptions = {}
): TopicObjective[] {
  const term = query.trim().toLowerCase();
  const limit = options.limit ?? 20;

  return bundle.objectives
    .filter(obj => {
      if (options.domain && obj.domain !== options.domain) return false;
      if (options.pathId && !obj.sharedAcrossPaths.includes(options.pathId)) return false;
      if (options.variants?.backend === 'spring' && obj.requiresPythonLiteracy) return false;
      if (!term) return true;
      const haystack = [
        obj.id,
        obj.title,
        obj.domain,
        ...obj.outcomes,
        ...obj.legacyCodes,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(term);
    })
    .slice(0, Math.max(0, limit));
}

export function getLesson(
  bundle: CatalogBundle,
  lessonId: string
): CurriculumLesson | undefined {
  const direct = bundle.lessons.find(
    item => item.id === lessonId || item.legacyLessonId === lessonId
  );
  if (direct) return direct;

  // Allow resolving by canonical lesson ID mapped in legacy-map.ts
  const mapping = Object.values(LEGACY_LESSON_MAP).find(
    entry => entry.canonicalLessonId === lessonId
  );
  if (mapping) {
    return bundle.lessons.find(item => item.legacyLessonId === mapping.legacyLessonId);
  }
  return undefined;
}

export function getTasksForLesson(
  bundle: CatalogBundle,
  lessonId: string,
  variants?: Partial<VariantSelection>
): CurriculumTask[] {
  const lesson = getLesson(bundle, lessonId);
  if (!lesson) return [];
  const taskMap = new Map(bundle.tasks.map(task => [task.id, task]));
  return lesson.taskIds
    .map(id => taskMap.get(id))
    .filter((task): task is CurriculumTask => Boolean(task))
    .filter(task => matchesVariants(task.applicableVariants, variants))
    .sort((a, b) => a.order - b.order);
}

export function getResource(
  bundle: CatalogBundle,
  resourceId: string
): ResourceEntry | undefined {
  const direct = bundle.resources.find(
    item => item.id === resourceId || item.legacyResourceId === resourceId
  );
  if (direct) return direct;

  const mapping = Object.values(LEGACY_RESOURCE_MAP).find(
    entry => entry.canonicalResourceId === resourceId
  );
  if (mapping) {
    return bundle.resources.find(item => item.legacyResourceId === mapping.legacyResourceId);
  }
  return undefined;
}

export function getAccessibleResource(
  bundle: CatalogBundle,
  resourceId: string
): { primary: ResourceEntry; resolved: ResourceEntry; usedAlternate: boolean } | undefined {
  const primary = getResource(bundle, resourceId);
  if (!primary) return undefined;

  const visited = new Set<string>([primary.id]);
  const queue: ResourceEntry[] = [primary];

  while (queue.length > 0) {
    const current = queue.shift()!;
    if (current.accessLevel !== 'paid' && current.status !== 'broken') {
      return { primary, resolved: current, usedAlternate: current.id !== primary.id };
    }
    for (const altId of current.alternateIds) {
      if (visited.has(altId)) continue;
      visited.add(altId);
      const alt = getResource(bundle, altId);
      if (alt) queue.push(alt);
    }
  }

  return undefined;
}

export function getLessonWithTasks(
  bundle: CatalogBundle,
  lessonId: string,
  variants?: Partial<VariantSelection>
): {
  lesson: CurriculumLesson;
  tasks: CurriculumTask[];
  resources: ResourceEntry[];
  problems: ProblemEntry[];
} | undefined {
  const lesson = getLesson(bundle, lessonId);
  if (!lesson) return undefined;
  const tasks = getTasksForLesson(bundle, lesson.id, variants);

  const resourceIds = new Set<string>([
    ...lesson.resourceAssignments.map(ref => ref.resourceId),
    ...tasks.flatMap(task => task.resourceRefs.map(ref => ref.resourceId)),
  ]);
  const resources = [...resourceIds]
    .map(id => getResource(bundle, id))
    .filter((res): res is ResourceEntry => Boolean(res));

  const problemIds = new Set(tasks.flatMap(task => task.problemRefs));
  const problems = [...problemIds]
    .map(id => bundle.problems.find(problem => problem.id === id))
    .filter((problem): problem is ProblemEntry => Boolean(problem));

  return { lesson, tasks, resources, problems };
}

export function getPathTemplate(
  bundle: CatalogBundle,
  pathId: PathId
): PathTemplate | undefined {
  return bundle.paths.find(item => item.id === pathId);
}

export function getProblemBySlug(
  bundle: CatalogBundle,
  canonicalOrSlug: string,
  platform?: string
): ProblemEntry | undefined {
  const normalized = canonicalOrSlug.trim().toLowerCase();
  if (normalized.includes(':')) {
    return bundle.problems.find(item => item.id === normalized);
  }
  const normalizedPlatform = platform?.trim().toLowerCase();
  return bundle.problems.find(item =>
    normalizedPlatform
      ? item.platform === normalizedPlatform && item.slug === normalized
      : item.slug === normalized
  );
}

function collectPathObjectiveIds(
  bundle: CatalogBundle,
  path: PathTemplate,
  variants?: Partial<VariantSelection>
): { included: string[]; omittedForBackend: string[] } {
  const objSet = new Set<string>();
  for (const ms of path.milestoneModules) {
    for (const objId of ms.objectiveIds) objSet.add(objId);
  }
  for (const week of path.weeklyPlan) {
    for (const objId of week.topicIds) objSet.add(objId);
  }
  for (const obj of bundle.objectives) {
    if (obj.sharedAcrossPaths.includes(path.id)) objSet.add(obj.id);
  }

  const included: string[] = [];
  const omittedForBackend: string[] = [];
  const objMap = new Map(bundle.objectives.map(item => [item.id, item]));

  for (const id of [...objSet].sort()) {
    const obj = objMap.get(id);
    if (!obj) continue;
    if (variants?.backend === 'spring' && obj.requiresPythonLiteracy) {
      omittedForBackend.push(id);
      continue;
    }
    included.push(id);
  }

  return { included, omittedForBackend };
}

export function resolvePathCoverage(
  bundle: CatalogBundle,
  pathId: PathId,
  completedLessonIds: readonly string[],
  variants?: Partial<VariantSelection>
): PathCoverageReport {
  const path = getPathTemplate(bundle, pathId);
  if (!path) {
    return {
      pathId,
      catalogVersion: bundle.catalogVersion,
      totalObjectiveIds: [],
      lessonEvidenceObjectiveIds: [],
      remainingObjectiveIds: [],
      readyObjectiveIds: [],
      alternateLanguagePendingObjectiveIds: [],
      omittedForBackendObjectiveIds: [],
      completionEvidencePct: 0,
      masteredObjectiveCount: 0,
    };
  }

  const { included, omittedForBackend } = collectPathObjectiveIds(bundle, path, variants);
  const includedSet = new Set(included);
  const evidenceSet = new Set<string>();
  const alternateLangPending = new Set<string>();
  const objMap = new Map(bundle.objectives.map(item => [item.id, item]));

  for (const completedId of completedLessonIds) {
    const lesson = getLesson(bundle, completedId);
    if (lesson) {
      const lessonLangs = lesson.applicableVariants?.languages;
      const altNeeded = Boolean(
        variants?.language && lessonLangs && !lessonLangs.includes(variants.language)
      );
      for (const objId of lesson.objectiveIds) {
        if (!includedSet.has(objId)) continue;
        evidenceSet.add(objId);
        if (altNeeded) alternateLangPending.add(objId);
      }
      continue;
    }

    const legacyMapping = LEGACY_LESSON_MAP[completedId];
    if (!legacyMapping) continue;
    for (const objId of legacyMapping.objectiveIds) {
      if (!includedSet.has(objId)) continue;
      evidenceSet.add(objId);
      if (variants?.language && variants.language !== legacyMapping.variant) {
        alternateLangPending.add(objId);
      }
    }
  }

  const lessonEvidenceObjectiveIds = included.filter(id => evidenceSet.has(id));
  const remainingObjectiveIds = included.filter(id => !evidenceSet.has(id));
  const readyObjectiveIds = remainingObjectiveIds.filter(id => {
    const obj = objMap.get(id);
    if (!obj) return false;
    return obj.prerequisiteIds.every(prereqId =>
      omittedForBackend.includes(prereqId) || evidenceSet.has(prereqId)
    );
  });

  const pct =
    included.length === 0
      ? 0
      : Math.round((lessonEvidenceObjectiveIds.length / included.length) * 1000) / 10;

  return {
    pathId,
    catalogVersion: bundle.catalogVersion,
    totalObjectiveIds: included,
    lessonEvidenceObjectiveIds,
    remainingObjectiveIds,
    readyObjectiveIds,
    alternateLanguagePendingObjectiveIds: [...alternateLangPending].sort(),
    omittedForBackendObjectiveIds: omittedForBackend,
    completionEvidencePct: pct,
    masteredObjectiveCount: 0,
  };
}

export function getSharedObjectiveProgress(
  bundle: CatalogBundle,
  completedLegacyLessonIds: readonly string[],
  variants?: Partial<VariantSelection>
): SharedObjectiveProgressReport {
  const credits = mapCompletedLegacyLessonsToObjectives(completedLegacyLessonIds, {
    variant: variants,
  });
  const paths: PathId[] = ['foundations', 'internship-30w', 'placement'];

  const byPath = Object.fromEntries(
    paths.map(pathId => {
      const coverage = resolvePathCoverage(bundle, pathId, completedLegacyLessonIds, variants);
      return [
        pathId,
        {
          creditedObjectiveIds: coverage.lessonEvidenceObjectiveIds,
          totalPathObjectives: coverage.totalObjectiveIds.length,
          evidenceCoveragePct: coverage.completionEvidencePct,
        },
      ];
    })
  ) as SharedObjectiveProgressReport['byPath'];

  return { catalogVersion: bundle.catalogVersion, credits, byPath };
}

export function getPrerequisiteClosure(
  bundle: CatalogBundle,
  id: string,
  kind: 'objective' | 'module'
): string[] {
  const visited = new Set<string>();
  const ordered: string[] = [];

  const visit = (currentId: string) => {
    if (visited.has(currentId)) return;
    visited.add(currentId);
    const deps =
      kind === 'objective'
        ? getObjective(bundle, currentId)?.prerequisiteIds ?? []
        : getModule(bundle, currentId)?.prerequisiteModuleIds ?? [];
    for (const depId of deps) visit(depId);
    if (currentId !== id) ordered.push(currentId);
  };

  visit(id);
  return ordered;
}

export function searchCatalog(
  bundle: CatalogBundle,
  query: string,
  options: SearchCatalogOptions = {}
): CatalogSearchResult[] {
  const term = query.trim().toLowerCase();
  const limit = options.limit ?? 20;
  const allow = new Set(
    options.kinds ?? ['objective', 'module', 'lesson', 'resource', 'problem', 'path']
  );

  const results: CatalogSearchResult[] = [];
  const pushIfMatch = (entry: CatalogSearchResult, extra = '') => {
    if (results.length >= limit) return;
    if (!term || `${entry.id} ${entry.title} ${entry.summary} ${entry.legacyId ?? ''} ${extra}`.toLowerCase().includes(term)) {
      results.push(entry);
    }
  };

  if (allow.has('path')) {
    for (const path of bundle.paths) {
      pushIfMatch({
        kind: 'path',
        id: path.id,
        title: path.title,
        summary: path.description,
        catalogVersion: bundle.catalogVersion,
      });
    }
  }
  if (allow.has('objective')) {
    for (const obj of bundle.objectives) {
      pushIfMatch(
        {
          kind: 'objective',
          id: obj.id,
          title: obj.title,
          summary: obj.outcomes[0],
          catalogVersion: bundle.catalogVersion,
        },
        obj.legacyCodes.join(' ')
      );
    }
  }
  if (allow.has('module')) {
    for (const mod of bundle.modules) {
      pushIfMatch({
        kind: 'module',
        id: mod.id,
        title: mod.title,
        summary: mod.originalIntro,
        catalogVersion: bundle.catalogVersion,
        legacyId: mod.legacyModuleId,
      });
    }
  }
  if (allow.has('lesson')) {
    for (const lesson of bundle.lessons) {
      pushIfMatch({
        kind: 'lesson',
        id: lesson.id,
        title: lesson.title,
        summary: lesson.objective,
        catalogVersion: bundle.catalogVersion,
        legacyId: lesson.legacyLessonId,
      });
    }
  }
  if (allow.has('problem')) {
    for (const problem of bundle.problems) {
      pushIfMatch(
        {
          kind: 'problem',
          id: problem.id,
          title: problem.title,
          summary: `${problem.difficulty} · ${problem.pattern}`,
          catalogVersion: bundle.catalogVersion,
          url: problem.url,
        },
        `${problem.topics.join(' ')} ${problem.sourceLists.join(' ')}`
      );
    }
  }
  if (allow.has('resource')) {
    for (const resource of bundle.resources) {
      pushIfMatch(
        {
          kind: 'resource',
          id: resource.id,
          title: resource.title,
          summary: `${resource.provider} · ${resource.accessLevel} · ${resource.status}`,
          catalogVersion: bundle.catalogVersion,
          legacyId: resource.legacyResourceId,
          url: resource.url,
        },
        resource.purpose
      );
    }
  }

  return results;
}

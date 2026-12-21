import { COURSE_GUIDES } from '../db/course-guides';
import {
  LEARNING_DAYS,
  MODULES,
  PHASES,
  PROJECT_TEMPLATES,
  RESOURCES,
  SUBJECTS,
} from '../db/curriculum-data';
import { GUIDED_COURSES } from '../db/guided-courses';
import { STUDY_GUIDANCE } from '../db/study-guidance';
import type {
  DayTask,
  LearningDay,
  ModuleItem,
  ResourceItem,
  TaskKind as LegacyTaskKind,
} from '../db/types';
import { LEGACY_LESSON_MAP, LEGACY_MODULE_MAP, LEGACY_RESOURCE_MAP } from './legacy-map';
import { CORE_OBJECTIVES } from './objectives';
import { OUTLINE_MODULES, PATH_TEMPLATES } from './path-templates';
import {
  CATALOG_SCHEMA_VERSION,
  CATALOG_VERSION,
  type AccessLevel,
  type CatalogBundle,
  type CurriculumLesson,
  type CurriculumModule,
  type CurriculumTask,
  type ResourceAssignment,
  type ResourceEntry,
  type TaskKind,
} from './schema';

// ==============================================================================
// PURE LEGACY CATALOG ADAPTER
// Exposes existing src/lib/db/* records through unified catalog contracts
// without mutating legacy data or altering original IDs, sequence, or URLs.
// ==============================================================================

const LEGACY_DSA_REF_CHECKED_DATE = '2026-11-02';

export function getLegacyRawCatalog() {
  return {
    phases: PHASES,
    subjects: SUBJECTS,
    modules: MODULES,
    learningDays: LEARNING_DAYS,
    resources: RESOURCES,
    projects: PROJECT_TEMPLATES,
    studyGuidance: STUDY_GUIDANCE,
    guidedCourses: GUIDED_COURSES,
    courseGuides: COURSE_GUIDES,
  };
}

function mapLegacyAccessLevel(level: ResourceItem['access_level']): AccessLevel {
  switch (level) {
    case 'free':
      return 'free';
    case 'paid_optional':
      return 'freemium';
    case 'paid_required':
      return 'paid';
  }
}

function mapLegacyTaskKind(kind: LegacyTaskKind): TaskKind {
  switch (kind) {
    case 'learn':
      return 'learn';
    case 'practice':
      return 'practice';
    case 'apply':
      return 'implement';
    case 'review':
      return 'recall';
  }
}

function inferProviderFromUrl(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return 'External Reference';
  }
}

function adaptLegacyResource(resource: ResourceItem): ResourceEntry {
  return {
    id: resource.id,
    legacyResourceId: resource.id,
    url: resource.url,
    provider: resource.provider,
    title: resource.title,
    accessLevel: mapLegacyAccessLevel(resource.access_level),
    exactSection: resource.source_notes,
    purpose: resource.source_notes,
    // Legacy ResourceItem carries no check date; mark needs_check honestly until re-verified.
    checkedAt: null,
    status: 'needs_check',
    alternateIds: [],
    fallbackNotes: LEGACY_RESOURCE_MAP[resource.id]?.note,
    avoidNotes: resource.avoid_notes,
    copyrightPolicy: 'link_only',
  };
}

function buildDsaGuidanceResources(): {
  resources: ResourceEntry[];
  resourceIdByDayId: Map<string, string>;
} {
  const resources: ResourceEntry[] = [];
  const resourceIdByDayId = new Map<string, string>();

  for (const day of LEARNING_DAYS) {
    if (day.phase_id !== 'P2') continue;
    const guide = STUDY_GUIDANCE[day.sequence_index];
    if (!guide?.reference) continue;
    const indexPart = day.id.split('-')[1]?.toLowerCase() ?? `d${day.sequence_index}`;
    const resId = `res.legacy-dsa.${indexPart}`;
    resourceIdByDayId.set(day.id, resId);
    resources.push({
      id: resId,
      url: guide.reference.url,
      provider: inferProviderFromUrl(guide.reference.url),
      title: guide.reference.title,
      accessLevel: 'free',
      exactSection: guide.reference.focus,
      purpose: guide.reference.focus,
      // Explicitly documented in src/lib/db/dsa-curriculum.ts line 17.
      checkedAt: LEGACY_DSA_REF_CHECKED_DATE,
      status: 'checked',
      alternateIds: [],
      copyrightPolicy: 'link_only',
    });
  }

  return { resources, resourceIdByDayId };
}

function adaptLegacyTask(
  task: DayTask,
  day: LearningDay,
  fallbackModuleId: string,
  dsaResourceId?: string
): CurriculumTask {
  const resourceRefs: ResourceAssignment[] = (task.assigned_resources ?? []).map(item => ({
    resourceId: item.resource_id,
    exactSection: item.exact_assigned_sections,
    purpose: item.purpose,
    ...(item.note_what_to_skip ? { noteWhatToSkip: item.note_what_to_skip } : {}),
    variant: 'cpp',
  }));

  if (resourceRefs.length === 0 && task.kind === 'learn' && dsaResourceId) {
    const guide = STUDY_GUIDANCE[day.sequence_index];
    if (guide?.reference) {
      resourceRefs.push({
        resourceId: dsaResourceId,
        exactSection: guide.reference.focus,
        purpose: guide.reference.focus,
        variant: 'cpp',
      });
    }
  }

  return {
    id: task.id,
    legacyTaskId: task.id,
    lessonId: day.id,
    moduleId: task.module_id ?? fallbackModuleId,
    order: task.task_order,
    kind: mapLegacyTaskKind(task.kind),
    title: task.title,
    durationMinutes: task.estimate_minutes,
    required: task.required,
    resourceRefs,
    problemRefs: [],
    instructions: task.instructions,
    observableCriteria: task.validation_criteria,
    applicableVariants: { languages: ['cpp'] },
  };
}

function adaptLegacyLesson(day: LearningDay, tasks: CurriculumTask[]): CurriculumLesson {
  const mapping = LEGACY_LESSON_MAP[day.id];
  const guide = STUDY_GUIDANCE[day.sequence_index];
  const requiredMinutes = tasks
    .filter(task => task.required)
    .reduce((sum, task) => sum + task.durationMinutes, 0);
  const optionalMinutes = tasks
    .filter(task => !task.required)
    .reduce((sum, task) => sum + task.durationMinutes, 0);

  const resourceAssignments: ResourceAssignment[] = [];
  const seenKeys = new Set<string>();
  for (const task of tasks) {
    for (const ref of task.resourceRefs) {
      const dedupeKey = `${ref.resourceId}|${ref.exactSection}`;
      if (seenKeys.has(dedupeKey)) continue;
      seenKeys.add(dedupeKey);
      resourceAssignments.push(ref);
    }
  }

  const evidenceCriteria = tasks
    .filter(task => task.required)
    .map(task => task.observableCriteria);

  return {
    id: day.id,
    legacyLessonId: day.id,
    legacyPhaseId: day.phase_id,
    legacySequenceIndex: day.sequence_index,
    moduleId: mapping?.legacyModuleId ?? day.tasks.find(t => t.module_id)?.module_id ?? 'P0.01',
    title: day.title,
    objective: day.goal,
    objectiveIds: mapping ? [...mapping.objectiveIds] : ['obj.lang.program-execution'],
    taskIds: tasks.map(task => task.id),
    // Strictly derived from required tasks; optionalMinutes retains legacy total parity.
    estimatedMinutes: requiredMinutes,
    optionalMinutes,
    resourceAssignments,
    originalExercise: {
      prompt: guide?.exercise ?? day.goal,
      checks: guide?.checks ?? evidenceCriteria[0] ?? day.goal,
      ...(guide?.hint ? { hint: guide.hint } : {}),
    },
    recallPrompts: guide ? [{ prompt: guide.prompt, answer: guide.answer }] : [],
    evidenceCriteria: evidenceCriteria.length > 0 ? evidenceCriteria : [day.goal],
    applicableVariants: { languages: ['cpp'] },
    isLegacyAdapter: true,
    isOutlineOnly: false,
  };
}

function adaptLegacyModule(
  mod: ModuleItem,
  lessonsByModuleId: Map<string, string[]>,
  nextByModuleId: Map<string, string[]>
): CurriculumModule {
  const mapping = LEGACY_MODULE_MAP[mod.id];
  const lessonIds = lessonsByModuleId.get(mod.id) ?? [];
  return {
    id: mod.id,
    legacyModuleId: mod.id,
    legacyPhaseId: mod.phase_id,
    legacySubjectId: mod.subject_id as CurriculumModule['legacySubjectId'],
    domain: mapping?.domain ?? 'lang',
    title: mod.title,
    topicIds: mapping ? [...mapping.objectiveIds] : ['obj.lang.program-execution'],
    objectives: [...mod.learning_outcomes],
    prerequisiteModuleIds: [...mod.prereq_codes],
    originalIntro: mod.learning_outcomes.join(' '),
    lessonIds,
    expectedMinutes: mod.expected_minutes,
    completionCriteria: [...mod.learning_outcomes],
    nextModuleIds: nextByModuleId.get(mod.id) ?? [],
    isGuided: lessonIds.length > 0,
  };
}

/**
 * Builds the unified G1 CatalogBundle wrapping all legacy records (50 guided
 * lessons, 200 tasks, 17 legacy modules, 41 legacy resources + 20 dated DSA
 * references) alongside shared objectives, outline modules, and 3 PathTemplates.
 */
export function buildLegacyAdaptedCatalog(): CatalogBundle {
  const { resources: dsaResources, resourceIdByDayId } = buildDsaGuidanceResources();
  const resources: ResourceEntry[] = [
    ...RESOURCES.map(adaptLegacyResource),
    ...dsaResources,
  ];

  const tasks: CurriculumTask[] = [];
  const lessons: CurriculumLesson[] = [];
  const lessonsByModuleId = new Map<string, string[]>();

  for (const day of LEARNING_DAYS) {
    const mapping = LEGACY_LESSON_MAP[day.id];
    const fallbackModuleId = mapping?.legacyModuleId ?? day.tasks.find(t => t.module_id)?.module_id ?? 'P0.01';
    const dsaResId = resourceIdByDayId.get(day.id);
    const dayTasks = day.tasks.map(task => adaptLegacyTask(task, day, fallbackModuleId, dsaResId));
    const adaptedLesson = adaptLegacyLesson(day, dayTasks);

    tasks.push(...dayTasks);
    lessons.push(adaptedLesson);

    const existing = lessonsByModuleId.get(adaptedLesson.moduleId) ?? [];
    existing.push(adaptedLesson.id);
    lessonsByModuleId.set(adaptedLesson.moduleId, existing);
  }

  const nextByModuleId = new Map<string, string[]>();
  for (const mod of MODULES) {
    for (const prereq of mod.prereq_codes) {
      const next = nextByModuleId.get(prereq) ?? [];
      if (!next.includes(mod.id)) next.push(mod.id);
      nextByModuleId.set(prereq, next);
    }
  }
  for (const outline of OUTLINE_MODULES) {
    for (const prereq of outline.prerequisiteModuleIds) {
      const next = nextByModuleId.get(prereq) ?? [];
      if (!next.includes(outline.id)) next.push(outline.id);
      nextByModuleId.set(prereq, next);
    }
  }

  const modules: CurriculumModule[] = [
    ...MODULES.map(mod => adaptLegacyModule(mod, lessonsByModuleId, nextByModuleId)),
    ...OUTLINE_MODULES.map(outline => ({
      ...outline,
      topicIds: [...outline.topicIds],
      objectives: [...outline.objectives],
      prerequisiteModuleIds: [...outline.prerequisiteModuleIds],
      lessonIds: [...outline.lessonIds],
      completionCriteria: [...outline.completionCriteria],
      nextModuleIds: nextByModuleId.get(outline.id) ?? [...outline.nextModuleIds],
    })),
  ];

  return {
    catalogVersion: CATALOG_VERSION,
    schemaVersion: CATALOG_SCHEMA_VERSION,
    generatedAt: '2026-12-20',
    objectives: CORE_OBJECTIVES.map(obj => ({
      ...obj,
      outcomes: [...obj.outcomes],
      prerequisiteIds: [...obj.prerequisiteIds],
      sharedAcrossPaths: [...obj.sharedAcrossPaths],
      legacyCodes: [...obj.legacyCodes],
      masteryRubric: {
        ...obj.masteryRubric,
        criteria: [...obj.masteryRubric.criteria],
      },
      ...(obj.languageVariants
        ? {
            languageVariants: {
              ...(obj.languageVariants.cpp
                ? { cpp: { ...obj.languageVariants.cpp, resourceIds: [...obj.languageVariants.cpp.resourceIds] } }
                : {}),
              ...(obj.languageVariants.java
                ? { java: { ...obj.languageVariants.java, resourceIds: [...obj.languageVariants.java.resourceIds] } }
                : {}),
            },
          }
        : {}),
      ...(obj.backendVariants
        ? {
            backendVariants: {
              ...(obj.backendVariants.fastapi
                ? { fastapi: { ...obj.backendVariants.fastapi, resourceIds: [...obj.backendVariants.fastapi.resourceIds] } }
                : {}),
              ...(obj.backendVariants.spring
                ? { spring: { ...obj.backendVariants.spring, resourceIds: [...obj.backendVariants.spring.resourceIds] } }
                : {}),
            },
          }
        : {}),
    })),
    resources,
    problems: [],
    modules,
    lessons,
    tasks,
    paths: PATH_TEMPLATES.map(path => ({
      ...path,
      variantRules: {
        ...path.variantRules,
        supportedLanguages: [...path.variantRules.supportedLanguages],
        supportedBackends: [...path.variantRules.supportedBackends],
        pythonLiteracyOnlyFor: [...path.variantRules.pythonLiteracyOnlyFor],
      },
      milestoneModules: path.milestoneModules.map(ms => ({
        ...ms,
        moduleIds: [...ms.moduleIds],
        objectiveIds: [...ms.objectiveIds],
        ...(ms.weekRange ? { weekRange: [ms.weekRange[0], ms.weekRange[1]] as [number, number] } : {}),
      })),
      weeklyPlan: path.weeklyPlan.map(week => ({
        ...week,
        moduleIds: [...week.moduleIds],
        topicIds: [...week.topicIds],
        prerequisiteWeekNumbers: [...week.prerequisiteWeekNumbers],
      })),
      dependencyGraph: Object.fromEntries(
        Object.entries(path.dependencyGraph).map(([key, deps]) => [key, [...deps]])
      ),
      ...(path.capacityProfile
        ? {
            capacityProfile: {
              ...path.capacityProfile,
              targetDailyMinutesRange: [
                path.capacityProfile.targetDailyMinutesRange[0],
                path.capacityProfile.targetDailyMinutesRange[1],
              ] as [number, number],
              allocationPct: { ...path.capacityProfile.allocationPct },
            },
          }
        : {}),
    })),
  };
}

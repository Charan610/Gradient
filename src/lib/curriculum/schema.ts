import { z } from 'zod';

// ==============================================================================
// GRADIENT UNIFIED CURRICULUM SCHEMA (G1 PROPOSAL · M0 AI-RETRIEVABLE CONTRACT)
// Pure TypeScript + Zod. No storage, DOM, network, or AI SDK dependencies.
// ==============================================================================

export const CATALOG_SCHEMA_VERSION = '1.0.0' as const;
export const CATALOG_VERSION = '2026.12.20-g1' as const;

// ------------------------------------------------------------------------------
// 1. STABLE IDENTIFIER CONVENTIONS
// ------------------------------------------------------------------------------

/** Canonical topic objective ID, e.g. `obj.lang.variables`, `obj.dsa.arrays.prefix-sum`. */
export const OBJECTIVE_ID_REGEX = /^obj\.[a-z][a-z0-9]*(?:\.[a-z0-9-]+)+$/;

/** Canonical module ID, e.g. `mod.lang.foundations`, `mod.dsa.arrays-hashing`. */
export const CANONICAL_MODULE_ID_REGEX = /^mod\.[a-z][a-z0-9]*(?:\.[a-z0-9-]+)+$/;
/** Legacy module ID preserved from curriculum-data.ts, e.g. `P0.01`, `P2.07`. */
export const LEGACY_MODULE_ID_REGEX = /^P\d+\.\d{2,}$/;
export const MODULE_ID_REGEX = /^(?:mod\.[a-z][a-z0-9]*(?:\.[a-z0-9-]+)+|P\d+\.\d{2,})$/;

/** Canonical lesson ID, e.g. `les.lang.first-program`, `les.dsa.prefix-sums`. */
export const CANONICAL_LESSON_ID_REGEX = /^les\.[a-z][a-z0-9]*(?:\.[a-z0-9-]+)+$/;
/** Legacy lesson ID preserved from curriculum-data.ts, e.g. `P0-D01`, `P2-D20`. */
export const LEGACY_LESSON_ID_REGEX = /^P\d+-D\d+$/;
export const LESSON_ID_REGEX = /^(?:les\.[a-z][a-z0-9]*(?:\.[a-z0-9-]+)+|P\d+-D\d+)$/;

/** Canonical task ID, e.g. `tsk.lang.first-program.compile`. */
export const CANONICAL_TASK_ID_REGEX = /^tsk\.[a-z][a-z0-9]*(?:\.[a-z0-9-]+)+$/;
/** Legacy task ID preserved from curriculum-data.ts & v1 backups, e.g. `P0-D01-T01` or `P0-D01-T1`. */
export const LEGACY_TASK_ID_REGEX = /^P\d+-D\d+-T\d+$/;
export const TASK_ID_REGEX = /^(?:tsk\.[a-z][a-z0-9]*(?:\.[a-z0-9-]+)+|P\d+-D\d+-T\d+)$/;

/** Canonical resource ID, e.g. `res.algomaster.dsa-intro`, `res.pg.tutorial`. */
export const CANONICAL_RESOURCE_ID_REGEX = /^res\.[a-z][a-z0-9-]*(?:\.[a-z0-9-]+)+$/;
/** Legacy resource ID preserved from curriculum-data.ts, e.g. `R01`..`R41`. */
export const LEGACY_RESOURCE_ID_REGEX = /^R\d{2,}$/;
export const RESOURCE_ID_REGEX = /^(?:res\.[a-z][a-z0-9-]*(?:\.[a-z0-9-]+)+|R\d{2,})$/;

/** Canonical coding/SQL problem ID: `<platform>:<slug>`, e.g. `leetcode:two-sum`. */
export const PLATFORM_SLUG_REGEX = /^[a-z0-9][a-z0-9-]*$/;
export const PROBLEM_ID_REGEX = /^[a-z0-9][a-z0-9-]*:[a-z0-9][a-z0-9-]*$/;

/** Legacy phase ID (`P0`..`P8`), gate ID (`GATE-P0`..`GATE-P8`), project ID (`PROJ-A`..). */
export const LEGACY_PHASE_ID_REGEX = /^P\d+$/;
export const LEGACY_GATE_ID_REGEX = /^GATE-P\d+$/;
export const LEGACY_PROJECT_ID_REGEX = /^PROJ-[A-Z0-9]+$/;

/** ISO date (`YYYY-MM-DD`) or UTC ISO datetime string. */
export const ISO_DATE_REGEX = /^\d{4}-\d{2}-\d{2}(?:T\d{2}:\d{2}:\d{2}(?:\.\d+)?Z)?$/;

/** Safe external link: HTTPS only (no javascript:, http:, data:, or whitespace). */
export const HttpsUrlSchema = z
  .string()
  .trim()
  .url()
  .refine(value => {
    try {
      const parsed = new URL(value);
      return parsed.protocol === 'https:' && parsed.hostname.length > 0;
    } catch {
      return false;
    }
  }, 'URL must use https:// with a valid hostname.');

const NonEmptyTextSchema = z.string().trim().min(1);
export const IsoDateSchema = z.string().regex(ISO_DATE_REGEX, 'Expected ISO date YYYY-MM-DD or UTC timestamp.');

export const ObjectiveIdSchema = z.string().regex(OBJECTIVE_ID_REGEX, 'Objective ID must match obj.<domain>.<slug>.');
export const ModuleIdSchema = z.string().regex(MODULE_ID_REGEX, 'Module ID must match mod.<domain>.<slug> or legacy P<n>.<nn>.');
export const LessonIdSchema = z.string().regex(LESSON_ID_REGEX, 'Lesson ID must match les.<domain>.<slug> or legacy P<n>-D<nn>.');
export const TaskIdSchema = z.string().regex(TASK_ID_REGEX, 'Task ID must match tsk.<domain>.<slug> or legacy P<n>-D<nn>-T<n>.');
export const ResourceIdSchema = z.string().regex(RESOURCE_ID_REGEX, 'Resource ID must match res.<provider>.<slug> or legacy R<nn>.');
export const ProblemIdSchema = z.string().regex(PROBLEM_ID_REGEX, 'Problem ID must use canonical <platform>:<slug> format.');
export const LegacyLessonIdSchema = z.string().regex(LEGACY_LESSON_ID_REGEX, 'Legacy lesson ID must match P<n>-D<nn>.');
export const LegacyTaskIdSchema = z.string().regex(LEGACY_TASK_ID_REGEX, 'Legacy task ID must match P<n>-D<nn>-T<n>.');
export const LegacyModuleIdSchema = z.string().regex(LEGACY_MODULE_ID_REGEX, 'Legacy module ID must match P<n>.<nn>.');
export const LegacyResourceIdSchema = z.string().regex(LEGACY_RESOURCE_ID_REGEX, 'Legacy resource ID must match R<nn>.');
export const LegacyPhaseIdSchema = z.string().regex(LEGACY_PHASE_ID_REGEX, 'Legacy phase ID must match P<n>.');
export const LegacyProjectIdSchema = z.string().regex(LEGACY_PROJECT_ID_REGEX, 'Legacy project ID must match PROJ-<id>.');

// ------------------------------------------------------------------------------
// 2. DOMAIN, TRACK, ACCESS & STATUS ENUMS
// ------------------------------------------------------------------------------

export const DomainIdSchema = z.enum([
  'lang',
  'dsa',
  'db',
  'cs',
  'be',
  'swe',
  'design',
  'career',
  'ai',
]);
export type DomainId = z.infer<typeof DomainIdSchema>;

export const LanguageTrackSchema = z.enum(['cpp', 'java']);
export type LanguageTrack = z.infer<typeof LanguageTrackSchema>;

export const BackendTrackSchema = z.enum(['fastapi', 'spring']);
export type BackendTrack = z.infer<typeof BackendTrackSchema>;

export const VariantSelectionSchema = z.object({
  language: LanguageTrackSchema,
  backend: BackendTrackSchema,
});
export type VariantSelection = z.infer<typeof VariantSelectionSchema>;

export const ApplicableVariantsSchema = z.object({
  languages: z.array(LanguageTrackSchema).min(1).optional(),
  backends: z.array(BackendTrackSchema).min(1).optional(),
  requiresPythonLiteracy: z.boolean().optional(),
});
export type ApplicableVariants = z.infer<typeof ApplicableVariantsSchema>;

export const AccessLevelSchema = z.enum(['free', 'freemium', 'account_free', 'paid']);
export type AccessLevel = z.infer<typeof AccessLevelSchema>;

export const ResourceStatusSchema = z.enum(['checked', 'needs_check', 'broken']);
export type ResourceStatus = z.infer<typeof ResourceStatusSchema>;

export const TaskKindSchema = z.enum([
  'learn',
  'understand',
  'implement',
  'practice',
  'recall',
  'revise',
]);
export type TaskKind = z.infer<typeof TaskKindSchema>;

export const ProblemDomainSchema = z.enum(['dsa', 'sql']);
export type ProblemDomain = z.infer<typeof ProblemDomainSchema>;

export const ProblemDifficultySchema = z.enum(['easy', 'medium', 'hard']);
export type ProblemDifficulty = z.infer<typeof ProblemDifficultySchema>;

export const ProblemTierSchema = z.enum(['core', 'stretch', 'sql']);
export type ProblemTier = z.infer<typeof ProblemTierSchema>;

export const PathIdSchema = z.enum(['foundations', 'internship-30w', 'placement']);
export type PathId = z.infer<typeof PathIdSchema>;

export const LegacySubjectIdSchema = z.enum(['CPP', 'DSA', 'DB', 'CS', 'BE', 'AI']);
export type LegacySubjectId = z.infer<typeof LegacySubjectIdSchema>;

// ------------------------------------------------------------------------------
// 3. CORE ENTITY SCHEMAS
// ------------------------------------------------------------------------------

export const MasteryRubricSchema = z.object({
  criteria: z.array(NonEmptyTextSchema).min(1),
  independentExplanationRequired: z.boolean(),
  complexityAnalysisRequired: z.boolean(),
  boundaryCasesRequired: z.boolean(),
  independentReattemptAllowed: z.boolean(),
});
export type MasteryRubric = z.infer<typeof MasteryRubricSchema>;

export const ObjectiveVariantSpecSchema = z.object({
  focus: NonEmptyTextSchema,
  exerciseHint: NonEmptyTextSchema,
  resourceIds: z.array(ResourceIdSchema).default([]),
});
export type ObjectiveVariantSpec = z.infer<typeof ObjectiveVariantSpecSchema>;

export const TopicObjectiveSchema = z
  .object({
    id: ObjectiveIdSchema,
    title: NonEmptyTextSchema,
    domain: DomainIdSchema,
    outcomes: z.array(NonEmptyTextSchema).min(1),
    prerequisiteIds: z.array(ObjectiveIdSchema).default([]),
    masteryRubric: MasteryRubricSchema,
    languageVariants: z
      .object({
        cpp: ObjectiveVariantSpecSchema.optional(),
        java: ObjectiveVariantSpecSchema.optional(),
      })
      .optional(),
    backendVariants: z
      .object({
        fastapi: ObjectiveVariantSpecSchema.optional(),
        spring: ObjectiveVariantSpecSchema.optional(),
      })
      .optional(),
    requiresLanguageParity: z.boolean().default(false),
    requiresBackendParity: z.boolean().default(false),
    requiresPythonLiteracy: z.boolean().default(false),
    sharedAcrossPaths: z.array(PathIdSchema).min(1),
    version: NonEmptyTextSchema,
    legacyCodes: z.array(NonEmptyTextSchema).default([]),
  })
  .superRefine((obj, ctx) => {
    if (obj.prerequisiteIds.includes(obj.id)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['prerequisiteIds'],
        message: `Objective ${obj.id} cannot list itself as a prerequisite.`,
      });
    }
  });
export type TopicObjective = z.infer<typeof TopicObjectiveSchema>;

export const ResourceEntrySchema = z
  .object({
    id: ResourceIdSchema,
    legacyResourceId: LegacyResourceIdSchema.optional(),
    url: HttpsUrlSchema,
    provider: NonEmptyTextSchema,
    title: NonEmptyTextSchema,
    accessLevel: AccessLevelSchema,
    exactSection: NonEmptyTextSchema,
    purpose: NonEmptyTextSchema,
    checkedAt: IsoDateSchema.nullable(),
    status: ResourceStatusSchema,
    alternateIds: z.array(ResourceIdSchema).default([]),
    fallbackNotes: z.string().trim().min(1).optional(),
    avoidNotes: z.string().trim().min(1).optional(),
    copyrightPolicy: z.literal('link_only').default('link_only'),
  })
  .superRefine((resource, ctx) => {
    if (resource.status === 'checked' && resource.checkedAt === null) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['checkedAt'],
        message: `Resource ${resource.id} marked 'checked' must record a checkedAt ISO date.`,
      });
    }
    if (resource.alternateIds.includes(resource.id)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['alternateIds'],
        message: `Resource ${resource.id} cannot reference itself as an alternate.`,
      });
    }
  });
export type ResourceEntry = z.infer<typeof ResourceEntrySchema>;

export const ProblemEntrySchema = z
  .object({
    id: ProblemIdSchema,
    platform: z.string().regex(PLATFORM_SLUG_REGEX, 'Platform must be a lowercase slug.'),
    slug: z.string().regex(PLATFORM_SLUG_REGEX, 'Problem slug must be a lowercase slug.'),
    externalNumber: z.union([z.number().int().positive(), NonEmptyTextSchema]).optional(),
    listIds: z.record(NonEmptyTextSchema, NonEmptyTextSchema).default({}),
    title: NonEmptyTextSchema,
    domain: ProblemDomainSchema.default('dsa'),
    pattern: NonEmptyTextSchema,
    topics: z.array(NonEmptyTextSchema).min(1),
    difficulty: ProblemDifficultySchema,
    url: HttpsUrlSchema,
    sourceLists: z.array(NonEmptyTextSchema).min(1),
    tier: ProblemTierSchema,
    estimatedMinutes: z.number().int().positive().max(300),
    objectiveIds: z.array(ObjectiveIdSchema).min(1),
    accessLevel: AccessLevelSchema.default('free'),
    checkedAt: IsoDateSchema.nullable().default(null),
    status: ResourceStatusSchema.default('needs_check'),
  })
  .superRefine((problem, ctx) => {
    const expected = `${problem.platform}:${problem.slug}`;
    if (problem.id !== expected) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['id'],
        message: `Problem id '${problem.id}' must equal canonical '${expected}'.`,
      });
    }
    if (problem.status === 'checked' && problem.checkedAt === null) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['checkedAt'],
        message: `Problem ${problem.id} marked 'checked' must record checkedAt.`,
      });
    }
  });
export type ProblemEntry = z.infer<typeof ProblemEntrySchema>;

export const ResourceAssignmentSchema = z.object({
  resourceId: ResourceIdSchema,
  exactSection: NonEmptyTextSchema,
  purpose: NonEmptyTextSchema,
  noteWhatToSkip: z.string().trim().min(1).optional(),
  variant: z.enum(['cpp', 'java', 'fastapi', 'spring']).optional(),
});
export type ResourceAssignment = z.infer<typeof ResourceAssignmentSchema>;

export const CurriculumTaskSchema = z.object({
  id: TaskIdSchema,
  legacyTaskId: LegacyTaskIdSchema.optional(),
  lessonId: LessonIdSchema,
  moduleId: ModuleIdSchema,
  order: z.number().int().positive(),
  kind: TaskKindSchema,
  title: NonEmptyTextSchema,
  durationMinutes: z.number().int().positive().max(240),
  required: z.boolean(),
  resourceRefs: z.array(ResourceAssignmentSchema).default([]),
  problemRefs: z.array(ProblemIdSchema).default([]),
  instructions: NonEmptyTextSchema,
  observableCriteria: NonEmptyTextSchema,
  applicableVariants: ApplicableVariantsSchema.optional(),
});
export type CurriculumTask = z.infer<typeof CurriculumTaskSchema>;

export const OriginalExerciseSchema = z.object({
  prompt: NonEmptyTextSchema,
  checks: NonEmptyTextSchema,
  hint: z.string().trim().min(1).optional(),
});
export type OriginalExercise = z.infer<typeof OriginalExerciseSchema>;

export const RecallPromptSchema = z.object({
  prompt: NonEmptyTextSchema,
  answer: NonEmptyTextSchema,
});
export type RecallPrompt = z.infer<typeof RecallPromptSchema>;

export const CurriculumLessonSchema = z.object({
  id: LessonIdSchema,
  legacyLessonId: LegacyLessonIdSchema.optional(),
  legacyPhaseId: LegacyPhaseIdSchema.optional(),
  legacySequenceIndex: z.number().int().positive().optional(),
  moduleId: ModuleIdSchema,
  title: NonEmptyTextSchema,
  objective: NonEmptyTextSchema,
  objectiveIds: z.array(ObjectiveIdSchema).min(1),
  taskIds: z.array(TaskIdSchema).min(1),
  /** Sum of required task durationMinutes. Validated by validateCatalog(). */
  estimatedMinutes: z.number().int().positive().max(600),
  /** Sum of optional task durationMinutes, preserved separately from required effort. */
  optionalMinutes: z.number().int().nonnegative().max(240).default(0),
  resourceAssignments: z.array(ResourceAssignmentSchema).default([]),
  originalExercise: OriginalExerciseSchema,
  recallPrompts: z.array(RecallPromptSchema).default([]),
  evidenceCriteria: z.array(NonEmptyTextSchema).min(1),
  applicableVariants: ApplicableVariantsSchema.optional(),
  isLegacyAdapter: z.boolean().default(false),
  isOutlineOnly: z.boolean().default(false),
});
export type CurriculumLesson = z.infer<typeof CurriculumLessonSchema>;

export const CurriculumModuleSchema = z.object({
  id: ModuleIdSchema,
  legacyModuleId: LegacyModuleIdSchema.optional(),
  legacyPhaseId: LegacyPhaseIdSchema.optional(),
  legacySubjectId: LegacySubjectIdSchema.optional(),
  domain: DomainIdSchema,
  title: NonEmptyTextSchema,
  topicIds: z.array(ObjectiveIdSchema).min(1),
  objectives: z.array(NonEmptyTextSchema).min(1),
  prerequisiteModuleIds: z.array(ModuleIdSchema).default([]),
  originalIntro: NonEmptyTextSchema,
  lessonIds: z.array(LessonIdSchema).default([]),
  expectedMinutes: z.number().int().nonnegative(),
  completionCriteria: z.array(NonEmptyTextSchema).min(1),
  nextModuleIds: z.array(ModuleIdSchema).default([]),
  isGuided: z.boolean(),
});
export type CurriculumModule = z.infer<typeof CurriculumModuleSchema>;

// ------------------------------------------------------------------------------
// 4. PATH TEMPLATES (FOUNDATIONS / INTERNSHIP-30W / PLACEMENT)
// ------------------------------------------------------------------------------

export const PathMilestoneModuleSchema = z.object({
  id: NonEmptyTextSchema,
  title: NonEmptyTextSchema,
  moduleIds: z.array(ModuleIdSchema).min(1),
  objectiveIds: z.array(ObjectiveIdSchema).min(1),
  passCriteria: NonEmptyTextSchema,
  weekRange: z.tuple([z.number().int().positive(), z.number().int().positive()]).optional(),
});
export type PathMilestoneModule = z.infer<typeof PathMilestoneModuleSchema>;

export const PathWeekSchema = z.object({
  weekNumber: z.number().int().min(1).max(52),
  monthNumber: z.number().int().min(1).max(12),
  title: NonEmptyTextSchema,
  moduleIds: z.array(ModuleIdSchema).min(1),
  topicIds: z.array(ObjectiveIdSchema).min(1),
  targetMinutes: z.number().int().positive().max(2400),
  cumulativeDsaTarget: z.number().int().nonnegative().optional(),
  deliverable: NonEmptyTextSchema,
  milestoneCheck: NonEmptyTextSchema,
  prerequisiteWeekNumbers: z.array(z.number().int().min(1).max(52)).default([]),
  optionalExtension: z.string().trim().min(1).optional(),
});
export type PathWeek = z.infer<typeof PathWeekSchema>;

export const PathVariantRulesSchema = z.object({
  supportedLanguages: z.array(LanguageTrackSchema).min(1),
  supportedBackends: z.array(BackendTrackSchema).min(1),
  pythonLiteracyOnlyFor: z.array(BackendTrackSchema),
  sharedObjectiveRule: NonEmptyTextSchema,
});
export type PathVariantRules = z.infer<typeof PathVariantRulesSchema>;

export const PathCapacityProfileSchema = z.object({
  targetDaysPerWeek: z.number().int().min(1).max(7),
  targetDailyMinutesRange: z.tuple([z.number().int().positive(), z.number().int().positive()]),
  totalWeeks: z.number().int().positive(),
  allocationPct: z.object({
    dsa: z.number().min(0).max(100),
    engineering: z.number().min(0).max(100),
    csSql: z.number().min(0).max(100),
    careerRevision: z.number().min(0).max(100),
  }),
  coreProblemTarget: z.number().int().nonnegative().optional(),
  stretchProblemTarget: z.number().int().nonnegative().optional(),
  reviewReattemptPct: z.number().min(0).max(100).optional(),
});
export type PathCapacityProfile = z.infer<typeof PathCapacityProfileSchema>;

export const PathTemplateSchema = z.object({
  id: PathIdSchema,
  version: NonEmptyTextSchema,
  title: NonEmptyTextSchema,
  description: NonEmptyTextSchema,
  pacing: z.enum(['self_paced', 'calendar_target', 'milestone_sprint']),
  eligibility: NonEmptyTextSchema,
  variantRules: PathVariantRulesSchema,
  milestoneModules: z.array(PathMilestoneModuleSchema).min(1),
  weeklyPlan: z.array(PathWeekSchema).default([]),
  dependencyGraph: z.record(NonEmptyTextSchema, z.array(NonEmptyTextSchema)).default({}),
  capacityProfile: PathCapacityProfileSchema.optional(),
});
export type PathTemplate = z.infer<typeof PathTemplateSchema>;

// ------------------------------------------------------------------------------
// 5. VERSIONED CATALOG BUNDLE
// ------------------------------------------------------------------------------

export const CatalogBundleSchema = z.object({
  catalogVersion: NonEmptyTextSchema,
  schemaVersion: z.literal(CATALOG_SCHEMA_VERSION),
  generatedAt: IsoDateSchema,
  objectives: z.array(TopicObjectiveSchema),
  resources: z.array(ResourceEntrySchema),
  problems: z.array(ProblemEntrySchema),
  modules: z.array(CurriculumModuleSchema),
  lessons: z.array(CurriculumLessonSchema),
  tasks: z.array(CurriculumTaskSchema),
  paths: z.array(PathTemplateSchema),
});
export type CatalogBundle = z.infer<typeof CatalogBundleSchema>;

// ------------------------------------------------------------------------------
// 6. VALIDATION & REPORT TYPES
// ------------------------------------------------------------------------------

export interface CatalogValidationIssue {
  code: string;
  severity: 'error' | 'warning';
  entityType: 'schema' | 'objective' | 'resource' | 'problem' | 'module' | 'lesson' | 'task' | 'path';
  entityId: string;
  message: string;
}

export interface CatalogStats {
  objectives: number;
  resources: number;
  problems: number;
  modules: number;
  lessons: number;
  tasks: number;
  paths: number;
  guidedLessons: number;
  legacyMappedLessons: number;
}

export interface CatalogValidationResult {
  valid: boolean;
  errors: CatalogValidationIssue[];
  warnings: CatalogValidationIssue[];
  stats: CatalogStats;
}

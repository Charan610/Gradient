import { z } from 'zod';
import rawGradientResources from './data/gradient-resources.json';

// ==============================================================================
// GRADIENT RESOURCES JSON — STRICT ZOD PARSER, INTEGRITY VALIDATOR & MAPS
// Pure TypeScript + Zod. Never mutates src/lib/curriculum/data/gradient-resources.json.
// ==============================================================================

const NonEmptyStringSchema = z.string().trim().min(1);
const HttpsUrlSchema = z
  .string()
  .trim()
  .url()
  .refine(val => val.startsWith('https://'), 'Expected https:// URL.');

const IsoDaySchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Expected YYYY-MM-DD date.');
const ProviderKeySchema = z
  .string()
  .regex(/^[a-z0-9-]+:[a-z0-9-]+$/, 'Expected canonical <provider>:<slug> key.');

const WeekRangeTupleSchema = z.tuple([
  z.number().int().min(1).max(52),
  z.number().int().min(1).max(52),
]);

// ------------------------------------------------------------------------------
// 1. CONFIGURATION, COUNTS, PROVIDERS & SOURCES
// ------------------------------------------------------------------------------

export const SourcePathConfigSchema = z.object({
  id: z.enum(['foundations', 'internship-7m', 'placements']),
  title: NonEmptyStringSchema,
  duration: NonEmptyStringSchema.optional(),
  duration_weeks: z.number().int().positive().optional(),
  description: NonEmptyStringSchema,
});
export type SourcePathConfig = z.infer<typeof SourcePathConfigSchema>;

export const DailyScheduleStepSchema = z.object({
  step: NonEmptyStringSchema,
  minutes: z.number().int().positive(),
});
export type DailyScheduleStep = z.infer<typeof DailyScheduleStepSchema>;

export const SourceConfigurationSchema = z.object({
  paths: z.array(SourcePathConfigSchema).length(3),
  language_choices: z.array(z.enum(['java', 'cpp'])).min(2),
  recommended_language: NonEmptyStringSchema,
  backend_choices: z.array(z.enum(['python_fastapi', 'java_spring'])).min(2),
  backend_choice_rule: NonEmptyStringSchema,
  default_schedule: z.object({
    weekly_minutes: z.number().int().positive(),
    study_days: z.number().int().min(1).max(7),
    flexible_days: z.number().int().min(0).max(6),
    note: NonEmptyStringSchema,
    track_weights_percent: z.object({
      dsa: z.number().min(0).max(100),
      development_projects: z.number().min(0).max(100),
      core_cs_sql: z.number().min(0).max(100),
      career_revision: z.number().min(0).max(100),
    }),
  }),
  intensity_presets: z.object({
    light: z.number().int().positive(),
    standard: z.number().int().positive(),
    intensive: z.number().int().positive(),
  }),
  daily_session_template_minutes: z.array(DailyScheduleStepSchema).min(1),
  revision_intervals_days: z.tuple([
    z.literal(1),
    z.literal(3),
    z.literal(7),
    z.literal(14),
    z.literal(30),
  ]),
  mastery_states: z.array(NonEmptyStringSchema).min(1),
  mastery_rule: NonEmptyStringSchema,
  replan_rule: NonEmptyStringSchema,
  display_rule: NonEmptyStringSchema,
  problem_deduplication_key: NonEmptyStringSchema,
  resource_deduplication_key: NonEmptyStringSchema,
  practice_target: NonEmptyStringSchema,
  future_ai: z.object({
    status: NonEmptyStringSchema,
    readiness: NonEmptyStringSchema,
  }),
  access_policy: NonEmptyStringSchema,
});
export type SourceConfiguration = z.infer<typeof SourceConfigurationSchema>;

export const SourceCountsSchema = z.object({
  learning_resource_records: z.number().int().nonnegative(),
  dsa_pattern_groups: z.number().int().nonnegative(),
  curriculum_modules: z.number().int().nonnegative(),
  dsa_problems: z.number().int().nonnegative(),
  dsa_difficulty_counts: z.object({
    easy: z.number().int().nonnegative(),
    medium: z.number().int().nonnegative(),
    hard: z.number().int().nonnegative(),
  }),
  dsa_recommended_easy_medium: z.number().int().nonnegative(),
  dsa_stretch_hard: z.number().int().nonnegative(),
  sql_problems: z.number().int().nonnegative(),
  sql_difficulty_counts: z.object({
    easy: z.number().int().nonnegative(),
    medium: z.number().int().nonnegative(),
    hard: z.number().int().nonnegative(),
  }),
  weeks: z.number().int().nonnegative(),
  project_options: z.number().int().nonnegative(),
});
export type SourceCounts = z.infer<typeof SourceCountsSchema>;

export const SourceProviderCountSchema = z.object({
  name: NonEmptyStringSchema,
  resource_count: z.number().int().positive(),
});
export type SourceProviderCount = z.infer<typeof SourceProviderCountSchema>;

export const SourceAttributionSchema = z.object({
  id: NonEmptyStringSchema,
  url: HttpsUrlSchema,
  scope: NonEmptyStringSchema,
  date: IsoDaySchema,
});
export type SourceAttribution = z.infer<typeof SourceAttributionSchema>;

// ------------------------------------------------------------------------------
// 2. RESOURCES, MODULES, PATTERNS & PROBLEMS
// ------------------------------------------------------------------------------

export const SourceResourceTrackSchema = z.enum([
  'dsa',
  'programming',
  'backend',
  'developer-tools',
  'sql-dbms',
  'os',
  'networks',
  'design',
  'career',
  'advanced-ai',
  'frontend',
  'projects',
  'deployment',
  'testing',
]);
export type SourceResourceTrack = z.infer<typeof SourceResourceTrackSchema>;

export const SourceResourceKindSchema = z.enum([
  'course_index',
  'lesson',
  'problem_sheet',
  'practice',
  'roadmap',
  'project_index',
  'tutorial',
  'book',
  'documentation',
  'job_board',
]);
export type SourceResourceKind = z.infer<typeof SourceResourceKindSchema>;

export const SourceResourceAccessSchema = z.enum([
  'free_text_paid_extras',
  'free_sheet_paid_extras',
  'mixed_or_unconfirmed',
  'free_reference',
]);
export type SourceResourceAccess = z.infer<typeof SourceResourceAccessSchema>;

export const SourceResourceSchema = z.object({
  id: NonEmptyStringSchema,
  title: NonEmptyStringSchema,
  url: HttpsUrlSchema,
  provider: NonEmptyStringSchema,
  track: SourceResourceTrackSchema,
  kind: SourceResourceKindSchema,
  difficulty: z.enum(['beginner', 'intermediate']),
  estimated_minutes: z.number().int().positive().nullable(),
  priority: z.enum(['core', 'alternative', 'supplementary', 'stretch', 'elective']),
  access: SourceResourceAccessSchema,
  link_evidence: z.enum(['listed_on_provider_page', 'page_opened']),
  source_url: HttpsUrlSchema,
  source_checked_on: IsoDaySchema,
});
export type SourceResource = z.infer<typeof SourceResourceSchema>;

export const SourceModuleTrackSchema = z.enum([
  'programming',
  'dsa',
  'developer-tools',
  'sql-dbms',
  'frontend',
  'backend',
  'os',
  'networks',
  'testing',
  'deployment',
  'design',
  'career',
  'advanced-ai',
]);
export type SourceModuleTrack = z.infer<typeof SourceModuleTrackSchema>;

export const SourceModulePathSchema = z.enum([
  'java_or_cpp',
  'all',
  'java_only',
  'python_fastapi',
  'java_spring',
  'post_internship',
]);
export type SourceModulePath = z.infer<typeof SourceModulePathSchema>;

export const SourceSessionStepSchema = z.enum([
  'learn',
  'implement',
  'practice',
  'recall',
  'revise',
]);
export type SourceSessionStep = z.infer<typeof SourceSessionStepSchema>;

export const SourceModuleSchema = z.object({
  id: NonEmptyStringSchema,
  title: NonEmptyStringSchema,
  track: SourceModuleTrackSchema,
  week_range: WeekRangeTupleSchema,
  priority: z.enum(['core', 'supplementary', 'elective', 'stretch']),
  path: SourceModulePathSchema,
  estimated_minutes: z.number().int().positive(),
  prerequisite_module_ids: z.array(NonEmptyStringSchema),
  primary_resource_ids: z.array(NonEmptyStringSchema),
  alternative_resource_ids: z.array(NonEmptyStringSchema),
  learning_goals: z.array(NonEmptyStringSchema).min(1),
  completion_evidence: NonEmptyStringSchema,
  session_steps: z.array(SourceSessionStepSchema).min(1),
  sql_problem_ids: z.array(NonEmptyStringSchema).optional(),
  problem_ids: z.array(NonEmptyStringSchema).optional(),
  recommended_problem_count: z.number().int().nonnegative().optional(),
});
export type SourceModule = z.infer<typeof SourceModuleSchema>;

export const SourceDsaPatternSchema = z.object({
  id: NonEmptyStringSchema,
  title: NonEmptyStringSchema,
  order: z.number().int().positive(),
  start_week: z.number().int().min(1).max(52),
  end_week: z.number().int().min(1).max(52),
  learn_resource_id: NonEmptyStringSchema,
  learn_link_type: z.enum(['direct_lesson', 'course_index_fallback']),
  source: HttpsUrlSchema,
  ready_when: NonEmptyStringSchema,
  problem_ids: z.array(NonEmptyStringSchema).min(1),
  prerequisite_module_ids: z.array(NonEmptyStringSchema),
  additional_resource_ids: z.array(NonEmptyStringSchema),
  recommended_problem_ids: z.array(NonEmptyStringSchema),
});
export type SourceDsaPattern = z.infer<typeof SourceDsaPatternSchema>;

export const SourceDsaProblemUrlsSchema = z.object({
  leetcode: HttpsUrlSchema,
  algomaster_practice: HttpsUrlSchema.nullable().optional(),
  algomaster_explanation: HttpsUrlSchema,
});
export type SourceDsaProblemUrls = z.infer<typeof SourceDsaProblemUrlsSchema>;

export const SourceDsaProblemSchema = z.object({
  id: NonEmptyStringSchema,
  provider_key: ProviderKeySchema,
  display_title: NonEmptyStringSchema,
  difficulty: z.enum(['easy', 'medium', 'hard']),
  pattern_id: NonEmptyStringSchema,
  sheet: z.literal('algomaster-300'),
  sheet_order: z.number().int().positive(),
  priority: z.enum(['recommended', 'stretch']),
  estimated_minutes: z.number().int().positive(),
  estimated_revision_minutes: z.number().int().positive(),
  learning_resource_id: NonEmptyStringSchema,
  suggested_week_range: WeekRangeTupleSchema,
  suggested_month: z.number().int().min(1).max(12),
  urls: SourceDsaProblemUrlsSchema,
  access: z.object({
    leetcode: z.enum(['unconfirmed_per_problem', 'check_access_before_scheduling']),
    algomaster_practice: z.literal('limited_free_or_unconfirmed'),
    algomaster_explanation: z.literal('free_text_course_paid_extras'),
  }),
  link_evidence: z.literal(
    'all_listed_links_observed_in_public_algomaster_300_sheet_not_individually_opened'
  ),
  source_url: HttpsUrlSchema,
  source_checked_on: IsoDaySchema,
  note: NonEmptyStringSchema.optional(),
});
export type SourceDsaProblem = z.infer<typeof SourceDsaProblemSchema>;

export const SourceSqlProblemSchema = z.object({
  id: NonEmptyStringSchema,
  provider_key: ProviderKeySchema,
  display_title: NonEmptyStringSchema,
  url: HttpsUrlSchema,
  difficulty: z.enum(['easy', 'medium', 'hard']),
  section: z.enum([
    'select',
    'basic-joins',
    'aggregates',
    'sorting-grouping',
    'advanced-select-joins',
    'subqueries',
    'advanced-string-functions',
  ]),
  studyplan: z.literal('leetcode-sql-50'),
  sheet_order: z.number().int().positive(),
  suggested_week_range: WeekRangeTupleSchema,
  module_id: z.enum(['m-sql-basic', 'm-sql-query', 'm-dbms']),
  priority: z.enum(['recommended', 'stretch']),
  estimated_minutes: z.number().int().positive(),
  access: z.literal('unconfirmed_per_problem'),
  link_evidence: z.literal('individual_destination_opened_from_official_study_plan'),
  source_url: HttpsUrlSchema,
  source_checked_on: IsoDaySchema,
});
export type SourceSqlProblem = z.infer<typeof SourceSqlProblemSchema>;

// ------------------------------------------------------------------------------
// 3. PLANS & PROJECTS
// ------------------------------------------------------------------------------

export const SourceMonthlyPlanSchema = z.object({
  month: z.number().int().min(1).max(12),
  title: NonEmptyStringSchema,
  example_calendar_month: NonEmptyStringSchema,
  week_range: WeekRangeTupleSchema,
  readiness_goal: NonEmptyStringSchema,
  approx_cumulative_dsa_target: z.tuple([
    z.number().int().nonnegative(),
    z.number().int().nonnegative(),
  ]),
  scheduled_module_ids: z.array(NonEmptyStringSchema).min(1),
  stretch_target: z.number().int().positive().nullable(),
});
export type SourceMonthlyPlan = z.infer<typeof SourceMonthlyPlanSchema>;

export const SourceWeeklyPlanSchema = z.object({
  week: z.number().int().min(1).max(52),
  month: z.number().int().min(1).max(12),
  focus: NonEmptyStringSchema,
  active_module_ids: z.array(NonEmptyStringSchema).min(1),
  stretch_module_ids: z.array(NonEmptyStringSchema),
  scheduled_patterns: z.array(NonEmptyStringSchema),
  review_required: z.boolean(),
  flexible_buffer_days: z.number().int().nonnegative(),
  warning: NonEmptyStringSchema,
});
export type SourceWeeklyPlan = z.infer<typeof SourceWeeklyPlanSchema>;

export const SourceProjectMilestoneSchema = z.object({
  week: z.number().int().positive(),
  task: NonEmptyStringSchema,
});
export type SourceProjectMilestone = z.infer<typeof SourceProjectMilestoneSchema>;

export const SourceProjectSchema = z.object({
  id: z.enum(['project-a', 'project-b', 'project-c']),
  title: NonEmptyStringSchema,
  week_range: z.union([WeekRangeTupleSchema, z.tuple([])]),
  description: NonEmptyStringSchema,
  modules_fastapi: z.array(NonEmptyStringSchema),
  modules_spring: z.array(NonEmptyStringSchema),
  shared_modules: z.array(NonEmptyStringSchema),
  milestones: z.array(SourceProjectMilestoneSchema),
  acceptance: z.array(NonEmptyStringSchema).min(1),
});
export type SourceProject = z.infer<typeof SourceProjectSchema>;

// ------------------------------------------------------------------------------
// 4. FULL JSON ROOT SCHEMA
// ------------------------------------------------------------------------------

export const GradientResourcesCatalogSchema = z.object({
  schema_version: z.literal('1.0.0'),
  catalog_name: NonEmptyStringSchema,
  generated_on: IsoDaySchema,
  purpose: NonEmptyStringSchema,
  project_url: HttpsUrlSchema,
  coverage_and_limitations: z.array(NonEmptyStringSchema).min(1),
  counts: SourceCountsSchema,
  configuration: SourceConfigurationSchema,
  providers: z.array(SourceProviderCountSchema).min(1),
  sources: z.array(SourceAttributionSchema).min(1),
  resources: z.array(SourceResourceSchema).length(238),
  curriculum_modules: z.array(SourceModuleSchema).length(66),
  dsa_patterns: z.array(SourceDsaPatternSchema).length(37),
  dsa_problems: z.array(SourceDsaProblemSchema).length(300),
  sql_problems: z.array(SourceSqlProblemSchema).length(50),
  starter_dsa_exercise_resource_ids: z.array(NonEmptyStringSchema).min(1),
  monthly_plan: z.array(SourceMonthlyPlanSchema).length(7),
  weekly_plan: z.array(SourceWeeklyPlanSchema).length(30),
  projects: z.array(SourceProjectSchema).length(3),
  integration_acceptance_checks: z.array(NonEmptyStringSchema).min(1),
  suggested_import: NonEmptyStringSchema,
});
export type GradientResourcesCatalog = z.infer<typeof GradientResourcesCatalogSchema>;

export type SourceProblemRecord =
  | (SourceDsaProblem & { problemType: 'dsa' })
  | (SourceSqlProblem & { problemType: 'sql' });

export interface SourceIntegrityReport {
  valid: boolean;
  danglingReferences: string[];
  duplicateIds: string[];
  duplicateProviderKeys: string[];
  cycleModules: string[][];
}

// ------------------------------------------------------------------------------
// 5. INTEGRITY VALIDATION & PARSED EXPORT
// ------------------------------------------------------------------------------

function collectDuplicateIds(items: readonly { id: string }[], label: string, out: string[]): void {
  const seen = new Set<string>();
  for (const item of items) {
    if (seen.has(item.id)) {
      out.push(`${label}:${item.id}`);
    }
    seen.add(item.id);
  }
}

function detectModuleCycles(modules: readonly SourceModule[]): string[][] {
  const adj = new Map<string, string[]>(modules.map(m => [m.id, m.prerequisite_module_ids]));
  const state = new Map<string, 0 | 1 | 2>();
  const stack: string[] = [];
  const cycles: string[][] = [];

  const dfs = (node: string) => {
    state.set(node, 1);
    stack.push(node);
    for (const dep of adj.get(node) ?? []) {
      if (!adj.has(dep)) continue;
      const depState = state.get(dep) ?? 0;
      if (depState === 1) {
        const start = stack.indexOf(dep);
        cycles.push([...stack.slice(start), dep]);
      } else if (depState === 0) {
        dfs(dep);
      }
    }
    stack.pop();
    state.set(node, 2);
  };

  for (const mod of modules) {
    if ((state.get(mod.id) ?? 0) === 0) dfs(mod.id);
  }
  return cycles;
}

export function validateSourceCatalogIntegrity(
  catalog: GradientResourcesCatalog
): SourceIntegrityReport {
  const danglingReferences: string[] = [];
  const duplicateIds: string[] = [];
  const duplicateProviderKeys: string[] = [];

  collectDuplicateIds(catalog.resources, 'resource', duplicateIds);
  collectDuplicateIds(catalog.curriculum_modules, 'module', duplicateIds);
  collectDuplicateIds(catalog.dsa_patterns, 'pattern', duplicateIds);
  collectDuplicateIds(catalog.dsa_problems, 'dsa_problem', duplicateIds);
  collectDuplicateIds(catalog.sql_problems, 'sql_problem', duplicateIds);
  collectDuplicateIds(catalog.projects, 'project', duplicateIds);

  const resourceIds = new Set(catalog.resources.map(r => r.id));
  const moduleIds = new Set(catalog.curriculum_modules.map(m => m.id));
  const patternIds = new Set(catalog.dsa_patterns.map(p => p.id));
  const dsaProblemIds = new Set(catalog.dsa_problems.map(p => p.id));
  const sqlProblemIds = new Set(catalog.sql_problems.map(p => p.id));

  const seenProviderKeys = new Set<string>();
  for (const p of [...catalog.dsa_problems, ...catalog.sql_problems]) {
    if (seenProviderKeys.has(p.provider_key)) {
      duplicateProviderKeys.push(p.provider_key);
    }
    seenProviderKeys.add(p.provider_key);
  }

  for (const mod of catalog.curriculum_modules) {
    for (const prereq of mod.prerequisite_module_ids) {
      if (!moduleIds.has(prereq)) danglingReferences.push(`module:${mod.id}->prereq:${prereq}`);
    }
    for (const rid of mod.primary_resource_ids) {
      if (!resourceIds.has(rid)) danglingReferences.push(`module:${mod.id}->primary_resource:${rid}`);
    }
    for (const rid of mod.alternative_resource_ids) {
      if (!resourceIds.has(rid)) danglingReferences.push(`module:${mod.id}->alt_resource:${rid}`);
    }
    for (const pid of mod.problem_ids ?? []) {
      if (!dsaProblemIds.has(pid)) danglingReferences.push(`module:${mod.id}->problem:${pid}`);
    }
    for (const spid of mod.sql_problem_ids ?? []) {
      if (!sqlProblemIds.has(spid)) danglingReferences.push(`module:${mod.id}->sql_problem:${spid}`);
    }
  }

  for (const pattern of catalog.dsa_patterns) {
    if (!resourceIds.has(pattern.learn_resource_id)) {
      danglingReferences.push(`pattern:${pattern.id}->learn_resource:${pattern.learn_resource_id}`);
    }
    for (const rid of pattern.additional_resource_ids) {
      if (!resourceIds.has(rid)) {
        danglingReferences.push(`pattern:${pattern.id}->additional_resource:${rid}`);
      }
    }
    for (const mid of pattern.prerequisite_module_ids) {
      if (!moduleIds.has(mid)) {
        danglingReferences.push(`pattern:${pattern.id}->prereq_module:${mid}`);
      }
    }
    for (const pid of pattern.problem_ids) {
      if (!dsaProblemIds.has(pid)) {
        danglingReferences.push(`pattern:${pattern.id}->problem:${pid}`);
      }
    }
    for (const pid of pattern.recommended_problem_ids) {
      if (!dsaProblemIds.has(pid)) {
        danglingReferences.push(`pattern:${pattern.id}->recommended_problem:${pid}`);
      }
    }
  }

  for (const dsa of catalog.dsa_problems) {
    if (!patternIds.has(dsa.pattern_id)) {
      danglingReferences.push(`dsa_problem:${dsa.id}->pattern:${dsa.pattern_id}`);
    }
    if (!resourceIds.has(dsa.learning_resource_id)) {
      danglingReferences.push(`dsa_problem:${dsa.id}->learning_resource:${dsa.learning_resource_id}`);
    }
  }

  for (const sql of catalog.sql_problems) {
    if (!moduleIds.has(sql.module_id)) {
      danglingReferences.push(`sql_problem:${sql.id}->module:${sql.module_id}`);
    }
  }

  for (const rid of catalog.starter_dsa_exercise_resource_ids) {
    if (!resourceIds.has(rid)) {
      danglingReferences.push(`starter_dsa_exercise->resource:${rid}`);
    }
  }

  for (const month of catalog.monthly_plan) {
    for (const mid of month.scheduled_module_ids) {
      if (!moduleIds.has(mid)) {
        danglingReferences.push(`monthly_plan:${month.month}->module:${mid}`);
      }
    }
  }

  for (const week of catalog.weekly_plan) {
    for (const mid of week.active_module_ids) {
      if (!moduleIds.has(mid)) {
        danglingReferences.push(`weekly_plan:${week.week}->active_module:${mid}`);
      }
    }
    for (const mid of week.stretch_module_ids) {
      if (!moduleIds.has(mid)) {
        danglingReferences.push(`weekly_plan:${week.week}->stretch_module:${mid}`);
      }
    }
    for (const pid of week.scheduled_patterns) {
      if (!patternIds.has(pid)) {
        danglingReferences.push(`weekly_plan:${week.week}->pattern:${pid}`);
      }
    }
  }

  for (const project of catalog.projects) {
    for (const mid of [
      ...project.modules_fastapi,
      ...project.modules_spring,
      ...project.shared_modules,
    ]) {
      if (!moduleIds.has(mid)) {
        danglingReferences.push(`project:${project.id}->module:${mid}`);
      }
    }
  }

  const cycleModules = detectModuleCycles(catalog.curriculum_modules);

  return {
    valid:
      danglingReferences.length === 0 &&
      duplicateIds.length === 0 &&
      duplicateProviderKeys.length === 0 &&
      cycleModules.length === 0,
    danglingReferences,
    duplicateIds,
    duplicateProviderKeys,
    cycleModules,
  };
}

export function parseAndValidateGradientCatalog(input: unknown): GradientResourcesCatalog {
  const parsed = GradientResourcesCatalogSchema.parse(input);
  const integrity = validateSourceCatalogIntegrity(parsed);
  if (!integrity.valid) {
    throw new Error(
      `Invalid gradient-resources.json integrity: ` +
        `dangling=[${integrity.danglingReferences.join(', ')}] ` +
        `duplicateIds=[${integrity.duplicateIds.join(', ')}] ` +
        `duplicateKeys=[${integrity.duplicateProviderKeys.join(', ')}] ` +
        `cycles=[${integrity.cycleModules.map(c => c.join('->')).join('; ')}]`
    );
  }
  return parsed;
}

export const CATALOG_SOURCE: GradientResourcesCatalog = Object.freeze(
  parseAndValidateGradientCatalog(rawGradientResources)
);

export const daily_schedule_templates: readonly DailyScheduleStep[] = Object.freeze(
  CATALOG_SOURCE.configuration.daily_session_template_minutes
);

export const spaced_repetition: readonly [1, 3, 7, 14, 30] =
  CATALOG_SOURCE.configuration.revision_intervals_days;

// ------------------------------------------------------------------------------
// 6. FAST INDEXED LOOKUP MAPS
// ------------------------------------------------------------------------------

export const resourceById: ReadonlyMap<string, SourceResource> = new Map(
  CATALOG_SOURCE.resources.map(r => [r.id, r])
);

export const moduleById: ReadonlyMap<string, SourceModule> = new Map(
  CATALOG_SOURCE.curriculum_modules.map(m => [m.id, m])
);

export const patternById: ReadonlyMap<string, SourceDsaPattern> = new Map(
  CATALOG_SOURCE.dsa_patterns.map(p => [p.id, p])
);

export const dsaProblemById: ReadonlyMap<string, SourceDsaProblem> = new Map(
  CATALOG_SOURCE.dsa_problems.map(p => [p.id, p])
);

export const sqlProblemById: ReadonlyMap<string, SourceSqlProblem> = new Map(
  CATALOG_SOURCE.sql_problems.map(p => [p.id, p])
);

export const problemByProviderKey: ReadonlyMap<string, SourceProblemRecord> = new Map<
  string,
  SourceProblemRecord
>([
  ...CATALOG_SOURCE.dsa_problems.map(
    p => [p.provider_key, { ...p, problemType: 'dsa' as const }] as const
  ),
  ...CATALOG_SOURCE.sql_problems.map(
    p => [p.provider_key, { ...p, problemType: 'sql' as const }] as const
  ),
]);

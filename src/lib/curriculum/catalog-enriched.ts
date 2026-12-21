import {
  CATALOG_SOURCE,
  dsaProblemById,
  moduleById,
  patternById,
  problemByProviderKey,
  resourceById,
  sqlProblemById,
  type SourceDsaPattern,
  type SourceDsaProblem,
  type SourceModule,
  type SourceMonthlyPlan,
  type SourceProject,
  type SourceResource,
  type SourceSqlProblem,
  type SourceWeeklyPlan,
} from './catalog-source';
import { LEGACY_PROJECT_MAP, type LegacyProjectMapping } from './legacy-map';
import { CORE_OBJECTIVES } from './objectives';
import type {
  AccessLevel,
  BackendTrack,
  CurriculumLesson,
  LanguageTrack,
  OriginalExercise,
  PathId,
  RecallPrompt,
} from './schema';
import { BACKEND_CAREER_LESSONS } from '../curriculum-drafts/lessons/backend-career-lessons';
import { DSA_DB_CS_LESSONS } from '../curriculum-drafts/lessons/dsa-db-cs-lessons';
import { LANG_SWE_LESSONS } from '../curriculum-drafts/lessons/lang-swe-lessons';
import {
  VERIFIED_RESOURCES_DRAFT,
  type VerifiedResourceDraft,
} from '../curriculum-drafts/verified-resources';

// ==============================================================================
// GRADIENT ENRICHED CATALOG LAYER
// Builds purely on CATALOG_SOURCE without mutating gradient-resources.json.
// ==============================================================================

export type RawPathAlias = PathId | 'internship-7m' | 'placements';
export type SourcePathId = 'foundations' | 'internship-7m' | 'placements';
export type BackendAlias = BackendTrack | 'python_fastapi' | 'java_spring';
export type SourceBackendId = 'python_fastapi' | 'java_spring';
export type LearningFlowStepId =
  | 'learn'
  | 'understand'
  | 'implement'
  | 'practise'
  | 'recall'
  | 'revise';

export interface ModuleFlowStep {
  step: LearningFlowStepId;
  order: number;
  title: string;
  guidance: string;
  suggestedMinutes: number;
}

export interface EnrichedResource {
  id: string;
  title: string;
  url: string;
  provider: string;
  track: string;
  kind: string;
  difficulty: 'beginner' | 'intermediate';
  estimatedMinutes: number | null;
  priority: string;
  access: string;
  accessLevel: AccessLevel;
  isFreeFallback: boolean;
  isMixedOrUnconfirmed: boolean;
  requiresPaid: false;
  fallbackResourceIds: readonly string[];
  accessNote: string;
  sourceUrl: string;
  sourceCheckedOn: string;
}

export interface EnrichedModule {
  id: string;
  title: string;
  track: SourceModule['track'];
  weekRange: readonly [number, number];
  priority: SourceModule['priority'];
  path: SourceModule['path'];
  estimatedMinutes: number;
  prerequisiteModuleIds: readonly string[];
  primaryResourceIds: readonly string[];
  alternativeResourceIds: readonly string[];
  fallbackResourceIds: readonly string[];
  learningGoals: readonly string[];
  completionEvidence: string;
  sessionSteps: readonly string[];
  flowSteps: readonly ModuleFlowStep[];
  exercises: readonly OriginalExercise[];
  recallPrompts: readonly RecallPrompt[];
  understandingChecks: readonly string[];
  linkedObjectiveIds: readonly string[];
  linkedDraftLessonIds: readonly string[];
  problemIds: readonly string[];
  sqlProblemIds: readonly string[];
  recommendedProblemCount: number | null;
  hadOnlyMixedOrUnconfirmedRawResources: boolean;
}

export interface EnrichedDsaPattern {
  id: string;
  moduleId: string;
  title: string;
  order: number;
  startWeek: number;
  endWeek: number;
  learnResourceId: string;
  learnLinkType: SourceDsaPattern['learn_link_type'];
  source: string;
  readyWhen: string;
  problemIds: readonly string[];
  recommendedProblemIds: readonly string[];
  stretchProblemIds: readonly string[];
  prerequisiteModuleIds: readonly string[];
  additionalResourceIds: readonly string[];
}

export interface EnrichedProblem {
  id: string;
  providerKey: string;
  slug: string;
  displayTitle: string;
  domain: 'dsa' | 'sql';
  difficulty: 'easy' | 'medium' | 'hard';
  priority: 'recommended' | 'stretch';
  isStretch: boolean;
  estimatedMinutes: number;
  estimatedRevisionMinutes: number | null;
  suggestedWeekRange: readonly [number, number];
  suggestedMonth: number | null;
  patternId: string | null;
  moduleId: string | null;
  section: string | null;
  sheet: string;
  sheetOrder: number;
  urls: {
    leetcode: string;
    algomasterPractice: string | null;
    algomasterExplanation: string | null;
  };
  learningResourceId: string | null;
  fallbackResourceIds: readonly string[];
  accessStatus: string;
  accessNote: string;
}

export interface EnrichedPatternDetail {
  pattern: EnrichedDsaPattern;
  module: EnrichedModule;
  learnResource: EnrichedResource | undefined;
  additionalResources: readonly EnrichedResource[];
  problems: readonly EnrichedProblem[];
  recommendedProblems: readonly EnrichedProblem[];
  stretchProblems: readonly EnrichedProblem[];
}

export interface EnrichedWeeklyPlanEntry {
  week: number;
  month: number;
  focus: string;
  activeModuleIds: readonly string[];
  stretchModuleIds: readonly string[];
  scheduledPatterns: readonly string[];
  activeModules: readonly EnrichedModule[];
  stretchModules: readonly EnrichedModule[];
  reviewRequired: boolean;
  flexibleBufferDays: number;
  warning: string;
}

export interface EnrichedMonthlyPlanEntry {
  month: number;
  title: string;
  exampleCalendarMonth: string;
  weekRange: readonly [number, number];
  readinessGoal: string;
  approxCumulativeDsaTarget: readonly [number, number];
  scheduledModuleIds: readonly string[];
  scheduledModules: readonly EnrichedModule[];
  stretchTarget: number | null;
}

export type SourceProjectSlug = 'project-a' | 'project-b' | 'project-c';
export type LegacyProjectSlug = 'PROJ-A' | 'PROJ-B' | 'PROJ-C';

export interface ProjectBridgeResolution {
  sourceId: SourceProjectSlug;
  legacyId: LegacyProjectSlug;
}

export interface EnrichedProject {
  id: SourceProjectSlug;
  legacyProjectId: LegacyProjectSlug;
  title: string;
  weekRange: readonly number[];
  description: string;
  modulesFastapi: readonly string[];
  modulesSpring: readonly string[];
  sharedModules: readonly string[];
  allLinkedModuleIds: readonly string[];
  milestones: readonly { week: number; task: string }[];
  acceptance: readonly string[];
  legacyMapping: LegacyProjectMapping;
}

export interface ModuleResourcesResult {
  moduleId: string;
  primary: readonly EnrichedResource[];
  alternative: readonly EnrichedResource[];
  freeFallbacks: readonly EnrichedResource[];
  all: readonly EnrichedResource[];
}

export interface EnrichedSearchDocument {
  kind: 'module' | 'pattern' | 'resource' | 'problem' | 'project';
  id: string;
  secondaryId?: string;
  title: string;
  subtitle: string;
  track?: string;
  keywords: readonly string[];
  url?: string;
}

// ------------------------------------------------------------------------------
// 1. PATH, BACKEND & PROJECT BRIDGE NORMALIZATION
// ------------------------------------------------------------------------------

const PATH_TO_CANONICAL: Record<string, PathId> = {
  foundations: 'foundations',
  foundation: 'foundations',
  'internship-30w': 'internship-30w',
  'internship-7m': 'internship-30w',
  placement: 'placement',
  placements: 'placement',
};

const PATH_TO_SOURCE: Record<PathId, SourcePathId> = {
  foundations: 'foundations',
  'internship-30w': 'internship-7m',
  placement: 'placements',
};

const BACKEND_TO_CANONICAL: Record<string, BackendTrack> = {
  fastapi: 'fastapi',
  python_fastapi: 'fastapi',
  spring: 'spring',
  java_spring: 'spring',
};

const BACKEND_TO_SOURCE: Record<BackendTrack, SourceBackendId> = {
  fastapi: 'python_fastapi',
  spring: 'java_spring',
};

export function normalizePathId(input: string): PathId {
  const key = input.trim().toLowerCase();
  const normalized = PATH_TO_CANONICAL[key];
  if (!normalized) {
    throw new Error(`Unsupported path identifier '${input}'.`);
  }
  return normalized;
}

export function toSourcePathId(input: string): SourcePathId {
  return PATH_TO_SOURCE[normalizePathId(input)];
}

export function normalizeBackendId(input: string): BackendTrack {
  const key = input.trim().toLowerCase();
  const normalized = BACKEND_TO_CANONICAL[key];
  if (!normalized) {
    throw new Error(`Unsupported backend identifier '${input}'.`);
  }
  return normalized;
}

export function toSourceBackendId(input: string): SourceBackendId {
  return BACKEND_TO_SOURCE[normalizeBackendId(input)];
}

export function normalizeLanguageId(input: string): LanguageTrack {
  const key = input.trim().toLowerCase();
  if (key === 'cpp' || key === 'c++') return 'cpp';
  if (key === 'java') return 'java';
  throw new Error(`Unsupported language identifier '${input}'.`);
}

const PROJECT_BRIDGE_TABLE: ReadonlyArray<ProjectBridgeResolution> = [
  { sourceId: 'project-a', legacyId: 'PROJ-A' },
  { sourceId: 'project-b', legacyId: 'PROJ-B' },
  { sourceId: 'project-c', legacyId: 'PROJ-C' },
];

export function resolveProjectBridgeId(input: string): ProjectBridgeResolution | undefined {
  const key = input.trim().toLowerCase();
  return PROJECT_BRIDGE_TABLE.find(
    entry => entry.sourceId === key || entry.legacyId.toLowerCase() === key
  );
}

// ------------------------------------------------------------------------------
// 2. VERIFIED FREE OFFICIAL FALLBACK RESOURCES
// ------------------------------------------------------------------------------

const verifiedDraftById = new Map<string, VerifiedResourceDraft>(
  VERIFIED_RESOURCES_DRAFT.map(item => [item.id, item])
);

const EXTRA_SQL_PGEXERCISES_FALLBACK: EnrichedResource = Object.freeze({
  id: 'fallback-pgexercises',
  title: 'PostgreSQL Exercises (PGExercises)',
  url: 'https://pgexercises.com/',
  provider: 'PGExercises',
  track: 'sql-dbms',
  kind: 'practice',
  difficulty: 'beginner',
  estimatedMinutes: null,
  priority: 'alternative',
  access: 'free_reference',
  accessLevel: 'free',
  isFreeFallback: true,
  isMixedOrUnconfirmed: false,
  requiresPaid: false,
  fallbackResourceIds: Object.freeze([]),
  accessNote:
    'Free interactive PostgreSQL browser exercises (no paid subscription required). Recommended fallback alongside SQLBolt and PostgreSQL official docs when LeetCode SQL 50 requires account login.',
  sourceUrl: 'https://pgexercises.com/',
  sourceCheckedOn: '2026-12-20',
});

const MODULE_VERIFIED_FALLBACK_IDS: Readonly<Record<string, readonly string[]>> = {
  // 6 modules whose raw JSON resources were exclusively mixed_or_unconfirmed
  'm-jvm': [
    'res-devjava-collections',
    'res-devjava-lambdas',
    'res-devjava-streams',
    'res-devjava-exceptions',
    'res-devjava-generics',
    'res-oracle-java-tutorials',
  ],
  'm-lld': [
    'res-refactoring-guru-dp',
    'res-refactoring-guru-catalog',
    'res-rg-strategy',
    'res-wiki-solid',
  ],
  'm-hld': ['res-sd-primer', 'res-roadmap-sd'],
  'm-career': [
    'res-mit-sample-resumes',
    'res-mit-resume-guidance',
    'res-ms-intern-elig',
    'res-atlassian-early',
    'res-google-careers',
    'res-amazon-careers',
  ],
  'm-interview': [
    'res-ms-interview-tips',
    'res-striver-a2z-hub',
    'res-canva-ai-interviews',
  ],
  'm-ai-elective': ['res-hf-llm-ch1', 'res-sbert-semantic-search'],

  // Java AlgoMaster mixed_or_unconfirmed modules -> verified Dev.java / Oracle fallbacks
  'm-setup': [
    'res-devjava-getting-started',
    'res-devjava-index',
    'res-oracle-java-tutorials',
  ],
  'm-basics': [
    'res-devjava-lang-basics',
    'res-devjava-variables',
    'res-devjava-control-flow',
  ],
  'm-arrays': ['res-devjava-lang-basics', 'res-oracle-java-tutorials'],
  'm-oop': [
    'res-devjava-oop',
    'res-devjava-classes',
    'res-devjava-inheritance',
    'res-devjava-interfaces',
  ],
  'm-collections': [
    'res-devjava-collections',
    'res-devjava-generics',
    'res-devjava-exceptions',
    'res-oracle-jdk21-hashmap',
  ],

  // SQL & DBMS modules -> SQLBolt, PGExercises, PostgreSQL Official Docs, TUF SQL
  'm-sql-basic': [
    'res-sqlbolt',
    'fallback-pgexercises',
    'res-pg-tutorial-index',
    'res-pg-2-5',
    'res-tuf-sql-practice',
  ],
  'm-sql-query': [
    'res-sqlbolt',
    'fallback-pgexercises',
    'res-pg-tutorial-index',
    'res-pg-2-6',
    'res-pg-2-7',
    'res-tuf-sql-practice',
  ],
  'm-dbms': [
    'res-pg-indexes-intro',
    'res-pg-tx-iso',
    'res-pg-explain',
    'res-pg-3-4',
    'res-pg-3-5',
    'fallback-pgexercises',
  ],

  // Other modules containing mixed_or_unconfirmed links
  'm-git': ['res-pro-git-index', 'res-mit-git'],
  'm-python': ['res-python-tutorial', 'res-python-venv'],
  'm-api-f': ['res-mdn-http-methods', 'res-mdn-http-status', 'res-fastapi-index'],
  'm-api-j': ['res-mdn-http-methods', 'res-mdn-http-status', 'res-spring-rest'],
  'm-os': ['res-ostep-index', 'res-ostep-cpu-intro', 'res-ostep-threads-locks'],
  'm-net': ['res-mdn-http-overview', 'res-cf-dns', 'res-cf-tls'],
  'm-oa': ['res-tuf-quant', 'res-tuf-logical', 'res-tuf-verbal'],
};

const DRAFT_DOMAIN_TO_RESOURCE_TRACK: Record<VerifiedResourceDraft['domain'], string> = {
  cpp_foundations: 'programming',
  java_foundations: 'programming',
  dsa_primary: 'dsa',
  dsa_alternative: 'dsa',
  sql_dbms: 'sql-dbms',
  git_github: 'developer-tools',
  os: 'os',
  networks: 'networks',
  backend_fastapi: 'backend',
  backend_spring: 'backend',
  frontend_fullstack: 'frontend',
  roadmap_projects: 'projects',
  testing_devops_security: 'testing',
  system_design_lld: 'design',
  career_aptitude: 'career',
  ai_elective: 'advanced-ai',
};

function mapSourceAccessToAccessLevel(access: SourceResource['access']): AccessLevel {
  switch (access) {
    case 'free_reference':
      return 'free';
    case 'free_text_paid_extras':
    case 'free_sheet_paid_extras':
    case 'mixed_or_unconfirmed':
      return 'freemium';
  }
}

function buildVerifiedFallbackResource(draft: VerifiedResourceDraft): EnrichedResource {
  return Object.freeze({
    id: draft.id,
    title: draft.title,
    url: draft.url,
    provider: draft.provider,
    track: DRAFT_DOMAIN_TO_RESOURCE_TRACK[draft.domain],
    kind: draft.domain === 'career_aptitude' ? 'documentation' : 'tutorial',
    difficulty: 'beginner',
    estimatedMinutes: null,
    priority: 'alternative',
    access: draft.accessLevel === 'account_free' ? 'account_free' : 'free_reference',
    accessLevel: draft.accessLevel === 'paid' ? 'free' : draft.accessLevel,
    isFreeFallback: true,
    isMixedOrUnconfirmed: false,
    requiresPaid: false,
    fallbackResourceIds: Object.freeze([]),
    accessNote: `${draft.accessNote} (Verified ${draft.checkedAt} via ${draft.verificationMethod}).`,
    sourceUrl: draft.url,
    sourceCheckedOn: draft.checkedAt,
  });
}

function getFallbackIdsForSourceResource(raw: SourceResource): readonly string[] {
  if (raw.access !== 'mixed_or_unconfirmed') {
    if (raw.id === 'lc-sql50') {
      return ['res-sqlbolt', 'fallback-pgexercises', 'res-pg-tutorial-index'];
    }
    return [];
  }
  if (raw.id.startsWith('java-')) {
    if (
      raw.id.includes('setup') ||
      raw.id.includes('what-is') ||
      raw.id.includes('jdk') ||
      raw.id.includes('first')
    ) {
      return ['res-devjava-getting-started', 'res-devjava-index'];
    }
    if (
      raw.id.includes('variable') ||
      raw.id.includes('casting') ||
      raw.id.includes('operator') ||
      raw.id.includes('input') ||
      raw.id.includes('if-') ||
      raw.id.includes('switch') ||
      raw.id.includes('loop') ||
      raw.id.includes('method') ||
      raw.id.includes('return')
    ) {
      return ['res-devjava-lang-basics', 'res-devjava-variables', 'res-devjava-control-flow'];
    }
    if (raw.id.includes('array') || raw.id.includes('string')) {
      return ['res-devjava-lang-basics', 'res-oracle-java-tutorials'];
    }
    if (
      raw.id.includes('class') ||
      raw.id.includes('constructor') ||
      raw.id.includes('access') ||
      raw.id.includes('static') ||
      raw.id.includes('inheritance') ||
      raw.id.includes('overriding') ||
      raw.id.includes('polymorphism') ||
      raw.id.includes('abstract') ||
      raw.id.includes('interface') ||
      raw.id.includes('encapsulation') ||
      raw.id.includes('final')
    ) {
      return ['res-devjava-oop', 'res-devjava-classes', 'res-devjava-inheritance', 'res-devjava-interfaces'];
    }
    if (
      raw.id.includes('collection') ||
      raw.id.includes('list') ||
      raw.id.includes('set') ||
      raw.id.includes('map') ||
      raw.id.includes('deque') ||
      raw.id.includes('queue') ||
      raw.id.includes('comparable') ||
      raw.id.includes('generic') ||
      raw.id.includes('exception') ||
      raw.id.includes('try-catch')
    ) {
      return ['res-devjava-collections', 'res-devjava-generics', 'res-devjava-exceptions'];
    }
    return ['res-devjava-lambdas', 'res-devjava-streams', 'res-oracle-java-tutorials'];
  }
  if (raw.id.startsWith('sql-dbms-') || raw.id === 'am-sql') {
    return ['res-sqlbolt', 'fallback-pgexercises', 'res-pg-tutorial-index'];
  }
  if (raw.id.startsWith('os-') || raw.id === 'am-os') {
    return ['res-ostep-index', 'res-ostep-cpu-intro', 'res-ostep-threads-locks'];
  }
  if (raw.id.startsWith('networks-') || raw.id === 'am-cn') {
    return ['res-mdn-http-overview', 'res-cf-dns', 'res-cf-tls'];
  }
  const trackFallbackMap: Record<string, readonly string[]> = {
    'am-java': ['res-devjava-index', 'res-oracle-java-tutorials'],
    'am-java-roadmap': ['res-devjava-index'],
    'am-cpp': ['res-learncpp-index'],
    'am-python': ['res-python-tutorial', 'res-python-venv'],
    'am-git': ['res-pro-git-index', 'res-mit-git'],
    'am-api': ['res-mdn-http-methods', 'res-mdn-http-status'],
    'am-lld': ['res-refactoring-guru-dp', 'res-wiki-solid'],
    'am-system': ['res-sd-primer', 'res-roadmap-sd'],
    'am-system-interview': ['res-sd-primer', 'res-roadmap-sd'],
    'am-concurrency': ['res-ostep-threads-locks', 'res-ostep-threads-bugs'],
    'am-microservices': ['res-sd-primer'],
    'am-kafka': ['res-sd-primer'],
    'am-behavioral': ['res-ms-interview-tips'],
    'am-job': ['res-mit-sample-resumes', 'res-mit-resume-guidance'],
    'linkedin-jobs': ['res-google-careers', 'res-amazon-careers', 'res-atlassian-early'],
    'lc-contests': ['res-striver-a2z-hub', 'res-tuf-quant'],
    'lc-interview150': ['res-striver-a2z-hub', 'res-ms-interview-tips'],
    'am-ai': ['res-hf-llm-ch1'],
    'am-agentic': ['res-hf-llm-ch1', 'res-sbert-semantic-search'],
    'am-genai': ['res-hf-llm-ch1', 'res-sbert-semantic-search'],
    'am-ml-design': ['res-hf-llm-ch1'],
  };
  return trackFallbackMap[raw.id] ?? [];
}

function buildResourceAccessNote(raw: SourceResource, fallbacks: readonly string[]): string {
  if (raw.id === 'lc-sql50') {
    return 'Interactive problem site (LeetCode) requires a free account and individual problems should be verified for free access; SQLBolt, PGExercises, and PostgreSQL docs provide zero-login free fallbacks.';
  }
  if (raw.access === 'mixed_or_unconfirmed') {
    return `Raw catalog access is mixed_or_unconfirmed; free verified fallback(s) attached [${fallbacks.join(', ')}] so no paid dependency is required.`;
  }
  if (raw.access === 'free_text_paid_extras' || raw.access === 'free_sheet_paid_extras') {
    return 'Free core text/problem sheet with optional paid extras on provider site.';
  }
  return 'Verified free reference resource.';
}

// Build enriched resources map (238 source resources + verified free fallback resources)
const enrichedResourceMap = new Map<string, EnrichedResource>();

for (const raw of CATALOG_SOURCE.resources) {
  const fallbacks = getFallbackIdsForSourceResource(raw);
  enrichedResourceMap.set(
    raw.id,
    Object.freeze({
      id: raw.id,
      title: raw.title,
      url: raw.url,
      provider: raw.provider,
      track: raw.track,
      kind: raw.kind,
      difficulty: raw.difficulty,
      estimatedMinutes: raw.estimated_minutes,
      priority: raw.priority,
      access: raw.access,
      accessLevel: mapSourceAccessToAccessLevel(raw.access),
      isFreeFallback: false,
      isMixedOrUnconfirmed: raw.access === 'mixed_or_unconfirmed',
      requiresPaid: false,
      fallbackResourceIds: Object.freeze([...fallbacks]),
      accessNote: buildResourceAccessNote(raw, fallbacks),
      sourceUrl: raw.source_url,
      sourceCheckedOn: raw.source_checked_on,
    })
  );
}

// Materialize referenced verified fallbacks
const allReferencedFallbackIds = new Set<string>([
  ...Object.values(MODULE_VERIFIED_FALLBACK_IDS).flat(),
  ...Array.from(enrichedResourceMap.values()).flatMap(r => r.fallbackResourceIds),
]);

for (const fid of allReferencedFallbackIds) {
  if (enrichedResourceMap.has(fid)) continue;
  if (fid === EXTRA_SQL_PGEXERCISES_FALLBACK.id) {
    enrichedResourceMap.set(fid, EXTRA_SQL_PGEXERCISES_FALLBACK);
    continue;
  }
  const draft = verifiedDraftById.get(fid);
  if (draft) {
    enrichedResourceMap.set(fid, buildVerifiedFallbackResource(draft));
  }
}

export const ENRICHED_RESOURCES: readonly EnrichedResource[] = Object.freeze(
  Array.from(enrichedResourceMap.values())
);

// ------------------------------------------------------------------------------
// 3. GUIDED LEARNING METADATA FOR ALL 66 MODULES
// ------------------------------------------------------------------------------

const ALL_DRAFT_LESSONS: readonly CurriculumLesson[] = [
  ...LANG_SWE_LESSONS,
  ...DSA_DB_CS_LESSONS,
  ...BACKEND_CAREER_LESSONS,
];
const draftLessonById = new Map<string, CurriculumLesson>(
  ALL_DRAFT_LESSONS.map(lesson => [lesson.id, lesson])
);
const objectiveById = new Map(CORE_OBJECTIVES.map(obj => [obj.id, obj]));

interface ModuleGuidedMapping {
  lessonIds: readonly string[];
  objectiveIds: readonly string[];
  extraExercises?: readonly OriginalExercise[];
  extraRecalls?: readonly RecallPrompt[];
  extraChecks?: readonly string[];
}

const M_MODULE_GUIDED_MAP: Readonly<Record<string, ModuleGuidedMapping>> = {
  'm-setup': {
    lessonIds: ['les.lang.java.jdk-bytecode', 'les.lang.java.entry-errors'],
    objectiveIds: ['obj.lang.program-execution'],
  },
  'm-basics': {
    lessonIds: [
      'les.lang.java.primitives-casts',
      'les.lang.java.conditionals-logic',
      'les.lang.java.for-nested-loops',
      'les.lang.java.methods-contracts',
    ],
    objectiveIds: [
      'obj.lang.variables-types-io',
      'obj.lang.control-flow',
      'obj.lang.loops-invariants',
      'obj.lang.functions-scope',
    ],
  },
  'm-arrays': {
    lessonIds: [
      'les.lang.java.arrays-traversals',
      'les.lang.java.strings-frequency',
      'les.lang.java.matrices-2d',
    ],
    objectiveIds: ['obj.lang.arrays-strings-matrices'],
  },
  'm-oop': {
    lessonIds: [
      'les.lang.oop.encapsulation-invariants',
      'les.lang.oop.composition-interfaces',
      'les.lang.oop.task-tracker-milestone',
    ],
    objectiveIds: ['obj.lang.oop-essentials'],
  },
  'm-collections': {
    lessonIds: [
      'les.lang.memory.values-aliasing',
      'les.lang.collections.standard-containers',
    ],
    objectiveIds: ['obj.lang.memory-references', 'obj.lang.collections'],
  },
  'm-recursion': {
    lessonIds: ['les.dsa.backtracking-subsets'],
    objectiveIds: ['obj.dsa.recursion-backtracking'],
  },
  'm-git': {
    lessonIds: [
      'les.swe.git.snapshots-staging',
      'les.swe.git.branches-prs-conflicts',
      'les.swe.git.reproducible-readme',
    ],
    objectiveIds: ['obj.swe.git-github'],
  },
  'm-jvm': {
    lessonIds: ['les.lang.memory.lifetime-heap', 'les.cs.threads-data-races'],
    objectiveIds: ['obj.lang.memory-references', 'obj.cs.os-concurrency'],
    extraExercises: [
      {
        prompt:
          'Build a small Java CLI utility that groups log records using Streams/Collectors, validates malformed rows with a checked exception vs unchecked IllegalArgumentException, and contrasts stack frame locals vs heap-allocated objects.',
        checks:
          'Verify immutable snapshot return, proper try-with-resources file handling, and zero unhandled null dereferences.',
        hint: 'Use java.nio.file.Files.lines inside try-with-resources so the stream closes automatically.',
      },
    ],
  },
  'm-sql-basic': {
    lessonIds: ['les.db.relational-keys-fks', 'les.db.select-filtering-nulls'],
    objectiveIds: ['obj.db.sql-core'],
  },
  'm-sql-query': {
    lessonIds: [
      'les.db.joins-on-vs-where',
      'les.db.grouping-having-counts',
      'les.db.subqueries-windows',
    ],
    objectiveIds: ['obj.db.sql-core'],
  },
  'm-web': {
    lessonIds: ['les.cs.http-idempotency-resilience', 'les.be.web-client-integration'],
    objectiveIds: ['obj.cs.networking-http'],
  },
  'm-python': {
    lessonIds: ['les.be.py-venv-types-errors'],
    objectiveIds: ['obj.be.python-literacy'],
  },
  'm-api-f': {
    lessonIds: [
      'les.be.fastapi-http-routing',
      'les.be.fastapi-pydantic-errors',
      'les.be.fastapi-deps-layers',
    ],
    objectiveIds: ['obj.be.api-crud'],
  },
  'm-api-j': {
    lessonIds: ['les.be.spring-rest-controller', 'les.be.spring-dto-validation'],
    objectiveIds: ['obj.be.api-crud'],
  },
  'm-db-f': {
    lessonIds: [
      'les.be.fastapi-sqlalchemy-crud',
      'les.be.fastapi-keyset-pagination',
      'les.be.fastapi-jwt-idor',
    ],
    objectiveIds: ['obj.be.api-crud', 'obj.be.auth-security'],
  },
  'm-db-j': {
    lessonIds: ['les.be.spring-jpa-postgres', 'les.be.spring-security-auth'],
    objectiveIds: ['obj.be.api-crud', 'obj.be.auth-security'],
  },
  'm-dbms': {
    lessonIds: [
      'les.db.normalization-bcnf',
      'les.db.btree-indexes-explain',
      'les.db.acid-wal-transactions',
      'les.db.mvcc-isolation-locks',
    ],
    objectiveIds: ['obj.db.transactions-indexes'],
  },
  'm-os': {
    lessonIds: [
      'les.cs.processes-syscalls-exec',
      'les.cs.cpu-scheduling',
      'les.cs.virtual-memory-paging',
      'les.cs.threads-data-races',
      'les.cs.mutexes-spinlocks',
      'les.cs.deadlocks-lock-ordering',
    ],
    objectiveIds: ['obj.cs.os-processes-memory', 'obj.cs.os-concurrency'],
  },
  'm-net': {
    lessonIds: [
      'les.cs.dns-url-routing',
      'les.cs.tcp-udp-tls-https',
      'les.cs.http-idempotency-resilience',
    ],
    objectiveIds: ['obj.cs.networking-http'],
  },
  'm-test-f': {
    lessonIds: ['les.be.fastapi-pytest-client', 'les.be.owasp-api-audit'],
    objectiveIds: ['obj.swe.testing-ci-docker', 'obj.be.auth-security'],
  },
  'm-test-j': {
    lessonIds: [
      'les.be.spring-junit-mockmvc',
      'les.be.spring-maven-gradle',
      'les.be.owasp-api-audit',
    ],
    objectiveIds: ['obj.swe.testing-ci-docker', 'obj.be.auth-security'],
  },
  'm-deploy': {
    lessonIds: [
      'les.swe.docker-compose-pg',
      'les.swe.github-actions-ci',
      'les.be.logging-config-12factor',
    ],
    objectiveIds: ['obj.be.deployment-observability'],
  },
  'm-ui': {
    lessonIds: ['les.be.web-client-integration'],
    objectiveIds: ['obj.be.deployment-observability'],
    extraRecalls: [
      {
        prompt: 'Why must client-side form validation never replace server-side authorization and schema checks?',
        answer:
          'Browsers and network clients are completely user-controlled and can send arbitrary HTTP requests directly to backend endpoints; only server-side validation enforces data integrity and security.',
      },
    ],
  },
  'm-lld': {
    lessonIds: ['les.design.lld-solid-patterns'],
    objectiveIds: ['obj.design.lld-intro'],
  },
  'm-hld': {
    lessonIds: ['les.design.sd-caching-ratelimit', 'les.design.sd-queues-sharding'],
    objectiveIds: ['obj.design.system-design-basics'],
  },
  'm-career': {
    lessonIds: ['les.career.resume-github-polish', 'les.career.eligible-application-sweep'],
    objectiveIds: ['obj.career.resume-portfolio'],
  },
  'm-oa': {
    lessonIds: ['les.career.aptitude-oa-drills'],
    objectiveIds: ['obj.career.aptitude-oa'],
  },
  'm-interview': {
    lessonIds: [
      'les.career.coding-mock-45m',
      'les.career.repo-debug-mock-60m',
      'les.career.behavioral-star-stories',
      'les.career.project-defense-milestones',
    ],
    objectiveIds: ['obj.career.mock-interviews'],
  },
  'm-ai-elective': {
    lessonIds: ['les.ai.grounded-retrieval-pipeline', 'les.ai.retrieval-eval-safety'],
    objectiveIds: ['obj.ai.grounded-retrieval'],
  },
};

interface PatternGuidedSeed {
  lessonIds?: readonly string[];
  objectiveIds: readonly string[];
  exercise: OriginalExercise;
  recallPrompts: readonly [RecallPrompt, RecallPrompt];
  understandingChecks: readonly string[];
}

const PATTERN_GUIDED_SEEDS: Readonly<Record<string, PatternGuidedSeed>> = {
  'pattern-arrays-and-strings-basics': {
    objectiveIds: ['obj.lang.arrays-strings-matrices', 'obj.dsa.complexity'],
    exercise: {
      prompt:
        'Implement an in-place character-array trimmer and run-length encoder in C++ or Java without allocating intermediate strings per character.',
      checks:
        'Test empty array, single character, all-identical characters, and mixed unique runs; verify O(n) single-pass writes.',
      hint: 'Maintain separate read and write indices so overwriting never clobbers unread characters.',
    },
    recallPrompts: [
      {
        prompt: 'Why is repeated string concatenation inside a loop O(n^2) in Java (or naive C++ copy)?',
        answer:
          'Immutable String objects copy all prior characters on each concatenation, yielding 1 + 2 + ... + n copies; use StringBuilder or reserve/append in place.',
      },
      {
        prompt: 'How do two index cursors (read/write) keep in-place array compaction O(1) auxiliary space?',
        answer:
          'The write cursor only advances for kept elements and always stays <= read cursor, guaranteeing unread input is never overwritten.',
      },
    ],
    understandingChecks: [
      'States exact O(n) time and O(1) auxiliary space excluding output.',
      'Handles empty, singleton, and boundary indices without out-of-bounds reads.',
    ],
  },
  'pattern-hashing-and-frequency-counting': {
    objectiveIds: ['obj.dsa.arrays-prefix-hashing'],
    exercise: {
      prompt:
        'Implement a case-sensitive anagram grouper and first-non-repeating-token finder using a hash map with explicit missing-key handling.',
      checks:
        'Test empty list, single word, collisions/anagram groups, and all-duplicate characters returning -1.',
      hint: 'In C++, prefer .find(k) or .count(k) over operator[] on read paths to prevent unintended zero-insertion.',
    },
    recallPrompts: [
      {
        prompt: 'What invariant makes Two Sum single-pass hashing work in O(n) average time?',
        answer:
          'Before inserting nums[i], the map holds all indices < i, so checking target - nums[i] cannot match the current index with itself.',
      },
      {
        prompt: 'When does hash table lookup degrade from O(1) expected to O(n) worst case?',
        answer:
          'When adversarial or poorly distributed keys collide into the same bucket; randomized/strong hashes or balanced trees mitigate this.',
      },
    ],
    understandingChecks: [
      'Avoids mutating a map during read-only lookups.',
      'Accounts for hash-map O(n) auxiliary space vs sorting O(n log n) time.',
    ],
  },
  'pattern-sorting': {
    objectiveIds: ['obj.dsa.arrays-prefix-hashing'],
    exercise: {
      prompt:
        'Write a custom comparator sorting intervals by start ascending and end descending, and verify stability vs tie-breaking.',
      checks:
        'Verify strict weak ordering (comparator(x, x) === false) on equal pairs, negative coordinates, and already-sorted inputs.',
      hint: 'Avoid subtraction tricks like a - b in comparators because integer overflow breaks transitivity.',
    },
    recallPrompts: [
      {
        prompt: 'Why is `return a - b` unsafe as a comparator in Java or C++?',
        answer:
          'If a is very negative and b is very positive, a - b overflows signed integer bounds and flips the sign, causing undefined behavior or broken ordering.',
      },
      {
        prompt: 'When is a sorting-based O(n log n) solution preferable to a hash-map O(n) solution?',
        answer:
          'When order/range queries, duplicate grouping, or O(1) auxiliary space (in-place sort) matter more than linear average time.',
      },
    ],
    understandingChecks: [
      'Writes overflow-safe strict-weak-ordering comparators.',
      'Recognizes when sorting reveals monotonicity for two pointers or greedy selection.',
    ],
  },
  'pattern-two-pointers': {
    objectiveIds: ['obj.dsa.two-pointers-window'],
    exercise: {
      prompt:
        'Implement a deduplicated 3-sum finder on a sorted array returning all unique triplets summing to zero without using a Set.',
      checks:
        'Test [-2, 0, 0, 2, 2] (only [[-2, 0, 2]]), all zeros [0, 0, 0, 0], and < 3 elements returning [].',
      hint: 'Skip duplicate outer anchors and skip duplicate inner left/right values right after recording a valid triplet.',
    },
    recallPrompts: [
      {
        prompt: 'Why is it safe to discard the current left or right pointer in sorted opposite-end 2-sum?',
        answer:
          'If nums[l] + nums[r] < target, pairing nums[l] with any index < r gives an even smaller sum because the array is sorted, so nums[l] can never participate in a valid pair.',
      },
      {
        prompt: 'What precondition must hold before applying opposite-end converging pointers?',
        answer:
          'Values (or monotonic bounds like container heights) must satisfy a monotonic ordering invariant that justifies eliminating one endpoint per step.',
      },
    ],
    understandingChecks: [
      'Explains why each discarded pointer state cannot miss a valid solution.',
      'Handles duplicate skipping cleanly without post-hoc Set deduplication.',
    ],
  },
  'pattern-sliding-window': {
    objectiveIds: ['obj.dsa.two-pointers-window'],
    exercise: {
      prompt:
        'Implement both a fixed-size window max average and a variable-size longest-substring-with-at-most-k-distinct-characters tracker.',
      checks:
        'Test k = 0, k >= string length, empty string, and window shrinking when distinct count exceeds k.',
      hint: 'Track distinct count incrementally so deleting a key whose frequency hits 0 updates distinct count in O(1).',
    },
    recallPrompts: [
      {
        prompt: 'Why does a variable-size sliding window break on subarrays with negative numbers for target sum?',
        answer:
          'Expanding right no longer monotonically increases the sum and shrinking left no longer monotonically decreases it, so you cannot safely stop shrinking.',
      },
      {
        prompt: 'Why is the nested while-loop inside a sliding window still O(n) total time?',
        answer:
          'Both left and right pointers only move forward from 0 to n, so each element enters and leaves the window at most once.',
      },
    ],
    understandingChecks: [
      'Distinguishes when variable sliding window applies vs prefix-sum + hashmap for negative numbers.',
      'Maintains window validity invariant before recording answers.',
    ],
  },
  'pattern-prefix-sum': {
    objectiveIds: ['obj.dsa.arrays-prefix-hashing'],
    exercise: {
      prompt:
        'Build a prefix-sum + hash-map counter that returns the count of subarrays (including negatives and zeros) summing to k.',
      checks:
        'Test [1, -1, 0] with k = 0 (expect 3), empty array, and large numbers requiring 64-bit accumulators.',
      hint: 'Seed the prefix-frequency map with {0: 1} before scanning so subarrays starting at index 0 are counted.',
    },
    recallPrompts: [
      {
        prompt: 'Why must prefix-sum frequency maps be initialized with `{0: 1}`?',
        answer:
          'A prefix sum equal to k means prefix[i] - k = 0, representing the valid subarray from index 0 through i.',
      },
      {
        prompt: 'Why does `prefix[r] - prefix[l]` require `n + 1` entries for `n` elements?',
        answer:
          'Storing prefix[0] = 0 represents the empty prefix before index 0 so every half-open range [l, r) uses one uniform formula.',
      },
    ],
    understandingChecks: [
      'Handles negative values and zero-sum subarrays accurately.',
      'Uses 64-bit integers (`long long` / `long`) when sums can overflow 32-bit int.',
    ],
  },
  'pattern-kadane-s-algorithm': {
    objectiveIds: ['obj.dsa.arrays-prefix-hashing'],
    exercise: {
      prompt:
        'Implement Kadane’s maximum subarray sum returning both the maximum sum and its [start, end] indices, handling all-negative arrays.',
      checks:
        'Test [-5, -2, -9] (expect sum -2 at [1, 1]), [4, -1, 2, 1] (expect 6 at [0, 3]), and single element.',
      hint: 'Initialize bestSum and currentSum from nums[0], NOT 0, when non-empty subarrays are required.',
    },
    recallPrompts: [
      {
        prompt: 'What local decision does Kadane’s algorithm make at index i?',
        answer:
          'Either extend the best subarray ending at i - 1 (`curr + nums[i]`) or start fresh at `nums[i]`, choosing whichever is larger.',
      },
      {
        prompt: 'How do you adapt Kadane’s algorithm for a circular array?',
        answer:
          'Compare the normal max subarray against `totalSum - minSubarraySum`, carefully handling the all-negative edge case where `totalSum == minSubarraySum`.',
      },
    ],
    understandingChecks: [
      'Handles all-negative inputs without returning an empty subarray sum of 0.',
      'Demonstrates O(n) time and O(1) space.',
    ],
  },
  'pattern-binary-search': {
    objectiveIds: ['obj.dsa.binary-search'],
    exercise: {
      prompt:
        'Write lowerBound, upperBound, and binary-search-on-answer (minimum capacity to ship packages within D days) from scratch.',
      checks:
        'Test empty arrays, duplicate target runs, single-element arrays, and monotonic feasibility boundaries.',
      hint: 'Compute `mid = lo + (hi - lo) / 2` and verify that every iteration strictly shrinks `hi - lo`.',
    },
    recallPrompts: [
      {
        prompt: 'What property must a feasibility predicate `ok(x)` satisfy for binary search on the answer space?',
        answer:
          'It must be monotonic: false for all values below the threshold and true for all values at or above it (or vice versa).',
      },
      {
        prompt: 'Why does `lo = mid` with `mid = (lo + hi) / 2` risk an infinite loop when `hi = lo + 1`?',
        answer:
          'Integer division floors `mid` to `lo`, so `lo = mid` makes zero progress; use upper-mid or half-open `[lo, hi)` with `lo = mid + 1`.',
      },
    ],
    understandingChecks: [
      'Proves loop termination and boundary invariants on 2-element ranges.',
      'Distinguishes lowerBound vs upperBound cleanly.',
    ],
  },
  'pattern-cyclic-sort': {
    objectiveIds: ['obj.dsa.arrays-prefix-hashing'],
    exercise: {
      prompt:
        'Given an array of length n containing values mostly in [1..n], use cyclic placement swaps to find all missing numbers and duplicates in O(n) time and O(1) extra space.',
      checks:
        'Test [4, 3, 2, 7, 8, 2, 3, 1], already sorted [1, 2, 3], and out-of-range negatives ignored safely.',
      hint: 'Only swap `nums[i]` with `nums[nums[i] - 1]` when `nums[i]` is in `[1, n]` and not already equal to the target slot.',
    },
    recallPrompts: [
      {
        prompt: 'Why is the cyclic sort inner `while` loop still O(n) total operations?',
        answer:
          'Every swap places at least one element into its final home index, and once placed it is never swapped again, bounding total swaps to at most n.',
      },
      {
        prompt: 'What guard prevents an infinite swap loop when duplicate values appear in cyclic sort?',
        answer:
          'Check `nums[i] != nums[targetIdx]` before swapping, rather than only checking `nums[i] != i + 1`.',
      },
    ],
    understandingChecks: [
      'Bounds index values before accessing `nums[nums[i] - 1]`.',
      'Explains why total swaps across the whole run are <= n.',
    ],
  },
  'pattern-bit-manipulation': {
    lessonIds: ['les.dsa.bit-manipulation-masks'],
    objectiveIds: ['obj.dsa.advanced-placement'],
    exercise: {
      prompt:
        'Implement single-number-III (finding two unique elements among pairs) using XOR partition bit `diff & -diff` with safe unsigned handling.',
      checks:
        'Test negative numbers, `INT_MIN` / `Integer.MIN_VALUE`, and minimal pair `[1, 2]`.',
      hint: 'Use unsigned/64-bit shift or `diff & (~diff + 1)` cleanly to avoid signed overflow on `INT_MIN`.',
    },
    recallPrompts: [
      {
        prompt: 'What does `x & (x - 1)` do to the binary representation of a positive integer `x`?',
        answer:
          'It clears the lowest set 1-bit of `x`, which lets you test power-of-two (`(x & (x - 1)) == 0`) or count set bits in O(popcount).',
      },
      {
        prompt: 'How does XOR isolate two distinct singletons when every other element appears twice?',
        answer:
          'XORing all elements yields `a ^ b != 0`; any set bit in `a ^ b` differs between `a` and `b`, partitioning the array into two groups each with one singleton.',
      },
    ],
    understandingChecks: [
      'Avoids signed left-shift UB in C++ by using unsigned types for bitmasks.',
      'Derives XOR properties (commutativity, associativity, self-inverse) accurately.',
    ],
  },
  'pattern-matrix': {
    lessonIds: ['les.lang.java.matrices-2d'],
    objectiveIds: ['obj.lang.arrays-strings-matrices'],
    exercise: {
      prompt:
        'Implement in-place 90-degree clockwise rotation and spiral traversal on rectangular m x n matrices without extra matrix allocation.',
      checks:
        'Test 1x1, 1x4 row, 4x1 column, 3x3 odd square, and 3x4 rectangular spiral boundaries.',
      hint: 'For spiral traversal, guard inner `left <= right` and `top <= bottom` checks before bottom-row and left-column sweeps.',
    },
    recallPrompts: [
      {
        prompt: 'Which two matrix transformations compose to produce a 90-degree clockwise rotation in place?',
        answer:
          'Transpose across the main diagonal (`swap(m[i][j], m[j][i])` for `j > i`) followed by reversing every row.',
      },
      {
        prompt: 'Why do rectangular spiral loops duplicate elements on 1-row or 1-column matrices if inner guards are omitted?',
        answer:
          'After advancing `top++` and `right--`, the remaining submatrix may be empty (`top > bottom` or `left > right`), causing the return passes to revisit already printed cells.',
      },
    ],
    understandingChecks: [
      'Never swaps off-diagonal pairs twice during transpose.',
      'Tests non-square rectangular matrices (1xN and Nx1).',
    ],
  },
  'pattern-linked-list': {
    objectiveIds: ['obj.dsa.linear-structures'],
    exercise: {
      prompt:
        'Implement iterative k-group reversal and Floyd cycle-entry detection on a singly linked list using a sentinel dummy head.',
      checks:
        'Test empty list, 1-node list, k > length, exact multiple of k, and self-loop on head.',
      hint: 'Always save `next = curr.next` before rewiring `curr.next`, and attach a dummy node before head mutations.',
    },
    recallPrompts: [
      {
        prompt: 'Why does resetting one pointer to `head` after fast/slow meet find the exact cycle entry?',
        answer:
          'At meeting time `2*(a + b) = a + b + k*c`, so `a = k*c - b`; walking `a` steps from head and from the meeting point reaches the cycle start simultaneously.',
      },
      {
        prompt: 'What problem does a sentinel dummy node eliminate in linked list manipulation?',
        answer:
          'It eliminates special-case branches when inserting, deleting, or reversing at the head of the list.',
      },
    ],
    understandingChecks: [
      'Prevents null-pointer dereferences on empty or 1-node lists.',
      'Verifies zero lost nodes or accidental cycles after relinking.',
    ],
  },
  'pattern-stacks': {
    objectiveIds: ['obj.dsa.linear-structures'],
    exercise: {
      prompt:
        'Implement a monotonic decreasing stack that computes next-greater element and largest rectangle in histogram in O(n) time.',
      checks:
        'Test strictly increasing, strictly decreasing, all-equal heights, and trailing sentinel 0 flush.',
      hint: 'Store indices (not values) on the stack so widths `i - stackTop - 1` can be computed directly on pop.',
    },
    recallPrompts: [
      {
        prompt: 'Why should a monotonic stack store indices rather than raw element values?',
        answer:
          'You can always look up `nums[idx]` from an index, whereas you cannot recover distances/widths or tie positions from raw values alone.',
      },
      {
        prompt: 'Why is a monotonic stack O(n) despite having an inner `while` loop?',
        answer:
          'Each index is pushed once and popped at most once across the entire array scan.',
      },
    ],
    understandingChecks: [
      'Guards `!stack.isEmpty()` before every peek/pop.',
      'Explains amortized O(1) push/pop invariant.',
    ],
  },
  'pattern-queues': {
    objectiveIds: ['obj.dsa.linear-structures'],
    exercise: {
      prompt:
        'Implement a sliding-window maximum using a monotonic deque storing indices and evicting expired front indices.',
      checks:
        'Test k = 1, k = n, strictly decreasing window, and duplicate maximum values.',
      hint: 'Evict `front <= i - k` from the front and pop smaller-or-equal back elements before pushing `i`.',
    },
    recallPrompts: [
      {
        prompt: 'Why must sliding-window maximum use a double-ended queue (deque) rather than a plain FIFO queue?',
        answer:
          'You need to pop out-of-window elements from the front AND pop dominated smaller elements from the back to maintain monotonicity.',
      },
      {
        prompt: 'In BFS or streaming windows, why should you avoid using a dynamic array `shift()`/`erase(begin())` as a queue?',
        answer:
          'Removing from index 0 of a contiguous array shifts remaining elements in O(n), degrading an O(n) algorithm to O(n^2).',
      },
    ],
    understandingChecks: [
      'Maintains both window expiry invariant and monotonic value invariant.',
      'Uses O(1) amortized deque operations (`ArrayDeque` / `std::deque`).',
    ],
  },
  'pattern-backtracking': {
    lessonIds: ['les.dsa.backtracking-subsets', 'les.dsa.backtracking-permutations-pruning'],
    objectiveIds: ['obj.dsa.recursion-backtracking'],
    exercise: {
      prompt:
        'Implement unique permutations and N-Queens with O(1) column/diagonal flags and symmetric state restoration.',
      checks:
        'Test duplicates `[1, 1, 2]` (3 permutations) and N-Queens n = 1, 2, 3, 4.',
      hint: 'Skip duplicate permutation choices when `!used[i - 1]` and `nums[i] == nums[i - 1]` on sorted input.',
    },
    recallPrompts: [
      {
        prompt: 'Why do combination searches advance `start`, while permutation searches iterate from `0` with `used[]`?',
        answer:
          'Combinations ignore order so earlier indices never need to be revisited; permutations care about order so any unused element can appear next.',
      },
      {
        prompt: 'What breaks if you forget to unmark state (`pop` / `used[i] = false`) after returning from a recursive call?',
        answer:
          'Sibling branches inherit polluted state from earlier branches, producing invalid candidates or missing valid solutions.',
      },
    ],
    understandingChecks: [
      'Snapshots mutable path copies only at base cases.',
      'Bounds branching factor and stack depth explicitly.',
    ],
  },
  'pattern-divide-and-conquer': {
    lessonIds: ['les.dsa.backtracking-permutations-pruning'],
    objectiveIds: ['obj.dsa.recursion-backtracking'],
    exercise: {
      prompt:
        'Implement iterative/recursive merge-sort inversion counting that counts pairs `(i < j, a[i] > a[j])` in O(n log n) time.',
      checks:
        'Test sorted array (0 inversions), reverse sorted n*(n-1)/2 inversions, duplicates, and 64-bit count.',
      hint: 'When `left[i] > right[j]`, every remaining element in the left half `[i..mid]` also forms an inversion with `right[j]`.',
    },
    recallPrompts: [
      {
        prompt: 'What distinguishes divide-and-conquer from dynamic programming?',
        answer:
          'Divide-and-conquer splits into independent disjoint subproblems (like halves in merge sort), whereas DP caches overlapping subproblems.',
      },
      {
        prompt: 'Why must binary exponentiation `pow(x, n)` handle `Integer.MIN_VALUE` / `INT_MIN` in a wider integer type?',
        answer:
          'Negating the minimum 32-bit signed integer overflows back to itself; promoting `n` to 64-bit `long` / `long long` prevents infinite recursion.',
      },
    ],
    understandingChecks: [
      'Identifies base case size <= 1 and proves subproblem size reduction.',
      'States recurrence T(n) = 2T(n/2) + O(n) -> O(n log n).',
    ],
  },
  'pattern-binary-tree': {
    lessonIds: [
      'les.dsa.binary-tree-traversals',
      'les.dsa.binary-tree-summaries-lca',
      'les.dsa.bst-invariants',
    ],
    objectiveIds: ['obj.dsa.trees-heaps'],
    exercise: {
      prompt:
        'Implement O(n) single-pass tree diameter and lowest common ancestor (LCA) in a binary tree without parent pointers.',
      checks:
        'Test empty tree, skewed chain, LCA where one target is an ancestor of the other, and diameter not passing through root.',
      hint: 'Compute height bottom-up while updating a global/reference max diameter `leftHeight + rightHeight` at every node.',
    },
    recallPrompts: [
      {
        prompt: 'Why does computing height inside every recursion step of diameter check degrade to O(n^2) on skewed trees?',
        answer:
          'Re-traversing subtrees at each node repeats O(n) work n times; returning height alongside the metric makes it O(n).',
      },
      {
        prompt: 'What must be true of a binary search tree validation check that simple `left.val < root.val < right.val` misses?',
        answer:
          'Every node in the left subtree must be < root (not just the immediate child), requiring propagated `[min, max]` bounds.',
      },
    ],
    understandingChecks: [
      'Separates O(H) recursion stack space (worst-case O(N) skewed) from balanced O(log N).',
      'Uses bottom-up postorder return values to avoid O(N^2) recomputation.',
    ],
  },
  'pattern-tries': {
    lessonIds: ['les.dsa.tries-string-search'],
    objectiveIds: ['obj.dsa.advanced-placement'],
    exercise: {
      prompt:
        'Implement a prefix Trie supporting `insert`, `search`, `startsWith`, and wildcard `.` DFS matching.',
      checks:
        'Test overlapping prefixes ("app" vs "apple"), missing word that is a prefix, and wildcard queries.',
      hint: 'Distinguish `isEndOfWord` on each node so prefixes do not falsely pass exact-word `search`.',
    },
    recallPrompts: [
      {
        prompt: 'When is a Trie preferable to a HashSet of strings?',
        answer:
          'When you need fast prefix queries, lexicographical iteration, or backtracking pruning over shared character prefixes in O(L) without hashing whole strings.',
      },
      {
        prompt: 'What is the memory trade-off of a fixed 26-pointer TrieNode array vs a child map?',
        answer:
          'A fixed array gives O(1) lookup and cache locality for lowercase ASCII but wastes space on sparse deep tries compared to a compact map.',
      },
    ],
    understandingChecks: [
      'Tracks `isWord` separately from child existence.',
      'Prunes grid/dictionary search immediately when a trie branch is null.',
    ],
  },
  'pattern-heaps-and-priority-queues': {
    lessonIds: ['les.dsa.heaps-priority-queues'],
    objectiveIds: ['obj.dsa.trees-heaps'],
    exercise: {
      prompt:
        'Build a streaming median tracker using a max-heap for the lower half and a min-heap for the upper half.',
      checks:
        'Test alternating ascending/descending streams, negative values, duplicates, and even/odd element counts.',
      hint: 'Keep `lower.size() == upper.size()` or `lower.size() == upper.size() + 1` after every insertion.',
    },
    recallPrompts: [
      {
        prompt: 'Why is a min-heap of size k O(n log k) for Top-K Largest instead of O(n log n)?',
        answer:
          'You only retain the k largest candidates seen so far and pop the smallest whenever size exceeds k, bounding every heap operation to O(log k).',
      },
      {
        prompt: 'How do you simulate a max-heap in languages whose default priority queue is a min-heap?',
        answer:
          'Pass a reverse comparator (careful of subtraction overflow) rather than negating `INT_MIN`.',
      },
    ],
    understandingChecks: [
      'Uses reverse-order min-heap of size k for top-k problems.',
      'Maintains two-heap balance invariant within 1 element.',
    ],
  },
  'pattern-intervals': {
    lessonIds: ['les.dsa.greedy-intervals'],
    objectiveIds: ['obj.dsa.greedy-intervals'],
    exercise: {
      prompt:
        'Implement interval merging and minimum meeting rooms needed using sorted start/end sweeps.',
      checks:
        'Test touching intervals `[1, 4]` & `[4, 5]` (merge vs non-overlapping meeting rooms), nested intervals `[1, 10]` & `[2, 3]`, and empty input.',
      hint: 'Sort by start time for merging, but sort by end time when maximizing non-overlapping intervals.',
    },
    recallPrompts: [
      {
        prompt: 'Why does maximizing non-overlapping intervals sort by earliest end time rather than earliest start time or shortest duration?',
        answer:
          'Finishing as early as possible leaves the largest remaining suffix for future intervals; counterexamples break start-time and shortest-duration heuristics.',
      },
      {
        prompt: 'When merging overlapping intervals sorted by start, why update `lastEnd = max(lastEnd, currEnd)`?',
        answer:
          'A later interval can be completely contained inside the previous interval, so blindly setting `lastEnd = currEnd` would shrink the merged span.',
      },
    ],
    understandingChecks: [
      'Clarifies inclusive vs half-open boundary touching (`[1, 4]` and `[4, 5]`).',
      'Produces counterexamples for wrong greedy sort keys.',
    ],
  },
  'pattern-greedy': {
    lessonIds: ['les.dsa.greedy-intervals'],
    objectiveIds: ['obj.dsa.greedy-intervals'],
    exercise: {
      prompt:
        'Implement Jump Game II minimum jumps via BFS-style current-reach / farthest-reach level boundaries in O(n) time and O(1) space.',
      checks:
        'Test single-element `[0]` (0 jumps), large jump over short ones, and verify loop stops at `n - 2`.',
      hint: 'Only increment jumps when index `i` reaches `currentEnd`, updating `currentEnd = farthest`.',
    },
    recallPrompts: [
      {
        prompt: 'What must you establish before trusting a greedy algorithm over dynamic programming?',
        answer:
          'An exchange argument or stays-ahead proof showing the greedy local choice never blocks reaching a globally optimal solution.',
      },
      {
        prompt: 'Give a classic problem where greedy fails and DP is required.',
        answer:
          'Minimum Coin Change for arbitrary denominations such as coins `[1, 3, 4]` and target `6` (greedy picks `4+1+1 = 3` coins vs optimal `3+3 = 2`).',
      },
    ],
    understandingChecks: [
      'Distinguishes greedy-safe problems from coin-change / knapsack DP cases.',
      'Verifies boundary indices on single-element inputs.',
    ],
  },
  'pattern-data-structure-design': {
    lessonIds: ['les.dsa.mixed-timed-design'],
    objectiveIds: ['obj.dsa.linear-structures', 'obj.dsa.advanced-placement'],
    exercise: {
      prompt:
        'Design and implement an O(1) LRU Cache using a hash map + doubly linked list with sentinel head/tail nodes.',
      checks:
        'Test capacity 1, repeated updates to existing keys (updating recency without growing size), and evicting least recently used on overflow.',
      hint: 'Store the key inside each list node so evicting the tail node can also erase its entry from the map in O(1).',
    },
    recallPrompts: [
      {
        prompt: 'Why is a singly linked list insufficient for an O(1) LRU Cache?',
        answer:
          'Moving an arbitrary hit node to the front requires updating its predecessor’s `next` pointer, which needs O(1) `prev` access from a doubly linked list.',
      },
      {
        prompt: 'How do sentinel head and tail nodes simplify doubly linked list operations?',
        answer:
          'Every real node always has non-null `prev` and `next` neighbors, eliminating empty-list and boundary pointer checks.',
      },
    ],
    understandingChecks: [
      'Verifies all operations (`get` and `put`) run in strict O(1) average time.',
      'Updates recency on `get` AND on `put` for existing keys.',
    ],
  },
  'pattern-graphs-i-traversal': {
    lessonIds: ['les.dsa.graphs-bfs-dfs'],
    objectiveIds: ['obj.dsa.graphs-traversal'],
    exercise: {
      prompt:
        'Implement multi-source grid BFS (e.g. nearest-zero / rotting oranges distance propagation) marking cells visited upon enqueue.',
      checks:
        'Test grid with no sources, grid already full of sources, disconnected walls, and 1x1 grid.',
      hint: 'Mark cells visited when pushing into the queue, not when popping, to avoid exponential duplicate enqueues.',
    },
    recallPrompts: [
      {
        prompt: 'Why must BFS mark a node visited when enqueuing rather than when dequeuing?',
        answer:
          'If marked on dequeue, multiple neighbors at the same layer can enqueue the same node repeatedly before it is popped, causing TLE/MLE.',
      },
      {
        prompt: 'Why do connected-component problems require an outer loop over all vertices `0..n-1`?',
        answer:
          'A single BFS/DFS only reaches the component containing the start vertex and would miss disconnected components.',
      },
    ],
    understandingChecks: [
      'Derives O(V + E) time and O(V) queue/visited space.',
      'Uses multi-source simultaneous initialization instead of running separate BFS per source.',
    ],
  },
  'pattern-graphs-ii-paths-and-connectivity': {
    lessonIds: ['les.dsa.graphs-cycles-topo-bipartite', 'les.dsa.graphs-dijkstra-dsu'],
    objectiveIds: ['obj.dsa.graphs-traversal'],
    exercise: {
      prompt:
        'Implement both Kahn’s BFS topological sort with cycle detection and Union-Find (DSU) with path compression and union by rank/size.',
      checks:
        'Test DAG with multiple sources, directed cycle (returning empty order), and DSU dynamic connectivity merges.',
      hint: 'In Kahn’s algorithm, if the output count < V after the queue empties, a directed cycle exists.',
    },
    recallPrompts: [
      {
        prompt: 'Why does undirected cycle detection (`visited[nbr] && nbr != parent`) fail on directed graphs?',
        answer:
          'A directed graph can reach an already-finished node via a forward or cross edge in a DAG (diamond pattern); you need 3-color states (`unvisited`, `visiting`, `visited`).',
      },
      {
        prompt: 'Why does Dijkstra’s algorithm fail with negative edge weights?',
        answer:
          'Dijkstra greedily finalizes the smallest tentative distance assuming future paths can only add non-negative weight; negative edges violate that assumption.',
      },
    ],
    understandingChecks: [
      'Uses stale-entry skip (`if (d > dist[u]) continue;`) in lazy Dijkstra.',
      'Combines path compression and union-by-size/rank in DSU.',
    ],
  },
  'pattern-graphs-iii-advanced': {
    lessonIds: ['les.dsa.graphs-dijkstra-dsu', 'les.dsa.placement-sprint-gate'],
    objectiveIds: ['obj.dsa.advanced-placement'],
    exercise: {
      prompt:
        'Implement Bellman-Ford (or K-stops constrained shortest path) and Kruskal’s MST using sorted edges + DSU.',
      checks:
        'Test disconnected graph (MST impossible vs forest), negative-weight DAG, and negative-cycle detection on the V-th relaxation pass.',
      hint: 'For K-stops shortest paths, snapshot the `dist` array per iteration so a single pass never chains >1 extra edge.',
    },
    recallPrompts: [
      {
        prompt: 'Why must K-stops Bellman-Ford read from the previous iteration’s distance array while writing to a temporary copy?',
        answer:
          'Relaxing edges in place allows updates from earlier edges in the same pass to cascade, violating the at-most-i-edges invariant.',
      },
      {
        prompt: 'What invariant makes Kruskal’s greedy edge selection yield a minimum spanning tree?',
        answer:
          'By the cut property, the lightest edge crossing any cut that connects two distinct DSU components belongs to some MST.',
      },
    ],
    understandingChecks: [
      'Checks whether `edgesUsed == V - 1` before returning an MST total weight.',
      'Explains when Bellman-Ford / SPFA / Floyd-Warshall is chosen over Dijkstra.',
    ],
  },
  'pattern-dp-foundations-and-1-d-dp': {
    lessonIds: ['les.dsa.dp-1d-foundations'],
    objectiveIds: ['obj.dsa.dp-foundations'],
    exercise: {
      prompt:
        'Solve House Robber (linear + circular variant) and Coin Change (min coins) using both top-down memoization and O(n) / O(amount) bottom-up tabulation.',
      checks:
        'Test impossible target returning -1, amount 0 returning 0, single element, and sentinel overflow protection (`amount + 1`).',
      hint: 'Never use `INT_MAX` as sentinel if you add `+ 1` to it; use `amount + 1` or guard `dp[rem] != INF`.',
    },
    recallPrompts: [
      {
        prompt: 'What four items must you specify before coding any dynamic programming solution?',
        answer:
          'State definition (`dp[i]` meaning), base cases, recurrence transition, and evaluation order (plus final answer location).',
      },
      {
        prompt: 'Why does circular House Robber reduce to two linear subproblems?',
        answer:
          'House 0 and House n-1 cannot both be robbed, so the optimal answer lies in `rob(0..n-2)` or `rob(1..n-1)`.',
      },
    ],
    understandingChecks: [
      'Separates unreachable sentinel from valid answers safely.',
      'Derives rolling-variable O(1) space optimization from dependency offsets.',
    ],
  },
  'pattern-knapsack': {
    lessonIds: ['les.dsa.dp-2d-knapsack'],
    objectiveIds: ['obj.dsa.dp-foundations'],
    exercise: {
      prompt:
        'Implement both 0/1 Subset Sum and Unbounded Coin Change II (combinations) using 1D space-compressed DP and contrast their inner loop directions.',
      checks:
        'Test target 0 (1 way), `[1, 2, 5]` target 5 (4 combinations, NOT 9 permutations), and duplicate-sum inputs.',
      hint: '0/1 knapsack iterates capacity backwards (`w = W down to weight`) so each item is used at most once; unbounded iterates forwards.',
    },
    recallPrompts: [
      {
        prompt: 'Why does 1D 0/1 knapsack iterate capacity backwards while unbounded knapsack iterates forwards?',
        answer:
          'Iterating backwards reads `dp[w - wt]` from the previous item row; iterating forwards reads updated `dp[w - wt]` from the current item, allowing unlimited reuse.',
      },
      {
        prompt: 'How does loop order (`for coin` outer vs `for amount` outer) change Coin Change II?',
        answer:
          'Coins outer counts unique combinations; amount outer counts ordered permutations.',
      },
    ],
    understandingChecks: [
      'Explains 2D-to-1D dependency direction visually.',
      'Distinguishes combination counting vs permutation counting.',
    ],
  },
  'pattern-state-machine-dp': {
    lessonIds: ['les.dsa.advanced-dp-trees-states'],
    objectiveIds: ['obj.dsa.dp-foundations', 'obj.dsa.advanced-placement'],
    exercise: {
      prompt:
        'Model Best Time to Buy and Sell Stock with Cooldown / Transaction Fee using explicit `hold`, `sold`, and `rest` states.',
      checks:
        'Test empty/1-day prices (profit 0), monotonically decreasing prices (profit 0), and alternating peaks with fee.',
      hint: 'Initialize `hold = -prices[0]` (or `-INF`) on day 0 and avoid invalid transitions out of impossible initial states.',
    },
    recallPrompts: [
      {
        prompt: 'Why does state-machine DP separate `hold` vs `rest` vs `cooldown` instead of a single `dp[day]`?',
        answer:
          'Future valid actions depend on whether you currently own stock or just sold yesterday; encoding that condition in the state restores the Markov property.',
      },
      {
        prompt: 'Why must `hold` be initialized to `-prices[0]` (or `-INF`) rather than `0`?',
        answer:
          'You cannot hold stock without paying `prices[0]` on day 0; initializing `hold = 0` would fabricate free initial equity.',
      },
    ],
    understandingChecks: [
      'Draws the state-transition diagram with valid self-loops and edge weights.',
      'Compresses day dimension to O(1) space using previous-day snapshots.',
    ],
  },
  'pattern-longest-increasing-subsequence': {
    lessonIds: ['les.dsa.dp-lis-lcs-strings'],
    objectiveIds: ['obj.dsa.dp-foundations'],
    exercise: {
      prompt:
        'Implement both O(n^2) LIS DP (with count of LIS) and O(n log n) patience-sorting tails binary search.',
      checks:
        'Test strictly decreasing `[5, 4, 3, 2]` (1), duplicates `[2, 2, 2]` (strictly increasing = 1), and mixed `[10, 9, 2, 5, 3, 7, 101, 18]` (4).',
      hint: 'Use `lower_bound` for strictly increasing LIS and `upper_bound` for non-decreasing subsequences.',
    },
    recallPrompts: [
      {
        prompt: 'What does `tails[len - 1]` represent in O(n log n) LIS?',
        answer:
          'The smallest possible ending value of any strictly increasing subsequence of length `len` seen so far.',
      },
      {
        prompt: 'Why does the `tails` array NOT equal the actual LIS elements at the end?',
        answer:
          'Later smaller elements overwrite earlier tail positions to enable longer future extensions; reconstructing the sequence requires separate parent links.',
      },
    ],
    understandingChecks: [
      'Chooses strict `lower_bound` vs non-strict `upper_bound` deliberately.',
      'Understands why `tails` stays sorted monotonically.',
    ],
  },
  'pattern-string-dp': {
    lessonIds: ['les.dsa.dp-lis-lcs-strings'],
    objectiveIds: ['obj.dsa.dp-foundations'],
    exercise: {
      prompt:
        'Implement Edit Distance (Levenshtein) and Longest Common Subsequence (LCS) using 2D DP and space-optimized 1D rows.',
      checks:
        'Test empty strings (`""` vs `"abc"` -> 3), identical strings (0), and single-character mismatch.',
      hint: 'When `a[i-1] == b[j-1]`, copy `dp[i-1][j-1]`; otherwise take `1 + min(insert, delete, replace)`.',
    },
    recallPrompts: [
      {
        prompt: 'In Edit Distance, what do `dp[i-1][j]`, `dp[i][j-1]`, and `dp[i-1][j-1]` correspond to?',
        answer:
          'Deleting from `word1`, inserting into `word1`, and replacing `word1[i-1]` with `word2[j-1]`.',
      },
      {
        prompt: 'Why must 1D space-compressed LCS/Edit Distance save `prevDiag` (`dp[i-1][j-1]`) before overwriting `dp[j]`?',
        answer:
          'Updating `dp[j]` left-to-right overwrites the previous row’s `j` before `j + 1` reads it as its upper-left diagonal.',
      },
    ],
    understandingChecks: [
      'Sets row 0 and col 0 base cases for empty prefixes accurately.',
      'Uses 1-indexed DP table `[n+1][m+1]` to represent empty prefix cleanly.',
    ],
  },
  'pattern-grid-dp': {
    lessonIds: ['les.dsa.dp-2d-knapsack'],
    objectiveIds: ['obj.dsa.dp-foundations'],
    exercise: {
      prompt:
        'Implement Unique Paths with Obstacles and Minimum Falling Path Sum with O(cols) space.',
      checks:
        'Test obstacle at start `(0,0)` or destination `(m-1, n-1)`, 1x1 grid, and negative path costs.',
      hint: 'In Minimum Path Sum, fill row 0 and col 0 base cases or pad with `+INF` boundaries so out-of-bounds transitions never leak.',
    },
    recallPrompts: [
      {
        prompt: 'When can a grid problem be solved with DP vs requiring BFS/Dijkstra?',
        answer:
          'DP works when movement is acyclic (e.g., only right/down); if you can move in all 4 directions, cycles exist and you need BFS/Dijkstra.',
      },
      {
        prompt: 'Why does an obstacle at cell `(r, c)` zero out `dp[c]` even in 1D rolling grid DP?',
        answer:
          'In 1D DP, `dp[c]` persists from the row above unless explicitly reset to `0` when encountering an obstacle.',
      },
    ],
    understandingChecks: [
      'Checks DAG property of allowed grid moves before choosing DP.',
      'Resets blocked cells explicitly in 1D compressed arrays.',
    ],
  },
  'pattern-interval-and-partition-dp': {
    lessonIds: ['les.dsa.advanced-dp-trees-states'],
    objectiveIds: ['obj.dsa.advanced-placement'],
    exercise: {
      prompt:
        'Implement Burst Balloons (or Matrix Chain Multiplication) using length-increasing interval DP `dp[l][r]`.',
      checks:
        'Test single element, 2 elements, zero-value padding boundaries, and verify outer loop iterates `len` from 1..n.',
      hint: 'Think of `k` as the LAST balloon burst in `(l, r)` so left `(l, k)` and right `(k, r)` subintervals stay independent.',
    },
    recallPrompts: [
      {
        prompt: 'Why must interval DP iterate by interval length `len = 1..n` rather than `i = 0..n`?',
        answer:
          'Computing `dp[l][r]` depends on strictly shorter subintervals `[l..k]` and `[k..r]`, which are guaranteed ready only when shorter lengths finish first.',
      },
      {
        prompt: 'In Burst Balloons, why pick the LAST balloon burst in `(l, r)` instead of the first?',
        answer:
          'Bursting the first changes adjacency between the remaining halves; choosing the last guarantees its neighbors are the fixed boundaries `l` and `r`.',
      },
    ],
    understandingChecks: [
      'Orders loops strictly by increasing interval length (or decreasing `l` / increasing `r`).',
      'Identifies independent subproblem splits clearly.',
    ],
  },
  'pattern-advanced-dp': {
    lessonIds: ['les.dsa.advanced-dp-trees-states'],
    objectiveIds: ['obj.dsa.advanced-placement'],
    exercise: {
      prompt:
        'Implement a bitmask DP or Tree DP (e.g., House Robber III returning `[robRoot, skipRoot]`) with explicit state invariants.',
      checks:
        'Test empty tree, single node, non-linear sibling bonuses, and small bitmask subsets `1 << n`.',
      hint: 'Return a 2-tuple `(withNode, withoutNode)` from each postorder DFS call so parent decisions remain O(1).',
    },
    recallPrompts: [
      {
        prompt: 'For bitmask DP over `n` items, what practical limit on `n` keeps `O(n * 2^n)` or `O(2^n)` feasible?',
        answer:
          'Typically `n <= 20` (for `2^n ~ 1e6`) or `n <= 15` (for `n * 2^n` / `3^n` subset iterations).',
      },
      {
        prompt: 'Why is Tree DP naturally expressed with postorder traversal?',
        answer:
          'A parent node’s optimal value aggregates the finalized DP states of all its child subtrees.',
      },
    ],
    understandingChecks: [
      'Checks `n` constraints before reaching for `1 << n` bitmask DP.',
      'Avoids recomputing subtrees in Tree DP by returning multi-state tuples.',
    ],
  },
  'pattern-math-and-geometry': {
    lessonIds: ['les.dsa.mixed-timed-design'],
    objectiveIds: ['obj.dsa.complexity', 'obj.dsa.advanced-placement'],
    exercise: {
      prompt:
        'Implement modular exponentiation (`powMod`), Sieve of Eratosthenes up to N, and exact collinear-points slope normalization using `gcd(dx, dy)`.',
      checks:
        'Test `n = 0, 1`, negative coordinates, vertical/horizontal slopes, and duplicate points without floating-point division.',
      hint: 'Represent slopes as reduced integer pairs `(dy / g, dx / g)` with canonical sign rather than `double` slopes.',
    },
    recallPrompts: [
      {
        prompt: 'Why should geometry collinearity checks use reduced integer `gcd` pairs instead of `double` division?',
        answer:
          'Floating-point rounding can collapse distinct close slopes or fail equality comparisons on large coordinates, whereas reduced integer ratios are exact.',
      },
      {
        prompt: 'Why does the Sieve of Eratosthenes run in O(n log log n) time and start crossing off at `p * p`?',
        answer:
          'Multiples smaller than `p * p` already have a prime factor `< p` and were marked earlier; harmonic prime reciprocals sum to `O(log log n)`.',
      },
    ],
    understandingChecks: [
      'Avoids floating-point precision loss in slope/distance comparisons.',
      'Prevents 32-bit overflow in `p * p` and modular multiplication.',
    ],
  },
  'pattern-string-matching': {
    lessonIds: ['les.dsa.tries-string-search'],
    objectiveIds: ['obj.dsa.advanced-placement'],
    exercise: {
      prompt:
        'Implement KMP prefix-function (`lps` array) substring search from scratch in O(n + m) time without backtracking the haystack index.',
      checks:
        'Test overlapping patterns like `"ababaca"` in `"abababacaba"`, empty pattern, and pattern longer than text.',
      hint: 'When `pattern[j] != text[i]`, fall back `j = lps[j - 1]` while keeping `i` unchanged until `j == 0` or match.',
    },
    recallPrompts: [
      {
        prompt: 'What does `lps[k]` store in the KMP algorithm?',
        answer:
          'The length of the longest proper prefix of `pattern[0..k]` that is also a suffix of `pattern[0..k]`.',
      },
      {
        prompt: 'Why is KMP worst-case O(n + m) unlike naive matching O(n * m) or unverified single rolling hash?',
        answer:
          'Every character comparison either advances `i` (bounded by `n`) or falls back `j` using `lps` (bounded by prior advances of `j`), with zero hash collisions.',
      },
    ],
    understandingChecks: [
      'Traces `lps` construction on repeating prefixes accurately.',
      'Handles empty pattern and non-matching fallback to `j = 0`.',
    ],
  },
  'pattern-advanced-data-structures': {
    lessonIds: ['les.dsa.graphs-dijkstra-dsu', 'les.dsa.mixed-timed-design'],
    objectiveIds: ['obj.dsa.advanced-placement'],
    exercise: {
      prompt:
        'Implement a Fenwick Tree (Binary Indexed Tree) supporting point update and prefix/range sum queries in O(log n) time.',
      checks:
        'Test 1-indexed conversion (`idx + 1`), negative deltas, single-element updates, and range queries `[l, r]`.',
      hint: 'Use `i += i & -i` for point updates and `i -= i & -i` for prefix sums on 1-based indices.',
    },
    recallPrompts: [
      {
        prompt: 'Why must Fenwick Tree indices be 1-based?',
        answer:
          'At index 0, `0 & -0 == 0`, which would cause `i += i & -i` to loop forever.',
      },
      {
        prompt: 'When is a Segment Tree required instead of a Fenwick Tree?',
        answer:
          'For non-invertible range queries such as range minimum/maximum or lazy range assignments where prefix subtraction `prefix(r) - prefix(l-1)` does not apply.',
      },
    ],
    understandingChecks: [
      'Never passes 0 into Fenwick update/query loops.',
      'Distinguishes invertible vs non-invertible range operations.',
    ],
  },
  'pattern-advanced-algorithms': {
    lessonIds: ['les.dsa.placement-sprint-gate'],
    objectiveIds: ['obj.dsa.advanced-placement'],
    exercise: {
      prompt:
        'Solve an end-to-end mixed multi-pattern problem (combining sorting/sweep-line + heap or binary search + graph check) under a 40-minute interview timer.',
      checks:
        'Document complexity, edge cases, and why alternative patterns were ruled out before coding.',
      hint: 'Identify the bottleneck first (e.g., querying max among active intervals) and select the supporting structure (heap/sweepline).',
    },
    recallPrompts: [
      {
        prompt: 'What is a reliable 3-step strategy when an interview problem hides its pattern?',
        answer:
          'Examine input constraints (`n <= 20` vs `1e5` vs `1e9`), test small examples by hand to spot monotonicity or optimal substructure, and remove the bottleneck of brute force.',
      },
      {
        prompt: 'Why should you keep Stretch Hard problems separate from your core 200-problem readiness target?',
        answer:
          'Breadth and reliable execution on Easy/Medium patterns build consistent interview pass rates; Hard problems serve as targeted placement stretch once core patterns are fluent.',
      },
    ],
    understandingChecks: [
      'Selects algorithm class directly from input constraints `n`.',
      'Delivers clean, edge-tested code and complexity defense without hints.',
    ],
  },
};

function buildModuleFlowSteps(mod: SourceModule): readonly ModuleFlowStep[] {
  const total = mod.estimated_minutes;
  const learnMin = Math.max(10, Math.round(total * 0.2));
  const understandMin = Math.max(10, Math.round(total * 0.15));
  const implementMin = Math.max(15, Math.round(total * 0.25));
  const practiseMin = Math.max(15, Math.round(total * 0.25));
  const recallMin = Math.max(5, Math.round(total * 0.08));
  const reviseMin = Math.max(5, total - learnMin - understandMin - implementMin - practiseMin - recallMin);

  return Object.freeze([
    {
      step: 'learn',
      order: 1,
      title: 'Learn',
      guidance: `Study the primary resource(s) for "${mod.title}" and capture core mental models.`,
      suggestedMinutes: learnMin,
    },
    {
      step: 'understand',
      order: 2,
      title: 'Understand',
      guidance: 'Trace examples by hand and verify every understanding check before writing code.',
      suggestedMinutes: understandMin,
    },
    {
      step: 'implement',
      order: 3,
      title: 'Implement',
      guidance: 'Complete the original coding or architecture prompt independently from a blank editor.',
      suggestedMinutes: implementMin,
    },
    {
      step: 'practise',
      order: 4,
      title: 'Practise',
      guidance: 'Apply the concept on targeted problems or drills with boundary-case tests.',
      suggestedMinutes: practiseMin,
    },
    {
      step: 'recall',
      order: 5,
      title: 'Recall',
      guidance: 'Close all references and answer the active-recall prompts from memory.',
      suggestedMinutes: recallMin,
    },
    {
      step: 'revise',
      order: 6,
      title: 'Revise',
      guidance: 'Log any mistakes and schedule spaced reattempts at days [1, 3, 7, 14, 30].',
      suggestedMinutes: reviseMin,
    },
  ]);
}

function buildGuidedMetadataForModule(mod: SourceModule): {
  exercises: readonly OriginalExercise[];
  recallPrompts: readonly RecallPrompt[];
  understandingChecks: readonly string[];
  linkedObjectiveIds: readonly string[];
  linkedDraftLessonIds: readonly string[];
} {
  const mMapping = M_MODULE_GUIDED_MAP[mod.id];
  const pSeed = PATTERN_GUIDED_SEEDS[mod.id];

  const lessonIds = mMapping?.lessonIds ?? pSeed?.lessonIds ?? [];
  const objectiveIds = mMapping?.objectiveIds ?? pSeed?.objectiveIds ?? [];
  const lessons = lessonIds
    .map(id => draftLessonById.get(id))
    .filter((l): l is CurriculumLesson => Boolean(l));

  const exercises: OriginalExercise[] = [];
  const recallPrompts: RecallPrompt[] = [];
  const understandingChecks: string[] = [];

  if (pSeed) {
    exercises.push(pSeed.exercise);
    recallPrompts.push(...pSeed.recallPrompts);
    understandingChecks.push(...pSeed.understandingChecks);
  }

  for (const lesson of lessons) {
    exercises.push(lesson.originalExercise);
    recallPrompts.push(...lesson.recallPrompts);
    understandingChecks.push(...lesson.evidenceCriteria);
  }

  if (mMapping?.extraExercises) exercises.push(...mMapping.extraExercises);
  if (mMapping?.extraRecalls) recallPrompts.push(...mMapping.extraRecalls);
  if (mMapping?.extraChecks) understandingChecks.push(...mMapping.extraChecks);

  for (const objId of objectiveIds) {
    const obj = objectiveById.get(objId);
    if (obj) {
      understandingChecks.push(...obj.masteryRubric.criteria);
    }
  }

  // Always include module's own completion_evidence as a check criterion
  understandingChecks.push(mod.completion_evidence);

  // Deduplicate understandingChecks while preserving order
  const uniqueChecks = Array.from(new Set(understandingChecks));

  return {
    exercises: Object.freeze(exercises),
    recallPrompts: Object.freeze(recallPrompts),
    understandingChecks: Object.freeze(uniqueChecks),
    linkedObjectiveIds: Object.freeze([...objectiveIds]),
    linkedDraftLessonIds: Object.freeze([...lessonIds]),
  };
}

function buildEnrichedModule(mod: SourceModule): EnrichedModule {
  const guided = buildGuidedMetadataForModule(mod);
  const rawPrimary = mod.primary_resource_ids
    .map(id => enrichedResourceMap.get(id))
    .filter((r): r is EnrichedResource => Boolean(r));
  const rawAlt = mod.alternative_resource_ids
    .map(id => enrichedResourceMap.get(id))
    .filter((r): r is EnrichedResource => Boolean(r));

  const hadOnlyMixedRaw =
    rawPrimary.length > 0 &&
    rawPrimary.every(r => r.isMixedOrUnconfirmed) &&
    rawAlt.every(r => r.isMixedOrUnconfirmed);

  const fallbackSet = new Set<string>(MODULE_VERIFIED_FALLBACK_IDS[mod.id] ?? []);
  for (const r of [...rawPrimary, ...rawAlt]) {
    for (const fid of r.fallbackResourceIds) {
      fallbackSet.add(fid);
    }
  }

  // For pattern-* modules using course_index_fallback or Algomaster, attach free Striver/USACO if helpful
  const pattern = patternById.get(mod.id);
  if (pattern && pattern.additional_resource_ids.length > 0) {
    for (const addId of pattern.additional_resource_ids) {
      const addRes = enrichedResourceMap.get(addId);
      if (addRes && !addRes.isMixedOrUnconfirmed && !mod.alternative_resource_ids.includes(addId)) {
        fallbackSet.add(addId);
      }
    }
  }

  const sqlIds =
    mod.sql_problem_ids ??
    CATALOG_SOURCE.sql_problems.filter(p => p.module_id === mod.id).map(p => p.id);

  return Object.freeze({
    id: mod.id,
    title: mod.title,
    track: mod.track,
    weekRange: Object.freeze([...mod.week_range] as [number, number]),
    priority: mod.priority,
    path: mod.path,
    estimatedMinutes: mod.estimated_minutes,
    prerequisiteModuleIds: Object.freeze([...mod.prerequisite_module_ids]),
    primaryResourceIds: Object.freeze([...mod.primary_resource_ids]),
    alternativeResourceIds: Object.freeze([...mod.alternative_resource_ids]),
    fallbackResourceIds: Object.freeze(Array.from(fallbackSet)),
    learningGoals: Object.freeze([...mod.learning_goals]),
    completionEvidence: mod.completion_evidence,
    sessionSteps: Object.freeze([...mod.session_steps]),
    flowSteps: buildModuleFlowSteps(mod),
    exercises: guided.exercises,
    recallPrompts: guided.recallPrompts,
    understandingChecks: guided.understandingChecks,
    linkedObjectiveIds: guided.linkedObjectiveIds,
    linkedDraftLessonIds: guided.linkedDraftLessonIds,
    problemIds: Object.freeze([...(mod.problem_ids ?? [])]),
    sqlProblemIds: Object.freeze([...sqlIds]),
    recommendedProblemCount: mod.recommended_problem_count ?? null,
    hadOnlyMixedOrUnconfirmedRawResources: hadOnlyMixedRaw,
  });
}

export const ENRICHED_MODULES: readonly EnrichedModule[] = Object.freeze(
  CATALOG_SOURCE.curriculum_modules.map(buildEnrichedModule)
);
const enrichedModuleByIdMap = new Map<string, EnrichedModule>(
  ENRICHED_MODULES.map(m => [m.id, m])
);

// ------------------------------------------------------------------------------
// 4. UNIFIED ENRICHED PROBLEMS (300 DSA + 50 SQL = 350 UNIQUE PROVIDER KEYS)
// ------------------------------------------------------------------------------

function extractSlugFromProviderKey(providerKey: string): string {
  const idx = providerKey.indexOf(':');
  return idx >= 0 ? providerKey.slice(idx + 1) : providerKey;
}

function buildEnrichedDsaProblem(p: SourceDsaProblem): EnrichedProblem {
  const learnRes = enrichedResourceMap.get(p.learning_resource_id);
  const fallbacks = learnRes?.fallbackResourceIds.length
    ? learnRes.fallbackResourceIds
    : ['res-striver-a2z-hub'];
  return Object.freeze({
    id: p.id,
    providerKey: p.provider_key,
    slug: extractSlugFromProviderKey(p.provider_key),
    displayTitle: p.display_title,
    domain: 'dsa',
    difficulty: p.difficulty,
    priority: p.priority,
    isStretch: p.priority === 'stretch',
    estimatedMinutes: p.estimated_minutes,
    estimatedRevisionMinutes: p.estimated_revision_minutes,
    suggestedWeekRange: Object.freeze([...p.suggested_week_range] as [number, number]),
    suggestedMonth: p.suggested_month,
    patternId: p.pattern_id,
    moduleId: p.pattern_id,
    section: null,
    sheet: p.sheet,
    sheetOrder: p.sheet_order,
    urls: Object.freeze({
      leetcode: p.urls.leetcode,
      algomasterPractice: p.urls.algomaster_practice ?? null,
      algomasterExplanation: p.urls.algomaster_explanation,
    }),
    learningResourceId: p.learning_resource_id,
    fallbackResourceIds: Object.freeze([...fallbacks]),
    accessStatus: p.access.leetcode,
    accessNote:
      'Interactive LeetCode problem (free account may be required to submit); free AlgoMaster explanation text and Striver/USACO alternatives available.',
  });
}

function buildEnrichedSqlProblem(p: SourceSqlProblem): EnrichedProblem {
  return Object.freeze({
    id: p.id,
    providerKey: p.provider_key,
    slug: extractSlugFromProviderKey(p.provider_key),
    displayTitle: p.display_title,
    domain: 'sql',
    difficulty: p.difficulty,
    priority: p.priority,
    isStretch: p.priority === 'stretch',
    estimatedMinutes: p.estimated_minutes,
    estimatedRevisionMinutes: null,
    suggestedWeekRange: Object.freeze([...p.suggested_week_range] as [number, number]),
    suggestedMonth: null,
    patternId: null,
    moduleId: p.module_id,
    section: p.section,
    sheet: p.studyplan,
    sheetOrder: p.sheet_order,
    urls: Object.freeze({
      leetcode: p.url,
      algomasterPractice: null,
      algomasterExplanation: null,
    }),
    learningResourceId: null,
    fallbackResourceIds: Object.freeze([
      'res-sqlbolt',
      'fallback-pgexercises',
      'res-pg-tutorial-index',
    ]),
    accessStatus: p.access,
    accessNote:
      'Interactive SQL problem on LeetCode Top SQL 50 (free account required for submission; check per-problem access). Free browser fallbacks: SQLBolt (sqlbolt.com), PGExercises (pgexercises.com), and PostgreSQL official tutorial (postgresql.org).',
  });
}

const enrichedDsaProblems: readonly EnrichedProblem[] = Object.freeze(
  CATALOG_SOURCE.dsa_problems.map(buildEnrichedDsaProblem)
);
const enrichedSqlProblems: readonly EnrichedProblem[] = Object.freeze(
  CATALOG_SOURCE.sql_problems.map(buildEnrichedSqlProblem)
);

// Deduplicate strictly by providerKey (300 DSA + 50 SQL = 350 unique LeetCode slugs)
const enrichedProblemByProviderKeyMap = new Map<string, EnrichedProblem>();
const enrichedProblemByIdMap = new Map<string, EnrichedProblem>();

for (const prob of [...enrichedDsaProblems, ...enrichedSqlProblems]) {
  if (!enrichedProblemByProviderKeyMap.has(prob.providerKey)) {
    enrichedProblemByProviderKeyMap.set(prob.providerKey, prob);
  }
  enrichedProblemByIdMap.set(prob.id, prob);
}

export const ENRICHED_PROBLEMS: readonly EnrichedProblem[] = Object.freeze(
  Array.from(enrichedProblemByProviderKeyMap.values())
);

// ------------------------------------------------------------------------------
// 5. ENRICHED DSA PATTERNS (37)
// ------------------------------------------------------------------------------

function buildEnrichedPattern(p: SourceDsaPattern): EnrichedDsaPattern {
  const stretchIds = p.problem_ids.filter(pid => dsaProblemById.get(pid)?.priority === 'stretch');
  return Object.freeze({
    id: p.id,
    moduleId: p.id,
    title: p.title,
    order: p.order,
    startWeek: p.start_week,
    endWeek: p.end_week,
    learnResourceId: p.learn_resource_id,
    learnLinkType: p.learn_link_type,
    source: p.source,
    readyWhen: p.ready_when,
    problemIds: Object.freeze([...p.problem_ids]),
    recommendedProblemIds: Object.freeze([...p.recommended_problem_ids]),
    stretchProblemIds: Object.freeze(stretchIds),
    prerequisiteModuleIds: Object.freeze([...p.prerequisite_module_ids]),
    additionalResourceIds: Object.freeze([...p.additional_resource_ids]),
  });
}

export const ENRICHED_PATTERNS: readonly EnrichedDsaPattern[] = Object.freeze(
  CATALOG_SOURCE.dsa_patterns.map(buildEnrichedPattern)
);
const enrichedPatternByIdMap = new Map<string, EnrichedDsaPattern>(
  ENRICHED_PATTERNS.map(p => [p.id, p])
);

// ------------------------------------------------------------------------------
// 6. PROJECTS (3) WITH LEGACY BRIDGE
// ------------------------------------------------------------------------------

function buildEnrichedProject(p: SourceProject): EnrichedProject {
  const bridge = resolveProjectBridgeId(p.id)!;
  const legacyMapping = LEGACY_PROJECT_MAP[bridge.legacyId];
  const allLinked = Array.from(
    new Set([...p.modules_fastapi, ...p.modules_spring, ...p.shared_modules])
  );
  return Object.freeze({
    id: bridge.sourceId,
    legacyProjectId: bridge.legacyId,
    title: p.title,
    weekRange: Object.freeze([...p.week_range]),
    description: p.description,
    modulesFastapi: Object.freeze([...p.modules_fastapi]),
    modulesSpring: Object.freeze([...p.modules_spring]),
    sharedModules: Object.freeze([...p.shared_modules]),
    allLinkedModuleIds: Object.freeze(allLinked),
    milestones: Object.freeze(p.milestones.map(m => Object.freeze({ ...m }))),
    acceptance: Object.freeze([...p.acceptance]),
    legacyMapping,
  });
}

export const ENRICHED_PROJECTS: readonly EnrichedProject[] = Object.freeze(
  CATALOG_SOURCE.projects.map(buildEnrichedProject)
);

// ------------------------------------------------------------------------------
// 7. TYPED SELECTORS & PATH FILTERING
// ------------------------------------------------------------------------------

function moduleMatchesTrackSelection(
  mod: EnrichedModule,
  canonicalPath: PathId,
  language?: LanguageTrack,
  backend?: BackendTrack
): boolean {
  if (mod.path === 'post_internship' && canonicalPath !== 'placement') {
    return false;
  }
  if (mod.path === 'java_only' && language === 'cpp') {
    return false;
  }
  if (mod.path === 'python_fastapi' && backend === 'spring') {
    return false;
  }
  if (mod.path === 'java_spring' && backend === 'fastapi') {
    return false;
  }
  if (canonicalPath === 'foundations') {
    const foundationModuleIds = new Set([
      'm-setup',
      'm-basics',
      'm-arrays',
      'm-oop',
      'm-collections',
      'm-recursion',
      'm-git',
      'm-jvm',
    ]);
    if (foundationModuleIds.has(mod.id)) return true;
    // Include early foundational DSA patterns (Weeks 1-8)
    return mod.id.startsWith('pattern-') && mod.weekRange[0] <= 8;
  }
  return true;
}

export function getModulesForPath(
  path: RawPathAlias | string,
  language?: LanguageTrack | string,
  backend?: BackendAlias | string
): readonly EnrichedModule[] {
  const canonicalPath = normalizePathId(path);
  const canonicalLang = language ? normalizeLanguageId(language) : undefined;
  const canonicalBackend = backend ? normalizeBackendId(backend) : undefined;

  return ENRICHED_MODULES.filter(mod =>
    moduleMatchesTrackSelection(mod, canonicalPath, canonicalLang, canonicalBackend)
  );
}

export function getAllModulesEnriched(): readonly EnrichedModule[] {
  return ENRICHED_MODULES;
}

export function getEnrichedModuleById(moduleId: string): EnrichedModule | undefined {
  return enrichedModuleByIdMap.get(moduleId);
}

export function getAllPatternsEnriched(): readonly EnrichedDsaPattern[] {
  return ENRICHED_PATTERNS;
}

export function getPatternDetail(patternId: string): EnrichedPatternDetail | undefined {
  const pattern = enrichedPatternByIdMap.get(patternId);
  const mod = enrichedModuleByIdMap.get(patternId);
  if (!pattern || !mod) return undefined;

  const learnResource = enrichedResourceMap.get(pattern.learnResourceId);
  const additionalResources = pattern.additionalResourceIds
    .map(id => enrichedResourceMap.get(id))
    .filter((r): r is EnrichedResource => Boolean(r));

  const problems = pattern.problemIds
    .map(id => enrichedProblemByIdMap.get(id))
    .filter((p): p is EnrichedProblem => Boolean(p));

  const recommendedProblems = problems.filter(p => !p.isStretch);
  const stretchProblems = problems.filter(p => p.isStretch);

  return {
    pattern,
    module: mod,
    learnResource,
    additionalResources,
    problems,
    recommendedProblems,
    stretchProblems,
  };
}

export function getAllResourcesEnriched(): readonly EnrichedResource[] {
  return ENRICHED_RESOURCES;
}

export function getEnrichedResourceById(resourceId: string): EnrichedResource | undefined {
  return enrichedResourceMap.get(resourceId);
}

export function getResourcesForModule(moduleId: string): ModuleResourcesResult | undefined {
  const mod = enrichedModuleByIdMap.get(moduleId);
  if (!mod) return undefined;

  const primary = mod.primaryResourceIds
    .map(id => enrichedResourceMap.get(id))
    .filter((r): r is EnrichedResource => Boolean(r));
  const alternative = mod.alternativeResourceIds
    .map(id => enrichedResourceMap.get(id))
    .filter((r): r is EnrichedResource => Boolean(r));
  const freeFallbacks = mod.fallbackResourceIds
    .map(id => enrichedResourceMap.get(id))
    .filter((r): r is EnrichedResource => Boolean(r));

  const seen = new Set<string>();
  const all: EnrichedResource[] = [];
  for (const res of [...primary, ...alternative, ...freeFallbacks]) {
    if (!seen.has(res.id)) {
      seen.add(res.id);
      all.push(res);
    }
  }

  return {
    moduleId: mod.id,
    primary,
    alternative,
    freeFallbacks,
    all,
  };
}

export function getAllProblemsEnriched(): readonly EnrichedProblem[] {
  return ENRICHED_PROBLEMS;
}

export function getDsaProblemsEnriched(): readonly EnrichedProblem[] {
  return enrichedDsaProblems;
}

export function getSqlProblemsEnriched(): readonly EnrichedProblem[] {
  return enrichedSqlProblems;
}

export function getProblemByProviderKey(providerKeyOrSlug: string): EnrichedProblem | undefined {
  const normalized = providerKeyOrSlug.trim().toLowerCase();
  const key = normalized.includes(':') ? normalized : `leetcode:${normalized}`;
  return enrichedProblemByProviderKeyMap.get(key);
}

export function getProblemsForPattern(patternId: string): readonly EnrichedProblem[] {
  return enrichedDsaProblems.filter(p => p.patternId === patternId);
}

export function getProblemsForModule(moduleId: string): readonly EnrichedProblem[] {
  if (moduleId.startsWith('pattern-')) {
    return getProblemsForPattern(moduleId);
  }
  return enrichedSqlProblems.filter(p => p.moduleId === moduleId);
}

export function getEnrichedWeeklyPlan(options?: {
  path?: RawPathAlias | string;
  language?: LanguageTrack | string;
  backend?: BackendAlias | string;
}): readonly EnrichedWeeklyPlanEntry[] {
  const canonicalPath = options?.path ? normalizePathId(options.path) : 'internship-30w';
  const canonicalLang = options?.language ? normalizeLanguageId(options.language) : undefined;
  const canonicalBackend = options?.backend ? normalizeBackendId(options.backend) : undefined;

  return CATALOG_SOURCE.weekly_plan.map((w: SourceWeeklyPlan) => {
    const activeModules = w.active_module_ids
      .map(id => enrichedModuleByIdMap.get(id))
      .filter((m): m is EnrichedModule => Boolean(m))
      .filter(m => moduleMatchesTrackSelection(m, canonicalPath, canonicalLang, canonicalBackend));

    const stretchModules = w.stretch_module_ids
      .map(id => enrichedModuleByIdMap.get(id))
      .filter((m): m is EnrichedModule => Boolean(m))
      .filter(m => moduleMatchesTrackSelection(m, canonicalPath, canonicalLang, canonicalBackend));

    return {
      week: w.week,
      month: w.month,
      focus: w.focus,
      activeModuleIds: activeModules.map(m => m.id),
      stretchModuleIds: stretchModules.map(m => m.id),
      scheduledPatterns: [...w.scheduled_patterns],
      activeModules,
      stretchModules,
      reviewRequired: w.review_required,
      flexibleBufferDays: w.flexible_buffer_days,
      warning: w.warning,
    };
  });
}

export function getEnrichedMonthlyPlan(options?: {
  path?: RawPathAlias | string;
  language?: LanguageTrack | string;
  backend?: BackendAlias | string;
}): readonly EnrichedMonthlyPlanEntry[] {
  const canonicalPath = options?.path ? normalizePathId(options.path) : 'internship-30w';
  const canonicalLang = options?.language ? normalizeLanguageId(options.language) : undefined;
  const canonicalBackend = options?.backend ? normalizeBackendId(options.backend) : undefined;

  return CATALOG_SOURCE.monthly_plan.map((m: SourceMonthlyPlan) => {
    const scheduledModules = m.scheduled_module_ids
      .map(id => enrichedModuleByIdMap.get(id))
      .filter((mod): mod is EnrichedModule => Boolean(mod))
      .filter(mod => moduleMatchesTrackSelection(mod, canonicalPath, canonicalLang, canonicalBackend));

    return {
      month: m.month,
      title: m.title,
      exampleCalendarMonth: m.example_calendar_month,
      weekRange: [...m.week_range] as [number, number],
      readinessGoal: m.readiness_goal,
      approxCumulativeDsaTarget: [...m.approx_cumulative_dsa_target] as [number, number],
      scheduledModuleIds: scheduledModules.map(mod => mod.id),
      scheduledModules,
      stretchTarget: m.stretch_target,
    };
  });
}

export function getEnrichedProjects(): readonly EnrichedProject[] {
  return ENRICHED_PROJECTS;
}

export function getEnrichedProjectById(projectId: string): EnrichedProject | undefined {
  const resolved = resolveProjectBridgeId(projectId);
  if (!resolved) return undefined;
  return ENRICHED_PROJECTS.find(p => p.id === resolved.sourceId);
}

// ------------------------------------------------------------------------------
// 8. SEARCH INDEX & PURE SEARCH
// ------------------------------------------------------------------------------

export const ENRICHED_SEARCH_INDEX: readonly EnrichedSearchDocument[] = Object.freeze([
  ...ENRICHED_MODULES.map(
    (m): EnrichedSearchDocument => ({
      kind: 'module',
      id: m.id,
      title: m.title,
      subtitle: `${m.track} · Weeks ${m.weekRange[0]}–${m.weekRange[1]}`,
      track: m.track,
      keywords: [m.id, m.track, m.path, ...m.learningGoals, ...m.linkedObjectiveIds],
    })
  ),
  ...ENRICHED_PATTERNS.map(
    (p): EnrichedSearchDocument => ({
      kind: 'pattern',
      id: p.id,
      title: p.title,
      subtitle: `Pattern #${p.order} · ${p.problemIds.length} problems`,
      track: 'dsa',
      keywords: [p.id, p.readyWhen, ...p.recommendedProblemIds],
      url: p.source,
    })
  ),
  ...ENRICHED_RESOURCES.map(
    (r): EnrichedSearchDocument => ({
      kind: 'resource',
      id: r.id,
      title: r.title,
      subtitle: `${r.provider} · ${r.accessLevel}${r.isFreeFallback ? ' · Free Fallback' : ''}`,
      track: r.track,
      keywords: [r.id, r.provider, r.track, r.kind, r.access],
      url: r.url,
    })
  ),
  ...ENRICHED_PROBLEMS.map(
    (p): EnrichedSearchDocument => ({
      kind: 'problem',
      id: p.providerKey,
      secondaryId: p.id,
      title: p.displayTitle,
      subtitle: `${p.domain.toUpperCase()} · ${p.difficulty} · ${p.priority}`,
      track: p.domain === 'sql' ? 'sql-dbms' : 'dsa',
      keywords: [p.id, p.providerKey, p.slug, p.sheet, p.patternId ?? '', p.section ?? ''],
      url: p.urls.leetcode,
    })
  ),
  ...ENRICHED_PROJECTS.map(
    (pr): EnrichedSearchDocument => ({
      kind: 'project',
      id: pr.id,
      secondaryId: pr.legacyProjectId,
      title: pr.title,
      subtitle: pr.description,
      track: 'projects',
      keywords: [pr.id, pr.legacyProjectId, ...pr.allLinkedModuleIds],
    })
  ),
]);

export interface EnrichedSearchOptions {
  kinds?: readonly EnrichedSearchDocument['kind'][];
  limit?: number;
}

export function searchEnrichedCatalog(
  query: string,
  options: EnrichedSearchOptions = {}
): readonly EnrichedSearchDocument[] {
  const term = query.trim().toLowerCase();
  const limit = options.limit ?? 25;
  const allowed = options.kinds ? new Set(options.kinds) : null;

  const matches: EnrichedSearchDocument[] = [];
  for (const doc of ENRICHED_SEARCH_INDEX) {
    if (allowed && !allowed.has(doc.kind)) continue;
    if (!term) {
      matches.push(doc);
    } else {
      const hay = `${doc.id} ${doc.secondaryId ?? ''} ${doc.title} ${doc.subtitle} ${doc.keywords.join(' ')}`.toLowerCase();
      if (hay.includes(term)) matches.push(doc);
    }
    if (matches.length >= limit) break;
  }
  return matches;
}

// Re-export raw map accessors cleanly for convenience without colliding with catalog-source
export const ENRICHED_CATALOG_META = Object.freeze({
  schemaVersion: CATALOG_SOURCE.schema_version,
  catalogName: CATALOG_SOURCE.catalog_name,
  generatedOn: CATALOG_SOURCE.generated_on,
  counts: CATALOG_SOURCE.counts,
  spacedRepetitionDays: CATALOG_SOURCE.configuration.revision_intervals_days,
  dailySessionTemplateMinutes: CATALOG_SOURCE.configuration.daily_session_template_minutes,
  integrationAcceptanceChecks: CATALOG_SOURCE.integration_acceptance_checks,
  rawLookupMaps: {
    resourceById,
    moduleById,
    patternById,
    dsaProblemById,
    sqlProblemById,
    problemByProviderKey,
  },
});

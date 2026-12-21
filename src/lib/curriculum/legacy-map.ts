import type {
  BackendTrack,
  DomainId,
  LanguageTrack,
  LegacySubjectId,
  PathId,
  VariantSelection,
} from './schema';

// ==============================================================================
// IMMUTABLE LEGACY ID & SHARED-OBJECTIVE MAPPINGS (v1 -> G1 CATALOG)
// Preserves P0-P8, P0-D01..P0-D30, P2-D01..P2-D20, P0.01..P2.07, R01..R41,
// CPP/DSA/DB/CS/BE/AI, PROJ-A/B/C, and GATE-P0..GATE-P8 without rewriting IDs.
// ==============================================================================

const ALL_PATHS: readonly PathId[] = Object.freeze(['foundations', 'internship-30w', 'placement']);
const INTERNSHIP_AND_PLACEMENT: readonly PathId[] = Object.freeze(['internship-30w', 'placement']);
const PLACEMENT_ONLY: readonly PathId[] = Object.freeze(['placement']);

export interface LegacyPhaseMapping {
  legacyPhaseId: string;
  legacyGateId: string;
  title: string;
  targetPaths: readonly PathId[];
  canonicalModuleIds: readonly string[];
  objectiveIds: readonly string[];
  note: string;
}

export interface LegacySubjectMapping {
  legacySubjectId: LegacySubjectId;
  legacySlug: string;
  domain: DomainId;
  applicableLanguages: readonly LanguageTrack[] | 'all';
  applicableBackends: readonly BackendTrack[] | 'all';
  objectiveIds: readonly string[];
  note: string;
}

export interface LegacyModuleMapping {
  legacyModuleId: string;
  legacyPhaseId: string;
  legacySubjectId: LegacySubjectId;
  canonicalModuleId: string;
  domain: DomainId;
  objectiveIds: readonly string[];
  isGuided: boolean;
}

export interface LegacyLessonMapping {
  legacyLessonId: string;
  legacyPhaseId: string;
  legacySequenceIndex: number;
  legacyModuleId: string;
  canonicalLessonId: string;
  canonicalModuleId: string;
  objectiveIds: readonly string[];
  variant: LanguageTrack;
  sharedCreditPaths: readonly PathId[];
  equivalenceKind: 'equivalent' | 'partial';
  rationale: string;
}

export interface LegacyProjectMapping {
  legacyProjectId: string;
  legacyPhaseId: string;
  milestoneCodes: readonly string[];
  targetPaths: readonly PathId[];
  sharedObjectiveIds: readonly string[];
  backendScope: readonly BackendTrack[];
  note: string;
}

export interface LegacyResourceMapping {
  legacyResourceId: string;
  canonicalResourceId: string;
  role: 'primary' | 'alternative' | 'reference' | 'track_specific' | 'career_info';
  applicableLanguages?: readonly LanguageTrack[];
  applicableBackends?: readonly BackendTrack[];
  note: string;
}

export interface SharedObjectiveCredit {
  objectiveId: string;
  sourceLegacyLessonIds: string[];
  creditedPaths: PathId[];
  creditScope: 'lesson_evidence';
  masteryAchieved: false;
  variantCompleted: LanguageTrack;
  alternateLanguageExerciseNeeded: boolean;
}

export const LEGACY_PHASE_MAP: Readonly<Record<string, LegacyPhaseMapping>> = Object.freeze({
  P0: Object.freeze({
    legacyPhaseId: 'P0',
    legacyGateId: 'GATE-P0',
    title: 'Orientation & Absolute Programming Fundamentals',
    targetPaths: ALL_PATHS,
    canonicalModuleIds: ['mod.lang.foundations', 'mod.swe.debugging'],
    objectiveIds: [
      'obj.lang.program-execution',
      'obj.lang.variables-types-io',
      'obj.lang.control-flow',
      'obj.lang.loops-invariants',
      'obj.lang.functions-scope',
      'obj.lang.arrays-strings-matrices',
      'obj.swe.debugging-sanitizers',
      'obj.lang.readiness-check',
    ],
    note: 'Historical P0 maps to Foundations C++ core and Internship weeks 1–4. GATE-P0 maps to obj.lang.readiness-check.',
  }),
  P1: Object.freeze({
    legacyPhaseId: 'P1',
    legacyGateId: 'GATE-P1',
    title: 'C++ Depth, Problem-Solving & Developer Tools',
    targetPaths: ALL_PATHS,
    canonicalModuleIds: ['mod.lang.memory-collections', 'mod.lang.oop', 'mod.swe.git'],
    objectiveIds: [
      'obj.lang.memory-references',
      'obj.lang.collections',
      'obj.dsa.complexity',
      'obj.lang.oop-essentials',
      'obj.swe.git-github',
    ],
    note: 'Legacy P0->P2 guided sequence bypassed P1 outlines; Git/OOP/collections are integrated into Internship weeks 1–6.',
  }),
  P2: Object.freeze({
    legacyPhaseId: 'P2',
    legacyGateId: 'GATE-P2',
    title: 'DSA Foundation, SQL & Python Entry',
    targetPaths: ALL_PATHS,
    canonicalModuleIds: ['mod.dsa.intro', 'mod.db.sql-core', 'mod.be.python-entry', 'mod.be.http-api'],
    objectiveIds: [
      'obj.dsa.complexity',
      'obj.dsa.arrays-prefix-hashing',
      'obj.dsa.two-pointers-window',
      'obj.dsa.binary-search',
      'obj.dsa.linear-structures',
      'obj.dsa.recursion-backtracking',
      'obj.dsa.trees-heaps',
      'obj.dsa.graphs-traversal',
      'obj.dsa.dp-foundations',
      'obj.db.sql-core',
      'obj.be.python-literacy',
      'obj.cs.networking-http',
      'obj.be.api-crud',
    ],
    note: 'Only P2.07 (P2-D01..P2-D20) has guided lessons; P2.04–P2.06 remain outlines until A4–A6. Python literacy is FastAPI-only.',
  }),
  P3: Object.freeze({
    legacyPhaseId: 'P3',
    legacyGateId: 'GATE-P3',
    title: 'Internship-Ready Engineering',
    targetPaths: INTERNSHIP_AND_PLACEMENT,
    canonicalModuleIds: ['mod.dsa.trees-heaps', 'mod.be.crud-auth', 'mod.swe.testing-ci', 'mod.cs.os-core'],
    objectiveIds: [
      'obj.dsa.trees-heaps',
      'obj.be.api-crud',
      'obj.be.auth-security',
      'obj.swe.testing-ci-docker',
      'obj.db.transactions-indexes',
      'obj.cs.os-processes-memory',
    ],
    note: 'Legacy GATE-P3 references missing module IDs P3.01, P3.03, P3.05; new catalog maps to canonical modules.',
  }),
  P4: Object.freeze({
    legacyPhaseId: 'P4',
    legacyGateId: 'GATE-P4',
    title: 'Interview Strength & Deep Project Evidence',
    targetPaths: INTERNSHIP_AND_PLACEMENT,
    canonicalModuleIds: ['mod.dsa.graphs-dp', 'mod.cs.concurrency', 'mod.be.deploy-ops'],
    objectiveIds: [
      'obj.dsa.graphs-traversal',
      'obj.dsa.dp-foundations',
      'obj.db.transactions-indexes',
      'obj.cs.os-concurrency',
      'obj.be.deployment-observability',
    ],
    note: 'Legacy GATE-P4 references missing module IDs P4.01, P4.02, P4.03.',
  }),
  P5: Object.freeze({
    legacyPhaseId: 'P5',
    legacyGateId: 'GATE-P5',
    title: 'Internship Interview Execution',
    targetPaths: INTERNSHIP_AND_PLACEMENT,
    canonicalModuleIds: ['mod.career.oa-resume-mocks'],
    objectiveIds: [
      'obj.career.aptitude-oa',
      'obj.career.resume-portfolio',
      'obj.career.mock-interviews',
    ],
    note: 'Legacy GATE-P5 references missing module IDs P5.01, P5.02, P5.03.',
  }),
  P6: Object.freeze({
    legacyPhaseId: 'P6',
    legacyGateId: 'GATE-P6',
    title: 'New-Grad Placement Readiness',
    targetPaths: PLACEMENT_ONLY,
    canonicalModuleIds: ['mod.dsa.advanced', 'mod.design.lld-sd', 'mod.career.placement-sprints'],
    objectiveIds: [
      'obj.dsa.advanced-placement',
      'obj.design.lld-intro',
      'obj.design.system-design-basics',
      'obj.career.mock-interviews',
    ],
    note: 'Legacy GATE-P6 references missing module IDs P6.02, P6.03, P6.06.',
  }),
  P7: Object.freeze({
    legacyPhaseId: 'P7',
    legacyGateId: 'GATE-P7',
    title: 'Advanced Engineering & AI Systems (Elective)',
    targetPaths: PLACEMENT_ONLY,
    canonicalModuleIds: ['mod.ai.retrieval-eval'],
    objectiveIds: ['obj.ai.grounded-retrieval'],
    note: 'Optional elective; AI mentor features remain deferred per D07.',
  }),
  P8: Object.freeze({
    legacyPhaseId: 'P8',
    legacyGateId: 'GATE-P8',
    title: 'Graduation & Transition to Industry',
    targetPaths: PLACEMENT_ONLY,
    canonicalModuleIds: ['mod.career.placement-sprints'],
    objectiveIds: ['obj.career.mock-interviews', 'obj.career.resume-portfolio'],
    note: 'Legacy GATE-P8 references missing module IDs P8.01, P8.02.',
  }),
});

export const LEGACY_SUBJECT_MAP: Readonly<Record<LegacySubjectId, LegacySubjectMapping>> = Object.freeze({
  CPP: Object.freeze({
    legacySubjectId: 'CPP',
    legacySlug: 'cpp',
    domain: 'lang',
    applicableLanguages: ['cpp'] as const,
    applicableBackends: 'all',
    objectiveIds: [
      'obj.lang.program-execution',
      'obj.lang.variables-types-io',
      'obj.lang.control-flow',
      'obj.lang.loops-invariants',
      'obj.lang.functions-scope',
      'obj.lang.arrays-strings-matrices',
      'obj.lang.readiness-check',
      'obj.lang.memory-references',
      'obj.lang.collections',
      'obj.lang.oop-essentials',
      'obj.swe.debugging-sanitizers',
      'obj.swe.git-github',
    ],
    note: 'Legacy CPP course maps to shared programming objectives (cpp variant). Java learners share the same objective IDs.',
  }),
  DSA: Object.freeze({
    legacySubjectId: 'DSA',
    legacySlug: 'dsa',
    domain: 'dsa',
    applicableLanguages: 'all',
    applicableBackends: 'all',
    objectiveIds: [
      'obj.dsa.complexity',
      'obj.dsa.arrays-prefix-hashing',
      'obj.dsa.two-pointers-window',
      'obj.dsa.binary-search',
      'obj.dsa.linear-structures',
      'obj.dsa.recursion-backtracking',
      'obj.dsa.trees-heaps',
      'obj.dsa.graphs-traversal',
      'obj.dsa.greedy-intervals',
      'obj.dsa.dp-foundations',
      'obj.dsa.advanced-placement',
    ],
    note: 'Shared DSA objectives across C++ and Java.',
  }),
  DB: Object.freeze({
    legacySubjectId: 'DB',
    legacySlug: 'dbms',
    domain: 'db',
    applicableLanguages: 'all',
    applicableBackends: 'all',
    objectiveIds: ['obj.db.sql-core', 'obj.db.transactions-indexes'],
    note: 'PostgreSQL/SQL drills shared across FastAPI and Spring tracks.',
  }),
  CS: Object.freeze({
    legacySubjectId: 'CS',
    legacySlug: 'cs-core',
    domain: 'cs',
    applicableLanguages: 'all',
    applicableBackends: 'all',
    objectiveIds: ['obj.cs.os-processes-memory', 'obj.cs.os-concurrency', 'obj.cs.networking-http'],
    note: 'Core OS and networking shared across all engineering tracks.',
  }),
  BE: Object.freeze({
    legacySubjectId: 'BE',
    legacySlug: 'backend',
    domain: 'be',
    applicableLanguages: 'all',
    applicableBackends: ['fastapi', 'spring'] as const,
    objectiveIds: [
      'obj.be.python-literacy',
      'obj.be.api-crud',
      'obj.be.auth-security',
      'obj.be.deployment-observability',
      'obj.swe.testing-ci-docker',
    ],
    note: 'Shared API/DB/testing objectives; obj.be.python-literacy applies only when FastAPI backend is selected.',
  }),
  AI: Object.freeze({
    legacySubjectId: 'AI',
    legacySlug: 'ai-engineering',
    domain: 'ai',
    applicableLanguages: 'all',
    applicableBackends: 'all',
    objectiveIds: ['obj.ai.grounded-retrieval'],
    note: 'Elective curriculum topic only; not AI mentor runtime integration.',
  }),
});

export const LEGACY_MODULE_MAP: Readonly<Record<string, LegacyModuleMapping>> = Object.freeze({
  'P0.01': { legacyModuleId: 'P0.01', legacyPhaseId: 'P0', legacySubjectId: 'CPP', canonicalModuleId: 'mod.lang.foundations', domain: 'lang', objectiveIds: ['obj.lang.program-execution'], isGuided: true },
  'P0.02': { legacyModuleId: 'P0.02', legacyPhaseId: 'P0', legacySubjectId: 'CPP', canonicalModuleId: 'mod.swe.debugging', domain: 'swe', objectiveIds: ['obj.lang.program-execution', 'obj.swe.debugging-sanitizers'], isGuided: true },
  'P0.03': { legacyModuleId: 'P0.03', legacyPhaseId: 'P0', legacySubjectId: 'CPP', canonicalModuleId: 'mod.lang.foundations', domain: 'lang', objectiveIds: ['obj.lang.variables-types-io', 'obj.lang.control-flow', 'obj.lang.loops-invariants'], isGuided: true },
  'P0.04': { legacyModuleId: 'P0.04', legacyPhaseId: 'P0', legacySubjectId: 'CPP', canonicalModuleId: 'mod.lang.foundations', domain: 'lang', objectiveIds: ['obj.lang.functions-scope', 'obj.lang.arrays-strings-matrices'], isGuided: true },
  'P0.05': { legacyModuleId: 'P0.05', legacyPhaseId: 'P0', legacySubjectId: 'CPP', canonicalModuleId: 'mod.lang.foundations', domain: 'lang', objectiveIds: ['obj.lang.readiness-check'], isGuided: true },
  'P1.01': { legacyModuleId: 'P1.01', legacyPhaseId: 'P1', legacySubjectId: 'CPP', canonicalModuleId: 'mod.lang.memory-collections', domain: 'lang', objectiveIds: ['obj.lang.memory-references'], isGuided: false },
  'P1.02': { legacyModuleId: 'P1.02', legacyPhaseId: 'P1', legacySubjectId: 'CPP', canonicalModuleId: 'mod.lang.memory-collections', domain: 'lang', objectiveIds: ['obj.lang.collections'], isGuided: false },
  'P1.03': { legacyModuleId: 'P1.03', legacyPhaseId: 'P1', legacySubjectId: 'DSA', canonicalModuleId: 'mod.dsa.intro', domain: 'dsa', objectiveIds: ['obj.dsa.complexity', 'obj.dsa.binary-search'], isGuided: false },
  'P1.04': { legacyModuleId: 'P1.04', legacyPhaseId: 'P1', legacySubjectId: 'CPP', canonicalModuleId: 'mod.lang.oop', domain: 'lang', objectiveIds: ['obj.lang.oop-essentials'], isGuided: false },
  'P1.05': { legacyModuleId: 'P1.05', legacyPhaseId: 'P1', legacySubjectId: 'CPP', canonicalModuleId: 'mod.swe.git', domain: 'swe', objectiveIds: ['obj.swe.git-github'], isGuided: false },
  'P2.01': { legacyModuleId: 'P2.01', legacyPhaseId: 'P2', legacySubjectId: 'DSA', canonicalModuleId: 'mod.dsa.intro', domain: 'dsa', objectiveIds: ['obj.dsa.arrays-prefix-hashing', 'obj.dsa.two-pointers-window'], isGuided: false },
  'P2.02': { legacyModuleId: 'P2.02', legacyPhaseId: 'P2', legacySubjectId: 'DSA', canonicalModuleId: 'mod.dsa.intro', domain: 'dsa', objectiveIds: ['obj.dsa.two-pointers-window', 'obj.dsa.binary-search'], isGuided: false },
  'P2.03': { legacyModuleId: 'P2.03', legacyPhaseId: 'P2', legacySubjectId: 'DSA', canonicalModuleId: 'mod.dsa.intro', domain: 'dsa', objectiveIds: ['obj.dsa.linear-structures'], isGuided: false },
  'P2.04': { legacyModuleId: 'P2.04', legacyPhaseId: 'P2', legacySubjectId: 'DB', canonicalModuleId: 'mod.db.sql-core', domain: 'db', objectiveIds: ['obj.db.sql-core'], isGuided: false },
  'P2.05': { legacyModuleId: 'P2.05', legacyPhaseId: 'P2', legacySubjectId: 'BE', canonicalModuleId: 'mod.be.python-entry', domain: 'be', objectiveIds: ['obj.be.python-literacy'], isGuided: false },
  'P2.06': { legacyModuleId: 'P2.06', legacyPhaseId: 'P2', legacySubjectId: 'BE', canonicalModuleId: 'mod.be.http-api', domain: 'be', objectiveIds: ['obj.cs.networking-http', 'obj.be.api-crud'], isGuided: false },
  'P2.07': { legacyModuleId: 'P2.07', legacyPhaseId: 'P2', legacySubjectId: 'DSA', canonicalModuleId: 'mod.dsa.intro', domain: 'dsa', objectiveIds: ['obj.lang.collections', 'obj.lang.memory-references', 'obj.dsa.complexity', 'obj.dsa.arrays-prefix-hashing', 'obj.dsa.two-pointers-window', 'obj.dsa.binary-search', 'obj.dsa.linear-structures', 'obj.dsa.recursion-backtracking', 'obj.dsa.trees-heaps', 'obj.dsa.graphs-traversal', 'obj.dsa.dp-foundations'], isGuided: true },
});

const P0_ENTRIES: LegacyLessonMapping[] = [
  ['P0-D01', 1, 'P0.01', 'les.lang.first-program', 'mod.lang.foundations', ['obj.lang.program-execution'], 'equivalent', 'First compiled program and compilation pipeline.'],
  ['P0-D02', 2, 'P0.03', 'les.lang.variables-io', 'mod.lang.foundations', ['obj.lang.variables-types-io'], 'equivalent', 'Variables, initialization, and standard input/output.'],
  ['P0-D03', 3, 'P0.03', 'les.lang.arithmetic-division', 'mod.lang.foundations', ['obj.lang.variables-types-io'], 'equivalent', 'Integer division, modulo, precedence, and explicit casting.'],
  ['P0-D04', 4, 'P0.03', 'les.lang.conditionals', 'mod.lang.foundations', ['obj.lang.control-flow'], 'equivalent', 'Multi-way branching and short-circuit boolean logic.'],
  ['P0-D05', 5, 'P0.03', 'les.lang.switch-menu', 'mod.lang.foundations', ['obj.lang.control-flow'], 'equivalent', 'Switch dispatch with defensive default handling.'],
  ['P0-D06', 6, 'P0.03', 'les.lang.while-sentinel', 'mod.lang.foundations', ['obj.lang.loops-invariants'], 'equivalent', 'Sentinel while loop termination and input failure guard.'],
  ['P0-D07', 7, 'P0.03', 'les.lang.for-accumulators', 'mod.lang.foundations', ['obj.lang.loops-invariants'], 'equivalent', 'For loops and accumulator invariants.'],
  ['P0-D08', 8, 'P0.03', 'les.lang.nested-loops', 'mod.lang.foundations', ['obj.lang.loops-invariants'], 'equivalent', 'Nested loop row/column bounds and work counting.'],
  ['P0-D09', 9, 'P0.03', 'les.lang.break-continue', 'mod.lang.foundations', ['obj.lang.loops-invariants'], 'equivalent', 'Loop control transfers and exit reasoning.'],
  ['P0-D10', 10, 'P0.03', 'les.lang.primality-sqrt', 'mod.lang.foundations', ['obj.lang.loops-invariants'], 'equivalent', 'Trial division up to sqrt(n) without overflow.'],
  ['P0-D11', 11, 'P0.03', 'les.lang.digit-reversal', 'mod.lang.foundations', ['obj.lang.loops-invariants'], 'equivalent', 'Modulo/division digit extraction with wide accumulator.'],
  ['P0-D12', 12, 'P0.03', 'les.lang.iterative-fibonacci', 'mod.lang.foundations', ['obj.lang.loops-invariants'], 'equivalent', 'State-pair update ordering in iterative Fibonacci.'],
  ['P0-D13', 13, 'P0.04', 'les.lang.function-declarations', 'mod.lang.foundations', ['obj.lang.functions-scope'], 'equivalent', 'Function prototypes vs definitions.'],
  ['P0-D14', 14, 'P0.04', 'les.lang.parameters-pure-functions', 'mod.lang.foundations', ['obj.lang.functions-scope'], 'equivalent', 'Pass-by-value purity and return contracts.'],
  ['P0-D15', 15, 'P0.04', 'les.lang.scope-call-stack', 'mod.lang.foundations', ['obj.lang.functions-scope'], 'equivalent', 'Local scope and nested call-stack tracing.'],
  ['P0-D16', 16, 'P0.04', 'les.lang.fixed-arrays', 'mod.lang.foundations', ['obj.lang.arrays-strings-matrices'], 'equivalent', 'Fixed-size array declaration and index bounds.'],
  ['P0-D17', 17, 'P0.04', 'les.lang.array-stats-scan', 'mod.lang.foundations', ['obj.lang.arrays-strings-matrices'], 'equivalent', 'Single-pass min, max, and mean traversal.'],
  ['P0-D18', 18, 'P0.04', 'les.lang.linear-search', 'mod.lang.foundations', ['obj.lang.arrays-strings-matrices'], 'equivalent', 'Linear search with distinct not-found sentinel.'],
  ['P0-D19', 19, 'P0.04', 'les.lang.array-reverse-inplace', 'mod.lang.foundations', ['obj.lang.arrays-strings-matrices'], 'equivalent', 'Two-pointer in-place array reversal.'],
  ['P0-D20', 20, 'P0.04', 'les.lang.frequency-array', 'mod.lang.foundations', ['obj.lang.arrays-strings-matrices'], 'equivalent', 'Validated lowercase frequency table counting.'],
  ['P0-D21', 21, 'P0.04', 'les.lang.string-operations', 'mod.lang.foundations', ['obj.lang.arrays-strings-matrices'], 'equivalent', 'Full-line string reading, length, and prefix slicing.'],
  ['P0-D22', 22, 'P0.04', 'les.lang.palindrome-check', 'mod.lang.foundations', ['obj.lang.arrays-strings-matrices'], 'equivalent', 'Normalized string palindrome contract and check.'],
  ['P0-D23', 23, 'P0.04', 'les.lang.matrix-traversal', 'mod.lang.foundations', ['obj.lang.arrays-strings-matrices'], 'equivalent', '2D row-major matrix traversal and row sums.'],
  ['P0-D24', 24, 'P0.04', 'les.lang.matrix-transpose', 'mod.lang.foundations', ['obj.lang.arrays-strings-matrices'], 'equivalent', 'In-place square matrix transpose above diagonal.'],
  ['P0-D25', 25, 'P0.04', 'les.lang.modular-headers', 'mod.lang.foundations', ['obj.lang.functions-scope'], 'equivalent', 'Multi-file source/header separation and guards.'],
  ['P0-D26', 26, 'P0.02', 'les.swe.debugger-sanitizers', 'mod.swe.debugging', ['obj.swe.debugging-sanitizers'], 'equivalent', 'Breakpoint inspection and runtime sanitizer check.'],
  ['P0-D27', 27, 'P0.05', 'les.lang.timed-logic-drills', 'mod.lang.foundations', ['obj.lang.readiness-check'], 'partial', 'Timed drills contribute evidence toward readiness gate.'],
  ['P0-D28', 28, 'P0.05', 'les.lang.dry-run-tables', 'mod.lang.foundations', ['obj.lang.readiness-check'], 'partial', 'Manual memory-table dry runs contribute to readiness check.'],
  ['P0-D29', 29, 'P0.05', 'les.lang.mock-gate-rehearsal', 'mod.lang.foundations', ['obj.lang.readiness-check'], 'partial', '35-min blank-editor stats tool rehearsal.'],
  ['P0-D30', 30, 'P0.05', 'les.lang.exit-gate-packaging', 'mod.lang.foundations', ['obj.lang.readiness-check'], 'equivalent', 'Self-assessed P0 rubric and reproducible README.'],
].map(([legacyLessonId, legacySequenceIndex, legacyModuleId, canonicalLessonId, canonicalModuleId, objectiveIds, equivalenceKind, rationale]) =>
  Object.freeze({
    legacyLessonId: legacyLessonId as string,
    legacyPhaseId: 'P0',
    legacySequenceIndex: legacySequenceIndex as number,
    legacyModuleId: legacyModuleId as string,
    canonicalLessonId: canonicalLessonId as string,
    canonicalModuleId: canonicalModuleId as string,
    objectiveIds: Object.freeze(objectiveIds as string[]),
    variant: 'cpp' as const,
    sharedCreditPaths: ALL_PATHS,
    equivalenceKind: equivalenceKind as 'equivalent' | 'partial',
    rationale: rationale as string,
  })
);

const P2_ENTRIES: LegacyLessonMapping[] = [
  ['P2-D01', 31, 'P2.07', 'les.dsa.arrays-to-vector', 'mod.dsa.intro', ['obj.lang.collections'], 'equivalent', 'Dynamic sequence operations and empty-safe traversal.'],
  ['P2-D02', 32, 'P2.07', 'les.dsa.references-and-mutation', 'mod.dsa.intro', ['obj.lang.memory-references'], 'equivalent', 'Copy vs read-only borrow vs mutating parameter choice.'],
  ['P2-D03', 33, 'P2.07', 'les.dsa.counting-work-big-o', 'mod.dsa.intro', ['obj.dsa.complexity'], 'equivalent', 'Linear vs quadratic operation counting and auxiliary space.'],
  ['P2-D04', 34, 'P2.07', 'les.dsa.prefix-sums', 'mod.dsa.intro', ['obj.dsa.arrays-prefix-hashing'], 'partial', '1D half-open prefix sums for static range queries.'],
  ['P2-D05', 35, 'P2.07', 'les.dsa.two-pointers-sorted', 'mod.dsa.intro', ['obj.dsa.two-pointers-window'], 'partial', 'Opposite-end pointers on sorted input.'],
  ['P2-D06', 36, 'P2.07', 'les.dsa.binary-search-membership', 'mod.dsa.intro', ['obj.dsa.binary-search'], 'partial', 'Half-open binary search membership invariant.'],
  ['P2-D07', 37, 'P2.07', 'les.dsa.binary-search-lower-bound', 'mod.dsa.intro', ['obj.dsa.binary-search'], 'partial', 'First-qualifying index search with duplicates.'],
  ['P2-D08', 38, 'P2.07', 'les.dsa.sorting-preparation', 'mod.dsa.intro', ['obj.dsa.arrays-prefix-hashing'], 'partial', 'Sorting trade-offs and index-order loss.'],
  ['P2-D09', 39, 'P2.07', 'les.dsa.merge-two-sorted', 'mod.dsa.intro', ['obj.dsa.arrays-prefix-hashing'], 'partial', 'Linear merge of two sorted sequences.'],
  ['P2-D10', 40, 'P2.07', 'les.dsa.frequency-hashing', 'mod.dsa.intro', ['obj.dsa.arrays-prefix-hashing'], 'partial', 'Frequency maps without mutating reads.'],
  ['P2-D11', 41, 'P2.07', 'les.dsa.sliding-window-fixed', 'mod.dsa.intro', ['obj.dsa.two-pointers-window'], 'partial', 'Fixed-width running sum allowing negatives.'],
  ['P2-D12', 42, 'P2.07', 'les.dsa.sliding-window-variable', 'mod.dsa.intro', ['obj.dsa.two-pointers-window'], 'partial', 'Variable window under explicit nonnegativity precondition.'],
  ['P2-D13', 43, 'P2.07', 'les.dsa.stack-parentheses', 'mod.dsa.intro', ['obj.dsa.linear-structures'], 'partial', 'LIFO nesting validation with empty guards.'],
  ['P2-D14', 44, 'P2.07', 'les.dsa.queue-arrival-order', 'mod.dsa.intro', ['obj.dsa.linear-structures'], 'partial', 'FIFO processing distinguishing empty from zero.'],
  ['P2-D15', 45, 'P2.07', 'les.dsa.linked-list-pool', 'mod.dsa.intro', ['obj.dsa.linear-structures'], 'partial', 'Singly linked traversal and safe head unlinking.'],
  ['P2-D16', 46, 'P2.07', 'les.dsa.recursion-subsets', 'mod.dsa.intro', ['obj.dsa.recursion-backtracking'], 'partial', 'Recursive subset generation and backtracking restore.'],
  ['P2-D17', 47, 'P2.07', 'les.dsa.binary-tree-traversals', 'mod.dsa.intro', ['obj.dsa.trees-heaps'], 'partial', 'Preorder, inorder, postorder rules and BST distinction.'],
  ['P2-D18', 48, 'P2.07', 'les.dsa.graph-bfs-dfs-components', 'mod.dsa.intro', ['obj.dsa.graphs-traversal'], 'partial', 'BFS/DFS connected components including isolated nodes.'],
  ['P2-D19', 49, 'P2.07', 'les.dsa.dp-step-counts', 'mod.dsa.intro', ['obj.dsa.dp-foundations'], 'partial', 'Bottom-up 1D DP state, recurrence, and base case.'],
  ['P2-D20', 50, 'P2.07', 'les.dsa.reading-log-capstone', 'mod.dsa.intro', ['obj.dsa.arrays-prefix-hashing', 'obj.dsa.binary-search'], 'equivalent', 'Introductory capstone combining prefix sums, lower bound, and hashing.'],
].map(([legacyLessonId, legacySequenceIndex, legacyModuleId, canonicalLessonId, canonicalModuleId, objectiveIds, equivalenceKind, rationale]) =>
  Object.freeze({
    legacyLessonId: legacyLessonId as string,
    legacyPhaseId: 'P2',
    legacySequenceIndex: legacySequenceIndex as number,
    legacyModuleId: legacyModuleId as string,
    canonicalLessonId: canonicalLessonId as string,
    canonicalModuleId: canonicalModuleId as string,
    objectiveIds: Object.freeze(objectiveIds as string[]),
    variant: 'cpp' as const,
    sharedCreditPaths: ALL_PATHS,
    equivalenceKind: equivalenceKind as 'equivalent' | 'partial',
    rationale: rationale as string,
  })
);

export const LEGACY_LESSON_MAP: Readonly<Record<string, LegacyLessonMapping>> = Object.freeze(
  Object.fromEntries([...P0_ENTRIES, ...P2_ENTRIES].map(entry => [entry.legacyLessonId, entry]))
);

export const LEGACY_PROJECT_MAP: Readonly<Record<string, LegacyProjectMapping>> = Object.freeze({
  'PROJ-A': Object.freeze({
    legacyProjectId: 'PROJ-A',
    legacyPhaseId: 'P3',
    milestoneCodes: Object.freeze(['A0', 'A1', 'A2', 'A3', 'A4']),
    targetPaths: INTERNSHIP_AND_PLACEMENT,
    sharedObjectiveIds: Object.freeze([
      'obj.be.api-crud',
      'obj.be.auth-security',
      'obj.swe.testing-ci-docker',
      'obj.db.sql-core',
    ]),
    backendScope: Object.freeze(['fastapi', 'spring'] as BackendTrack[]),
    note: 'Legacy tech stack defaults to FastAPI; shared API/DB/auth/test objectives apply identically to Spring Boot implementations.',
  }),
  'PROJ-B': Object.freeze({
    legacyProjectId: 'PROJ-B',
    legacyPhaseId: 'P4',
    milestoneCodes: Object.freeze(['B0', 'B1', 'B2', 'B3']),
    targetPaths: INTERNSHIP_AND_PLACEMENT,
    sharedObjectiveIds: Object.freeze([
      'obj.db.transactions-indexes',
      'obj.be.deployment-observability',
      'obj.design.lld-intro',
    ]),
    backendScope: Object.freeze(['fastapi', 'spring'] as BackendTrack[]),
    note: 'Schema normalization, atomic transactions, query indexing, deployment and telemetry apply across backend stacks.',
  }),
  'PROJ-C': Object.freeze({
    legacyProjectId: 'PROJ-C',
    legacyPhaseId: 'P7',
    milestoneCodes: Object.freeze(['C0', 'C1', 'C2']),
    targetPaths: PLACEMENT_ONLY,
    sharedObjectiveIds: Object.freeze(['obj.ai.grounded-retrieval']),
    backendScope: Object.freeze(['fastapi', 'spring'] as BackendTrack[]),
    note: 'Optional elective project for placement/advanced engineering.',
  }),
});

export const LEGACY_RESOURCE_MAP: Readonly<Record<string, LegacyResourceMapping>> = Object.freeze({
  R01: { legacyResourceId: 'R01', canonicalResourceId: 'res.harvard.cs50x', role: 'reference', note: 'Broad CS orientation; do not run concurrently with full C++ course.' },
  R02: { legacyResourceId: 'R02', canonicalResourceId: 'res.harvard.cs50x-week0', role: 'reference', note: 'Week 0 binary/algorithmic thinking.' },
  R03: { legacyResourceId: 'R03', canonicalResourceId: 'res.learncpp.index', role: 'primary', applicableLanguages: ['cpp'], note: 'Primary free C++ textbook.' },
  R04: { legacyResourceId: 'R04', canonicalResourceId: 'res.learncpp.ch1-1', role: 'primary', applicableLanguages: ['cpp'], note: 'Statements and structure of a C++ program.' },
  R05: { legacyResourceId: 'R05', canonicalResourceId: 'res.usaco.bronze', role: 'reference', note: 'Complexity, simulation, sorting intro.' },
  R06: { legacyResourceId: 'R06', canonicalResourceId: 'res.usaco.intro-ds', role: 'reference', applicableLanguages: ['cpp'], note: 'C++ STL container intro.' },
  R07: { legacyResourceId: 'R07', canonicalResourceId: 'res.striver.a2z', role: 'alternative', note: 'Per D04: alternative DSA explanation alongside AlgoMaster primary.' },
  R08: { legacyResourceId: 'R08', canonicalResourceId: 'res.cses.problemset', role: 'reference', note: 'Supplementary algorithmic problems.' },
  R09: { legacyResourceId: 'R09', canonicalResourceId: 'res.neetcode.roadmap', role: 'reference', note: 'Gap detection only; avoid duplicate sheets.' },
  R10: { legacyResourceId: 'R10', canonicalResourceId: 'res.leetcode.lc75', role: 'reference', note: 'Mixed timed revision; deduplicate slugs against AlgoMaster 300.' },
  R11: { legacyResourceId: 'R11', canonicalResourceId: 'res.mit.missing-semester', role: 'primary', note: 'Shell, Git, debugging lectures.' },
  R12: { legacyResourceId: 'R12', canonicalResourceId: 'res.github.skills-intro', role: 'primary', note: 'Interactive Git/GitHub PR exercise.' },
  R13: { legacyResourceId: 'R13', canonicalResourceId: 'res.github.skills-catalog', role: 'reference', note: 'Selective Git/Actions modules.' },
  R14: { legacyResourceId: 'R14', canonicalResourceId: 'res.git.pro-git', role: 'reference', note: 'Chapters 1–3 reference.' },
  R15: { legacyResourceId: 'R15', canonicalResourceId: 'res.sqlbolt.interactive', role: 'reference', note: 'Browser SQL warm-up (SQLite dialect note).' },
  R16: { legacyResourceId: 'R16', canonicalResourceId: 'res.postgresql.tutorial', role: 'primary', note: 'Official PostgreSQL tutorial.' },
  R17: { legacyResourceId: 'R17', canonicalResourceId: 'res.cmu.15445', role: 'reference', note: 'Selected database lectures for indexing/concurrency.' },
  R18: { legacyResourceId: 'R18', canonicalResourceId: 'res.python.tutorial', role: 'track_specific', applicableBackends: ['fastapi'], note: 'FastAPI backend track only; Java/Spring users skip.' },
  R19: { legacyResourceId: 'R19', canonicalResourceId: 'res.mdn.http-overview', role: 'primary', note: 'HTTP client/server, verbs, status codes.' },
  R20: { legacyResourceId: 'R20', canonicalResourceId: 'res.fastapi.tutorial', role: 'track_specific', applicableBackends: ['fastapi'], note: 'FastAPI official tutorial.' },
  R21: { legacyResourceId: 'R21', canonicalResourceId: 'res.fastapi.first-steps', role: 'track_specific', applicableBackends: ['fastapi'], note: 'FastAPI first endpoint.' },
  R22: { legacyResourceId: 'R22', canonicalResourceId: 'res.sqlalchemy.tutorial', role: 'track_specific', applicableBackends: ['fastapi'], note: 'SQLAlchemy 2.x unified tutorial.' },
  R23: { legacyResourceId: 'R23', canonicalResourceId: 'res.sqlalchemy.orm-quickstart', role: 'track_specific', applicableBackends: ['fastapi'], note: 'SQLAlchemy ORM quickstart.' },
  R24: { legacyResourceId: 'R24', canonicalResourceId: 'res.pytest.getting-started', role: 'track_specific', applicableBackends: ['fastapi'], note: 'pytest automated testing.' },
  R25: { legacyResourceId: 'R25', canonicalResourceId: 'res.fastapi.testing', role: 'track_specific', applicableBackends: ['fastapi'], note: 'FastAPI TestClient/HTTPX testing.' },
  R26: { legacyResourceId: 'R26', canonicalResourceId: 'res.ostep.book', role: 'primary', note: 'Operating Systems: Three Easy Pieces.' },
  R27: { legacyResourceId: 'R27', canonicalResourceId: 'res.cloudflare.dns', role: 'reference', note: 'DNS resolution overview.' },
  R28: { legacyResourceId: 'R28', canonicalResourceId: 'res.stanford.cs144', role: 'reference', note: 'TCP/IP conceptual networking lectures.' },
  R29: { legacyResourceId: 'R29', canonicalResourceId: 'res.docker.compose-quickstart', role: 'reference', note: 'Local API + PostgreSQL containerization.' },
  R30: { legacyResourceId: 'R30', canonicalResourceId: 'res.github.actions-quickstart', role: 'reference', note: 'CI test automation.' },
  R31: { legacyResourceId: 'R31', canonicalResourceId: 'res.owasp.top10-2025', role: 'primary', note: 'API security audit checklist.' },
  R32: { legacyResourceId: 'R32', canonicalResourceId: 'res.github.system-design-primer', role: 'reference', note: 'Placement-level scalability primer.' },
  R33: { legacyResourceId: 'R33', canonicalResourceId: 'res.mit.capd-sample-resumes', role: 'career_info', note: 'Sample CS resumes.' },
  R34: { legacyResourceId: 'R34', canonicalResourceId: 'res.mit.capd-resumes', role: 'career_info', note: 'Resume writing guidance.' },
  R35: { legacyResourceId: 'R35', canonicalResourceId: 'res.atlassian.early-careers', role: 'career_info', note: 'Official career portal.' },
  R36: { legacyResourceId: 'R36', canonicalResourceId: 'res.amazon.sde-intern-spec', role: 'career_info', note: 'Batch-specific example job spec; verify current listing.' },
  R37: { legacyResourceId: 'R37', canonicalResourceId: 'res.microsoft.interview-tips', role: 'career_info', note: 'Official technical interviewing criteria.' },
  R38: { legacyResourceId: 'R38', canonicalResourceId: 'res.microsoft.india-eligibility', role: 'career_info', note: 'University eligibility policies.' },
  R39: { legacyResourceId: 'R39', canonicalResourceId: 'res.canva.ai-interviews', role: 'career_info', note: 'Company-specific AI interview note.' },
  R40: { legacyResourceId: 'R40', canonicalResourceId: 'res.meta.interview-pilot', role: 'career_info', note: 'Company-specific interview pilot note.' },
  R41: { legacyResourceId: 'R41', canonicalResourceId: 'res.roadmapsh.backend-projects', role: 'reference', note: 'Project inspiration only; re-verify URL.' },
});

/**
 * Pure mapping from completed legacy lesson IDs (`P0-D01`..`P0-D30`, `P2-D01`..`P2-D20`)
 * to shared objective evidence credits across Foundations, Internship, and Placement.
 * Never marks an objective `mastered` and never auto-credits non-C++ language exercises.
 */
export function mapCompletedLegacyLessonsToObjectives(
  completedLegacyLessonIds: readonly string[],
  options: { variant?: Partial<VariantSelection> } = {}
): SharedObjectiveCredit[] {
  const targetLanguage = options.variant?.language ?? 'cpp';
  const byObjective = new Map<string, { sources: Set<string>; paths: Set<PathId> }>();

  for (const rawId of completedLegacyLessonIds) {
    const mapping = LEGACY_LESSON_MAP[rawId];
    if (!mapping) continue;
    for (const objectiveId of mapping.objectiveIds) {
      let bucket = byObjective.get(objectiveId);
      if (!bucket) {
        bucket = { sources: new Set<string>(), paths: new Set<PathId>() };
        byObjective.set(objectiveId, bucket);
      }
      bucket.sources.add(mapping.legacyLessonId);
      for (const pathId of mapping.sharedCreditPaths) bucket.paths.add(pathId);
    }
  }

  return [...byObjective.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([objectiveId, bucket]) => ({
      objectiveId,
      sourceLegacyLessonIds: [...bucket.sources].sort(),
      creditedPaths: [...bucket.paths],
      creditScope: 'lesson_evidence' as const,
      masteryAchieved: false as const,
      variantCompleted: 'cpp' as const,
      alternateLanguageExerciseNeeded: targetLanguage !== 'cpp',
    }));
}

/** Concise v1 storage key inventory for G1 review and additive v2 backup compatibility. */
export const LEGACY_STORAGE_KEY_INVENTORY = Object.freeze({
  workspaceNamespacePrefix: 'gradient_workspace_<accountId>_',
  webLockName: 'gradient:study:<profileKey>',
  progressPrefix: 'foundation_career_os_local_user_',
  recognizedV1Suffixes: Object.freeze([
    'profile',
    'reviews',
    'applications',
    'completion_journal',
    'tasks_P<n>-D<n>',
    'day_P<n>-D<n>',
    'gate_P<n>',
  ]),
  projectKeyPrefix: 'foundation_proj_<projectId>',
  metaKeysLocalStorageWorkspaceScoped: Object.freeze([
    'gradient_notes_revision',
    'gradient_backup_checkpoint',
    'gradient_restore_journal',
  ]),
  metaKeysLocalStorageUnscoped: Object.freeze([
    'foundation_theme',
    'gradient_onboarding_complete',
  ]),
  sessionStorageKeys: Object.freeze([
    'gradient_verified_workspace',
    'gradient_lesson_draft_<dayId>_<revision>',
  ]),
  v1ValidatorRegexRestrictions: Object.freeze({
    tasksAndDays: '/^(tasks|day)_P\\d+-D\\d+$/',
    gates: '/^gate_P\\d+$/',
    completionJournalDayId: '/^P\\d+-D\\d+$/',
    projectRestoreRecovery: '/^foundation_proj_.+$/',
    storageEventFilter: 'portableStorageKey(key)?.startsWith("foundation_") === true',
    backupFormatVersion: 'z.literal(1)',
    backupUserId: 'z.literal("local_user")',
    reviewIntervalMax: 5,
  }),
});

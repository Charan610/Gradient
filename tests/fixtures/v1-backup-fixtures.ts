// ==============================================================================
// FROZEN V1 BACKUP FIXTURES (REPRESENTATIVE PRODUCTION GRADIENT V1 SHAPES)
// Never modify historical fixtures to fit newer schemas; add new fixtures instead.
// ==============================================================================

const PREFIX = 'foundation_career_os_local_user_';

export const V1_FIXTURE_LOCAL_PREFIX = PREFIX;

function freezeJson(bundle: unknown): string {
  return JSON.stringify(bundle, null, 2);
}

/** 1. Fresh workspace export where only the top-level default profile exists. */
export const V1_FRESH_WORKSPACE_BACKUP = freezeJson({
  format_version: 1,
  storage_mode: 'local',
  exported_at: '2026-11-10T09:00:00.000Z',
  profile: {
    user_id: 'local_user',
    alias: 'Student Engineer',
    academic_semester: '2-2',
    target_role: 'Software Development Engineer / Backend',
    optional_cgpa: null,
    preferred_daily_minutes: 90,
    preferred_mode: 'normal',
    theme: 'light',
    onboarding_status: 'completed',
    active_day_index: 1,
  },
  applications: [],
  local_records: {},
});

/** 2. Mid-P0 user with day notes, task evidence, and `foundation_proj_PROJ-A`. */
export const V1_MID_P0_BACKUP = freezeJson({
  format_version: 1,
  storage_mode: 'local',
  exported_at: '2026-11-18T18:30:00.000Z',
  profile: {
    user_id: 'local_user',
    alias: 'Aarav',
    academic_semester: '2-2',
    target_role: 'Software Development Engineer / Backend',
    optional_cgpa: 8.4,
    preferred_daily_minutes: 90,
    preferred_mode: 'normal',
    theme: 'light',
    onboarding_status: 'completed',
    active_day_index: 2,
    saved_course_ids: ['cpp'],
    updated_at: '2026-11-18T18:25:00.000Z',
  },
  applications: [],
  local_records: {
    [`${PREFIX}profile`]: JSON.stringify({
      user_id: 'local_user',
      alias: 'Aarav',
      academic_semester: '2-2',
      target_role: 'Software Development Engineer / Backend',
      optional_cgpa: 8.4,
      preferred_daily_minutes: 90,
      preferred_mode: 'normal',
      theme: 'light',
      onboarding_status: 'completed',
      active_day_index: 2,
      saved_course_ids: ['cpp'],
      updated_at: '2026-11-18T18:25:00.000Z',
    }),
    [`${PREFIX}day_P0-D01`]: JSON.stringify({
      user_id: 'local_user',
      learning_day_id: 'P0-D01',
      state: 'completed',
      started_at: '2026-11-17T14:00:00.000Z',
      completed_at: '2026-11-17T15:20:00.000Z',
      time_spent_minutes: 80,
      notes: 'Compiled hello.cpp cleanly and intentionally removed a semicolon to inspect clang diagnostic.',
      self_rating: 'confident',
    }),
    [`${PREFIX}tasks_P0-D01`]: JSON.stringify({
      'P0-D01-T01': {
        user_id: 'local_user',
        day_task_id: 'P0-D01-T01',
        status: 'completed',
        evidence_text: 'Distinguished compiler syntax errors from linker undefined-reference errors.',
        completed_at: '2026-11-17T14:25:00.000Z',
      },
      'P0-D01-T02': {
        user_id: 'local_user',
        day_task_id: 'P0-D01-T02',
        status: 'completed',
        evidence_text: 'g++ -std=c++20 -Wall -Wextra hello.cpp -o hello -> printed Hello, world!',
        evidence_url: 'https://github.com/example/cpp-practice/commit/abc123',
        completed_at: '2026-11-17T14:55:00.000Z',
      },
      'P0-D01-T03': {
        user_id: 'local_user',
        day_task_id: 'P0-D01-T03',
        status: 'completed',
        evidence_text: 'Reproduced missing semicolon error and fixed it.',
        completed_at: '2026-11-17T15:15:00.000Z',
      },
      'P0-D01-T04': {
        user_id: 'local_user',
        day_task_id: 'P0-D01-T04',
        status: 'skipped_optional',
      },
    }),
    [`${PREFIX}day_P0-D02`]: JSON.stringify({
      user_id: 'local_user',
      learning_day_id: 'P0-D02',
      state: 'in_progress',
      started_at: '2026-11-18T18:00:00.000Z',
      time_spent_minutes: 25,
      notes: 'Draft reflection: always initialize local ints before reading.',
    }),
    'foundation_proj_PROJ-A': JSON.stringify({
      milestones: {
        A0: true,
        A1: false,
        A2: false,
        A3: false,
        A4: false,
      },
      repoUrl: 'https://github.com/example/task-issue-api',
      notes: 'A0 in-memory CRUD routes drafted locally; Postgres schema planned next.',
    }),
  },
});

const completedP0PartialP2Profile = {
  user_id: 'local_user',
  alias: 'Meera',
  academic_semester: '3-1',
  target_role: 'Backend Engineering Intern',
  optional_cgpa: 8.8,
  preferred_daily_minutes: 120,
  preferred_mode: 'deep',
  theme: 'dark',
  onboarding_status: 'completed',
  active_day_index: 32,
  recall_step: 34,
  saved_course_ids: ['cpp', 'dsa'],
  updated_at: '2026-12-05T19:10:00.000Z',
};

const completedP0PartialP2Apps = [
  {
    id: 'app_1733425000000',
    user_id: 'local_user',
    company: 'Atlassian',
    role: 'Software Engineering Intern',
    location: 'Bengaluru',
    url: 'https://www.atlassian.com/company/careers/early-careers',
    kind: 'internship',
    status: 'applied',
    eligibility_note: 'Graduating 2028 batch; resume v2 uploaded.',
    notes: 'Submitted before priority window.',
    created_at: '2026-12-01T10:00:00.000Z',
    updated_at: '2026-12-03T12:30:00.000Z',
  },
  {
    id: 'app_1733425000001',
    user_id: 'local_user',
    company: 'Acme Cloud',
    role: 'Backend Intern',
    location: 'Remote',
    kind: 'internship',
    status: 'saved',
    created_at: '2026-12-04T08:15:00.000Z',
    updated_at: '2026-12-04T08:15:00.000Z',
  },
];

/** 3. Completed P0 + partial P2 user with spaced repetition reviews (mistake_tag), gate_P0, and applications. */
export const V1_COMPLETED_P0_PARTIAL_P2_BACKUP = freezeJson({
  format_version: 1,
  storage_mode: 'local',
  exported_at: '2026-12-05T19:15:00.000Z',
  profile: completedP0PartialP2Profile,
  applications: completedP0PartialP2Apps,
  local_records: {
    [`${PREFIX}profile`]: JSON.stringify(completedP0PartialP2Profile),
    [`${PREFIX}day_P0-D01`]: JSON.stringify({
      user_id: 'local_user',
      learning_day_id: 'P0-D01',
      state: 'completed',
      completed_at: '2026-11-01T16:00:00.000Z',
      time_spent_minutes: 85,
      notes: 'Baseline C++ build command confirmed.',
      self_rating: 'confident',
    }),
    [`${PREFIX}day_P0-D30`]: JSON.stringify({
      user_id: 'local_user',
      learning_day_id: 'P0-D30',
      state: 'completed',
      completed_at: '2026-12-01T17:00:00.000Z',
      time_spent_minutes: 90,
      notes: 'Packaged array stats utility with reproducible README.',
      self_rating: 'confident',
    }),
    [`${PREFIX}day_P2-D01`]: JSON.stringify({
      user_id: 'local_user',
      learning_day_id: 'P2-D01',
      state: 'completed',
      completed_at: '2026-12-03T18:00:00.000Z',
      time_spent_minutes: 75,
      notes: 'Vector empty-input checks written before front()/back().',
      self_rating: 'confident',
    }),
    [`${PREFIX}tasks_P2-D01`]: JSON.stringify({
      'P2-D01-T01': {
        user_id: 'local_user',
        day_task_id: 'P2-D01-T01',
        status: 'completed',
        evidence_text: 'Explained amortized doubling growth.',
        completed_at: '2026-12-03T17:20:00.000Z',
      },
      'P2-D01-T02': {
        user_id: 'local_user',
        day_task_id: 'P2-D01-T02',
        status: 'completed',
        evidence_text: 'Tested empty, single, and 1000-element vectors.',
        completed_at: '2026-12-03T17:45:00.000Z',
      },
      'P2-D01-T03': {
        user_id: 'local_user',
        day_task_id: 'P2-D01-T03',
        status: 'completed',
        evidence_text: 'Traced push_back capacity transitions without notes.',
        completed_at: '2026-12-03T17:58:00.000Z',
      },
    }),
    [`${PREFIX}day_P2-D02`]: JSON.stringify({
      user_id: 'local_user',
      learning_day_id: 'P2-D02',
      state: 'in_progress',
      time_spent_minutes: 30,
      notes: 'Comparing const T& vs pass-by-value for small structs.',
    }),
    [`${PREFIX}reviews`]: JSON.stringify([
      {
        id: 'rev_P0.01_How%20is%20a%20compiler%20error%20different%20from%20a%20linker%20error%3F',
        user_id: 'local_user',
        module_id: 'P0.01',
        concept_prompt: 'How is a compiler error different from a linker error?',
        concept_answer: 'A compiler translates a source file; a linker combines object files and resolves references.',
        last_day_index: 30,
        next_due_day_index: 51,
        interval_step: 4,
        latest_confidence: 'stable',
      },
      {
        id: 'rev_P0.03_integer_division',
        user_id: 'local_user',
        module_id: 'P0.03',
        concept_prompt: 'What is 7 / 2 in integer arithmetic, and how do you obtain 3.5?',
        concept_answer: '7 / 2 is 3; use 7.0 / 2 or cast an operand to double.',
        last_day_index: 33,
        next_due_day_index: 34,
        interval_step: 1,
        latest_confidence: 'needs_work',
        mistake_tag: 'implicit_int_truncation',
      },
    ]),
    [`${PREFIX}gate_P0`]: JSON.stringify({
      id: 'gate_attempt_1733072400000',
      user_id: 'local_user',
      phase_id: 'P0',
      score_json: {
        'p0-r1': 30,
        'p0-r2': 25,
        'p0-r3': 20,
        'p0-r4': 20,
        elapsed_minutes: 31,
        blank_editor: true,
        notes: 'Clean compilation with -fsanitize=address,undefined',
      },
      passed: true,
      evidence: 'Built array stats CLI from blank editor in 31 min; verified empty and negative cases.',
      created_at: '2026-12-01T17:10:00.000Z',
    }),
    [`${PREFIX}applications`]: JSON.stringify(completedP0PartialP2Apps),
  },
});

/** 4. Historical / unknown legacy IDs (`P9-D99`, `P9-D99-T01`) that must remain valid on v1 import. */
export const V1_HISTORICAL_UNKNOWN_IDS_BACKUP = freezeJson({
  format_version: 1,
  storage_mode: 'local',
  exported_at: '2026-10-01T12:00:00.000Z',
  profile: {
    user_id: 'local_user',
    alias: 'Legacy Archiver',
    academic_semester: '2-1',
    target_role: 'Software Development Engineer',
    preferred_daily_minutes: 60,
    preferred_mode: 'light',
    theme: 'system',
    onboarding_status: 'completed',
    active_day_index: 5,
  },
  local_records: {
    [`${PREFIX}profile`]: JSON.stringify({
      user_id: 'local_user',
      alias: 'Legacy Archiver',
      academic_semester: '2-1',
      target_role: 'Software Development Engineer',
      preferred_daily_minutes: 60,
      preferred_mode: 'light',
      theme: 'system',
      onboarding_status: 'completed',
      active_day_index: 5,
    }),
    [`${PREFIX}day_P9-D99`]: JSON.stringify({
      user_id: 'local_user',
      learning_day_id: 'P9-D99',
      state: 'completed',
      completed_at: '2026-09-29T10:00:00.000Z',
      time_spent_minutes: 45,
      notes: 'Historical syllabus note retained after curriculum restructure.',
      self_rating: 'needs_review',
    }),
    [`${PREFIX}tasks_P9-D99`]: JSON.stringify({
      'P9-D99-T01': {
        user_id: 'local_user',
        day_task_id: 'P9-D99-T01',
        status: 'completed',
        evidence_text: 'Archived task evidence must never be dropped on import.',
        completed_at: '2026-09-29T09:50:00.000Z',
      },
    }),
    [`${PREFIX}gate_P9`]: JSON.stringify({
      id: 'gate_attempt_legacy_p9',
      user_id: 'local_user',
      phase_id: 'P9',
      score_json: { archived_score: 100 },
      passed: true,
      evidence: 'Historical archived phase gate.',
      created_at: '2026-09-30T10:00:00.000Z',
    }),
    [`${PREFIX}reviews`]: JSON.stringify([
      {
        id: 'legacy-review-p9',
        user_id: 'local_user',
        module_id: 'P9.01',
        concept_prompt: 'Historical prompt?',
        concept_answer: 'Historical answer.',
        last_day_index: 4,
        next_due_day_index: 5,
        interval_step: 1,
        latest_confidence: 'stable',
      },
    ]),
  },
});

export const V1_BACKUP_FIXTURES = Object.freeze({
  freshWorkspace: V1_FRESH_WORKSPACE_BACKUP,
  midP0: V1_MID_P0_BACKUP,
  completedP0PartialP2: V1_COMPLETED_P0_PARTIAL_P2_BACKUP,
  historicalUnknownIds: V1_HISTORICAL_UNKNOWN_IDS_BACKUP,
});

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  initializeWorkspace,
  isWorkspaceStorageEventKey,
  workspaceStorageKey,
} from '@/lib/account/workspace';
import { parseStudyBackup, restoreStudyBackup } from '@/lib/db/study-backup';
import {
  BackupBundleV2Schema,
  MAX_ADDITIVE_BACKUP_BYTES,
  V2_SINGLETON_KEYS,
  V2_STORAGE_KEYS,
  allowedV2StorageKey,
  containsForbiddenSecretKeyOrValue,
  parseAdditiveBackupContract,
  v2ProjectExtensionKey,
} from '@/lib/curriculum/storage-contract';
import {
  V1_BACKUP_FIXTURES,
  V1_COMPLETED_P0_PARTIAL_P2_BACKUP,
  V1_FIXTURE_LOCAL_PREFIX,
  V1_FRESH_WORKSPACE_BACKUP,
  V1_HISTORICAL_UNKNOWN_IDS_BACKUP,
  V1_MID_P0_BACKUP,
} from './fixtures/v1-backup-fixtures';

const prefix = V1_FIXTURE_LOCAL_PREFIX;

let entries: Map<string, string>;
let storage: Storage;

beforeEach(() => {
  initializeWorkspace(null);
  entries = new Map();
  storage = {
    get length() { return entries.size; },
    key: index => [...entries.keys()][index] ?? null,
    getItem: key => entries.get(key) ?? null,
    setItem: (key, value) => { entries.set(key, value); },
    removeItem: key => { entries.delete(key); },
    clear: () => entries.clear(),
  };
  vi.stubGlobal('localStorage', storage);
});

afterEach(() => {
  initializeWorkspace(null);
  vi.unstubAllGlobals();
});

function buildValidV2Bundle(overrides: Record<string, unknown> = {}) {
  const baseV1 = JSON.parse(V1_MID_P0_BACKUP);
  const v2Records: Record<string, string> = {
    [V2_STORAGE_KEYS.preferences]: JSON.stringify({
      activePath: 'internship-30w',
      language: 'cpp',
      backend: 'fastapi',
      startDate: '2026-12-21',
      timezone: 'Asia/Kolkata',
      targetDate: '2027-07-18',
      daysPerWeek: 6,
      dailyMinutes: 90,
      intensity: 'normal',
      examWindows: [
        {
          id: 'exam-midsem-2027',
          label: 'Mid-semester exams',
          startDate: '2027-02-15',
          endDate: '2027-02-22',
          weeklyMinutesCap: 120,
        },
      ],
      updatedAt: '2026-12-20T12:00:00.000Z',
    }),
    [V2_STORAGE_KEYS.scheduleState]: JSON.stringify({
      pinnedSessions: [
        {
          sessionKey: 'sess_2026-12-21_arrays',
          date: '2026-12-21',
          taskIds: ['tsk.dsa.prefix-sums.implement'],
          reason: 'Locked before travel.',
        },
      ],
      manualSkips: [
        {
          itemId: 'tsk.lang.first-program.stretch',
          action: 'defer',
          originalDate: '2026-12-22',
          deferredToDate: '2026-12-27',
          reason: 'Lab deadline.',
          updatedAt: '2026-12-20T12:05:00.000Z',
        },
      ],
      completedSessionKeys: ['sess_2026-12-20_intro'],
      lastRecomputedAt: '2026-12-20T12:10:00.000Z',
    }),
    [V2_STORAGE_KEYS.modules]: JSON.stringify({
      'm-dsa-arrays': {
        moduleId: 'm-dsa-arrays',
        status: 'in_progress',
        completedSteps: ['step-1-learn', 'step-2-understand'],
        evidenceNote: 'Verified prefix sum bounds on LeetCode 303.',
        timeSpentMinutes: 45,
        lastStudiedAt: '2026-12-20T10:30:00.000Z',
        updatedAt: '2026-12-20T10:30:00.000Z',
      },
      'pattern-sliding-window': {
        moduleId: 'pattern-sliding-window',
        status: 'mastered',
        completedSteps: ['step-1-learn', 'step-4-practise', 'step-6-revise'],
        evidenceNote: 'Solved core fixed and variable window problems independently.',
        timeSpentMinutes: 90,
        lastStudiedAt: '2026-12-20T11:30:00.000Z',
        updatedAt: '2026-12-20T11:30:00.000Z',
      },
    }),
    [V2_STORAGE_KEYS.lessons]: JSON.stringify({
      'les.dsa.prefix-sums': {
        lessonId: 'les.dsa.prefix-sums',
        state: 'completed',
        timeSpentMinutes: 45,
        notes: 'Use half-open [l, r) bounds.',
        startedAt: '2026-12-20T10:00:00.000Z',
        completedAt: '2026-12-20T10:45:00.000Z',
        selfRating: 'confident',
        updatedAt: '2026-12-20T10:45:00.000Z',
      },
    }),
    [V2_STORAGE_KEYS.tasks]: JSON.stringify({
      'tsk.dsa.prefix-sums.implement': {
        taskId: 'tsk.dsa.prefix-sums.implement',
        lessonId: 'les.dsa.prefix-sums',
        status: 'completed',
        evidenceText: 'Implemented static range query helper with empty check.',
        evidenceUrl: 'https://github.com/example/dsa/commit/def456',
        completedAt: '2026-12-20T10:40:00.000Z',
        updatedAt: '2026-12-20T10:40:00.000Z',
      },
    }),
    [V2_STORAGE_KEYS.problemAttempts]: JSON.stringify([
      {
        id: 'att_001',
        problemId: 'leetcode:two-sum',
        attemptedAt: '2026-12-20T11:00:00.000Z',
        status: 'solved_independent',
        confidence: 'confident',
        explanationNote: 'Single pass hash map checking complement before insert.',
        complexityNote: 'O(n) time, O(n) extra space.',
        edgeCasesTested: true,
        durationMinutes: 18,
        nextRevisitAt: '2026-12-27T00:00:00.000Z',
      },
    ]),
    [V2_STORAGE_KEYS.mastery]: JSON.stringify({
      'obj.dsa.arrays-prefix-hashing': {
        objectiveId: 'obj.dsa.arrays-prefix-hashing',
        status: 'mastered',
        evidenceLessonIds: ['les.dsa.prefix-sums', 'P2-D04'],
        verifiedAttemptCount: 2,
        lastVerifiedAt: '2026-12-20T11:30:00.000Z',
      },
      'obj.lang.program-execution': {
        objectiveId: 'obj.lang.program-execution',
        status: 'evidence_logged',
        evidenceLessonIds: ['P0-D01'],
        verifiedAttemptCount: 0,
        lastVerifiedAt: null,
      },
    }),
    [v2ProjectExtensionKey('PROJ-A')]: JSON.stringify({
      projectId: 'PROJ-A',
      deployedDemoUrl: 'https://task-api-demo.example.com',
      diagramSummary: 'Client -> FastAPI -> SQLAlchemy -> PostgreSQL',
      testSuiteSummary: '24 pytest integration tests passing in CI.',
      resumeBullets: ['Built owner-scoped REST API with PostgreSQL and 24 integration tests.'],
      updatedAt: '2026-12-20T11:45:00.000Z',
    }),
    [V2_STORAGE_KEYS.notebook]: JSON.stringify({ 'unit-arrays': { pinned: true, updated: 1 } }),
    [V2_STORAGE_KEYS.practice]: JSON.stringify({ 'backend-w1:0': true }),
    [V2_STORAGE_KEYS.careerPrep]: JSON.stringify({
      starStories: [
        {
          id: 'star_001',
          title: 'Eliminated duplicate query latency',
          situation: 'List endpoint timed out under seed load.',
          task: 'Reduce p95 response time without changing API contract.',
          action: 'Added composite index and eliminated N+1 ORM load.',
          result: 'Cut p95 latency from 680ms to 42ms on local benchmark.',
          linkedObjectiveIds: ['obj.db.transactions-indexes'],
          linkedProjectIds: ['PROJ-A'],
          updatedAt: '2026-12-20T11:50:00.000Z',
        },
      ],
      mockInterviews: [
        {
          id: 'mock_001',
          date: '2026-12-19',
          kind: 'dsa',
          interviewerType: 'self_timed',
          rubricScores: {
            clarification: 2,
            correctness: 2,
            complexity: 1,
            edge_cases: 0,
          },
          notes: 'Forgot duplicate element boundary initially.',
          actionItems: ['Trace duplicate input before coding.'],
          durationMinutes: 45,
        },
      ],
      resumeChecklist: [
        {
          id: 'res_001',
          label: 'Include reproducible README link for PROJ-A',
          completed: true,
          evidenceRef: 'PROJ-A',
          updatedAt: '2026-12-20T11:55:00.000Z',
        },
      ],
      extendedApplicationFields: {
        app_1733425000000: {
          applicationId: 'app_1733425000000',
          followUpDate: '2026-12-28',
          resumeVersionLabel: 'sde-intern-v2',
          updatedAt: '2026-12-20T11:59:00.000Z',
        },
      },
    }),
  };
  return {
    ...baseV1,
    format_version: 2,
    v2_records: v2Records,
    ...overrides,
  };
}

describe('frozen v1 backup fixtures compatibility', () => {
  it.each(Object.entries(V1_BACKUP_FIXTURES))(
    'fixture %s parses with parseStudyBackup and parseAdditiveBackupContract as v1',
    (_name, source) => {
      const legacyParsed = parseStudyBackup(source);
      const additiveParsed = parseAdditiveBackupContract(source);
      expect(additiveParsed.formatVersion).toBe(1);
      expect(additiveParsed.v2Records).toEqual({});
      expect(additiveParsed.localRecords).toEqual(legacyParsed);
    }
  );

  it('round-trips fresh workspace fixture via restoreStudyBackup', () => {
    storage.setItem('theme', 'dark');
    restoreStudyBackup(V1_FRESH_WORKSPACE_BACKUP, storage);
    const restoredProfile = JSON.parse(storage.getItem(`${prefix}profile`)!);
    expect(restoredProfile.active_day_index).toBe(1);
    expect(restoredProfile.user_id).toBe('local_user');
    expect(storage.getItem('theme')).toBe('dark');
  });

  it('round-trips mid-P0 fixture with notes, task evidence, and foundation_proj_PROJ-A intact', () => {
    const bundle = JSON.parse(V1_MID_P0_BACKUP);
    storage.setItem('theme', 'light');
    storage.setItem('gradient_workspace_other_foundation_career_os_local_user_profile', 'keep');

    restoreStudyBackup(V1_MID_P0_BACKUP, storage);

    expect(storage.getItem(`${prefix}day_P0-D01`)).toBe(bundle.local_records[`${prefix}day_P0-D01`]);
    expect(storage.getItem(`${prefix}tasks_P0-D01`)).toBe(bundle.local_records[`${prefix}tasks_P0-D01`]);
    expect(storage.getItem(`${prefix}day_P0-D02`)).toBe(bundle.local_records[`${prefix}day_P0-D02`]);
    expect(storage.getItem('foundation_proj_PROJ-A')).toBe(bundle.local_records['foundation_proj_PROJ-A']);
    expect(JSON.parse(storage.getItem(`${prefix}day_P0-D02`)!).notes).toContain('initialize local ints');
    expect(JSON.parse(storage.getItem('foundation_proj_PROJ-A')!).milestones.A0).toBe(true);
    expect(storage.getItem('gradient_workspace_other_foundation_career_os_local_user_profile')).toBe('keep');
  });

  it('round-trips completed P0 + partial P2 fixture with reviews (mistake_tag), gate_P0, and applications', () => {
    const bundle = JSON.parse(V1_COMPLETED_P0_PARTIAL_P2_BACKUP);
    restoreStudyBackup(V1_COMPLETED_P0_PARTIAL_P2_BACKUP, storage);

    const reviews = JSON.parse(storage.getItem(`${prefix}reviews`)!);
    expect(reviews).toHaveLength(2);
    expect(reviews[1].mistake_tag).toBe('implicit_int_truncation');

    const gate = JSON.parse(storage.getItem(`${prefix}gate_P0`)!);
    expect(gate.passed).toBe(true);
    expect(gate.phase_id).toBe('P0');
    expect(gate.score_json['p0-r1']).toBe(30);

    const apps = JSON.parse(storage.getItem(`${prefix}applications`)!);
    expect(apps).toHaveLength(2);
    expect(apps[0].company).toBe('Atlassian');
    expect(storage.getItem(`${prefix}day_P2-D01`)).toBe(bundle.local_records[`${prefix}day_P2-D01`]);
    expect(storage.getItem(`${prefix}tasks_P2-D01`)).toBe(bundle.local_records[`${prefix}tasks_P2-D01`]);
  });

  it('preserves historical/unknown legacy IDs (P9-D99, P9-D99-T01, gate_P9) verbatim', () => {
    const bundle = JSON.parse(V1_HISTORICAL_UNKNOWN_IDS_BACKUP);
    const parsed = parseStudyBackup(V1_HISTORICAL_UNKNOWN_IDS_BACKUP);
    expect(parsed[`${prefix}day_P9-D99`]).toBe(bundle.local_records[`${prefix}day_P9-D99`]);
    expect(parsed[`${prefix}tasks_P9-D99`]).toBe(bundle.local_records[`${prefix}tasks_P9-D99`]);
    expect(parsed[`${prefix}gate_P9`]).toBe(bundle.local_records[`${prefix}gate_P9`]);

    restoreStudyBackup(V1_HISTORICAL_UNKNOWN_IDS_BACKUP, storage);
    expect(JSON.parse(storage.getItem(`${prefix}tasks_P9-D99`)!)['P9-D99-T01'].evidence_text).toContain(
      'never be dropped'
    );
  });
});

describe('cross-tab workspace storage event recognition for V2 keys', () => {
  const allV2Keys = [...V2_SINGLETON_KEYS, v2ProjectExtensionKey('PROJ-A')];

  it.each([null, 'account-a'])('recognizes all V2_STORAGE_KEYS in workspace %s', account => {
    initializeWorkspace(account);
    for (const key of allV2Keys) {
      expect(key.startsWith('foundation_v2_')).toBe(true);
      expect(isWorkspaceStorageEventKey(workspaceStorageKey(key))).toBe(true);
    }
  });

  it('ignores foreign account V2 writes and rejects guest V2 writes while signed in', () => {
    initializeWorkspace('account-a');
    for (const key of allV2Keys) {
      expect(isWorkspaceStorageEventKey(`gradient_workspace_account-b_${key}`)).toBe(false);
      expect(isWorkspaceStorageEventKey(key)).toBe(false);
    }
    initializeWorkspace(null);
    for (const key of allV2Keys) {
      expect(isWorkspaceStorageEventKey(`gradient_workspace_account-a_${key}`)).toBe(false);
    }
  });
});

describe('additive v2 backup contract validator', () => {
  it('accepts a full valid v2 bundle and preserves legacy and v2 raw records separately', () => {
    const bundle = buildValidV2Bundle();
    const source = JSON.stringify(bundle);
    expect(BackupBundleV2Schema.safeParse(bundle).success).toBe(true);

    const parsed = parseAdditiveBackupContract(source);
    expect(parsed.formatVersion).toBe(2);
    expect(parsed.localRecords['foundation_proj_PROJ-A']).toBe(bundle.local_records['foundation_proj_PROJ-A']);
    expect(parsed.v2Records[v2ProjectExtensionKey('PROJ-A')]).toBe(bundle.v2_records[v2ProjectExtensionKey('PROJ-A')]);
    expect(parsed.v2Records[V2_STORAGE_KEYS.preferences]).toBe(bundle.v2_records[V2_STORAGE_KEYS.preferences]);
    expect(parsed.v2Records[V2_STORAGE_KEYS.practice]).toBe(bundle.v2_records[V2_STORAGE_KEYS.practice]);
    expect(parsed.v2Records[V2_STORAGE_KEYS.mastery]).toBe(bundle.v2_records[V2_STORAGE_KEYS.mastery]);
  });

  it('accepts per-weekday dailyMinutes map in preferences', () => {
    const bundle = buildValidV2Bundle();
    const prefs = JSON.parse(bundle.v2_records[V2_STORAGE_KEYS.preferences]);
    prefs.dailyMinutes = { mon: 90, tue: 90, wed: 60, thu: 90, fri: 60, sat: 120, sun: 0 };
    bundle.v2_records[V2_STORAGE_KEYS.preferences] = JSON.stringify(prefs);
    expect(() => parseAdditiveBackupContract(JSON.stringify(bundle))).not.toThrow();
  });

  it('rejects { ...v1Bundle, format_version: 2 } without v2_records (preserving study-backup.test.ts:45)', () => {
    const v1 = JSON.parse(V1_MID_P0_BACKUP);
    const invalidV2 = JSON.stringify({ ...v1, format_version: 2 });
    expect(() => parseStudyBackup(invalidV2)).toThrow();
    expect(() => parseAdditiveBackupContract(invalidV2)).toThrow(/v2_records/);
  });

  it('rejects unsupported versions, malformed JSON, and oversized backups', () => {
    const v1 = JSON.parse(V1_FRESH_WORKSPACE_BACKUP);
    for (const version of [0, 3, '2', null]) {
      expect(() => parseAdditiveBackupContract(JSON.stringify({ ...v1, format_version: version }))).toThrow();
    }
    expect(() => parseAdditiveBackupContract('not json')).toThrow();
    const oversized = JSON.stringify({ ...v1, pad: 'a'.repeat(MAX_ADDITIVE_BACKUP_BYTES) });
    expect(() => parseAdditiveBackupContract(oversized)).toThrow(/5 MB/);
  });

  it('rejects auth/secret keys and secret-shaped tokens while allowing benign study prose', () => {
    for (const forbiddenKey of [
      'gradient_verified_workspace',
      'sb-proj-auth-token',
      'foundation_v2_access_token',
      'foundation_v2_api_key',
      'gradient_workspace_acc1_foundation_v2_preferences',
      'foundation_v2_unknown',
      'foundation_v2_project_ext_bad/id',
    ]) {
      expect(allowedV2StorageKey(forbiddenKey)).toBe(false);
    }

    const base = buildValidV2Bundle();
    for (const secretKey of ['gradient_verified_workspace', 'sb-xyz-auth-token', 'foundation_v2_api_key']) {
      const bad = buildValidV2Bundle();
      bad.v2_records[secretKey] = JSON.stringify({ value: 'nope' });
      expect(() => parseAdditiveBackupContract(JSON.stringify(bad))).toThrow(/secret|unsupported/i);
    }

    const nestedSecret = buildValidV2Bundle();
    nestedSecret.v2_records[V2_STORAGE_KEYS.preferences] = JSON.stringify({
      ...JSON.parse(base.v2_records[V2_STORAGE_KEYS.preferences]),
      access_token: 'fake-token',
    });
    expect(() => parseAdditiveBackupContract(JSON.stringify(nestedSecret))).toThrow(/secret/i);

    const secretValues = [
      'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIn0.dozjgNryP4J3jVmNHl0w5N_XgL0n3I9PlFUP0THsR8U',
      'sk-abcdefghijklmnopqrstuvwxyz123456',
      'sb_secret_abcdefghijklmnop12345',
      '-----BEGIN PRIVATE KEY-----\nMIIE...',
      'Bearer abcdefghijklmnopqrstuvwxyz123456',
    ];
    for (const token of secretValues) {
      const bad = buildValidV2Bundle();
      const lessons = JSON.parse(bad.v2_records[V2_STORAGE_KEYS.lessons]);
      lessons['les.dsa.prefix-sums'].notes = token;
      bad.v2_records[V2_STORAGE_KEYS.lessons] = JSON.stringify(lessons);
      expect(() => parseAdditiveBackupContract(JSON.stringify(bad))).toThrow(/secret/i);
    }

    // Benign CS notes must NOT be falsely rejected.
    const benign = buildValidV2Bundle();
    const lessons = JSON.parse(benign.v2_records[V2_STORAGE_KEYS.lessons]);
    lessons['les.dsa.prefix-sums'].notes = 'Always store hashed password digests and rotate api_key in a vault.';
    benign.v2_records[V2_STORAGE_KEYS.lessons] = JSON.stringify(lessons);
    expect(() => parseAdditiveBackupContract(JSON.stringify(benign))).not.toThrow();

    // Circular objects do not overflow containsForbiddenSecretKeyOrValue.
    const cyclic: Record<string, unknown> = { note: 'safe' };
    cyclic.self = cyclic;
    expect(containsForbiddenSecretKeyOrValue(cyclic)).toBe(false);
    cyclic.refreshToken = 'leak';
    expect(containsForbiddenSecretKeyOrValue(cyclic)).toBe(true);
  });

  it('rejects mismatched key/record identities across problemId, lessonId, taskId, objectiveId, projectId, and applicationId', () => {
    const cases: Array<[string, (bundle: ReturnType<typeof buildValidV2Bundle>) => void]> = [
      ['invalid problemId format', b => {
        const list = JSON.parse(b.v2_records[V2_STORAGE_KEYS.problemAttempts]);
        list[0].problemId = 'leetcode-two-sum';
        b.v2_records[V2_STORAGE_KEYS.problemAttempts] = JSON.stringify(list);
      }],
      ['uppercase problemId', b => {
        const list = JSON.parse(b.v2_records[V2_STORAGE_KEYS.problemAttempts]);
        list[0].problemId = 'LeetCode:TwoSum';
        b.v2_records[V2_STORAGE_KEYS.problemAttempts] = JSON.stringify(list);
      }],
      ['duplicate attempt id', b => {
        const list = JSON.parse(b.v2_records[V2_STORAGE_KEYS.problemAttempts]);
        list.push({ ...list[0] });
        b.v2_records[V2_STORAGE_KEYS.problemAttempts] = JSON.stringify(list);
      }],
      ['non-array problem attempts', b => {
        b.v2_records[V2_STORAGE_KEYS.problemAttempts] = JSON.stringify({ 'leetcode:two-sum': {} });
      }],
      ['mismatched lessonId key vs record', b => {
        const lessons = JSON.parse(b.v2_records[V2_STORAGE_KEYS.lessons]);
        lessons['les.dsa.binary-search'] = lessons['les.dsa.prefix-sums'];
        b.v2_records[V2_STORAGE_KEYS.lessons] = JSON.stringify(lessons);
      }],
      ['legacy P0-D01 placed in v2 lessons', b => {
        const lessons = JSON.parse(b.v2_records[V2_STORAGE_KEYS.lessons]);
        lessons['P0-D01'] = { ...lessons['les.dsa.prefix-sums'], lessonId: 'P0-D01' };
        b.v2_records[V2_STORAGE_KEYS.lessons] = JSON.stringify(lessons);
      }],
      ['mismatched taskId key vs record', b => {
        const tasks = JSON.parse(b.v2_records[V2_STORAGE_KEYS.tasks]);
        tasks['tsk.dsa.prefix-sums.recall'] = tasks['tsk.dsa.prefix-sums.implement'];
        b.v2_records[V2_STORAGE_KEYS.tasks] = JSON.stringify(tasks);
      }],
      ['legacy P0-D01-T01 placed in v2 tasks', b => {
        const tasks = JSON.parse(b.v2_records[V2_STORAGE_KEYS.tasks]);
        tasks['P0-D01-T01'] = { ...tasks['tsk.dsa.prefix-sums.implement'], taskId: 'P0-D01-T01' };
        b.v2_records[V2_STORAGE_KEYS.tasks] = JSON.stringify(tasks);
      }],
      ['mismatched objectiveId key vs record', b => {
        const mastery = JSON.parse(b.v2_records[V2_STORAGE_KEYS.mastery]);
        mastery['obj.dsa.binary-search'] = mastery['obj.dsa.arrays-prefix-hashing'];
        b.v2_records[V2_STORAGE_KEYS.mastery] = JSON.stringify(mastery);
      }],
      ['mismatched projectId key vs record', b => {
        const ext = JSON.parse(b.v2_records[v2ProjectExtensionKey('PROJ-A')]);
        ext.projectId = 'PROJ-B';
        b.v2_records[v2ProjectExtensionKey('PROJ-A')] = JSON.stringify(ext);
      }],
      ['mismatched extendedApplicationFields key vs applicationId', b => {
        const career = JSON.parse(b.v2_records[V2_STORAGE_KEYS.careerPrep]);
        career.extendedApplicationFields.app_other = career.extendedApplicationFields.app_1733425000000;
        b.v2_records[V2_STORAGE_KEYS.careerPrep] = JSON.stringify(career);
      }],
    ];

    for (const [label, mutate] of cases) {
      const bundle = buildValidV2Bundle();
      mutate(bundle);
      expect(() => parseAdditiveBackupContract(JSON.stringify(bundle)), label).toThrow();
    }
  });

  it('rejects invalid preferences, exam ranges, mastery shortcuts, interview scores, and unsafe URLs', () => {
    const cases: Array<[string, (bundle: ReturnType<typeof buildValidV2Bundle>) => void]> = [
      ['targetDate before startDate', b => {
        const prefs = JSON.parse(b.v2_records[V2_STORAGE_KEYS.preferences]);
        prefs.targetDate = '2026-12-01';
        b.v2_records[V2_STORAGE_KEYS.preferences] = JSON.stringify(prefs);
      }],
      ['exam endDate before startDate', b => {
        const prefs = JSON.parse(b.v2_records[V2_STORAGE_KEYS.preferences]);
        prefs.examWindows[0].endDate = '2027-02-10';
        b.v2_records[V2_STORAGE_KEYS.preferences] = JSON.stringify(prefs);
      }],
      ['invalid calendar date 2026-02-30', b => {
        const prefs = JSON.parse(b.v2_records[V2_STORAGE_KEYS.preferences]);
        prefs.examWindows[0].endDate = '2026-02-30';
        b.v2_records[V2_STORAGE_KEYS.preferences] = JSON.stringify(prefs);
      }],
      ['duplicate exam window id', b => {
        const prefs = JSON.parse(b.v2_records[V2_STORAGE_KEYS.preferences]);
        prefs.examWindows.push({ ...prefs.examWindows[0] });
        b.v2_records[V2_STORAGE_KEYS.preferences] = JSON.stringify(prefs);
      }],
      ['daysPerWeek out of range', b => {
        const prefs = JSON.parse(b.v2_records[V2_STORAGE_KEYS.preferences]);
        prefs.daysPerWeek = 8;
        b.v2_records[V2_STORAGE_KEYS.preferences] = JSON.stringify(prefs);
      }],
      ['invalid dailyMinutes preset', b => {
        const prefs = JSON.parse(b.v2_records[V2_STORAGE_KEYS.preferences]);
        prefs.dailyMinutes = 75;
        b.v2_records[V2_STORAGE_KEYS.preferences] = JSON.stringify(prefs);
      }],
      ['all-zero weekday minutes map', b => {
        const prefs = JSON.parse(b.v2_records[V2_STORAGE_KEYS.preferences]);
        prefs.dailyMinutes = { mon: 0, sun: 0 };
        b.v2_records[V2_STORAGE_KEYS.preferences] = JSON.stringify(prefs);
      }],
      ['invalid timezone', b => {
        const prefs = JSON.parse(b.v2_records[V2_STORAGE_KEYS.preferences]);
        prefs.timezone = 'Mars/Olympus';
        b.v2_records[V2_STORAGE_KEYS.preferences] = JSON.stringify(prefs);
      }],
      ['mastered objective without verified attempts', b => {
        const mastery = JSON.parse(b.v2_records[V2_STORAGE_KEYS.mastery]);
        mastery['obj.dsa.arrays-prefix-hashing'].verifiedAttemptCount = 0;
        b.v2_records[V2_STORAGE_KEYS.mastery] = JSON.stringify(mastery);
      }],
      ['mastered objective without lastVerifiedAt', b => {
        const mastery = JSON.parse(b.v2_records[V2_STORAGE_KEYS.mastery]);
        mastery['obj.dsa.arrays-prefix-hashing'].lastVerifiedAt = null;
        b.v2_records[V2_STORAGE_KEYS.mastery] = JSON.stringify(mastery);
      }],
      ['evidence_logged objective with no evidence', b => {
        const mastery = JSON.parse(b.v2_records[V2_STORAGE_KEYS.mastery]);
        mastery['obj.lang.program-execution'].evidenceLessonIds = [];
        b.v2_records[V2_STORAGE_KEYS.mastery] = JSON.stringify(mastery);
      }],
      ['mock interview rubric score above 2', b => {
        const career = JSON.parse(b.v2_records[V2_STORAGE_KEYS.careerPrep]);
        career.mockInterviews[0].rubricScores.correctness = 3;
        b.v2_records[V2_STORAGE_KEYS.careerPrep] = JSON.stringify(career);
      }],
      ['deferral date before originalDate', b => {
        const state = JSON.parse(b.v2_records[V2_STORAGE_KEYS.scheduleState]);
        state.manualSkips[0].deferredToDate = '2026-12-20';
        b.v2_records[V2_STORAGE_KEYS.scheduleState] = JSON.stringify(state);
      }],
      ['duplicate completedSessionKeys', b => {
        const state = JSON.parse(b.v2_records[V2_STORAGE_KEYS.scheduleState]);
        state.completedSessionKeys.push(state.completedSessionKeys[0]);
        b.v2_records[V2_STORAGE_KEYS.scheduleState] = JSON.stringify(state);
      }],
      ['non-https deployedDemoUrl', b => {
        const ext = JSON.parse(b.v2_records[v2ProjectExtensionKey('PROJ-A')]);
        ext.deployedDemoUrl = 'javascript:alert(1)';
        b.v2_records[v2ProjectExtensionKey('PROJ-A')] = JSON.stringify(ext);
      }],
      ['non-https task evidenceUrl', b => {
        const tasks = JSON.parse(b.v2_records[V2_STORAGE_KEYS.tasks]);
        tasks['tsk.dsa.prefix-sums.implement'].evidenceUrl = 'http://example.com/insecure';
        b.v2_records[V2_STORAGE_KEYS.tasks] = JSON.stringify(tasks);
      }],
      ['invalid module key format', b => {
        const modules = JSON.parse(b.v2_records[V2_STORAGE_KEYS.modules]);
        modules['invalid_module_key'] = { ...modules['m-dsa-arrays'], moduleId: 'invalid_module_key' };
        b.v2_records[V2_STORAGE_KEYS.modules] = JSON.stringify(modules);
      }],
      ['mismatched moduleId vs key', b => {
        const modules = JSON.parse(b.v2_records[V2_STORAGE_KEYS.modules]);
        modules['m-dsa-arrays'].moduleId = 'm-dsa-other';
        b.v2_records[V2_STORAGE_KEYS.modules] = JSON.stringify(modules);
      }],
      ['mastered module without completedSteps or evidenceNote', b => {
        const modules = JSON.parse(b.v2_records[V2_STORAGE_KEYS.modules]);
        modules['pattern-sliding-window'].completedSteps = [];
        modules['pattern-sliding-window'].evidenceNote = '   ';
        b.v2_records[V2_STORAGE_KEYS.modules] = JSON.stringify(modules);
      }],
    ];

    for (const [label, mutate] of cases) {
      const bundle = buildValidV2Bundle();
      mutate(bundle);
      expect(() => parseAdditiveBackupContract(JSON.stringify(bundle)), label).toThrow();
    }
  });
});

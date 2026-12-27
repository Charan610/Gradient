import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { initializeWorkspace, workspaceStorageKey } from '@/lib/account/workspace';
import { V2_STORAGE_KEYS, parseAdditiveBackupContract, v2ProjectExtensionKey } from '@/lib/curriculum/storage-contract';
import {
  ProgressRepository,
  V2_REVISION_INTERVAL_DAYS,
  deriveProblemStates,
  getApplications,
  getBridgedProjectState,
  getPhaseProgress,
  getProjectProgress,
  getReviews,
  getUnifiedProblemStatus,
  getUnifiedRevisionQueue,
  getUserProfile,
  getV2CareerPrep,
  getV2LessonsProgress,
  getV2MasteryMap,
  getV2ModulesProgress,
  getV2Preferences,
  getV2ProblemAttempts,
  getV2ProjectExtension,
  getV2ScheduleState,
  getV2TasksProgress,
  markScheduleSessionComplete,
  normalizeV2Preferences,
  pinScheduleSession,
  deferOrSkipScheduleItem,
  recordProblemAttempt,
  saveApplication,
  saveProjectProgress,
  saveReview,
  saveUserProfile,
  saveV2CareerPrep,
  saveV2LessonProgress,
  saveV2MasteryRecord,
  saveV2ModuleProgress,
  saveV2Preferences,
  saveV2ProjectExtension,
  saveV2ScheduleState,
  saveV2TaskProgress,
  toggleModuleStep,
} from '@/lib/db/progress-repository';
import {
  assertNoPendingStudyRestore,
  hasPendingStudyRestore,
  recoverStudyRestore,
  studyRestoreJournalKey,
} from '@/lib/db/restore-recovery';
import {
  parseStudyBackup,
  restoreStudyBackup,
  summarizeStudyBackup,
} from '@/lib/db/study-backup';
import { LEARNING_DAYS } from '@/lib/db/curriculum-data';
import {
  exportRecoveryBackupSafely,
  getBackupSummaryCounts,
} from '@/lib/db/backup-tools';

let entries: Map<string, string>;
let storage: Storage;

beforeEach(() => {
  initializeWorkspace(null);
  entries = new Map();
  storage = {
    get length() {
      return entries.size;
    },
    key: index => [...entries.keys()][index] ?? null,
    getItem: key => entries.get(key) ?? null,
    setItem: (key, value) => {
      entries.set(key, value);
    },
    removeItem: key => {
      entries.delete(key);
    },
    clear: () => {
      entries.clear();
    },
  };
  vi.stubGlobal('localStorage', storage);
});

afterEach(() => {
  initializeWorkspace(null);
  vi.unstubAllGlobals();
});

describe('V2 repository CRUD, normalization & workspace scoping', () => {
  it('normalizes path and backend aliases and persists preferences per workspace', async () => {
    const normalized = normalizeV2Preferences({
      activePath: 'internship-7m',
      backend: 'python_fastapi',
      language: 'cpp',
      startDate: '2026-12-21',
      timezone: 'Asia/Kolkata',
    });
    expect(normalized.activePath).toBe('internship-30w');
    expect(normalized.backend).toBe('fastapi');

    initializeWorkspace('acct-a');
    const savedA = await saveV2Preferences({
      activePath: 'placements',
      backend: 'java_spring',
      language: 'java',
      startDate: '2026-12-21',
      timezone: 'Asia/Kolkata',
      dailyMinutes: { mon: 90, tue: 90, wed: 60, thu: 90, fri: 60, sat: 120, sun: 0 },
    });
    expect(savedA.activePath).toBe('placement');
    expect(savedA.backend).toBe('spring');
    expect(storage.getItem('gradient_workspace_acct-a_foundation_v2_preferences')).not.toBeNull();
    expect(storage.getItem(V2_STORAGE_KEYS.preferences)).toBeNull();

    initializeWorkspace('acct-b');
    const defaultB = await getV2Preferences();
    expect(defaultB.activePath).toBe('foundations');
    expect(defaultB.backend).toBe('fastapi');

    initializeWorkspace('acct-a');
    const loadedA = await getV2Preferences();
    expect(loadedA.activePath).toBe('placement');
    expect(loadedA.backend).toBe('spring');
  });

  it('supports schedule state pin, skip/defer, and complete session operations', async () => {
    await saveV2ScheduleState({ lastRecomputedAt: '2026-12-21T08:00:00.000Z' });
    await pinScheduleSession({
      sessionKey: 'sess-1',
      date: '2026-12-22',
      taskIds: ['tsk.dsa.arrays.implement'],
      reason: 'Focus block',
    });
    await deferOrSkipScheduleItem({
      itemId: 'tsk.dsa.arrays.stretch',
      action: 'defer',
      originalDate: '2026-12-22',
      deferredToDate: '2026-12-24',
      reason: 'Midterm prep',
    });
    await markScheduleSessionComplete('sess-1', true);
    await markScheduleSessionComplete('sess-1', true); // idempotent

    const state = await getV2ScheduleState();
    expect(state.pinnedSessions).toHaveLength(1);
    expect(state.manualSkips).toHaveLength(1);
    expect(state.completedSessionKeys).toEqual(['sess-1']);
  });

  it('supports v2 lessons, tasks, mastery, and career prep including eligibilityChecklist', async () => {
    await saveV2LessonProgress({
      lessonId: 'les.dsa.prefix-sums',
      state: 'completed',
      timeSpentMinutes: 45,
      notes: 'Use half-open bounds.',
      completedAt: '2026-12-21T09:00:00.000Z',
      selfRating: 'confident',
    });
    await saveV2TaskProgress({
      taskId: 'tsk.dsa.prefix-sums.implement',
      lessonId: 'les.dsa.prefix-sums',
      status: 'completed',
      evidenceText: 'Implemented static range sum.',
      evidenceUrl: 'https://github.com/example/repo/commit/abc123',
    });
    await saveV2MasteryRecord({
      objectiveId: 'obj.dsa.arrays-prefix-hashing',
      status: 'mastered',
      evidenceLessonIds: ['les.dsa.prefix-sums'],
      verifiedAttemptCount: 2,
      lastVerifiedAt: '2026-12-21T09:30:00.000Z',
    });
    await saveV2CareerPrep({
      starStories: [
        {
          id: 'star_1',
          title: 'Query Optimization',
          situation: 'Slow endpoint',
          task: 'Cut p95',
          action: 'Added composite index',
          result: 'Reduced p95 from 500ms to 40ms',
          linkedObjectiveIds: ['obj.db.transactions-indexes'],
          linkedProjectIds: ['PROJ-A'],
          updatedAt: '2026-12-21T10:00:00.000Z',
        },
      ],
      mockInterviews: [
        {
          id: 'mock_1',
          date: '2026-12-21',
          kind: 'dsa',
          interviewerType: 'self_timed',
          rubricScores: { clarity: 2, correctness: 2, complexity: 1, edge_cases: 2 },
          notes: 'Solid dry run',
          actionItems: ['Check empty array first'],
          durationMinutes: 45,
        },
      ],
      resumeChecklist: [
        {
          id: 'res_1',
          label: 'Add deployed demo link',
          completed: true,
          updatedAt: '2026-12-21T10:00:00.000Z',
        },
      ],
      eligibilityChecklist: [
        {
          id: 'batch_2028',
          label: 'Verified 2028 graduation batch eligibility',
          completed: true,
          updatedAt: '2026-12-21T10:05:00.000Z',
        },
      ],
    });

    expect((await getV2LessonsProgress())['les.dsa.prefix-sums'].state).toBe('completed');
    expect((await getV2TasksProgress())['tsk.dsa.prefix-sums.implement'].status).toBe('completed');
    expect((await getV2MasteryMap())['obj.dsa.arrays-prefix-hashing'].status).toBe('mastered');

    const career = await getV2CareerPrep();
    expect(career.starStories).toHaveLength(1);
    expect(career.mockInterviews).toHaveLength(1);
    expect(career.resumeChecklist.map(i => i.id)).toEqual(['res_1']);
    expect(career.eligibilityChecklist).toHaveLength(1);
    expect(career.eligibilityChecklist[0].completed).toBe(true);
  });

  it('preserves v1 wrapper APIs cleanly alongside v2 storage', async () => {
    await saveUserProfile({ alias: 'Ada' });
    expect((await getUserProfile()).alias).toBe('Ada');
    await saveReview('local_user', 'P0.01', 'What is a linker?', 'Resolves symbols.', 1);
    expect(await getReviews()).toHaveLength(1);
    await saveApplication('local_user', {
      company: 'Acme',
      role: 'SDE Intern',
      location: 'Remote',
      kind: 'internship',
      status: 'saved',
    });
    expect(await getApplications()).toHaveLength(1);
    const phase = await getPhaseProgress('P0');
    expect(phase.phaseId).toBe('P0');
    expect(phase.totalDays).toBeGreaterThan(0);
  });
});

describe('Validation & anti-shortcut guardrails', () => {
  it('rejects shortcutting mastery/module completion, unsafe URLs, invalid rubric scores, and secrets', async () => {
    await expect(
      saveV2MasteryRecord({
        objectiveId: 'obj.dsa.arrays-prefix-hashing',
        status: 'mastered',
        evidenceLessonIds: ['les.dsa.prefix-sums'],
        verifiedAttemptCount: 0,
        lastVerifiedAt: null,
      })
    ).rejects.toThrow();

    await expect(
      saveV2MasteryRecord({
        objectiveId: 'obj.dsa.arrays-prefix-hashing',
        status: 'evidence_logged',
        evidenceLessonIds: [],
        verifiedAttemptCount: 0,
        lastVerifiedAt: null,
      })
    ).rejects.toThrow();

    // Module cannot be evidence_logged or mastered without completedSteps or evidenceNote
    await expect(
      saveV2ModuleProgress({
        moduleId: 'm-arrays',
        status: 'evidence_logged',
        completedSteps: [],
        evidenceNote: '   ',
      })
    ).rejects.toThrow();

    await expect(
      saveV2ModuleProgress({
        moduleId: 'm-arrays',
        status: 'mastered',
        completedSteps: [],
      })
    ).rejects.toThrow();

    // Opening/studying a resource note leaves module in in_progress, never auto-completed/mastered
    const studied = await saveV2ModuleProgress({
      moduleId: 'm-arrays',
      status: 'in_progress',
      notes: 'Opened primary article link',
      lastStudiedAt: '2026-12-21T08:00:00.000Z',
    });
    expect(studied.status).toBe('in_progress');

    // Toggling steps tracks progress and downgrades if all steps & evidence are removed
    const stepped = await toggleModuleStep('m-arrays', 'step-learn');
    expect(stepped.completedSteps).toEqual(['step-learn']);
    expect(stepped.status).toBe('in_progress');

    await saveV2ModuleProgress({
      moduleId: 'm-arrays',
      status: 'evidence_logged',
      completedSteps: ['step-learn'],
    });
    const unstepped = await toggleModuleStep('m-arrays', 'step-learn', false);
    expect(unstepped.completedSteps).toEqual([]);
    expect(unstepped.status).toBe('not_started');

    // Non-https URLs rejected
    await expect(
      saveV2TaskProgress({
        taskId: 'tsk.dsa.prefix-sums.implement',
        lessonId: 'les.dsa.prefix-sums',
        status: 'completed',
        evidenceUrl: 'javascript:alert(1)',
      })
    ).rejects.toThrow();

    await expect(
      saveV2ProjectExtension('PROJ-A', {
        deployedDemoUrl: 'http://insecure.example.com',
      })
    ).rejects.toThrow();

    // Mock interview rubric outside 0..2 rejected
    await expect(
      saveV2CareerPrep({
        mockInterviews: [
          {
            id: 'mock_bad',
            date: '2026-12-21',
            kind: 'dsa',
            interviewerType: 'peer',
            rubricScores: { clarity: 3 as 2 },
            notes: 'Invalid score',
            actionItems: [],
            durationMinutes: 30,
          },
        ],
      })
    ).rejects.toThrow();

    // Secret-shaped values rejected
    await expect(
      saveV2LessonProgress({
        lessonId: 'les.dsa.prefix-sums',
        state: 'in_progress',
        timeSpentMinutes: 10,
        notes: 'sk-abcdefghijklmnopqrstuvwxyz123456',
      })
    ).rejects.toThrow(/secret/i);

    // Invalid problem provider_key rejected
    await expect(
      recordProblemAttempt({
        problemId: 'two-sum',
        status: 'attempted',
        confidence: 'needs_work',
      })
    ).rejects.toThrow();
  });
});

describe('Unified 7-state problem derivation & spaced repetition [1, 3, 7, 14, 30]', () => {
  it('derives all 7 problem states from one canonical provider_key without cross-view duplication', async () => {
    const key = 'leetcode:two-sum';

    // 1. not_started
    expect((await getUnifiedProblemStatus(key, '2026-12-20T10:00:00.000Z')).state).toBe(
      'not_started'
    );

    // 2. attempted (+1 day revisit)
    const a1 = await recordProblemAttempt({
      problemId: key,
      attemptedAt: '2026-12-20T10:00:00.000Z',
      status: 'attempted',
      confidence: 'needs_work',
    });
    expect(a1.nextRevisitAt).toBe('2026-12-21T10:00:00.000Z');
    expect((await getUnifiedProblemStatus(key, '2026-12-20T12:00:00.000Z')).state).toBe(
      'attempted'
    );

    // 3. solved_with_help (+1 day revisit)
    const a2 = await recordProblemAttempt({
      problemId: key,
      attemptedAt: '2026-12-21T11:00:00.000Z',
      status: 'solved_with_help',
      confidence: 'ok',
    });
    expect(a2.nextRevisitAt).toBe('2026-12-22T11:00:00.000Z');
    expect((await getUnifiedProblemStatus(key, '2026-12-21T12:00:00.000Z')).state).toBe(
      'solved_with_help'
    );

    // 4. solved_independent with ok (+3 days)
    const a3 = await recordProblemAttempt({
      problemId: key,
      attemptedAt: '2026-12-22T12:00:00.000Z',
      status: 'solved_independent',
      confidence: 'ok',
      explanationNote: 'Use hash map of seen values.',
    });
    expect(a3.nextRevisitAt).toBe('2026-12-25T12:00:00.000Z');
    expect((await getUnifiedProblemStatus(key, '2026-12-23T00:00:00.000Z')).state).toBe(
      'solved_independent'
    );

    // 5. needs_revision once nowIso passes nextRevisitAt
    const dueStatus = await getUnifiedProblemStatus(key, '2026-12-25T12:00:00.000Z');
    expect(dueStatus.state).toBe('needs_revision');
    expect(dueStatus.isRevisionDue).toBe(true);

    // 6. reattempted_independent (streak=2, ok -> +7 days, missing edgeCasesTested keeps it non-mastered)
    const a4 = await recordProblemAttempt({
      problemId: key,
      attemptedAt: '2026-12-25T13:00:00.000Z',
      status: 'reattempted_independent',
      confidence: 'ok',
      explanationNote: 'Hash map lookup before insert.',
      complexityNote: 'O(n) time, O(n) space',
      edgeCasesTested: false,
    });
    expect(a4.nextRevisitAt).toBe('2027-01-01T13:00:00.000Z');
    expect((await getUnifiedProblemStatus(key, '2026-12-26T00:00:00.000Z')).state).toBe(
      'reattempted_independent'
    );

    // 7. mastered (reattempted_independent + confident + explanation + complexity + edgeCasesTested, streak=3 -> +30 days)
    const a5 = await recordProblemAttempt({
      problemId: key,
      attemptedAt: '2027-01-01T14:00:00.000Z',
      status: 'reattempted_independent',
      confidence: 'confident',
      explanationNote: 'Single pass complement lookup.',
      complexityNote: 'O(n) time, O(n) space',
      edgeCasesTested: true,
    });
    expect(a5.nextRevisitAt).toBe('2027-01-31T14:00:00.000Z');
    const masteredStatus = await getUnifiedProblemStatus(key, '2027-01-05T00:00:00.000Z');
    expect(masteredStatus.state).toBe('mastered');

    // Also verify +14 day step on streak=3 with confidence='ok' on another problem
    const alt = 'leetcode:valid-anagram';
    await recordProblemAttempt({
      problemId: alt,
      attemptedAt: '2026-12-20T00:00:00.000Z',
      status: 'solved_independent',
      confidence: 'ok',
    }); // +3d
    await recordProblemAttempt({
      problemId: alt,
      attemptedAt: '2026-12-23T00:00:00.000Z',
      status: 'reattempted_independent',
      confidence: 'ok',
    }); // +7d
    const alt3 = await recordProblemAttempt({
      problemId: alt,
      attemptedAt: '2026-12-30T00:00:00.000Z',
      status: 'reattempted_independent',
      confidence: 'ok',
    }); // +14d
    expect(alt3.nextRevisitAt).toBe('2027-01-13T00:00:00.000Z');

    // Viewing the same problem across pattern, week, search, or course yields the exact same state
    const attempts = await getV2ProblemAttempts();
    const mapFromPatternView = deriveProblemStates(attempts, '2027-01-05T00:00:00.000Z');
    const mapFromWeekView = deriveProblemStates(attempts, '2027-01-05T00:00:00.000Z');
    expect(mapFromPatternView[key]).toEqual(mapFromWeekView[key]);
    expect(attempts.filter(item => item.problemId === key)).toHaveLength(5);
  });
});

describe('Unified revision queue & legacy review isolation', () => {
  it('merges due v2 problems, v2 modules, and legacy ConceptReviews without mutating legacy cadence', async () => {
    await ProgressRepository.updateProfile('local_user', { active_day_index: 5 });
    await ProgressRepository.scheduleReview(
      'local_user',
      'P0.01',
      'What does a linker resolve?',
      'External symbol references across translation units.',
      2
    );
    const reviewsBefore = storage.getItem('foundation_career_os_local_user_reviews');

    // V2 problem due at 2026-12-22
    await recordProblemAttempt({
      problemId: 'leetcode:contains-duplicate',
      attemptedAt: '2026-12-21T08:00:00.000Z',
      status: 'solved_with_help',
      confidence: 'needs_work',
    });
    // V2 problem NOT yet due
    await recordProblemAttempt({
      problemId: 'leetcode:best-time-to-buy-and-sell-stock',
      attemptedAt: '2026-12-23T08:00:00.000Z',
      status: 'solved_independent',
      confidence: 'confident',
    });

    // V2 module due (+1d for in_progress with 1 step -> due 2026-12-22)
    await toggleModuleStep('m-arrays', 'step-learn', {
      completed: true,
      studiedAt: '2026-12-21T08:00:00.000Z',
    });

    const queue = await getUnifiedRevisionQueue('2026-12-24T12:00:00.000Z');
    expect(queue.map(item => item.source)).toContain('v2_problem');
    expect(queue.map(item => item.source)).toContain('v2_module');
    expect(queue.map(item => item.source)).toContain('legacy_concept');

    const problemItem = queue.find(item => item.source === 'v2_problem')!;
    const moduleItem = queue.find(item => item.source === 'v2_module')!;
    const legacyItem = queue.find(item => item.source === 'legacy_concept')!;

    expect(problemItem.targetId).toBe('leetcode:contains-duplicate');
    expect(problemItem.intervalSchedule).toEqual(V2_REVISION_INTERVAL_DAYS);
    expect(moduleItem.intervalSchedule).toEqual(V2_REVISION_INTERVAL_DAYS);
    expect(legacyItem.intervalSchedule).toEqual([1, 3, 7, 21, 45]);
    expect(queue.some(item => item.targetId === 'leetcode:best-time-to-buy-and-sell-stock')).toBe(
      false
    );

    // Legacy review cadence must remain untouched
    expect(storage.getItem('foundation_career_os_local_user_reviews')).toBe(reviewsBefore);
  });
});

describe('Project bridging (project-a <-> PROJ-A)', () => {
  it('bridges legacy foundation_proj_* and v2 foundation_v2_project_ext_* across aliases', async () => {
    await saveProjectProgress('project-a', {
      milestones: { A0: true, A1: true },
      repoUrl: 'https://github.com/example/taskflow',
      notes: 'FastAPI CRUD + PostgreSQL',
    });
    expect(storage.getItem('foundation_proj_PROJ-A')).not.toBeNull();
    expect((await getProjectProgress('PROJ-A')).notes).toBe('FastAPI CRUD + PostgreSQL');

    await saveV2ProjectExtension('PROJ-A', {
      deployedDemoUrl: 'https://taskflow.example.com',
      diagramSummary: 'Client -> FastAPI -> Postgres',
      testSuiteSummary: '22 pytest tests',
      resumeBullets: ['Built owner-scoped REST API with PostgreSQL.'],
    });

    const fromCanonical = await getBridgedProjectState('project-a');
    const fromLegacy = await getBridgedProjectState('PROJ-A');
    expect(fromCanonical.canonicalProjectId).toBe('project-a');
    expect(fromCanonical.legacyProjectId).toBe('PROJ-A');
    expect(fromCanonical.completedMilestoneCount).toBe(2);
    expect(fromCanonical.extension.deployedDemoUrl).toBe('https://taskflow.example.com');
    expect(fromLegacy.extension.diagramSummary).toBe('Client -> FastAPI -> Postgres');
    expect((await getV2ProjectExtension('project-a'))?.testSuiteSummary).toBe('22 pytest tests');

    // Also verify project-b <-> PROJ-B and project-c <-> PROJ-C
    const bridgedB = await getBridgedProjectState('project-b');
    const bridgedC = await getBridgedProjectState('project-c');
    expect(bridgedB.legacyProjectId).toBe('PROJ-B');
    expect(bridgedC.legacyProjectId).toBe('PROJ-C');
  });
});

describe('V1/V2 backup export, summary counts, atomic restore rollback & safety guards', () => {
  it('emits format_version 1 without v2 keys and format_version 2 once any foundation_v2_* key exists', async () => {
    await ProgressRepository.updateProfile('local_user', { alias: 'V1 Only' });
    const v1Export = JSON.parse(await ProgressRepository.exportUserData());
    expect(v1Export.format_version).toBe(1);
    expect(v1Export.v2_records).toBeUndefined();

    await saveV2Preferences({ activePath: 'internship-7m', backend: 'python_fastapi' });
    const v2ExportRaw = await ProgressRepository.exportUserData();
    const v2Export = JSON.parse(v2ExportRaw);
    expect(v2Export.format_version).toBe(2);
    expect(v2Export.local_records['foundation_career_os_local_user_profile']).toBeDefined();
    expect(v2Export.v2_records[V2_STORAGE_KEYS.preferences]).toBeDefined();
    expect(() => parseAdditiveBackupContract(v2ExportRaw)).not.toThrow();
    expect(() => parseStudyBackup(v2ExportRaw)).not.toThrow();
  });

  it('round-trips v1 + v2 records, summarizes backup counts, and rolls back both v1 & v2 on quota failure', async () => {
    for (const task of LEARNING_DAYS[0].tasks.filter(t => t.required)) {
      await ProgressRepository.updateTaskProgress('local_user', 'P0-D01', task.id, 'completed');
    }
    const finished = await ProgressRepository.finishLearningDay('local_user', 'P0-D01');
    expect(finished.success).toBe(true);
    await saveV2LessonProgress({
      lessonId: 'les.dsa.prefix-sums',
      state: 'completed',
      timeSpentMinutes: 40,
    });
    await toggleModuleStep('m-arrays', 'step-learn');
    await recordProblemAttempt({
      problemId: 'leetcode:two-sum',
      status: 'solved_independent',
      confidence: 'confident',
    });
    await saveProjectProgress('project-a', { milestones: { A0: true } });
    await saveV2ProjectExtension('PROJ-A', { diagramSummary: 'API -> DB' });

    const backup = await ProgressRepository.exportUserData();
    const summary = summarizeStudyBackup(backup);
    expect(summary).toEqual(getBackupSummaryCounts(backup));
    expect(summary.formatVersion).toBe(2);
    expect(summary.legacyCompletedDays).toBe(1);
    expect(summary.v2CompletedLessons).toBe(1);
    expect(summary.v2Modules).toBe(1);
    expect(summary.v2ProblemAttempts).toBe(1);
    expect(summary.projects).toBe(1);

    // Clear and restore into clean storage
    storage.clear();
    restoreStudyBackup(backup, storage);
    expect((await getV2ProblemAttempts()).length).toBe(1);
    expect((await getBridgedProjectState('project-a')).extension.diagramSummary).toBe('API -> DB');

    // Now test atomic rollback across v1 + v2 when quota is exceeded mid-restore
    await ProgressRepository.updateProfile('local_user', { alias: 'Before Failed Restore' });
    await saveV2Preferences({ activePath: 'foundations', backend: 'spring' });
    const beforeFailure = new Map(entries);

    const originalSet = storage.setItem;
    let writes = 0;
    storage.setItem = (key, value) => {
      if (++writes === 3) throw new Error('QuotaExceededError');
      originalSet(key, value);
    };
    expect(() => restoreStudyBackup(backup, storage)).toThrow('QuotaExceededError');
    expect(entries).toEqual(beforeFailure);
  });

  it('blocks normal repository writes via assertNoPendingStudyRestore when restore journal is pending', async () => {
    initializeWorkspace('acct-lock');
    const profileKey = workspaceStorageKey('foundation_career_os_local_user_profile');
    const modKey = workspaceStorageKey(V2_STORAGE_KEYS.modules);
    storage.setItem(
      profileKey,
      JSON.stringify({
        user_id: 'local_user',
        alias: 'Partial',
        academic_semester: '2-2',
        target_role: 'SDE',
        preferred_daily_minutes: 90,
        preferred_mode: 'normal',
        theme: 'light',
        onboarding_status: 'completed',
        active_day_index: 1,
      })
    );
    storage.setItem(
      studyRestoreJournalKey(),
      JSON.stringify({
        version: 1,
        before: {
          [profileKey]: storage.getItem(profileKey),
          [modKey]: null,
        },
      })
    );

    expect(hasPendingStudyRestore(storage)).toBe(true);
    expect(() => assertNoPendingStudyRestore(storage)).toThrow(/pending recovery/i);

    await expect(saveV2Preferences({ activePath: 'placement' })).rejects.toThrow(/pending recovery/i);
    await expect(
      ProgressRepository.updateProfile('local_user', { alias: 'Should Block' })
    ).rejects.toThrow(/pending recovery/i);

    // Recovering restores and clears journal, allowing subsequent writes
    recoverStudyRestore(storage);
    expect(hasPendingStudyRestore(storage)).toBe(false);
    await expect(saveV2Preferences({ activePath: 'placement' })).resolves.toMatchObject({
      activePath: 'placement',
    });
  });

  it('exports diagnostic recovery backups safely without secret material', async () => {
    const scope = 'gradient_workspace_diag1_';
    const profileKey = `${scope}foundation_career_os_local_user_profile`;
    const lessonsKey = `${scope}${V2_STORAGE_KEYS.lessons}`;
    storage.setItem(
      profileKey,
      JSON.stringify({
        user_id: 'local_user',
        alias: 'Diagnostic User',
        academic_semester: '3-1',
        target_role: 'Backend',
        preferred_daily_minutes: 90,
        preferred_mode: 'normal',
        theme: 'light',
        onboarding_status: 'completed',
        active_day_index: 1,
        access_token: 'secret-inline-token',
      })
    );
    storage.setItem(
      lessonsKey,
      JSON.stringify({
        'les.dsa.prefix-sums': {
          lessonId: 'les.dsa.prefix-sums',
          state: 'in_progress',
          timeSpentMinutes: 20,
          notes: 'Remember Bearer abcdefghijklmnopqrstuvwxyz123456 and sk-secretkey123456789012345',
          updatedAt: '2026-12-21T08:00:00.000Z',
        },
      })
    );
    storage.setItem(`${scope}sb-auth-token`, 'eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxMjM0NTY3ODkwIn0.signature12345');

    const safePayload = exportRecoveryBackupSafely(storage, {
      id: 'diag1',
      username: 'diag_user',
    });

    expect(safePayload).not.toContain('secret-inline-token');
    expect(safePayload).not.toContain('sk-secretkey123456789012345');
    expect(safePayload).not.toContain('abcdefghijklmnopqrstuvwxyz123456');
    expect(safePayload).not.toContain('sb-auth-token');
    expect(safePayload).toContain('[REDACTED]');

    const parsed = parseAdditiveBackupContract(safePayload);
    expect(parsed.formatVersion).toBe(2);
    expect(parsed.profile.alias).toBe('Diagnostic User');
  });

  it('preserves all existing V2 stores during a V1 restore and rolls back cleanly on quota errors', async () => {
    await ProgressRepository.updateProfile('local_user', {
      alias: 'Before Upgrade',
      preferred_daily_minutes: 60,
    });
    const v1Export = await ProgressRepository.exportUserData();
    expect(JSON.parse(v1Export).format_version).toBe(1);

    // Populate every V2 store after exporting the V1 backup
    await saveV2Preferences({
      activePath: 'internship-7m',
      language: 'java',
      backend: 'python_fastapi',
      dailyMinutes: 120,
    });
    await saveV2ModuleProgress({
      moduleId: 'm-setup',
      status: 'evidence_logged',
      completedSteps: ['step-1-learn'],
      evidenceNote: 'Compiled and ran starter code',
    });
    await recordProblemAttempt({
      problemId: 'leetcode:two-sum',
      status: 'solved_independent',
      confidence: 'confident',
      explanationNote: 'Single pass hash map',
      edgeCasesTested: true,
    });
    await saveV2MasteryRecord({
      objectiveId: 'obj.dsa.arrays-prefix-hashing',
      status: 'mastered',
      evidenceLessonIds: ['les.dsa.prefix-sums'],
      verifiedAttemptCount: 2,
      lastVerifiedAt: '2026-12-21T08:00:00.000Z',
    });
    await saveV2ScheduleState({
      completedSessionKeys: ['2026-12-21:learn:learn-m-setup'],
    });
    await saveV2ProjectExtension('PROJ-A', {
      deployedDemoUrl: 'https://demo.example.com',
      diagramSummary: 'Client -> FastAPI -> Postgres',
      testSuiteSummary: '14 pytest tests passing',
      resumeBullets: ['Built TaskFlow API'],
    });
    await saveV2CareerPrep({
      starStories: [
        {
          id: 'star_v1_preserve',
          title: 'Preserved story',
          situation: 'S',
          task: 'T',
          action: 'A',
          result: 'R',
          linkedObjectiveIds: [],
          linkedProjectIds: ['PROJ-A'],
          updatedAt: '2026-12-21T08:00:00.000Z',
        },
      ],
    });

    const capturedV2 = {
      prefs: storage.getItem(workspaceStorageKey(V2_STORAGE_KEYS.preferences)),
      modules: storage.getItem(workspaceStorageKey(V2_STORAGE_KEYS.modules)),
      attempts: storage.getItem(workspaceStorageKey(V2_STORAGE_KEYS.problemAttempts)),
      mastery: storage.getItem(workspaceStorageKey(V2_STORAGE_KEYS.mastery)),
      schedule: storage.getItem(workspaceStorageKey(V2_STORAGE_KEYS.scheduleState)),
      projectExt: storage.getItem(workspaceStorageKey(v2ProjectExtensionKey('PROJ-A'))),
      career: storage.getItem(workspaceStorageKey(V2_STORAGE_KEYS.careerPrep)),
    };
    expect(Object.values(capturedV2).every((v) => v !== null)).toBe(true);

    // Mutate V1 state, then restore V1 backup -> V1 restores, ALL V2 keys survive untouched
    await ProgressRepository.updateProfile('local_user', { alias: 'After Upgrade' });
    restoreStudyBackup(v1Export, storage);

    expect(hasPendingStudyRestore(storage)).toBe(false);
    expect((await ProgressRepository.getProfile()).alias).toBe('Before Upgrade');
    expect(storage.getItem(workspaceStorageKey(V2_STORAGE_KEYS.preferences))).toBe(capturedV2.prefs);
    expect(storage.getItem(workspaceStorageKey(V2_STORAGE_KEYS.modules))).toBe(capturedV2.modules);
    expect(storage.getItem(workspaceStorageKey(V2_STORAGE_KEYS.problemAttempts))).toBe(
      capturedV2.attempts
    );
    expect(storage.getItem(workspaceStorageKey(V2_STORAGE_KEYS.mastery))).toBe(capturedV2.mastery);
    expect(storage.getItem(workspaceStorageKey(V2_STORAGE_KEYS.scheduleState))).toBe(
      capturedV2.schedule
    );
    expect(storage.getItem(workspaceStorageKey(v2ProjectExtensionKey('PROJ-A')))).toBe(
      capturedV2.projectExt
    );
    expect(storage.getItem(workspaceStorageKey(V2_STORAGE_KEYS.careerPrep))).toBe(capturedV2.career);

    // Quota failure during V1 restore rolls back V1 state AND leaves V2 state intact
    await ProgressRepository.updateProfile('local_user', { alias: 'Quota Pre-Fail V1' });
    const quotaError = new DOMException('Quota exceeded', 'QuotaExceededError');
    const origSetItem = storage.setItem;
    let triggerQuota = true;
    storage.setItem = (key: string, value: string) => {
      if (triggerQuota && key.endsWith('foundation_career_os_local_user_profile')) {
        triggerQuota = false;
        throw quotaError;
      }
      origSetItem(key, value);
    };

    expect(() => restoreStudyBackup(v1Export, storage)).toThrow(/Quota exceeded/);
    storage.setItem = origSetItem;
    recoverStudyRestore(storage);
    expect(hasPendingStudyRestore(storage)).toBe(false);
    expect((await ProgressRepository.getProfile()).alias).toBe('Quota Pre-Fail V1');
    expect(storage.getItem(workspaceStorageKey(V2_STORAGE_KEYS.preferences))).toBe(capturedV2.prefs);

    // Quota failure during V2 restore rolls back BOTH V1 and V2 state atomically
    const v2Export = await ProgressRepository.exportUserData();
    expect(JSON.parse(v2Export).format_version).toBe(2);
    await saveV2Preferences({ activePath: 'placements', language: 'cpp', backend: 'java_spring' });
    const mutatedPrefsRaw = storage.getItem(workspaceStorageKey(V2_STORAGE_KEYS.preferences));

    let triggerV2Quota = true;
    storage.setItem = (key: string, value: string) => {
      if (triggerV2Quota && key.endsWith(V2_STORAGE_KEYS.preferences)) {
        triggerV2Quota = false;
        throw quotaError;
      }
      origSetItem(key, value);
    };
    expect(() => restoreStudyBackup(v2Export, storage)).toThrow(/Quota exceeded/);
    storage.setItem = origSetItem;
    recoverStudyRestore(storage);
    expect(hasPendingStudyRestore(storage)).toBe(false);
    expect(storage.getItem(workspaceStorageKey(V2_STORAGE_KEYS.preferences))).toBe(mutatedPrefsRaw);
  });
});

it('round-trips DSA notes, resume state and stars without changing existing attempts', async () => {
  const slug = 'sliding-window';
  const now = new Date().toISOString();
  const attempts = await getV2ProblemAttempts();
  const saved = await ProgressRepository.saveV2DsaLearnState({
    lastLessonSlug: slug,
    starredSlugs: [slug],
    notesBySlug: { [slug]: { text: 'Remove the outgoing value.', updatedAt: now, reviewQueued: true, nextReviewAt: now } },
    lessonStatusBySlug: { [slug]: { state: 'completed', updatedAt: now } },
    scrollRatioByLesson: { [slug]: 0.42 },
  });
  const backup = await ProgressRepository.exportUserData();
  expect(backup).not.toContain('cachedDiagramPaths');
  storage.clear();
  restoreStudyBackup(backup, storage);
  expect(await ProgressRepository.getV2DsaLearnState()).toEqual(saved);
  expect(await getV2ProblemAttempts()).toEqual(attempts);
});

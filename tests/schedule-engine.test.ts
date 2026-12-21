import { describe, expect, it } from 'vitest';
import {
  addCalendarDays,
  buildWeeklyTimeline,
  computeDailySessionPlan,
  computeForecast,
  computeNextCompletedSessionKeys,
  getFilteredModules,
  isDailyStepCompleted,
  normalizeBackend,
  normalizeLanguage,
  normalizePathId,
  previewPathSwitch,
  type DailyMinutesPreset,
  type ScheduleInput,
  type SchedulePreferences,
  type WeeklyPresetMinutes,
} from '@/lib/schedule';

function makePreferences(
  overrides: Partial<SchedulePreferences> = {}
): SchedulePreferences {
  return {
    path: 'internship-7m',
    language: 'java',
    backend: 'java_spring',
    startDate: '2026-01-05', // Monday
    timezone: 'UTC',
    targetDate: '2026-08-03', // ~30 weeks later
    daysPerWeek: 6,
    dailyMinutes: 90,
    intensity: 'normal',
    examWindows: [],
    ...overrides,
  };
}

function makeInput(overrides: Partial<ScheduleInput> = {}): ScheduleInput {
  return {
    preferences: makePreferences(),
    todayDate: '2026-01-05',
    completedModuleIds: [],
    inProgressModuleIds: [],
    problemStatusByProviderKey: {},
    dueRevisionItems: [],
    pinnedSessions: [],
    manualSkips: [],
    ...overrides,
  };
}

describe('schedule engine normalization', () => {
  it('normalizes legacy and canonical path, language, and backend identifiers', () => {
    expect(normalizePathId('foundations')).toBe('foundations');
    expect(normalizePathId('internship-30w')).toBe('internship-7m');
    expect(normalizePathId('internship-7m')).toBe('internship-7m');
    expect(normalizePathId('placement')).toBe('placements');
    expect(normalizePathId('placements')).toBe('placements');

    expect(normalizeLanguage('java')).toBe('java');
    expect(normalizeLanguage('cpp')).toBe('cpp');

    expect(normalizeBackend('fastapi')).toBe('python_fastapi');
    expect(normalizeBackend('python_fastapi')).toBe('python_fastapi');
    expect(normalizeBackend('spring')).toBe('java_spring');
    expect(normalizeBackend('java_spring')).toBe('java_spring');
  });
});

describe('path, language, and backend filtering', () => {
  it('excludes m-jvm and java_spring modules for cpp + python_fastapi', () => {
    const mods = getFilteredModules('internship-7m', 'cpp', 'fastapi');
    const ids = new Set(mods.map((m) => m.id));

    expect(ids.has('m-jvm')).toBe(false);
    expect(ids.has('m-api-j')).toBe(false);
    expect(ids.has('m-db-j')).toBe(false);
    expect(ids.has('m-test-j')).toBe(false);

    expect(ids.has('m-python')).toBe(true);
    expect(ids.has('m-api-f')).toBe(true);
    expect(ids.has('m-db-f')).toBe(true);
    expect(ids.has('m-test-f')).toBe(true);
    expect(ids.has('m-ai-elective')).toBe(false);
  });

  it('includes m-jvm and java_spring while excluding python_fastapi for java + java_spring', () => {
    const mods = getFilteredModules('internship-7m', 'java', 'spring');
    const ids = new Set(mods.map((m) => m.id));

    expect(ids.has('m-jvm')).toBe(true);
    expect(ids.has('m-api-j')).toBe(true);
    expect(ids.has('m-db-j')).toBe(true);
    expect(ids.has('m-test-j')).toBe(true);

    expect(ids.has('m-python')).toBe(false);
    expect(ids.has('m-api-f')).toBe(false);
    expect(ids.has('m-db-f')).toBe(false);
    expect(ids.has('m-test-f')).toBe(false);
  });

  it('picks C++ resources rather than Java resources for cpp learners on java_or_cpp modules', () => {
    const plan = computeDailySessionPlan(
      makeInput({
        preferences: makePreferences({
          language: 'cpp',
          backend: 'python_fastapi',
          dailyMinutes: 90,
        }),
        todayDate: '2026-01-05',
      })
    );

    const learnStep = plan.steps.find((s) => s.phase === 'learn');
    expect(learnStep?.items[0]?.resourceId).toMatch(/cpp/);
  });

  it('scopes foundations to Weeks 1-8 and placements to full 30-week + stretch + post_internship', () => {
    const foundations = getFilteredModules('foundations', 'java', 'java_spring');
    const internship = getFilteredModules('internship-7m', 'java', 'java_spring');
    const placements = getFilteredModules('placements', 'java', 'java_spring');

    expect(foundations.every((m) => m.week_range[1] <= 8)).toBe(true);
    expect(internship.length).toBeGreaterThan(foundations.length);
    expect(placements.length).toBeGreaterThan(internship.length);
    expect(placements.some((m) => m.id === 'm-ai-elective')).toBe(true);
    expect(internship.some((m) => m.id === 'm-ai-elective')).toBe(false);
  });
});

describe('weekly presets and daily budgets scaling', () => {
  it.each<DailyMinutesPreset>([45, 60, 90, 120, 150])(
    'scales the 5-step session for %i daily minutes without exceeding capacity',
    (dailyMinutes) => {
      const plan = computeDailySessionPlan(
        makeInput({
          preferences: makePreferences({ dailyMinutes }),
          todayDate: '2026-01-26', // Week 4
          completedModuleIds: ['m-setup', 'm-basics', 'm-arrays', 'm-recursion'],
          dueRevisionItems: [
            {
              id: 'rev-1',
              title: 'Two Sum invariant',
              kind: 'concept',
              estimatedMinutes: 10,
              overdueDays: 1,
            },
          ],
        })
      );

      expect(plan.isRestDay).toBe(false);
      expect(plan.capacityMinutes).toBe(dailyMinutes);
      expect(plan.plannedMinutes).toBeLessThanOrEqual(plan.capacityMinutes);
      expect(plan.plannedMinutes).toBeGreaterThan(0);
      expect(plan.steps.map((s) => s.phase)).toEqual([
        'recall',
        'learn',
        'implement',
        'practise',
        'revise',
      ]);

      const stepBudgetSum = plan.steps.reduce((s, st) => s + st.targetMinutes, 0);
      expect(stepBudgetSum).toBeLessThanOrEqual(plan.capacityMinutes);

      if (dailyMinutes === 45) {
        const practise = plan.steps.find((s) => s.phase === 'practise');
        expect(practise?.optional).toBe(true);
        expect(practise?.targetMinutes).toBe(0);
      } else {
        const practise = plan.steps.find((s) => s.phase === 'practise');
        expect(practise?.targetMinutes).toBeGreaterThan(0);
        expect(practise?.items.length).toBeGreaterThan(0);
      }
    }
  );

  it.each<WeeklyPresetMinutes>([480, 900, 1200])(
    'supports weeklyPresetMinutes=%i cleanly across daily plan and forecast',
    (weeklyPresetMinutes) => {
      const input = makeInput({
        weeklyPresetMinutes,
        todayDate: '2026-01-05',
      });
      const plan = computeDailySessionPlan(input);
      const forecast = computeForecast(input);

      expect(forecast.weeklyEffectiveMinutes).toBe(weeklyPresetMinutes);
      expect(plan.capacityMinutes).toBe(Math.floor(weeklyPresetMinutes / 6));
      expect(plan.plannedMinutes).toBeLessThanOrEqual(plan.capacityMinutes);
    }
  );

  it('produces a zero-load calm rest day on flexible rest day and weekday map 0m days', () => {
    // startDate 2026-01-05 (Monday), daysPerWeek 6 => Sunday 2026-01-11 is rest day
    const restPlan = computeDailySessionPlan(
      makeInput({
        todayDate: '2026-01-11',
      })
    );
    expect(restPlan.isRestDay).toBe(true);
    expect(restPlan.capacityMinutes).toBe(0);
    expect(restPlan.plannedMinutes).toBe(0);
    expect(restPlan.steps).toEqual([]);

    const weekdayMapPlan = computeDailySessionPlan(
      makeInput({
        preferences: makePreferences({
          dailyMinutes: { mon: 60, wed: 90, fri: 90, sun: 0 },
        }),
        todayDate: '2026-01-11', // Sunday
      })
    );
    expect(weekdayMapPlan.isRestDay).toBe(true);
    expect(weekdayMapPlan.plannedMinutes).toBe(0);
  });
});

describe('exam window handling', () => {
  it('shifts to light revision-only maintenance under reduced weeklyMinutesCap', () => {
    const plan = computeDailySessionPlan(
      makeInput({
        preferences: makePreferences({
          dailyMinutes: 120,
          daysPerWeek: 6,
          examWindows: [
            {
              id: 'midterm',
              label: 'Midterm Exams',
              startDate: '2026-02-02',
              endDate: '2026-02-08',
              weeklyMinutesCap: 120, // 20m/study-day
            },
          ],
        }),
        todayDate: '2026-02-03',
        completedModuleIds: ['m-setup', 'm-basics'],
        dueRevisionItems: [
          {
            id: 'rev-arrays',
            title: 'Array traversal bounds',
            kind: 'concept',
            estimatedMinutes: 10,
            overdueDays: 2,
            moduleId: 'm-arrays',
          },
          {
            id: 'rev-git',
            title: 'Git branching workflow',
            kind: 'concept',
            estimatedMinutes: 10,
            overdueDays: 1,
            moduleId: 'm-git',
          },
        ],
      })
    );

    expect(plan.isExamMode).toBe(true);
    expect(plan.examWindowLabel).toBe('Midterm Exams');
    expect(plan.capacityMinutes).toBe(20);
    expect(plan.plannedMinutes).toBeLessThanOrEqual(20);

    const learn = plan.steps.find((s) => s.phase === 'learn');
    const implement = plan.steps.find((s) => s.phase === 'implement');
    const practise = plan.steps.find((s) => s.phase === 'practise');
    expect(learn?.items).toEqual([]);
    expect(implement?.items).toEqual([]);
    expect(practise?.items).toEqual([]);

    const recall = plan.steps.find((s) => s.phase === 'recall');
    const revise = plan.steps.find((s) => s.phase === 'revise');
    expect((recall?.items.length ?? 0) + (revise?.items.length ?? 0)).toBeGreaterThan(0);
  });

  it('produces a zero-crash exam-pause plan when weeklyMinutesCap is 0 without losing progress', () => {
    const completed = ['m-setup', 'm-basics', 'm-arrays'];
    const input = makeInput({
      preferences: makePreferences({
        intensity: 'exam',
        examWindows: [
          {
            id: 'finals',
            label: 'University Finals',
            startDate: '2026-03-02',
            endDate: '2026-03-15',
            weeklyMinutesCap: 0,
          },
        ],
      }),
      todayDate: '2026-03-04',
      completedModuleIds: completed,
    });

    const plan = computeDailySessionPlan(input);
    const forecast = computeForecast(input);

    expect(plan.isExamMode).toBe(true);
    expect(plan.isRestDay).toBe(false);
    expect(plan.capacityMinutes).toBe(0);
    expect(plan.plannedMinutes).toBe(0);
    expect(plan.steps).toEqual([]);
    expect(plan.backlogSummary.message).toContain('University Finals');
    expect(forecast.status).toBe('paused_exam');
    expect(input.completedModuleIds).toEqual(completed);
  });
});

describe('bounded backlog after missed days & unlocked practice selection', () => {
  it('never creates a multi-hour catch-up pileup after 10+ missed days', () => {
    // 14 days elapsed (Week 3) with 0 completed modules and 6 overdue revisions
    const plan = computeDailySessionPlan(
      makeInput({
        preferences: makePreferences({ dailyMinutes: 90 }),
        todayDate: '2026-01-19', // Day 14 -> Week 3
        completedModuleIds: [],
        dueRevisionItems: Array.from({ length: 6 }, (_, i) => ({
          id: `rev-${i}`,
          title: `Overdue review ${i + 1}`,
          kind: 'problem' as const,
          estimatedMinutes: 25,
          overdueDays: 10 - i,
        })),
      })
    );

    expect(plan.capacityMinutes).toBe(90);
    expect(plan.plannedMinutes).toBeLessThanOrEqual(90);
    expect(plan.backlogSummary.deferredCount).toBeGreaterThan(0);
    expect(plan.backlogSummary.message).toMatch(/buffer/i);
  });

  it('selects practice only from unlocked modules, excludes mastered problems, and prefers recommended before stretch', () => {
    const plan = computeDailySessionPlan(
      makeInput({
        preferences: makePreferences({
          path: 'placements',
          dailyMinutes: 150,
        }),
        todayDate: '2026-01-26', // Week 4
        completedModuleIds: ['m-setup', 'm-basics', 'm-arrays', 'm-recursion'],
        problemStatusByProviderKey: {
          'leetcode:longest-common-prefix': 'mastered',
          'leetcode:number-of-zero-filled-subarrays': 'solved_independent',
        },
      })
    );

    const practise = plan.steps.find((s) => s.phase === 'practise');
    expect(practise).toBeDefined();
    expect(practise!.items.length).toBeGreaterThan(0);

    const pickedKeys = new Set(practise!.items.map((i) => i.providerKey));
    expect(pickedKeys.has('leetcode:longest-common-prefix')).toBe(false);
    expect(pickedKeys.has('leetcode:number-of-zero-filled-subarrays')).toBe(false);

    // Every picked problem must come from an unlocked pattern (only arrays-and-strings-basics is unlocked)
    for (const item of practise!.items) {
      expect(item.moduleId).toBe('pattern-arrays-and-strings-basics');
      expect(item.priority).toBe('recommended');
    }
  });
});

describe('honest forecast math, path switch preview, and 30-week timeline', () => {
  it('pushes completion date out honestly when an upcoming 0-cap exam window sits inside horizon', () => {
    const base = makeInput({
      preferences: makePreferences({
        path: 'foundations',
        dailyMinutes: 90,
        daysPerWeek: 6,
      }),
      todayDate: '2026-01-05',
    });
    const withExam = makeInput({
      preferences: makePreferences({
        path: 'foundations',
        dailyMinutes: 90,
        daysPerWeek: 6,
        examWindows: [
          {
            id: 'exam-block',
            label: 'Two-Week Finals',
            startDate: '2026-01-19',
            endDate: '2026-02-01',
            weeklyMinutesCap: 0,
          },
        ],
      }),
      todayDate: '2026-01-05',
    });

    const fBase = computeForecast(base);
    const fExam = computeForecast(withExam);

    expect(fExam.projectedWeeks).toBeGreaterThan(fBase.projectedWeeks);
    expect(fExam.estimatedCompletionDate > fBase.estimatedCompletionDate).toBe(
      true
    );
  });

  it('previews path switches foundations -> internship-7m -> placements while preserving completed modules', () => {
    const completed = ['m-setup', 'm-basics', 'm-arrays'];
    const baseInput = makeInput({
      preferences: makePreferences({ path: 'foundations', dailyMinutes: 120 }),
      completedModuleIds: completed,
    });

    const toInternship = previewPathSwitch(baseInput, 'internship-7m');
    expect(toInternship.fromPath).toBe('foundations');
    expect(toInternship.toPath).toBe('internship-7m');
    expect(toInternship.retainedCompletedModules).toBe(3);
    expect(toInternship.newlyAddedModules).toBeGreaterThan(20);
    expect(toInternship.hiddenOrDeferredModules).toBe(0);

    const internshipInput = makeInput({
      preferences: makePreferences({ path: 'internship-7m', dailyMinutes: 120 }),
      completedModuleIds: completed,
    });
    const toPlacements = previewPathSwitch(internshipInput, 'placements');
    expect(toPlacements.fromPath).toBe('internship-7m');
    expect(toPlacements.toPath).toBe('placements');
    expect(toPlacements.retainedCompletedModules).toBe(3);
    expect(toPlacements.newlyAddedModules).toBeGreaterThan(0);
    expect(toPlacements.forecast.remainingEstimatedMinutes).toBeGreaterThan(
      toInternship.forecast.remainingEstimatedMinutes
    );

    const backToFoundations = previewPathSwitch(internshipInput, 'foundations');
    expect(backToFoundations.hiddenOrDeferredModules).toBeGreaterThan(20);
    expect(backToFoundations.retainedCompletedModules).toBe(3);
  });

  it('builds a 30-week timeline with exam overlays, buffer days, and module statuses', () => {
    const timeline = buildWeeklyTimeline(
      makeInput({
        preferences: makePreferences({
          examWindows: [
            {
              id: 'sem-exams',
              label: 'Semester Exams',
              startDate: '2026-01-19',
              endDate: '2026-01-25',
              weeklyMinutesCap: 120,
            },
          ],
        }),
        todayDate: '2026-01-12', // Week 2
        completedModuleIds: ['m-setup'],
        inProgressModuleIds: ['m-basics'],
      })
    );

    expect(timeline).toHaveLength(30);
    expect(timeline[0].weekNumber).toBe(1);
    expect(timeline[0].modules.find((m) => m.id === 'm-setup')?.status).toBe(
      'completed'
    );
    expect(timeline[1].status).toBe('active');
    expect(timeline[2].status).toBe('exam_reduced');
    expect(timeline[2].examOverlays).toHaveLength(1);
    expect(timeline[2].examOverlays[0].label).toBe('Semester Exams');
    expect(timeline[0].flexibleBufferDays).toBe(1);
    expect(timeline[0].warning).toBeTruthy();
  });

  it('binds step completion to stable scheduled items so same-day deferrals/switches never leak and computes tomorrow in calendar days', () => {
    const planA = computeDailySessionPlan({
      preferences: makePreferences({
        path: 'internship-7m',
        language: 'java',
        backend: 'python_fastapi',
      }),
      todayDate: '2026-12-21',
    });

    const learnA = planA.steps.find((s) => s.phase === 'learn')!;
    expect(learnA.bindingKey).toContain('m-setup');

    // Simulate completing step-learn for m-setup AND adding a legacy ambiguous key
    const savedKeys = [
      ...computeNextCompletedSessionKeys([], planA.date, learnA, true),
      `${planA.date}:step-learn`,
    ];
    expect(isDailyStepCompleted(planA.date, learnA, savedKeys)).toBe(true);

    // Same-day deferral of m-setup shifts Today to the next module on the exact same calendar date
    const tomorrow = addCalendarDays(planA.date, 1);
    expect(tomorrow).toBe('2026-12-22');
    expect(tomorrow > planA.date).toBe(true);

    const planB = computeDailySessionPlan({
      preferences: makePreferences({
        path: 'internship-7m',
        language: 'java',
        backend: 'python_fastapi',
      }),
      todayDate: '2026-12-21',
      manualSkips: [
        {
          itemId: planA.primaryAction.moduleId!,
          action: 'defer',
          originalDate: planA.date,
          deferredToDate: tomorrow,
          reason: 'Deferred from Today',
          updatedAt: '2026-12-21T00:05:00.000Z',
        },
      ],
    });

    expect(planB.primaryAction.moduleId).not.toBe(planA.primaryAction.moduleId);
    const learnB = planB.steps.find((s) => s.phase === 'learn')!;
    expect(learnB.bindingKey).not.toBe(learnA.bindingKey);
    // Switching or deferring on the same day MUST NOT mark different work complete
    expect(isDailyStepCompleted(planB.date, learnB, savedKeys)).toBe(false);

    // Same-day language switch also yields a different bindingKey and must not inherit completion
    const planCpp = computeDailySessionPlan({
      preferences: makePreferences({
        path: 'internship-7m',
        language: 'cpp',
        backend: 'python_fastapi',
      }),
      todayDate: '2026-12-21',
    });
    const learnCpp = planCpp.steps.find((s) => s.phase === 'learn')!;
    expect(learnCpp.bindingKey).not.toBe(learnA.bindingKey);
    expect(isDailyStepCompleted(planCpp.date, learnCpp, savedKeys)).toBe(false);

    // Completing m-setup cleanly shifts focus to m-basics on the same day with uncompleted steps
    const planAfterComplete = computeDailySessionPlan({
      preferences: makePreferences({
        path: 'internship-7m',
        language: 'java',
        backend: 'python_fastapi',
      }),
      todayDate: '2026-12-21',
      completedModuleIds: [planA.primaryAction.moduleId!],
    });
    const learnNext = planAfterComplete.steps.find((s) => s.phase === 'learn')!;
    expect(isDailyStepCompleted(planAfterComplete.date, learnNext, savedKeys)).toBe(false);

    // Verify pure calendar arithmetic even when OS time is pre-05:30 IST (previous UTC day)
    expect(addCalendarDays('2026-12-31', 1)).toBe('2027-01-01');
  });
});

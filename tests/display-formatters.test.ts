import { describe, expect, it } from 'vitest';
import {
  formatDifficultyLabel,
  formatMinutesLabel,
  formatModuleDuration,
  formatModulePath,
  formatModulePriority,
  formatModuleStatus,
  formatProblemStateLabel,
  formatRevisionPriorityLabel,
  formatSessionPhaseLabel,
  formatTrackLabel,
  formatWeekRange,
  resolveDailyBudget,
} from '@/lib/curriculum/display';

describe('Student-friendly UI display formatters (Phase 3)', () => {
  it('formats long modules in hours and estimated sessions from the learner daily minutes', () => {
    expect(formatModuleDuration(300, 90)).toBe('5 h, about 4 sessions');
    expect(formatModuleDuration(300, 60)).toBe('5 h, about 5 sessions');
    expect(formatModuleDuration(300, 150)).toBe('5 h, about 2 sessions');
    expect(formatModuleDuration(150, 90)).toBe('2.5 h, about 2 sessions');
    expect(formatModuleDuration(120, 90)).toBe('2 h, about 2 sessions');
    expect(formatModuleDuration(90, 90)).toBe('90 min');
    expect(formatModuleDuration(45, 90)).toBe('45 min');
    expect(resolveDailyBudget({ mon: 60, tue: 120 })).toBe(90);
    expect(resolveDailyBudget(undefined)).toBe(90);
  });

  it('replaces raw internal keys, paths, weeks, and statuses with readable labels', () => {
    expect(formatWeekRange([1, 1])).toBe('Week 1');
    expect(formatWeekRange([3, 4])).toBe('Weeks 3–4');
    expect(formatModuleStatus('not_started')).toBe('Not started');
    expect(formatModuleStatus('in_progress')).toBe('In progress');
    expect(formatModuleStatus('evidence_logged')).toBe('Completed');
    expect(formatModuleStatus('mastered')).toBe('Mastered');
    expect(formatModulePath('java_or_cpp')).toBe('C++ or Java');
    expect(formatModulePath('python_fastapi')).toBe('Python (FastAPI)');
    expect(formatModulePath('java_spring')).toBe('Java (Spring Boot)');
    expect(formatModulePath('post_internship')).toBe('Placement extension');
    expect(formatModulePriority('core')).toBe('Core');
    expect(formatModulePriority('stretch')).toBe('Optional stretch');
    expect(formatTrackLabel('sql-dbms')).toBe('SQL & Databases');
    expect(formatProblemStateLabel('solved_independent')).toBe('Solved independently');
    expect(formatDifficultyLabel('medium')).toBe('Medium');
    expect(formatSessionPhaseLabel('implement')).toBe('Implement');
    expect(formatRevisionPriorityLabel('high')).toBe('High priority');
    expect(formatMinutesLabel(90)).toBe('90 min');
  });
});

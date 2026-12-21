/**
 * Student-friendly UI display formatters for durations, weeks, statuses, and tracks.
 * Underlying storage IDs, enum values, and backup keys remain untouched.
 */

export function resolveDailyBudget(
  dailyMinutes: number | Record<string, number | undefined> | undefined | null,
  fallback = 90
): number {
  if (typeof dailyMinutes === 'number' && Number.isFinite(dailyMinutes) && dailyMinutes > 0) {
    return Math.round(dailyMinutes);
  }
  if (dailyMinutes && typeof dailyMinutes === 'object') {
    const positive = Object.values(dailyMinutes).filter(
      (value): value is number => typeof value === 'number' && Number.isFinite(value) && value > 0
    );
    if (positive.length > 0) {
      const avg = positive.reduce((sum, val) => sum + val, 0) / positive.length;
      return Math.max(15, Math.round(avg));
    }
  }
  return fallback;
}

export function formatHours(minutes: number): string {
  const safeMinutes = Math.max(0, Math.round(minutes));
  const hours = safeMinutes / 60;
  if (Number.isInteger(hours)) {
    return `${hours} h`;
  }
  return `${Math.round(hours * 10) / 10} h`;
}

/**
 * Shows long modules in hours and estimated sessions using the student's daily minutes.
 * Example: 300 minutes at 90 minutes per day -> "5 h, about 4 sessions".
 */
export function formatModuleDuration(minutes: number, dailyMinutes = 90): string {
  const safeMinutes = Math.max(0, Math.round(minutes));
  if (safeMinutes < 120) {
    return `${safeMinutes} min`;
  }
  const safeDaily = Math.max(15, Math.round(dailyMinutes || 90));
  const sessions = Math.max(1, Math.ceil(safeMinutes / safeDaily));
  return `${formatHours(safeMinutes)}, about ${sessions} ${sessions === 1 ? 'session' : 'sessions'}`;
}

export function formatMinutesLabel(minutes: number): string {
  return `${Math.max(0, Math.round(minutes))} min`;
}

export function formatWeekRange(weekRange: readonly [number, number] | readonly number[]): string {
  const start = weekRange[0] ?? 1;
  const end = weekRange[1] ?? start;
  return start === end ? `Week ${start}` : `Weeks ${start}–${end}`;
}

export function formatModuleStatus(status?: string | null): string {
  switch (status) {
    case 'in_progress':
      return 'In progress';
    case 'evidence_logged':
      return 'Completed';
    case 'mastered':
      return 'Mastered';
    case 'not_started':
    default:
      return 'Not started';
  }
}

export function formatModulePath(path?: string | null): string {
  switch (path) {
    case 'java_or_cpp':
      return 'C++ or Java';
    case 'java_only':
      return 'Java track';
    case 'python_fastapi':
    case 'fastapi':
      return 'Python (FastAPI)';
    case 'java_spring':
    case 'spring':
      return 'Java (Spring Boot)';
    case 'post_internship':
      return 'Placement extension';
    case 'all':
    default:
      return 'All tracks';
  }
}

export function formatModulePriority(priority?: string | null): string {
  switch (priority) {
    case 'core':
      return 'Core';
    case 'recommended':
      return 'Recommended';
    case 'supplementary':
      return 'Recommended';
    case 'elective':
      return 'Elective';
    case 'stretch':
      return 'Optional stretch';
    default:
      return 'Module';
  }
}

export function formatTrackLabel(track?: string | null): string {
  switch (track) {
    case 'programming':
      return 'Programming';
    case 'developer-tools':
      return 'Developer tools';
    case 'dsa':
      return 'Algorithms';
    case 'sql-dbms':
      return 'SQL & Databases';
    case 'os':
      return 'Operating systems';
    case 'networks':
      return 'Computer networks';
    case 'design':
      return 'System design';
    case 'backend':
      return 'Backend';
    case 'frontend':
      return 'Web basics';
    case 'testing':
      return 'Testing';
    case 'deployment':
      return 'Deployment';
    case 'advanced-ai':
      return 'AI engineering';
    case 'career':
      return 'Career & interviews';
    default:
      return track ? track.replace(/[-_]+/g, ' ') : 'General';
  }
}

export function formatProblemStateLabel(state?: string | null): string {
  switch (state) {
    case 'attempted':
      return 'Attempted';
    case 'solved_with_help':
      return 'Solved with help';
    case 'solved_independent':
      return 'Solved independently';
    case 'reattempted_independent':
      return 'Reattempted independently';
    case 'needs_revision':
      return 'Needs revision';
    case 'mastered':
      return 'Mastered';
    case 'not_started':
    default:
      return 'Not started';
  }
}

export function formatDifficultyLabel(difficulty?: string | null): string {
  switch (difficulty?.toLowerCase()) {
    case 'easy':
      return 'Easy';
    case 'medium':
      return 'Medium';
    case 'hard':
      return 'Hard';
    case 'beginner':
      return 'Beginner';
    case 'intermediate':
      return 'Intermediate';
    case 'advanced':
      return 'Advanced';
    default:
      return difficulty ?? '';
  }
}

export function formatSessionPhaseLabel(phase?: string | null): string {
  switch (phase?.toLowerCase()) {
    case 'recall':
      return 'Recall';
    case 'learn':
      return 'Learn';
    case 'understand':
      return 'Understand';
    case 'implement':
      return 'Implement';
    case 'practise':
      return 'Practise';
    case 'revise':
      return 'Revise';
    default:
      return phase ?? 'Step';
  }
}

export function formatRevisionPriorityLabel(priority?: string | null): string {
  switch (priority?.toLowerCase()) {
    case 'high':
      return 'High priority';
    case 'medium':
      return 'Medium priority';
    case 'low':
      return 'Low priority';
    default:
      return 'Scheduled';
  }
}

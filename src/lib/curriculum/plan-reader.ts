import data from '../generated/plans.json';
import type { EnrichedModule, RawPathAlias, BackendAlias, EnrichedWeeklyPlanEntry, EnrichedMonthlyPlanEntry } from './catalog-build';
import type { SourceWeeklyPlan, SourceMonthlyPlan } from './catalog-source';
import type { LanguageTrack } from './schema';
import { normalizePathId, normalizeLanguageId, normalizeBackendId, moduleMatchesTrackSelection } from './track-selection';
import { getEnrichedModuleById } from './module-reader';

const CATALOG_SOURCE = data as unknown as { monthly_plan: SourceMonthlyPlan[]; weekly_plan: SourceWeeklyPlan[] };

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
      .map(id => getEnrichedModuleById(id))
      .filter((m): m is EnrichedModule => Boolean(m))
      .filter(m => moduleMatchesTrackSelection(m, canonicalPath, canonicalLang, canonicalBackend));

    const stretchModules = w.stretch_module_ids
      .map(id => getEnrichedModuleById(id))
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
      .map(id => getEnrichedModuleById(id))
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

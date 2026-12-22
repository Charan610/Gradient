import data from '../generated/modules.json';
import type { EnrichedModule, RawPathAlias, BackendAlias } from './catalog-build';
import type { LanguageTrack } from './schema';
import { selectModules } from './track-selection';

const ENRICHED_MODULES = data as unknown as readonly EnrichedModule[];
const enrichedModuleByIdMap = new Map(ENRICHED_MODULES.map(m => [m.id, m]));

export function getModulesForPath(
  path: RawPathAlias | string,
  language?: LanguageTrack | string,
  backend?: BackendAlias | string
): readonly EnrichedModule[] {
  return selectModules(ENRICHED_MODULES, path, language, backend);
}

export function getAllModulesEnriched(): readonly EnrichedModule[] {
  return ENRICHED_MODULES;
}

export function getEnrichedModuleById(moduleId: string): EnrichedModule | undefined {
  return enrichedModuleByIdMap.get(moduleId);
}

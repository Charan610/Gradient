import data from '../generated/resources.json';
import type { EnrichedResource, ModuleResourcesResult } from './catalog-build';
import { getEnrichedModuleById } from './module-reader';

const ENRICHED_RESOURCES = data as unknown as readonly EnrichedResource[];
const enrichedResourceMap = new Map(ENRICHED_RESOURCES.map(r => [r.id, r]));

export function getAllResourcesEnriched(): readonly EnrichedResource[] {
  return ENRICHED_RESOURCES;
}

export function getEnrichedResourceById(resourceId: string): EnrichedResource | undefined {
  return enrichedResourceMap.get(resourceId);
}

export function getResourcesForModule(moduleId: string): ModuleResourcesResult | undefined {
  const mod = getEnrichedModuleById(moduleId);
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

import data from '../generated/projects.json';
import type { EnrichedProject } from './catalog-build';
import { resolveProjectBridgeId } from './project-bridge';

const ENRICHED_PROJECTS = data as unknown as readonly EnrichedProject[];

export function getEnrichedProjects(): readonly EnrichedProject[] {
  return ENRICHED_PROJECTS;
}

export function getEnrichedProjectById(projectId: string): EnrichedProject | undefined {
  const resolved = resolveProjectBridgeId(projectId);
  if (!resolved) return undefined;
  return ENRICHED_PROJECTS.find(p => p.id === resolved.sourceId);
}

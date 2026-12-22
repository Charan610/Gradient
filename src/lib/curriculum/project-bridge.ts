import type { ProjectBridgeResolution } from './catalog-build';

const PROJECT_BRIDGE_TABLE: ReadonlyArray<ProjectBridgeResolution> = [
  { sourceId: 'project-a', legacyId: 'PROJ-A' },
  { sourceId: 'project-b', legacyId: 'PROJ-B' },
  { sourceId: 'project-c', legacyId: 'PROJ-C' },
];

export function resolveProjectBridgeId(input: string): ProjectBridgeResolution | undefined {
  const key = input.trim().toLowerCase();
  return PROJECT_BRIDGE_TABLE.find(
    entry => entry.sourceId === key || entry.legacyId.toLowerCase() === key
  );
}

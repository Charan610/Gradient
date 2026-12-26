import { ARRAY_WINDOW_LABS, slidingWindowLab } from './array-window-labs';
import { DP_MATH_LABS } from './dp-math-labs';
import { LINEAR_STRUCTURE_LABS } from './linear-structure-labs';
import { TREE_GRAPH_LABS } from './tree-graph-labs';
import type { LabEngine } from './types';

export * from './types';
export * from './array-window-labs';
export * from './linear-structure-labs';
export * from './tree-graph-labs';
export * from './dp-math-labs';

export const ALL_LAB_ENGINES: readonly LabEngine<any>[] = Object.freeze([
  ...ARRAY_WINDOW_LABS,
  ...LINEAR_STRUCTURE_LABS,
  ...TREE_GRAPH_LABS,
  ...DP_MATH_LABS,
]);

export const LAB_ENGINE_BY_ID: Readonly<Record<string, LabEngine<any>>> = Object.freeze(
  Object.fromEntries(ALL_LAB_ENGINES.map((engine) => [engine.id, engine]))
);

export const ALL_LAB_IDS: readonly string[] = Object.freeze(ALL_LAB_ENGINES.map((e) => e.id));

export function getLabEngine(labId: string): LabEngine<any> | undefined {
  return LAB_ENGINE_BY_ID[labId];
}

export function getLabsForChapter(chapterNumber: number): LabEngine<any>[] {
  return ALL_LAB_ENGINES.filter((engine) => engine.chapterNumber === chapterNumber);
}

export { slidingWindowLab };

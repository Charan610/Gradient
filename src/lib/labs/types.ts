export type LabHighlightKind =
  | 'active'
  | 'window'
  | 'best'
  | 'pivot'
  | 'sorted'
  | 'found'
  | 'visited'
  | 'compare';

export type LabPointerColor = 'accent' | 'sage' | 'ink';

export interface LabPointer {
  index: number;
  label: string;
  color?: LabPointerColor;
}

export interface LabMetric {
  label: string;
  value: string | number;
}

export type LabAuxKind = 'stack' | 'queue' | 'deque' | 'map' | 'heap' | 'list';

export interface LabAuxStructure {
  label: string;
  kind: LabAuxKind;
  items: string[];
}

export interface LabMatrix {
  rows: (string | number)[][];
  rowLabels?: string[];
  colLabels?: string[];
  activeCell?: [number, number];
  bestCells?: Array<[number, number]>;
}

export type LabGraphNodeState = 'default' | 'active' | 'visited' | 'queued' | 'done';
export type LabGraphEdgeState = 'default' | 'active' | 'tree';

export interface LabGraphNode {
  id: string;
  label: string;
  x: number;
  y: number;
  state?: LabGraphNodeState;
}

export interface LabGraphEdge {
  from: string;
  to: string;
  weight?: number | string;
  directed?: boolean;
  state?: LabGraphEdgeState;
}

export interface LabGraph {
  nodes: LabGraphNode[];
  edges: LabGraphEdge[];
  note?: string;
}

export interface LabStep {
  stepIndex: number;
  title: string;
  explanation: string;
  array?: (number | string)[];
  highlights?: Record<number, LabHighlightKind>;
  pointers?: LabPointer[];
  metrics?: LabMetric[];
  auxStructures?: LabAuxStructure[];
  matrix?: LabMatrix;
  graph?: LabGraph;
}

export interface LabComplexity {
  time: string;
  space: string;
}

export interface LabTrace {
  steps: LabStep[];
  finalResultLabel: string;
  complexity: LabComplexity;
  error?: string;
}

export type LabKind =
  | 'array-window'
  | 'two-pointer'
  | 'linear-structure'
  | 'matrix'
  | 'tree'
  | 'graph'
  | 'dp-table'
  | 'growth-chart'
  | 'bit-level'
  | 'design';

export interface LabCustomField {
  key: string;
  label: string;
  kind: 'number-array' | 'number' | 'text';
  placeholder?: string;
  min?: number;
  max?: number;
}

export interface LabPreset<TInput = unknown> {
  id: string;
  label: string;
  description?: string;
  input: TInput;
}

export interface LabEngine<TInput = unknown> {
  id: string;
  title: string;
  chapterNumber: number;
  kind: LabKind;
  description: string;
  defaultInput: TInput;
  presets: LabPreset<TInput>[];
  customFields?: LabCustomField[];
  validateAndRun: (input: TInput) => LabTrace;
}

export const MAX_ARRAY_LENGTH = 20;

function deepFreeze<T>(value: T): T {
  if (value === null || typeof value !== 'object') {
    return value;
  }
  if (Array.isArray(value)) {
    for (const item of value) {
      deepFreeze(item);
    }
  } else {
    for (const key of Object.keys(value)) {
      deepFreeze((value as Record<string, unknown>)[key]);
    }
  }
  return Object.freeze(value);
}

/**
 * Clones and deeply freezes a single step snapshot so forward/backward stepping
 * always restores exact, uncorrupted state.
 */
export function createImmutableStep(step: LabStep): LabStep {
  const cloned: LabStep = {
    stepIndex: step.stepIndex,
    title: step.title,
    explanation: step.explanation,
  };

  if (step.array !== undefined) {
    cloned.array = [...step.array];
  }
  if (step.highlights !== undefined) {
    cloned.highlights = { ...step.highlights };
  }
  if (step.pointers !== undefined) {
    cloned.pointers = step.pointers.map((p) => ({ ...p }));
  }
  if (step.metrics !== undefined) {
    cloned.metrics = step.metrics.map((m) => ({ ...m }));
  }
  if (step.auxStructures !== undefined) {
    cloned.auxStructures = step.auxStructures.map((a) => ({
      label: a.label,
      kind: a.kind,
      items: [...a.items],
    }));
  }
  if (step.matrix !== undefined) {
    cloned.matrix = {
      rows: step.matrix.rows.map((r) => [...r]),
      ...(step.matrix.rowLabels ? { rowLabels: [...step.matrix.rowLabels] } : {}),
      ...(step.matrix.colLabels ? { colLabels: [...step.matrix.colLabels] } : {}),
      ...(step.matrix.activeCell
        ? { activeCell: [step.matrix.activeCell[0], step.matrix.activeCell[1]] as [number, number] }
        : {}),
      ...(step.matrix.bestCells
        ? { bestCells: step.matrix.bestCells.map(([r, c]) => [r, c] as [number, number]) }
        : {}),
    };
  }
  if (step.graph !== undefined) {
    cloned.graph = {
      nodes: step.graph.nodes.map((n) => ({ ...n })),
      edges: step.graph.edges.map((e) => ({ ...e })),
      ...(step.graph.note !== undefined ? { note: step.graph.note } : {}),
    };
  }

  return deepFreeze(cloned);
}

/**
 * Helper for building a sequential LabTrace from step draft objects.
 */
export class StepRecorder {
  private readonly steps: LabStep[] = [];

  push(draft: Omit<LabStep, 'stepIndex'>): void {
    this.steps.push(
      createImmutableStep({
        ...draft,
        stepIndex: this.steps.length,
      })
    );
  }

  finish(finalResultLabel: string, complexity: LabComplexity): LabTrace {
    return Object.freeze({
      steps: Object.freeze([...this.steps]) as LabStep[],
      finalResultLabel,
      complexity: Object.freeze({ ...complexity }),
    });
  }
}

export function errorTrace(message: string, complexity: LabComplexity): LabTrace {
  const emptySteps: LabStep[] = [];
  return Object.freeze({
    steps: Object.freeze(emptySteps) as LabStep[],
    finalResultLabel: 'Invalid input',
    complexity: Object.freeze({ ...complexity }),
    error: message,
  });
}

export function validateNumberArray(
  raw: unknown,
  opts: {
    fieldName?: string;
    minLength?: number;
    maxLength?: number;
    integersOnly?: boolean;
    minValue?: number;
    maxValue?: number;
  } = {}
): { ok: true; nums: number[] } | { ok: false; error: string } {
  const fieldName = opts.fieldName ?? 'Array';
  const minLength = opts.minLength ?? 1;
  const maxLength = opts.maxLength ?? MAX_ARRAY_LENGTH;

  if (!Array.isArray(raw)) {
    return { ok: false, error: `${fieldName} must be a list of numbers.` };
  }
  if (raw.length < minLength) {
    return {
      ok: false,
      error: `${fieldName} must contain at least ${minLength} ${minLength === 1 ? 'element' : 'elements'}.`,
    };
  }
  if (raw.length > maxLength) {
    return {
      ok: false,
      error: `${fieldName} length must be ${maxLength} or fewer elements (received ${raw.length}).`,
    };
  }

  const nums: number[] = [];
  for (let i = 0; i < raw.length; i += 1) {
    const val = raw[i];
    if (typeof val !== 'number' || !Number.isFinite(val)) {
      return { ok: false, error: `${fieldName} contains an invalid number at index ${i}.` };
    }
    if (opts.integersOnly && !Number.isInteger(val)) {
      return { ok: false, error: `${fieldName} values must be integers (index ${i} is ${val}).` };
    }
    if (opts.minValue !== undefined && val < opts.minValue) {
      return { ok: false, error: `${fieldName} values must be >= ${opts.minValue} (index ${i} is ${val}).` };
    }
    if (opts.maxValue !== undefined && val > opts.maxValue) {
      return { ok: false, error: `${fieldName} values must be <= ${opts.maxValue} (index ${i} is ${val}).` };
    }
    nums.push(val);
  }

  return { ok: true, nums };
}

export function validateWindowK(
  rawK: unknown,
  arrayLength: number
): { ok: true; k: number } | { ok: false; error: string } {
  if (typeof rawK !== 'number' || !Number.isFinite(rawK) || !Number.isInteger(rawK)) {
    return { ok: false, error: 'Window size k must be an integer.' };
  }
  if (rawK < 1 || rawK > arrayLength) {
    return {
      ok: false,
      error: `Window size k must satisfy 1 <= k <= ${arrayLength} (received ${rawK}).`,
    };
  }
  return { ok: true, k: rawK };
}

export function parseNumberListString(raw: string): number[] | null {
  const trimmed = raw.trim();
  if (!trimmed) return [];
  const parts = trimmed.split(/[\s,]+/).filter(Boolean);
  const parsed: number[] = [];
  for (const part of parts) {
    const num = Number(part);
    if (!Number.isFinite(num)) {
      return null;
    }
    parsed.push(num);
  }
  return parsed;
}

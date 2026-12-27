import { describe, expect, it } from 'vitest';
import {
  ALL_LAB_ENGINES,
  ALL_LAB_IDS,
  getLabEngine,
  slidingWindowLab,
  type LabStep,
} from '../src/lib/labs';

const REQUIRED_LAB_IDS = [
  'big-o-growth',
  'recursion-stack',
  'arrays-hashing',
  'sorting',
  'two-pointers',
  'sliding-window',
  'prefix-sum',
  'kadane',
  'binary-search',
  'cyclic-sort',
  'bit-manipulation',
  'matrix-traversal',
  'linked-list',
  'monotonic-stack',
  'monotonic-deque',
  'backtracking',
  'divide-conquer',
  'binary-tree',
  'trie',
  'heap',
  'intervals',
  'greedy',
  'lru-design',
  'graph-traversal',
  'union-find',
  'shortest-path',
  'dp-table',
  'string-matching',
  'segment-tree',
] as const;

function getMetric(step: LabStep, label: string): string | number | undefined {
  return step.metrics?.find((m) => m.label === label)?.value;
}

describe('DSA Visual Lab Engines Registry & Contract', () => {
  it('registers all 29 required lab IDs without omissions', () => {
    for (const id of REQUIRED_LAB_IDS) {
      const engine = getLabEngine(id);
      expect(engine, `Missing lab engine: ${id}`).toBeDefined();
      expect(engine!.id).toBe(id);
    }
    expect(ALL_LAB_IDS.length).toBe(REQUIRED_LAB_IDS.length);
    expect(new Set(ALL_LAB_IDS).size).toBe(REQUIRED_LAB_IDS.length);
  });

  it('every lab engine and every preset produces >= 3 sequential immutable steps', () => {
    for (const engine of ALL_LAB_ENGINES) {
      expect(engine.title.length).toBeGreaterThan(0);
      expect(engine.description.length).toBeGreaterThan(0);
      expect(engine.presets.length).toBeGreaterThanOrEqual(1);

      const defaultTrace = engine.validateAndRun(engine.defaultInput);
      expect(defaultTrace.error, `${engine.id} default error`).toBeUndefined();
      expect(defaultTrace.steps.length, `${engine.id} min steps`).toBeGreaterThanOrEqual(3);
      expect(defaultTrace.finalResultLabel.length).toBeGreaterThan(0);
      expect(defaultTrace.complexity.time.length).toBeGreaterThan(0);
      expect(defaultTrace.complexity.space.length).toBeGreaterThan(0);

      for (const preset of engine.presets) {
        const trace = engine.validateAndRun(preset.input);
        expect(trace.error, `${engine.id}:${preset.id} error`).toBeUndefined();
        expect(trace.steps.length, `${engine.id}:${preset.id} min steps`).toBeGreaterThanOrEqual(3);
        trace.steps.forEach((step, idx) => {
          expect(step.stepIndex).toBe(idx);
          expect(step.title.length).toBeGreaterThan(0);
          expect(step.explanation.length).toBeGreaterThan(0);
          expect(Object.isFrozen(step)).toBe(true);
        });
      }
    }
  });
});

describe('Flagship Sliding Window Lab', () => {
  it('traces [2, 1, 5, 1, 3, 2], k=3 yielding sums [8, 7, 9, 6], final [5, 1, 3], and exact stepBack restoration (3 -> 2 -> 1)', () => {
    const trace = slidingWindowLab.validateAndRun({
      nums: [2, 1, 5, 1, 3, 2],
      k: 3,
    });

    expect(trace.error).toBeUndefined();
    expect(trace.steps.length).toBe(6);

    // Step 1..4 represent the 4 window positions
    const windowSteps = trace.steps.slice(1, 5);
    const windowSums = windowSteps.map((s) => getMetric(s, 'sum'));
    expect(windowSums).toEqual([8, 7, 9, 6]);

    // Final winning window
    const finalStep = trace.steps[trace.steps.length - 1];
    expect(getMetric(finalStep, 'best')).toBe(9);
    expect(getMetric(finalStep, 'bestRange')).toBe('[2, 4]');
    expect(finalStep.highlights).toEqual({ 2: 'best', 3: 'best', 4: 'best' });
    expect(trace.finalResultLabel).toContain('[5, 1, 3]');

    // Simulate step navigation backward: stepIndex 3 -> 2 -> 1
    let currentIndex = 3;
    const step3 = trace.steps[currentIndex];
    expect(getMetric(step3, 'sum')).toBe(9);
    expect(step3.highlights).toEqual({ 2: 'window', 3: 'window', 4: 'window' });

    currentIndex -= 1; // 3 -> 2
    const step2 = trace.steps[currentIndex];
    expect(step2.stepIndex).toBe(2);
    expect(getMetric(step2, 'sum')).toBe(7);
    expect(getMetric(step2, 'best')).toBe(8);
    expect(getMetric(step2, 'bestRange')).toBe('[0, 2]');
    expect(step2.highlights).toEqual({ 1: 'window', 2: 'window', 3: 'window' });

    currentIndex -= 1; // 2 -> 1
    const step1 = trace.steps[currentIndex];
    expect(step1.stepIndex).toBe(1);
    expect(getMetric(step1, 'sum')).toBe(8);
    expect(getMetric(step1, 'best')).toBe(8);
    expect(getMetric(step1, 'bestRange')).toBe('[0, 2]');
    expect(step1.highlights).toEqual({ 0: 'window', 1: 'window', 2: 'window' });
  });

  it('supports variable-window presets and validates invalid custom inputs safely', () => {
    const smallest = slidingWindowLab.validateAndRun(slidingWindowLab.presets[1].input);
    expect(smallest.error).toBeUndefined();
    expect(smallest.finalResultLabel).toContain('2');

    const longest = slidingWindowLab.validateAndRun(slidingWindowLab.presets[2].input);
    expect(longest.error).toBeUndefined();
    expect(longest.finalResultLabel).toContain('3');

    // Invalid custom inputs
    expect(slidingWindowLab.validateAndRun({ nums: [], k: 1 }).error).toBeTruthy();
    expect(slidingWindowLab.validateAndRun({ nums: [1, 2, 3], k: 0 }).error).toBeTruthy();
    expect(slidingWindowLab.validateAndRun({ nums: [1, 2, 3], k: 4 }).error).toBeTruthy();
    expect(
      slidingWindowLab.validateAndRun({
        nums: Array.from({ length: 21 }, (_, i) => i + 1),
        k: 3,
      }).error
    ).toBeTruthy();
    expect(slidingWindowLab.validateAndRun({ nums: [1, Number.NaN, 3], k: 2 }).error).toBeTruthy();
  });
});

describe('Direct Reference Cross-Checks', () => {
  it('cross-checks kadane against brute-force O(n^2) max subarray sum', () => {
    const engine = getLabEngine('kadane')!;
    const refMaxSubarray = (nums: number[]) => {
      let best = -Infinity;
      for (let i = 0; i < nums.length; i += 1) {
        let sum = 0;
        for (let j = i; j < nums.length; j += 1) {
          sum += nums[j];
          if (sum > best) best = sum;
        }
      }
      return best;
    };

    for (const nums of [
      [-2, 1, -3, 4, -1, 2, 1, -5, 4],
      [-5, -2, -8, -1, -4],
      [3, -1, 4, -2, 5, -9, 2],
    ]) {
      const trace = engine.validateAndRun({ nums });
      const finalStep = trace.steps[trace.steps.length - 1];
      expect(getMetric(finalStep, 'bestSum')).toBe(refMaxSubarray(nums));
    }
  });

  it('cross-checks binary-search against linear scan index lookup', () => {
    const engine = getLabEngine('binary-search')!;
    const cases = [
      { nums: [-1, 0, 3, 5, 9, 12], target: 9 },
      { nums: [-1, 0, 3, 5, 9, 12], target: 2 },
      { nums: [1, 3, 5, 7, 9], target: 1 },
      { nums: [1, 3, 5, 7, 9], target: 9 },
    ];

    for (const c of cases) {
      const trace = engine.validateAndRun({ mode: 'exact', ...c });
      const finalStep = trace.steps[trace.steps.length - 1];
      expect(getMetric(finalStep, 'resultIndex')).toBe(c.nums.indexOf(c.target));
    }
  });

  it('cross-checks monotonic-deque against direct O(n * k) window max', () => {
    const engine = getLabEngine('monotonic-deque')!;
    const refWindowMax = (nums: number[], k: number) => {
      const out: number[] = [];
      for (let i = 0; i <= nums.length - k; i += 1) {
        out.push(Math.max(...nums.slice(i, i + k)));
      }
      return out;
    };

    for (const tc of [
      { nums: [1, 3, -1, -3, 5, 3, 6, 7], k: 3 },
      { nums: [9, 10, 9, -7, -4, -8, 2, -6], k: 5 },
      { nums: [4, 2, 12, 3, 8, 7], k: 2 },
    ]) {
      const trace = engine.validateAndRun(tc);
      const finalStep = trace.steps[trace.steps.length - 1];
      expect(finalStep.array).toEqual(refWindowMax(tc.nums, tc.k));
    }
  });

  it('cross-checks intervals merge against direct sort-and-sweep reference', () => {
    const engine = getLabEngine('intervals')!;
    const refMerge = (intervals: Array<[number, number]>) => {
      const sorted = [...intervals].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
      const res: Array<[number, number]> = [[...sorted[0]] as [number, number]];
      for (let i = 1; i < sorted.length; i += 1) {
        const last = res[res.length - 1];
        if (sorted[i][0] <= last[1]) {
          last[1] = Math.max(last[1], sorted[i][1]);
        } else {
          res.push([...sorted[i]] as [number, number]);
        }
      }
      return res.map(([s, e]) => `[${s}, ${e}]`);
    };

    for (const intervals of [
      [[1, 3], [2, 6], [8, 10], [15, 18]] as Array<[number, number]>,
      [[6, 8], [1, 9], [2, 4], [4, 7]] as Array<[number, number]>,
      [[1, 4], [4, 5]] as Array<[number, number]>,
    ]) {
      const trace = engine.validateAndRun({ intervals });
      const finalStep = trace.steps[trace.steps.length - 1];
      expect(finalStep.array).toEqual(refMerge(intervals));
    }
  });

  it('cross-checks union-find component counts against BFS connected components', () => {
    const engine = getLabEngine('union-find')!;
    const refComponents = (n: number, pairs: Array<[number, number]>) => {
      const adj: number[][] = Array.from({ length: n }, () => []);
      for (const [u, v] of pairs) {
        adj[u].push(v);
        adj[v].push(u);
      }
      const seen = new Set<number>();
      let count = 0;
      for (let i = 0; i < n; i += 1) {
        if (seen.has(i)) continue;
        count += 1;
        const q = [i];
        seen.add(i);
        while (q.length > 0) {
          const cur = q.shift()!;
          for (const nxt of adj[cur]) {
            if (!seen.has(nxt)) {
              seen.add(nxt);
              q.push(nxt);
            }
          }
        }
      }
      return count;
    };

    const pairs: Array<[number, number]> = [
      [0, 1],
      [1, 2],
      [3, 4],
      [2, 4],
    ];
    const trace = engine.validateAndRun({ n: 5, pairs });
    const finalStep = trace.steps[trace.steps.length - 1];
    expect(getMetric(finalStep, 'components')).toBe(refComponents(5, pairs));

    // Also test partial pairs (2 components)
    const partialPairs: Array<[number, number]> = [
      [0, 1],
      [3, 4],
    ];
    const partialTrace = engine.validateAndRun({ n: 5, pairs: partialPairs });
    expect(getMetric(partialTrace.steps[partialTrace.steps.length - 1], 'components')).toBe(
      refComponents(5, partialPairs)
    );
  });

  it('cross-checks dp-table (0/1 Knapsack & LCS) against brute-force subset & recurrence references', () => {
    const engine = getLabEngine('dp-table')!;

    const refKnapsack = (weights: number[], values: number[], capacity: number) => {
      let best = 0;
      const n = weights.length;
      for (let mask = 0; mask < 1 << n; mask += 1) {
        let w = 0;
        let v = 0;
        for (let i = 0; i < n; i += 1) {
          if (mask & (1 << i)) {
            w += weights[i];
            v += values[i];
          }
        }
        if (w <= capacity && v > best) best = v;
      }
      return best;
    };

    const ksTrace = engine.validateAndRun({
      mode: 'knapsack',
      weights: [1, 3, 4],
      values: [15, 20, 30],
      capacity: 4,
    });
    const ksFinal = ksTrace.steps[ksTrace.steps.length - 1];
    expect(getMetric(ksFinal, 'maxValue')).toBe(refKnapsack([1, 3, 4], [15, 20, 30], 4));

    const refLcs = (a: string, b: string) => {
      const dp = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0));
      for (let i = 1; i <= a.length; i += 1) {
        for (let j = 1; j <= b.length; j += 1) {
          dp[i][j] =
            a[i - 1] === b[j - 1]
              ? 1 + dp[i - 1][j - 1]
              : Math.max(dp[i - 1][j], dp[i][j - 1]);
        }
      }
      return dp[a.length][b.length];
    };

    const lcsTrace = engine.validateAndRun({ mode: 'lcs', s1: 'abcde', s2: 'ace' });
    const lcsFinal = lcsTrace.steps[lcsTrace.steps.length - 1];
    expect(getMetric(lcsFinal, 'lcsLength')).toBe(refLcs('abcde', 'ace'));
  });

  it('cross-checks prefix-sum range query against direct slice sum', () => {
    const engine = getLabEngine('prefix-sum')!;
    const nums = [2, 4, 1, 5, 3, 6];
    for (const [l, r] of [
      [0, 5],
      [1, 4],
      [2, 2],
      [0, 2],
    ] as Array<[number, number]>) {
      const expected = nums.slice(l, r + 1).reduce((a, b) => a + b, 0);
      const trace = engine.validateAndRun({ mode: 'range-query', nums, l, r });
      const finalStep = trace.steps[trace.steps.length - 1];
      expect(getMetric(finalStep, 'rangeSum')).toBe(expected);
    }
  });

  it('verifies deterministic results across remaining core algorithms (KMP, Dijkstra, Segment Tree, Monotonic Stack, LRU, Bit, Matrix, Greedy, Sorting)', () => {
    // Big-O growth n=1,2,4,8,16
    const bigO = getLabEngine('big-o-growth')!.validateAndRun({ nValues: [1, 2, 4, 8, 16] });
    const bigOFinal = bigO.steps[bigO.steps.length - 1];
    expect(bigOFinal.matrix?.rows.map((r) => r[4])).toEqual([1, 4, 16, 64, 256]);

    // Monotonic stack daily temperatures
    const mStack = getLabEngine('monotonic-stack')!.validateAndRun({
      nums: [73, 74, 75, 71, 69, 72, 76, 73],
    });
    expect(mStack.steps[mStack.steps.length - 1].array).toEqual([1, 1, 4, 2, 1, 1, 0, 0]);

    // Shortest path Dijkstra
    const sp = getLabEngine('shortest-path')!.validateAndRun({ source: 0 });
    expect(sp.steps[sp.steps.length - 1].array).toEqual([0, 3, 1, 4, 7]);

    // Segment tree sum[1..4] on [2, 5, 1, 4, 9, 3]
    const seg = getLabEngine('segment-tree')!.validateAndRun({
      nums: [2, 5, 1, 4, 9, 3],
      queryL: 1,
      queryR: 4,
    });
    expect(getMetric(seg.steps[seg.steps.length - 1], 'querySum')).toBe(19);

    // KMP string matching
    const kmp = getLabEngine('string-matching')!.validateAndRun({
      text: 'ababcabcabababd',
      pattern: 'ababd',
    });
    expect(kmp.finalResultLabel).toContain('10');

    // LRU capacity=2 eviction
    const lru = getLabEngine('lru-design')!.validateAndRun(getLabEngine('lru-design')!.defaultInput);
    expect(getMetric(lru.steps[lru.steps.length - 1], 'evicted')).toBe('2:2');
    expect(lru.steps[lru.steps.length - 1].auxStructures?.[0].items).toEqual(['3:3', '1:1']);

    // Greedy Jump Game
    const greedy = getLabEngine('greedy')!;
    expect(getMetric(greedy.validateAndRun({ nums: [2, 3, 1, 1, 4] }).steps.at(-1)!, 'reachable')).toBe('true');
    expect(getMetric(greedy.validateAndRun({ nums: [3, 2, 1, 0, 4] }).steps.at(-1)!, 'reachable')).toBe('false');

    // Bit manipulation single number
    const bit = getLabEngine('bit-manipulation')!.validateAndRun({
      mode: 'single-number',
      nums: [4, 1, 2, 1, 2],
    });
    expect(getMetric(bit.steps.at(-1)!, 'singleNumber')).toBe(4);

    // Matrix 3x3 spiral
    const mat = getLabEngine('matrix-traversal')!.validateAndRun(getLabEngine('matrix-traversal')!.defaultInput);
    expect(mat.steps.at(-1)!.array).toEqual([1, 2, 3, 6, 9, 8, 7, 4, 5]);

    // Merge sort & cyclic sort
    const dc = getLabEngine('divide-conquer')!.validateAndRun({ nums: [38, 27, 43, 3, 9, 82, 10] });
    expect(dc.steps.at(-1)!.array).toEqual([3, 9, 10, 27, 38, 43, 82]);
    const cs = getLabEngine('cyclic-sort')!.validateAndRun({ nums: [3, 1, 5, 4, 2] });
    expect(cs.steps.at(-1)!.array).toEqual([1, 2, 3, 4, 5]);
  });
});

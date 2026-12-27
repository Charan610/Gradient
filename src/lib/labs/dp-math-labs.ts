import {
  StepRecorder,
  errorTrace,
  validateNumberArray,
  type LabEngine,
  type LabHighlightKind,
  type LabTrace,
} from './types';

function makeRangeHighlights(
  start: number,
  end: number,
  kind: LabHighlightKind,
  base: Record<number, LabHighlightKind> = {}
): Record<number, LabHighlightKind> {
  const next = { ...base };
  for (let idx = start; idx <= end; idx += 1) {
    next[idx] = kind;
  }
  return next;
}

// ==============================================================================
// 1. BIG O GROWTH (Ch 2): Operation Counts across n = [1, 2, 4, 8, 16]
// ==============================================================================

export interface BigOGrowthInput {
  nValues: number[];
}

export const bigOGrowthLab: LabEngine<BigOGrowthInput> = {
  id: 'big-o-growth',
  title: 'Big O Growth: Operation Scaling Table',
  chapterNumber: 2,
  kind: 'growth-chart',
  description:
    'Compare exact operation counts as input size doubles across O(1), O(log n), O(n), O(n log n), and O(n^2).',
  defaultInput: { nValues: [1, 2, 4, 8, 16] },
  presets: [
    {
      id: 'big-o-powers-of-2',
      label: 'Doubling n = [1, 2, 4, 8, 16]',
      input: { nValues: [1, 2, 4, 8, 16] },
    },
    {
      id: 'big-o-large-scale',
      label: 'Larger Jump n = [1, 4, 16, 64, 256]',
      input: { nValues: [1, 4, 16, 64, 256] },
    },
  ],
  validateAndRun(input): LabTrace {
    const complexity = { time: 'O(1) comparison table', space: 'O(1)' };
    const check = validateNumberArray(input?.nValues, {
      minLength: 2,
      maxLength: 8,
      integersOnly: true,
      minValue: 1,
    });
    if (!check.ok) return errorTrace(check.error, complexity);
    const nValues = check.nums;
    const rowLabels = ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)', 'O(n^2)'];
    const colLabels = nValues.map((n) => `n=${n}`);
    const grid: Array<Array<number | string>> = rowLabels.map(() =>
      new Array<number | string>(nValues.length).fill('·')
    );
    const recorder = new StepRecorder();

    const computeCol = (n: number): number[] => {
      const logN = Math.round(Math.log2(n) * 100) / 100;
      const nLogN = Math.round(n * Math.log2(n) * 100) / 100;
      return [1, logN, n, nLogN, n * n];
    };

    recorder.push({
      title: 'Initialize complexity comparison matrix',
      explanation: `Evaluate operation counts for input sizes [${nValues.join(', ')}] across 5 asymptotic classes.`,
      array: nValues,
      highlights: {},
      metrics: [{ label: 'sizesCount', value: nValues.length }],
      matrix: {
        rows: grid.map((r) => [...r]),
        rowLabels,
        colLabels,
      },
    });

    for (let col = 0; col < nValues.length; col += 1) {
      const n = nValues[col];
      const ops = computeCol(n);
      for (let r = 0; r < rowLabels.length; r += 1) {
        grid[r][col] = ops[r];
      }

      const bestCells: Array<[number, number]> = [];
      for (let c = 0; c <= col; c += 1) {
        bestCells.push([0, c], [1, c]);
      }

      recorder.push({
        title: `Evaluate n = ${n}: O(n) = ${ops[2]} vs O(n^2) = ${ops[4]}`,
        explanation: `At n = ${n}: O(1)=${ops[0]}, O(log n)=${ops[1]}, O(n)=${ops[2]}, O(n log n)=${ops[3]}, O(n^2)=${ops[4]} (${ops[4] / ops[2]}x slower than linear).`,
        array: ops,
        highlights: { 0: 'best', 1: 'best', 2: 'window', 4: 'compare' },
        metrics: [
          { label: 'n', value: n },
          { label: 'O(log n)', value: ops[1] },
          { label: 'O(n log n)', value: ops[3] },
          { label: 'O(n^2)', value: ops[4] },
        ],
        auxStructures: [
          {
            label: `ops at n=${n}`,
            kind: 'list',
            items: rowLabels.map((lbl, idx) => `${lbl}: ${ops[idx]}`),
          },
        ],
        matrix: {
          rows: grid.map((r) => [...r]),
          rowLabels,
          colLabels,
          activeCell: [4, col],
          bestCells,
        },
      });
    }

    const lastOps = computeCol(nValues[nValues.length - 1]);
    return recorder.finish(
      `At n=${nValues[nValues.length - 1]}: O(log n)=${lastOps[1]} vs O(n^2)=${lastOps[4]}`,
      complexity
    );
  },
};

// ==============================================================================
// 2. BIT MANIPULATION (Ch 15): XOR Cancellation & Set-Bit Counting
// ==============================================================================

export interface BitManipulationInput {
  mode?: 'single-number' | 'count-bits';
  nums?: number[];
  value?: number;
}

function toBin(n: number, bits = 6): string {
  const masked = n & ((1 << bits) - 1);
  return masked.toString(2).padStart(bits, '0');
}

export const bitManipulationLab: LabEngine<BitManipulationInput> = {
  id: 'bit-manipulation',
  title: 'Bit Manipulation: XOR Cancellation & Bit Masks',
  chapterNumber: 15,
  kind: 'bit-level',
  description:
    'Since x ^ x = 0 and x ^ 0 = x, XORing all elements cancels every duplicate pair in O(n) time and O(1) space.',
  defaultInput: { mode: 'single-number', nums: [4, 1, 2, 1, 2] },
  presets: [
    {
      id: 'xor-single-number',
      label: 'Single Number XOR [4, 1, 2, 1, 2]',
      input: { mode: 'single-number', nums: [4, 1, 2, 1, 2] },
    },
    {
      id: 'kernighan-bits',
      label: 'Brian Kernighan n & (n - 1) on n = 29',
      input: { mode: 'count-bits', value: 29 },
    },
  ],
  customFields: [
    { key: 'nums', label: 'Numbers (comma-separated)', kind: 'number-array', placeholder: '4, 1, 2, 1, 2' },
  ],
  validateAndRun(input): LabTrace {
    const mode = input?.mode ?? 'single-number';
    if (mode === 'count-bits') {
      const complexity = { time: 'O(popcount)', space: 'O(1)' };
      const startVal = input?.value ?? 29;
      if (typeof startVal !== 'number' || !Number.isInteger(startVal) || startVal < 0 || startVal > 63) {
        return errorTrace('Value must be an integer between 0 and 63.', complexity);
      }
      let n = startVal;
      let count = 0;
      const recorder = new StepRecorder();
      recorder.push({
        title: `Initialize n = ${n} (${toBin(n)})`,
        explanation: 'Each iteration clears the lowest set bit with n = n & (n - 1).',
        array: Array.from(toBin(n)),
        highlights: {},
        metrics: [
          { label: 'n', value: n },
          { label: 'binary', value: toBin(n) },
          { label: 'setBits', value: 0 },
        ],
      });

      while (n > 0) {
        const prev = n;
        const minusOne = n - 1;
        n = n & minusOne;
        count += 1;
        recorder.push({
          title: `Clear lowest set bit: ${prev} & ${minusOne} = ${n}`,
          explanation: `${toBin(prev)} & ${toBin(minusOne)} = ${toBin(n)} (count = ${count}).`,
          array: Array.from(toBin(n)),
          highlights: makeRangeHighlights(0, 5, n === 0 ? 'sorted' : 'active'),
          metrics: [
            { label: 'n', value: n },
            { label: 'binary', value: toBin(n) },
            { label: 'setBits', value: count },
          ],
          matrix: {
            rows: [
              Array.from(toBin(prev)),
              Array.from(toBin(minusOne)),
              Array.from(toBin(n)),
            ],
            rowLabels: ['n', 'n - 1', 'n & (n - 1)'],
            colLabels: ['b5', 'b4', 'b3', 'b2', 'b1', 'b0'],
          },
        });
      }

      return recorder.finish(`Popcount(${startVal}) = ${count}`, complexity);
    }

    const complexity = { time: 'O(n)', space: 'O(1)' };
    const check = validateNumberArray(input?.nums, {
      minLength: 1,
      integersOnly: true,
      minValue: 0,
      maxValue: 63,
    });
    if (!check.ok) return errorTrace(check.error, complexity);
    const nums = check.nums;
    const recorder = new StepRecorder();
    let xorAcc = 0;

    recorder.push({
      title: 'Initialize xor = 0 (000000)',
      explanation: 'XOR is commutative and associative: duplicate bits flip twice back to 0.',
      array: nums,
      highlights: {},
      metrics: [
        { label: 'xor', value: 0 },
        { label: 'binary', value: toBin(0) },
      ],
      matrix: {
        rows: [Array.from(toBin(0))],
        rowLabels: ['xor'],
        colLabels: ['32', '16', '8', '4', '2', '1'],
      },
    });

    for (let i = 0; i < nums.length; i += 1) {
      const prevXor = xorAcc;
      const cur = nums[i];
      xorAcc ^= cur;
      recorder.push({
        title: `i = ${i}: ${prevXor} ^ ${cur} = ${xorAcc}`,
        explanation: `${toBin(prevXor)} ^ ${toBin(cur)} = ${toBin(xorAcc)} (${xorAcc}).`,
        array: nums,
        highlights: makeRangeHighlights(0, i - 1, 'visited', { [i]: 'active' }),
        pointers: [{ index: i, label: 'i', color: 'accent' }],
        metrics: [
          { label: 'current', value: cur },
          { label: 'xor', value: xorAcc },
          { label: 'binary', value: toBin(xorAcc) },
        ],
        matrix: {
          rows: [
            Array.from(toBin(prevXor)),
            Array.from(toBin(cur)),
            Array.from(toBin(xorAcc)),
          ],
          rowLabels: [`prev (${prevXor})`, `nums[${i}] (${cur})`, `xor (${xorAcc})`],
          colLabels: ['32', '16', '8', '4', '2', '1'],
          activeCell: [2, 5],
        },
      });
    }

    const uniqueIdx = nums.indexOf(xorAcc);
    recorder.push({
      title: `Unique survivor = ${xorAcc} (${toBin(xorAcc)})`,
      explanation: 'Every paired value cancelled to 0, leaving only the unpaired integer.',
      array: nums,
      highlights: uniqueIdx >= 0 ? { [uniqueIdx]: 'found' } : {},
      metrics: [
        { label: 'singleNumber', value: xorAcc },
        { label: 'binary', value: toBin(xorAcc) },
      ],
    });

    return recorder.finish(`Single non-duplicate value = ${xorAcc} (${toBin(xorAcc)})`, complexity);
  },
};

// ==============================================================================
// 3. MATRIX TRAVERSAL (Ch 16): Spiral Order Walk
// ==============================================================================

export interface MatrixTraversalInput {
  rows: number[][];
}

export const matrixTraversalLab: LabEngine<MatrixTraversalInput> = {
  id: 'matrix-traversal',
  title: 'Matrix Traversal: Boundary Spiral Order',
  chapterNumber: 16,
  kind: 'matrix',
  description:
    'Shrink top, right, bottom, and left boundaries inward after each directional sweep until all m * n cells are visited once.',
  defaultInput: {
    rows: [
      [1, 2, 3],
      [4, 5, 6],
      [7, 8, 9],
    ],
  },
  presets: [
    {
      id: 'spiral-3x3',
      label: '3x3 Matrix Spiral',
      input: {
        rows: [
          [1, 2, 3],
          [4, 5, 6],
          [7, 8, 9],
        ],
      },
    },
    {
      id: 'spiral-4x4',
      label: '4x4 Matrix Spiral',
      input: {
        rows: [
          [1, 2, 3, 4],
          [5, 6, 7, 8],
          [9, 10, 11, 12],
          [13, 14, 15, 16],
        ],
      },
    },
  ],
  validateAndRun(input): LabTrace {
    const complexity = { time: 'O(m * n)', space: 'O(1) extra' };
    const rows = input?.rows;
    if (!Array.isArray(rows) || rows.length === 0 || rows.length > 6) {
      return errorTrace('Matrix must have 1 to 6 rows.', complexity);
    }
    const colCount = rows[0]?.length ?? 0;
    if (colCount === 0 || colCount > 6 || rows.some((r) => !Array.isArray(r) || r.length !== colCount)) {
      return errorTrace('Matrix must be rectangular with 1 to 6 columns.', complexity);
    }

    let top = 0;
    let bottom = rows.length - 1;
    let left = 0;
    let right = colCount - 1;
    const spiral: number[] = [];
    const visitedCells: Array<[number, number]> = [];
    const recorder = new StepRecorder();
    const rowLabels = rows.map((_, r) => `r${r}`);
    const colLabels = Array.from({ length: colCount }, (_, c) => `c${c}`);

    recorder.push({
      title: `Initialize spiral bounds [${top}..${bottom}] x [${left}..${right}]`,
      explanation: 'Sweep top row -> right col -> bottom row -> left col, shrinking each boundary immediately.',
      array: [],
      metrics: [
        { label: 'bounds', value: `T=${top} B=${bottom} L=${left} R=${right}` },
        { label: 'visited', value: 0 },
      ],
      matrix: {
        rows: rows.map((r) => [...r]),
        rowLabels,
        colLabels,
      },
    });

    while (top <= bottom && left <= right) {
      for (let c = left; c <= right; c += 1) {
        spiral.push(rows[top][c]);
        visitedCells.push([top, c]);
        recorder.push({
          title: `Right -> (${top}, ${c}) = ${rows[top][c]}`,
          explanation: `Walk top row ${top} from col ${left} to ${right}.`,
          array: [...spiral],
          highlights: { [spiral.length - 1]: 'active' },
          metrics: [
            { label: 'direction', value: 'right' },
            { label: 'visited', value: spiral.length },
          ],
          matrix: {
            rows: rows.map((r) => [...r]),
            rowLabels,
            colLabels,
            activeCell: [top, c],
            bestCells: [...visitedCells],
          },
        });
      }
      top += 1;

      for (let r = top; r <= bottom; r += 1) {
        spiral.push(rows[r][right]);
        visitedCells.push([r, right]);
        recorder.push({
          title: `Down -> (${r}, ${right}) = ${rows[r][right]}`,
          explanation: `Walk right col ${right} from row ${top} to ${bottom}.`,
          array: [...spiral],
          highlights: { [spiral.length - 1]: 'active' },
          metrics: [
            { label: 'direction', value: 'down' },
            { label: 'visited', value: spiral.length },
          ],
          matrix: {
            rows: rows.map((r) => [...r]),
            rowLabels,
            colLabels,
            activeCell: [r, right],
            bestCells: [...visitedCells],
          },
        });
      }
      right -= 1;

      if (top <= bottom) {
        for (let c = right; c >= left; c -= 1) {
          spiral.push(rows[bottom][c]);
          visitedCells.push([bottom, c]);
          recorder.push({
            title: `Left -> (${bottom}, ${c}) = ${rows[bottom][c]}`,
            explanation: `Walk bottom row ${bottom} from col ${right} down to ${left}.`,
            array: [...spiral],
            highlights: { [spiral.length - 1]: 'active' },
            metrics: [
              { label: 'direction', value: 'left' },
              { label: 'visited', value: spiral.length },
            ],
            matrix: {
              rows: rows.map((r) => [...r]),
              rowLabels,
              colLabels,
              activeCell: [bottom, c],
              bestCells: [...visitedCells],
            },
          });
        }
        bottom -= 1;
      }

      if (left <= right) {
        for (let r = bottom; r >= top; r -= 1) {
          spiral.push(rows[r][left]);
          visitedCells.push([r, left]);
          recorder.push({
            title: `Up -> (${r}, ${left}) = ${rows[r][left]}`,
            explanation: `Walk left col ${left} from row ${bottom} up to ${top}.`,
            array: [...spiral],
            highlights: { [spiral.length - 1]: 'active' },
            metrics: [
              { label: 'direction', value: 'up' },
              { label: 'visited', value: spiral.length },
            ],
            matrix: {
              rows: rows.map((r) => [...r]),
              rowLabels,
              colLabels,
              activeCell: [r, left],
              bestCells: [...visitedCells],
            },
          });
        }
        left += 1;
      }
    }

    return recorder.finish(`Spiral order: [${spiral.join(', ')}]`, complexity);
  },
};

// ==============================================================================
// 4. DP TABLE (Ch 32 & Ch 35): 0/1 Knapsack & LCS Table
// ==============================================================================

export interface DpTableInput {
  mode?: 'knapsack' | 'lcs';
  weights?: number[];
  values?: number[];
  capacity?: number;
  s1?: string;
  s2?: string;
}

export const dpTableLab: LabEngine<DpTableInput> = {
  id: 'dp-table',
  title: 'Dynamic Programming: 0/1 Knapsack & LCS Table',
  chapterNumber: 32,
  kind: 'dp-table',
  description:
    'Tabulate overlapping subproblems bottom-up so each state transitions in O(1) from previously solved table cells.',
  defaultInput: { mode: 'knapsack', weights: [1, 3, 4], values: [15, 20, 30], capacity: 4 },
  presets: [
    {
      id: 'knapsack-01',
      label: '0/1 Knapsack w=[1,3,4], v=[15,20,30], cap=4',
      input: { mode: 'knapsack', weights: [1, 3, 4], values: [15, 20, 30], capacity: 4 },
    },
    {
      id: 'lcs-abcde-ace',
      label: 'Longest Common Subsequence ("abcde", "ace")',
      input: { mode: 'lcs', s1: 'abcde', s2: 'ace' },
    },
  ],
  validateAndRun(input): LabTrace {
    const mode = input?.mode ?? 'knapsack';

    if (mode === 'lcs') {
      const complexity = { time: 'O(m * n)', space: 'O(m * n)' };
      const s1 = (input?.s1 ?? 'abcde').trim();
      const s2 = (input?.s2 ?? 'ace').trim();
      if (!s1 || !s2 || s1.length > 8 || s2.length > 8) {
        return errorTrace('LCS strings must be between 1 and 8 characters.', complexity);
      }

      const m = s1.length;
      const n = s2.length;
      const dp: number[][] = Array.from({ length: m + 1 }, () => new Array<number>(n + 1).fill(0));
      const rowLabels = ['""', ...Array.from(s1).map((c) => `'${c}'`)];
      const colLabels = ['""', ...Array.from(s2).map((c) => `'${c}'`)];
      const recorder = new StepRecorder();

      recorder.push({
        title: `Initialize ${m + 1}x${n + 1} LCS DP table`,
        explanation: `Row 0 and column 0 represent empty prefixes with LCS = 0.`,
        metrics: [
          { label: 's1', value: s1 },
          { label: 's2', value: s2 },
          { label: 'lcsLength', value: 0 },
        ],
        matrix: {
          rows: dp.map((r) => [...r]),
          rowLabels,
          colLabels,
        },
      });

      for (let i = 1; i <= m; i += 1) {
        for (let j = 1; j <= n; j += 1) {
          const match = s1[i - 1] === s2[j - 1];
          dp[i][j] = match ? 1 + dp[i - 1][j - 1] : Math.max(dp[i - 1][j], dp[i][j - 1]);
          if (match || j === n) {
            recorder.push({
              title: match
                ? `Match '${s1[i - 1]}' == '${s2[j - 1]}' -> dp[${i}][${j}] = ${dp[i][j]}`
                : `Row ${i} ('${s1[i - 1]}') -> dp[${i}][${j}] = ${dp[i][j]}`,
              explanation: match
                ? `Characters match: 1 + dp[${i - 1}][${j - 1}] = ${dp[i][j]}.`
                : `Mismatch: max(dp[${i - 1}][${j}], dp[${i}][${j - 1}]) = ${dp[i][j]}.`,
              metrics: [
                { label: 'cell', value: `(${i}, ${j})` },
                { label: 'lcsLength', value: dp[i][j] },
              ],
              matrix: {
                rows: dp.map((r) => [...r]),
                rowLabels,
                colLabels,
                activeCell: [i, j],
              },
            });
          }
        }
      }

      // Traceback best cells
      const bestCells: Array<[number, number]> = [[m, n]];
      const chars: string[] = [];
      let ri = m;
      let ci = n;
      while (ri > 0 && ci > 0) {
        if (s1[ri - 1] === s2[ci - 1]) {
          chars.push(s1[ri - 1]);
          ri -= 1;
          ci -= 1;
          bestCells.push([ri, ci]);
        } else if (dp[ri - 1][ci] >= dp[ri][ci - 1]) {
          ri -= 1;
          bestCells.push([ri, ci]);
        } else {
          ci -= 1;
          bestCells.push([ri, ci]);
        }
      }
      const lcsStr = chars.reverse().join('');

      recorder.push({
        title: `LCS = "${lcsStr}" (length ${dp[m][n]})`,
        explanation: `Final corner dp[${m}][${n}] = ${dp[m][n]}.`,
        metrics: [
          { label: 'lcsLength', value: dp[m][n] },
          { label: 'subsequence', value: lcsStr },
        ],
        matrix: {
          rows: dp.map((r) => [...r]),
          rowLabels,
          colLabels,
          activeCell: [m, n],
          bestCells,
        },
      });

      return recorder.finish(`LCS("${s1}", "${s2}") = ${dp[m][n]} ("${lcsStr}")`, complexity);
    }

    // 0/1 Knapsack
    const complexity = { time: 'O(n * capacity)', space: 'O(n * capacity)' };
    const wCheck = validateNumberArray(input?.weights, { minLength: 1, maxLength: 6, integersOnly: true, minValue: 1 });
    if (!wCheck.ok) return errorTrace(wCheck.error, complexity);
    const vCheck = validateNumberArray(input?.values, { minLength: 1, maxLength: 6, integersOnly: true, minValue: 0 });
    if (!vCheck.ok) return errorTrace(vCheck.error, complexity);
    const weights = wCheck.nums;
    const values = vCheck.nums;
    if (weights.length !== values.length) {
      return errorTrace('Weights and values must have the same number of items.', complexity);
    }
    const capacity = input?.capacity ?? 4;
    if (typeof capacity !== 'number' || !Number.isInteger(capacity) || capacity < 0 || capacity > 10) {
      return errorTrace('Capacity must be an integer between 0 and 10.', complexity);
    }

    const n = weights.length;
    const dp: number[][] = Array.from({ length: n + 1 }, () => new Array<number>(capacity + 1).fill(0));
    const rowLabels = [
      '0 items',
      ...weights.map((w, i) => `item ${i + 1} (w=${w},v=${values[i]})`),
    ];
    const colLabels = Array.from({ length: capacity + 1 }, (_, c) => `cap ${c}`);
    const recorder = new StepRecorder();

    recorder.push({
      title: `Initialize ${n + 1}x${capacity + 1} Knapsack table`,
      explanation: `Base row 0 (0 items) and col 0 (capacity 0) are all 0.`,
      metrics: [
        { label: 'capacity', value: capacity },
        { label: 'maxValue', value: 0 },
      ],
      matrix: {
        rows: dp.map((r) => [...r]),
        rowLabels,
        colLabels,
      },
    });

    for (let i = 1; i <= n; i += 1) {
      const w = weights[i - 1];
      const v = values[i - 1];
      for (let c = 1; c <= capacity; c += 1) {
        const skip = dp[i - 1][c];
        const take = w <= c ? v + dp[i - 1][c - w] : null;
        dp[i][c] = take !== null ? Math.max(skip, take) : skip;

        recorder.push({
          title: `dp[${i}][${c}] = ${dp[i][c]} (item ${i}: w=${w}, v=${v})`,
          explanation:
            take !== null
              ? `max(skip=${skip}, take=${v} + dp[${i - 1}][${c - w}]=${dp[i - 1][c - w]}) = max(${skip}, ${take}) = ${dp[i][c]}.`
              : `w=${w} > cap=${c}, cannot take -> inherit skip=${skip}.`,
          metrics: [
            { label: 'skip', value: skip },
            { label: 'take', value: take === null ? 'n/a' : take },
            { label: 'dp[i][c]', value: dp[i][c] },
          ],
          matrix: {
            rows: dp.map((r) => [...r]),
            rowLabels,
            colLabels,
            activeCell: [i, c],
          },
        });
      }
    }

    const chosen: string[] = [];
    const bestCells: Array<[number, number]> = [[n, capacity]];
    let remCap = capacity;
    for (let i = n; i >= 1; i -= 1) {
      if (dp[i][remCap] !== dp[i - 1][remCap]) {
        chosen.push(`item ${i} (w=${weights[i - 1]},v=${values[i - 1]})`);
        remCap -= weights[i - 1];
      }
      bestCells.push([i - 1, remCap]);
    }
    chosen.reverse();

    recorder.push({
      title: `Optimal value = ${dp[n][capacity]}`,
      explanation: `Picked [${chosen.join(', ') || 'none'}] for total value ${dp[n][capacity]}.`,
      metrics: [
        { label: 'maxValue', value: dp[n][capacity] },
        { label: 'itemsPicked', value: chosen.length },
      ],
      auxStructures: [{ label: 'selectedItems', kind: 'list', items: chosen }],
      matrix: {
        rows: dp.map((r) => [...r]),
        rowLabels,
        colLabels,
        activeCell: [n, capacity],
        bestCells,
      },
    });

    return recorder.finish(`Max knapsack value = ${dp[n][capacity]}`, complexity);
  },
};

// ==============================================================================
// 5. STRING MATCHING (Ch 40): KMP LPS Build & Scan
// ==============================================================================

export interface StringMatchingInput {
  text: string;
  pattern: string;
}

export const stringMatchingLab: LabEngine<StringMatchingInput> = {
  id: 'string-matching',
  title: 'String Matching: KMP Prefix Function (LPS) & Scan',
  chapterNumber: 40,
  kind: 'array-window',
  description:
    'Precompute Longest Proper Prefix Also Suffix (LPS) on the pattern so mismatches jump j = lps[j - 1] without backing up text pointer i.',
  defaultInput: { text: 'ababcabcabababd', pattern: 'ababd' },
  presets: [
    {
      id: 'kmp-ababd',
      label: 'Find "ababd" in "ababcabcabababd"',
      input: { text: 'ababcabcabababd', pattern: 'ababd' },
    },
    {
      id: 'kmp-aabaa',
      label: 'Find "ababc" in "ababaababc"',
      input: { text: 'ababaababc', pattern: 'ababc' },
    },
  ],
  customFields: [
    { key: 'text', label: 'Text string (1..20 chars)', kind: 'text', placeholder: 'ababcabcabababd' },
    { key: 'pattern', label: 'Pattern string (1..10 chars)', kind: 'text', placeholder: 'ababd' },
  ],
  validateAndRun(input): LabTrace {
    const complexity = { time: 'O(n + m)', space: 'O(m)' };
    const text = typeof input?.text === 'string' ? input.text.trim() : '';
    const pattern = typeof input?.pattern === 'string' ? input.pattern.trim() : '';
    if (!text || text.length > 20) {
      return errorTrace('Text must be between 1 and 20 characters.', complexity);
    }
    if (!pattern || pattern.length > 10 || pattern.length > text.length) {
      return errorTrace(`Pattern must be 1..${Math.min(10, text.length)} characters and <= text length.`, complexity);
    }

    const recorder = new StepRecorder();
    const lps = new Array<number>(pattern.length).fill(0);
    const patChars = Array.from(pattern);
    const textChars = Array.from(text);

    recorder.push({
      title: `Phase 1: Build LPS table for "${pattern}"`,
      explanation: 'Compute longest proper prefix == suffix for every pattern prefix so text pointer i never moves backward.',
      array: patChars,
      highlights: {},
      metrics: [{ label: 'phase', value: 'build-lps' }],
      auxStructures: [{ label: 'lps[]', kind: 'list', items: lps.map((v, idx) => `${pattern[idx]}:${v}`) }],
    });

    let len = 0;
    let pi = 1;
    while (pi < pattern.length) {
      if (pattern[pi] === pattern[len]) {
        len += 1;
        lps[pi] = len;
        recorder.push({
          title: `LPS[${pi}] = ${len} ('${pattern[pi]}' == '${pattern[len - 1]}')`,
          explanation: `Extended prefix-suffix match to length ${len}.`,
          array: patChars,
          highlights: makeRangeHighlights(0, len - 1, 'best', { [pi]: 'found' }),
          pointers: [{ index: pi, label: 'i', color: 'accent' }],
          metrics: [
            { label: 'phase', value: 'build-lps' },
            { label: 'len', value: len },
          ],
          auxStructures: [{ label: 'lps[]', kind: 'list', items: lps.map((v, idx) => `${pattern[idx]}:${v}`) }],
        });
        pi += 1;
      } else if (len !== 0) {
        len = lps[len - 1];
      } else {
        lps[pi] = 0;
        pi += 1;
      }
    }

    recorder.push({
      title: `Phase 2: Scan "${text}" with lps = [${lps.join(', ')}]`,
      explanation: 'Compare text[i] vs pattern[j]; on mismatch, jump j = lps[j - 1] instead of resetting i.',
      array: textChars,
      highlights: {},
      pointers: [{ index: 0, label: 'i', color: 'accent' }],
      metrics: [
        { label: 'phase', value: 'scan' },
        { label: 'j', value: 0 },
      ],
      auxStructures: [{ label: 'lps[]', kind: 'list', items: lps.map((v, idx) => `${pattern[idx]}:${v}`) }],
    });

    let i = 0;
    let j = 0;
    const matches: number[] = [];

    while (i < text.length) {
      if (text[i] === pattern[j]) {
        i += 1;
        j += 1;
        if (j === pattern.length) {
          const matchStart = i - j;
          matches.push(matchStart);
          recorder.push({
            title: `Match found at index ${matchStart}!`,
            explanation: `text[${matchStart}..${i - 1}] equals "${pattern}". Continue with j = lps[${j - 1}] = ${lps[j - 1]}.`,
            array: textChars,
            highlights: makeRangeHighlights(matchStart, i - 1, 'found'),
            pointers: [
              { index: matchStart, label: 'start', color: 'sage' },
              { index: i - 1, label: 'end', color: 'sage' },
            ],
            metrics: [
              { label: 'matchIndex', value: matchStart },
              { label: 'matches', value: matches.length },
            ],
            auxStructures: [{ label: 'lps[]', kind: 'list', items: lps.map((v, idx) => `${pattern[idx]}:${v}`) }],
          });
          j = lps[j - 1];
        }
      } else if (j > 0) {
        const oldJ = j;
        j = lps[j - 1];
        recorder.push({
          title: `Mismatch at i=${i} ('${text[i]}' != '${pattern[oldJ]}') -> j: ${oldJ} -> ${j}`,
          explanation: `Skip redundant re-checks by falling back j = lps[${oldJ - 1}] = ${j} while keeping i = ${i}.`,
          array: textChars,
          highlights: makeRangeHighlights(i - j, Math.max(i - 1, i - j), 'window', { [i]: 'compare' }),
          pointers: [{ index: i, label: `i (j=${j})`, color: 'accent' }],
          metrics: [
            { label: 'i', value: i },
            { label: 'j', value: j },
          ],
          auxStructures: [{ label: 'lps[]', kind: 'list', items: lps.map((v, idx) => `${pattern[idx]}:${v}`) }],
        });
      } else {
        i += 1;
      }
    }

    if (matches.length === 0) {
      recorder.push({
        title: `Pattern "${pattern}" not found`,
        explanation: `Completed linear scan of length ${text.length} with 0 matches.`,
        array: textChars,
        highlights: makeRangeHighlights(0, textChars.length - 1, 'visited'),
        metrics: [{ label: 'matches', value: 0 }],
      });
      return recorder.finish(`Pattern "${pattern}" not found (-1)`, complexity);
    }

    return recorder.finish(`Pattern "${pattern}" matched at index [${matches.join(', ')}]`, complexity);
  },
};

export const DP_MATH_LABS: LabEngine<any>[] = [
  bigOGrowthLab,
  bitManipulationLab,
  matrixTraversalLab,
  dpTableLab,
  stringMatchingLab,
];

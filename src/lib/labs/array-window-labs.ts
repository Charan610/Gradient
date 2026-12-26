import {
  StepRecorder,
  errorTrace,
  validateNumberArray,
  validateWindowK,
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
// 1. ARRAYS & HASHING (Ch 7): Two Sum Hash Map Lookup
// ==============================================================================

export interface ArraysHashingInput {
  nums: number[];
  target: number;
}

export const arraysHashingLab: LabEngine<ArraysHashingInput> = {
  id: 'arrays-hashing',
  title: 'Arrays & Hashing: Two Sum Lookup',
  chapterNumber: 7,
  kind: 'array-window',
  description:
    'Replace nested pair scanning with a hash map storing value -> index so each element checks its complement in O(1) amortized time.',
  defaultInput: { nums: [2, 7, 11, 15], target: 9 },
  presets: [
    {
      id: 'two-sum-classic',
      label: 'Classic [2, 7, 11, 15], target = 9',
      input: { nums: [2, 7, 11, 15], target: 9 },
    },
    {
      id: 'two-sum-skip-self',
      label: 'Avoid self-pair [3, 2, 4], target = 6',
      input: { nums: [3, 2, 4], target: 6 },
    },
    {
      id: 'two-sum-miss',
      label: 'No valid pair [1, 4, 5, 8], target = 10',
      input: { nums: [1, 4, 5, 8], target: 10 },
    },
  ],
  customFields: [
    { key: 'nums', label: 'Array (comma-separated)', kind: 'number-array', placeholder: '2, 7, 11, 15' },
    { key: 'target', label: 'Target sum', kind: 'number', placeholder: '9' },
  ],
  validateAndRun(input): LabTrace {
    const complexity = { time: 'O(n)', space: 'O(n)' };
    const arrCheck = validateNumberArray(input?.nums, { minLength: 1 });
    if (!arrCheck.ok) return errorTrace(arrCheck.error, complexity);
    if (typeof input?.target !== 'number' || !Number.isFinite(input.target)) {
      return errorTrace('Target must be a valid finite number.', complexity);
    }

    const { nums } = arrCheck;
    const { target } = input;
    const recorder = new StepRecorder();
    const seen = new Map<number, number>();
    const mapItems = () => Array.from(seen.entries()).map(([val, idx]) => `${val} -> idx ${idx}`);

    recorder.push({
      title: 'Initialize empty hash map',
      explanation: `Scan nums left-to-right looking for complement = ${target} - nums[i] in seen map.`,
      array: nums,
      highlights: {},
      metrics: [
        { label: 'target', value: target },
        { label: 'mapSize', value: 0 },
      ],
      auxStructures: [{ label: 'seen (value -> index)', kind: 'map', items: [] }],
    });

    for (let i = 0; i < nums.length; i += 1) {
      const val = nums[i];
      const need = target - val;
      const visitedHighlights: Record<number, LabHighlightKind> = {};
      for (let v = 0; v < i; v += 1) visitedHighlights[v] = 'visited';

      if (seen.has(need)) {
        const matchIdx = seen.get(need)!;
        recorder.push({
          title: `Check i = ${i}: complement ${need} found`,
          explanation: `nums[${i}] = ${val}. Complement ${need} exists at index ${matchIdx}, giving target ${target}.`,
          array: nums,
          highlights: { ...visitedHighlights, [matchIdx]: 'found', [i]: 'found' },
          pointers: [
            { index: matchIdx, label: 'match', color: 'sage' },
            { index: i, label: 'i', color: 'accent' },
          ],
          metrics: [
            { label: 'target', value: target },
            { label: 'complement', value: need },
            { label: 'indices', value: `[${matchIdx}, ${i}]` },
          ],
          auxStructures: [{ label: 'seen (value -> index)', kind: 'map', items: mapItems() }],
        });
        return recorder.finish(`Found pair [${matchIdx}, ${i}] (${nums[matchIdx]} + ${val} = ${target})`, complexity);
      }

      seen.set(val, i);
      recorder.push({
        title: `Check i = ${i}: store ${val} -> ${i}`,
        explanation: `nums[${i}] = ${val} needs ${need}, which is not in seen yet. Record ${val} -> ${i} after checking.`,
        array: nums,
        highlights: { ...visitedHighlights, [i]: 'active' },
        pointers: [{ index: i, label: 'i', color: 'accent' }],
        metrics: [
          { label: 'target', value: target },
          { label: 'need', value: need },
          { label: 'mapSize', value: seen.size },
        ],
        auxStructures: [{ label: 'seen (value -> index)', kind: 'map', items: mapItems() }],
      });
    }

    recorder.push({
      title: 'No matching pair found',
      explanation: `Scanned all ${nums.length} items without finding two indices summing to ${target}.`,
      array: nums,
      highlights: makeRangeHighlights(0, nums.length - 1, 'visited'),
      metrics: [
        { label: 'target', value: target },
        { label: 'result', value: 'null' },
      ],
      auxStructures: [{ label: 'seen (value -> index)', kind: 'map', items: mapItems() }],
    });
    return recorder.finish(`No pair sums to ${target}`, complexity);
  },
};

// ==============================================================================
// 2. SORTING (Ch 8): Counting Sort & Insertion Sort
// ==============================================================================

export interface SortingInput {
  mode?: 'counting' | 'insertion';
  nums: number[];
}

export const sortingLab: LabEngine<SortingInput> = {
  id: 'sorting',
  title: 'Sorting: Counting Sort & Insertion Sort',
  chapterNumber: 8,
  kind: 'array-window',
  description:
    'Compare non-comparison Counting Sort (O(n + k) over bounded non-negative integers) with comparison-based Insertion Sort.',
  defaultInput: { mode: 'counting', nums: [4, 2, 2, 8, 3, 3, 1] },
  presets: [
    {
      id: 'counting-sort',
      label: 'Counting Sort [4, 2, 2, 8, 3, 3, 1]',
      input: { mode: 'counting', nums: [4, 2, 2, 8, 3, 3, 1] },
    },
    {
      id: 'insertion-sort',
      label: 'Insertion Sort [5, 2, 4, 6, 1, 3]',
      input: { mode: 'insertion', nums: [5, 2, 4, 6, 1, 3] },
    },
  ],
  customFields: [
    { key: 'nums', label: 'Array (comma-separated integers)', kind: 'number-array', placeholder: '4, 2, 2, 8, 3, 3, 1' },
  ],
  validateAndRun(input): LabTrace {
    const mode = input?.mode ?? 'counting';
    if (mode === 'insertion') {
      const complexity = { time: 'O(n^2)', space: 'O(1)' };
      const check = validateNumberArray(input?.nums, { minLength: 1 });
      if (!check.ok) return errorTrace(check.error, complexity);
      const arr = [...check.nums];
      const recorder = new StepRecorder();
      let shifts = 0;

      recorder.push({
        title: 'Initialize Insertion Sort',
        explanation: 'Treat index 0 as a trivially sorted 1-element prefix and insert each subsequent key leftwards.',
        array: arr,
        highlights: { 0: 'sorted' },
        metrics: [{ label: 'shifts', value: 0 }],
      });

      for (let i = 1; i < arr.length; i += 1) {
        const key = arr[i];
        let j = i - 1;
        recorder.push({
          title: `Select key = ${key} at index ${i}`,
          explanation: `Insert ${key} into the sorted prefix [0..${i - 1}].`,
          array: arr,
          highlights: makeRangeHighlights(0, i - 1, 'sorted', { [i]: 'active' }),
          pointers: [{ index: i, label: 'key', color: 'accent' }],
          metrics: [
            { label: 'key', value: key },
            { label: 'shifts', value: shifts },
          ],
        });

        while (j >= 0 && arr[j] > key) {
          arr[j + 1] = arr[j];
          shifts += 1;
          j -= 1;
        }
        arr[j + 1] = key;

        recorder.push({
          title: `Placed ${key} at index ${j + 1}`,
          explanation: `Sorted prefix expands to [0..${i}].`,
          array: arr,
          highlights: makeRangeHighlights(0, i, 'sorted', { [j + 1]: 'best' }),
          pointers: [{ index: j + 1, label: 'placed', color: 'sage' }],
          metrics: [
            { label: 'key', value: key },
            { label: 'shifts', value: shifts },
          ],
        });
      }

      recorder.push({
        title: 'Array fully sorted',
        explanation: `Insertion sort completed with ${shifts} shifts.`,
        array: arr,
        highlights: makeRangeHighlights(0, arr.length - 1, 'sorted'),
        metrics: [{ label: 'totalShifts', value: shifts }],
      });
      return recorder.finish(`Sorted [${arr.join(', ')}]`, complexity);
    }

    const complexity = { time: 'O(n + k)', space: 'O(n + k)' };
    const check = validateNumberArray(input?.nums, {
      minLength: 1,
      integersOnly: true,
      minValue: 0,
      maxValue: 20,
    });
    if (!check.ok) return errorTrace(check.error, complexity);
    const nums = check.nums;
    const maxVal = Math.max(...nums);
    const counts = new Array(maxVal + 1).fill(0);
    const recorder = new StepRecorder();

    const formatCounts = () => counts.map((c, val) => `${val}:${c}`);

    recorder.push({
      title: `Allocate frequency array [0..${maxVal}]`,
      explanation: `Max value is ${maxVal}, so Counting Sort creates ${maxVal + 1} buckets initialized to 0.`,
      array: nums,
      highlights: {},
      metrics: [
        { label: 'n', value: nums.length },
        { label: 'maxKey', value: maxVal },
      ],
      auxStructures: [{ label: 'counts (value:freq)', kind: 'map', items: formatCounts() }],
    });

    for (let i = 0; i < nums.length; i += 1) {
      counts[nums[i]] += 1;
      recorder.push({
        title: `Tally nums[${i}] = ${nums[i]}`,
        explanation: `Increment count[${nums[i]}] to ${counts[nums[i]]}.`,
        array: nums,
        highlights: makeRangeHighlights(0, i - 1, 'visited', { [i]: 'active' }),
        pointers: [{ index: i, label: 'i', color: 'accent' }],
        metrics: [{ label: 'tallied', value: i + 1 }],
        auxStructures: [{ label: 'counts (value:freq)', kind: 'map', items: formatCounts() }],
      });
    }

    const output: number[] = [];
    for (let v = 0; v <= maxVal; v += 1) {
      for (let c = 0; c < counts[v]; c += 1) {
        output.push(v);
      }
    }

    recorder.push({
      title: 'Emit sorted output from frequency buckets',
      explanation: 'Iterate values 0..maxKey and emit each value count[v] times without any element comparisons.',
      array: output,
      highlights: makeRangeHighlights(0, output.length - 1, 'sorted'),
      metrics: [
        { label: 'n', value: output.length },
        { label: 'comparisons', value: 0 },
      ],
      auxStructures: [{ label: 'counts (value:freq)', kind: 'map', items: formatCounts() }],
    });

    return recorder.finish(`Sorted [${output.join(', ')}]`, complexity);
  },
};

// ==============================================================================
// 3. TWO POINTERS (Ch 9): Sorted Two Sum & Container With Most Water
// ==============================================================================

export interface TwoPointersInput {
  mode?: 'sorted-two-sum' | 'container';
  nums: number[];
  target?: number;
}

export const twoPointersLab: LabEngine<TwoPointersInput> = {
  id: 'two-pointers',
  title: 'Two Pointers: Converging Pair Elimination',
  chapterNumber: 9,
  kind: 'two-pointer',
  description:
    'Exploit sorted order (or height bottlenecks) with inward-moving left/right pointers to eliminate impossible candidates in O(n) time.',
  defaultInput: { mode: 'sorted-two-sum', nums: [1, 2, 4, 6, 8, 9], target: 10 },
  presets: [
    {
      id: 'sorted-two-sum-10',
      label: 'Sorted Two Sum [1,2,4,6,8,9], target = 10',
      input: { mode: 'sorted-two-sum', nums: [1, 2, 4, 6, 8, 9], target: 10 },
    },
    {
      id: 'sorted-two-sum-12',
      label: 'Multi-step narrowing [1,2,4,6,8,9], target = 12',
      input: { mode: 'sorted-two-sum', nums: [1, 2, 4, 6, 8, 9], target: 12 },
    },
    {
      id: 'container-water',
      label: 'Container With Most Water [1,8,6,2,5,4,8,3,7]',
      input: { mode: 'container', nums: [1, 8, 6, 2, 5, 4, 8, 3, 7] },
    },
  ],
  customFields: [
    { key: 'nums', label: 'Sorted array (comma-separated)', kind: 'number-array', placeholder: '1, 2, 4, 6, 8, 9' },
    { key: 'target', label: 'Target sum', kind: 'number', placeholder: '10' },
  ],
  validateAndRun(input): LabTrace {
    const complexity = { time: 'O(n)', space: 'O(1)' };
    const mode = input?.mode ?? 'sorted-two-sum';
    const check = validateNumberArray(input?.nums, { minLength: 2 });
    if (!check.ok) return errorTrace(check.error, complexity);
    const nums = check.nums;
    const recorder = new StepRecorder();

    if (mode === 'container') {
      let l = 0;
      let r = nums.length - 1;
      let bestArea = 0;
      let bestL = 0;
      let bestR = 0;

      recorder.push({
        title: 'Place pointers at widest endpoints',
        explanation: 'Start with maximum width and always move the shorter wall inward.',
        array: nums,
        highlights: { [l]: 'active', [r]: 'active' },
        pointers: [
          { index: l, label: 'L', color: 'ink' },
          { index: r, label: 'R', color: 'accent' },
        ],
        metrics: [
          { label: 'area', value: 0 },
          { label: 'bestArea', value: 0 },
        ],
      });

      while (l < r) {
        const width = r - l;
        const height = Math.min(nums[l], nums[r]);
        const area = width * height;
        if (area > bestArea) {
          bestArea = area;
          bestL = l;
          bestR = r;
        }
        recorder.push({
          title: `Evaluate [${l}, ${r}]: area = ${area}`,
          explanation: `min(${nums[l]}, ${nums[r]}) * (${r} - ${l}) = ${area}. Move ${nums[l] <= nums[r] ? 'L rightward' : 'R leftward'}.`,
          array: nums,
          highlights: { [l]: 'compare', [r]: 'compare' },
          pointers: [
            { index: l, label: 'L', color: 'ink' },
            { index: r, label: 'R', color: 'accent' },
          ],
          metrics: [
            { label: 'area', value: area },
            { label: 'bestArea', value: bestArea },
            { label: 'bestSpan', value: `[${bestL}, ${bestR}]` },
          ],
        });
        if (nums[l] <= nums[r]) l += 1;
        else r -= 1;
      }

      recorder.push({
        title: `Best container span [${bestL}, ${bestR}]`,
        explanation: `Maximum water capacity is ${bestArea} between indices ${bestL} and ${bestR}.`,
        array: nums,
        highlights: { [bestL]: 'best', [bestR]: 'best' },
        pointers: [
          { index: bestL, label: 'best L', color: 'sage' },
          { index: bestR, label: 'best R', color: 'sage' },
        ],
        metrics: [
          { label: 'bestArea', value: bestArea },
          { label: 'bestSpan', value: `[${bestL}, ${bestR}]` },
        ],
      });
      return recorder.finish(`Max water area = ${bestArea} at [${bestL}, ${bestR}]`, complexity);
    }

    const target = input?.target ?? 10;
    if (typeof target !== 'number' || !Number.isFinite(target)) {
      return errorTrace('Target must be a valid finite number.', complexity);
    }

    for (let i = 1; i < nums.length; i += 1) {
      if (nums[i] < nums[i - 1]) {
        return errorTrace('Sorted Two Sum requires the array to be sorted in non-decreasing order.', complexity);
      }
    }

    let l = 0;
    let r = nums.length - 1;

    recorder.push({
      title: 'Initialize L = 0, R = n - 1',
      explanation: `Start with smallest (${nums[l]}) and largest (${nums[r]}) elements to compare against target = ${target}.`,
      array: nums,
      highlights: { [l]: 'active', [r]: 'active' },
      pointers: [
        { index: l, label: 'L', color: 'ink' },
        { index: r, label: 'R', color: 'accent' },
      ],
      metrics: [
        { label: 'target', value: target },
        { label: 'pairSum', value: nums[l] + nums[r] },
      ],
    });

    while (l < r) {
      const pairSum = nums[l] + nums[r];
      if (pairSum === target) {
        recorder.push({
          title: `Compare nums[${l}] + nums[${r}] = ${pairSum}`,
          explanation: `${nums[l]} + ${nums[r]} equals target ${target}.`,
          array: nums,
          highlights: { [l]: 'compare', [r]: 'compare' },
          pointers: [
            { index: l, label: 'L', color: 'ink' },
            { index: r, label: 'R', color: 'accent' },
          ],
          metrics: [
            { label: 'target', value: target },
            { label: 'pairSum', value: pairSum },
          ],
        });

        recorder.push({
          title: `Match found at [${l}, ${r}]`,
          explanation: `Indices [${l}, ${r}] sum to ${target}.`,
          array: nums,
          highlights: { [l]: 'found', [r]: 'found' },
          pointers: [
            { index: l, label: 'L', color: 'sage' },
            { index: r, label: 'R', color: 'sage' },
          ],
          metrics: [
            { label: 'target', value: target },
            { label: 'pairSum', value: pairSum },
            { label: 'indices', value: `[${l}, ${r}]` },
          ],
        });
        return recorder.finish(`Found indices [${l}, ${r}] (${nums[l]} + ${nums[r]} = ${target})`, complexity);
      }

      if (pairSum < target) {
        recorder.push({
          title: `${nums[l]} + ${nums[r]} = ${pairSum} < ${target}`,
          explanation: `Sum is too small, so all pairs with L=${l} and any index <= ${r} are too small. Advance L -> ${l + 1}.`,
          array: nums,
          highlights: { [l]: 'compare', [r]: 'compare' },
          pointers: [
            { index: l, label: 'L', color: 'ink' },
            { index: r, label: 'R', color: 'accent' },
          ],
          metrics: [
            { label: 'target', value: target },
            { label: 'pairSum', value: pairSum },
          ],
        });
        l += 1;
      } else {
        recorder.push({
          title: `${nums[l]} + ${nums[r]} = ${pairSum} > ${target}`,
          explanation: `Sum is too large, so all pairs with R=${r} and any index >= ${l} are too large. Decrement R -> ${r - 1}.`,
          array: nums,
          highlights: { [l]: 'compare', [r]: 'compare' },
          pointers: [
            { index: l, label: 'L', color: 'ink' },
            { index: r, label: 'R', color: 'accent' },
          ],
          metrics: [
            { label: 'target', value: target },
            { label: 'pairSum', value: pairSum },
          ],
        });
        r -= 1;
      }
    }

    recorder.push({
      title: 'Pointers crossed without match',
      explanation: `No two distinct indices sum to ${target}.`,
      array: nums,
      highlights: {},
      metrics: [
        { label: 'target', value: target },
        { label: 'result', value: 'none' },
      ],
    });
    return recorder.finish(`No pair sums to ${target}`, complexity);
  },
};

// ==============================================================================
// 4. SLIDING WINDOW (Ch 10 — FLAGSHIP)
// ==============================================================================

export interface SlidingWindowInput {
  mode?: 'fixed-sum' | 'smallest-subarray' | 'longest-unique';
  nums?: number[];
  k?: number;
  target?: number;
  text?: string;
}

export const slidingWindowLab: LabEngine<SlidingWindowInput> = {
  id: 'sliding-window',
  title: 'Sliding Window: Fixed & Variable Window Lab',
  chapterNumber: 10,
  kind: 'array-window',
  description:
    'Maintain a contiguous window invariant in O(n) by adding the incoming right element and subtracting or shrinking outgoing left elements instead of recomputing from scratch.',
  defaultInput: { mode: 'fixed-sum', nums: [2, 1, 5, 1, 3, 2], k: 3 },
  presets: [
    {
      id: 'fixed-max-sum',
      label: 'Fixed Window Max Sum (k = 3)',
      description: 'Default: [2, 1, 5, 1, 3, 2] -> windows [8, 7, 9, 6], best [5, 1, 3]',
      input: { mode: 'fixed-sum', nums: [2, 1, 5, 1, 3, 2], k: 3 },
    },
    {
      id: 'smallest-subarray-sum',
      label: 'Variable Window: Smallest Subarray Sum >= 7',
      description: 'Shrinks left edge whenever window sum >= 7 on [2, 3, 1, 2, 4, 3]',
      input: { mode: 'smallest-subarray', nums: [2, 3, 1, 2, 4, 3], target: 7 },
    },
    {
      id: 'longest-unique-substring',
      label: 'Variable Window: Longest Unique Substring ("abcabcbb")',
      description: 'Tracks last-seen character map to jump left boundary past duplicates',
      input: { mode: 'longest-unique', text: 'abcabcbb' },
    },
  ],
  customFields: [
    { key: 'nums', label: 'Array (comma-separated numbers)', kind: 'number-array', placeholder: '2, 1, 5, 1, 3, 2' },
    { key: 'k', label: 'Window size k (1..n)', kind: 'number', placeholder: '3', min: 1, max: 20 },
  ],
  validateAndRun(input): LabTrace {
    const mode = input?.mode ?? 'fixed-sum';

    if (mode === 'longest-unique') {
      const complexity = { time: 'O(n)', space: 'O(min(n, alphabet))' };
      const text = typeof input?.text === 'string' ? input.text.trim() : '';
      if (!text || text.length > 20) {
        return errorTrace('Input string must be between 1 and 20 characters.', complexity);
      }

      const chars = Array.from(text);
      const recorder = new StepRecorder();
      const lastSeen = new Map<string, number>();
      let left = 0;
      let bestLen = 0;
      let bestRange: [number, number] = [0, 0];

      const mapItems = () => Array.from(lastSeen.entries()).map(([ch, idx]) => `'${ch}' -> ${idx}`);

      recorder.push({
        title: 'Initialize empty character window',
        explanation: `Expand right pointer across "${text}" while keeping all characters inside [L..R] unique.`,
        array: chars,
        highlights: {},
        pointers: [{ index: 0, label: 'L', color: 'ink' }],
        metrics: [
          { label: 'length', value: 0 },
          { label: 'best', value: 0 },
          { label: 'bestRange', value: '[0, 0]' },
        ],
        auxStructures: [{ label: 'lastSeen (char -> index)', kind: 'map', items: [] }],
      });

      for (let right = 0; right < chars.length; right += 1) {
        const ch = chars[right];
        const prev = lastSeen.get(ch);
        const jumped = prev !== undefined && prev >= left;
        if (jumped) {
          left = prev + 1;
        }
        lastSeen.set(ch, right);
        const len = right - left + 1;
        if (len > bestLen) {
          bestLen = len;
          bestRange = [left, right];
        }

        recorder.push({
          title: jumped
            ? `Slide L after duplicate '${ch}' -> [${left}, ${right}]`
            : `Expand window with '${ch}' -> [${left}, ${right}]`,
          explanation: `Current unique substring is "${chars.slice(left, right + 1).join('')}" (length ${len}).`,
          array: chars,
          highlights: makeRangeHighlights(left, right, 'window'),
          pointers: [
            { index: left, label: 'L', color: 'ink' },
            { index: right, label: 'R', color: 'accent' },
          ],
          metrics: [
            { label: 'length', value: len },
            { label: 'best', value: bestLen },
            { label: 'bestRange', value: `[${bestRange[0]}, ${bestRange[1]}]` },
          ],
          auxStructures: [{ label: 'lastSeen (char -> index)', kind: 'map', items: mapItems() }],
        });
      }

      const winningChars = chars.slice(bestRange[0], bestRange[1] + 1).join('');
      recorder.push({
        title: `Longest unique substring: "${winningChars}"`,
        explanation: `Maximum unique window length is ${bestLen} at [${bestRange[0]}, ${bestRange[1]}].`,
        array: chars,
        highlights: makeRangeHighlights(bestRange[0], bestRange[1], 'best'),
        pointers: [
          { index: bestRange[0], label: 'best L', color: 'sage' },
          { index: bestRange[1], label: 'best R', color: 'sage' },
        ],
        metrics: [
          { label: 'best', value: bestLen },
          { label: 'bestRange', value: `[${bestRange[0]}, ${bestRange[1]}]` },
        ],
        auxStructures: [{ label: 'lastSeen (char -> index)', kind: 'map', items: mapItems() }],
      });

      return recorder.finish(
        `Longest unique substring "${winningChars}" has length ${bestLen} at [${bestRange[0]}, ${bestRange[1]}]`,
        complexity
      );
    }

    if (mode === 'smallest-subarray') {
      const complexity = { time: 'O(n)', space: 'O(1)' };
      const arrCheck = validateNumberArray(input?.nums, { minLength: 1, minValue: 1 });
      if (!arrCheck.ok) return errorTrace(arrCheck.error, complexity);
      const target = input?.target ?? 7;
      if (typeof target !== 'number' || !Number.isFinite(target) || target <= 0) {
        return errorTrace('Target sum must be a positive finite number.', complexity);
      }
      const nums = arrCheck.nums;
      const recorder = new StepRecorder();
      let left = 0;
      let sum = 0;
      let bestLen = Infinity;
      let bestRange: [number, number] | null = null;

      recorder.push({
        title: `Initialize variable window (target >= ${target})`,
        explanation: 'Expand R to reach sum >= target, then shrink L as far as possible while maintaining sum >= target.',
        array: nums,
        highlights: {},
        pointers: [{ index: 0, label: 'L', color: 'ink' }],
        metrics: [
          { label: 'target', value: target },
          { label: 'sum', value: 0 },
          { label: 'bestLen', value: '∞' },
        ],
      });

      for (let right = 0; right < nums.length; right += 1) {
        sum += nums[right];
        recorder.push({
          title: `Expand R -> ${right} (add ${nums[right]})`,
          explanation: `Window [${left}..${right}] sum becomes ${sum}.`,
          array: nums,
          highlights: makeRangeHighlights(left, right, 'window'),
          pointers: [
            { index: left, label: 'L', color: 'ink' },
            { index: right, label: 'R', color: 'accent' },
          ],
          metrics: [
            { label: 'sum', value: sum },
            { label: 'bestLen', value: bestLen === Infinity ? '∞' : bestLen },
            { label: 'bestRange', value: bestRange ? `[${bestRange[0]}, ${bestRange[1]}]` : 'none' },
          ],
        });

        while (sum >= target) {
          const len = right - left + 1;
          if (len < bestLen) {
            bestLen = len;
            bestRange = [left, right];
          }
          const removed = nums[left];
          recorder.push({
            title: `Valid window [${left}, ${right}] (len=${len}), shrink L`,
            explanation: `sum = ${sum} >= ${target}. Update bestLen = ${bestLen}, then subtract nums[${left}] = ${removed}.`,
            array: nums,
            highlights: makeRangeHighlights(left, right, 'best'),
            pointers: [
              { index: left, label: 'L', color: 'sage' },
              { index: right, label: 'R', color: 'accent' },
            ],
            metrics: [
              { label: 'sum', value: sum },
              { label: 'bestLen', value: bestLen },
              { label: 'bestRange', value: `[${bestRange![0]}, ${bestRange![1]}]` },
            ],
          });
          sum -= removed;
          left += 1;
        }
      }

      if (bestRange) {
        const sub = nums.slice(bestRange[0], bestRange[1] + 1);
        recorder.push({
          title: `Minimal window [${sub.join(', ')}] (len = ${bestLen})`,
          explanation: `Shortest contiguous subarray with sum >= ${target} is [${sub.join(', ')}] at [${bestRange[0]}, ${bestRange[1]}].`,
          array: nums,
          highlights: makeRangeHighlights(bestRange[0], bestRange[1], 'best'),
          pointers: [
            { index: bestRange[0], label: 'best L', color: 'sage' },
            { index: bestRange[1], label: 'best R', color: 'sage' },
          ],
          metrics: [
            { label: 'bestLen', value: bestLen },
            { label: 'bestRange', value: `[${bestRange[0]}, ${bestRange[1]}]` },
          ],
        });
        return recorder.finish(
          `Min length = ${bestLen} from [${sub.join(', ')}] at [${bestRange[0]}, ${bestRange[1]}]`,
          complexity
        );
      }

      recorder.push({
        title: `No subarray reaches sum >= ${target}`,
        explanation: 'Total array sum is smaller than target.',
        array: nums,
        highlights: {},
        metrics: [{ label: 'bestLen', value: 0 }],
      });
      return recorder.finish(`No subarray reaches sum >= ${target} (0)`, complexity);
    }

    // Default: Fixed-width max sum window of size k
    const complexity = { time: 'O(n)', space: 'O(1)' };
    const arrCheck = validateNumberArray(input?.nums, { minLength: 1 });
    if (!arrCheck.ok) return errorTrace(arrCheck.error, complexity);
    const nums = arrCheck.nums;
    const kCheck = validateWindowK(input?.k, nums.length);
    if (!kCheck.ok) return errorTrace(kCheck.error, complexity);
    const k = kCheck.k;

    const recorder = new StepRecorder();

    recorder.push({
      title: `Initialize fixed window (k = ${k})`,
      explanation: `Build the first window across [0..${k - 1}], then slide one index right at a time by adding nums[R] and subtracting nums[L - 1].`,
      array: nums,
      highlights: {},
      pointers: [{ index: 0, label: 'L', color: 'ink' }],
      metrics: [
        { label: 'k', value: k },
        { label: 'sum', value: 0 },
        { label: 'best', value: '-∞' },
        { label: 'bestRange', value: 'none' },
      ],
    });

    let windowSum = 0;
    for (let i = 0; i < k; i += 1) {
      windowSum += nums[i];
    }

    let bestSum = windowSum;
    let bestStart = 0;
    let bestEnd = k - 1;
    const windowSums: number[] = [windowSum];

    // Step 1: Initial complete window [0..k-1]
    recorder.push({
      title: `Build initial window [0..${k - 1}]`,
      explanation: `Sum elements [${nums.slice(0, k).join(', ')}] -> sum = ${windowSum}, best = ${bestSum} at [0, ${k - 1}].`,
      array: nums,
      highlights: makeRangeHighlights(0, k - 1, 'window'),
      pointers: [
        { index: 0, label: 'L', color: 'ink' },
        { index: k - 1, label: 'R', color: 'accent' },
      ],
      metrics: [
        { label: 'sum', value: windowSum },
        { label: 'best', value: bestSum },
        { label: 'bestRange', value: `[${bestStart}, ${bestEnd}]` },
        { label: 'window', value: `[0, ${k - 1}]` },
      ],
      auxStructures: [{ label: 'windowSums', kind: 'list', items: windowSums.map(String) }],
    });

    // Steps 2..n-k+1: Slide window right
    for (let r = k; r < nums.length; r += 1) {
      const leavingIdx = r - k;
      const leavingVal = nums[leavingIdx];
      const enteringVal = nums[r];
      const l = leavingIdx + 1;
      windowSum = windowSum - leavingVal + enteringVal;
      windowSums.push(windowSum);

      const improved = windowSum > bestSum;
      if (improved) {
        bestSum = windowSum;
        bestStart = l;
        bestEnd = r;
      }

      recorder.push({
        title: `Slide to [${l}..${r}]: sum = ${windowSum}`,
        explanation: `Subtract outgoing nums[${leavingIdx}] = ${leavingVal} and add incoming nums[${r}] = ${enteringVal}. Window [${nums.slice(l, r + 1).join(', ')}] has sum = ${windowSum}; best = ${bestSum} at [${bestStart}, ${bestEnd}].`,
        array: nums,
        highlights: makeRangeHighlights(l, r, 'window'),
        pointers: [
          { index: l, label: 'L', color: 'ink' },
          { index: r, label: 'R', color: 'accent' },
        ],
        metrics: [
          { label: 'sum', value: windowSum },
          { label: 'best', value: bestSum },
          { label: 'bestRange', value: `[${bestStart}, ${bestEnd}]` },
          { label: 'window', value: `[${l}, ${r}]` },
        ],
        auxStructures: [{ label: 'windowSums', kind: 'list', items: windowSums.map(String) }],
      });
    }

    const bestWindow = nums.slice(bestStart, bestEnd + 1);
    recorder.push({
      title: `Final winning window [${bestWindow.join(', ')}]`,
      explanation: `Maximum fixed-window sum of size ${k} is ${bestSum} at [${bestStart}, ${bestEnd}] (${bestWindow.join(' + ')} = ${bestSum}).`,
      array: nums,
      highlights: makeRangeHighlights(bestStart, bestEnd, 'best'),
      pointers: [
        { index: bestStart, label: 'best L', color: 'sage' },
        { index: bestEnd, label: 'best R', color: 'sage' },
      ],
      metrics: [
        { label: 'sum', value: bestSum },
        { label: 'best', value: bestSum },
        { label: 'bestRange', value: `[${bestStart}, ${bestEnd}]` },
        { label: 'window', value: `[${bestStart}, ${bestEnd}]` },
      ],
      auxStructures: [{ label: 'windowSums', kind: 'list', items: windowSums.map(String) }],
    });

    return recorder.finish(
      `Max sum = ${bestSum} from window [${bestWindow.join(', ')}] at [${bestStart}, ${bestEnd}]`,
      complexity
    );
  },
};

// ==============================================================================
// 5. PREFIX SUM (Ch 11): Prefix Build + Range Query [l..r]
// ==============================================================================

export interface PrefixSumInput {
  mode?: 'range-query' | 'subarray-k';
  nums: number[];
  l?: number;
  r?: number;
  k?: number;
}

export const prefixSumLab: LabEngine<PrefixSumInput> = {
  id: 'prefix-sum',
  title: 'Prefix Sums: O(1) Range Queries & Subarray Counts',
  chapterNumber: 11,
  kind: 'array-window',
  description:
    'Precompute cumulative sums prefix[i + 1] = prefix[i] + nums[i] once in O(n) to answer any range sum [l..r] in O(1) via prefix[r + 1] - prefix[l].',
  defaultInput: { mode: 'range-query', nums: [2, 4, 1, 5, 3, 6], l: 1, r: 4 },
  presets: [
    {
      id: 'range-query-default',
      label: 'Range Sum [1..4] on [2, 4, 1, 5, 3, 6]',
      input: { mode: 'range-query', nums: [2, 4, 1, 5, 3, 6], l: 1, r: 4 },
    },
    {
      id: 'subarray-equals-k',
      label: 'Subarray Sum Equals K = 3 on [1, 2, 3, -2, 5]',
      input: { mode: 'subarray-k', nums: [1, 2, 3, -2, 5], k: 3 },
    },
  ],
  customFields: [
    { key: 'nums', label: 'Array (comma-separated)', kind: 'number-array', placeholder: '2, 4, 1, 5, 3, 6' },
    { key: 'l', label: 'Query start index l', kind: 'number', placeholder: '1', min: 0 },
    { key: 'r', label: 'Query end index r', kind: 'number', placeholder: '4', min: 0 },
  ],
  validateAndRun(input): LabTrace {
    const mode = input?.mode ?? 'range-query';
    const complexity = { time: 'O(n) build, O(1) query', space: 'O(n)' };
    const check = validateNumberArray(input?.nums, { minLength: 1 });
    if (!check.ok) return errorTrace(check.error, complexity);
    const nums = check.nums;
    const recorder = new StepRecorder();

    if (mode === 'subarray-k') {
      const k = input?.k ?? 3;
      if (typeof k !== 'number' || !Number.isFinite(k)) {
        return errorTrace('Target k must be a valid finite number.', complexity);
      }
      const freq = new Map<number, number>([[0, 1]]);
      let prefix = 0;
      let count = 0;
      const formatMap = () => Array.from(freq.entries()).map(([p, c]) => `${p}: ${c}x`);

      recorder.push({
        title: `Seed prefix count map { 0: 1 } (k = ${k})`,
        explanation: 'Seed 0 -> 1 so subarrays starting at index 0 with prefix == k are counted.',
        array: nums,
        highlights: {},
        metrics: [
          { label: 'prefix', value: 0 },
          { label: 'k', value: k },
          { label: 'count', value: 0 },
        ],
        auxStructures: [{ label: 'prefixFreq', kind: 'map', items: formatMap() }],
      });

      for (let i = 0; i < nums.length; i += 1) {
        prefix += nums[i];
        const needed = prefix - k;
        const hits = freq.get(needed) ?? 0;
        count += hits;
        freq.set(prefix, (freq.get(prefix) ?? 0) + 1);
        recorder.push({
          title: `i = ${i}: prefix = ${prefix}, look up ${needed}`,
          explanation: `nums[${i}] = ${nums[i]} -> prefix = ${prefix}. Found ${hits} prior prefix(es) equal to ${needed}, total count = ${count}.`,
          array: nums,
          highlights: makeRangeHighlights(0, i - 1, 'visited', { [i]: hits > 0 ? 'found' : 'active' }),
          pointers: [{ index: i, label: 'i', color: hits > 0 ? 'sage' : 'accent' }],
          metrics: [
            { label: 'prefix', value: prefix },
            { label: 'need', value: needed },
            { label: 'count', value: count },
          ],
          auxStructures: [{ label: 'prefixFreq', kind: 'map', items: formatMap() }],
        });
      }
      return recorder.finish(`Subarrays summing to ${k}: ${count}`, { time: 'O(n)', space: 'O(n)' });
    }

    const l = input?.l ?? 0;
    const r = input?.r ?? nums.length - 1;
    if (
      typeof l !== 'number' ||
      typeof r !== 'number' ||
      !Number.isInteger(l) ||
      !Number.isInteger(r) ||
      l < 0 ||
      r >= nums.length ||
      l > r
    ) {
      return errorTrace(`Range [l, r] must satisfy 0 <= l <= r <= ${nums.length - 1}.`, complexity);
    }

    const prefix = [0];
    recorder.push({
      title: 'Initialize prefix[0] = 0',
      explanation: 'Prepend sentinel 0 so any slice [l..r] equals prefix[r + 1] - prefix[l] with no special case for l = 0.',
      array: nums,
      highlights: {},
      metrics: [
        { label: 'query', value: `[${l}, ${r}]` },
        { label: 'rangeSum', value: 'pending' },
      ],
      auxStructures: [{ label: 'prefix', kind: 'list', items: prefix.map(String) }],
    });

    for (let i = 0; i < nums.length; i += 1) {
      prefix.push(prefix[i] + nums[i]);
      recorder.push({
        title: `prefix[${i + 1}] = ${prefix[i]} + ${nums[i]} = ${prefix[i + 1]}`,
        explanation: `Accumulate nums[${i}] = ${nums[i]} into prefix[${i + 1}] = ${prefix[i + 1]}.`,
        array: nums,
        highlights: makeRangeHighlights(0, i - 1, 'visited', { [i]: 'active' }),
        pointers: [{ index: i, label: 'i', color: 'accent' }],
        metrics: [
          { label: 'prefix[i+1]', value: prefix[i + 1] },
          { label: 'query', value: `[${l}, ${r}]` },
        ],
        auxStructures: [{ label: 'prefix', kind: 'list', items: prefix.map(String) }],
      });
    }

    const rangeSum = prefix[r + 1] - prefix[l];
    recorder.push({
      title: `Answer sum[${l}..${r}] = ${prefix[r + 1]} - ${prefix[l]} = ${rangeSum}`,
      explanation: `Subtract prefix[${l}] (${prefix[l]}) from prefix[${r + 1}] (${prefix[r + 1]}) in O(1) time to get ${rangeSum}.`,
      array: nums,
      highlights: makeRangeHighlights(l, r, 'best'),
      pointers: [
        { index: l, label: 'l', color: 'sage' },
        { index: r, label: 'r', color: 'sage' },
      ],
      metrics: [
        { label: 'query', value: `[${l}, ${r}]` },
        { label: 'prefix[r+1]', value: prefix[r + 1] },
        { label: 'prefix[l]', value: prefix[l] },
        { label: 'rangeSum', value: rangeSum },
      ],
      auxStructures: [{ label: 'prefix', kind: 'list', items: prefix.map(String) }],
    });

    return recorder.finish(`Range sum [${l}..${r}] = ${rangeSum}`, complexity);
  },
};

// ==============================================================================
// 6. KADANE'S ALGORITHM (Ch 12): Maximum Subarray Sum
// ==============================================================================

export interface KadaneInput {
  nums: number[];
}

export const kadaneLab: LabEngine<KadaneInput> = {
  id: 'kadane',
  title: "Kadane's Algorithm: Maximum Subarray Sum",
  chapterNumber: 12,
  kind: 'array-window',
  description:
    'At every index, decide in O(1) whether extending the prior subarray beats starting fresh at nums[i]: curr = max(nums[i], curr + nums[i]).',
  defaultInput: { nums: [-2, 1, -3, 4, -1, 2, 1, -5, 4] },
  presets: [
    {
      id: 'kadane-classic',
      label: 'Classic [-2, 1, -3, 4, -1, 2, 1, -5, 4]',
      input: { nums: [-2, 1, -3, 4, -1, 2, 1, -5, 4] },
    },
    {
      id: 'kadane-all-negative',
      label: 'All negative [-5, -2, -8, -1, -4]',
      input: { nums: [-5, -2, -8, -1, -4] },
    },
  ],
  customFields: [
    { key: 'nums', label: 'Array (comma-separated)', kind: 'number-array', placeholder: '-2, 1, -3, 4, -1, 2, 1, -5, 4' },
  ],
  validateAndRun(input): LabTrace {
    const complexity = { time: 'O(n)', space: 'O(1)' };
    const check = validateNumberArray(input?.nums, { minLength: 1 });
    if (!check.ok) return errorTrace(check.error, complexity);
    const nums = check.nums;
    const recorder = new StepRecorder();

    recorder.push({
      title: 'Initialize Kadane recurrence',
      explanation: 'Track currentSum (best ending here) and bestSum (global best seen so far) along with slice indices.',
      array: nums,
      highlights: {},
      metrics: [
        { label: 'currentSum', value: 0 },
        { label: 'bestSum', value: '-∞' },
      ],
    });

    let currentSum = nums[0];
    let bestSum = nums[0];
    let currStart = 0;
    let bestStart = 0;
    let bestEnd = 0;

    recorder.push({
      title: `Seed index 0: curr = ${currentSum}, best = ${bestSum}`,
      explanation: `Start subarray at [0..0] with value ${nums[0]}.`,
      array: nums,
      highlights: { 0: 'window' },
      pointers: [{ index: 0, label: 'i', color: 'accent' }],
      metrics: [
        { label: 'currentSum', value: currentSum },
        { label: 'bestSum', value: bestSum },
        { label: 'currRange', value: '[0, 0]' },
        { label: 'bestRange', value: '[0, 0]' },
      ],
    });

    for (let i = 1; i < nums.length; i += 1) {
      const extend = currentSum + nums[i];
      const restart = nums[i];
      const didRestart = restart > extend;
      if (didRestart) {
        currentSum = restart;
        currStart = i;
      } else {
        currentSum = extend;
      }
      if (currentSum > bestSum) {
        bestSum = currentSum;
        bestStart = currStart;
        bestEnd = i;
      }

      recorder.push({
        title: didRestart
          ? `i = ${i}: restart at ${nums[i]} (> ${extend})`
          : `i = ${i}: extend to ${currentSum}`,
        explanation: didRestart
          ? `Prior running sum dragged value down (${extend} < ${restart}), so reset window start to ${i}.`
          : `Extending prior sum gives ${extend} >= ${restart}. Current window [${currStart}..${i}] sums to ${currentSum}.`,
        array: nums,
        highlights: makeRangeHighlights(currStart, i, 'window'),
        pointers: [
          { index: currStart, label: 'start', color: 'ink' },
          { index: i, label: 'i', color: 'accent' },
        ],
        metrics: [
          { label: 'currentSum', value: currentSum },
          { label: 'bestSum', value: bestSum },
          { label: 'currRange', value: `[${currStart}, ${i}]` },
          { label: 'bestRange', value: `[${bestStart}, ${bestEnd}]` },
        ],
      });
    }

    const winning = nums.slice(bestStart, bestEnd + 1);
    recorder.push({
      title: `Best subarray [${winning.join(', ')}] = ${bestSum}`,
      explanation: `Global maximum subarray sum is ${bestSum} across indices [${bestStart}, ${bestEnd}].`,
      array: nums,
      highlights: makeRangeHighlights(bestStart, bestEnd, 'best'),
      pointers: [
        { index: bestStart, label: 'best L', color: 'sage' },
        { index: bestEnd, label: 'best R', color: 'sage' },
      ],
      metrics: [
        { label: 'bestSum', value: bestSum },
        { label: 'bestRange', value: `[${bestStart}, ${bestEnd}]` },
      ],
    });

    return recorder.finish(`Max subarray sum = ${bestSum} ([${winning.join(', ')}] at [${bestStart}, ${bestEnd}])`, complexity);
  },
};

// ==============================================================================
// 7. BINARY SEARCH (Ch 13): Search Space Halving
// ==============================================================================

export interface BinarySearchInput {
  mode?: 'exact' | 'lower-bound';
  nums: number[];
  target: number;
}

export const binarySearchLab: LabEngine<BinarySearchInput> = {
  id: 'binary-search',
  title: 'Binary Search: Monotonic Search-Space Halving',
  chapterNumber: 13,
  kind: 'two-pointer',
  description:
    'Discard half of the remaining sorted search interval on every comparison using low, mid, and high boundaries.',
  defaultInput: { mode: 'exact', nums: [-1, 0, 3, 5, 9, 12], target: 9 },
  presets: [
    {
      id: 'bs-found',
      label: 'Find 9 in [-1, 0, 3, 5, 9, 12]',
      input: { mode: 'exact', nums: [-1, 0, 3, 5, 9, 12], target: 9 },
    },
    {
      id: 'bs-missing',
      label: 'Missing target 2 in [-1, 0, 3, 5, 9, 12]',
      input: { mode: 'exact', nums: [-1, 0, 3, 5, 9, 12], target: 2 },
    },
    {
      id: 'bs-lower-bound',
      label: 'Lower bound >= 4 in [1, 2, 4, 4, 4, 7, 9]',
      input: { mode: 'lower-bound', nums: [1, 2, 4, 4, 4, 7, 9], target: 4 },
    },
  ],
  customFields: [
    { key: 'nums', label: 'Sorted array (comma-separated)', kind: 'number-array', placeholder: '-1, 0, 3, 5, 9, 12' },
    { key: 'target', label: 'Target value', kind: 'number', placeholder: '9' },
  ],
  validateAndRun(input): LabTrace {
    const complexity = { time: 'O(log n)', space: 'O(1)' };
    const mode = input?.mode ?? 'exact';
    const check = validateNumberArray(input?.nums, { minLength: 1 });
    if (!check.ok) return errorTrace(check.error, complexity);
    const nums = check.nums;
    const target = input?.target;
    if (typeof target !== 'number' || !Number.isFinite(target)) {
      return errorTrace('Target must be a valid finite number.', complexity);
    }
    for (let i = 1; i < nums.length; i += 1) {
      if (nums[i] < nums[i - 1]) {
        return errorTrace('Binary Search requires the input array to be sorted in non-decreasing order.', complexity);
      }
    }

    const recorder = new StepRecorder();
    if (mode === 'lower-bound') {
      let low = 0;
      let high = nums.length;
      recorder.push({
        title: `Initialize lower bound [low = 0, high = ${high})`,
        explanation: `Find first index i where nums[i] >= ${target} using half-open [low, high).`,
        array: nums,
        highlights: makeRangeHighlights(0, nums.length - 1, 'window'),
        pointers: [{ index: 0, label: 'low', color: 'ink' }],
        metrics: [
          { label: 'target', value: target },
          { label: 'low', value: low },
          { label: 'high', value: high },
        ],
      });

      while (low < high) {
        const mid = low + Math.floor((high - low) / 2);
        const cond = nums[mid] >= target;
        recorder.push({
          title: `Check mid = ${mid}: nums[${mid}] = ${nums[mid]}`,
          explanation: cond
            ? `${nums[mid]} >= ${target}, so answer <= ${mid}; shrink high -> ${mid}.`
            : `${nums[mid]} < ${target}, so answer > ${mid}; advance low -> ${mid + 1}.`,
          array: nums,
          highlights: makeRangeHighlights(low, Math.min(high, nums.length) - 1, 'window', { [mid]: 'compare' }),
          pointers: [
            { index: low, label: 'low', color: 'ink' },
            { index: mid, label: 'mid', color: 'accent' },
            ...(high - 1 >= 0 && high - 1 < nums.length ? [{ index: high - 1, label: 'high-1', color: 'ink' as const }] : []),
          ],
          metrics: [
            { label: 'low', value: low },
            { label: 'mid', value: mid },
            { label: 'high', value: high },
          ],
        });
        if (cond) high = mid;
        else low = mid + 1;
      }

      const found = low < nums.length;
      recorder.push({
        title: found ? `Lower bound at index ${low}` : `All elements < ${target}`,
        explanation: found
          ? `First index >= ${target} is ${low} (value ${nums[low]}).`
          : `Insertion index is ${low} (past array end).`,
        array: nums,
        highlights: found ? { [low]: 'found' } : {},
        pointers: found ? [{ index: low, label: 'ans', color: 'sage' }] : [],
        metrics: [{ label: 'lowerBound', value: low }],
      });
      return recorder.finish(`Lower bound for ${target} is index ${low}`, complexity);
    }

    let low = 0;
    let high = nums.length - 1;

    recorder.push({
      title: `Initialize bounds low = 0, high = ${high}`,
      explanation: `Active search interval covers all ${nums.length} sorted elements for target = ${target}.`,
      array: nums,
      highlights: makeRangeHighlights(low, high, 'window'),
      pointers: [
        { index: low, label: 'low', color: 'ink' },
        { index: high, label: 'high', color: 'ink' },
      ],
      metrics: [
        { label: 'target', value: target },
        { label: 'low', value: low },
        { label: 'high', value: high },
      ],
    });

    while (low <= high) {
      const mid = low + Math.floor((high - low) / 2);
      const val = nums[mid];
      if (val === target) {
        recorder.push({
          title: `Probe mid = ${mid}: nums[${mid}] = ${val}`,
          explanation: `nums[${mid}] equals target ${target}!`,
          array: nums,
          highlights: makeRangeHighlights(low, high, 'window', { [mid]: 'found' }),
          pointers: [
            { index: low, label: 'low', color: 'ink' },
            { index: mid, label: 'mid', color: 'sage' },
            { index: high, label: 'high', color: 'ink' },
          ],
          metrics: [
            { label: 'low', value: low },
            { label: 'mid', value: mid },
            { label: 'high', value: high },
            { label: 'resultIndex', value: mid },
          ],
        });
        recorder.push({
          title: `Target ${target} found at index ${mid}`,
          explanation: `Binary search returns ${mid}.`,
          array: nums,
          highlights: { [mid]: 'found' },
          pointers: [{ index: mid, label: 'found', color: 'sage' }],
          metrics: [{ label: 'resultIndex', value: mid }],
        });
        return recorder.finish(`Found ${target} at index ${mid}`, complexity);
      }

      if (val < target) {
        recorder.push({
          title: `Probe mid = ${mid}: ${val} < ${target}`,
          explanation: `Discard left half [0..${mid}] and set low = ${mid + 1}.`,
          array: nums,
          highlights: makeRangeHighlights(low, high, 'window', { [mid]: 'compare' }),
          pointers: [
            { index: low, label: 'low', color: 'ink' },
            { index: mid, label: 'mid', color: 'accent' },
            { index: high, label: 'high', color: 'ink' },
          ],
          metrics: [
            { label: 'low', value: low },
            { label: 'mid', value: mid },
            { label: 'high', value: high },
          ],
        });
        low = mid + 1;
      } else {
        recorder.push({
          title: `Probe mid = ${mid}: ${val} > ${target}`,
          explanation: `Discard right half [${mid}..${high}] and set high = ${mid - 1}.`,
          array: nums,
          highlights: makeRangeHighlights(low, high, 'window', { [mid]: 'compare' }),
          pointers: [
            { index: low, label: 'low', color: 'ink' },
            { index: mid, label: 'mid', color: 'accent' },
            { index: high, label: 'high', color: 'ink' },
          ],
          metrics: [
            { label: 'low', value: low },
            { label: 'mid', value: mid },
            { label: 'high', value: high },
          ],
        });
        high = mid - 1;
      }
    }

    recorder.push({
      title: `Search space exhausted (low = ${low} > high = ${high})`,
      explanation: `Target ${target} is not present; return -1.`,
      array: nums,
      highlights: makeRangeHighlights(0, nums.length - 1, 'visited'),
      metrics: [{ label: 'resultIndex', value: -1 }],
    });
    return recorder.finish(`Target ${target} not found (-1)`, complexity);
  },
};

// ==============================================================================
// 8. CYCLIC SORT (Ch 14): In-Place Placement to Index val - 1
// ==============================================================================

export interface CyclicSortInput {
  mode?: 'sort-1-to-n' | 'missing-0-to-n';
  nums: number[];
}

export const cyclicSortLab: LabEngine<CyclicSortInput> = {
  id: 'cyclic-sort',
  title: 'Cyclic Sort: In-Place Index Placement',
  chapterNumber: 14,
  kind: 'array-window',
  description:
    'When values belong to [1..n] (or [0..n]), swap each element directly to its canonical slot in O(n) time and O(1) space.',
  defaultInput: { mode: 'sort-1-to-n', nums: [3, 1, 5, 4, 2] },
  presets: [
    {
      id: 'cyclic-1-to-n',
      label: 'Sort 1..n [3, 1, 5, 4, 2]',
      input: { mode: 'sort-1-to-n', nums: [3, 1, 5, 4, 2] },
    },
    {
      id: 'cyclic-missing',
      label: 'Find Missing Number in [3, 0, 1]',
      input: { mode: 'missing-0-to-n', nums: [3, 0, 1] },
    },
  ],
  customFields: [
    { key: 'nums', label: 'Permutation 1..n (comma-separated)', kind: 'number-array', placeholder: '3, 1, 5, 4, 2' },
  ],
  validateAndRun(input): LabTrace {
    const complexity = { time: 'O(n)', space: 'O(1)' };
    const mode = input?.mode ?? 'sort-1-to-n';
    const check = validateNumberArray(input?.nums, {
      minLength: 1,
      integersOnly: true,
      minValue: 0,
      maxValue: 20,
    });
    if (!check.ok) return errorTrace(check.error, complexity);
    const arr = [...check.nums];
    const recorder = new StepRecorder();
    let swaps = 0;

    if (mode === 'missing-0-to-n') {
      recorder.push({
        title: 'Initialize 0..n Cyclic Placement',
        explanation: 'Place every value v < n at index v; the first index i with arr[i] != i reveals the missing number.',
        array: arr,
        highlights: {},
        pointers: [{ index: 0, label: 'i', color: 'accent' }],
        metrics: [{ label: 'swaps', value: 0 }],
      });
      let i = 0;
      while (i < arr.length) {
        const correct = arr[i];
        if (correct < arr.length && arr[i] !== arr[correct]) {
          [arr[i], arr[correct]] = [arr[correct], arr[i]];
          swaps += 1;
          recorder.push({
            title: `Swap index ${i} <-> ${correct}`,
            explanation: `Move ${correct} into index ${correct}.`,
            array: arr,
            highlights: { [i]: 'compare', [correct]: 'sorted' },
            pointers: [
              { index: i, label: 'i', color: 'accent' },
              { index: correct, label: 'dest', color: 'sage' },
            ],
            metrics: [{ label: 'swaps', value: swaps }],
          });
        } else {
          i += 1;
        }
      }
      let missing = arr.length;
      for (let idx = 0; idx < arr.length; idx += 1) {
        if (arr[idx] !== idx) {
          missing = idx;
          break;
        }
      }
      recorder.push({
        title: `Missing number is ${missing}`,
        explanation:
          missing < arr.length
            ? `Index ${missing} holds ${arr[missing]} instead of ${missing}.`
            : `Indices 0..${arr.length - 1} are all occupied, so ${arr.length} is missing.`,
        array: arr,
        highlights: missing < arr.length ? { [missing]: 'found' } : makeRangeHighlights(0, arr.length - 1, 'sorted'),
        metrics: [
          { label: 'missing', value: missing },
          { label: 'swaps', value: swaps },
        ],
      });
      return recorder.finish(`Missing number = ${missing}`, complexity);
    }

    const seen = new Set(arr);
    for (let k = 1; k <= arr.length; k += 1) {
      if (!seen.has(k)) {
        return errorTrace(`Cyclic Sort [1..n] requires all integers 1..${arr.length} without gaps.`, complexity);
      }
    }

    recorder.push({
      title: 'Initialize Cyclic Sort',
      explanation: 'At index i, target slot is val - 1. Swap until arr[i] == i + 1, then advance i.',
      array: arr,
      highlights: {},
      pointers: [{ index: 0, label: 'i', color: 'accent' }],
      metrics: [{ label: 'swaps', value: 0 }],
    });

    let i = 0;
    while (i < arr.length) {
      const correct = arr[i] - 1;
      if (arr[i] !== arr[correct]) {
        const movedVal = arr[i];
        [arr[i], arr[correct]] = [arr[correct], arr[i]];
        swaps += 1;
        recorder.push({
          title: `Swap ${movedVal} to index ${correct}`,
          explanation: `${movedVal} belongs at index ${movedVal} - 1 = ${correct}. Swapped indices ${i} and ${correct}.`,
          array: arr,
          highlights: { [i]: 'active', [correct]: 'sorted' },
          pointers: [
            { index: i, label: 'i', color: 'accent' },
            { index: correct, label: 'slot', color: 'sage' },
          ],
          metrics: [{ label: 'swaps', value: swaps }],
        });
      } else {
        recorder.push({
          title: `Index ${i} holds ${arr[i]} (in place)`,
          explanation: `${arr[i]} is already at index ${i} (${arr[i]} - 1). Advance i -> ${i + 1}.`,
          array: arr,
          highlights: makeRangeHighlights(0, i, 'sorted'),
          pointers: [{ index: i, label: 'i', color: 'sage' }],
          metrics: [{ label: 'swaps', value: swaps }],
        });
        i += 1;
      }
    }

    recorder.push({
      title: `Sorted [${arr.join(', ')}] in ${swaps} swaps`,
      explanation: 'Every element sits at index val - 1.',
      array: arr,
      highlights: makeRangeHighlights(0, arr.length - 1, 'sorted'),
      metrics: [{ label: 'swaps', value: swaps }],
    });
    return recorder.finish(`Sorted [${arr.join(', ')}] in ${swaps} swaps`, complexity);
  },
};

// ==============================================================================
// 9. DIVIDE & CONQUER (Ch 21): Merge Sort Split & Merge Trace
// ==============================================================================

export interface DivideConquerInput {
  nums: number[];
}

export const divideConquerLab: LabEngine<DivideConquerInput> = {
  id: 'divide-conquer',
  title: 'Divide & Conquer: Merge Sort Split & Merge',
  chapterNumber: 21,
  kind: 'array-window',
  description:
    'Split the array recursively in half down to single elements, then merge pairs of sorted halves in O(n log n) guaranteed time.',
  defaultInput: { nums: [38, 27, 43, 3, 9, 82, 10] },
  presets: [
    {
      id: 'merge-sort-classic',
      label: 'Classic [38, 27, 43, 3, 9, 82, 10]',
      input: { nums: [38, 27, 43, 3, 9, 82, 10] },
    },
    {
      id: 'merge-sort-reversed',
      label: 'Descending [9, 7, 5, 3, 1]',
      input: { nums: [9, 7, 5, 3, 1] },
    },
  ],
  customFields: [
    { key: 'nums', label: 'Array (comma-separated)', kind: 'number-array', placeholder: '38, 27, 43, 3, 9, 82, 10' },
  ],
  validateAndRun(input): LabTrace {
    const complexity = { time: 'O(n log n)', space: 'O(n)' };
    const check = validateNumberArray(input?.nums, { minLength: 1 });
    if (!check.ok) return errorTrace(check.error, complexity);
    const arr = [...check.nums];
    const recorder = new StepRecorder();
    let mergeCount = 0;

    recorder.push({
      title: 'Start Merge Sort recursion',
      explanation: `Divide array of length ${arr.length} recursively until subarrays of size 1, then merge sorted halves.`,
      array: arr,
      highlights: makeRangeHighlights(0, arr.length - 1, 'window'),
      metrics: [
        { label: 'merges', value: 0 },
        { label: 'depth', value: 0 },
      ],
    });

    function mergeSort(lo: number, hi: number, depth: number): void {
      if (lo >= hi) return;
      const mid = lo + Math.floor((hi - lo) / 2);

      recorder.push({
        title: `Split [${lo}..${hi}] -> [${lo}..${mid}] & [${mid + 1}..${hi}]`,
        explanation: `Depth ${depth}: partition range [${lo}..${hi}] at mid = ${mid}.`,
        array: arr,
        highlights: {
          ...makeRangeHighlights(lo, mid, 'window'),
          ...makeRangeHighlights(mid + 1, hi, 'compare'),
        },
        pointers: [
          { index: lo, label: 'lo', color: 'ink' },
          { index: mid, label: 'mid', color: 'accent' },
          { index: hi, label: 'hi', color: 'ink' },
        ],
        metrics: [
          { label: 'depth', value: depth },
          { label: 'merges', value: mergeCount },
        ],
      });

      mergeSort(lo, mid, depth + 1);
      mergeSort(mid + 1, hi, depth + 1);

      const leftHalf = arr.slice(lo, mid + 1);
      const rightHalf = arr.slice(mid + 1, hi + 1);
      let i = 0;
      let j = 0;
      let k = lo;
      while (i < leftHalf.length && j < rightHalf.length) {
        if (leftHalf[i] <= rightHalf[j]) {
          arr[k++] = leftHalf[i++];
        } else {
          arr[k++] = rightHalf[j++];
        }
      }
      while (i < leftHalf.length) arr[k++] = leftHalf[i++];
      while (j < rightHalf.length) arr[k++] = rightHalf[j++];
      mergeCount += 1;

      recorder.push({
        title: `Merged [${lo}..${hi}]`,
        explanation: `Combined [${leftHalf.join(', ')}] and [${rightHalf.join(', ')}] into [${arr.slice(lo, hi + 1).join(', ')}].`,
        array: arr,
        highlights: makeRangeHighlights(lo, hi, 'sorted'),
        pointers: [
          { index: lo, label: 'lo', color: 'sage' },
          { index: hi, label: 'hi', color: 'sage' },
        ],
        metrics: [
          { label: 'depth', value: depth },
          { label: 'merges', value: mergeCount },
        ],
      });
    }

    mergeSort(0, arr.length - 1, 1);

    recorder.push({
      title: `Sorted result [${arr.join(', ')}]`,
      explanation: `Merge sort finished after ${mergeCount} merge operations.`,
      array: arr,
      highlights: makeRangeHighlights(0, arr.length - 1, 'sorted'),
      metrics: [{ label: 'merges', value: mergeCount }],
    });

    return recorder.finish(`Sorted [${arr.join(', ')}]`, complexity);
  },
};

export const ARRAY_WINDOW_LABS: LabEngine<any>[] = [
  arraysHashingLab,
  sortingLab,
  twoPointersLab,
  slidingWindowLab,
  prefixSumLab,
  kadaneLab,
  binarySearchLab,
  cyclicSortLab,
  divideConquerLab,
];

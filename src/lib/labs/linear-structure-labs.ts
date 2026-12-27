import {
  StepRecorder,
  errorTrace,
  validateNumberArray,
  validateWindowK,
  type LabEngine,
  type LabGraphEdge,
  type LabGraphNode,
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
// 1. RECURSION STACK (Ch 3): Tower of Hanoi & Factorial Call Stack
// ==============================================================================

export interface RecursionStackInput {
  mode?: 'hanoi' | 'factorial';
  n?: number;
}

export const recursionStackLab: LabEngine<RecursionStackInput> = {
  id: 'recursion-stack',
  title: 'Recursion Call Stack: Push & Unwind Frames',
  chapterNumber: 3,
  kind: 'linear-structure',
  description:
    'Visualize how recursive calls push stack frames toward a base case and unwind return values in LIFO order.',
  defaultInput: { mode: 'hanoi', n: 3 },
  presets: [
    {
      id: 'hanoi-3',
      label: 'Tower of Hanoi (n = 3 disks)',
      input: { mode: 'hanoi', n: 3 },
    },
    {
      id: 'factorial-4',
      label: 'Factorial(4) Call Stack',
      input: { mode: 'factorial', n: 4 },
    },
  ],
  customFields: [
    { key: 'n', label: 'Problem size n (1..4 Hanoi / 1..7 Factorial)', kind: 'number', placeholder: '3', min: 1, max: 7 },
  ],
  validateAndRun(input): LabTrace {
    const mode = input?.mode ?? 'hanoi';
    const n = input?.n ?? (mode === 'hanoi' ? 3 : 4);

    if (mode === 'factorial') {
      const complexity = { time: 'O(n)', space: 'O(n)' };
      if (typeof n !== 'number' || !Number.isInteger(n) || n < 1 || n > 7) {
        return errorTrace('Factorial n must be an integer between 1 and 7.', complexity);
      }

      const recorder = new StepRecorder();
      const callStack: string[] = [];
      const results: Array<number | string> = Array.from({ length: n }, () => '?');

      recorder.push({
        title: `Invoke factorial(${n})`,
        explanation: `Push frames down to base case n = 1, then multiply while unwinding.`,
        array: results,
        highlights: {},
        metrics: [{ label: 'depth', value: 0 }],
        auxStructures: [{ label: 'callStack', kind: 'stack', items: [] }],
      });

      function fact(k: number): number {
        callStack.push(`fact(${k})`);
        recorder.push({
          title: `Push frame fact(${k})`,
          explanation:
            k === 1
              ? 'Reached base case k = 1 -> return 1.'
              : `Pause fact(${k}) waiting for fact(${k - 1}).`,
          array: results,
          highlights: { [k - 1]: 'active' },
          pointers: [{ index: k - 1, label: 'k', color: 'accent' }],
          metrics: [
            { label: 'currentK', value: k },
            { label: 'stackDepth', value: callStack.length },
          ],
          auxStructures: [{ label: 'callStack (bottom -> top)', kind: 'stack', items: [...callStack] }],
        });

        const val = k === 1 ? 1 : k * fact(k - 1);
        results[k - 1] = val;
        callStack.pop();

        recorder.push({
          title: `Pop frame fact(${k}) -> ${val}`,
          explanation: k === 1 ? 'Base case returns 1.' : `Multiply ${k} * ${val / k} = ${val} and pop frame.`,
          array: results,
          highlights: makeRangeHighlights(0, k - 1, 'found'),
          pointers: [{ index: k - 1, label: 'ret', color: 'sage' }],
          metrics: [
            { label: 'returned', value: val },
            { label: 'stackDepth', value: callStack.length },
          ],
          auxStructures: [{ label: 'callStack (bottom -> top)', kind: 'stack', items: [...callStack] }],
        });
        return val;
      }

      const finalVal = fact(n);
      return recorder.finish(`factorial(${n}) = ${finalVal}`, complexity);
    }

    const complexity = { time: 'O(2^n)', space: 'O(n)' };
    if (typeof n !== 'number' || !Number.isInteger(n) || n < 1 || n > 4) {
      return errorTrace('Tower of Hanoi n must be an integer between 1 and 4.', complexity);
    }

    const recorder = new StepRecorder();
    const pegs: Record<'A' | 'B' | 'C', number[]> = {
      A: Array.from({ length: n }, (_, idx) => n - idx),
      B: [],
      C: [],
    };
    const callStack: string[] = [];
    const moves: string[] = [];

    const pegSummary = () => [
      { label: 'callStack', kind: 'stack' as const, items: [...callStack] },
      { label: 'pegs (bottom -> top)', kind: 'list' as const, items: [`A:[${pegs.A}]`, `B:[${pegs.B}]`, `C:[${pegs.C}]`] },
    ];

    recorder.push({
      title: `Initialize Tower of Hanoi (n = ${n})`,
      explanation: `Move ${n} disks from peg A to peg C using peg B without placing a larger disk atop a smaller one.`,
      array: [...pegs.A],
      highlights: {},
      metrics: [
        { label: 'disks', value: n },
        { label: 'moves', value: 0 },
      ],
      auxStructures: pegSummary(),
    });

    function hanoi(count: number, from: 'A' | 'B' | 'C', to: 'A' | 'B' | 'C', aux: 'A' | 'B' | 'C'): void {
      if (count === 0) return;
      callStack.push(`hanoi(${count}, ${from}->${to})`);

      if (count === 1) {
        const disk = pegs[from].pop()!;
        pegs[to].push(disk);
        moves.push(`D${disk}:${from}->${to}`);
        recorder.push({
          title: `Move disk ${disk}: ${from} -> ${to}`,
          explanation: `Base case (count=1): move top disk ${disk} from ${from} to ${to}.`,
          array: [...moves],
          highlights: { [moves.length - 1]: 'best' },
          metrics: [
            { label: 'moves', value: moves.length },
            { label: 'stackDepth', value: callStack.length },
          ],
          auxStructures: pegSummary(),
        });
        callStack.pop();
        return;
      }

      recorder.push({
        title: `Push hanoi(${count}, ${from}->${to})`,
        explanation: `First move ${count - 1} top disks from ${from} to ${aux} using ${to}.`,
        array: moves.length ? [...moves] : ['pending'],
        highlights: {},
        metrics: [
          { label: 'moves', value: moves.length },
          { label: 'stackDepth', value: callStack.length },
        ],
        auxStructures: pegSummary(),
      });

      hanoi(count - 1, from, aux, to);

      const disk = pegs[from].pop()!;
      pegs[to].push(disk);
      moves.push(`D${disk}:${from}->${to}`);
      recorder.push({
        title: `Move disk ${disk}: ${from} -> ${to}`,
        explanation: `Subproblem cleared ${from}; move disk ${disk} to ${to}, then move ${count - 1} from ${aux} to ${to}.`,
        array: [...moves],
        highlights: { [moves.length - 1]: 'active' },
        metrics: [
          { label: 'moves', value: moves.length },
          { label: 'stackDepth', value: callStack.length },
        ],
        auxStructures: pegSummary(),
      });

      hanoi(count - 1, aux, to, from);
      callStack.pop();
    }

    hanoi(n, 'A', 'C', 'B');

    recorder.push({
      title: `Completed in ${moves.length} moves (2^${n} - 1)`,
      explanation: `All ${n} disks sit on peg C in order [${pegs.C.join(', ')}].`,
      array: [...moves],
      highlights: makeRangeHighlights(0, moves.length - 1, 'sorted'),
      metrics: [{ label: 'totalMoves', value: moves.length }],
      auxStructures: pegSummary(),
    });

    return recorder.finish(`Solved Tower of Hanoi (n=${n}) in ${moves.length} moves`, complexity);
  },
};

// ==============================================================================
// 2. LINKED LIST (Ch 17): In-Place Reversal & Fast/Slow Cycle Detection
// ==============================================================================

export interface LinkedListInput {
  mode?: 'reverse' | 'cycle';
  nums?: number[];
}

export const linkedListLab: LabEngine<LinkedListInput> = {
  id: 'linked-list',
  title: 'Linked List: In-Place Reversal & Fast/Slow Pointers',
  chapterNumber: 17,
  kind: 'linear-structure',
  description:
    'Rewire next pointers in O(1) extra space using prev/curr/next, or detect cycles in O(1) space using tortoise-and-hare speeds.',
  defaultInput: { mode: 'reverse', nums: [1, 2, 3, 4, 5] },
  presets: [
    {
      id: 'll-reverse',
      label: 'In-Place Reversal [1, 2, 3, 4, 5]',
      input: { mode: 'reverse', nums: [1, 2, 3, 4, 5] },
    },
    {
      id: 'll-cycle',
      label: 'Fast/Slow Cycle Detection (1->2->3->4->5->3)',
      input: { mode: 'cycle', nums: [1, 2, 3, 4, 5] },
    },
  ],
  customFields: [
    { key: 'nums', label: 'Node values (comma-separated)', kind: 'number-array', placeholder: '1, 2, 3, 4, 5' },
  ],
  validateAndRun(input): LabTrace {
    const complexity = { time: 'O(n)', space: 'O(1)' };
    const mode = input?.mode ?? 'reverse';

    if (mode === 'cycle') {
      const vals = [1, 2, 3, 4, 5];
      // Cycle: 0->1->2->3->4->2 (value 5 points back to value 3)
      const nextIdx = [1, 2, 3, 4, 2];
      const coords: Array<[number, number]> = [
        [10, 50],
        [30, 50],
        [52, 26],
        [80, 50],
        [52, 76],
      ];
      const recorder = new StepRecorder();
      let slow = 0;
      let fast = 0;

      const buildGraph = (s: number, f: number, met: boolean) => {
        const nodes: LabGraphNode[] = vals.map((v, idx) => ({
          id: String(idx),
          label: String(v),
          x: coords[idx][0],
          y: coords[idx][1],
          state:
            idx === s && idx === f && met
              ? 'done'
              : idx === s || idx === f
                ? 'active'
                : 'default',
        }));
        const edges: LabGraphEdge[] = nextIdx.map((to, from) => ({
          from: String(from),
          to: String(to),
          directed: true,
          state: from === s || from === f ? 'active' : 'default',
        }));
        return { nodes, edges, note: 'Node 5 points back to Node 3 (cycle entry)' };
      };

      recorder.push({
        title: 'Initialize slow = head, fast = head',
        explanation: 'Slow advances 1 node per step while fast advances 2 nodes per step.',
        array: vals,
        highlights: { 0: 'active' },
        pointers: [
          { index: 0, label: 'slow', color: 'sage' },
          { index: 0, label: 'fast', color: 'accent' },
        ],
        metrics: [
          { label: 'slowVal', value: vals[slow] },
          { label: 'fastVal', value: vals[fast] },
          { label: 'step', value: 0 },
        ],
        graph: buildGraph(slow, fast, false),
      });

      for (let iter = 1; iter <= 10; iter += 1) {
        slow = nextIdx[slow];
        fast = nextIdx[nextIdx[fast]];
        const met = slow === fast;
        recorder.push({
          title: met
            ? `Cycle detected! slow and fast meet at node ${vals[slow]}`
            : `Step ${iter}: slow -> ${vals[slow]}, fast -> ${vals[fast]}`,
          explanation: met
            ? `Fast caught up to slow inside the cycle at node ${vals[slow]} after ${iter} steps.`
            : `Moved slow +1 to ${vals[slow]} and fast +2 to ${vals[fast]}.`,
          array: vals,
          highlights: met
            ? { [slow]: 'found' }
            : { [slow]: 'window', [fast]: 'active' },
          pointers: [
            { index: slow, label: 'slow', color: 'sage' },
            { index: fast, label: 'fast', color: 'accent' },
          ],
          metrics: [
            { label: 'slowVal', value: vals[slow] },
            { label: 'fastVal', value: vals[fast] },
            { label: 'step', value: iter },
          ],
          graph: buildGraph(slow, fast, met),
        });
        if (met) break;
      }

      return recorder.finish(`Cycle detected (met at node ${vals[slow]})`, complexity);
    }

    const check = validateNumberArray(input?.nums, { minLength: 1 });
    if (!check.ok) return errorTrace(check.error, complexity);
    const vals = check.nums;
    const n = vals.length;
    const recorder = new StepRecorder();
    // nextTarget[i] = index of next node, or -1 for null
    const nextTarget: number[] = vals.map((_, i) => (i + 1 < n ? i + 1 : -1));

    const buildReversalGraph = (prev: number, curr: number): { nodes: LabGraphNode[]; edges: LabGraphEdge[]; note: string } => {
      const nodes: LabGraphNode[] = vals.map((v, i) => ({
        id: String(i),
        label: String(v),
        x: n === 1 ? 50 : 10 + (i * 80) / (n - 1),
        y: 50,
        state: i === curr ? 'active' : i <= prev ? 'done' : 'default',
      }));
      const edges: LabGraphEdge[] = [];
      for (let i = 0; i < n; i += 1) {
        if (nextTarget[i] !== -1) {
          edges.push({
            from: String(i),
            to: String(nextTarget[i]),
            directed: true,
            state: nextTarget[i] < i ? 'tree' : 'default',
          });
        }
      }
      return {
        nodes,
        edges,
        note: `prev=${prev === -1 ? 'null' : vals[prev]}, curr=${curr === -1 ? 'null' : vals[curr]}`,
      };
    };

    const formatChain = () => {
      const links = vals.map((v, i) => `${v}->${nextTarget[i] === -1 ? 'null' : vals[nextTarget[i]]}`);
      return links;
    };

    let prev = -1;
    let curr = 0;

    recorder.push({
      title: 'Initialize prev = null, curr = head',
      explanation: `Reverse all ${n} next pointers in place without allocating new nodes.`,
      array: vals,
      highlights: { 0: 'active' },
      pointers: [{ index: 0, label: 'curr', color: 'accent' }],
      metrics: [
        { label: 'prev', value: 'null' },
        { label: 'curr', value: vals[0] },
      ],
      auxStructures: [{ label: 'node.next pointers', kind: 'list', items: formatChain() }],
      graph: buildReversalGraph(prev, curr),
    });

    while (curr !== -1 && curr < n) {
      const nxt = nextTarget[curr];
      nextTarget[curr] = prev;
      const oldCurr = curr;
      prev = curr;
      curr = nxt;

      recorder.push({
        title: `Flip ${vals[oldCurr]}.next -> ${nextTarget[oldCurr] === -1 ? 'null' : vals[nextTarget[oldCurr]]}`,
        explanation: `Save next (${nxt === -1 ? 'null' : vals[nxt]}), point ${vals[oldCurr]}.next to ${nextTarget[oldCurr] === -1 ? 'null' : vals[nextTarget[oldCurr]]}, advance prev=${vals[prev]}, curr=${curr === -1 ? 'null' : vals[curr]}.`,
        array: vals,
        highlights: {
          ...makeRangeHighlights(0, prev, 'sorted'),
          ...(curr !== -1 ? { [curr]: 'active' } : {}),
        },
        pointers: [
          { index: prev, label: 'prev', color: 'sage' },
          ...(curr !== -1 ? [{ index: curr, label: 'curr', color: 'accent' as const }] : []),
        ],
        metrics: [
          { label: 'prev', value: vals[prev] },
          { label: 'curr', value: curr === -1 ? 'null' : vals[curr] },
          { label: 'savedNext', value: nxt === -1 ? 'null' : vals[nxt] },
        ],
        auxStructures: [{ label: 'node.next pointers', kind: 'list', items: formatChain() }],
        graph: buildReversalGraph(prev, curr),
      });
    }

    const reversed = [...vals].reverse();
    recorder.push({
      title: `Reversal complete: head = ${vals[prev]}`,
      explanation: `New list order is [${reversed.join(' -> ')} -> null].`,
      array: reversed,
      highlights: makeRangeHighlights(0, reversed.length - 1, 'sorted'),
      metrics: [{ label: 'newHead', value: vals[prev] }],
      auxStructures: [{ label: 'node.next pointers', kind: 'list', items: formatChain() }],
      graph: buildReversalGraph(prev, -1),
    });

    return recorder.finish(`Reversed list: [${reversed.join(', ')}]`, complexity);
  },
};

// ==============================================================================
// 3. MONOTONIC STACK (Ch 18): Daily Temperatures Waiting Days
// ==============================================================================

export interface MonotonicStackInput {
  nums: number[];
}

export const monotonicStackLab: LabEngine<MonotonicStackInput> = {
  id: 'monotonic-stack',
  title: 'Monotonic Stack: Daily Temperatures',
  chapterNumber: 18,
  kind: 'linear-structure',
  description:
    'Keep a decreasing stack of unresolved indices. When a warmer temperature arrives, pop all cooler unresolved days and record i - prevIdx.',
  defaultInput: { nums: [73, 74, 75, 71, 69, 72, 76, 73] },
  presets: [
    {
      id: 'daily-temps',
      label: 'Daily Temperatures [73, 74, 75, 71, 69, 72, 76, 73]',
      input: { nums: [73, 74, 75, 71, 69, 72, 76, 73] },
    },
    {
      id: 'next-greater-bars',
      label: 'Mixed Peaks [2, 1, 5, 6, 2, 3]',
      input: { nums: [2, 1, 5, 6, 2, 3] },
    },
  ],
  customFields: [
    { key: 'nums', label: 'Temperatures (comma-separated)', kind: 'number-array', placeholder: '73, 74, 75, 71, 69, 72, 76, 73' },
  ],
  validateAndRun(input): LabTrace {
    const complexity = { time: 'O(n)', space: 'O(n)' };
    const check = validateNumberArray(input?.nums, { minLength: 1 });
    if (!check.ok) return errorTrace(check.error, complexity);
    const temps = check.nums;
    const answer = new Array<number>(temps.length).fill(0);
    const stack: number[] = [];
    const recorder = new StepRecorder();

    const stackItems = () => stack.map((idx) => `idx ${idx} (${temps[idx]})`);
    const ansItems = () => answer.map((v, i) => `[${i}]=${v}`);

    recorder.push({
      title: 'Initialize decreasing monotonic stack',
      explanation: 'Store unresolved day indices in strictly non-increasing temperature order.',
      array: temps,
      highlights: {},
      metrics: [{ label: 'stackSize', value: 0 }],
      auxStructures: [
        { label: 'monotonicStack (bottom -> top)', kind: 'stack', items: [] },
        { label: 'waitDays answer', kind: 'list', items: ansItems() },
      ],
    });

    for (let i = 0; i < temps.length; i += 1) {
      const poppedLabels: string[] = [];
      while (stack.length > 0 && temps[stack[stack.length - 1]] < temps[i]) {
        const prev = stack.pop()!;
        answer[prev] = i - prev;
        poppedLabels.push(`${prev}(wait=${answer[prev]})`);
      }
      stack.push(i);

      const hl: Record<number, LabHighlightKind> = {};
      for (const sIdx of stack) hl[sIdx] = 'window';
      for (let d = 0; d < i; d += 1) {
        if (answer[d] > 0) hl[d] = 'found';
      }
      hl[i] = 'active';

      recorder.push({
        title: poppedLabels.length
          ? `Day ${i} (${temps[i]}): resolved ${poppedLabels.join(', ')}`
          : `Day ${i} (${temps[i]}): push to stack`,
        explanation: poppedLabels.length
          ? `Warmer temperature ${temps[i]} resolves prior cooler days [${poppedLabels.join(', ')}], then pushes index ${i}.`
          : `Temperature ${temps[i]} does not beat stack top, so push index ${i}.`,
        array: temps,
        highlights: hl,
        pointers: [{ index: i, label: 'day', color: 'accent' }],
        metrics: [
          { label: 'currentTemp', value: temps[i] },
          { label: 'poppedCount', value: poppedLabels.length },
          { label: 'stackSize', value: stack.length },
        ],
        auxStructures: [
          { label: 'monotonicStack (bottom -> top)', kind: 'stack', items: stackItems() },
          { label: 'waitDays answer', kind: 'list', items: ansItems() },
        ],
      });
    }

    recorder.push({
      title: `Final waiting days: [${answer.join(', ')}]`,
      explanation: 'Any indices still left on the stack never see a warmer future day and remain 0.',
      array: answer,
      highlights: makeRangeHighlights(0, answer.length - 1, 'sorted'),
      metrics: [{ label: 'result', value: `[${answer.join(', ')}]` }],
      auxStructures: [
        { label: 'remainingStack', kind: 'stack', items: stackItems() },
        { label: 'waitDays answer', kind: 'list', items: ansItems() },
      ],
    });

    return recorder.finish(`Waiting days = [${answer.join(', ')}]`, complexity);
  },
};

// ==============================================================================
// 4. MONOTONIC DEQUE (Ch 19): Sliding Window Maximum
// ==============================================================================

export interface MonotonicDequeInput {
  nums: number[];
  k: number;
}

export const monotonicDequeLab: LabEngine<MonotonicDequeInput> = {
  id: 'monotonic-deque',
  title: 'Monotonic Deque: Sliding Window Maximum',
  chapterNumber: 19,
  kind: 'linear-structure',
  description:
    'Maintain a decreasing deque of indices: evict out-of-window front indices, pop dominated smaller values from the back, and read the window max at front.',
  defaultInput: { nums: [1, 3, -1, -3, 5, 3, 6, 7], k: 3 },
  presets: [
    {
      id: 'swm-classic',
      label: 'Classic [1, 3, -1, -3, 5, 3, 6, 7], k = 3',
      input: { nums: [1, 3, -1, -3, 5, 3, 6, 7], k: 3 },
    },
    {
      id: 'swm-k5',
      label: 'Wide window [9, 10, 9, -7, -4, -8, 2, -6], k = 5',
      input: { nums: [9, 10, 9, -7, -4, -8, 2, -6], k: 5 },
    },
  ],
  customFields: [
    { key: 'nums', label: 'Array (comma-separated)', kind: 'number-array', placeholder: '1, 3, -1, -3, 5, 3, 6, 7' },
    { key: 'k', label: 'Window size k', kind: 'number', placeholder: '3', min: 1, max: 20 },
  ],
  validateAndRun(input): LabTrace {
    const complexity = { time: 'O(n)', space: 'O(k)' };
    const arrCheck = validateNumberArray(input?.nums, { minLength: 1 });
    if (!arrCheck.ok) return errorTrace(arrCheck.error, complexity);
    const nums = arrCheck.nums;
    const kCheck = validateWindowK(input?.k, nums.length);
    if (!kCheck.ok) return errorTrace(kCheck.error, complexity);
    const k = kCheck.k;

    const deque: number[] = [];
    const output: number[] = [];
    const recorder = new StepRecorder();

    const dequeItems = () => deque.map((idx) => `idx ${idx} (${nums[idx]})`);

    recorder.push({
      title: `Initialize monotonic deque (k = ${k})`,
      explanation: 'Front of deque always holds the index of the maximum element in the current window.',
      array: nums,
      highlights: {},
      metrics: [
        { label: 'k', value: k },
        { label: 'outputCount', value: 0 },
      ],
      auxStructures: [
        { label: 'deque (front -> back)', kind: 'deque', items: [] },
        { label: 'windowMaxOutput', kind: 'list', items: [] },
      ],
    });

    for (let i = 0; i < nums.length; i += 1) {
      let evictedFront = false;
      if (deque.length > 0 && deque[0] <= i - k) {
        deque.shift();
        evictedFront = true;
      }

      let poppedBack = 0;
      while (deque.length > 0 && nums[deque[deque.length - 1]] <= nums[i]) {
        deque.pop();
        poppedBack += 1;
      }
      deque.push(i);

      const winStart = Math.max(0, i - k + 1);
      const hl = makeRangeHighlights(winStart, i, 'window');
      hl[deque[0]] = 'best';

      if (i >= k - 1) {
        output.push(nums[deque[0]]);
      }

      recorder.push({
        title:
          i >= k - 1
            ? `i = ${i}: max[${winStart}..${i}] = ${nums[deque[0]]}`
            : `i = ${i}: build initial window [${winStart}..${i}]`,
        explanation: `${evictedFront ? 'Evicted expired front; ' : ''}${poppedBack > 0 ? `popped ${poppedBack} smaller back item(s); ` : ''}pushed idx ${i} (${nums[i]}). Front max = idx ${deque[0]} (${nums[deque[0]]}).`,
        array: nums,
        highlights: hl,
        pointers: [
          { index: deque[0], label: 'max', color: 'sage' },
          { index: i, label: 'i', color: 'accent' },
        ],
        metrics: [
          { label: 'windowMax', value: nums[deque[0]] },
          { label: 'evictedFront', value: evictedFront ? 'yes' : 'no' },
          { label: 'poppedBack', value: poppedBack },
        ],
        auxStructures: [
          { label: 'deque (front -> back)', kind: 'deque', items: dequeItems() },
          { label: 'windowMaxOutput', kind: 'list', items: output.map(String) },
        ],
      });
    }

    recorder.push({
      title: `Window maximums: [${output.join(', ')}]`,
      explanation: `Every index entered and left the deque at most once -> O(n) total time.`,
      array: output,
      highlights: makeRangeHighlights(0, output.length - 1, 'sorted'),
      metrics: [{ label: 'result', value: `[${output.join(', ')}]` }],
      auxStructures: [
        { label: 'deque (front -> back)', kind: 'deque', items: dequeItems() },
        { label: 'windowMaxOutput', kind: 'list', items: output.map(String) },
      ],
    });

    return recorder.finish(`Window maxes = [${output.join(', ')}]`, complexity);
  },
};

// ==============================================================================
// 5. BACKTRACKING (Ch 20): Subsets & Permutations Decision Path
// ==============================================================================

export interface BacktrackingInput {
  mode?: 'subsets' | 'permutations';
  nums: number[];
}

export const backtrackingLab: LabEngine<BacktrackingInput> = {
  id: 'backtracking',
  title: 'Backtracking: Choose, Explore & Unchoose',
  chapterNumber: 20,
  kind: 'linear-structure',
  description:
    'Walk the state-space decision tree with push (choose), recurse (explore), and pop (unchoose) on a shared path stack.',
  defaultInput: { mode: 'subsets', nums: [1, 2, 3] },
  presets: [
    {
      id: 'subsets-123',
      label: 'All Subsets of [1, 2, 3]',
      input: { mode: 'subsets', nums: [1, 2, 3] },
    },
    {
      id: 'permutations-123',
      label: 'Permutations of [1, 2, 3]',
      input: { mode: 'permutations', nums: [1, 2, 3] },
    },
  ],
  validateAndRun(input): LabTrace {
    const mode = input?.mode ?? 'subsets';
    const check = validateNumberArray(input?.nums, { minLength: 1, maxLength: 4 });
    if (!check.ok) {
      return errorTrace(check.error, { time: 'O(n * 2^n)', space: 'O(n)' });
    }
    const nums = check.nums;
    const recorder = new StepRecorder();

    if (mode === 'permutations') {
      const complexity = { time: 'O(n * n!)', space: 'O(n)' };
      const path: number[] = [];
      const used = new Array<boolean>(nums.length).fill(false);
      const collected: string[] = [];

      recorder.push({
        title: 'Initialize backtracking permutations',
        explanation: 'Choose any unused element at each depth until path.length == nums.length.',
        array: nums,
        highlights: {},
        metrics: [{ label: 'permutations', value: 0 }],
        auxStructures: [
          { label: 'path', kind: 'stack', items: [] },
          { label: 'collected', kind: 'list', items: [] },
        ],
      });

      function permute(): void {
        if (path.length === nums.length) {
          collected.push(`[${path.join(',')}]`);
          recorder.push({
            title: `Record permutation [${path.join(', ')}]`,
            explanation: 'Full leaf reached; copy path into results and backtrack.',
            array: nums,
            highlights: makeRangeHighlights(0, nums.length - 1, 'found'),
            metrics: [{ label: 'permutations', value: collected.length }],
            auxStructures: [
              { label: 'path', kind: 'stack', items: path.map(String) },
              { label: 'collected', kind: 'list', items: [...collected] },
            ],
          });
          return;
        }
        for (let i = 0; i < nums.length; i += 1) {
          if (used[i]) continue;
          used[i] = true;
          path.push(nums[i]);
          permute();
          path.pop();
          used[i] = false;
        }
      }

      permute();
      return recorder.finish(`Generated ${collected.length} permutations`, complexity);
    }

    const complexity = { time: 'O(n * 2^n)', space: 'O(n)' };
    const path: number[] = [];
    const subsets: string[] = [];

    recorder.push({
      title: 'Initialize Subsets DFS',
      explanation: 'At each node, record current path as a valid subset, then branch on indices >= start.',
      array: nums,
      highlights: {},
      pointers: [{ index: 0, label: 'start', color: 'ink' }],
      metrics: [{ label: 'subsets', value: 0 }],
      auxStructures: [
        { label: 'decisionPath', kind: 'stack', items: [] },
        { label: 'subsets', kind: 'list', items: [] },
      ],
    });

    function dfs(start: number): void {
      subsets.push(`[${path.join(',')}]`);
      const hl: Record<number, LabHighlightKind> = {};
      for (const val of path) {
        const idx = nums.indexOf(val);
        if (idx >= 0) hl[idx] = 'best';
      }
      recorder.push({
        title: `Record subset [${path.join(', ')}]`,
        explanation: `Add current path [${path.join(', ')}] (total ${subsets.length}) and explore indices >= ${start}.`,
        array: nums,
        highlights: hl,
        pointers: start < nums.length ? [{ index: start, label: 'start', color: 'accent' }] : [],
        metrics: [
          { label: 'subsets', value: subsets.length },
          { label: 'depth', value: path.length },
        ],
        auxStructures: [
          { label: 'decisionPath', kind: 'stack', items: path.map(String) },
          { label: 'subsets', kind: 'list', items: [...subsets] },
        ],
      });

      for (let i = start; i < nums.length; i += 1) {
        path.push(nums[i]);
        recorder.push({
          title: `Choose ${nums[i]} -> path [${path.join(', ')}]`,
          explanation: `Push ${nums[i]} onto decision path and recurse with start = ${i + 1}.`,
          array: nums,
          highlights: { ...hl, [i]: 'active' },
          pointers: [{ index: i, label: 'choose', color: 'accent' }],
          metrics: [
            { label: 'subsets', value: subsets.length },
            { label: 'depth', value: path.length },
          ],
          auxStructures: [
            { label: 'decisionPath', kind: 'stack', items: path.map(String) },
            { label: 'subsets', kind: 'list', items: [...subsets] },
          ],
        });

        dfs(i + 1);

        const removed = path.pop()!;
        recorder.push({
          title: `Unchoose ${removed} (pop)`,
          explanation: `Pop ${removed} to restore path [${path.join(', ')}] before trying next branch.`,
          array: nums,
          highlights: { [i]: 'visited' },
          pointers: [{ index: i, label: 'unchoose', color: 'ink' }],
          metrics: [
            { label: 'subsets', value: subsets.length },
            { label: 'depth', value: path.length },
          ],
          auxStructures: [
            { label: 'decisionPath', kind: 'stack', items: path.map(String) },
            { label: 'subsets', kind: 'list', items: [...subsets] },
          ],
        });
      }
    }

    dfs(0);
    return recorder.finish(`Generated all ${subsets.length} subsets (2^${nums.length})`, complexity);
  },
};

// ==============================================================================
// 6. INTERVALS (Ch 25): Sort & Merge Overlapping Intervals
// ==============================================================================

export interface IntervalsInput {
  intervals: Array<[number, number]>;
}

export const intervalsLab: LabEngine<IntervalsInput> = {
  id: 'intervals',
  title: 'Intervals: Sort & Merge Overlaps',
  chapterNumber: 25,
  kind: 'linear-structure',
  description:
    'Sort intervals by start coordinate so overlaps are always contiguous, then extend end = max(end, curEnd) whenever curStart <= prevEnd.',
  defaultInput: { intervals: [[1, 3], [2, 6], [8, 10], [15, 18]] },
  presets: [
    {
      id: 'intervals-classic',
      label: 'Classic [[1,3], [2,6], [8,10], [15,18]]',
      input: { intervals: [[1, 3], [2, 6], [8, 10], [15, 18]] },
    },
    {
      id: 'intervals-unsorted',
      label: 'Unsorted Nested [[6,8], [1,9], [2,4], [4,7]]',
      input: { intervals: [[6, 8], [1, 9], [2, 4], [4, 7]] },
    },
  ],
  validateAndRun(input): LabTrace {
    const complexity = { time: 'O(n log n)', space: 'O(n)' };
    const raw = input?.intervals;
    if (!Array.isArray(raw) || raw.length === 0 || raw.length > 20) {
      return errorTrace('Intervals must be a non-empty list of at most 20 [start, end] pairs.', complexity);
    }

    const sorted: Array<[number, number]> = [];
    for (let i = 0; i < raw.length; i += 1) {
      const pair = raw[i];
      if (
        !Array.isArray(pair) ||
        pair.length !== 2 ||
        !Number.isFinite(pair[0]) ||
        !Number.isFinite(pair[1]) ||
        pair[0] > pair[1]
      ) {
        return errorTrace(`Interval at index ${i} must be [start, end] with start <= end.`, complexity);
      }
      sorted.push([pair[0], pair[1]]);
    }

    const formatList = (list: Array<[number, number]>) => list.map(([s, e]) => `[${s}, ${e}]`);
    const recorder = new StepRecorder();

    recorder.push({
      title: 'Sort intervals by start time',
      explanation: `Order ${sorted.length} intervals ascending by start coordinate (tie-breaking on end).`,
      array: formatList(sorted),
      highlights: {},
      metrics: [{ label: 'inputCount', value: sorted.length }],
      auxStructures: [{ label: 'mergedIntervals', kind: 'list', items: [] }],
    });

    sorted.sort((a, b) => (a[0] !== b[0] ? a[0] - b[0] : a[1] - b[1]));
    const merged: Array<[number, number]> = [[sorted[0][0], sorted[0][1]]];

    recorder.push({
      title: `Seed merged with [${sorted[0][0]}, ${sorted[0][1]}]`,
      explanation: 'Initialize merged list with the earliest sorted interval.',
      array: formatList(sorted),
      highlights: { 0: 'best' },
      pointers: [{ index: 0, label: 'cur', color: 'sage' }],
      metrics: [{ label: 'mergedCount', value: merged.length }],
      auxStructures: [{ label: 'mergedIntervals', kind: 'list', items: formatList(merged) }],
    });

    for (let i = 1; i < sorted.length; i += 1) {
      const [curStart, curEnd] = sorted[i];
      const last = merged[merged.length - 1];
      const overlaps = curStart <= last[1];

      if (overlaps) {
        last[1] = Math.max(last[1], curEnd);
      } else {
        merged.push([curStart, curEnd]);
      }

      recorder.push({
        title: overlaps
          ? `Merge [${curStart}, ${curEnd}] into [${last[0]}, ${last[1]}]`
          : `Append disjoint [${curStart}, ${curEnd}]`,
        explanation: overlaps
          ? `${curStart} <= ${last[1]} -> overlap! Extend previous end to max(..., ${curEnd}) = ${last[1]}.`
          : `${curStart} > ${merged[merged.length - 2][1]} -> disjoint! Start a new merged interval.`,
        array: formatList(sorted),
        highlights: makeRangeHighlights(0, i - 1, 'visited', { [i]: overlaps ? 'active' : 'best' }),
        pointers: [{ index: i, label: 'cur', color: overlaps ? 'accent' : 'sage' }],
        metrics: [
          { label: 'mergedCount', value: merged.length },
          { label: 'overlapped', value: overlaps ? 'yes' : 'no' },
        ],
        auxStructures: [{ label: 'mergedIntervals', kind: 'list', items: formatList(merged) }],
      });
    }

    const finalLabels = formatList(merged);
    recorder.push({
      title: `Merged result: [${finalLabels.join(', ')}]`,
      explanation: `Reduced ${sorted.length} intervals down to ${merged.length} non-overlapping intervals.`,
      array: finalLabels,
      highlights: makeRangeHighlights(0, finalLabels.length - 1, 'sorted'),
      metrics: [{ label: 'mergedCount', value: merged.length }],
      auxStructures: [{ label: 'mergedIntervals', kind: 'list', items: finalLabels }],
    });

    return recorder.finish(`Merged: [${finalLabels.join(', ')}]`, complexity);
  },
};

// ==============================================================================
// 7. GREEDY (Ch 26): Jump Game maxReach
// ==============================================================================

export interface GreedyInput {
  nums: number[];
}

export const greedyLab: LabEngine<GreedyInput> = {
  id: 'greedy',
  title: 'Greedy: Jump Game Farthest Reach',
  chapterNumber: 26,
  kind: 'array-window',
  description:
    'Instead of trying every jump length via DP/BFS, maintain only the farthest reachable index maxReach = max(maxReach, i + nums[i]).',
  defaultInput: { nums: [2, 3, 1, 1, 4] },
  presets: [
    {
      id: 'jump-reachable',
      label: 'Reachable [2, 3, 1, 1, 4]',
      input: { nums: [2, 3, 1, 1, 4] },
    },
    {
      id: 'jump-blocked',
      label: 'Trapped at zero [3, 2, 1, 0, 4]',
      input: { nums: [3, 2, 1, 0, 4] },
    },
  ],
  customFields: [
    { key: 'nums', label: 'Jump lengths (comma-separated)', kind: 'number-array', placeholder: '2, 3, 1, 1, 4' },
  ],
  validateAndRun(input): LabTrace {
    const complexity = { time: 'O(n)', space: 'O(1)' };
    const check = validateNumberArray(input?.nums, { minLength: 1, integersOnly: true, minValue: 0 });
    if (!check.ok) return errorTrace(check.error, complexity);
    const nums = check.nums;
    const target = nums.length - 1;
    const recorder = new StepRecorder();
    let maxReach = 0;

    recorder.push({
      title: `Initialize maxReach = 0 (goal index ${target})`,
      explanation: 'At index i, if i > maxReach the goal is unreachable; otherwise extend maxReach.',
      array: nums,
      highlights: { 0: 'window' },
      pointers: [{ index: 0, label: 'i', color: 'accent' }],
      metrics: [
        { label: 'maxReach', value: 0 },
        { label: 'goal', value: target },
      ],
    });

    for (let i = 0; i < nums.length; i += 1) {
      if (i > maxReach) {
        recorder.push({
          title: `Stuck before index ${i} (maxReach = ${maxReach})`,
          explanation: `Index ${i} exceeds maxReach (${maxReach}), so index ${target} cannot be reached.`,
          array: nums,
          highlights: makeRangeHighlights(0, maxReach, 'visited', { [i]: 'compare' }),
          pointers: [
            { index: maxReach, label: 'maxReach', color: 'ink' },
            { index: i, label: 'blocked', color: 'accent' },
          ],
          metrics: [
            { label: 'maxReach', value: maxReach },
            { label: 'reachable', value: 'false' },
          ],
        });
        return recorder.finish(`Cannot reach end (false, stopped at maxReach = ${maxReach})`, complexity);
      }

      maxReach = Math.max(maxReach, i + nums[i]);
      const reached = maxReach >= target;
      recorder.push({
        title: `i = ${i}: maxReach = max(..., ${i} + ${nums[i]}) = ${maxReach}`,
        explanation: reached
          ? `maxReach = ${maxReach} >= goal ${target}. End is guaranteed reachable!`
          : `Reachable prefix expands to [0..${Math.min(target, maxReach)}].`,
        array: nums,
        highlights: makeRangeHighlights(0, Math.min(target, maxReach), reached ? 'best' : 'window', {
          [i]: 'active',
        }),
        pointers: [
          { index: i, label: 'i', color: 'accent' },
          { index: Math.min(target, maxReach), label: 'reach', color: 'sage' },
        ],
        metrics: [
          { label: 'maxReach', value: maxReach },
          { label: 'goal', value: target },
          { label: 'reachable', value: reached ? 'true' : 'checking' },
        ],
      });

      if (reached) {
        return recorder.finish(`Reachable! (true, maxReach = ${maxReach})`, complexity);
      }
    }

    return recorder.finish(`Reachable! (true, maxReach = ${maxReach})`, complexity);
  },
};

// ==============================================================================
// 8. LRU CACHE DESIGN (Ch 27): Capacity=2 Map + Recency Order Eviction
// ==============================================================================

export type LruOp = { op: 'put'; key: number; value: number } | { op: 'get'; key: number };

export interface LruDesignInput {
  capacity: number;
  ops: LruOp[];
}

export const lruDesignLab: LabEngine<LruDesignInput> = {
  id: 'lru-design',
  title: 'Data Structure Design: LRU Cache (Capacity = 2)',
  chapterNumber: 27,
  kind: 'design',
  description:
    'Combine a Hash Map for O(1) lookup with a Doubly Linked List ordered from Most Recently Used (MRU) to Least Recently Used (LRU) for O(1) eviction.',
  defaultInput: {
    capacity: 2,
    ops: [
      { op: 'put', key: 1, value: 1 },
      { op: 'put', key: 2, value: 2 },
      { op: 'get', key: 1 },
      { op: 'put', key: 3, value: 3 },
    ],
  },
  presets: [
    {
      id: 'lru-eviction',
      label: 'Standard put(1,1), put(2,2), get(1), put(3,3)',
      input: {
        capacity: 2,
        ops: [
          { op: 'put', key: 1, value: 1 },
          { op: 'put', key: 2, value: 2 },
          { op: 'get', key: 1 },
          { op: 'put', key: 3, value: 3 },
        ],
      },
    },
    {
      id: 'lru-update-miss',
      label: 'Update & Miss Sequence (cap = 2)',
      input: {
        capacity: 2,
        ops: [
          { op: 'put', key: 1, value: 10 },
          { op: 'put', key: 2, value: 20 },
          { op: 'put', key: 1, value: 15 },
          { op: 'put', key: 3, value: 30 },
          { op: 'get', key: 2 },
        ],
      },
    },
  ],
  validateAndRun(input): LabTrace {
    const complexity = { time: 'O(1) per op', space: 'O(capacity)' };
    const cap = input?.capacity;
    if (typeof cap !== 'number' || !Number.isInteger(cap) || cap < 1 || cap > 8) {
      return errorTrace('LRU capacity must be an integer between 1 and 8.', complexity);
    }
    if (!Array.isArray(input?.ops) || input.ops.length === 0 || input.ops.length > 15) {
      return errorTrace('Provide between 1 and 15 cache operations.', complexity);
    }

    const recorder = new StepRecorder();
    // JS Map maintains insertion order: oldest (LRU) first, newest (MRU) last.
    const cache = new Map<number, number>();
    const opLabels = input.ops.map((o) => (o.op === 'put' ? `put(${o.key},${o.value})` : `get(${o.key})`));
    const results: string[] = [];

    const mruToLru = () =>
      Array.from(cache.entries())
        .reverse()
        .map(([k, v]) => `${k}:${v}`);

    const mapEntries = () => Array.from(cache.entries()).map(([k, v]) => `key ${k} -> ${v}`);

    recorder.push({
      title: `Initialize LRU Cache (capacity = ${cap})`,
      explanation: 'Hash map gives O(1) key lookup; doubly linked list orders nodes from MRU (head) to LRU (tail).',
      array: opLabels,
      highlights: {},
      metrics: [
        { label: 'capacity', value: cap },
        { label: 'size', value: 0 },
        { label: 'evicted', value: 'none' },
      ],
      auxStructures: [
        { label: 'recencyList (MRU -> LRU)', kind: 'list', items: [] },
        { label: 'hashMap', kind: 'map', items: [] },
      ],
    });

    for (let i = 0; i < input.ops.length; i += 1) {
      const action = input.ops[i];
      let evicted = 'none';
      let outcome = '';

      if (action.op === 'get') {
        if (cache.has(action.key)) {
          const val = cache.get(action.key)!;
          cache.delete(action.key);
          cache.set(action.key, val);
          outcome = String(val);
          results.push(`get(${action.key})=${val}`);
        } else {
          outcome = '-1 (miss)';
          results.push(`get(${action.key})=-1`);
        }
      } else {
        if (cache.has(action.key)) {
          cache.delete(action.key);
          cache.set(action.key, action.value);
          outcome = `updated ${action.key}:${action.value}`;
          results.push(`put(${action.key},${action.value})`);
        } else {
          if (cache.size >= cap) {
            const lruKey = cache.keys().next().value as number;
            const lruVal = cache.get(lruKey)!;
            cache.delete(lruKey);
            evicted = `${lruKey}:${lruVal}`;
          }
          cache.set(action.key, action.value);
          outcome = evicted !== 'none' ? `evicted ${evicted}, inserted ${action.key}:${action.value}` : `inserted ${action.key}:${action.value}`;
          results.push(`put(${action.key},${action.value})`);
        }
      }

      recorder.push({
        title: `Op ${i + 1}: ${opLabels[i]} -> ${outcome}`,
        explanation:
          evicted !== 'none' && action.op === 'put'
            ? `Cache was full (${cap}); evicted LRU entry ${evicted} and promoted ${action.key}:${action.value} to MRU.`
            : `Updated recency order (MRU first): [${mruToLru().join(', ')}].`,
        array: opLabels,
        highlights: makeRangeHighlights(0, i - 1, 'visited', { [i]: evicted !== 'none' ? 'compare' : 'found' }),
        pointers: [{ index: i, label: 'op', color: 'accent' }],
        metrics: [
          { label: 'size', value: `${cache.size}/${cap}` },
          { label: 'evicted', value: evicted },
          { label: 'lastReturn', value: outcome },
        ],
        auxStructures: [
          { label: 'recencyList (MRU -> LRU)', kind: 'list', items: mruToLru() },
          { label: 'hashMap', kind: 'map', items: mapEntries() },
        ],
      });
    }

    return recorder.finish(`Final cache (MRU->LRU): [${mruToLru().join(', ')}]`, complexity);
  },
};

export const LINEAR_STRUCTURE_LABS: LabEngine<any>[] = [
  recursionStackLab,
  linkedListLab,
  monotonicStackLab,
  monotonicDequeLab,
  backtrackingLab,
  intervalsLab,
  greedyLab,
  lruDesignLab,
];

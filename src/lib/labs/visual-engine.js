import VisualAdvanced from './visual-advanced';
/* Original bounded semantic traces. No external application code. */

const modules = [
  {
    id: 'array',
    title: 'Array insertion',
    weeks: [2, 8],
    input: '2, 4, 6, 8',
    a: 2,
    b: 9,
    params: ['Insertion index', 'Value'],
    condition:
      'Index must be in [0, size]. Insertion shifts the suffix; indexed access is constant time.',
    invariant:
      'Values before the insertion point remain unchanged; suffix values retain their order.',
    complexity: 'O(n) time, O(1) auxiliary space for an in-place array with spare capacity.',
  },
  {
    id: 'binary',
    title: 'Binary search · first occurrence',
    weeks: [10],
    input: '1, 2, 2, 2, 5',
    a: 2,
    b: 0,
    params: ['Target'],
    condition: 'Input must already be sorted. A half-open [lo, hi) interval shrinks until lo = hi.',
    invariant:
      'Every index below lo has a value less than target; every index at or above hi has a value at least target.',
    complexity: 'O(log n) time, O(1) auxiliary space.',
  },
  {
    id: 'sorting',
    title: 'Stable insertion sort',
    weeks: [9],
    input: '5, 2, 4, 2, 1',
    a: 0,
    b: 0,
    params: [],
    condition:
      'Any bounded integer array. Only strict greater-than comparisons swap equal keys, preserving original IDs.',
    invariant:
      'Before each outer iteration, the prefix is sorted and contains the same original elements.',
    complexity: 'O(n²) worst-case time, O(n) best-case time; O(1) auxiliary space.',
  },
  {
    id: 'pointers',
    title: 'Two pointers · sorted pair sum',
    weeks: [13],
    input: '1, 2, 4, 6, 9',
    a: 10,
    b: 0,
    params: ['Target sum'],
    condition:
      'Sorted input is required. Move left when the sum is too small, right when too large.',
    invariant: 'Discarded left/right endpoints cannot participate in an undiscovered target pair.',
    complexity: 'O(n) time, O(1) auxiliary space.',
  },
  {
    id: 'window',
    title: 'Fixed window · maximum sum',
    weeks: [14],
    input: '2, 1, 5, 1, 3, 2',
    a: 3,
    b: 0,
    params: ['Window size'],
    condition:
      '1 ≤ k ≤ n. Fixed windows allow negative values. A variable shrink-on-sum strategy needs stronger conditions and can fail on [1, -1, 5].',
    invariant: 'The running sum equals exactly the k values in the labeled window.',
    complexity: 'O(n) time, O(1) auxiliary space.',
  },
  {
    id: 'prefix',
    title: 'Prefix sums · range query',
    weeks: [15],
    input: '2, -1, 5, 3',
    a: 1,
    b: 3,
    params: ['Left index (inclusive)', 'Right index (inclusive)'],
    condition:
      '0 ≤ left ≤ right < n. Prefix has an extra zero cell; the answer is prefix[right+1] − prefix[left].',
    invariant: 'prefix[i] equals the sum of input indices [0, i).',
    complexity: 'O(n) preprocessing, O(1) per range query; O(n) auxiliary space.',
  },
  {
    id: 'stack',
    title: 'Stack & queue · removal order',
    weeks: [18],
    input: '3, 7, 2',
    a: 0,
    b: 0,
    params: [],
    condition:
      'Push/enqueue input values in order, then remove them. Empty removal is reported as underflow.',
    invariant: 'Stack removes the latest entry (LIFO); queue removes the earliest (FIFO).',
    complexity:
      'O(n) total operations, O(n) storage. Use deque/queue rather than shifting an array for constant-time queue removal.',
  },
];
const originalCategories = {
  array: 'Array',
  binary: 'Array',
  sorting: 'Sorting',
  pointers: 'Array',
  window: 'Array',
  prefix: 'Array',
  stack: 'Linked List',
};
modules.forEach((m) => {
  m.category = originalCategories[m.id];
  m.type = 'integers';
});
modules.push(...VisualAdvanced.modules);
const parse = (text) => {
  if (typeof text !== 'string' || text.length > 1500) throw Error('Enter at most 32 integers.');
  const tokens = text.trim() ? text.trim().split(/[\s,]+/) : [];
  if (
    tokens.length > 32 ||
    tokens.some(
      (t) =>
        !/^[-+]?\d+$/.test(t) || !Number.isSafeInteger(Number(t)) || Math.abs(Number(t)) > 1000000,
    )
  )
    throw Error('Use at most 32 integers between −1,000,000 and 1,000,000.');
  return tokens.map(Number);
};
function trace(id, text, a = 0, b = 0) {
  const module = modules.find((m) => m.id === id);
  if (!module) throw Error('Unknown visual module.');
  a = Number(a);
  b = Number(b);
  if (
    !Number.isSafeInteger(a) ||
    !Number.isSafeInteger(b) ||
    Math.abs(a) > 100000000 ||
    Math.abs(b) > 100000000
  )
    throw Error('Parameters must be bounded integers.');
  if (VisualAdvanced.modules.some((m) => m.id === id))
    return VisualAdvanced.trace(id, text, a, b, parse);
  const input = parse(text);
  const arr = input.map((value, id) => ({ value, id })),
    events = [];
  let ops = 0,
    result;
  const emit = (label, active = [], vars = {}, cells = arr, line = 0) =>
    events.push({
      label,
      active: [...active],
      vars: { ...vars },
      cells: cells.map((x) => ({ ...x })),
      operations: ops,
      line,
    });
  const sorted = () => {
    if (input.some((x, i) => i && input[i - 1] > x))
      throw Error('Sorted input required. The lab will not silently sort your input.');
  };
  if (id === 'array' && (a < 0 || a > arr.length))
    throw Error('Insertion index must be between 0 and array size.');
  if (id === 'window' && (a < 1 || a > arr.length))
    throw Error('Window size must be between 1 and array size.');
  if (id === 'prefix' && (a < 0 || b < a || b >= arr.length))
    throw Error('Choose a valid inclusive range within the array.');
  if (['binary', 'pointers'].includes(id)) sorted();
  emit('Initialized input. Original element IDs are shown beneath each value.');
  if (id === 'array') {
    arr.push({ value: 0, id: -1 });
    for (let j = arr.length - 1; j > a; j--) {
      arr[j] = { ...arr[j - 1] };
      ops++;
      emit(
        `Shift original element ${arr[j].id} from ${j - 1} to ${j}.`,
        [j - 1, j],
        { write: j },
        arr,
        1,
      );
    }
    arr[a] = { value: b, id: input.length };
    ops++;
    result = arr.map((x) => x.value);
    emit(`Insert ${b} at index ${a}.`, [a], { size: arr.length }, arr, 2);
  }
  if (id === 'binary') {
    let lo = 0,
      hi = arr.length;
    while (lo < hi) {
      const mid = lo + Math.floor((hi - lo) / 2);
      ops++;
      emit(
        `Compare index ${mid}: ${arr[mid].value} ${arr[mid].value < a ? '<' : '≥'} ${a}.`,
        [mid],
        { lo, hi, mid, target: a },
        arr,
        1,
      );
      if (arr[mid].value < a) lo = mid + 1;
      else hi = mid;
      emit(
        'Update the interval; the excluded region satisfies the invariant.',
        [],
        { lo, hi, target: a },
        arr,
        2,
      );
    }
    result = lo < arr.length && arr[lo].value === a ? lo : -1;
    emit(
      `First occurrence: ${result}. −1 means absent.`,
      result < 0 ? [] : [result],
      { lo, hi, result },
      arr,
      3,
    );
  }
  if (id === 'sorting') {
    for (let i = 1; i < arr.length; i++) {
      for (let j = i; j > 0; j--) {
        ops++;
        emit(`Compare indices ${j - 1} and ${j}.`, [j - 1, j], { i, j }, arr, 1);
        if (arr[j - 1].value <= arr[j].value) break;
        [arr[j - 1], arr[j]] = [arr[j], arr[j - 1]];
        emit(
          'Swap the inverted adjacent pair; equal values never cross.',
          [j - 1, j],
          { i, j },
          arr,
          2,
        );
      }
    }
    result = arr.map((x) => x.value);
    emit(
      'Sorted. Original IDs preserve the relative order of equal values.',
      [],
      { result: result.join(', ') },
      arr,
      3,
    );
  }
  if (id === 'pointers') {
    let left = 0,
      right = arr.length - 1;
    result = [];
    while (left < right) {
      const sum = arr[left].value + arr[right].value;
      ops++;
      emit(
        `Pair sum ${sum}; compare against ${a}.`,
        [left, right],
        { left, right, sum, target: a },
        arr,
        1,
      );
      if (sum === a) {
        result = [left, right];
        break;
      }
      if (sum < a) left++;
      else right--;
      emit(
        'Discard an endpoint using sorted-order reasoning.',
        [left, right],
        { left, right },
        arr,
        2,
      );
    }
    emit(
      result.length ? `Found indices ${result.join(' and ')}.` : 'No distinct-index pair exists.',
      result,
      { result: result.join(', ') || 'absent' },
      arr,
      3,
    );
  }
  if (id === 'window') {
    let sum = 0,
      best = -Infinity;
    for (let i = 0; i < arr.length; i++) {
      sum += arr[i].value;
      ops++;
      if (i >= a) {
        sum -= arr[i - a].value;
        ops++;
      }
      if (i >= a - 1) best = Math.max(best, sum);
      emit(
        i < a - 1
          ? 'Build the first window.'
          : `Window [${i - a + 1}, ${i}]: sum ${sum}; best ${best}.`,
        Array.from({ length: Math.min(i + 1, a) }, (_, j) => i - Math.min(i + 1, a) + 1 + j),
        { index: i, sum, best: Number.isFinite(best) ? best : 'pending', k: a },
        arr,
        1,
      );
    }
    result = best;
    emit(`Maximum fixed-window sum: ${best}.`, [], { result }, arr, 2);
  }
  if (id === 'prefix') {
    const prefix = [{ value: 0, id: 0 }];
    for (let i = 0; i < arr.length; i++) {
      prefix.push({ value: prefix[i].value + arr[i].value, id: i + 1 });
      ops++;
      emit(
        `prefix[${i + 1}] = prefix[${i}] + input[${i}] = ${prefix[i + 1].value}.`,
        [i, i + 1],
        { inputIndex: i },
        prefix,
        1,
      );
    }
    result = prefix[b + 1].value - prefix[a].value;
    emit(
      `Range sum = prefix[${b + 1}] − prefix[${a}] = ${result}.`,
      [a, b + 1],
      { left: a, right: b, result },
      prefix,
      2,
    );
  }
  if (id === 'stack') {
    const stack = [],
      queue = [];
    for (const x of arr) {
      stack.push(x.value);
      queue.push(x.value);
      ops += 2;
      emit(
        `Push / enqueue ${x.value}.`,
        [x.id],
        { stack: stack.join(', '), queue: queue.join(', ') },
        arr,
        1,
      );
    }
    const lifo = [],
      fifo = [];
    while (stack.length) {
      lifo.push(stack.pop());
      fifo.push(queue.shift());
      ops += 2;
      emit(
        `Stack removes ${lifo.at(-1)}; queue removes ${fifo.at(-1)}.`,
        [],
        {
          stack: stack.join(', ') || 'empty',
          queue: queue.join(', ') || 'empty',
          stackOutput: lifo.join(', '),
          queueOutput: fifo.join(', '),
        },
        arr,
        2,
      );
    }
    result = { stack: lifo, queue: fifo };
    emit(
      'Both structures are empty. Another removal would underflow.',
      [],
      { result: 'underflow on next removal' },
      [],
      3,
    );
  }
  return { version: 1, id, input, a, b, events, result };
}
export default { modules, parse, trace };

import {
  StepRecorder,
  errorTrace,
  validateNumberArray,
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
// 1. BINARY TREE & BST (Ch 22): Level-Order BFS & BST Search
// ==============================================================================

export interface BinaryTreeInput {
  mode?: 'bfs' | 'bst-search';
  values: number[];
  target?: number;
}

interface BstNode {
  val: number;
  left: BstNode | null;
  right: BstNode | null;
  x: number;
  y: number;
}

function buildBstWithCoords(values: number[]): { root: BstNode | null; list: BstNode[] } {
  let root: BstNode | null = null;
  const list: BstNode[] = [];

  function insert(node: BstNode | null, val: number, x: number, y: number, spread: number): BstNode {
    if (!node) {
      const created: BstNode = { val, left: null, right: null, x, y };
      list.push(created);
      return created;
    }
    if (val < node.val) {
      node.left = insert(node.left, val, Math.max(8, x - spread), y + 28, spread * 0.56);
    } else if (val > node.val) {
      node.right = insert(node.right, val, Math.min(92, x + spread), y + 28, spread * 0.56);
    }
    return node;
  }

  for (const v of values) {
    root = insert(root, v, 50, 14, 24);
  }
  return { root, list };
}

export const binaryTreeLab: LabEngine<BinaryTreeInput> = {
  id: 'binary-tree',
  title: 'Binary Trees & BST: Level-Order BFS & Search',
  chapterNumber: 22,
  kind: 'tree',
  description:
    'Traverse a binary tree breadth-first using a FIFO queue, or prune half the remaining tree at each node using the BST ordering invariant.',
  defaultInput: { mode: 'bfs', values: [8, 3, 10, 1, 6, 14] },
  presets: [
    {
      id: 'tree-bfs',
      label: 'Level-Order BFS [8, 3, 10, 1, 6, 14]',
      input: { mode: 'bfs', values: [8, 3, 10, 1, 6, 14] },
    },
    {
      id: 'bst-search-6',
      label: 'BST Search for 6 in [8, 3, 10, 1, 6, 14]',
      input: { mode: 'bst-search', values: [8, 3, 10, 1, 6, 14], target: 6 },
    },
  ],
  validateAndRun(input): LabTrace {
    const mode = input?.mode ?? 'bfs';
    const check = validateNumberArray(input?.values, { minLength: 1, maxLength: 11 });
    if (!check.ok) {
      return errorTrace(check.error, { time: 'O(n)', space: 'O(n)' });
    }
    const { root, list } = buildBstWithCoords(check.nums);
    if (!root) return errorTrace('Tree cannot be empty.', { time: 'O(n)', space: 'O(n)' });

    const recorder = new StepRecorder();
    const buildGraph = (
      states: Map<number, LabGraphNode['state']>,
      activeEdgeTo?: number,
      note?: string
    ) => {
      const nodes: LabGraphNode[] = list.map((n) => ({
        id: String(n.val),
        label: String(n.val),
        x: n.x,
        y: n.y,
        state: states.get(n.val) ?? 'default',
      }));
      const edges: LabGraphEdge[] = [];
      for (const n of list) {
        if (n.left) {
          edges.push({
            from: String(n.val),
            to: String(n.left.val),
            directed: true,
            state: activeEdgeTo === n.left.val ? 'active' : 'default',
          });
        }
        if (n.right) {
          edges.push({
            from: String(n.val),
            to: String(n.right.val),
            directed: true,
            state: activeEdgeTo === n.right.val ? 'active' : 'default',
          });
        }
      }
      return { nodes, edges, note };
    };

    if (mode === 'bst-search') {
      const complexity = { time: 'O(h)', space: 'O(1) iterative' };
      const target = input?.target ?? 6;
      const states = new Map<number, LabGraphNode['state']>();
      const path: number[] = [];

      recorder.push({
        title: `Start BST search for target = ${target}`,
        explanation: `Compare ${target} against root ${root.val} to eliminate either left or right subtree.`,
        array: [],
        metrics: [
          { label: 'target', value: target },
          { label: 'comparisons', value: 0 },
        ],
        graph: buildGraph(states, undefined, `Searching for ${target}`),
      });

      let cur: BstNode | null = root;
      while (cur) {
        path.push(cur.val);
        if (cur.val === target) {
          states.set(cur.val, 'done');
          recorder.push({
            title: `Found target ${target}!`,
            explanation: `Node ${cur.val} === ${target}. Search path: [${path.join(' -> ')}].`,
            array: [...path],
            highlights: makeRangeHighlights(0, path.length - 2, 'visited', { [path.length - 1]: 'found' }),
            metrics: [
              { label: 'target', value: target },
              { label: 'comparisons', value: path.length },
              { label: 'found', value: 'true' },
            ],
            graph: buildGraph(states, undefined, `Found ${target} in ${path.length} step(s)`),
          });
          return recorder.finish(`Found ${target} along [${path.join(' -> ')}]`, complexity);
        }

        states.set(cur.val, 'active');
        const nextNode: BstNode | null = target < cur.val ? cur.left : cur.right;
        const dir = target < cur.val ? 'left' : 'right';
        recorder.push({
          title: `At ${cur.val}: ${target} ${target < cur.val ? '<' : '>'} ${cur.val}, go ${dir}`,
          explanation: `Prune ${dir === 'left' ? 'right' : 'left'} subtree and move to ${nextNode ? nextNode.val : 'null'}.`,
          array: [...path],
          highlights: { [path.length - 1]: 'active' },
          metrics: [
            { label: 'target', value: target },
            { label: 'comparisons', value: path.length },
          ],
          graph: buildGraph(states, nextNode?.val, `Move ${dir}`),
        });
        states.set(cur.val, 'visited');
        cur = nextNode;
      }

      recorder.push({
        title: `Target ${target} not in BST`,
        explanation: `Reached null after path [${path.join(' -> ')}].`,
        array: [...path],
        highlights: makeRangeHighlights(0, path.length - 1, 'visited'),
        metrics: [{ label: 'found', value: 'false' }],
        graph: buildGraph(states, undefined, `${target} not found`),
      });
      return recorder.finish(`Target ${target} not found`, complexity);
    }

    const complexity = { time: 'O(n)', space: 'O(w)' };
    const queue: BstNode[] = [root];
    const order: number[] = [];
    const states = new Map<number, LabGraphNode['state']>([[root.val, 'queued']]);

    recorder.push({
      title: `Enqueue root ${root.val}`,
      explanation: 'Initialize BFS queue with the root node for level-by-level traversal.',
      array: [],
      metrics: [
        { label: 'visited', value: 0 },
        { label: 'queueSize', value: 1 },
      ],
      auxStructures: [{ label: 'bfsQueue (front -> back)', kind: 'queue', items: [String(root.val)] }],
      graph: buildGraph(states, undefined, 'Seed queue with root'),
    });

    while (queue.length > 0) {
      const node = queue.shift()!;
      order.push(node.val);
      states.set(node.val, 'active');
      if (node.left) {
        queue.push(node.left);
        states.set(node.left.val, 'queued');
      }
      if (node.right) {
        queue.push(node.right);
        states.set(node.right.val, 'queued');
      }

      recorder.push({
        title: `Visit ${node.val}, enqueue children`,
        explanation: `Pop ${node.val} from front; enqueue ${[node.left?.val, node.right?.val].filter((v) => v !== undefined).join(', ') || 'no children'}.`,
        array: [...order],
        highlights: makeRangeHighlights(0, order.length - 2, 'visited', { [order.length - 1]: 'active' }),
        metrics: [
          { label: 'visited', value: order.length },
          { label: 'queueSize', value: queue.length },
        ],
        auxStructures: [{ label: 'bfsQueue (front -> back)', kind: 'queue', items: queue.map((q) => String(q.val)) }],
        graph: buildGraph(states, undefined, `Visited [${order.join(', ')}]`),
      });
      states.set(node.val, 'done');
    }

    recorder.push({
      title: `Level-order result: [${order.join(', ')}]`,
      explanation: 'Visited every node level by level from top to bottom, left to right.',
      array: [...order],
      highlights: makeRangeHighlights(0, order.length - 1, 'sorted'),
      metrics: [{ label: 'visited', value: order.length }],
      auxStructures: [{ label: 'bfsQueue (front -> back)', kind: 'queue', items: [] }],
      graph: buildGraph(states, undefined, `BFS complete: [${order.join(', ')}]`),
    });

    return recorder.finish(`Level-order BFS: [${order.join(', ')}]`, complexity);
  },
};

// ==============================================================================
// 2. TRIE (Ch 23): Prefix Tree Insertion & Search
// ==============================================================================

export interface TrieInput {
  words: string[];
  prefixQuery: string;
}

interface TrieNodeInternal {
  id: string;
  char: string;
  isEnd: boolean;
  children: Map<string, TrieNodeInternal>;
  x: number;
  y: number;
}

export const trieLab: LabEngine<TrieInput> = {
  id: 'trie',
  title: 'Trie (Prefix Tree): Insert & Prefix Search',
  chapterNumber: 23,
  kind: 'tree',
  description:
    'Share common prefixes along tree edges so word lookup and startsWith(prefix) depend only on word length L, not dictionary size.',
  defaultInput: { words: ['cat', 'car', 'dog'], prefixQuery: 'ca' },
  presets: [
    {
      id: 'trie-cat-car-dog',
      label: 'Insert "cat", "car", "dog" & search "ca"',
      input: { words: ['cat', 'car', 'dog'], prefixQuery: 'ca' },
    },
    {
      id: 'trie-app-apple',
      label: 'Insert "app", "apple", "ape" & search "ap"',
      input: { words: ['app', 'apple', 'ape'], prefixQuery: 'ap' },
    },
  ],
  validateAndRun(input): LabTrace {
    const complexity = { time: 'O(L) per word', space: 'O(total chars)' };
    const words = input?.words;
    const prefix = input?.prefixQuery ?? '';
    if (!Array.isArray(words) || words.length === 0 || words.length > 5) {
      return errorTrace('Provide between 1 and 5 short words.', complexity);
    }
    for (const w of words) {
      if (typeof w !== 'string' || w.trim().length === 0 || w.length > 6) {
        return errorTrace('Each word must be 1 to 6 characters.', complexity);
      }
    }

    const root: TrieNodeInternal = {
      id: 'root',
      char: 'root',
      isEnd: false,
      children: new Map(),
      x: 50,
      y: 12,
    };

    const assignCoords = () => {
      // Compute leaf slots dynamically for clean non-overlapping tree layout
      let leafCounter = 0;
      function countLeaves(n: TrieNodeInternal): number {
        if (n.children.size === 0) return 1;
        let sum = 0;
        for (const ch of n.children.values()) sum += countLeaves(ch);
        return sum;
      }
      const totalLeaves = Math.max(1, countLeaves(root));

      function layout(n: TrieNodeInternal, depth: number): number {
        n.y = Math.min(88, 12 + depth * 22);
        if (n.children.size === 0) {
          const slot = leafCounter++;
          n.x = totalLeaves === 1 ? 50 : 14 + (slot * 72) / (totalLeaves - 1);
          return n.x;
        }
        const childXs: number[] = [];
        for (const ch of n.children.values()) {
          childXs.push(layout(ch, depth + 1));
        }
        n.x = (childXs[0] + childXs[childXs.length - 1]) / 2;
        return n.x;
      }
      layout(root, 0);
    };

    const snapshotGraph = (activeIds: Set<string>, doneIds: Set<string>, note: string) => {
      assignCoords();
      const nodes: LabGraphNode[] = [];
      const edges: LabGraphEdge[] = [];
      function walk(n: TrieNodeInternal) {
        nodes.push({
          id: n.id,
          label: n.isEnd ? `${n.char}*` : n.char,
          x: n.x,
          y: n.y,
          state: activeIds.has(n.id) ? 'active' : doneIds.has(n.id) ? 'done' : 'default',
        });
        for (const child of n.children.values()) {
          edges.push({
            from: n.id,
            to: child.id,
            directed: true,
            state: activeIds.has(child.id) ? 'active' : doneIds.has(child.id) ? 'tree' : 'default',
          });
          walk(child);
        }
      }
      walk(root);
      return { nodes, edges, note };
    };

    const recorder = new StepRecorder();
    const insertedWords: string[] = [];

    recorder.push({
      title: 'Initialize empty Trie root',
      explanation: 'Root node represents empty prefix "". Each edge stores one character; "*" marks complete words.',
      array: [],
      metrics: [{ label: 'wordsInserted', value: 0 }],
      auxStructures: [{ label: 'dictionary', kind: 'list', items: [] }],
      graph: snapshotGraph(new Set(['root']), new Set(), 'Empty root'),
    });

    for (const rawWord of words) {
      const word = rawWord.trim();
      let cur = root;
      const pathIds = new Set<string>(['root']);
      let createdCount = 0;

      for (let i = 0; i < word.length; i += 1) {
        const ch = word[i];
        if (!cur.children.has(ch)) {
          cur.children.set(ch, {
            id: `${cur.id}-${ch}`,
            char: ch,
            isEnd: false,
            children: new Map(),
            x: 50,
            y: 50,
          });
          createdCount += 1;
        }
        cur = cur.children.get(ch)!;
        pathIds.add(cur.id);
      }
      cur.isEnd = true;
      insertedWords.push(word);

      recorder.push({
        title: `Insert "${word}" (${createdCount} new node${createdCount === 1 ? '' : 's'})`,
        explanation: `Walked/created characters [${Array.from(word).join(' -> ')}] and marked terminal node '${cur.char}*'.`,
        array: Array.from(word),
        highlights: makeRangeHighlights(0, word.length - 1, 'found'),
        metrics: [
          { label: 'wordsInserted', value: insertedWords.length },
          { label: 'newNodes', value: createdCount },
        ],
        auxStructures: [{ label: 'dictionary', kind: 'list', items: [...insertedWords] }],
        graph: snapshotGraph(pathIds, new Set(), `Inserted "${word}"`),
      });
    }

    // Prefix search trace
    let probe = root;
    const prefixIds = new Set<string>(['root']);
    let prefixMatched = true;
    for (const ch of prefix) {
      if (!probe.children.has(ch)) {
        prefixMatched = false;
        break;
      }
      probe = probe.children.get(ch)!;
      prefixIds.add(probe.id);
    }

    recorder.push({
      title: `startsWith("${prefix}") -> ${prefixMatched}`,
      explanation: prefixMatched
        ? `Prefix "${prefix}" exists in Trie (reached node '${probe.char}', isWord=${probe.isEnd}).`
        : `Prefix "${prefix}" failed — missing character branch.`,
      array: Array.from(prefix),
      highlights: prefixMatched ? makeRangeHighlights(0, prefix.length - 1, 'best') : {},
      metrics: [
        { label: 'prefixQuery', value: `"${prefix}"` },
        { label: 'startsWith', value: String(prefixMatched) },
        { label: 'exactWord', value: String(prefixMatched && probe.isEnd) },
      ],
      auxStructures: [{ label: 'dictionary', kind: 'list', items: [...insertedWords] }],
      graph: snapshotGraph(new Set(), prefixIds, `Prefix "${prefix}" matched: ${prefixMatched}`),
    });

    return recorder.finish(
      `Trie built (${insertedWords.join(', ')}); startsWith("${prefix}") = ${prefixMatched}`,
      complexity
    );
  },
};

// ==============================================================================
// 3. HEAP (Ch 24): Min-Heap Push/Extract & Top-K
// ==============================================================================

export interface HeapInput {
  mode?: 'build-extract' | 'top-k';
  nums: number[];
  k?: number;
}

export const heapLab: LabEngine<HeapInput> = {
  id: 'heap',
  title: 'Binary Min-Heap: Push, Sift & Top-K',
  chapterNumber: 24,
  kind: 'tree',
  description:
    'Maintain the min-heap invariant heap[parent] <= heap[child] in an array-backed complete binary tree using O(log n) siftUp and siftDown.',
  defaultInput: { mode: 'build-extract', nums: [5, 2, 8, 1, 3] },
  presets: [
    {
      id: 'min-heap-build-extract',
      label: 'Min-Heap Push & Extract [5, 2, 8, 1, 3]',
      input: { mode: 'build-extract', nums: [5, 2, 8, 1, 3] },
    },
    {
      id: 'min-heap-top-2',
      label: 'Top-2 Largest via Size-2 Min-Heap [5, 2, 8, 1, 3]',
      input: { mode: 'top-k', nums: [5, 2, 8, 1, 3], k: 2 },
    },
  ],
  customFields: [
    { key: 'nums', label: 'Numbers (comma-separated)', kind: 'number-array', placeholder: '5, 2, 8, 1, 3' },
  ],
  validateAndRun(input): LabTrace {
    const mode = input?.mode ?? 'build-extract';
    const complexity = { time: 'O(n log n)', space: 'O(n)' };
    const check = validateNumberArray(input?.nums, { minLength: 1, maxLength: 15 });
    if (!check.ok) return errorTrace(check.error, complexity);
    const nums = check.nums;
    const heap: number[] = [];
    const recorder = new StepRecorder();

    const buildHeapGraph = (activeIndices: Set<number>, note: string) => {
      const nodes: LabGraphNode[] = [];
      const edges: LabGraphEdge[] = [];
      const maxShow = Math.min(heap.length, 15);
      for (let i = 0; i < maxShow; i += 1) {
        const level = Math.floor(Math.log2(i + 1));
        const posInLevel = i - (2 ** level - 1);
        const totalInLevel = 2 ** level;
        const x = ((posInLevel + 0.5) / totalInLevel) * 90 + 5;
        const y = 14 + level * 26;
        nodes.push({
          id: String(i),
          label: String(heap[i]),
          x,
          y,
          state: activeIndices.has(i) ? 'active' : i === 0 ? 'done' : 'default',
        });
        if (i > 0) {
          const parent = Math.floor((i - 1) / 2);
          edges.push({
            from: String(parent),
            to: String(i),
            directed: false,
            state: activeIndices.has(i) && activeIndices.has(parent) ? 'active' : 'default',
          });
        }
      }
      return { nodes, edges, note };
    };

    const pushHeap = (val: number): number[] => {
      heap.push(val);
      let idx = heap.length - 1;
      const touched = [idx];
      while (idx > 0) {
        const p = Math.floor((idx - 1) / 2);
        if (heap[p] <= heap[idx]) break;
        [heap[p], heap[idx]] = [heap[idx], heap[p]];
        touched.push(p);
        idx = p;
      }
      return touched;
    };

    const popHeap = (): number => {
      const minVal = heap[0];
      const last = heap.pop()!;
      if (heap.length > 0) {
        heap[0] = last;
        let idx = 0;
        while (true) {
          const left = 2 * idx + 1;
          const right = 2 * idx + 2;
          let smallest = idx;
          if (left < heap.length && heap[left] < heap[smallest]) smallest = left;
          if (right < heap.length && heap[right] < heap[smallest]) smallest = right;
          if (smallest === idx) break;
          [heap[idx], heap[smallest]] = [heap[smallest], heap[idx]];
          idx = smallest;
        }
      }
      return minVal;
    };

    if (mode === 'top-k') {
      const k = Math.min(nums.length, Math.max(1, input?.k ?? 2));
      recorder.push({
        title: `Initialize size-${k} Min-Heap for Top-${k}`,
        explanation: `Keep only the ${k} largest elements in a min-heap so the root is the smallest of the top ${k}.`,
        array: nums,
        highlights: {},
        metrics: [
          { label: 'k', value: k },
          { label: 'heapSize', value: 0 },
        ],
        auxStructures: [{ label: 'minHeap', kind: 'heap', items: [] }],
      });

      for (let i = 0; i < nums.length; i += 1) {
        const val = nums[i];
        pushHeap(val);
        let popped: number | null = null;
        if (heap.length > k) {
          popped = popHeap();
        }
        recorder.push({
          title:
            popped !== null
              ? `Push ${val}, evict min ${popped} (keep size ${k})`
              : `Push ${val} into heap`,
          explanation: `Heap contains [${heap.join(', ')}] with top threshold = ${heap[0]}.`,
          array: nums,
          highlights: makeRangeHighlights(0, i - 1, 'visited', { [i]: 'active' }),
          pointers: [{ index: i, label: 'i', color: 'accent' }],
          metrics: [
            { label: 'heapMin', value: heap[0] },
            { label: 'heapSize', value: heap.length },
          ],
          auxStructures: [{ label: 'minHeap', kind: 'heap', items: heap.map(String) }],
          graph: buildHeapGraph(new Set([0]), `Current top-${k} min-heap`),
        });
      }

      const topK = [...heap].sort((a, b) => a - b);
      return recorder.finish(`Top-${k} largest elements: [${topK.join(', ')}]`, {
        time: 'O(n log k)',
        space: 'O(k)',
      });
    }

    recorder.push({
      title: 'Initialize empty binary Min-Heap',
      explanation: `Push [${nums.join(', ')}] with siftUp, then extract minimums in ascending order.`,
      array: [],
      highlights: {},
      metrics: [{ label: 'heapSize', value: 0 }],
      auxStructures: [{ label: 'minHeap array', kind: 'heap', items: [] }],
    });

    for (const val of nums) {
      const touched = pushHeap(val);
      recorder.push({
        title: `Push ${val} (siftUp)`,
        explanation: `Inserted ${val} and restored parent <= child. Root min = ${heap[0]}.`,
        array: [...heap],
        highlights: { 0: 'best' },
        metrics: [
          { label: 'minRoot', value: heap[0] },
          { label: 'heapSize', value: heap.length },
        ],
        auxStructures: [{ label: 'minHeap array', kind: 'heap', items: heap.map(String) }],
        graph: buildHeapGraph(new Set(touched), `Heap after push(${val})`),
      });
    }

    const extracted: number[] = [];
    while (heap.length > 0) {
      const minVal = popHeap();
      extracted.push(minVal);
      recorder.push({
        title: `Extract min -> ${minVal}`,
        explanation: `Removed root ${minVal}, moved last element to root and sifted down. Extracted: [${extracted.join(', ')}].`,
        array: [...heap],
        highlights: heap.length > 0 ? { 0: 'active' } : {},
        metrics: [
          { label: 'extracted', value: minVal },
          { label: 'heapSize', value: heap.length },
        ],
        auxStructures: [
          { label: 'minHeap array', kind: 'heap', items: heap.map(String) },
          { label: 'extractedOrder', kind: 'list', items: extracted.map(String) },
        ],
        graph: buildHeapGraph(new Set(heap.length > 0 ? [0] : []), `Extracted [${extracted.join(', ')}]`),
      });
    }

    return recorder.finish(`Extracted sorted order: [${extracted.join(', ')}]`, complexity);
  },
};

// ==============================================================================
// 4. GRAPH TRAVERSAL (Ch 28): Kahn Topological Sort & Graph BFS
// ==============================================================================

export interface GraphTraversalInput {
  mode?: 'topo-kahn' | 'bfs';
}

export const graphTraversalLab: LabEngine<GraphTraversalInput> = {
  id: 'graph-traversal',
  title: 'Graphs I: Kahn Topological Sort & BFS',
  chapterNumber: 28,
  kind: 'graph',
  description:
    'Process zero-indegree vertices in FIFO order to produce a valid DAG topological ordering, or explore unweighted graphs layer by layer.',
  defaultInput: { mode: 'topo-kahn' },
  presets: [
    {
      id: 'kahn-dag',
      label: 'Kahn Topological Sort (5-node DAG)',
      input: { mode: 'topo-kahn' },
    },
    {
      id: 'graph-bfs',
      label: 'BFS Shortest Hops from Node 0',
      input: { mode: 'bfs' },
    },
  ],
  validateAndRun(input): LabTrace {
    const mode = input?.mode ?? 'topo-kahn';
    const complexity = { time: 'O(V + E)', space: 'O(V + E)' };
    const coords: Array<[number, number]> = [
      [14, 50],
      [42, 22],
      [42, 78],
      [70, 50],
      [90, 50],
    ];
    const recorder = new StepRecorder();

    if (mode === 'bfs') {
      const adj: number[][] = [
        [1, 2],
        [0, 3],
        [0, 3],
        [1, 2, 4],
        [3],
      ];
      const edgesList: Array<[number, number]> = [
        [0, 1],
        [0, 2],
        [1, 3],
        [2, 3],
        [3, 4],
      ];
      const dist = new Array(5).fill(-1);
      dist[0] = 0;
      const queue = [0];
      const visited = new Set([0]);
      const order: number[] = [];

      const makeGraph = (active: number | null, activeNeighbors: Set<number>, note: string) => ({
        nodes: coords.map(([x, y], id) => ({
          id: String(id),
          label: `${id} (d=${dist[id] === -1 ? '∞' : dist[id]})`,
          x,
          y,
          state: (
            id === active
              ? 'active'
              : order.includes(id)
                ? 'done'
                : queue.includes(id)
                  ? 'queued'
                  : 'default'
          ) as LabGraphNode['state'],
        })),
        edges: edgesList.map(([u, v]) => ({
          from: String(u),
          to: String(v),
          directed: false,
          state: (
            (u === active && activeNeighbors.has(v)) || (v === active && activeNeighbors.has(u))
              ? 'active'
              : 'default'
          ) as LabGraphEdge['state'],
        })),
        note,
      });

      recorder.push({
        title: 'Seed BFS from source node 0',
        explanation: 'Set dist[0] = 0 and enqueue 0.',
        array: [...dist],
        highlights: { 0: 'active' },
        metrics: [{ label: 'queueSize', value: 1 }],
        auxStructures: [{ label: 'queue', kind: 'queue', items: ['0'] }],
        graph: makeGraph(null, new Set(), 'Source = 0'),
      });

      while (queue.length > 0) {
        const u = queue.shift()!;
        order.push(u);
        const newlyQueued = new Set<number>();
        for (const v of adj[u]) {
          if (!visited.has(v)) {
            visited.add(v);
            dist[v] = dist[u] + 1;
            queue.push(v);
            newlyQueued.add(v);
          }
        }
        recorder.push({
          title: `Pop node ${u} (dist = ${dist[u]})`,
          explanation: newlyQueued.size
            ? `Discovered neighbors [${Array.from(newlyQueued).join(', ')}] at distance ${dist[u] + 1}.`
            : `All neighbors of ${u} were already visited.`,
          array: [...dist],
          highlights: { [u]: 'found' },
          metrics: [
            { label: 'current', value: u },
            { label: 'dist[u]', value: dist[u] },
          ],
          auxStructures: [{ label: 'queue', kind: 'queue', items: queue.map(String) }],
          graph: makeGraph(u, newlyQueued, `Order: [${order.join(', ')}]`),
        });
      }

      return recorder.finish(`BFS hop distances from 0: [${dist.join(', ')}]`, complexity);
    }

    // Kahn's Topological Sort on 5-node DAG: 0->1, 0->2, 1->3, 2->3, 3->4
    const adj: number[][] = [[1, 2], [3], [3], [4], []];
    const edgesList: Array<[number, number]> = [
      [0, 1],
      [0, 2],
      [1, 3],
      [2, 3],
      [3, 4],
    ];
    const indegree = [0, 0, 0, 0, 0];
    for (const [, v] of edgesList) indegree[v] += 1;

    const queue: number[] = [];
    for (let i = 0; i < 5; i += 1) {
      if (indegree[i] === 0) queue.push(i);
    }
    const topoOrder: number[] = [];

    const makeDagGraph = (active: number | null, relaxed: Set<number>, note: string) => ({
      nodes: coords.map(([x, y], id) => ({
        id: String(id),
        label: `${id} (in=${indegree[id]})`,
        x,
        y,
        state: (
          id === active
            ? 'active'
            : topoOrder.includes(id)
              ? 'done'
              : queue.includes(id)
                ? 'queued'
                : 'default'
        ) as LabGraphNode['state'],
      })),
      edges: edgesList.map(([u, v]) => ({
        from: String(u),
        to: String(v),
        directed: true,
        state: (u === active && relaxed.has(v) ? 'active' : topoOrder.includes(u) ? 'tree' : 'default') as LabGraphEdge['state'],
      })),
      note,
    });

    const indegreeItems = () => indegree.map((d, node) => `node ${node}: ${d}`);

    recorder.push({
      title: 'Compute initial indegrees & seed 0-indegree queue',
      explanation: `Indegrees = [${indegree.join(', ')}]. Only node 0 has indegree 0, so enqueue [0].`,
      array: [],
      highlights: {},
      metrics: [
        { label: 'orderedCount', value: 0 },
        { label: 'queueSize', value: queue.length },
      ],
      auxStructures: [
        { label: 'zeroIndegreeQueue', kind: 'queue', items: queue.map(String) },
        { label: 'indegrees', kind: 'map', items: indegreeItems() },
      ],
      graph: makeDagGraph(null, new Set(), 'Initial DAG indegrees'),
    });

    while (queue.length > 0) {
      const u = queue.shift()!;
      topoOrder.push(u);
      const relaxed = new Set<number>();
      for (const v of adj[u]) {
        indegree[v] -= 1;
        relaxed.add(v);
        if (indegree[v] === 0) {
          queue.push(v);
        }
      }

      recorder.push({
        title: `Emit ${u} -> decrement neighbors [${adj[u].join(', ') || 'none'}]`,
        explanation: `Added ${u} to topological order. Queue is now [${queue.join(', ')}].`,
        array: [...topoOrder],
        highlights: makeRangeHighlights(0, topoOrder.length - 2, 'sorted', { [topoOrder.length - 1]: 'active' }),
        metrics: [
          { label: 'orderedCount', value: topoOrder.length },
          { label: 'queueSize', value: queue.length },
        ],
        auxStructures: [
          { label: 'zeroIndegreeQueue', kind: 'queue', items: queue.map(String) },
          { label: 'indegrees', kind: 'map', items: indegreeItems() },
        ],
        graph: makeDagGraph(u, relaxed, `Topological order: [${topoOrder.join(', ')}]`),
      });
    }

    recorder.push({
      title: `Valid topological order: [${topoOrder.join(', ')}]`,
      explanation: 'All 5 vertices emitted -> DAG confirmed acyclic.',
      array: [...topoOrder],
      highlights: makeRangeHighlights(0, topoOrder.length - 1, 'sorted'),
      metrics: [{ label: 'orderedCount', value: topoOrder.length }],
      auxStructures: [
        { label: 'zeroIndegreeQueue', kind: 'queue', items: [] },
        { label: 'indegrees', kind: 'map', items: indegreeItems() },
      ],
      graph: makeDagGraph(null, new Set(), 'Topological sort complete'),
    });

    return recorder.finish(`Topological order: [${topoOrder.join(', ')}]`, complexity);
  },
};

// ==============================================================================
// 5. UNION-FIND (Ch 29): Disjoint Set Union (Path Compression + Union by Rank)
// ==============================================================================

export interface UnionFindInput {
  n: number;
  pairs: Array<[number, number]>;
}

export const unionFindLab: LabEngine<UnionFindInput> = {
  id: 'union-find',
  title: 'Union-Find (DSU): Parent, Rank & Components',
  chapterNumber: 29,
  kind: 'graph',
  description:
    'Track dynamic connected components in nearly O(1) amortized time per operation using Union by Rank and Path Compression.',
  defaultInput: {
    n: 5,
    pairs: [
      [0, 1],
      [1, 2],
      [3, 4],
      [2, 4],
    ],
  },
  presets: [
    {
      id: 'dsu-merge-4',
      label: 'Union (0,1), (1,2), (3,4), (2,4)',
      input: {
        n: 5,
        pairs: [
          [0, 1],
          [1, 2],
          [3, 4],
          [2, 4],
        ],
      },
    },
    {
      id: 'dsu-cycle-check',
      label: 'Redundant Cycle Edge (1,4) at end',
      input: {
        n: 5,
        pairs: [
          [0, 1],
          [1, 2],
          [3, 4],
          [2, 4],
          [1, 4],
        ],
      },
    },
  ],
  validateAndRun(input): LabTrace {
    const complexity = { time: 'O(alpha(n)) amortized', space: 'O(n)' };
    const n = input?.n;
    const pairs = input?.pairs;
    if (typeof n !== 'number' || !Number.isInteger(n) || n < 2 || n > 10) {
      return errorTrace('Number of nodes n must be an integer between 2 and 10.', complexity);
    }
    if (!Array.isArray(pairs) || pairs.length === 0 || pairs.length > 20) {
      return errorTrace('Provide between 1 and 20 union pairs.', complexity);
    }
    for (const pair of pairs) {
      if (
        !Array.isArray(pair) ||
        pair.length !== 2 ||
        !Number.isInteger(pair[0]) ||
        !Number.isInteger(pair[1]) ||
        pair[0] < 0 ||
        pair[0] >= n ||
        pair[1] < 0 ||
        pair[1] >= n
      ) {
        return errorTrace(`Every union pair must contain integers in [0..${n - 1}].`, complexity);
      }
    }

    const parent = Array.from({ length: n }, (_, i) => i);
    const rank = new Array<number>(n).fill(0);
    let components = n;
    const recorder = new StepRecorder();

    const find = (x: number): number => {
      if (parent[x] !== x) {
        parent[x] = find(parent[x]);
      }
      return parent[x];
    };

    const layoutCoords = (count: number): Array<[number, number]> =>
      Array.from({ length: count }, (_, i) => {
        const angle = (Math.PI * 2 * i) / count - Math.PI / 2;
        return [50 + 34 * Math.cos(angle), 50 + 34 * Math.sin(angle)];
      });

    const coords = layoutCoords(n);
    const acceptedEdges: Array<[number, number]> = [];

    const makeDsuGraph = (activePair: [number, number] | null, redundant: boolean, note: string) => ({
      nodes: coords.map(([x, y], id) => ({
        id: String(id),
        label: `${id} (p=${parent[id]})`,
        x,
        y,
        state: (
          activePair && (id === activePair[0] || id === activePair[1])
            ? 'active'
            : parent[id] === id
              ? 'done'
              : 'visited'
        ) as LabGraphNode['state'],
      })),
      edges: [
        ...acceptedEdges.map(([u, v]) => ({
          from: String(u),
          to: String(v),
          directed: false,
          state: (
            activePair && ((u === activePair[0] && v === activePair[1]) || (v === activePair[0] && u === activePair[1]))
              ? 'active'
              : 'tree'
          ) as LabGraphEdge['state'],
        })),
        ...(redundant && activePair
          ? [{ from: String(activePair[0]), to: String(activePair[1]), directed: false, state: 'active' as const }]
          : []),
      ],
      note,
    });

    const formatAux = () => [
      { label: 'parent[]', kind: 'list' as const, items: parent.map((p, i) => `${i}->${p}`) },
      { label: 'rank[]', kind: 'list' as const, items: rank.map((r, i) => `${i}:${r}`) },
    ];

    recorder.push({
      title: `Initialize ${n} singleton sets`,
      explanation: `Each node starts as its own parent: parent = [${parent.join(', ')}], rank = [${rank.join(', ')}].`,
      array: [...parent],
      highlights: makeRangeHighlights(0, n - 1, 'sorted'),
      metrics: [
        { label: 'components', value: components },
        { label: 'unions', value: 0 },
      ],
      auxStructures: formatAux(),
      graph: makeDsuGraph(null, false, `${components} isolated components`),
    });

    let unionCount = 0;
    for (const [u, v] of pairs) {
      const ru = find(u);
      const rv = find(v);
      if (ru === rv) {
        recorder.push({
          title: `union(${u}, ${v}) -> already connected (root ${ru})`,
          explanation: `find(${u}) == find(${v}) == ${ru}, so adding (${u}, ${v}) creates a cycle!`,
          array: [...parent],
          highlights: { [u]: 'compare', [v]: 'compare' },
          metrics: [
            { label: 'components', value: components },
            { label: 'redundantEdge', value: `(${u}, ${v})` },
          ],
          auxStructures: formatAux(),
          graph: makeDsuGraph([u, v], true, `Cycle detected on (${u}, ${v})`),
        });
        continue;
      }

      if (rank[ru] < rank[rv]) {
        parent[ru] = rv;
      } else if (rank[ru] > rank[rv]) {
        parent[rv] = ru;
      } else {
        parent[rv] = ru;
        rank[ru] += 1;
      }
      components -= 1;
      unionCount += 1;
      acceptedEdges.push([u, v]);

      recorder.push({
        title: `union(${u}, ${v}): merge roots ${ru} & ${rv}`,
        explanation: `Merged into root ${find(u)}. Components reduced to ${components}.`,
        array: [...parent],
        highlights: { [u]: 'active', [v]: 'active', [find(u)]: 'best' },
        metrics: [
          { label: 'components', value: components },
          { label: 'unions', value: unionCount },
          { label: 'parent', value: `[${parent.join(', ')}]` },
        ],
        auxStructures: formatAux(),
        graph: makeDsuGraph([u, v], false, `Merged (${u}, ${v}); ${components} component(s) left`),
      });
    }

    return recorder.finish(
      `Components = ${components}; parent = [${parent.join(', ')}]`,
      complexity
    );
  },
};

// ==============================================================================
// 6. SHORTEST PATH (Ch 29): Dijkstra's Algorithm
// ==============================================================================

export interface ShortestPathInput {
  source?: number;
}

export const shortestPathLab: LabEngine<ShortestPathInput> = {
  id: 'shortest-path',
  title: "Shortest Path: Dijkstra's Priority Queue Relaxation",
  chapterNumber: 29,
  kind: 'graph',
  description:
    'Always pop the unvisited node with smallest tentative distance from a min-priority queue and relax outgoing weighted edges.',
  defaultInput: { source: 0 },
  presets: [
    {
      id: 'dijkstra-5-node',
      label: '5-Node Weighted Graph from Node 0',
      input: { source: 0 },
    },
  ],
  validateAndRun(input): LabTrace {
    const complexity = { time: 'O((V + E) log V)', space: 'O(V + E)' };
    const source = input?.source ?? 0;
    if (typeof source !== 'number' || !Number.isInteger(source) || source < 0 || source > 4) {
      return errorTrace('Source vertex must be between 0 and 4.', complexity);
    }

    const coords: Array<[number, number]> = [
      [12, 50],
      [42, 20],
      [42, 80],
      [70, 50],
      [90, 50],
    ];
    const weightedEdges: Array<[number, number, number]> = [
      [0, 1, 4],
      [0, 2, 1],
      [2, 1, 2],
      [1, 3, 1],
      [2, 3, 5],
      [3, 4, 3],
      [1, 4, 7],
    ];
    const adj: Array<Array<[number, number]>> = Array.from({ length: 5 }, () => []);
    for (const [u, v, w] of weightedEdges) adj[u].push([v, w]);

    const dist = new Array<number>(5).fill(Infinity);
    const parentEdge = new Array<number>(5).fill(-1);
    const finalized = new Set<number>();
    dist[source] = 0;

    const pq: Array<{ d: number; u: number }> = [{ d: 0, u: source }];
    const recorder = new StepRecorder();

    const pqItems = () =>
      [...pq]
        .sort((a, b) => a.d - b.d)
        .map((item) => `(${item.u}, d=${item.d})`);

    const distDisplay = () => dist.map((d) => (d === Infinity ? '∞' : d));

    const makeGraph = (activeNode: number | null, relaxedEdge: [number, number] | null, note: string) => ({
      nodes: coords.map(([x, y], id) => ({
        id: String(id),
        label: `${id} (${dist[id] === Infinity ? '∞' : dist[id]})`,
        x,
        y,
        state: (
          id === activeNode
            ? 'active'
            : finalized.has(id)
              ? 'done'
              : dist[id] < Infinity
                ? 'queued'
                : 'default'
        ) as LabGraphNode['state'],
      })),
      edges: weightedEdges.map(([u, v, w]) => ({
        from: String(u),
        to: String(v),
        weight: w,
        directed: true,
        state: (
          relaxedEdge && relaxedEdge[0] === u && relaxedEdge[1] === v
            ? 'active'
            : parentEdge[v] === u && finalized.has(v)
              ? 'tree'
              : 'default'
        ) as LabGraphEdge['state'],
      })),
      note,
    });

    recorder.push({
      title: `Seed Dijkstra at source ${source}`,
      explanation: `Set dist[${source}] = 0 and all other distances to ∞. Push (${source}, 0) to min-PQ.`,
      array: distDisplay(),
      highlights: { [source]: 'active' },
      metrics: [{ label: 'finalized', value: 0 }],
      auxStructures: [{ label: 'minPQ (node, dist)', kind: 'heap', items: pqItems() }],
      graph: makeGraph(null, null, `dist = [${distDisplay().join(', ')}]`),
    });

    while (pq.length > 0) {
      pq.sort((a, b) => a.d - b.d);
      const { d, u } = pq.shift()!;
      if (d > dist[u] || finalized.has(u)) continue;
      finalized.add(u);

      recorder.push({
        title: `Settle node ${u} with shortest dist = ${d}`,
        explanation: `Pop (${u}, ${d}) from PQ. Check all outgoing edges from ${u}.`,
        array: distDisplay(),
        highlights: { [u]: 'best' },
        metrics: [
          { label: 'settled', value: u },
          { label: 'dist[u]', value: d },
        ],
        auxStructures: [{ label: 'minPQ (node, dist)', kind: 'heap', items: pqItems() }],
        graph: makeGraph(u, null, `Settled node ${u} at d = ${d}`),
      });

      for (const [v, w] of adj[u]) {
        const cand = dist[u] + w;
        if (cand < dist[v]) {
          const old = dist[v] === Infinity ? '∞' : dist[v];
          dist[v] = cand;
          parentEdge[v] = u;
          pq.push({ d: cand, u: v });
          recorder.push({
            title: `Relax ${u} -> ${v} (w=${w}): ${old} -> ${cand}`,
            explanation: `Shorter path found: ${dist[u]} + ${w} = ${cand} < ${old}. Push (${v}, ${cand}) to PQ.`,
            array: distDisplay(),
            highlights: { [u]: 'best', [v]: 'active' },
            metrics: [
              { label: 'relaxedEdge', value: `${u}->${v}` },
              { label: 'newDist', value: cand },
            ],
            auxStructures: [{ label: 'minPQ (node, dist)', kind: 'heap', items: pqItems() }],
            graph: makeGraph(u, [u, v], `Updated dist[${v}] = ${cand}`),
          });
        }
      }
    }

    recorder.push({
      title: `Final shortest distances: [${distDisplay().join(', ')}]`,
      explanation: `Every reachable node settled with minimum distance from node ${source}.`,
      array: distDisplay(),
      highlights: makeRangeHighlights(0, 4, 'sorted'),
      metrics: [{ label: 'distances', value: `[${distDisplay().join(', ')}]` }],
      auxStructures: [{ label: 'minPQ', kind: 'heap', items: [] }],
      graph: makeGraph(null, null, 'Shortest-path tree complete'),
    });

    return recorder.finish(`Shortest distances from ${source}: [${distDisplay().join(', ')}]`, complexity);
  },
};

// ==============================================================================
// 7. SEGMENT TREE (Ch 41): Build & Range Sum Query [l..r]
// ==============================================================================

export interface SegmentTreeInput {
  nums: number[];
  queryL: number;
  queryR: number;
  update?: { index: number; value: number };
}

export const segmentTreeLab: LabEngine<SegmentTreeInput> = {
  id: 'segment-tree',
  title: 'Segment Tree: Build & Range Sum Query',
  chapterNumber: 41,
  kind: 'tree',
  description:
    'Store associative range aggregates in a binary tree over array intervals so range queries and point updates both run in O(log n).',
  defaultInput: { nums: [2, 5, 1, 4, 9, 3], queryL: 1, queryR: 4 },
  presets: [
    {
      id: 'segtree-query-1-4',
      label: 'Build & Query sum[1..4] on [2, 5, 1, 4, 9, 3]',
      input: { nums: [2, 5, 1, 4, 9, 3], queryL: 1, queryR: 4 },
    },
    {
      id: 'segtree-update',
      label: 'Point Update nums[2] = 10 & Query sum[1..4]',
      input: { nums: [2, 5, 1, 4, 9, 3], queryL: 1, queryR: 4, update: { index: 2, value: 10 } },
    },
  ],
  customFields: [
    { key: 'nums', label: 'Array (comma-separated)', kind: 'number-array', placeholder: '2, 5, 1, 4, 9, 3' },
    { key: 'queryL', label: 'Query L', kind: 'number', placeholder: '1', min: 0 },
    { key: 'queryR', label: 'Query R', kind: 'number', placeholder: '4', min: 0 },
  ],
  validateAndRun(input): LabTrace {
    const complexity = { time: 'O(n) build, O(log n) query', space: 'O(n)' };
    const check = validateNumberArray(input?.nums, { minLength: 1, maxLength: 8 });
    if (!check.ok) return errorTrace(check.error, complexity);
    const nums = [...check.nums];
    const qL = input?.queryL ?? 0;
    const qR = input?.queryR ?? nums.length - 1;
    if (
      typeof qL !== 'number' ||
      typeof qR !== 'number' ||
      !Number.isInteger(qL) ||
      !Number.isInteger(qR) ||
      qL < 0 ||
      qR >= nums.length ||
      qL > qR
    ) {
      return errorTrace(`Query range [L, R] must satisfy 0 <= L <= R <= ${nums.length - 1}.`, complexity);
    }

    const n = nums.length;
    const tree = new Array<number>(4 * n).fill(0);
    const ranges = new Map<number, [number, number]>();
    const coords = new Map<number, [number, number]>();

    function build(node: number, l: number, r: number, depth: number, xMin: number, xMax: number): void {
      ranges.set(node, [l, r]);
      coords.set(node, [(xMin + xMax) / 2, 12 + depth * 24]);
      if (l === r) {
        tree[node] = nums[l];
        return;
      }
      const mid = Math.floor((l + r) / 2);
      build(2 * node, l, mid, depth + 1, xMin, (xMin + xMax) / 2);
      build(2 * node + 1, mid + 1, r, depth + 1, (xMin + xMax) / 2, xMax);
      tree[node] = tree[2 * node] + tree[2 * node + 1];
    }

    build(1, 0, n - 1, 0, 4, 96);

    const makeTreeGraph = (
      activeNodes: Set<number>,
      doneNodes: Set<number>,
      note: string
    ) => {
      const nodes: LabGraphNode[] = [];
      const edges: LabGraphEdge[] = [];
      for (const [nodeId, [l, r]] of ranges.entries()) {
        const [x, y] = coords.get(nodeId)!;
        nodes.push({
          id: String(nodeId),
          label: `[${l}..${r}]=${tree[nodeId]}`,
          x,
          y,
          state: activeNodes.has(nodeId) ? 'active' : doneNodes.has(nodeId) ? 'done' : 'default',
        });
        if (l < r) {
          edges.push({
            from: String(nodeId),
            to: String(2 * nodeId),
            directed: false,
            state: activeNodes.has(2 * nodeId) || doneNodes.has(2 * nodeId) ? 'tree' : 'default',
          });
          edges.push({
            from: String(nodeId),
            to: String(2 * nodeId + 1),
            directed: false,
            state: activeNodes.has(2 * nodeId + 1) || doneNodes.has(2 * nodeId + 1) ? 'tree' : 'default',
          });
        }
      }
      return { nodes, edges, note };
    };

    const recorder = new StepRecorder();
    recorder.push({
      title: `Built Segment Tree over [0..${n - 1}]`,
      explanation: `Root [0..${n - 1}] holds total sum = ${tree[1]}. Each internal node caches left + right.`,
      array: [...nums],
      highlights: {},
      metrics: [
        { label: 'rootSum', value: tree[1] },
        { label: 'query', value: `[${qL}, ${qR}]` },
      ],
      graph: makeTreeGraph(new Set([1]), new Set(), `Tree built (total = ${tree[1]})`),
    });

    if (input?.update) {
      const { index, value } = input.update;
      if (Number.isInteger(index) && index >= 0 && index < n && Number.isFinite(value)) {
        nums[index] = value;
        const touched = new Set<number>();
        function pointUpdate(node: number, l: number, r: number): void {
          touched.add(node);
          if (l === r) {
            tree[node] = value;
            return;
          }
          const mid = Math.floor((l + r) / 2);
          if (index <= mid) pointUpdate(2 * node, l, mid);
          else pointUpdate(2 * node + 1, mid + 1, r);
          tree[node] = tree[2 * node] + tree[2 * node + 1];
        }
        pointUpdate(1, 0, n - 1);
        recorder.push({
          title: `Point update nums[${index}] = ${value}`,
          explanation: `Updated leaf [${index}..${index}] and recomputed ancestor sums up to root = ${tree[1]}.`,
          array: [...nums],
          highlights: { [index]: 'active' },
          pointers: [{ index, label: 'updated', color: 'accent' }],
          metrics: [{ label: 'rootSum', value: tree[1] }],
          graph: makeTreeGraph(touched, new Set(), `Updated path to index ${index}`),
        });
      }
    }

    const totalCovered = new Set<number>();
    const partialVisited = new Set<number>();
    const contributions: string[] = [];

    function query(node: number, l: number, r: number): number {
      if (qR < l || r < qL) {
        return 0;
      }
      if (qL <= l && r <= qR) {
        totalCovered.add(node);
        contributions.push(`[${l}..${r}]=${tree[node]}`);
        recorder.push({
          title: `Total overlap at [${l}..${r}] -> take ${tree[node]}`,
          explanation: `Node [${l}..${r}] lies completely inside query [${qL}..${qR}]; return ${tree[node]} without descending further.`,
          array: [...nums],
          highlights: makeRangeHighlights(l, r, 'best'),
          metrics: [
            { label: 'query', value: `[${qL}, ${qR}]` },
            { label: 'takenNode', value: `[${l}..${r}] = ${tree[node]}` },
          ],
          auxStructures: [{ label: 'coveredSegments', kind: 'list', items: [...contributions] }],
          graph: makeTreeGraph(new Set([node]), totalCovered, `Added [${l}..${r}]=${tree[node]}`),
        });
        return tree[node];
      }

      partialVisited.add(node);
      recorder.push({
        title: `Partial overlap at [${l}..${r}] -> split`,
        explanation: `Node [${l}..${r}] partially overlaps [${qL}..${qR}]; recurse into left and right children.`,
        array: [...nums],
        highlights: makeRangeHighlights(qL, qR, 'window'),
        metrics: [{ label: 'query', value: `[${qL}, ${qR}]` }],
        auxStructures: [{ label: 'coveredSegments', kind: 'list', items: [...contributions] }],
        graph: makeTreeGraph(new Set([node]), totalCovered, `Splitting [${l}..${r}]`),
      });

      const mid = Math.floor((l + r) / 2);
      return query(2 * node, l, mid) + query(2 * node + 1, mid + 1, r);
    }

    const totalSum = query(1, 0, n - 1);

    recorder.push({
      title: `Query sum[${qL}..${qR}] = ${totalSum}`,
      explanation: `Combined ${contributions.join(' + ')} = ${totalSum} in O(log n) node visits.`,
      array: [...nums],
      highlights: makeRangeHighlights(qL, qR, 'found'),
      pointers: [
        { index: qL, label: 'L', color: 'sage' },
        { index: qR, label: 'R', color: 'sage' },
      ],
      metrics: [
        { label: 'query', value: `[${qL}, ${qR}]` },
        { label: 'querySum', value: totalSum },
      ],
      auxStructures: [{ label: 'coveredSegments', kind: 'list', items: [...contributions] }],
      graph: makeTreeGraph(new Set(), totalCovered, `Final sum[${qL}..${qR}] = ${totalSum}`),
    });

    return recorder.finish(`Segment tree sum[${qL}..${qR}] = ${totalSum}`, complexity);
  },
};

export const TREE_GRAPH_LABS: LabEngine<any>[] = [
  binaryTreeLab,
  trieLab,
  heapLab,
  graphTraversalLab,
  unionFindLab,
  shortestPathLab,
  segmentTreeLab,
];

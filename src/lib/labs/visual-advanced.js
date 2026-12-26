/* Original CourseCairn algorithms; bounded teaching inputs, deterministic snapshots. */

const specs = [
  [
    'bubble',
    'Bubble sort',
    'Sorting',
    9,
    '5 1 4 2 8',
    'integers',
    'Any integer array.',
    'The largest remaining value reaches the right boundary on each pass.',
    'O(n²) time; O(1) auxiliary space.',
  ],
  [
    'selection',
    'Selection sort',
    'Sorting',
    9,
    '5 1 4 2 8',
    'integers',
    'Any integer array; swaps are not stable.',
    'The completed prefix contains the smallest keys.',
    'O(n²) time; O(1) auxiliary space.',
  ],
  [
    'merge',
    'Merge sort',
    'Sorting',
    9,
    '5 1 4 2 8',
    'integers',
    'Any integer array; prefer the left key on ties.',
    'Each merged interval is sorted and preserves equal-key order.',
    'O(n log n) time; O(n) auxiliary space.',
  ],
  [
    'quick',
    'Quicksort · Lomuto partition',
    'Sorting',
    9,
    '5 1 4 2 8',
    'integers',
    'Any integer array; last-key pivots can cause quadratic behavior.',
    'During partition, keys at or below the pivot precede the scan boundary.',
    'O(n log n) average, O(n²) worst; O(n) worst recursion space.',
  ],
  [
    'counting',
    'Counting sort',
    'Sorting',
    9,
    '4 2 2 8 3 3 1',
    'integers',
    'Keys between −100 and 100; stable counting sort.',
    'Cumulative counts give exclusive output boundaries.',
    'O(n + range) time and auxiliary space.',
  ],
  [
    'radix',
    'Radix sort · base 10',
    'Sorting',
    9,
    '170 45 75 90 802 24 2 66',
    'integers',
    'Nonnegative integers; stable least-significant-digit passes.',
    'After a pass, keys are sorted by all processed digits.',
    'O(d(n + 10)) time; O(n + 10) auxiliary space.',
  ],
  [
    'bitmask',
    'Bitmask · set, test, clear',
    'Bitmask',
    12,
    '10',
    'integers',
    'One nonnegative 16-bit integer. Choose bit 0–15.',
    'Bitwise operations change only the selected bit.',
    'O(1) time and space for fixed-width integers.',
    ['Bit index'],
    1,
  ],
  [
    'linked',
    'Linked list · reverse',
    'Linked List',
    17,
    '3 7 2 9',
    'integers',
    'Values create a singly linked list; reversal relinks original node IDs.',
    'prev owns the reversed prefix; current owns the untouched suffix.',
    'O(n) time; O(1) algorithm auxiliary space.',
  ],
  [
    'heap',
    'Binary min heap · build & extract',
    'Binary Heap',
    22,
    '7 3 9 1 5',
    'integers',
    'Any integer array. Bottom-up heap construction then repeated extract-min.',
    'Every parent is at most its children after sift-down.',
    'O(n) build; O(n log n) all extractions; O(1) in-place auxiliary space.',
  ],
  [
    'hash',
    'Hash table · linear probing',
    'Hash Table',
    23,
    '12 23 34 7 18',
    'integers',
    'Distinct keys occupy slots; repeated keys reuse a slot. Capacity 1–32; unique keys must fit.',
    'A key is searched from its hash until found or an empty slot.',
    'Expected O(1), worst O(capacity) per insertion; O(capacity) space.',
    ['Capacity'],
    11,
  ],
  [
    'bst',
    'Binary search tree · insert & inorder',
    'Binary Search Tree',
    21,
    '7 3 9 1 5 8',
    'integers',
    'Duplicates are ignored. Unbalanced BST insertion with inorder traversal.',
    'Every left subtree key is smaller; every right subtree key is greater.',
    'O(n²) worst total insertion; O(h) traversal stack.',
  ],
  [
    'avl',
    'AVL tree · insertion rotations',
    'Binary Search Tree',
    21,
    '30 20 10 25 28 40 50',
    'integers',
    'Distinct keys; balance factors are repaired after each insertion.',
    'Each subtree has height difference at most one after rebalancing.',
    'O(log n) per insertion; O(n) storage.',
  ],
  [
    'graph',
    'Graph structures · adjacency matrix',
    'Graph Structures',
    25,
    '{"n":5,"edges":[[0,1],[0,2],[1,3],[3,4]]}',
    'graph',
    'JSON n (1–10), edges [u,v,weight?], directed optional. Repeated edges are rejected.',
    'Matrix entries represent exactly the declared weighted edges; dot means absent.',
    'O(V² + E) construction; O(V²) space.',
  ],
  [
    'dsu',
    'Union-find · rank & compression',
    'Union-Find DS',
    28,
    '{"n":6,"edges":[[0,1],[2,3],[1,3],[4,5]]}',
    'graph',
    'Undirected edges define union requests.',
    'Each component has one root; unions join roots and preserve partition membership.',
    'O((V+E) α(V)) amortized; O(V) space.',
  ],
  [
    'fenwick',
    'Fenwick tree · build & prefix query',
    'Fenwick Tree',
    37,
    '2 1 3 4 5',
    'integers',
    'At most 32 values; query endpoint is inclusive and must be in range.',
    'tree[i] stores the sum over the interval ending at i of length lowbit(i).',
    'O(n log n) construction; O(log n) query; O(n) space.',
    ['Query endpoint'],
    3,
  ],
  [
    'segment',
    'Segment tree · inclusive range sum',
    'Segment Tree',
    37,
    '2 1 3 4 5',
    'integers',
    'Nonempty array. Choose an inclusive range within input.',
    'Each internal node equals the sum of its two child intervals.',
    'O(n) build; O(log n) range query; O(n) space.',
    ['Left index', 'Right index'],
    1,
    3,
  ],
  [
    'recursion',
    'Recursion tree · Fibonacci',
    'Recursion Tree/DAG',
    16,
    '6',
    'integers',
    'One integer n from 0 to 10. Naive recursion exposes repeated subproblems.',
    'Every returned value satisfies F(n)=F(n−1)+F(n−2), with F(0)=0 and F(1)=1.',
    'O(φⁿ) calls; O(n) call-stack space.',
  ],
  [
    'bfs',
    'Breadth-first search',
    'Graph Traversal',
    25,
    '{"n":5,"edges":[[0,1],[0,2],[1,3],[2,4]]}',
    'graph',
    'Unweighted graph; source must be a valid vertex. Only its reachable component is visited.',
    'FIFO processes vertices in nondecreasing distance from the source.',
    'O(V+E) algorithm time; O(V) auxiliary space.',
    ['Source'],
    0,
  ],
  [
    'dfs',
    'Depth-first search',
    'Graph Traversal',
    25,
    '{"n":5,"edges":[[0,1],[0,2],[1,3],[2,4]]}',
    'graph',
    'Directed or undirected graph; source must exist.',
    'A vertex is discovered once; recursion explores all its outgoing neighbors.',
    'O(V+E) algorithm time; O(V) auxiliary space.',
    ['Source'],
    0,
  ],
  [
    'topological',
    'Topological sort · Kahn',
    'Graph Traversal',
    26,
    '{"n":5,"directed":true,"edges":[[0,1],[0,2],[1,3],[2,3],[3,4]]}',
    'graph',
    'Directed graph; cycles produce an explicit failure rather than a valid ordering.',
    'The queue contains remaining vertices with indegree zero.',
    'O(V+E) time; O(V) auxiliary space.',
  ],
  [
    'scc',
    'Strongly connected components · Kosaraju',
    'Graph Traversal',
    29,
    '{"n":5,"directed":true,"edges":[[0,1],[1,2],[2,0],[2,3],[3,4],[4,3]]}',
    'graph',
    'Directed graph. Two DFS passes: finish order, then transpose.',
    'Each transpose traversal in reverse finishing order finds exactly one SCC.',
    'O(V+E) time and auxiliary space.',
  ],
  [
    'kruskal',
    'Minimum spanning forest · Kruskal',
    'Min Spanning Tree',
    28,
    '{"n":5,"edges":[[0,1,2],[0,2,4],[1,2,1],[1,3,5],[2,3,3],[3,4,2]]}',
    'graph',
    'Undirected weighted graph. Disconnected inputs yield a minimum spanning forest.',
    'Chosen edges never form a cycle and can extend to a minimum spanning forest.',
    'O(E log E) time; O(V+E) auxiliary space.',
  ],
  [
    'prim',
    'Minimum spanning forest · Prim',
    'Min Spanning Tree',
    28,
    '{"n":5,"edges":[[0,1,2],[0,2,4],[1,2,1],[1,3,5],[2,3,3],[3,4,2]]}',
    'graph',
    'Undirected weighted graph. Starts another tree when a component is exhausted.',
    'The cheapest crossing edge extends the current minimum spanning tree.',
    'O(VE) with the teaching scan; O(V+E) storage.',
  ],
  [
    'dijkstra',
    'Shortest paths · Dijkstra',
    'SS Shortest Paths',
    27,
    '{"n":5,"directed":true,"edges":[[0,1,4],[0,2,1],[2,1,2],[1,3,1],[2,3,5]]}',
    'graph',
    'Weights must be nonnegative; source must exist. Unreachable vertices stay ∞.',
    'A finalized vertex has its true minimum distance.',
    'O(V²+E) with array minimum selection; O(V) auxiliary space.',
    ['Source'],
    0,
  ],
  [
    'bellman',
    'Shortest paths · Bellman–Ford',
    'SS Shortest Paths',
    27,
    '{"n":4,"directed":true,"edges":[[0,1,4],[0,2,5],[1,2,-2],[2,3,3]]}',
    'graph',
    'Negative edges allowed; reports any negative cycle reachable from the source.',
    'After k passes, paths using at most k edges have been considered.',
    'O(VE) time; O(V) auxiliary space.',
    ['Source'],
    0,
  ],
  [
    'cycle',
    'Cycle finding · Floyd',
    'Cycle Finding',
    17,
    '1 2 3 4 2',
    'integers',
    'Each integer is a next-node index in the same array. Source must exist.',
    'At meeting, fast and slow are in the same cycle; equal-speed reset locates its entry.',
    'O(μ+λ) time; O(1) auxiliary space.',
    ['Start node'],
    0,
  ],
  [
    'suffix-tree',
    'Suffix tree · compressed suffix trie',
    'Suffix Tree',
    38,
    'banana',
    'text',
    'Lowercase letters, at most 16. A unique $ terminator is appended. Naive construction with path compression.',
    'Every suffix ends at its own terminal leaf; edge labels concatenate to a suffix.',
    'O(n²) naive construction and character storage; not Ukkonen’s algorithm.',
  ],
  [
    'suffix-array',
    'Suffix array & LCP',
    'Suffix Array',
    38,
    'banana',
    'text',
    'Lowercase letters, at most 16. Comparison sorting of suffix starts, then adjacent LCP.',
    'The array lists suffix starting indices in lexicographic order.',
    'O(n² log n) worst with character comparisons; O(n) index storage.',
  ],
  [
    'polygon',
    'Polygon · signed area & perimeter',
    'Geometry (Polygon)',
    40,
    '[[0,0],[4,0],[4,3],[0,3]]',
    'points',
    '3–10 distinct ordered polygon vertices; simple polygon required. Self-intersections are rejected.',
    'The running cross-product sum accumulates twice the signed area.',
    'O(n²) input simplicity check; O(n) area/perimeter algorithm; O(1) algorithm space.',
  ],
  [
    'hull',
    'Convex hull · monotone chain',
    'Convex Hull',
    40,
    '[[0,0],[4,0],[4,3],[0,3],[2,1],[2,2]]',
    'points',
    '1–10 distinct points; collinear interior points are removed.',
    'Every consecutive triple in each chain turns counterclockwise.',
    'O(n log n) time; O(n) auxiliary space.',
  ],
  [
    'flow',
    'Maximum flow · Edmonds–Karp',
    'Network Flow',
    40,
    '{"n":4,"directed":true,"edges":[[0,1,3],[0,2,2],[1,2,1],[1,3,2],[2,3,3]]}',
    'graph',
    'Directed nonnegative integer capacities; source and sink must differ.',
    'Residual capacity tracks additional flow and its reversible cancellation.',
    'O(VE²) algorithm time; O(V²) residual storage.',
    ['Source', 'Sink'],
    0,
    3,
  ],
  [
    'matching',
    'Bipartite matching · augmenting paths',
    'Graph Matching',
    29,
    '{"n":6,"left":3,"edges":[[0,3],[0,4],[1,3],[2,4],[2,5]]}',
    'graph',
    'Undirected bipartite graph. left declares vertices 0..left−1; remaining vertices form the right side.',
    'Every matched vertex has exactly one partner; augmentation increases matching by one.',
    'O(VE) time; O(V+E) space.',
  ],
  [
    'cover',
    'Minimum vertex cover · exact subsets',
    'Min Vertex Cover',
    40,
    '{"n":5,"edges":[[0,1],[1,2],[2,3],[3,4],[4,0]]}',
    'graph',
    'Undirected graph, at most 10 vertices. Exact exponential search, not a scalable approximation.',
    'A cover touches every edge; the best accepted subset has minimum size so far.',
    'O(2^V E) time; O(V+E) storage.',
  ],
  [
    'steiner',
    'Steiner tree · exact edge subsets',
    'Steiner Tree',
    40,
    '{"n":5,"terminals":[0,2,4],"edges":[[0,1,1],[1,2,1],[1,3,1],[3,4,1],[0,2,4],[2,4,5]]}',
    'graph',
    'Undirected nonnegative weights, 2+ terminals, at most 12 edges. Exact bounded enumeration.',
    'A candidate is an acyclic connected subgraph spanning every terminal; extra nonterminals may connect them.',
    'O(2^E(V+E)) time; O(V+E) auxiliary space.',
  ],
  [
    'tsp',
    'Traveling salesperson · exact enumeration',
    'Traveling Salesperson Problem',
    35,
    '{"n":4,"edges":[[0,1,10],[0,2,15],[0,3,20],[1,2,35],[1,3,25],[2,3,30]]}',
    'graph',
    'At most 8 vertices; weighted graph. Enumerates Hamiltonian cycles through vertex 0; missing edges are forbidden.',
    'Every candidate visits each vertex exactly once before returning to the start.',
    'O(V!) time; O(V) recursive auxiliary space.',
  ],
  [
    'reduction',
    'Reduction · vertex cover ↔ independent set',
    'NP-complete Reductions',
    42,
    '{"n":5,"edges":[[0,1],[1,2],[2,3],[3,4],[4,0]]}',
    'graph',
    'Undirected graph, at most 10 vertices; choose cover bound k. This is a specific decision reduction.',
    'S is a vertex cover iff its complement is independent; |S|≤k iff |V\\S|≥V−k.',
    'O(V+E) transformation; O(2^V E) exhaustive teaching verification.',
    ['Cover bound k'],
    2,
  ],
  [
    'lis',
    'Dynamic programming · LIS',
    'Dynamic Programming',
    33,
    '10 9 2 5 3 7 101 18',
    'integers',
    'Strictly increasing subsequence; equal values do not extend it.',
    'dp[i] is the longest increasing subsequence ending exactly at i.',
    'O(n²) time; O(n) auxiliary space.',
  ],
  [
    'knapsack',
    '0/1 knapsack · capacity DP',
    'Dynamic Programming',
    33,
    '{"weights":[2,3,4,5],"values":[3,4,5,6]}',
    'items',
    'At most 12 items, positive weights, nonnegative values; capacity 0–30.',
    'Descending capacity updates ensure each item is used at most once.',
    'O(nC) time; O(C) auxiliary space.',
    ['Capacity'],
    5,
  ],
  [
    'lcs',
    'Longest common subsequence',
    'Dynamic Programming',
    34,
    '{"first":"abcde","second":"ace"}',
    'strings',
    'Two lowercase strings, each at most 16 characters.',
    'dp[i][j] is the LCS length of the first i and j characters.',
    'O(nm) time and space.',
  ],
  [
    'kmp',
    'String matching · KMP',
    'Strings & Tries',
    38,
    '{"first":"ababcabcabababd","second":"ababd"}',
    'strings',
    'Text and nonempty pattern of at most 32 lowercase characters each.',
    'j is the longest pattern prefix matching a suffix of processed text.',
    'O(n+m) time; O(m) auxiliary space.',
  ],
  [
    'trie',
    'Trie · insert & prefix search',
    'Strings & Tries',
    24,
    '{"words":["cat","car","dog"],"prefix":"ca"}',
    'words',
    'Up to 10 lowercase words, each at most 10 characters; prefix at most 10.',
    'Each root-to-node path spells one prefix; terminal markers identify full words.',
    'O(total characters + prefix length) time and space for construction/query.',
  ],
  [
    'subsets',
    'Backtracking · subsets',
    'Backtracking',
    16,
    '1 2 3',
    'integers',
    'At most 8 distinct integers; branches choose skip or include.',
    'The path contains exactly the selected elements of the processed prefix.',
    'O(n 2^n) output time; O(n) recursive auxiliary space.',
  ],
  [
    'kadane',
    'Kadane · maximum subarray',
    'Arrays & Patterns',
    8,
    '-2 1 -3 4 -1 2 1 -5 4',
    'integers',
    'Nonempty integer array; the best subarray must contain at least one value.',
    'ending is the best sum ending here; best is the best over all processed ends.',
    'O(n) time; O(1) auxiliary space.',
  ],
];
const modules = specs.map(
  ([
    id,
    title,
    category,
    week,
    input,
    type,
    condition,
    invariant,
    complexity,
    params = [],
    a = 0,
    b = 0,
  ]) => ({
    id,
    title,
    category,
    weeks: [week],
    input,
    type,
    inputLabel:
      type === 'integers'
        ? 'Integers · comma or space separated'
        : type === 'text'
          ? 'Lowercase text'
          : 'JSON input',
    condition,
    invariant,
    complexity,
    params,
    a,
    b,
  }),
);
const clone = (x) => JSON.parse(JSON.stringify(x));
const bad = (m) => {
  throw Error(m);
};
function graph(text) {
  let g;
  try {
    g = JSON.parse(text);
  } catch {
    bad('Enter valid graph JSON: {"n":5,"edges":[[0,1,2]]}.');
  }
  if (
    !g ||
    !Number.isInteger(g.n) ||
    g.n < 1 ||
    g.n > 10 ||
    !Array.isArray(g.edges) ||
    g.edges.length > 40 ||
    ('directed' in g && typeof g.directed !== 'boolean')
  )
    bad('Graph needs 1–10 vertices and at most 40 edges.');
  const seen = new Set();
  const edges = g.edges.map((e, i) => {
    if (
      !Array.isArray(e) ||
      ![2, 3].includes(e.length) ||
      e.slice(0, 2).some((v) => !Number.isInteger(v) || v < 0 || v >= g.n) ||
      e[0] === e[1] ||
      (e.length === 3 && (!Number.isInteger(e[2]) || Math.abs(e[2]) > 10000))
    )
      bad('Each edge needs distinct valid vertices and an integer weight within ±10000.');
    const key = g.directed ? e[0] + ':' + e[1] : Math.min(e[0], e[1]) + ':' + Math.max(e[0], e[1]);
    if (seen.has(key)) bad('Repeated edges are not supported; combine them first.');
    seen.add(key);
    return { u: e[0], v: e[1], w: e[2] ?? 1, id: i };
  });
  return { ...g, directed: !!g.directed, edges };
}
function trace(id, text, a, b, parse) {
  const m = modules.find((x) => x.id === id);
  if (!m) return null;
  if (typeof text !== 'string' || text.length > 1500) bad('Input is too long.');
  const events = [];
  let operations = 0,
    result,
    scene = null,
    cells = [];
  const emit = (label, active = [], vars = {}, line = 1) => {
    if (events.length >= 5000)
      bad('Trace limit reached. Reduce the input. No partial run was published.');
    events.push(clone({ label, active, vars, cells, operations, line, scene }));
  };
  const count = () => operations++;
  const setCells = (vs) => {
    cells = vs.map((value, id) => ({ value, id }));
  };
  const arr = m.type === 'integers' ? parse(text) : null;
  if (arr) setCells(arr);
  let g, adj;
  if (m.type === 'graph') {
    g = graph(text);
    adj = Array.from({ length: g.n }, () => []);
    g.edges.forEach((e) => {
      adj[e.u].push({ v: e.v, w: e.w, id: e.id });
      if (!g.directed) adj[e.v].push({ v: e.u, w: e.w, id: e.id });
    });
    scene = {
      kind: 'graph',
      nodes: Array.from({ length: g.n }, (_, i) => ({ id: i, label: String(i), status: 'idle' })),
      edges: g.edges.map((e) => ({ ...e, status: 'idle' })),
      directed: g.directed,
    };
  }
  const vertex = (v) => {
    if (!Number.isInteger(v) || v < 0 || v >= g.n) bad('Source/sink must be an existing vertex.');
  };
  const undirected = () => {
    if (g.directed) bad('This algorithm requires an undirected graph.');
  };
  const nonnegative = () => {
    if (g.edges.some((e) => e.w < 0)) bad('This algorithm requires nonnegative weights.');
  };
  const status = (v, s) => {
    scene.nodes[v].status = s;
  };
  const edgeStatus = (i, s) => {
    scene.edges.find((e) => e.id === i).status = s;
  };
  const table = (data, labels) => {
    scene = { kind: 'table', data, labels };
  };
  const ds = () => {
    const parent = Array.from({ length: g.n }, (_, i) => i),
      rank = Array(g.n).fill(0);
    const find = (x) => (parent[x] === x ? x : (parent[x] = find(parent[x])));
    return {
      parent,
      rank,
      find,
      join: (x, y) => {
        x = find(x);
        y = find(y);
        if (x === y) return false;
        if (rank[x] < rank[y]) [x, y] = [y, x];
        parent[y] = x;
        if (rank[x] === rank[y]) rank[x]++;
        return true;
      },
    };
  };
  emit('Initialize the declared input.');
  if (['bubble', 'selection', 'merge', 'quick', 'counting', 'radix'].includes(id)) {
    const values = arr.map((value, id) => ({ value, id }));
    const snap = (label, active = [], vars = {}) => {
      cells = clone(values);
      emit(label, active, vars);
    };
    const swap = (i, j) => {
      [values[i], values[j]] = [values[j], values[i]];
    };
    if (id === 'bubble')
      for (let end = values.length - 1; end > 0; end--) {
        let changed = false;
        for (let j = 0; j < end; j++) {
          count();
          snap(`Compare ${j} and ${j + 1}.`, [j, j + 1], { end });
          if (values[j].value > values[j + 1].value) {
            swap(j, j + 1);
            changed = true;
            snap('Swap the inverted neighbors.', [j, j + 1]);
          }
        }
        if (!changed) break;
      }
    if (id === 'selection')
      for (let i = 0; i < values.length; i++) {
        let min = i;
        for (let j = i + 1; j < values.length; j++) {
          count();
          if (values[j].value < values[min].value) min = j;
          snap('Compare against the current minimum.', [min, j], { i, min });
        }
        swap(i, min);
        snap('Place the minimum in the completed prefix.', [i]);
      }
    if (id === 'merge') {
      const sort = (l, r) => {
        if (r - l < 2) return;
        const mid = (l + r) >> 1;
        sort(l, mid);
        sort(mid, r);
        let i = l,
          j = mid;
        const out = [];
        while (i < mid && j < r) {
          count();
          snap('Compare the fronts of the two sorted runs.', [i, j], { left: l, mid, right: r });
          out.push(values[i].value <= values[j].value ? values[i++] : values[j++]);
        }
        out.push(...values.slice(i, mid), ...values.slice(j, r));
        values.splice(l, r - l, ...out);
        snap(
          'Merge the interval, taking the left key on ties.',
          Array.from({ length: r - l }, (_, i) => l + i),
        );
      };
      sort(0, values.length);
    }
    if (id === 'quick') {
      const sort = (lo, hi) => {
        if (lo >= hi) return;
        let i = lo;
        for (let j = lo; j < hi; j++) {
          count();
          snap('Compare the scanned key to the pivot.', [j, hi], { lo, hi, boundary: i });
          if (values[j].value <= values[hi].value) {
            swap(i++, j);
            snap('Extend the partition at or below the pivot.', [i - 1, j]);
          }
        }
        swap(i, hi);
        snap('Pivot reaches its final index.', [i], { pivot: i });
        sort(lo, i - 1);
        sort(i + 1, hi);
      };
      sort(0, values.length - 1);
    }
    if (id === 'counting') {
      if (arr.some((x) => Math.abs(x) > 100))
        bad('Counting sort keys must be between −100 and 100.');
      if (arr.length) {
        const min = Math.min(...arr),
          max = Math.max(...arr),
          freq = Array(max - min + 1).fill(0);
        for (const x of values) {
          freq[x.value - min]++;
          count();
          emit(`Count key ${x.value}.`, [], { frequencies: freq.join(', ') });
        }
        for (let i = 1; i < freq.length; i++) freq[i] += freq[i - 1];
        const out = Array(values.length);
        for (let i = values.length - 1; i >= 0; i--) {
          const slot = --freq[values[i].value - min];
          out[slot] = values[i];
          count();
          emit(`Stable output write at ${slot}.`, [], { key: values[i].value, slot });
        }
        values.splice(0, values.length, ...out);
        snap('Copy the stable output back.');
      }
    }
    if (id === 'radix') {
      if (arr.some((x) => x < 0)) bad('This radix lab requires nonnegative integers.');
      const max = arr.length ? Math.max(...arr) : 0;
      for (let exp = 1; Math.floor(max / exp) > 0; exp *= 10) {
        const buckets = Array.from({ length: 10 }, () => []);
        for (let i = 0; i < values.length; i++) {
          const digit = Math.floor(values[i].value / exp) % 10;
          buckets[digit].push(values[i]);
          count();
          snap(`Place key in digit bucket ${digit}.`, [i], {
            place: exp,
            buckets: buckets.map((x) => x.map((y) => y.value).join(' ')).join(' | '),
          });
        }
        values.splice(0, values.length, ...buckets.flat());
        snap('Collect buckets in order; preserve order inside each bucket.', [], { place: exp });
      }
    }
    cells = values;
    result = values.map((x) => x.value);
    emit('Sorting complete.', [], { result: result.join(', ') }, 3);
  }
  if (id === 'bitmask') {
    if (arr.length !== 1 || arr[0] < 0 || arr[0] > 65535 || a < 0 || a > 15)
      bad('Use one unsigned 16-bit integer and bit index 0–15.');
    const n = arr[0];
    setCells(n.toString(2).padStart(16, '0').split('').map(Number));
    scene = { kind: 'bits', labels: Array.from({ length: 16 }, (_, i) => 15 - i) };
    emit('Read the input bits; index 0 is the rightmost bit.', [15 - a], { decimal: n });
    const set = n | (1 << a),
      test = !!(n & (1 << a)),
      clear = n & ~(1 << a);
    count();
    setCells(set.toString(2).padStart(16, '0').split('').map(Number));
    emit(`Set bit ${a}: n | (1 << bit).`, [15 - a], { decimal: set });
    count();
    emit(`Test bit ${a} in the ORIGINAL input.`, [15 - a], { isSet: test });
    count();
    setCells(clear.toString(2).padStart(16, '0').split('').map(Number));
    emit(`Clear bit ${a} in the ORIGINAL input.`, [15 - a], { decimal: clear });
    result = { set, test, clear };
  }
  if (id === 'linked') {
    const next = arr.map((_, i) => (i + 1 < arr.length ? i + 1 : -1));
    const show = (current, prev) => {
      scene = {
        kind: 'graph',
        directed: true,
        nodes: arr.map((v, i) => ({
          id: i,
          label: String(v),
          status: i === current ? 'active' : i === prev ? 'done' : 'idle',
          x: 45 + (i % 8) * 75,
          y: 55 + Math.floor(i / 8) * 85,
        })),
        edges: next.flatMap((v, i) => (v < 0 ? [] : [{ id: i, u: i, v, label: 'next' }])),
      };
    };
    let current = arr.length ? 0 : -1,
      prev = -1;
    show(current, prev);
    emit('List head is node 0; next edges preserve the input sequence.');
    while (current !== -1) {
      const after = next[current];
      next[current] = prev;
      count();
      show(current, prev);
      emit('Redirect current.next toward the reversed prefix.', [current], {
        current,
        prev,
        next: after,
      });
      prev = current;
      current = after;
      show(current, prev);
      emit('Advance prev and current.', [], { head: prev, current });
    }
    result = arr.slice().reverse();
    emit('Reversed head now reaches every original node in reverse order.', [], { head: prev }, 3);
  }
  if (id === 'heap') {
    const h = arr.slice(),
      out = [];
    const show = (active = []) => {
      setCells(h);
      scene = {
        kind: 'graph',
        nodes: h.map((v, i) => ({
          id: i,
          label: String(v),
          status: active.includes(i) ? 'active' : 'idle',
          x:
            320 +
            (i -
              (2 ** Math.floor(Math.log2(i + 1)) - 1) -
              (2 ** Math.floor(Math.log2(i + 1)) - 1) / 2) *
              (580 / 2 ** Math.floor(Math.log2(i + 1))),
          y: 40 + Math.floor(Math.log2(i + 1)) * 70,
        })),
        edges: h.flatMap((_, i) => (i ? [{ id: i, u: (i - 1) >> 1, v: i }] : [])),
      };
    };
    const sift = (i) => {
      while (true) {
        let s = i,
          l = 2 * i + 1,
          r = l + 1;
        if (l < h.length) {
          count();
          if (h[l] < h[s]) s = l;
        }
        if (r < h.length) {
          count();
          if (h[r] < h[s]) s = r;
        }
        show([i, s]);
        emit('Select the smallest of parent and children.', [i, s], { index: i });
        if (s === i) return;
        [h[i], h[s]] = [h[s], h[i]];
        show([i, s]);
        emit('Swap downward to repair heap order.', [i, s]);
        i = s;
      }
    };
    for (let i = (h.length >> 1) - 1; i >= 0; i--) sift(i);
    show();
    emit('Heap construction complete.');
    while (h.length) {
      out.push(h[0]);
      h[0] = h.at(-1);
      h.pop();
      count();
      show();
      emit('Extract minimum; move last key to root.', [], { output: out.join(', ') });
      if (h.length) sift(0);
    }
    result = out;
    emit('All keys extracted in ascending order.', [], { result: out.join(', ') }, 3);
  }
  if (id === 'hash') {
    if (a < 1 || a > 32 || new Set(arr).size > a)
      bad('Capacity must be 1–32 and at least the number of distinct keys.');
    const slots = Array(a).fill('·');
    for (const key of arr) {
      let i = ((key % a) + a) % a;
      while (slots[i] !== '·' && slots[i] !== key) {
        count();
        setCells(slots);
        emit('Collision: probe the next slot.', [i], { key, hash: ((key % a) + a) % a });
        i = (i + 1) % a;
      }
      slots[i] = key;
      count();
      setCells(slots);
      emit('Store or find the key at this slot.', [i], { key, index: i });
    }
    result = slots;
    emit('Table complete. Dot means an empty slot.', [], { capacity: a }, 3);
  }
  if (['bst', 'avl'].includes(id)) {
    let root = null,
      seq = 0;
    const rotations = [];
    const height = (n) => n?.h || 0;
    const fix = (n) => {
      n.h = 1 + Math.max(height(n.left), height(n.right));
      return n;
    };
    const show = () => {
      const nodes = [],
        edges = [];
      const walk = (n, lo, hi, depth) => {
        if (!n) return;
        nodes.push({
          id: n.id,
          label: String(n.key),
          x: (lo + hi) / 2,
          y: 35 + depth * 65,
          status: 'idle',
        });
        for (const [child, l, r] of [
          [n.left, lo, (lo + hi) / 2],
          [n.right, (lo + hi) / 2, hi],
        ])
          if (child) {
            edges.push({ id: child.id, u: n.id, v: child.id });
            walk(child, l, r, depth + 1);
          }
      };
      walk(root, 15, 625, 0);
      scene = { kind: 'graph', nodes, edges, directed: true };
    };
    const rotateRight = (n) => {
      const x = n.left;
      n.left = x.right;
      x.right = n;
      fix(n);
      fix(x);
      count();
      return x;
    };
    const rotateLeft = (n) => {
      const x = n.right;
      n.right = x.left;
      x.left = n;
      fix(n);
      fix(x);
      count();
      return x;
    };
    const insert = (n, key) => {
      if (!n) return { id: seq++, key, h: 1, left: null, right: null };
      count();
      if (key < n.key) n.left = insert(n.left, key);
      else if (key > n.key) n.right = insert(n.right, key);
      else return n;
      fix(n);
      if (id === 'avl') {
        const bal = height(n.left) - height(n.right);
        if (bal > 1) {
          if (key > n.left.key) {
            n.left = rotateLeft(n.left);
            rotations.push('Left rotation on child ' + n.left.key);
          }
          rotations.push('Right rotation at ' + n.key);
          return rotateRight(n);
        }
        if (bal < -1) {
          if (key < n.right.key) {
            n.right = rotateRight(n.right);
            rotations.push('Right rotation on child ' + n.right.key);
          }
          rotations.push('Left rotation at ' + n.key);
          return rotateLeft(n);
        }
      }
      return n;
    };
    for (const key of arr) {
      rotations.length = 0;
      root = insert(root, key);
      show();
      emit(
        `Insert ${key}; ${id === 'avl' ? 'all balance factors are repaired' : 'BST order is preserved'}.`,
        [],
        { height: height(root), rotations: rotations.join('; ') || 'none' },
      );
    }
    const out = [];
    const walk = (n) => {
      if (!n) return;
      walk(n.left);
      out.push(n.key);
      show();
      scene.nodes.find((x) => x.id === n.id).status = 'done';
      count();
      emit('Inorder visit: left subtree, node, right subtree.', [], { output: out.join(', ') });
      walk(n.right);
    };
    walk(root);
    result = out;
    emit('Inorder output is sorted with duplicates ignored.', [], { result: out.join(', ') }, 3);
  }
  if (id === 'graph') {
    const matrix = Array.from({ length: g.n }, () => Array(g.n).fill('·'));
    for (const e of g.edges) {
      matrix[e.u][e.v] = e.w;
      if (!g.directed) matrix[e.v][e.u] = e.w;
      count();
      table(matrix);
      emit(`Write edge ${e.u} ${g.directed ? '→' : '↔'} ${e.v}.`, [], { weight: e.w });
    }
    result = matrix;
    table(matrix);
    emit(
      'Adjacency matrix complete; zero weight is distinct from absent.',
      [],
      { directed: g.directed },
      3,
    );
  }
  if (id === 'dsu') {
    undirected();
    const d = ds();
    for (const e of g.edges) {
      const joined = d.join(e.u, e.v);
      count();
      setCells(d.parent);
      edgeStatus(e.id, joined ? 'done' : 'rejected');
      emit(
        joined ? 'Union different roots by rank.' : 'Already in the same component.',
        [e.u, e.v],
        { parents: d.parent.join(', '), ranks: d.rank.join(', ') },
      );
    }
    result = Array.from({ length: g.n }, (_, i) => d.find(i));
    setCells(result);
    emit('Compress paths to component roots.', [], { components: new Set(result).size }, 3);
  }
  if (id === 'fenwick') {
    if (a < 0 || a >= arr.length) bad('Query endpoint must be in a nonempty array.');
    const tree = Array(arr.length + 1).fill(0);
    for (let i = 0; i < arr.length; i++)
      for (let j = i + 1; j < tree.length; j += j & -j) {
        tree[j] += arr[i];
        count();
        setCells(tree);
        emit('Add the input key to its Fenwick ancestors.', [j], {
          inputIndex: i,
          treeIndex: j,
          lowbit: j & -j,
        });
      }
    let sum = 0;
    for (let j = a + 1; j > 0; j -= j & -j) {
      sum += tree[j];
      count();
      emit('Collect a disjoint prefix block.', [j], { sum, treeIndex: j });
    }
    result = sum;
    emit('Prefix query complete.', [], { result }, 3);
  }
  if (id === 'segment') {
    if (a < 0 || b < a || b >= arr.length)
      bad('Choose a valid inclusive range in a nonempty array.');
    const nodes = [],
      edges = [];
    const build = (l, r, depth, lo, hi) => {
      const node = {
        id: nodes.length,
        label: '',
        status: 'idle',
        l,
        r,
        x: (lo + hi) / 2,
        y: 35 + depth * 65,
      };
      nodes.push(node);
      if (l === r) node.sum = arr[l];
      else {
        const mid = (l + r) >> 1;
        node.left = build(l, mid, depth + 1, lo, (lo + hi) / 2);
        node.right = build(mid + 1, r, depth + 1, (lo + hi) / 2, hi);
        node.sum = node.left.sum + node.right.sum;
        edges.push({ u: node.id, v: node.left.id }, { u: node.id, v: node.right.id });
      }
      node.label = `[${l},${r}]: ${node.sum}`;
      count();
      scene = { kind: 'graph', nodes, edges };
      emit('Build this interval sum.', [], { left: l, right: r, sum: node.sum });
      return node;
    };
    const root = build(0, arr.length - 1, 0, 10, 630);
    const query = (n) => {
      count();
      if (n.r < a || n.l > b) {
        n.status = 'rejected';
        emit('No overlap: contribute zero.', [], { interval: `${n.l}..${n.r}` });
        return 0;
      }
      if (a <= n.l && n.r <= b) {
        n.status = 'done';
        emit('Fully covered: use the cached interval sum.', [], { sum: n.sum });
        return n.sum;
      }
      n.status = 'active';
      emit('Partial overlap: recurse into both children.');
      return query(n.left) + query(n.right);
    };
    result = query(root);
    emit('Inclusive range sum complete.', [], { result }, 3);
  }
  if (id === 'recursion') {
    if (arr.length !== 1 || arr[0] < 0 || arr[0] > 10)
      bad('Use a single Fibonacci index from 0 to 10.');
    const nodes = [],
      edges = [];
    const fib = (n, parent = null, depth = 0) => {
      const index = nodes.length,
        node = { id: index, label: `F(${n})`, status: 'active' };
      nodes.push(node);
      if (parent !== null) edges.push({ u: parent, v: index });
      scene = { kind: 'graph', nodes, edges, directed: true };
      count();
      emit('Enter a recursive call.', [], { n, depth });
      const val = n < 2 ? n : fib(n - 1, index, depth + 1) + fib(n - 2, index, depth + 1);
      node.label = `F(${n})=${val}`;
      node.status = 'done';
      emit('Return the value to the parent.', [], { n, value: val, depth });
      return val;
    };
    result = fib(arr[0]);
    emit('Recursion complete. Repeated labels expose repeated work.', [], { result }, 3);
  }
  if (['bfs', 'dfs'].includes(id)) {
    vertex(a);
    if (g.edges.some((e) => e.w !== 1)) bad('BFS/DFS traversal labs use unit-weight edges.');
    const seen = Array(g.n).fill(false),
      order = [],
      dist = Array(g.n).fill('∞');
    dist[a] = 0;
    seen[a] = true;
    if (id === 'bfs') {
      const queue = [a];
      status(a, 'queued');
      while (queue.length) {
        const u = queue.shift();
        status(u, 'active');
        order.push(u);
        count();
        emit('Dequeue the next vertex.', [], {
          vertex: u,
          queue: queue.join(', ') || 'empty',
          distance: dist.join(', '),
        });
        for (const e of adj[u]) {
          count();
          if (!seen[e.v]) {
            seen[e.v] = true;
            dist[e.v] = dist[u] + 1;
            queue.push(e.v);
            status(e.v, 'queued');
            edgeStatus(e.id, 'done');
            emit('Discover and enqueue an unvisited neighbor.', [], {
              queue: queue.join(', '),
              distance: dist.join(', '),
            });
          }
        }
        status(u, 'done');
        emit('Finish this vertex.');
      }
    } else {
      const visit = (u) => {
        seen[u] = true;
        status(u, 'active');
        order.push(u);
        count();
        emit('Discover a vertex and enter its DFS call.', [], {
          vertex: u,
          order: order.join(', '),
        });
        for (const e of adj[u]) {
          count();
          if (!seen[e.v]) {
            edgeStatus(e.id, 'done');
            visit(e.v);
          }
        }
        status(u, 'done');
        emit('Finish vertex and return from recursion.', [], { vertex: u });
      };
      visit(a);
    }
    result = { order, distance: id === 'bfs' ? dist : undefined };
    emit('Reachable traversal complete.', [], { order: order.join(', ') }, 3);
  }
  if (id === 'topological') {
    if (!g.directed) bad('Topological ordering requires a directed graph.');
    const indeg = Array(g.n).fill(0),
      order = [],
      q = [];
    g.edges.forEach((e) => indeg[e.v]++);
    indeg.forEach((d, i) => {
      if (!d) {
        q.push(i);
        status(i, 'queued');
      }
    });
    while (q.length) {
      const u = q.shift();
      order.push(u);
      status(u, 'done');
      count();
      emit('Remove a vertex with remaining indegree zero.', [], {
        order: order.join(', '),
        indegree: indeg.join(', '),
      });
      for (const e of adj[u]) {
        indeg[e.v]--;
        count();
        edgeStatus(e.id, 'done');
        if (indeg[e.v] === 0) {
          q.push(e.v);
          status(e.v, 'queued');
        }
        emit('Remove its outgoing edge and update indegree.', [], {
          queue: q.join(', '),
          indegree: indeg.join(', '),
        });
      }
    }
    result = { order, cycle: order.length !== g.n };
    emit(
      result.cycle
        ? 'Cycle detected: no complete topological order exists.'
        : 'Valid topological order complete.',
      [],
      { cycle: result.cycle, order: order.join(', ') },
      3,
    );
  }
  if (id === 'scc') {
    if (!g.directed) bad('SCC requires a directed graph.');
    const seen = Array(g.n).fill(false),
      order = [],
      rev = Array.from({ length: g.n }, () => []);
    g.edges.forEach((e) => rev[e.v].push(e.u));
    const dfs = (u) => {
      seen[u] = true;
      status(u, 'active');
      count();
      emit('First pass: discover vertex.', [], { vertex: u });
      for (const e of adj[u]) if (!seen[e.v]) dfs(e.v);
      order.push(u);
      status(u, 'done');
      emit('Append vertex on DFS return.', [], { finishOrder: order.join(', ') });
    };
    for (let i = 0; i < g.n; i++) if (!seen[i]) dfs(i);
    seen.fill(false);
    const groups = [];
    scene.edges = scene.edges.map((e) => ({ ...e, u: e.v, v: e.u }));
    emit('Transpose every edge and process reverse finish order.');
    const collect = (u, out) => {
      seen[u] = true;
      out.push(u);
      status(u, 'done');
      scene.nodes[u].label = `${u} · C${groups.length}`;
      count();
      emit('Second pass: assign the current strongly connected component.', [], {
        component: groups.length,
        members: out.join(', '),
      });
      for (const v of rev[u]) if (!seen[v]) collect(v, out);
    };
    for (const u of order.reverse())
      if (!seen[u]) {
        const out = [];
        groups.push(out);
        collect(u, out);
      }
    result = groups;
    emit('SCC partition complete.', [], { components: groups.length }, 3);
  }
  if (['kruskal', 'prim'].includes(id)) {
    undirected();
    const chosen = [];
    let total = 0;
    if (id === 'kruskal') {
      const d = ds();
      for (const e of [...g.edges].sort((x, y) => x.w - y.w || x.id - y.id)) {
        count();
        if (d.join(e.u, e.v)) {
          chosen.push(e.id);
          total += e.w;
          edgeStatus(e.id, 'done');
          status(e.u, 'done');
          status(e.v, 'done');
          emit('Accept cheapest edge connecting different components.', [], { total });
        } else {
          edgeStatus(e.id, 'rejected');
          emit('Reject edge that would close a cycle.', [], { total });
        }
      }
    } else {
      const visited = new Set();
      for (let start = 0; start < g.n; start++) {
        if (visited.has(start)) continue;
        visited.add(start);
        status(start, 'done');
        emit('Start a new component.', [], { start });
        while (true) {
          let best = null;
          for (const e of g.edges) {
            count();
            if (visited.has(e.u) !== visited.has(e.v) && (!best || e.w < best.w)) best = e;
          }
          if (!best) break;
          visited.add(best.u);
          visited.add(best.v);
          status(best.u, 'done');
          status(best.v, 'done');
          edgeStatus(best.id, 'done');
          chosen.push(best.id);
          total += best.w;
          emit('Take the cheapest edge crossing the visited cut.', [], { total });
        }
      }
    }
    result = { weight: total, edges: chosen, components: g.n - chosen.length };
    emit(
      'Minimum spanning forest complete.',
      [],
      { weight: total, components: result.components },
      3,
    );
  }
  if (['dijkstra', 'bellman'].includes(id)) {
    vertex(a);
    if (id === 'dijkstra') nonnegative();
    const dist = Array(g.n).fill(Infinity),
      parent = Array(g.n).fill(-1);
    dist[a] = 0;
    const show = () =>
      scene.nodes.forEach(
        (n, i) => (n.label = `${i}: ${Number.isFinite(dist[i]) ? dist[i] : '∞'}`),
      );
    const relax = (u, v, w, eid) => {
      count();
      if (dist[u] !== Infinity && dist[u] + w < dist[v]) {
        dist[v] = dist[u] + w;
        parent[v] = u;
        edgeStatus(eid, 'active');
        show();
        emit(`Relax ${u} → ${v}.`, [], {
          distance: dist.map((x) => (x === Infinity ? '∞' : x)).join(', '),
        });
        return true;
      }
      return false;
    };
    let negativeCycle = false;
    if (id === 'dijkstra') {
      const done = new Set();
      for (let i = 0; i < g.n; i++) {
        let u = -1;
        for (let v = 0; v < g.n; v++) {
          count();
          if (!done.has(v) && (u < 0 || dist[v] < dist[u])) u = v;
        }
        if (u < 0 || dist[u] === Infinity) break;
        done.add(u);
        status(u, 'done');
        show();
        emit('Finalize the unvisited vertex with minimum distance.', [], { vertex: u });
        for (const e of adj[u]) relax(u, e.v, e.w, e.id);
      }
    } else {
      for (let pass = 1; pass < g.n; pass++) {
        let changed = false;
        for (let u = 0; u < g.n; u++)
          for (const e of adj[u]) changed = relax(u, e.v, e.w, e.id) || changed;
        emit('Complete a relaxation pass.', [], { pass, changed });
        if (!changed) break;
      }
      for (let u = 0; u < g.n; u++)
        for (const e of adj[u])
          if (dist[u] !== Infinity && dist[u] + e.w < dist[e.v]) negativeCycle = true;
    }
    result = { distance: dist.map((x) => (x === Infinity ? null : x)), parent, negativeCycle };
    show();
    scene.edges.forEach(
      (e) =>
        (e.status = negativeCycle
          ? 'rejected'
          : parent[e.v] === e.u || (!g.directed && parent[e.u] === e.v)
            ? 'done'
            : 'idle'),
    );
    if (negativeCycle) scene.nodes.forEach((n) => (n.status = 'rejected'));
    emit(
      negativeCycle
        ? 'Reachable negative cycle: finite shortest-path results are invalid.'
        : 'Shortest paths complete. ∞ means unreachable.',
      [],
      { negativeCycle },
      3,
    );
  }
  if (id === 'cycle') {
    if (!arr.length || arr.some((x) => x < 0 || x >= arr.length) || a < 0 || a >= arr.length)
      bad('Every next index and the start must be inside the nonempty array.');
    scene = {
      kind: 'graph',
      directed: true,
      nodes: arr.map((_, i) => ({ id: i, label: String(i), status: 'idle' })),
      edges: arr.map((v, u) => ({ id: u, u, v })),
    };
    const mark = (slow, fast) => {
      scene.nodes.forEach(
        (n) => (n.status = n.id === slow ? 'active' : n.id === fast ? 'queued' : 'idle'),
      );
      emit('Move slow once and fast twice.', [], { slow, fast });
    };
    let slow = a,
      fast = a;
    do {
      slow = arr[slow];
      fast = arr[arr[fast]];
      count();
      mark(slow, fast);
    } while (slow !== fast);
    slow = a;
    let mu = 0;
    while (slow !== fast) {
      slow = arr[slow];
      fast = arr[fast];
      mu++;
      count();
      emit('Reset slow to start; advance both once.', [], { slow, fast, mu });
    }
    let length = 1;
    fast = arr[slow];
    while (fast !== slow) {
      fast = arr[fast];
      length++;
      count();
      emit('Walk once around the cycle to measure its length.', [], { entry: slow, length });
    }
    result = { entry: slow, mu, length };
    status(slow, 'done');
    emit('Cycle entry and length found.', [], result, 3);
  }
  if (['suffix-tree', 'suffix-array'].includes(id)) {
    if (!/^[a-z]{0,16}$/.test(text)) bad('Use at most 16 lowercase letters.');
    if (id === 'suffix-array') {
      const sa = Array.from({ length: text.length }, (_, i) => i);
      for (let i = 1; i < sa.length; i++) {
        let j = i;
        while (j > 0) {
          count();
          setCells(sa);
          emit('Compare adjacent suffixes lexicographically.', [j - 1, j], {
            left: text.slice(sa[j - 1]),
            right: text.slice(sa[j]),
          });
          if (text.slice(sa[j - 1]) <= text.slice(sa[j])) break;
          [sa[j - 1], sa[j]] = [sa[j], sa[j - 1]];
          j--;
        }
      }
      const lcp = sa.map((v, i) => {
        if (!i) return 0;
        let k = 0;
        while (text[v + k] !== undefined && text[v + k] === text[sa[i - 1] + k]) {
          k++;
          count();
        }
        setCells(sa);
        emit('Compute adjacent suffix longest common prefix.', [i], {
          suffix: text.slice(v),
          lcp: k,
        });
        return k;
      });
      result = { suffixArray: sa, lcp };
      table(
        sa.map((v, i) => [v, text.slice(v), lcp[i]]),
        ['Start', 'Suffix', 'LCP'],
      );
      emit('Suffix array and adjacent LCP complete.', [], { text }, 3);
    } else {
      const root = { id: 0, children: {}, suffix: null },
        nodes = [root],
        str = text + '$';
      for (let start = 0; start < str.length; start++) {
        let n = root;
        for (let i = start; i < str.length; i++) {
          if (!n.children[str[i]]) {
            const child = { id: nodes.length, children: {}, suffix: null };
            nodes.push(child);
            n.children[str[i]] = child;
          }
          n = n.children[str[i]];
          count();
        }
        n.suffix = start;
        const draw = () => {
          const shown = [],
            edges = [];
          const visit = (node, parent = null, label = '') => {
            let current = node,
              edge = label;
            while (
              current.suffix === null &&
              Object.keys(current.children).length === 1 &&
              parent !== null
            ) {
              const [c, next] = Object.entries(current.children)[0];
              edge += c;
              current = next;
            }
            shown.push({
              id: current.id,
              label: current.suffix === null ? '•' : `suffix ${current.suffix}`,
              status: current.suffix === start ? 'active' : 'idle',
            });
            if (parent !== null) edges.push({ u: parent, v: current.id, label: edge });
            for (const [c, next] of Object.entries(current.children)) visit(next, current.id, c);
          };
          visit(root);
          scene = { kind: 'graph', nodes: shown, edges, directed: true };
        };
        draw();
        emit(`Insert suffix ${start}: ${str.slice(start)}; compress unary paths.`, [], {
          suffix: start,
        });
      }
      result = {
        suffixes: Array.from({ length: str.length }, (_, i) => str.slice(i)),
        terminator: '$',
      };
      emit(
        'Compressed suffix trie complete, including the empty suffix terminator.',
        [],
        { leaves: str.length },
        3,
      );
    }
  }
  if (['polygon', 'hull'].includes(id)) {
    let points;
    try {
      points = JSON.parse(text);
    } catch {
      bad('Enter a JSON array of [x,y] points.');
    }
    if (
      !Array.isArray(points) ||
      points.length < (id === 'polygon' ? 3 : 1) ||
      points.length > 10 ||
      points.some(
        (p) =>
          !Array.isArray(p) ||
          p.length !== 2 ||
          p.some((x) => !Number.isInteger(x) || Math.abs(x) > 10000),
      ) ||
      new Set(points.map((p) => p.join(','))).size !== points.length
    )
      bad('Use distinct integer points within ±10000; polygon needs 3–10, hull 1–10.');
    const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
    scene = { kind: 'geometry', points, lines: [], active: [] };
    if (id === 'polygon') {
      const on = (p, a, b) =>
        cross(a, b, p) === 0 &&
        p[0] >= Math.min(a[0], b[0]) &&
        p[0] <= Math.max(a[0], b[0]) &&
        p[1] >= Math.min(a[1], b[1]) &&
        p[1] <= Math.max(a[1], b[1]);
      const hit = (a, b, c, d) => {
        const x = cross(a, b, c),
          y = cross(a, b, d),
          z = cross(c, d, a),
          w = cross(c, d, b);
        return (
          (x * y < 0 && z * w < 0) ||
          (!x && on(c, a, b)) ||
          (!y && on(d, a, b)) ||
          (!z && on(a, c, d)) ||
          (!w && on(b, c, d))
        );
      };
      for (let i = 0; i < points.length; i++)
        for (let j = i + 1; j < points.length; j++)
          if (
            j !== i + 1 &&
            !(i === 0 && j === points.length - 1) &&
            hit(
              points[i],
              points[(i + 1) % points.length],
              points[j],
              points[(j + 1) % points.length],
            )
          )
            bad('Self-intersecting polygon: reorder vertices into a simple boundary.');
      let twice = 0,
        perimeter = 0;
      for (let i = 0; i < points.length; i++) {
        const p = points[i],
          q = points[(i + 1) % points.length];
        twice += p[0] * q[1] - p[1] * q[0];
        perimeter += Math.hypot(p[0] - q[0], p[1] - q[1]);
        scene.lines.push([p, q]);
        scene.active = [i, (i + 1) % points.length];
        count();
        emit('Accumulate this directed polygon edge.', [], {
          twiceSignedArea: twice,
          perimeter: perimeter.toFixed(4),
        });
      }
      result = { area: Math.abs(twice) / 2, signedArea: twice / 2, perimeter };
      emit(
        'Polygon measurement complete.',
        [],
        {
          area: result.area,
          orientation: twice > 0 ? 'counterclockwise' : twice < 0 ? 'clockwise' : 'degenerate',
        },
        3,
      );
    } else {
      const p = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]),
        lower = [],
        upper = [];
      for (const [list, chain] of [
        [p, lower],
        [[...p].reverse(), upper],
      ])
        for (const point of list) {
          while (chain.length >= 2) {
            count();
            if (cross(chain.at(-2), chain.at(-1), point) > 0) break;
            chain.pop();
            scene.lines = chain.slice(1).map((v, i) => [chain[i], v]);
            emit('Pop a non-left turn from the current chain.', [], {
              chain: JSON.stringify(chain),
            });
          }
          chain.push(point);
          scene.lines = chain.slice(1).map((v, i) => [chain[i], v]);
          count();
          emit('Append point while preserving convex turns.', [], { chain: JSON.stringify(chain) });
        }
      result = p.length === 1 ? p : lower.slice(0, -1).concat(upper.slice(0, -1));
      scene.lines =
        result.length > 1 ? result.map((v, i) => [v, result[(i + 1) % result.length]]) : [];
      emit(
        'Convex hull complete; collinear interior points omitted.',
        [],
        { hull: JSON.stringify(result) },
        3,
      );
    }
  }
  if (id === 'flow') {
    if (!g.directed) bad('Flow requires directed capacities.');
    nonnegative();
    vertex(a);
    vertex(b);
    if (a === b) bad('Source and sink must differ.');
    const residual = Array.from({ length: g.n }, () => Array(g.n).fill(0));
    g.edges.forEach((e) => (residual[e.u][e.v] += e.w));
    let total = 0;
    while (true) {
      const parent = Array(g.n).fill(-1),
        q = [a];
      parent[a] = a;
      while (q.length && parent[b] === -1) {
        const u = q.shift();
        for (let v = 0; v < g.n; v++) {
          count();
          if (parent[v] === -1 && residual[u][v] > 0) {
            parent[v] = u;
            q.push(v);
          }
        }
      }
      if (parent[b] === -1) break;
      let bottleneck = Infinity;
      const path = [];
      for (let v = b; v !== a; v = parent[v]) {
        bottleneck = Math.min(bottleneck, residual[parent[v]][v]);
        path.unshift(v);
      }
      path.unshift(a);
      for (let v = b; v !== a; v = parent[v]) {
        residual[parent[v]][v] -= bottleneck;
        residual[v][parent[v]] += bottleneck;
      }
      total += bottleneck;
      scene.edges = [];
      for (let u = 0; u < g.n; u++)
        for (let v = 0; v < g.n; v++)
          if (residual[u][v] > 0)
            scene.edges.push({
              u,
              v,
              w: residual[u][v],
              status: path.some((x, i) => x === u && path[i + 1] === v) ? 'active' : 'idle',
            });
      emit('Augment along a shortest residual path; reverse arcs permit cancellation.', [], {
        path: path.join(' → '),
        bottleneck,
        total,
      });
    }
    const reach = new Set([a]),
      q = [a];
    while (q.length) {
      const u = q.shift();
      for (let v = 0; v < g.n; v++)
        if (residual[u][v] > 0 && !reach.has(v)) {
          reach.add(v);
          q.push(v);
        }
    }
    scene.nodes.forEach((n) => (n.status = reach.has(n.id) ? 'done' : 'rejected'));
    result = { flow: total, sourceSide: [...reach] };
    emit(
      'No augmenting path remains. Residual reachability gives a minimum cut.',
      [],
      { maximumFlow: total, sourceSide: result.sourceSide.join(', ') },
      3,
    );
  }
  if (id === 'matching') {
    undirected();
    if (
      !Number.isInteger(g.left) ||
      g.left < 1 ||
      g.left >= g.n ||
      g.edges.some((e) => e.u < g.left === e.v < g.left)
    )
      bad('Declare left in 1..n−1; every edge must cross the declared partition.');
    scene.nodes.forEach((n) => {
      n.x = n.id < g.left ? 170 : 470;
      n.y = 40 + (n.id < g.left ? n.id : n.id - g.left) * 65;
    });
    const match = Array(g.n).fill(-1);
    const augment = (u, seen) => {
      for (const e of adj[u]) {
        count();
        if (seen[e.v]) continue;
        seen[e.v] = true;
        edgeStatus(e.id, 'active');
        emit('Try an alternating augmenting path.', [], { left: u, right: e.v });
        if (match[e.v] === -1 || augment(match[e.v], seen)) {
          match[e.v] = u;
          return true;
        }
      }
      return false;
    };
    let size = 0;
    for (let u = 0; u < g.left; u++) {
      if (augment(u, Array(g.n).fill(false))) size++;
      scene.edges.forEach(
        (e) =>
          (e.status =
            match[e.u >= g.left ? e.u : e.v] === (e.u < g.left ? e.u : e.v) ? 'done' : 'idle'),
      );
      emit('Commit current matching after this augmentation attempt.', [], { size });
    }
    result = { size, pairs: match.flatMap((u, v) => (u < 0 ? [] : [[u, v]])) };
    emit(
      'Maximum bipartite matching complete.',
      [],
      { size, pairs: JSON.stringify(result.pairs) },
      3,
    );
  }
  if (['cover', 'reduction'].includes(id)) {
    undirected();
    if (id === 'reduction' && (a < 0 || a > g.n)) bad('Cover bound k must be between 0 and n.');
    let best = null,
      witness = null;
    for (let mask = 0; mask < 2 ** g.n; mask++) {
      const chosen = Array.from({ length: g.n }, (_, i) => i).filter((i) => mask & (1 << i));
      let covered = true;
      for (const e of g.edges) {
        count();
        if (!(mask & (1 << e.u)) && !(mask & (1 << e.v))) {
          covered = false;
          break;
        }
      }
      if (covered && (!best || chosen.length < best.length)) {
        best = chosen;
        scene.nodes.forEach((n) => (n.status = chosen.includes(n.id) ? 'done' : 'idle'));
        emit('A smaller subset touches every edge.', [], {
          cover: chosen.join(', ') || 'empty',
          size: chosen.length,
        });
      }
      if (id === 'reduction' && covered && chosen.length <= a && !witness) {
        witness = chosen;
        emit('Decision witness found: complement has no internal edge.', [], {
          cover: chosen.join(', '),
          independent: Array.from({ length: g.n }, (_, i) => i)
            .filter((i) => !chosen.includes(i))
            .join(', '),
        });
      }
    }
    result =
      id === 'cover'
        ? { cover: best, size: best.length }
        : {
            coverBound: a,
            coverExists: best.length <= a,
            minimumCover: best,
            independentSet: Array.from({ length: g.n }, (_, i) => i).filter(
              (i) => !best.includes(i),
            ),
          };
    scene.nodes.forEach((n) => (n.status = best.includes(n.id) ? 'done' : 'queued'));
    emit(
      id === 'cover'
        ? 'Exact minimum vertex cover found.'
        : 'Complement equivalence verified for this decision instance.',
      [],
      { result: JSON.stringify(result) },
      3,
    );
  }
  if (id === 'steiner') {
    undirected();
    nonnegative();
    if (
      g.edges.length > 12 ||
      !Array.isArray(g.terminals) ||
      g.terminals.length < 2 ||
      g.terminals.length > g.n ||
      new Set(g.terminals).size !== g.terminals.length ||
      g.terminals.some((v) => !Number.isInteger(v) || v < 0 || v >= g.n)
    )
      bad('Use 2+ distinct valid terminals and at most 12 edges.');
    let best = Infinity,
      chosen = [];
    for (let mask = 0; mask < 2 ** g.edges.length; mask++) {
      const d = ds(),
        included = [],
        used = new Set();
      let total = 0,
        cycle = false;
      for (const e of g.edges)
        if (mask & (1 << e.id)) {
          count();
          if (!d.join(e.u, e.v)) {
            cycle = true;
            break;
          }
          included.push(e.id);
          used.add(e.u);
          used.add(e.v);
          total += e.w;
        }
      if (
        cycle ||
        total >= best ||
        !g.terminals.every((v) => d.find(v) === d.find(g.terminals[0])) ||
        ![...used].every((v) => d.find(v) === d.find(g.terminals[0]))
      )
        continue;
      best = total;
      chosen = included;
      scene.edges.forEach((e) => (e.status = chosen.includes(e.id) ? 'done' : 'idle'));
      scene.nodes.forEach(
        (n) =>
          (n.status = g.terminals.includes(n.id) ? 'queued' : used.has(n.id) ? 'done' : 'idle'),
      );
      emit('A cheaper connected acyclic candidate spans every terminal.', [], {
        weight: best,
        edges: chosen.join(', '),
      });
    }
    result = { weight: best === Infinity ? null : best, edges: chosen };
    emit(
      best === Infinity
        ? 'No subgraph connects all terminals.'
        : 'Exact minimum Steiner tree found for the bounded input.',
      [],
      { weight: result.weight ?? 'unreachable' },
      3,
    );
  }
  if (id === 'tsp') {
    if (g.n > 8) bad('Exact TSP is limited to 8 vertices.');
    const matrix = Array.from({ length: g.n }, () => Array(g.n).fill(Infinity));
    g.edges.forEach((e) => {
      matrix[e.u][e.v] = e.w;
      if (!g.directed) matrix[e.v][e.u] = e.w;
    });
    let best = Infinity,
      tour = [];
    if (g.n === 1) {
      best = 0;
      tour = [0, 0];
    }
    const visit = (path, cost) => {
      const u = path.at(-1);
      if (path.length === g.n) {
        count();
        if (matrix[u][0] === Infinity) return;
        const value = cost + matrix[u][0];
        if (value < best) {
          best = value;
          tour = [...path, 0];
          scene.edges.forEach(
            (e) =>
              (e.status = tour.some(
                (x, i) =>
                  tour[i + 1] !== undefined &&
                  ((x === e.u && tour[i + 1] === e.v) ||
                    (!g.directed && x === e.v && tour[i + 1] === e.u)),
              )
                ? 'done'
                : 'idle'),
          );
          emit('Improve the best Hamiltonian cycle.', [], { cost: best, tour: tour.join(' → ') });
        }
        return;
      }
      for (let v = 1; v < g.n; v++)
        if (!path.includes(v) && matrix[u][v] !== Infinity) {
          count();
          visit([...path, v], cost + matrix[u][v]);
        }
    };
    if (g.n > 1) visit([0], 0);
    result = { cost: best === Infinity ? null : best, tour };
    emit(
      best === Infinity
        ? 'No Hamiltonian cycle exists.'
        : 'Exact minimum tour complete for this bounded graph.',
      [],
      { cost: result.cost ?? 'unreachable', tour: tour.join(' → ') },
      3,
    );
  }
  if (id === 'lis') {
    const dp = Array(arr.length).fill(1),
      prev = Array(arr.length).fill(-1);
    for (let i = 0; i < arr.length; i++) {
      for (let j = 0; j < i; j++) {
        count();
        if (arr[j] < arr[i] && dp[j] + 1 > dp[i]) {
          dp[i] = dp[j] + 1;
          prev[i] = j;
        }
        table([arr, dp], ['input', 'dp']);
        emit('Try extending an increasing subsequence ending earlier.', [], {
          i,
          j,
          length: dp[i],
        });
      }
    }
    let at = dp.length ? dp.indexOf(Math.max(...dp)) : -1;
    const sequence = [];
    while (at >= 0) {
      sequence.unshift(arr[at]);
      at = prev[at];
    }
    result = { length: sequence.length, sequence };
    table([arr, dp], ['input', 'dp']);
    emit(
      'LIS length and one reconstructed subsequence.',
      [],
      { length: sequence.length, sequence: sequence.join(', ') },
      3,
    );
  }
  if (id === 'knapsack') {
    let x;
    try {
      x = JSON.parse(text);
    } catch {
      bad('Use JSON weights and values arrays.');
    }
    if (
      !x ||
      !Array.isArray(x.weights) ||
      !Array.isArray(x.values) ||
      x.weights.length !== x.values.length ||
      x.weights.length > 12 ||
      x.weights.some((v) => !Number.isInteger(v) || v < 1 || v > 100) ||
      x.values.some((v) => !Number.isInteger(v) || v < 0 || v > 10000) ||
      a < 0 ||
      a > 30
    )
      bad('Use ≤12 positive integer weights, matching nonnegative values, and capacity 0–30.');
    const dp = Array(a + 1).fill(0);
    for (let i = 0; i < x.weights.length; i++)
      for (let cap = a; cap >= x.weights[i]; cap--) {
        count();
        dp[cap] = Math.max(dp[cap], dp[cap - x.weights[i]] + x.values[i]);
        setCells(dp);
        emit('Process capacities downward so the item is used at most once.', [cap], {
          item: i,
          weight: x.weights[i],
          capacity: cap,
        });
      }
    result = dp[a];
    emit('Maximum achievable 0/1 value.', [], { result }, 3);
  }
  if (['lcs', 'kmp'].includes(id)) {
    let x;
    try {
      x = JSON.parse(text);
    } catch {
      bad('Use JSON first and second strings.');
    }
    const limit = id === 'lcs' ? 16 : 32;
    if (
      !x ||
      typeof x.first !== 'string' ||
      typeof x.second !== 'string' ||
      ![x.first, x.second].every((s) => new RegExp(`^[a-z]{0,${limit}}$`).test(s)) ||
      (id === 'kmp' && !x.second.length)
    )
      bad(`Use lowercase first/second strings of at most ${limit}; KMP needs a nonempty pattern.`);
    const s = x.first,
      t = x.second;
    if (id === 'lcs') {
      const dp = Array.from({ length: s.length + 1 }, () => Array(t.length + 1).fill(0));
      for (let i = 1; i <= s.length; i++)
        for (let j = 1; j <= t.length; j++) {
          count();
          dp[i][j] =
            s[i - 1] === t[j - 1] ? dp[i - 1][j - 1] + 1 : Math.max(dp[i - 1][j], dp[i][j - 1]);
          table(dp);
          emit('Match diagonal + 1, otherwise best of excluding either character.', [], {
            i,
            j,
            first: s[i - 1],
            second: t[j - 1],
            value: dp[i][j],
          });
        }
      let i = s.length,
        j = t.length,
        sub = '';
      while (i && j) {
        if (s[i - 1] === t[j - 1]) {
          sub = s[i - 1] + sub;
          i--;
          j--;
        } else if (dp[i - 1][j] >= dp[i][j - 1]) i--;
        else j--;
      }
      result = { length: dp[s.length][t.length], subsequence: sub };
      table(dp);
      emit('LCS complete.', [], result, 3);
    } else {
      const pi = Array(t.length).fill(0);
      for (let i = 1, j = 0; i < t.length; i++) {
        while (j && t[i] !== t[j]) {
          j = pi[j - 1];
          count();
          setCells(pi);
          emit('Prefix preprocessing: fall back to a shorter border.', [i], { i, j });
        }
        count();
        if (t[i] === t[j]) j++;
        pi[i] = j;
        setCells(pi);
        emit('Store the longest proper prefix/suffix length.', [i], { pattern: t, i, j });
      }
      const matches = [];
      for (let i = 0, j = 0; i < s.length; i++) {
        while (j && s[i] !== t[j]) {
          j = pi[j - 1];
          count();
          emit('Mismatch: reuse the prefix table instead of restarting text.', [], {
            textIndex: i,
            matched: j,
          });
        }
        count();
        if (s[i] === t[j]) j++;
        emit('Consume one text character.', [], { text: s, pattern: t, textIndex: i, matched: j });
        if (j === t.length) {
          matches.push(i - t.length + 1);
          emit('Full pattern match, including possible overlaps.', [], { start: matches.at(-1) });
          j = pi[j - 1];
        }
      }
      result = { matches, prefix: pi };
      emit('KMP matching complete.', [], { matches: matches.join(', ') || 'none' }, 3);
    }
  }
  if (id === 'trie') {
    let x;
    try {
      x = JSON.parse(text);
    } catch {
      bad('Use JSON words array and prefix string.');
    }
    if (
      !x ||
      !Array.isArray(x.words) ||
      x.words.length > 10 ||
      x.words.some((w) => typeof w !== 'string' || !/^[a-z]{1,10}$/.test(w)) ||
      typeof x.prefix !== 'string' ||
      !/^[a-z]{0,10}$/.test(x.prefix)
    )
      bad('Use ≤10 lowercase words, 1–10 characters each, and a prefix up to 10.');
    const root = { id: 0, children: {}, terminal: false },
      nodes = [{ id: 0, label: 'root', status: 'idle' }],
      edges = [];
    for (const word of x.words) {
      let n = root;
      for (const c of word) {
        if (!n.children[c]) {
          const child = { id: nodes.length, children: {}, terminal: false };
          n.children[c] = child;
          nodes.push({ id: child.id, label: c, status: 'idle' });
          edges.push({ u: n.id, v: child.id, label: c });
        }
        n = n.children[c];
        count();
        scene = { kind: 'graph', nodes, edges, directed: true };
        nodes.forEach(
          (v) => (v.status = v.id === n.id ? 'active' : v.status === 'active' ? 'idle' : v.status),
        );
        emit('Follow or create one character edge.', [], { word, character: c });
      }
      n.terminal = true;
      nodes[n.id].label += ' ✓';
      nodes[n.id].status = 'done';
      emit('Mark a complete word; prefixes alone are not full words.', [], { word });
    }
    let n = root;
    for (const c of x.prefix) {
      count();
      n = n?.children[c];
      if (!n) break;
      nodes[n.id].status = 'queued';
      emit('Follow the requested prefix.', [], { prefix: x.prefix, character: c });
    }
    result = {
      prefixExists: !!n,
      wordExists: !!n?.terminal,
      matches: x.words.filter((w) => w.startsWith(x.prefix)),
    };
    emit('Prefix query complete.', [], { result: JSON.stringify(result) }, 3);
  }
  if (id === 'subsets') {
    if (arr.length > 8 || new Set(arr).size !== arr.length) bad('Use at most 8 distinct integers.');
    const out = [];
    const visit = (i, path) => {
      count();
      setCells(path);
      emit('Enter decision state.', [], { index: i, chosen: path.join(', ') || 'empty' });
      if (i === arr.length) {
        out.push(path.slice());
        emit('Publish this subset.', [], { subset: JSON.stringify(path), count: out.length });
        return;
      }
      visit(i + 1, path);
      path.push(arr[i]);
      visit(i + 1, path);
      path.pop();
    };
    visit(0, []);
    result = out;
    emit('All subsets generated once.', [], { count: out.length }, 3);
  }
  if (id === 'kadane') {
    if (!arr.length) bad('Kadane requires a nonempty array.');
    let ending = arr[0],
      best = ending,
      start = 0,
      lo = 0,
      hi = 0;
    emit('Initialize with the first value, not zero.', [0], { ending, best });
    for (let i = 1; i < arr.length; i++) {
      count();
      if (arr[i] > ending + arr[i]) {
        ending = arr[i];
        start = i;
      } else ending += arr[i];
      if (ending > best) {
        best = ending;
        lo = start;
        hi = i;
      }
      emit('Choose restart versus extend; update the best seen.', [i], {
        ending,
        best,
        start,
        bestRange: `${lo}..${hi}`,
      });
    }
    result = { sum: best, left: lo, right: hi };
    emit(
      'Maximum nonempty subarray complete.',
      Array.from({ length: hi - lo + 1 }, (_, i) => lo + i),
      result,
      3,
    );
  }
  if (result === undefined) bad('Algorithm did not produce a result.');
  if (events.length === 1)
    emit('Input has no operations to perform.', [], { result: JSON.stringify(result) }, 3);
  return { version: 1, id, input: arr ?? text, a, b, events, result };
}
export default { modules, trace };

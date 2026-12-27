import { defineLesson, officialAlgoMasterUrl } from '../curriculum-helpers';
import type { DsaLearnLesson } from '../manifest-schema';

/**
 * Phase 5: Graphs, Connectivity & Shortest Paths (Chapters 28–30)
 */
export const CH28_30_LESSONS: readonly DsaLearnLesson[] = [
  // ============================================================================
  // CHAPTER 28 — GRAPHS I: REPRESENTATIONS, DFS, BFS & TOPOLOGICAL SORT
  // ============================================================================
  defineLesson({
    id: 'dsa-ch28-graph-representations',
    slug: 'graph-representations',
    chapterNumber: 28,
    phaseId: '5',
    orderInChapter: 1,
    title: 'Graph Representations & Implicit Grids',
    subtitle:
      'Choose cleanly between edge lists, adjacency lists, adjacency matrices, and implicit 2D grids based on vertex density, edge queries, and directionality.',
    type: 'concept',
    priority: 'core',
    optional: false,
    officialRefUrl: officialAlgoMasterUrl('graph-representations'),
    videoIds: ['video-marker-28-1'],
    diagramIds: ['diagram-ch28-graph-bfs-dfs'],
    labId: 'graph-traversal',
    sections: [
      {
        id: 'ch28-rep-intuition',
        numberLabel: '28.1.1',
        diagramId: 'diagram-ch28-graph-bfs-dfs',
        heading: 'Core Idea: Modeling Vertices, Edges, and Directionality',
        paragraphs: [
          'A graph G = (V, E) models pairwise relationships between V vertices (nodes) connected by E edges. Unlike trees, graphs can contain cycles, disconnected components, self-loops, weighted transitions, and one-way (directed) or two-way (undirected) connections.',
          'Before running DFS, BFS, or Dijkstra, you must pick an in-memory representation that matches how your algorithm queries the graph. An adjacency list stores only existing neighbors per vertex in O(V + E) space, an adjacency matrix stores an O(V^2) lookup grid for O(1) edge existence checks, an edge list stores raw tuples [u, v, w] for sorting or Bellman-Ford, and an implicit grid graph computes neighbors on the fly using 4- or 8-directional offsets.',
        ],
        callouts: [
          {
            kind: 'intuition',
            title: 'Sparse vs. Dense Mental Model',
            body: 'Most interview graphs are sparse (E is close to V, with V up to 10^5). An adjacency matrix on V = 10^5 vertices requires 10^10 cells (40 GB) and explodes immediately, whereas an adjacency list takes just O(V + E) memory.',
          },
        ],
      },
      {
        id: 'ch28-rep-recognize',
        numberLabel: '28.1.2',
        heading: 'When to Choose Each Representation',
        paragraphs: [
          'Inputs rarely arrive in the format your traversal algorithm wants. Interview problems typically provide either an edge list `edges[i] = [u, v]` (or `[u, v, weight]`), a parent/manager pointer array, or a 2D `grid[r][c]`. Convert deliberately at the start of your solution.',
        ],
        bullets: [
          'Edge List `[[u, v, w], ...]`: keep as-is for Kruskal MST (sort edges by weight) or Bellman-Ford (relax all edges V - 1 times); otherwise convert to an adjacency list.',
          'Adjacency List `adj[u]`: a good choice on sparse graphs, where traversal can visit only the neighbors of each vertex.',
          'Adjacency Matrix `mat[u][v]`: choose when V <= 500 and you need O(1) edge existence queries, Floyd-Warshall all-pairs DP, or bitmask DP.',
          'Implicit Grid Graph `grid[r][c]`: never build an explicit `adj` list for a 2D grid! Treat each valid cell `(r, c)` as a vertex and derive its 4 cardinal (or 8 diagonal) neighbors arithmetically.',
          'Directed vs. Undirected rule: directed edge `u -> v` appends only to `adj[u]` (and increments `indegree[v]`). Undirected edge `u -- v` appends `v` to `adj[u]` AND `u` to `adj[v]`.',
        ],
        table: {
          headers: ['Representation', 'Space', 'Check Edge (u, v)', 'Iterate Neighbors of u', 'Best Used For'],
          rows: [
            ['Edge List', 'O(E)', 'O(E)', 'O(E)', 'Kruskal MST, Bellman-Ford, input parsing'],
            ['Adjacency List', 'O(V + E)', 'O(deg(u))', 'O(deg(u))', 'DFS, BFS, Topo Sort, Dijkstra, Prim, Tarjan'],
            ['Adjacency Matrix', 'O(V^2)', 'O(1)', 'O(V)', 'Dense graphs (V <= 500), Floyd-Warshall, Bitmask DP'],
            ['Implicit 2D Grid', 'O(1) extra', 'O(1)', 'O(1) (4 or 8 dirs)', 'Flood fill, islands, shortest grid path, multi-source BFS'],
          ],
        },
      },
      {
        id: 'ch28-rep-worked-trace',
        numberLabel: '28.1.3',
        heading: 'Worked Trace: Converting a Directed Weighted Edge List',
        paragraphs: [
          'Trace how a 4-vertex directed weighted edge list transforms into both an adjacency list with indegree metadata and an adjacency matrix.',
        ],
        workedTrace: {
          title: 'Build Adjacency List, Degrees, and Matrix from Edge List',
          input: 'n = 4, directed edges = [(0, 1, 5), (0, 2, 2), (1, 3, 1), (2, 3, 4)]',
          steps: [
            {
              step: 1,
              state: 'adj = [[], [], [], []], indeg = [0, 0, 0, 0], mat = INF diagonal 0',
              note: 'Allocate n empty neighbor lists, zero indegrees, and 4x4 matrix initialized to INF (0 on main diagonal).',
            },
            {
              step: 2,
              state: 'Process (0, 1, 5): adj[0] = [(1, 5)], indeg[1] = 1, mat[0][1] = 5',
              note: 'Directed edge adds only to source list adj[0] and increments target indegree[1].',
            },
            {
              step: 3,
              state: 'Process (0, 2, 2): adj[0] = [(1, 5), (2, 2)], indeg[2] = 1, mat[0][2] = 2',
              note: 'Vertex 0 now has outdegree 2.',
            },
            {
              step: 4,
              state: 'Process (1, 3, 1) and (2, 3, 4): adj[1]=[(3,1)], adj[2]=[(3,4)], indeg=[0,1,1,2]',
              note: 'Vertex 3 accumulates indegree 2 (from 1 and 2) and outdegree 0 (sink).',
            },
          ],
        },
        labPresetId: 'graph-bfs',
      },
      {
        id: 'ch28-rep-invariant',
        numberLabel: '28.1.4',
        heading: 'Why It Works (Handshaking Invariant & Complexity)',
        paragraphs: [
          'In an undirected graph, every edge `{u, v}` contributes 1 to `deg(u)` and 1 to `deg(v)`, so the sum of all adjacency list lengths equals `2 * E` (Handshaking Lemma). In a directed graph, the sum of outdegrees equals `E` and the sum of indegrees also equals `E`.',
          'Because iterating `for v in adj[u]` across every vertex visits each list entry once, total graph-scan work across all vertices is bounded by `O(V + E)` rather than `O(V * E)`. Do not neglect the `+ V` term: a graph with `10^5` isolated vertices and `0` edges still takes `O(V)` time to allocate and scan.',
        ],
        callouts: [
          {
            kind: 'invariant',
            title: 'Sum of List Lengths = O(E)',
            body: 'Even though an outer loop over V vertices contains an inner loop over adj[u], the total inner-loop executions across the entire traversal equal E (directed) or 2E (undirected), yielding O(V + E) total time.',
          },
        ],
        table: {
          headers: ['Graph Type', 'Sum of Outdegrees', 'Total Adjacency Entries', 'Traversal Time'],
          rows: [
            ['Directed (V vertices, E edges)', 'E', 'E', 'O(V + E)'],
            ['Undirected (V vertices, E edges)', '2E', '2E', 'O(V + E)'],
            ['R x C Grid (4-directional)', '<= 4RC', 'Implicit (0 extra lists)', 'O(R * C)'],
          ],
        },
      },
      {
        id: 'ch28-rep-mistakes',
        numberLabel: '28.1.5',
        heading: 'Common Mistakes & Edge Cases',
        paragraphs: [
          'Representation bugs happen before your traversal even begins: silent disconnected nodes, 1-indexed inputs, parallel edges, and non-integer vertex labels are the top culprits.',
        ],
        bullets: [
          'Forgetting isolated vertices: iterating only over keys present in `edges` skips disconnected nodes `0..n-1`. Always initialize `n` buckets `0..n-1` upfront.',
          '1-indexed vs. 0-indexed node IDs: many problems label vertices `1..n` instead of `0..n-1`. Either allocate size `n + 1` or subtract `1` on read.',
          'Self-loops & parallel edges in adjacency matrices: if two parallel edges `(u, v, 5)` and `(u, v, 2)` exist, overwrite `mat[u][v] = Math.min(mat[u][v], w)` instead of blind assignment.',
          'Directed symmetry bug: adding `adj[v].add(u)` on a directed prerequisite problem silently turns a DAG into a cyclic undirected graph.',
          'String node names (e.g., airports or equations): map each string to an integer ID `0..V-1` or store `Map<String, List<Edge>>`.',
        ],
        callouts: [
          {
            kind: 'warning',
            title: 'Disconnected Components & Empty Edge Lists',
            body: 'A valid graph with n = 5 vertices and edges = [] has 5 components, not 0. Always loop `for (int i = 0; i < n; i++)` over all vertices rather than assuming node 0 reaches everything.',
          },
        ],
      },
      {
        id: 'ch28-rep-implementations',
        numberLabel: '28.1.6',
        heading: 'Reference Implementations (Adjacency List, Degrees & Grid Offsets)',
        paragraphs: [
          'These templates construct directed/undirected weighted adjacency lists with degree tracking and iterate 4-directional implicit grid neighbors safely.',
        ],
        codeBlocks: {
          java: {
            filename: 'GraphRepresentations.java',
            note: 'Reference Java adjacency list builder + implicit grid neighbor helper.',
            code: `import java.util.*;

public class GraphRepresentations {
    static class Edge {
        final int to;
        final int weight;
        Edge(int to, int weight) {
            this.to = to;
            this.weight = weight;
        }
    }

    public static List<List<Edge>> buildAdjacencyList(int n, int[][] edges, boolean directed) {
        List<List<Edge>> adj = new ArrayList<>(n);
        for (int i = 0; i < n; i++) {
            adj.add(new ArrayList<>());
        }
        for (int[] e : edges) {
            int u = e[0], v = e[1], w = e.length > 2 ? e[2] : 1;
            adj.get(u).add(new Edge(v, w));
            if (!directed) {
                adj.get(v).add(new Edge(u, w));
            }
        }
        return adj;
    }

    public static int[] computeIndegrees(int n, int[][] directedEdges) {
        int[] indegree = new int[n];
        for (int[] e : directedEdges) {
            indegree[e[1]]++;
        }
        return indegree;
    }

    public static List<int[]> gridNeighbors4(int[][] grid, int r, int c) {
        int rows = grid.length, cols = grid[0].length;
        int[][] dirs = {{-1, 0}, {1, 0}, {0, -1}, {0, 1}};
        List<int[]> next = new ArrayList<>(4);
        for (int[] d : dirs) {
            int nr = r + d[0], nc = c + d[1];
            if (nr >= 0 && nr < rows && nc >= 0 && nc < cols) {
                next.add(new int[]{nr, nc});
            }
        }
        return next;
    }

    public static void main(String[] args) {
        int[][] edges = {{0, 1, 5}, {0, 2, 2}, {1, 3, 1}, {2, 3, 4}};
        List<List<Edge>> adj = buildAdjacencyList(4, edges, true);
        int[] indeg = computeIndegrees(4, edges);
        System.out.println("Outdegree(0)=" + adj.get(0).size() + ", Indegree(3)=" + indeg[3]); // 2, 2
    }
}`,
          },
          cpp: {
            filename: 'graph_representations.cpp',
            note: 'Reference C++20 weighted adjacency list and 4-direction grid traversal.',
            code: `#include <iostream>
#include <utility>
#include <vector>

using AdjList = std::vector<std::vector<std::pair<int, int>>>;

AdjList buildAdjacencyList(int n, const std::vector<std::vector<int>>& edges, bool directed) {
    AdjList adj(n);
    for (const auto& e : edges) {
        int u = e[0], v = e[1], w = e.size() > 2 ? e[2] : 1;
        adj[u].emplace_back(v, w);
        if (!directed) {
            adj[v].emplace_back(u, w);
        }
    }
    return adj;
}

std::vector<int> computeIndegrees(int n, const std::vector<std::vector<int>>& edges) {
    std::vector<int> indeg(n, 0);
    for (const auto& e : edges) {
        indeg[e[1]]++;
    }
    return indeg;
}

std::vector<std::pair<int, int>> gridNeighbors4(const std::vector<std::vector<int>>& grid, int r, int c) {
    int rows = static_cast<int>(grid.size());
    int cols = static_cast<int>(grid[0].size());
    constexpr int dr[4] = {-1, 1, 0, 0};
    constexpr int dc[4] = {0, 0, -1, 1};
    std::vector<std::pair<int, int>> next;
    for (int k = 0; k < 4; ++k) {
        int nr = r + dr[k], nc = c + dc[k];
        if (nr >= 0 && nr < rows && nc >= 0 && nc < cols) {
            next.emplace_back(nr, nc);
        }
    }
    return next;
}

int main() {
    std::vector<std::vector<int>> edges = {{0, 1, 5}, {0, 2, 2}, {1, 3, 1}, {2, 3, 4}};
    auto adj = buildAdjacencyList(4, edges, true);
    auto indeg = computeIndegrees(4, edges);
    std::cout << "Outdegree(0)=" << adj[0].size() << ", Indegree(3)=" << indeg[3] << "\\n";
}`,
          },
          python: {
            filename: 'graph_representations.py',
            note: 'Concise Python adjacency list and implicit grid helper.',
            code: `def build_adjacency_list(
    n: int, edges: list[list[int]], directed: bool = True
) -> list[list[tuple[int, int]]]:
    adj: list[list[tuple[int, int]]] = [[] for _ in range(n)]
    for e in edges:
        u, v = e[0], e[1]
        w = e[2] if len(e) > 2 else 1
        adj[u].append((v, w))
        if not directed:
            adj[v].append((u, w))
    return adj


def compute_indegrees(n: int, edges: list[list[int]]) -> list[int]:
    indeg = [0] * n
    for _, v, *_ in edges:
        indeg[v] += 1
    return indeg


def grid_neighbors_4(grid: list[list[int]], r: int, c: int) -> list[tuple[int, int]]:
    rows, cols = len(grid), len(grid[0])
    out: list[tuple[int, int]] = []
    for dr, dc in ((-1, 0), (1, 0), (0, -1), (0, 1)):
        nr, nc = r + dr, c + dc
        if 0 <= nr < rows and 0 <= nc < cols:
            out.append((nr, nc))
    return out`,
          },
        },
      },
    ],
    recallQuestions: [
      {
        id: 'rc-ch28-rep-1',
        question: 'Why does an adjacency matrix fail when V = 10^5 and E = 2 * 10^5, even though E is small?',
        hint: 'Consider how many entries a V x V table allocates regardless of E.',
        answer: 'An adjacency matrix always allocates V^2 = 10^10 entries (~40 GB for 32-bit ints) and requires O(V) time just to scan a single vertex’s neighbors.',
        explanation: 'Adjacency lists scale with O(V + E) memory and O(deg(u)) iteration time, making them mandatory for sparse large graphs.',
      },
      {
        id: 'rc-ch28-rep-2',
        question: 'In a 2D grid problem (Number of Islands, Rotting Oranges), should you construct an adjacency list first?',
        answer: 'No. Treat the R x C grid as an implicit graph and compute valid 4- or 8-directional offsets directly in O(1) per step.',
        explanation: 'Building an explicit adjacency list allocates R * C lists and up to 4 * R * C edge records unnecessarily, adding memory pressure and constant-factor overhead.',
      },
      {
        id: 'rc-ch28-rep-3',
        question: 'Why does iterating `for u in 0..V-1` and `for v in adj[u]` run in O(V + E) total time rather than O(V * E)?',
        answer: 'Because the inner loop only visits edges incident to u, and the sum of degrees across all vertices equals E (directed) or 2E (undirected).',
        explanation: 'Each edge appears once (or twice) across all adjacency lists combined, not once per vertex.',
      },
    ],
    revisionPoints: [
      'Default to adjacency list `O(V + E)` for sparse graphs; reserve adjacency matrix `O(V^2)` for dense small graphs (`V <= 500`) or `O(1)` edge checks.',
      'Keep raw edge lists `[u, v, w]` when algorithms sort or iterate globally over edges (Kruskal MST, Bellman-Ford).',
      'Treat 2D matrices as implicit graphs using `dirs = [[-1,0],[1,0],[0,-1],[0,1]]` rather than building explicit neighbor arrays.',
      'Always pre-allocate all `n` vertex slots `0..n-1` so isolated nodes are never dropped.',
    ],
    exerciseGroups: [],
  }),

  defineLesson({
    id: 'dsa-ch28-graph-dfs-and-bfs',
    slug: 'graph-dfs-and-bfs',
    chapterNumber: 28,
    phaseId: '5',
    orderInChapter: 2,
    title: 'Graph DFS, BFS, Multi-Source Waves, Cycles & Bipartite',
    subtitle:
      'Explore connected regions with recursive/iterative DFS, find unweighted shortest hops with single/multi-source BFS, detect undirected vs. directed cycles, and 2-color bipartite graphs.',
    type: 'pattern',
    priority: 'core',
    optional: false,
    officialRefUrl: officialAlgoMasterUrl('graph-dfs-and-bfs'),
    videoIds: ['video-marker-28-2', 'video-marker-28-3'],
    diagramIds: ['diagram-ch28-graph-bfs-dfs'],
    labId: 'graph-traversal',
    sections: [
      {
        id: 'ch28-dfsbfs-intuition',
        numberLabel: '28.2.1',
        heading: 'Core Idea: Depth-First Plunging vs. Breadth-First Ripples',
        paragraphs: [
          'Unlike trees, graphs can revisit the same vertex along multiple paths or loops. On a graph that may contain cycles, track a `visited` (or `dist` / `color`) state per vertex so no node is expanded infinitely.',
          'Depth-First Search (DFS) commits down one branch via the recursion call stack (or an explicit LIFO stack) before backtracking—ideal for flood fill, enumerating components, cloning graphs, and cycle checking. Breadth-First Search (BFS) expands outward in concentric hop layers via a FIFO queue—guaranteeing that the first time any vertex is reached, it is reached in the minimum number of edges.',
        ],
        callouts: [
          {
            kind: 'intuition',
            title: 'Multi-Source BFS Is Just One Virtual Super-Source',
            body: 'When asking for the nearest 0 or rotting time from multiple starting points (e.g., Rotting Oranges, 01 Matrix), seed ALL initial sources into the BFS queue at distance 0 before popping anything. Every layer expands simultaneously like intersecting ripples in a pond.',
          },
        ],
        diagramId: 'diagram-ch28-graph-bfs-dfs',
      },
      {
        id: 'ch28-dfsbfs-recognize',
        numberLabel: '28.2.2',
        heading: 'When to Recognize DFS, BFS, Cycle Modes & 2-Coloring',
        paragraphs: [
          'Read the problem objective carefully: reachability or structural checks accept either DFS or BFS, while minimum unweighted steps demand BFS, and cycle detection splits sharply depending on whether edges are undirected or directed.',
        ],
        bullets: [
          'Connected components / island flood fill / deep clone: DFS (recursive or iterative) or BFS with `visited` tracking.',
          'Shortest path in unweighted graph or grid, word ladder, fewest turns: single-source BFS (or bidirectional BFS when start and target are both known).',
          'Nearest source across all cells / parallel spread over time: multi-source BFS initialized with all sources at `t = 0`.',
          'Undirected cycle detection: track `(node, parent)`—an edge to an already visited neighbor `v != parent` proves a cycle.',
          'Directed cycle detection: 3-color state (`0 = unvisited`, `1 = visiting / on active recursion path`, `2 = completely finished`). Only an edge to a `state == 1` ancestor is a cycle; hitting `state == 2` is a safe cross/forward edge!',
          'Bipartite check / conflict-free 2-grouping: BFS or DFS 2-coloring (`0` vs `1`). Seeing an edge between two same-colored nodes proves an odd cycle exists and the graph is NOT bipartite.',
        ],
        table: {
          headers: ['Problem Pattern', 'Traversal / State', 'Trigger Condition', 'Complexity'],
          rows: [
            ['Shortest unweighted hops', 'Queue BFS + `dist[]`', 'First visit sets `dist[v] = dist[u] + 1`', 'O(V + E)'],
            ['Multi-source minimum distance', 'Queue BFS seeded with all sources', 'Push every source at step 0 with `dist = 0`', 'O(V + E)'],
            ['Undirected cycle', 'DFS `(u, parent)` or BFS `(u, parent)`', '`visited[v] && v != parent`', 'O(V + E)'],
            ['Directed cycle', '3-color DFS (`0, 1, 2`)', 'Neighbor has `color[v] == 1` (active path)', 'O(V + E)'],
            ['Bipartite graph check', '2-color BFS/DFS (`-1, 0, 1`)', 'Neighbor has `color[v] == color[u]`', 'O(V + E)'],
          ],
        },
      },
      {
        id: 'ch28-dfsbfs-worked-trace',
        numberLabel: '28.2.3',
        heading: 'Worked Trace: BFS Shortest Hops vs. DFS on a 5-Node Graph',
        paragraphs: [
          'Trace BFS starting from node `0` on the undirected graph matching our visual diagram (`0-1, 0-2, 1-3, 2-3, 3-4`) to observe how the FIFO queue locks in exact hop distances.',
        ],
        workedTrace: {
          title: 'BFS Shortest Hops from Node 0 on Undirected Graph',
          input: 'n = 5, edges = [(0,1), (0,2), (1,3), (2,3), (3,4)], source = 0',
          steps: [
            {
              step: 1,
              state: 'queue = [0], dist = [0, -1, -1, -1, -1]',
              note: 'Mark source 0 visited immediately upon enqueue with dist[0] = 0.',
            },
            {
              step: 2,
              state: 'pop 0 -> queue = [1, 2], dist = [0, 1, 1, -1, -1]',
              note: 'Discover neighbors 1 and 2 at distance 1.',
            },
            {
              step: 3,
              state: 'pop 1 -> queue = [2, 3], dist = [0, 1, 1, 2, -1]',
              note: 'Neighbor 0 already visited; discover 3 at distance 2 and mark dist[3] = 2 immediately.',
            },
            {
              step: 4,
              state: 'pop 2 -> queue = [3], dist = [0, 1, 1, 2, -1]',
              note: 'Neighbors 0 and 3 are ALREADY marked visited—3 is NOT enqueued a second time!',
            },
            {
              step: 5,
              state: 'pop 3 -> queue = [4] -> pop 4 -> done, dist = [0, 1, 1, 2, 3]',
              note: 'Discover 4 at distance 3. Every vertex received its exact shortest hop distance.',
            },
          ],
        },
        labPresetId: 'graph-bfs',
      },
      {
        id: 'ch28-dfsbfs-invariant',
        numberLabel: '28.2.4',
        heading: 'Why It Works (Queue Monotonicity & 3-Color Invariant)',
        paragraphs: [
          'BFS shortest-hop correctness rests on queue monotonicity: if you mark `visited[v] = true` (or set `dist[v] = dist[u] + 1`) AT ENQUEUE TIME rather than at pop time, the queue always contains nodes with distances `[d, ..., d, d+1, ..., d+1]`. Because every vertex is enqueued at most once and layer `d` completely finishes before layer `d + 1` pops, the very first route reaching `v` must be a shortest path.',
          'Directed cycle detection needs 3 colors because two different valid DAG branches (`0 -> 1 -> 3` and `0 -> 2 -> 3`) converge at `3`. With only a boolean `visited[]`, reaching `3` from `2` looks identical to a cycle! Separating `1 (visiting on current call stack)` from `2 (completely exited)` isolates true back-edges to ancestors.',
        ],
        callouts: [
          {
            kind: 'invariant',
            title: 'Mark Visited on Enqueue (BFS), Not on Pop',
            body: 'If you wait until popping `u` to mark `visited[u] = true`, multiple layer-d nodes sharing neighbor `v` will enqueue `v` multiple times—causing exponential duplicate pushes in dense diamond grids!',
          },
        ],
        table: {
          headers: ['Algorithm', 'Time Complexity', 'Space Complexity', 'Guarantee'],
          rows: [
            ['Recursive DFS', 'O(V + E)', 'O(V) call stack + visited', 'Explores depth-first; beware stack overflow if V > 10^4'],
            ['Iterative DFS', 'O(V + E)', 'O(V) explicit stack', 'Safe for deep linear chains up to V = 10^6'],
            ['Single / Multi-Source BFS', 'O(V + E)', 'O(V) queue + dist', 'Exact unweighted minimum hops'],
            ['3-Color Directed Cycle Check', 'O(V + E)', 'O(V) color array + stack', 'Distinguishes cycles from DAG diamonds'],
            ['2-Color Bipartite Check', 'O(V + E)', 'O(V) color array + queue', 'Detects odd cycles across all components'],
          ],
        },
      },
      {
        id: 'ch28-dfsbfs-mistakes',
        numberLabel: '28.2.5',
        heading: 'Common Mistakes & Edge Cases',
        paragraphs: [
          'Even seasoned engineers trip on marking timing, disconnected components, and directed vs. undirected cycle logic under interview pressure.',
        ],
        bullets: [
          'Marking BFS `visited` upon dequeue instead of enqueue: causes Time Limit Exceeded / Memory Limit Exceeded on grid diamonds because the same cell enters the queue exponentially many times.',
          'Using 2-state `visited` (`boolean`) for directed cycle detection: falsely flags DAG reconvergence (`0->1->3, 0->2->3`) as a cycle.',
          'Running bipartite check or cycle check only from vertex `0`: disconnected components (`1..n-1`) may contain the odd cycle or cycle! Always wrap in `for (int i = 0; i < n; i++) if (unvisited(i)) ...`.',
          'Python recursion limit (`1000`): a chain of `10^5` nodes raises `RecursionError` unless you either use an iterative stack or call `sys.setrecursionlimit`.',
          'Grid mutation hazard: sinking `"1"` -> `"0"` in-place saves space in Number of Islands, but if input must stay immutable or you need distance values, keep a separate `dist` / `visited` matrix.',
        ],
        callouts: [
          {
            kind: 'warning',
            title: 'Never Mutate Input Grid If Original Values Matter Later',
            body: 'In multi-pass grid problems (or when callers keep references to `grid`), overwriting `grid[r][c]` destroys state needed by later checks—use a dedicated `int[][] dist` or `boolean[][] seen` array.',
          },
        ],
      },
      {
        id: 'ch28-dfsbfs-implementations',
        numberLabel: '28.2.6',
        heading: 'Reference Implementations (BFS, Directed Cycle, Bipartite & Multi-Source)',
        paragraphs: [
          'Review how cleanly the three core templates handle multi-source BFS distances, directed 3-color cycle detection, and bipartite 2-coloring across disconnected components.',
        ],
        codeBlocks: {
          java: {
            filename: 'GraphTraversals.java',
            note: 'Reference Java implementations: multi-source grid BFS, 3-color cycle check, and bipartite check.',
            code: `import java.util.*;

public class GraphTraversals {
    // 1. Multi-Source BFS: distance from nearest 0 in binary matrix
    public static int[][] nearestZero(int[][] grid) {
        int m = grid.length, n = grid[0].length;
        int[][] dist = new int[m][n];
        Deque<int[]> q = new ArrayDeque<>();
        for (int r = 0; r < m; r++) {
            for (int c = 0; c < n; c++) {
                if (grid[r][c] == 0) {
                    dist[r][c] = 0;
                    q.offer(new int[]{r, c});
                } else {
                    dist[r][c] = -1;
                }
            }
        }
        int[][] dirs = {{-1, 0}, {1, 0}, {0, -1}, {0, 1}};
        while (!q.isEmpty()) {
            int[] cur = q.poll();
            for (int[] d : dirs) {
                int nr = cur[0] + d[0], nc = cur[1] + d[1];
                if (nr >= 0 && nr < m && nc >= 0 && nc < n && dist[nr][nc] == -1) {
                    dist[nr][nc] = dist[cur[0]][cur[1]] + 1;
                    q.offer(new int[]{nr, nc});
                }
            }
        }
        return dist;
    }

    // 2. Directed 3-Color Cycle Detection (0 = unvisited, 1 = visiting, 2 = done)
    public static boolean hasDirectedCycle(int n, List<List<Integer>> adj) {
        int[] state = new int[n];
        for (int i = 0; i < n; i++) {
            if (state[i] == 0 && dfsCycle(i, adj, state)) return true;
        }
        return false;
    }

    private static boolean dfsCycle(int u, List<List<Integer>> adj, int[] state) {
        state[u] = 1;
        for (int v : adj.get(u)) {
            if (state[v] == 1) return true;
            if (state[v] == 0 && dfsCycle(v, adj, state)) return true;
        }
        state[u] = 2;
        return false;
    }

    // 3. Bipartite 2-Coloring via BFS across all components
    public static boolean isBipartite(int[][] graph) {
        int n = graph.length;
        int[] color = new int[n];
        Arrays.fill(color, -1);
        Deque<Integer> q = new ArrayDeque<>();
        for (int start = 0; start < n; start++) {
            if (color[start] != -1) continue;
            color[start] = 0;
            q.offer(start);
            while (!q.isEmpty()) {
                int u = q.poll();
                for (int v : graph[u]) {
                    if (color[v] == -1) {
                        color[v] = 1 - color[u];
                        q.offer(v);
                    } else if (color[v] == color[u]) {
                        return false;
                    }
                }
            }
        }
        return true;
    }

    public static void main(String[] args) {
        int[][] bipartiteGraph = {{1, 3}, {0, 2}, {1, 3}, {0, 2}};
        System.out.println("Bipartite: " + isBipartite(bipartiteGraph)); // true
    }
}`,
          },
          cpp: {
            filename: 'graph_traversals.cpp',
            note: 'Reference C++20 multi-source BFS, 3-color cycle detection, and bipartite check.',
            code: `#include <iostream>
#include <queue>
#include <utility>
#include <vector>

std::vector<std::vector<int>> nearestZero(const std::vector<std::vector<int>>& grid) {
    int m = static_cast<int>(grid.size()), n = static_cast<int>(grid[0].size());
    std::vector<std::vector<int>> dist(m, std::vector<int>(n, -1));
    std::queue<std::pair<int, int>> q;
    for (int r = 0; r < m; ++r) {
        for (int c = 0; c < n; ++c) {
            if (grid[r][c] == 0) {
                dist[r][c] = 0;
                q.emplace(r, c);
            }
        }
    }
    constexpr int dr[4] = {-1, 1, 0, 0};
    constexpr int dc[4] = {0, 0, -1, 1};
    while (!q.empty()) {
        auto [r, c] = q.front();
        q.pop();
        for (int k = 0; k < 4; ++k) {
            int nr = r + dr[k], nc = c + dc[k];
            if (nr >= 0 && nr < m && nc >= 0 && nc < n && dist[nr][nc] == -1) {
                dist[nr][nc] = dist[r][c] + 1;
                q.emplace(nr, nc);
            }
        }
    }
    return dist;
}

bool dfsCycle(int u, const std::vector<std::vector<int>>& adj, std::vector<int>& state) {
    state[u] = 1;
    for (int v : adj[u]) {
        if (state[v] == 1) return true;
        if (state[v] == 0 && dfsCycle(v, adj, state)) return true;
    }
    state[u] = 2;
    return false;
}

bool hasDirectedCycle(int n, const std::vector<std::vector<int>>& adj) {
    std::vector<int> state(n, 0);
    for (int i = 0; i < n; ++i) {
        if (state[i] == 0 && dfsCycle(i, adj, state)) return true;
    }
    return false;
}

bool isBipartite(const std::vector<std::vector<int>>& graph) {
    int n = static_cast<int>(graph.size());
    std::vector<int> color(n, -1);
    std::queue<int> q;
    for (int start = 0; start < n; ++start) {
        if (color[start] != -1) continue;
        color[start] = 0;
        q.push(start);
        while (!q.empty()) {
            int u = q.front();
            q.pop();
            for (int v : graph[u]) {
                if (color[v] == -1) {
                    color[v] = 1 - color[u];
                    q.push(v);
                } else if (color[v] == color[u]) {
                    return false;
                }
            }
        }
    }
    return true;
}

int main() {
    std::vector<std::vector<int>> g = {{1, 3}, {0, 2}, {1, 3}, {0, 2}};
    std::cout << std::boolalpha << isBipartite(g) << "\\n";
}`,
          },
          python: {
            filename: 'graph_traversals.py',
            note: 'Concise Python implementations with collections.deque.',
            code: `from collections import deque


def nearest_zero(grid: list[list[int]]) -> list[list[int]]:
    m, n = len(grid), len(grid[0])
    dist = [[-1] * n for _ in range(m)]
    q: deque[tuple[int, int]] = deque()
    for r in range(m):
        for c in range(n):
            if grid[r][c] == 0:
                dist[r][c] = 0
                q.append((r, c))

    while q:
        r, c = q.popleft()
        for dr, dc in ((-1, 0), (1, 0), (0, -1), (0, 1)):
            nr, nc = r + dr, c + dc
            if 0 <= nr < m and 0 <= nc < n and dist[nr][nc] == -1:
                dist[nr][nc] = dist[r][c] + 1
                q.append((nr, nc))
    return dist


def has_directed_cycle(n: int, adj: list[list[int]]) -> bool:
    state = [0] * n  # 0=unvisited, 1=visiting, 2=done

    def dfs(u: int) -> bool:
        state[u] = 1
        for v in adj[u]:
            if state[v] == 1 or (state[v] == 0 and dfs(v)):
                return True
        state[u] = 2
        return False

    return any(state[i] == 0 and dfs(i) for i in range(n))


def is_bipartite(graph: list[list[int]]) -> bool:
    color = [-1] * len(graph)
    for start in range(len(graph)):
        if color[start] != -1:
            continue
        color[start] = 0
        q = deque([start])
        while q:
            u = q.popleft()
            for v in graph[u]:
                if color[v] == -1:
                    color[v] = 1 - color[u]
                    q.append(v)
                elif color[v] == color[u]:
                    return False
    return True`,
          },
        },
      },
    ],
    recallQuestions: [
      {
        id: 'rc-ch28-dfsbfs-1',
        question: 'Why must BFS mark a node as visited when ENQUEUEING it rather than when DEQUEUEING it?',
        hint: 'Imagine a grid cell reachable from both its top and left neighbors at the same layer.',
        answer: 'Delaying visited marking until pop allows multiple layer-d nodes to enqueue the same layer-(d+1) neighbor redundantly, causing exponential duplicate work.',
        explanation: 'Marking at enqueue guarantees every vertex enters the queue at most once while preserving exact first-visit shortest distance.',
      },
      {
        id: 'rc-ch28-dfsbfs-2',
        question: 'Why does parent-tracking cycle detection work on undirected graphs but fail on directed graphs?',
        answer: 'In a directed DAG (`0 -> 1 -> 3` and `0 -> 2 -> 3`), `3` can be revisited via a forward/cross edge without any cycle; directed graphs need a 3-color active-path state (`1`).',
        explanation: 'Undirected graphs lack cross edges between finished branches of the same component, whereas directed graphs routinely reconverge on completed nodes.',
      },
      {
        id: 'rc-ch28-dfsbfs-3',
        question: 'What graph property is equivalent to being 2-colorable (bipartite)?',
        answer: 'A graph is bipartite if and only if it contains no odd-length cycles.',
        explanation: 'Every step flips colors 0 <-> 1, so returning to the starting node after an odd number of edges forces two adjacent vertices to share the same color.',
      },
      {
        id: 'rc-ch28-dfsbfs-4',
        question: 'How does Multi-Source BFS avoid running separate O(V + E) searches from every starting cell?',
        answer: 'It pushes all sources into the initial queue simultaneously at distance 0, visiting each node once in O(V + E) total time.',
        explanation: 'Each node is first reached by whichever source lies fewest hops away, identical to adding a virtual super-source connected to all sources.',
      },
    ],
    revisionPoints: [
      'Always mark `visited` / `dist` at enqueue time in BFS; use `dist[v] == -1` as both unvisited flag and distance store.',
      'Use multi-source BFS (seed all initial sources at `t = 0`) for nearest-target or simultaneous-spread problems.',
      'Undirected cycles check `visited[v] && v != parent`; directed cycles require 3 states (`0` unvisited, `1` active on stack, `2` finished).',
      'Wrap both cycle checks and bipartite 2-coloring in an outer loop over all `0..n-1` vertices so disconnected components are never skipped.',
    ],
    exerciseGroups: [],
  }),

  defineLesson({
    id: 'dsa-ch28-topological-sort',
    slug: 'topological-sort',
    chapterNumber: 28,
    phaseId: '5',
    orderInChapter: 3,
    title: "Topological Sort (Kahn's BFS & DFS Postorder)",
    subtitle:
      'Linearize Directed Acyclic Graphs (DAGs) so every directed prerequisite u -> v appears with u strictly before v, and detect impossible dependency cycles.',
    type: 'pattern',
    priority: 'core',
    optional: false,
    officialRefUrl: officialAlgoMasterUrl('topological-sort'),
    videoIds: [],
    diagramIds: ['diagram-ch28-topological-sort'],
    labId: 'graph-traversal',
    sections: [
      {
        id: 'ch28-topo-intuition',
        numberLabel: '28.3.1',
        diagramId: 'diagram-ch28-topological-sort',
        heading: 'Core Idea: Dependency-Free Ordering on a DAG',
        paragraphs: [
          'Whenever tasks, courses, or build targets have directed prerequisites `u -> v` ("finish `u` before starting `v`"), we want a linear ordering `[x_0, x_1, ..., x_{n-1}]` where every directed edge points strictly left-to-right. Such an ordering exists if and only if the directed graph is a Directed Acyclic Graph (DAG).',
          "Two classic O(V + E) algorithms solve topological sort from opposite directions. Kahn's algorithm works forward from roots with `indegree == 0` using a BFS queue, peeling off completed dependencies layer by layer. DFS Postorder works backward from sinks: a vertex `u` finishes and is appended only AFTER all vertices reachable from `u` finish, so reversing the postorder places every `u` before its dependents `v`.",
        ],
        callouts: [
          {
            kind: 'intuition',
            title: "Kahn's Algorithm Gives Cycle Detection & Levels for Free",
            body: 'If a cycle exists, every node inside (or downstream of) the cycle always retains indegree >= 1, so the zero-indegree queue runs dry early. Checking `order.size() == n` simultaneously solves both scheduling and cycle detection!',
          },
        ],
      },
      {
        id: 'ch28-topo-recognize',
        numberLabel: '28.3.2',
        heading: 'When to Recognize Topological Sort',
        paragraphs: [
          'Reach for topological sorting whenever relationships are asymmetric prerequisites, ordering constraints, or DAG dynamic programming transitions where subproblems must be solved in dependency order.',
        ],
        bullets: [
          'Course schedules, package builds, task orchestration (`prerequisites[i] = [course, prereq]` -> edge `prereq -> course`).',
          'Alien Dictionary: adjacent sorted words reveal character precedence edges `c1 -> c2`; find a valid alphabet order or report contradiction.',
          'Parallel semesters / minimum time to complete all courses: Kahn’s BFS naturally groups tasks into parallel waves by layer.',
          'Longest Path or Path Counting in a DAG: relax `dp[v] = max(dp[v], dp[u] + w)` in topological order without worrying about cycles.',
          'Lexicographically smallest topological order: replace Kahn’s FIFO `Queue` with a Min-Heap (`PriorityQueue`).',
        ],
        table: {
          headers: ['Variant', 'Algorithm', 'Cycle Check', 'When Preferred'],
          rows: [
            ["Kahn's BFS", 'Indegree array + Queue', '`emitted.length < V`', 'Cycle detection, parallel layers, DAG DP, min-heap tie-breaking'],
            ['DFS Postorder Reverse', '3-color DFS + postorder list', 'Seeing `state[v] == 1`', 'When you already need recursive subtree state or find eventual safe states'],
            ['Lexicographic Topo Sort', "Kahn's + Min-Heap", '`emitted.length < V`', 'Must pick smallest available ID whenever multiple nodes have `indegree == 0`'],
          ],
        },
      },
      {
        id: 'ch28-topo-worked-trace',
        numberLabel: '28.3.3',
        heading: "Worked Trace: Kahn's Algorithm on a 5-Node DAG",
        paragraphs: [
          'Trace `0 -> 1`, `0 -> 2`, `1 -> 3`, `2 -> 3`, `3 -> 4` (matching our interactive DAG lab) to verify how indegree decrements unlock the next layer.',
        ],
        workedTrace: {
          title: "Kahn's Indegree BFS on 5-Node DAG",
          input: 'n = 5, edges = [(0,1), (0,2), (1,3), (2,3), (3,4)]',
          steps: [
            {
              step: 1,
              state: 'indeg = [0, 1, 1, 2, 1], queue = [0], order = []',
              note: 'Compute incoming edge counts; only node 0 has indegree 0, so seed queue with [0].',
            },
            {
              step: 2,
              state: 'pop 0 -> indeg = [0, 0, 0, 2, 1], queue = [1, 2], order = [0]',
              note: 'Emit 0; decrement indeg[1] and indeg[2] to 0 and enqueue both.',
            },
            {
              step: 3,
              state: 'pop 1 -> indeg = [0, 0, 0, 1, 1], queue = [2], order = [0, 1]',
              note: 'Emit 1; indeg[3] drops from 2 to 1 (still waiting on 2, so 3 is NOT enqueued yet).',
            },
            {
              step: 4,
              state: 'pop 2 -> indeg = [0, 0, 0, 0, 1], queue = [3], order = [0, 1, 2]',
              note: 'Emit 2; indeg[3] hits 0, unlocking node 3.',
            },
            {
              step: 5,
              state: 'pop 3 -> enqueue 4 -> pop 4 -> order = [0, 1, 2, 3, 4]',
              note: 'All 5 nodes emitted (order.length == 5), proving the graph is a valid DAG.',
            },
          ],
        },
        labPresetId: 'kahn-dag',
      },
      {
        id: 'ch28-topo-invariant',
        numberLabel: '28.3.4',
        heading: 'Why It Works (Indegree Invariant & Postorder Proof)',
        paragraphs: [
          "Kahn's algorithm preserves one decisive invariant: every vertex currently in the queue has had ALL of its incoming prerequisites already appended to `order`. Because each vertex enters the queue at most once (exactly when its indegree transitions `1 -> 0`) and each edge is relaxed once, total time is strictly O(V + E).",
          'If a graph has a directed cycle `C`, every node in `C` has at least one incoming edge from inside `C` whose indegree can never hit 0 until another member of `C` is emitted first—an impossibility. Conversely, every finite DAG always has at least one vertex with `indegree == 0` (walk backward along incoming edges until you cannot; since cycles do not exist, the walk stops at a zero-indegree source).',
        ],
        callouts: [
          {
            kind: 'invariant',
            title: 'DFS Postorder Order Reversal',
            body: 'In an acyclic graph, for every edge u -> v, dfs(v) completes completely before dfs(u) returns. Thus `v` precedes `u` in postorder, so reversing postorder places `u` strictly before `v`.',
          },
        ],
        table: {
          headers: ['Approach', 'Time Complexity', 'Space Complexity', 'Notes'],
          rows: [
            ["Kahn's BFS", 'O(V + E)', 'O(V + E)', 'Iterative; easy level counting and cycle check'],
            ['DFS Postorder + 3-Color', 'O(V + E)', 'O(V + E)', 'Must still check `state[v] == 1` for cycles'],
            ['Min-Heap Kahn', 'O((V + E) log V) or O(V log V + E)', 'O(V + E)', 'Yields unique lexicographically smallest valid order'],
          ],
        },
      },
      {
        id: 'ch28-topo-mistakes',
        numberLabel: '28.3.5',
        heading: 'Common Mistakes & Edge Cases',
        paragraphs: [
          'Edge direction reversal and duplicate edges in string-derived graphs account for the majority of failed submissions.',
        ],
        bullets: [
          'Reversing edge direction: in LeetCode Course Schedule `[a, b]` means "`b` is a prerequisite for `a`", which is edge `b -> a` (NOT `a -> b`). Always verify which element has to finish first.',
          'Forgetting duplicate edges when tracking `indegree`: if `(u, v)` is added twice to `adj[u]`, both copies increment `indegree[v]` and both decrement it—actually consistent, UNLESS you deduplicate `adj[u]` into a `Set` without skipping the duplicate `indegree[v]++`!',
          'Alien Dictionary prefix trap: if word `"abc"` appears BEFORE `"ab"` in a supposedly sorted list, no edge fixes it—immediately return `""` (invalid order)!',
          'Returning partial `order` on cycle: if `order.size() != n`, return empty array `[]` instead of the partial prefix.',
        ],
        callouts: [
          {
            kind: 'warning',
            title: 'Topological Orders Are Not Unique',
            body: 'In our 5-node DAG, `[0, 1, 2, 3, 4]` and `[0, 2, 1, 3, 4]` are both valid topological orders. Never assert a single fixed output unless tie-breaking (like a Min-Heap) is specified.',
          },
        ],
      },
      {
        id: 'ch28-topo-implementations',
        numberLabel: '28.3.6',
        heading: "Reference Implementations (Kahn's BFS & DFS Postorder)",
        paragraphs: [
          "Both Kahn's iterative queue method and 3-color DFS postorder reversal run in O(V + E) and return an empty result whenever a cycle prevents full ordering.",
        ],
        codeBlocks: {
          java: {
            filename: 'TopologicalSort.java',
            note: "Reference Java Kahn's BFS and 3-color DFS topological sorting.",
            code: `import java.util.*;

public class TopologicalSort {
    // 1. Kahn's Algorithm (BFS Indegree)
    public static int[] topoSortKahn(int n, int[][] edges) {
        List<List<Integer>> adj = new ArrayList<>(n);
        int[] indeg = new int[n];
        for (int i = 0; i < n; i++) adj.add(new ArrayList<>());
        for (int[] e : edges) {
            adj.get(e[0]).add(e[1]);
            indeg[e[1]]++;
        }

        Deque<Integer> q = new ArrayDeque<>();
        for (int i = 0; i < n; i++) {
            if (indeg[i] == 0) q.offer(i);
        }

        int[] order = new int[n];
        int idx = 0;
        while (!q.isEmpty()) {
            int u = q.poll();
            order[idx++] = u;
            for (int v : adj.get(u)) {
                if (--indeg[v] == 0) {
                    q.offer(v);
                }
            }
        }
        return idx == n ? order : new int[0];
    }

    // 2. DFS Postorder Reversal with 3-Color Cycle Check
    public static int[] topoSortDfs(int n, int[][] edges) {
        List<List<Integer>> adj = new ArrayList<>(n);
        for (int i = 0; i < n; i++) adj.add(new ArrayList<>());
        for (int[] e : edges) adj.get(e[0]).add(e[1]);

        int[] state = new int[n]; // 0=unvisited, 1=visiting, 2=done
        List<Integer> post = new ArrayList<>(n);
        for (int i = 0; i < n; i++) {
            if (state[i] == 0 && !dfs(i, adj, state, post)) {
                return new int[0];
            }
        }
        Collections.reverse(post);
        return post.stream().mapToInt(Integer::intValue).toArray();
    }

    private static boolean dfs(int u, List<List<Integer>> adj, int[] state, List<Integer> post) {
        state[u] = 1;
        for (int v : adj.get(u)) {
            if (state[v] == 1) return false;
            if (state[v] == 0 && !dfs(v, adj, state, post)) return false;
        }
        state[u] = 2;
        post.add(u);
        return true;
    }

    public static void main(String[] args) {
        int[][] edges = {{0, 1}, {0, 2}, {1, 3}, {2, 3}, {3, 4}};
        System.out.println(Arrays.toString(topoSortKahn(5, edges))); // [0, 1, 2, 3, 4]
    }
}`,
          },
          cpp: {
            filename: 'topological_sort.cpp',
            note: "Reference C++20 Kahn's BFS and DFS postorder topological sort.",
            code: `#include <algorithm>
#include <iostream>
#include <queue>
#include <utility>
#include <vector>

std::vector<int> topoSortKahn(int n, const std::vector<std::pair<int, int>>& edges) {
    std::vector<std::vector<int>> adj(n);
    std::vector<int> indeg(n, 0);
    for (auto [u, v] : edges) {
        adj[u].push_back(v);
        indeg[v]++;
    }
    std::queue<int> q;
    for (int i = 0; i < n; ++i) {
        if (indeg[i] == 0) q.push(i);
    }
    std::vector<int> order;
    order.reserve(n);
    while (!q.empty()) {
        int u = q.front();
        q.pop();
        order.push_back(u);
        for (int v : adj[u]) {
            if (--indeg[v] == 0) q.push(v);
        }
    }
    if (static_cast<int>(order.size()) != n) return {};
    return order;
}

bool dfsPost(int u, const std::vector<std::vector<int>>& adj, std::vector<int>& state, std::vector<int>& post) {
    state[u] = 1;
    for (int v : adj[u]) {
        if (state[v] == 1) return false;
        if (state[v] == 0 && !dfsPost(v, adj, state, post)) return false;
    }
    state[u] = 2;
    post.push_back(u);
    return true;
}

std::vector<int> topoSortDfs(int n, const std::vector<std::pair<int, int>>& edges) {
    std::vector<std::vector<int>> adj(n);
    for (auto [u, v] : edges) adj[u].push_back(v);
    std::vector<int> state(n, 0), post;
    for (int i = 0; i < n; ++i) {
        if (state[i] == 0 && !dfsPost(i, adj, state, post)) return {};
    }
    std::reverse(post.begin(), post.end());
    return post;
}

int main() {
    auto order = topoSortKahn(5, {{0, 1}, {0, 2}, {1, 3}, {2, 3}, {3, 4}});
    for (int x : order) std::cout << x << " ";
    std::cout << "\\n";
}`,
          },
          python: {
            filename: 'topological_sort.py',
            note: "Concise Python Kahn's BFS and DFS topological sort.",
            code: `from collections import deque


def topo_sort_kahn(n: int, edges: list[tuple[int, int]]) -> list[int]:
    adj: list[list[int]] = [[] for _ in range(n)]
    indeg = [0] * n
    for u, v in edges:
        adj[u].append(v)
        indeg[v] += 1

    q = deque(i for i in range(n) if indeg[i] == 0)
    order: list[int] = []
    while q:
        u = q.popleft()
        order.append(u)
        for v in adj[u]:
            indeg[v] -= 1
            if indeg[v] == 0:
                q.append(v)
    return order if len(order) == n else []


def topo_sort_dfs(n: int, edges: list[tuple[int, int]]) -> list[int]:
    adj: list[list[int]] = [[] for _ in range(n)]
    for u, v in edges:
        adj[u].append(v)

    state = [0] * n
    post: list[int] = []

    def dfs(u: int) -> bool:
        state[u] = 1
        for v in adj[u]:
            if state[v] == 1 or (state[v] == 0 and not dfs(v)):
                return False
        state[u] = 2
        post.append(u)
        return True

    for i in range(n):
        if state[i] == 0 and not dfs(i):
            return []
    return post[::-1]`,
          },
        },
      },
    ],
    recallQuestions: [
      {
        id: 'rc-ch28-topo-1',
        question: "How does Kahn's algorithm prove a directed graph contains a cycle without explicitly maintaining a recursion stack?",
        hint: 'Look at the final length of the emitted topological order.',
        answer: 'If `order.length < n` when the zero-indegree queue empties, at least one cycle blocked the remaining nodes from ever reaching `indegree == 0`.',
        explanation: 'Every vertex on a directed cycle depends on its predecessor in the cycle, so none can reach zero indegree.',
      },
      {
        id: 'rc-ch28-topo-2',
        question: 'In DFS topological sort, why must we REVERSE the postorder list instead of returning postorder directly?',
        answer: 'In postorder, a node `u` is appended AFTER all its descendants `v` finish, meaning `v` appears before `u`; reversing puts prerequisite `u` before dependent `v`.',
        explanation: 'Without reversal, you get reverse topological order (sinks first, sources last).',
      },
      {
        id: 'rc-ch28-topo-3',
        question: 'How do you modify Kahn’s algorithm to produce the lexicographically smallest valid topological ordering?',
        answer: 'Replace the FIFO Queue with a Min-Heap (PriorityQueue) so among all currently ready nodes (`indegree == 0`), the smallest ID always pops next.',
        explanation: 'Runtime shifts cleanly from O(V + E) to O((V + E) log V) while preserving exact correctness.',
      },
    ],
    revisionPoints: [
      'Topological ordering exists if and only if a directed graph is a DAG (zero directed cycles).',
      "Kahn's BFS processes `indegree == 0` nodes incrementally and verifies `emitted == V` to catch cycles.",
      'DFS topological sort checks `state == 1` for cycles and reverses the postorder output.',
      'Use a Min-Heap in Kahn’s algorithm for lexicographically smallest order, or count BFS waves for minimum parallel rounds.',
    ],
    exerciseGroups: [],
  }),

  // ============================================================================
  // CHAPTER 29 — GRAPHS II: UNION-FIND, SHORTEST PATHS & MST
  // ============================================================================
  defineLesson({
    id: 'dsa-ch29-union-find',
    slug: 'union-find',
    chapterNumber: 29,
    phaseId: '5',
    orderInChapter: 1,
    title: 'Union-Find (Disjoint Set Union)',
    subtitle:
      'Maintain dynamic connected components and detect redundant cycle-forming edges in nearly O(1) amortized time using Path Compression and Union by Size/Rank.',
    type: 'concept',
    priority: 'core',
    optional: false,
    officialRefUrl: officialAlgoMasterUrl('union-find'),
    videoIds: ['video-marker-29-1'],
    diagramIds: ['diagram-ch29-union-find'],
    labId: 'union-find',
    sections: [
      {
        id: 'ch29-dsu-intuition',
        numberLabel: '29.1.1',
        heading: 'Core Idea: Dynamic Equivalence Classes Without Full Graph Scans',
        paragraphs: [
          'Suppose edges arrive one by one and you are repeatedly asked two questions: "Are nodes `u` and `v` currently in the same component?" and "Merge the components containing `u` and `v`." Re-running DFS or BFS after every new edge would cost O(V + E) per query.',
          'Disjoint Set Union (DSU), or Union-Find, represents each connected component as a rooted tree stored in a flat `parent[]` array where the root satisfies `parent[r] == r`. Two optimizations make every `find` and `union` practically constant time: Union by Rank/Size (attach the shallower/smaller tree under the deeper/larger root) and Path Compression (flatten every visited node directly to the root during `find`).',
        ],
        callouts: [
          {
            kind: 'intuition',
            title: 'Flattening Trees on Read',
            body: 'Path compression turns a tall chain 5 -> 3 -> 1 into a 1-hop star where 5 and 3 both point straight to root 1. Future queries along that chain pay O(1)!',
          },
        ],
        diagramId: 'diagram-ch29-union-find',
      },
      {
        id: 'ch29-dsu-recognize',
        numberLabel: '29.1.2',
        heading: 'When to Recognize Union-Find',
        paragraphs: [
          'Reach for DSU whenever components only MERGE over time (dynamic connectivity, undirected cycles, or equivalence relations) rather than splitting apart.',
        ],
        bullets: [
          'Count connected components dynamically as edges arrive (Number of Provinces, Accounts Merge, Earliest Moment Everyone Becomes Friends).',
          'Undirected cycle / redundant connection check: if `find(u) == find(v)` BEFORE uniting `(u, v)`, that edge closes a cycle.',
          'Kruskal Minimum Spanning Tree: greedily add cheapest sorted edges that do not form a cycle.',
          'Grid connectivity with incremental land additions (Number of Islands II) or reverse offline deletion (remove walls/bricks backward as unions!).',
          'Weighted DSU (`weight[x]` storing ratio/parity to parent): handles Evaluate Division (`a / b = k`) or relative differences cleanly.',
        ],
        table: {
          headers: ['Optimization Level', 'Find / Union Time', 'Extra Space', 'Max Safe N'],
          rows: [
            ['Naive `parent[ru] = rv` (no rank, no compress)', 'O(n) worst-case chain', 'O(n)', 'Tiny inputs only'],
            ['Union by Rank or Size alone', 'O(log n) worst-case', 'O(n)', 'Up to 10^6'],
            ['Path Compression + Union by Rank/Size', 'O(alpha(n)) amortized (~<= 4 ops)', 'O(n)', '10^6+ effortlessly'],
          ],
        },
      },
      {
        id: 'ch29-dsu-worked-trace',
        numberLabel: '29.1.3',
        heading: 'Worked Trace: Merging 5 Nodes & Catching a Redundant Edge',
        paragraphs: [
          'Trace `union(0,1)`, `union(1,2)`, `union(3,4)`, `union(2,4)`, and redundant edge `(1, 4)` on 5 singleton nodes (matching our Union-Find visual lab).',
        ],
        workedTrace: {
          title: 'DSU with Union by Rank & Path Compression (n = 5)',
          input: 'n = 5, pairs = [(0,1), (1,2), (3,4), (2,4), (1,4)]',
          steps: [
            {
              step: 1,
              state: 'parent = [0, 1, 2, 3, 4], rank = [0, 0, 0, 0, 0], components = 5',
              note: 'Every node starts as its own root with rank 0.',
            },
            {
              step: 2,
              state: 'union(0, 1): parent = [0, 0, 2, 3, 4], rank = [1, 0, 0, 0, 0], components = 4',
              note: 'Equal rank 0: attach 1 under 0 and increment rank[0] to 1.',
            },
            {
              step: 3,
              state: 'union(1, 2): find(1)=0 (r=1), find(2)=2 (r=0) -> parent=[0,0,0,3,4], comp=3',
              note: 'Smaller rank 2 attaches under larger rank root 0; rank[0] stays 1.',
            },
            {
              step: 4,
              state: 'union(3, 4): parent = [0, 0, 0, 3, 3], rank = [1, 0, 0, 1, 0], comp = 2',
              note: 'Nodes 3 and 4 merge into root 3 with rank 1.',
            },
            {
              step: 5,
              state: 'union(2, 4): find(2)=0 (r=1), find(4)=3 (r=1) -> parent[3]=0, rank[0]=2, comp=1',
              note: 'Equal rank 1 roots merge under 0; rank[0] bumps to 2 and all 5 nodes form 1 component.',
            },
            {
              step: 6,
              state: 'union(1, 4): find(1)=0, find(4)=0 (compresses parent[4]=0) -> return false',
              note: 'Roots match! Path compression flattens 4 -> 0 directly and union returns false (cycle detected).',
            },
          ],
        },
        labPresetId: 'dsu-cycle-check',
      },
      {
        id: 'ch29-dsu-invariant',
        numberLabel: '29.1.4',
        heading: 'Why It Works (Inverse Ackermann Amortized Bound)',
        paragraphs: [
          'Without Union by Rank/Size, chaining `union(0,1), union(1,2), ...` in the wrong direction creates a linear linked list of height `n`, causing `O(n)` per `find`. By always attaching the smaller tree under the larger tree, tree height cannot exceed `log2(n)` even before path compression.',
          'Adding Path Compression (`parent[x] = find(parent[x])`) amortizes any deep traversal by wiring every node along the path directly to the root. Tarjan proved that combining both yields `O(alpha(n))` amortized time per operation, where `alpha(n)` is the inverse Ackermann function—at most `4` for every `n` smaller than the number of atoms in the observable universe.',
        ],
        callouts: [
          {
            kind: 'invariant',
            title: 'Two-Rule Completeness',
            body: 'Always pair Path Compression with Union by Size or Rank. Size (`size[ra] >= size[rb]`) also gives you exact component cardinality in O(1) whenever a problem asks for the largest component.',
          },
        ],
        table: {
          headers: ['Operation', 'Amortized Time', 'Worst-Case Single Op', 'Space'],
          rows: [
            ['Initialize(n)', 'O(n)', 'O(n)', 'O(n)'],
            ['find(x)', 'O(alpha(n)) ~ O(1)', 'O(log n)', 'O(1) iterative / O(alpha(n)) stack'],
            ['union(a, b)', 'O(alpha(n)) ~ O(1)', 'O(log n)', 'O(1)'],
            ['connected(a, b)', 'O(alpha(n)) ~ O(1)', 'O(log n)', 'O(1)'],
          ],
        },
      },
      {
        id: 'ch29-dsu-mistakes',
        numberLabel: '29.1.5',
        heading: 'Common Mistakes & Edge Cases',
        paragraphs: [
          'DSU code is short, so subtle bugs usually come from reading `parent[x]` directly instead of calling `find(x)` or applying DSU to directed graphs.',
        ],
        bullets: [
          'Reading `parent[x]` directly after merges: `parent[x]` can be stale until `find(x)` runs! Always compare `find(a) == find(b)` or count roots via `find(i) == i`.',
          'Decrementing `components` even when `ru == rv`: only decrement `components` inside the `if (ru != rv)` branch.',
          'Using standard DSU for directed cycles: `A -> B`, `A -> C`, `B -> C` has no directed cycle, yet DSU treats edges as undirected and reports a cycle on `(B, C)`.',
          'Forgetting iterative path halving for extreme `n`: recursive `find` is safe with union by rank (`depth <= log2(n) <= 30`), though iterative path halving avoids recursion frames altogether.',
          'Edge deletion queries: standard DSU cannot split components on deletion. Reverse the query timeline offline so deletions become unions!',
        ],
        callouts: [
          {
            kind: 'warning',
            title: 'Never Compare parent[u] == parent[v] Directly',
            body: 'Even with path compression, `parent[u]` only updates when `find(u)` is invoked after a root merge. Checking `parent[u] == parent[v]` instead of `find(u) == find(v)` silently returns false negatives.',
          },
        ],
      },
      {
        id: 'ch29-dsu-implementations',
        numberLabel: '29.1.6',
        heading: 'Reference Implementations (Union by Size + Path Compression)',
        paragraphs: [
          'Union by Size tracks exact component sizes directly in `size[root]`, giving both `O(alpha(n))` complexity and `O(1)` component-size queries.',
        ],
        codeBlocks: {
          java: {
            filename: 'DisjointSetUnion.java',
            note: 'Reference Java DSU with path compression, union by size, and component count.',
            code: `public class DisjointSetUnion {
    private final int[] parent;
    private final int[] size;
    private int components;

    public DisjointSetUnion(int n) {
        parent = new int[n];
        size = new int[n];
        components = n;
        for (int i = 0; i < n; i++) {
            parent[i] = i;
            size[i] = 1;
        }
    }

    public int find(int x) {
        while (parent[x] != x) {
            parent[x] = parent[parent[x]]; // Path halving
            x = parent[x];
        }
        return x;
    }

    public boolean union(int a, int b) {
        int ra = find(a);
        int rb = find(b);
        if (ra == rb) return false; // Already connected (redundant / cycle)
        if (size[ra] < size[rb]) {
            int tmp = ra;
            ra = rb;
            rb = tmp;
        }
        parent[rb] = ra;
        size[ra] += size[rb];
        components--;
        return true;
    }

    public int componentCount() {
        return components;
    }

    public int componentSize(int x) {
        return size[find(x)];
    }

    public static void main(String[] args) {
        DisjointSetUnion dsu = new DisjointSetUnion(5);
        int[][] pairs = {{0, 1}, {1, 2}, {3, 4}, {2, 4}, {1, 4}};
        for (int[] p : pairs) {
            boolean merged = dsu.union(p[0], p[1]);
            System.out.println("union(" + p[0] + "," + p[1] + ")=" + merged + ", comps=" + dsu.componentCount());
        }
    }
}`,
          },
          cpp: {
            filename: 'disjoint_set_union.cpp',
            note: 'Reference C++20 DSU with iterative path compression and union by size.',
            code: `#include <iostream>
#include <numeric>
#include <utility>
#include <vector>

class DisjointSetUnion {
public:
    explicit DisjointSetUnion(int n) : parent_(n), size_(n, 1), components_(n) {
        std::iota(parent_.begin(), parent_.end(), 0);
    }

    int find(int x) {
        while (parent_[x] != x) {
            parent_[x] = parent_[parent_[x]];
            x = parent_[x];
        }
        return x;
    }

    bool unite(int a, int b) {
        int ra = find(a), rb = find(b);
        if (ra == rb) return false;
        if (size_[ra] < size_[rb]) std::swap(ra, rb);
        parent_[rb] = ra;
        size_[ra] += size_[rb];
        --components_;
        return true;
    }

    int components() const { return components_; }
    int componentSize(int x) { return size_[find(x)]; }

private:
    std::vector<int> parent_;
    std::vector<int> size_;
    int components_;
};

int main() {
    DisjointSetUnion dsu(5);
    for (auto [u, v] : std::vector<std::pair<int, int>>{{0, 1}, {1, 2}, {3, 4}, {2, 4}, {1, 4}}) {
        bool ok = dsu.unite(u, v);
        std::cout << "unite(" << u << "," << v << ")=" << std::boolalpha << ok
                  << ", comps=" << dsu.components() << "\\n";
    }
}`,
          },
          python: {
            filename: 'disjoint_set_union.py',
            note: 'Concise Python DSU class.',
            code: `class DisjointSetUnion:
    def __init__(self, n: int) -> None:
        self.parent = list(range(n))
        self.size = [1] * n
        self.components = n

    def find(self, x: int) -> int:
        while self.parent[x] != x:
            self.parent[x] = self.parent[self.parent[x]]
            x = self.parent[x]
        return x

    def union(self, a: int, b: int) -> bool:
        ra, rb = self.find(a), self.find(b)
        if ra == rb:
            return False
        if self.size[ra] < self.size[rb]:
            ra, rb = rb, ra
        self.parent[rb] = ra
        self.size[ra] += self.size[rb]
        self.components -= 1
        return True`,
          },
        },
      },
    ],
    recallQuestions: [
      {
        id: 'rc-ch29-dsu-1',
        question: 'Why must you combine Path Compression with Union by Size/Rank instead of relying on only one?',
        answer: 'Union by Rank guarantees worst-case O(log n) height, and adding Path Compression flattens queried chains to achieve O(alpha(n)) amortized time per operation.',
        explanation: 'Without union by rank/size, bad merge orders still take O(log n) amortized even with path compression; combining both reaches inverse-Ackermann efficiency.',
      },
      {
        id: 'rc-ch29-dsu-2',
        question: 'When adding edges to an undirected graph, how does DSU report a cycle in O(alpha(n))?',
        answer: 'If `find(u) == find(v)` before merging, `u` and `v` already share a path, so adding `(u, v)` closes a cycle.',
        explanation: 'Inside `union(u, v)`, returning `false` immediately identifies the exact redundant edge.',
      },
      {
        id: 'rc-ch29-dsu-3',
        question: 'Why can you NOT use standard undirected DSU to detect cycles in a directed graph?',
        answer: 'Directed reconvergent edges like `0 -> 1 -> 2` and `0 -> 2` form a valid DAG diamond, not a directed cycle, but undirected DSU sees `(0, 2)` as a loop.',
        explanation: 'Use 3-color DFS or Kahn’s topological sort for directed cycle detection.',
      },
    ],
    revisionPoints: [
      'DSU tracks dynamic equivalence classes with `find` (path compression/halving) and `union` (by size or rank) in `O(alpha(n))` amortized time.',
      'Return `false` when `find(a) == find(b)`—ideal for redundant edge detection and Kruskal’s MST.',
      'Always call `find(x)` instead of inspecting `parent[x]` directly.',
      'Reverse edge-deletion problems offline so dynamic splits become standard DSU merges.',
    ],
    exerciseGroups: [],
  }),

  defineLesson({
    id: 'dsa-ch29-shortest-paths',
    slug: 'shortest-paths-dijkstra-bellman-ford',
    chapterNumber: 29,
    phaseId: '5',
    orderInChapter: 2,
    title: 'Shortest Paths: Dijkstra, 0-1 BFS & Bellman-Ford',
    subtitle:
      'Pick the right single-source shortest path engine based on edge weights: 0/1 deque BFS, non-negative min-heap Dijkstra, or negative-weight Bellman-Ford.',
    type: 'pattern',
    priority: 'core',
    optional: false,
    officialRefUrl: officialAlgoMasterUrl('shortest-paths-dijkstra-bellman-ford'),
    videoIds: [],
    diagramIds: ['diagram-ch29-shortest-paths'],
    labId: 'shortest-path',
    sections: [
      {
        id: 'ch29-sp-intuition',
        numberLabel: '29.2.1',
        diagramId: 'diagram-ch29-shortest-paths',
        heading: 'Core Idea: Weighted Edge Relaxation & Optimal Selection Order',
        paragraphs: [
          'Standard BFS assumes every edge costs 1, so hop count equals path cost. Once edges carry arbitrary weights `w(u, v)`, a 3-hop path of total weight `4` can beat a 1-hop direct edge of weight `10`. Every weighted shortest-path algorithm maintains tentative distances `dist[v]` initialized to `INF` (`dist[source] = 0`) and applies edge relaxation: if `dist[u] + w < dist[v]`, update `dist[v] = dist[u] + w`.',
          'Shortest-path algorithms use different rules for choosing edges to relax and deciding when a distance is final. When weights are `0` or `1`, a deque (`0-1 BFS`) pushes `0`-cost transitions to the front and `1`-cost transitions to the back in `O(V + E)`. When all weights are non-negative (`w >= 0`), Dijkstra pops the globally smallest tentative vertex from a min-heap in `O(E log V)`. When negative weights exist, Bellman-Ford relaxes ALL `E` edges up to `V - 1` rounds and checks a `V`-th round for negative cycles.',
        ],
        callouts: [
          {
            kind: 'intuition',
            title: 'Lazy Deletion Beats Decrease-Key in Interviews',
            body: 'Standard Java, C++, and Python heaps lack an O(log V) `decreaseKey` operation. Instead, push duplicate `(newDist, v)` pairs whenever an edge relaxes, and discard stale popped entries immediately with `if (d > dist[u]) continue;`.',
          },
        ],
      },
      {
        id: 'ch29-sp-recognize',
        numberLabel: '29.2.2',
        heading: 'When to Choose BFS vs. 0-1 BFS vs. Dijkstra vs. Bellman-Ford',
        paragraphs: [
          'Inspect the edge weights and any path-length caps (such as "at most K stops") before selecting your algorithm.',
        ],
        bullets: [
          'All weights equal (1): plain Queue BFS in `O(V + E)`.',
          'Weights strictly `{0, 1}` (e.g., free moves vs. 1 direction flip in a grid): `0-1` BFS with a Deque in `O(V + E)`.',
          'All weights non-negative (`w >= 0`): Dijkstra with Min-Heap in `O((V + E) log V)` (Network Delay Time, Path With Minimum Effort, Swim in Rising Water).',
          'Negative edge weights or negative-cycle detection: Bellman-Ford in `O(V * E)` (or SPFA).',
          'At most K edges / K stops (Cheapest Flights Within K Stops): run `K + 1` Bellman-Ford passes copying `prevDist` per round—OR state-expanded Dijkstra `(cost, node, stops)`!',
        ],
        table: {
          headers: ['Algorithm', 'Allowed Weights', 'Time Complexity', 'Space', 'Detects Negative Cycle?'],
          rows: [
            ['BFS', 'Unweighted (`w = 1`)', 'O(V + E)', 'O(V)', 'No'],
            ['0-1 BFS (Deque)', '`w in {0, 1}`', 'O(V + E)', 'O(V)', 'No'],
            ['Dijkstra (Min-Heap)', '`w >= 0` (Non-negative)', 'O((V + E) log V)', 'O(V + E)', 'Fails on negative edges'],
            ['Bellman-Ford', 'Any real weights (`w < 0` OK)', 'O(V * E)', 'O(V)', 'Yes (`V`-th relaxation check)'],
            ['DAG Shortest Path', 'Any weights on a DAG', 'O(V + E)', 'O(V + E)', 'Acyclic by definition'],
          ],
        },
      },
      {
        id: 'ch29-sp-worked-trace',
        numberLabel: '29.2.3',
        heading: "Worked Trace: Lazy Min-Heap Dijkstra on a 5-Node Graph",
        paragraphs: [
          'Trace Dijkstra from source `0` on the directed weighted graph `(0->1:4), (0->2:1), (2->1:2), (1->3:1), (2->3:5), (3->4:3), (1->4:7)` (matching the Shortest Path lab).',
        ],
        workedTrace: {
          title: 'Dijkstra Priority Queue Relaxation from Node 0',
          input: 'n = 5, edges = [(0,1,4), (0,2,1), (2,1,2), (1,3,1), (2,3,5), (3,4,3), (1,4,7)], source = 0',
          steps: [
            {
              step: 1,
              state: 'dist = [0, ∞, ∞, ∞, ∞], pq = [(0, 0)]',
              note: 'Seed source 0 at distance 0.',
            },
            {
              step: 2,
              state: 'pop (0, 0) -> relax 0->1 (4), 0->2 (1) -> dist = [0, 4, 1, ∞, ∞], pq = [(1, 2), (4, 1)]',
              note: 'Both outgoing neighbors of 0 enter the min-heap.',
            },
            {
              step: 3,
              state: 'pop (1, 2) -> relax 2->1 (1+2=3 < 4!), 2->3 (1+5=6) -> dist = [0, 3, 1, 6, ∞]',
              note: 'Path 0->2->1 beats 0->1! Push (3, 1) onto pq; older (4, 1) remains lazily inside pq.',
            },
            {
              step: 4,
              state: 'pop (3, 1) -> relax 1->3 (3+1=4 < 6!), 1->4 (3+7=10) -> dist = [0, 3, 1, 4, 10]',
              note: 'Node 1 settles at 3 and tightens node 3 to 4; stale (4, 1) will later be skipped.',
            },
            {
              step: 5,
              state: 'pop (4, 1) SKIPPED (4 > dist[1]=3); pop (4, 3) -> relax 3->4 (4+3=7 < 10!) -> dist=[0,3,1,4,7]',
              note: 'Lazy guard discards stale (4, 1). Node 3 settles at 4 and lowers node 4 to 7.',
            },
          ],
        },
        labPresetId: 'dijkstra-5-node',
      },
      {
        id: 'ch29-sp-invariant',
        numberLabel: '29.2.4',
        heading: 'Why It Works (Greedy Finalization vs. K-Edge DP)',
        paragraphs: [
          'Dijkstra relies on one crucial assumption: edge weights are non-negative (`w >= 0`). When `u` pops with the smallest tentative distance `d` in the min-heap, any alternative path from `source` to `u` passing through another unsettled vertex `x` must pay `dist[x] >= d` first, followed by non-negative remaining edges (`>= 0`), so it can never beat `d`. If even one negative edge existed downstream of `x`, `dist[x] + (-10)` could beat `d` AFTER `u` was already marked settled!',
          'Bellman-Ford makes no greedy assumption—it acts as dynamic programming over edge count `k`. After `k` complete sweeps over all `E` edges, every `dist[v]` is <= the shortest path from `source` to `v` using at most `k` edges. Since any simple path on `V` vertices has at most `V - 1` edges, if the `V`-th sweep still lowers any `dist[v]`, a reachable negative cycle must exist.',
        ],
        callouts: [
          {
            kind: 'invariant',
            title: '0-1 BFS Deque Invariant',
            body: 'In 0-1 BFS, pushing +0 neighbors to `push_front` and +1 neighbors to `push_back` preserves the exact same `[d, ..., d, d+1, ..., d+1]` monotonicity as Dijkstra, eliminating the O(log V) heap factor.',
          },
        ],
        table: {
          headers: ['Failure Case', 'What Breaks', 'Correct Fix'],
          rows: [
            ['Negative edge weight', 'Dijkstra finalizes node too early', 'Use Bellman-Ford (`O(V * E)`)'],
            ['Missing `if (d > dist[u]) continue;`', 'Re-relaxes stale heap entries -> `O(E^2)` worst case', 'Always skip stale PQ pops'],
            ['At-most-K stops chaining in 1 pass', 'Bellman-Ford cascades >1 edge inside 1 round', 'Relax against `prevDist` snapshot each round'],
          ],
        },
      },
      {
        id: 'ch29-sp-mistakes',
        numberLabel: '29.2.5',
        heading: 'Common Mistakes & Edge Cases',
        paragraphs: [
          'Overflowing `INF + w` when `w < 0` and forgetting to check `dist[u] != INF` in Bellman-Ford cause subtle wrong answers.',
        ],
        bullets: [
          'Omitting `if (d > dist[u]) continue;` in lazy Dijkstra: stale heap items re-scan adjacency lists of high-degree hubs and trigger Time Limit Exceeded.',
          'Adding weights to `Integer.MAX_VALUE` (`INF`): `INF + w` overflows to a negative integer! Use `Long.MAX_VALUE / 4` (or check `dist[u] != INF` before relaxing).',
          'Using a boolean `visited[]` wrong in Dijkstra: mark visited ONLY on POP (or rely purely on `d > dist[u]`), NEVER on push like unweighted BFS, because a shorter path can arrive later before `u` is popped!',
          'Relaxing from unreachable vertices in Bellman-Ford: if `dist[u] == INF` and edge `(u, v, -5)` relaxes `INF - 5 < INF`, unreachable negative edges leak false paths. Guard with `if (dist[u] != INF)`.',
          'Cheapest Flights Within K Stops trap: standard Bellman-Ford updates `dist` in-place, letting paths advance multiple hops within one iteration. Copy `prev = dist.clone()` at the start of each stop round.',
        ],
        callouts: [
          {
            kind: 'warning',
            title: 'Never Mark Dijkstra Visited at Push Time',
            body: 'In our worked trace, edge `0 -> 1 (4)` pushed node `1` first, then `0 -> 2 -> 1 (3)` found a shorter route before `1` was popped. Marking `visited[1]` at push time would block the optimal `3` path!',
          },
        ],
      },
      {
        id: 'ch29-sp-implementations',
        numberLabel: '29.2.6',
        heading: 'Reference Implementations (Dijkstra, 0-1 BFS & Bellman-Ford)',
        paragraphs: [
          'All three shortest-path templates protect against 32-bit overflow, stale heap pops, and unreachable Bellman-Ford relaxations.',
        ],
        codeBlocks: {
          java: {
            filename: 'ShortestPaths.java',
            note: 'Reference Java implementations: Lazy Dijkstra, Bellman-Ford with negative-cycle check, and 0-1 BFS.',
            code: `import java.util.*;

public class ShortestPaths {
    static final long INF = Long.MAX_VALUE / 4;

    // 1. Lazy Min-Heap Dijkstra O((V + E) log V), non-negative weights
    public static long[] dijkstra(int n, List<List<int[]>> adj, int src) {
        long[] dist = new long[n];
        Arrays.fill(dist, INF);
        dist[src] = 0;

        PriorityQueue<long[]> pq = new PriorityQueue<>(Comparator.comparingLong(a -> a[0]));
        pq.offer(new long[]{0L, src});

        while (!pq.isEmpty()) {
            long[] top = pq.poll();
            long d = top[0];
            int u = (int) top[1];
            if (d > dist[u]) continue; // Skip stale entry

            for (int[] edge : adj.get(u)) {
                int v = edge[0], w = edge[1];
                if (dist[u] + w < dist[v]) {
                    dist[v] = dist[u] + w;
                    pq.offer(new long[]{dist[v], v});
                }
            }
        }
        return dist;
    }

    // 2. Bellman-Ford O(V * E): returns null if a reachable negative cycle exists
    public static long[] bellmanFord(int n, int[][] edges, int src) {
        long[] dist = new long[n];
        Arrays.fill(dist, INF);
        dist[src] = 0;

        for (int i = 0; i < n - 1; i++) {
            boolean updated = false;
            for (int[] e : edges) {
                int u = e[0], v = e[1], w = e[2];
                if (dist[u] != INF && dist[u] + w < dist[v]) {
                    dist[v] = dist[u] + w;
                    updated = true;
                }
            }
            if (!updated) break;
        }
        for (int[] e : edges) {
            int u = e[0], v = e[1], w = e[2];
            if (dist[u] != INF && dist[u] + w < dist[v]) {
                return null; // Negative cycle reachable from src
            }
        }
        return dist;
    }

    // 3. 0-1 BFS Deque O(V + E): edge weights strictly 0 or 1
    public static int[] zeroOneBfs(int n, List<List<int[]>> adj, int src) {
        int[] dist = new int[n];
        Arrays.fill(dist, Integer.MAX_VALUE / 2);
        dist[src] = 0;
        Deque<Integer> dq = new ArrayDeque<>();
        dq.offerFirst(src);

        while (!dq.isEmpty()) {
            int u = dq.pollFirst();
            for (int[] edge : adj.get(u)) {
                int v = edge[0], w = edge[1];
                if (dist[u] + w < dist[v]) {
                    dist[v] = dist[u] + w;
                    if (w == 0) dq.offerFirst(v);
                    else dq.offerLast(v);
                }
            }
        }
        return dist;
    }

    public static void main(String[] args) {
        int n = 5;
        List<List<int[]>> adj = new ArrayList<>();
        for (int i = 0; i < n; i++) adj.add(new ArrayList<>());
        int[][] edges = {{0,1,4},{0,2,1},{2,1,2},{1,3,1},{2,3,5},{3,4,3},{1,4,7}};
        for (int[] e : edges) adj.get(e[0]).add(new int[]{e[1], e[2]});
        System.out.println(Arrays.toString(dijkstra(n, adj, 0))); // [0, 3, 1, 4, 7]
    }
}`,
          },
          cpp: {
            filename: 'shortest_paths.cpp',
            note: 'Reference C++20 Lazy Dijkstra, Bellman-Ford, and 0-1 BFS.',
            code: `#include <deque>
#include <iostream>
#include <limits>
#include <queue>
#include <tuple>
#include <utility>
#include <vector>

constexpr long long INF = std::numeric_limits<long long>::max() / 4;

std::vector<long long> dijkstra(int n, const std::vector<std::vector<std::pair<int, int>>>& adj, int src) {
    std::vector<long long> dist(n, INF);
    dist[src] = 0;
    using P = std::pair<long long, int>;
    std::priority_queue<P, std::vector<P>, std::greater<P>> pq;
    pq.emplace(0, src);

    while (!pq.empty()) {
        auto [d, u] = pq.top();
        pq.pop();
        if (d > dist[u]) continue;
        for (auto [v, w] : adj[u]) {
            if (dist[u] + w < dist[v]) {
                dist[v] = dist[u] + w;
                pq.emplace(dist[v], v);
            }
        }
    }
    return dist;
}

bool bellmanFord(int n, const std::vector<std::tuple<int, int, int>>& edges, int src,
                 std::vector<long long>& dist) {
    dist.assign(n, INF);
    dist[src] = 0;
    for (int i = 0; i < n - 1; ++i) {
        bool updated = false;
        for (auto [u, v, w] : edges) {
            if (dist[u] != INF && dist[u] + w < dist[v]) {
                dist[v] = dist[u] + w;
                updated = true;
            }
        }
        if (!updated) break;
    }
    for (auto [u, v, w] : edges) {
        if (dist[u] != INF && dist[u] + w < dist[v]) return false; // Negative cycle
    }
    return true;
}

std::vector<int> zeroOneBfs(int n, const std::vector<std::vector<std::pair<int, int>>>& adj, int src) {
    std::vector<int> dist(n, 1e9);
    dist[src] = 0;
    std::deque<int> dq;
    dq.push_front(src);
    while (!dq.empty()) {
        int u = dq.front();
        dq.pop_front();
        for (auto [v, w] : adj[u]) {
            if (dist[u] + w < dist[v]) {
                dist[v] = dist[u] + w;
                if (w == 0) dq.push_front(v);
                else dq.push_back(v);
            }
        }
    }
    return dist;
}

int main() {
    std::vector<std::vector<std::pair<int, int>>> adj(5);
    for (auto [u, v, w] : std::vector<std::tuple<int, int, int>>{
             {0, 1, 4}, {0, 2, 1}, {2, 1, 2}, {1, 3, 1}, {2, 3, 5}, {3, 4, 3}, {1, 4, 7}}) {
        adj[u].emplace_back(v, w);
    }
    for (long long d : dijkstra(5, adj, 0)) std::cout << d << " ";
    std::cout << "\\n";
}`,
          },
          python: {
            filename: 'shortest_paths.py',
            note: 'Concise Python implementations using heapq and deque.',
            code: `from collections import deque
import heapq

INF = 10**18


def dijkstra(n: int, adj: list[list[tuple[int, int]]], src: int) -> list[int]:
    dist = [INF] * n
    dist[src] = 0
    pq: list[tuple[int, int]] = [(0, src)]
    while pq:
        d, u = heapq.heappop(pq)
        if d > dist[u]:
            continue
        for v, w in adj[u]:
            if dist[u] + w < dist[v]:
                dist[v] = dist[u] + w
                heapq.heappush(pq, (dist[v], v))
    return dist


def bellman_ford(n: int, edges: list[tuple[int, int, int]], src: int) -> list[int] | None:
    dist = [INF] * n
    dist[src] = 0
    for _ in range(n - 1):
        updated = False
        for u, v, w in edges:
            if dist[u] != INF and dist[u] + w < dist[v]:
                dist[v] = dist[u] + w
                updated = True
        if not updated:
            break
    for u, v, w in edges:
        if dist[u] != INF and dist[u] + w < dist[v]:
            return None
    return dist


def zero_one_bfs(n: int, adj: list[list[tuple[int, int]]], src: int) -> list[int]:
    dist = [INF] * n
    dist[src] = 0
    dq = deque([src])
    while dq:
        u = dq.popleft()
        for v, w in adj[u]:
            if dist[u] + w < dist[v]:
                dist[v] = dist[u] + w
                if w == 0:
                    dq.appendleft(v)
                else:
                    dq.append(v)
    return dist`,
          },
        },
      },
    ],
    recallQuestions: [
      {
        id: 'rc-ch29-sp-1',
        question: 'Why does Dijkstra’s algorithm fail when negative edge weights exist?',
        hint: 'Consider what Dijkstra assumes when popping the minimum element from the heap.',
        answer: 'Dijkstra assumes settling the minimum-distance vertex `u` is final because any path via another unsettled vertex cannot decrease in cost—negative edges break that monotonicity.',
        explanation: 'A vertex popped later with larger tentative cost could cross a negative edge and beat `dist[u]` after `u` was already finalized.',
      },
      {
        id: 'rc-ch29-sp-2',
        question: 'What is the purpose of `if (d > dist[u]) continue;` in lazy Dijkstra?',
        answer: 'It discards outdated `(oldDist, u)` entries left in the heap after a shorter route updated `dist[u]`, preventing redundant O(deg(u)) relaxations.',
        explanation: 'Without skipping stale entries, dense graphs can degrade beyond O((V + E) log V).',
      },
      {
        id: 'rc-ch29-sp-3',
        question: 'How does 0-1 BFS achieve O(V + E) without a heap when weights are strictly 0 or 1?',
        answer: 'It pushes 0-weight neighbors to the FRONT of a deque and 1-weight neighbors to the BACK, keeping deque entries monotonically ordered as `[d..., d+1...]`.',
        explanation: 'Because distances never differ by more than 1 inside the deque, front/back insertion replaces O(log V) heap sorting with O(1) deque operations.',
      },
      {
        id: 'rc-ch29-sp-4',
        question: 'Why does Bellman-Ford run V - 1 passes and then check a V-th pass?',
        answer: 'Every simple shortest path has at most V - 1 edges; any further relaxation on the V-th pass proves a negative-weight cycle exists.',
        explanation: 'Guard relaxations with `dist[u] != INF` so unreachable negative edges do not falsely trigger updates.',
      },
    ],
    revisionPoints: [
      'Choose by weights: unweighted -> Queue BFS (`O(V+E)`); `{0,1}` -> Deque 0-1 BFS (`O(V+E)`); `w >= 0` -> Lazy Dijkstra (`O(E log V)`); `w < 0` -> Bellman-Ford (`O(VE)`).',
      'Always include `if (d > dist[u]) continue;` in lazy Dijkstra and mark settled on POP, never on push.',
      'Use `INF = Long.MAX_VALUE / 4` (Java) or `1e18` (C++/Python) and check `dist[u] != INF` before adding weights.',
      'For at-most-K-edges shortest paths, clone `dist` before each of the `K + 1` Bellman-Ford rounds.',
    ],
    exerciseGroups: [],
  }),

  defineLesson({
    id: 'dsa-ch29-minimum-spanning-trees',
    slug: 'minimum-spanning-trees',
    chapterNumber: 29,
    phaseId: '5',
    orderInChapter: 3,
    title: 'Minimum Spanning Trees (Kruskal & Prim)',
    subtitle:
      'Connect all V vertices at minimum total edge cost using the Cut Property via sorted-edge DSU (Kruskal) or frontier min-heap expansion (Prim).',
    type: 'pattern',
    priority: 'core',
    optional: false,
    officialRefUrl: officialAlgoMasterUrl('minimum-spanning-trees'),
    videoIds: [],
    diagramIds: ['diagram-ch29-shortest-paths'],
    labId: 'shortest-path',
    sections: [
      {
        id: 'ch29-mst-intuition',
        numberLabel: '29.3.1',
        diagramId: 'diagram-ch29-shortest-paths',
        heading: 'Core Idea: Connecting All Vertices With Zero Cycles and Minimum Weight',
        paragraphs: [
          'A Spanning Tree of an undirected, connected graph with V vertices is an acyclic subgraph connecting all V vertices using exactly V - 1 edges. A Minimum Spanning Tree (MST) minimizes the SUM of those V - 1 edge weights—different from Shortest Path Trees, which minimize distance from one source!',
          "Two classic greedy algorithms construct an MST using the Cut Property: Kruskal's algorithm sorts all E edges ascending and adds each edge `(u, v)` whose endpoints lie in different DSU components until V - 1 edges are chosen; Prim's algorithm grows a single tree outward from a start vertex, repeatedly popping the lightest edge connecting a tree node to an unvisited node via a min-heap.",
        ],
        callouts: [
          {
            kind: 'intuition',
            title: 'MST vs. Shortest Path Tree',
            body: 'Shortest Path minimizes distance from node 0 to each individual target. MST minimizes the TOTAL cable length connecting everyone together—even if two nodes take a longer indirect detour through the network.',
          },
        ],
      },
      {
        id: 'ch29-mst-recognize',
        numberLabel: '29.3.2',
        heading: 'When to Recognize MST & Choosing Kruskal vs. Prim',
        paragraphs: [
          'Look for wording about connecting all cities/points/servers with minimum total cable, pipe, or cost.',
        ],
        bullets: [
          'Explicit sparse edge list (`edges = [[u, v, cost]]`): choose Kruskal (`O(E log E)` sort + DSU) for dead-simple implementation.',
          'Complete or dense graph (e.g., Min Cost to Connect All Points with Manhattan distance between `n = 1000` 2D points): Prim with `O(V^2)` array scan uses `O(V)` space and avoids building `O(V^2)` edge tuples!',
          'Disconnected graph check: an MST only exists if the graph is connected (`edgesUsed == V - 1`); otherwise return `-1` (or Minimum Spanning Forest).',
          'Second-Best MST / Critical & Pseudo-Critical Edges: run Kruskal excluding or forcing a candidate edge.',
        ],
        table: {
          headers: ['Algorithm', 'Data Structure', 'Time Complexity', 'Space', 'Best For'],
          rows: [
            ['Kruskal', 'Edge Sort + DSU', 'O(E log E)', 'O(V + E)', 'Sparse graphs given as edge lists'],
            ['Prim (Min-Heap)', 'Adjacency List + PQ', 'O((V + E) log V)', 'O(V + E)', 'Sparse adjacency lists starting from a root'],
            ['Prim (Dense Array)', 'Min-edge array `minCost[V]`', 'O(V^2)', 'O(V)', 'Complete/geometric graphs (Min Cost Connect Points)'],
          ],
        },
      },
      {
        id: 'ch29-mst-worked-trace',
        numberLabel: '29.3.3',
        heading: "Worked Trace: Kruskal's Algorithm on a 4-Vertex Graph",
        paragraphs: [
          'Trace Kruskal sorting 5 undirected edges and using Union-Find to accept exactly `4 - 1 = 3` edges without creating a cycle.',
        ],
        workedTrace: {
          title: "Kruskal's Sorted-Edge DSU Trace (n = 4)",
          input: 'n = 4, edges = [(0,1,1), (0,2,4), (1,2,2), (1,3,5), (2,3,3)]',
          steps: [
            {
              step: 1,
              state: 'Sorted edges: (0,1,1), (1,2,2), (2,3,3), (0,2,4), (1,3,5); total = 0, used = 0',
              note: 'Sort all E edges in ascending weight order and initialize 4 singleton DSU sets.',
            },
            {
              step: 2,
              state: 'Take (0,1,1): union(0,1)=true -> total = 1, used = 1, comps = {0,1}, {2}, {3}',
              note: 'Cheapest edge merges components {0} and {1}.',
            },
            {
              step: 3,
              state: 'Take (1,2,2): union(1,2)=true -> total = 3, used = 2, comps = {0,1,2}, {3}',
              note: 'Merges {0,1} and {2}.',
            },
            {
              step: 4,
              state: 'Take (2,3,3): union(2,3)=true -> total = 6, used = 3 == n - 1 -> STOP!',
              note: 'All 4 vertices are now connected with total MST weight 6; remaining edges (0,2,4) and (1,3,5) would form cycles.',
            },
          ],
        },
        labPresetId: 'dijkstra-5-node',
      },
      {
        id: 'ch29-mst-invariant',
        numberLabel: '29.3.4',
        heading: 'Why It Works (The Cut Property Exchange Proof)',
        paragraphs: [
          'Why is picking the globally lightest crossing edge safe without backtracking? Consider any cut `(S, V \\ S)` partitioning the vertices into two sets with no chosen MST edge crossing yet, and let `e*` be a minimum-weight edge crossing that cut. Suppose for contradiction some optimal MST `T` did not include `e*`.',
          'Adding `e*` to `T` creates a cycle containing at least one other edge `e\'` crossing `(S, V \\ S)`. Because `w(e*) <= w(e\')`, replacing `e\'` with `e*` produces another valid spanning tree `T\' = T - e\' + e*` whose total weight is at most `weight(T)`. Thus every cut-minimum choice can be extended to an optimal MST. Both Kruskal (cut between a component and the rest) and Prim (cut between the growing tree and unvisited vertices) strictly obey this Cut Property.',
        ],
        callouts: [
          {
            kind: 'invariant',
            title: 'Prim Key vs. Dijkstra Key',
            body: 'In Dijkstra, heap keys store `dist[u] + w` (cumulative distance from source). In Prim, heap keys store ONLY the single edge weight `w` connecting the tree to unvisited vertex `v`!',
          },
        ],
        table: {
          headers: ['Property', 'Kruskal', 'Prim (Heap)', 'Prim (Dense O(V^2))'],
          rows: [
            ['Cut Partition Used', 'Connected component vs. rest', 'Current tree vs. unvisited', 'Current tree vs. unvisited'],
            ['Handles Negative Weights?', 'Yes', 'Yes', 'Yes'],
            ['Handles Disconnected Graphs?', 'Checks `edgesUsed == V - 1`', 'Checks `visitedCount == V`', 'Checks reachable vertices'],
          ],
        },
      },
      {
        id: 'ch29-mst-mistakes',
        numberLabel: '29.3.5',
        heading: 'Common Mistakes & Edge Cases',
        paragraphs: [
          'Confusing Prim with Dijkstra and forgetting disconnected components are the two most common bugs.',
        ],
        bullets: [
          'Adding `curCost + w` instead of `w` in Prim’s heap: `curCost + w` computes Dijkstra’s shortest-path tree, NOT minimum spanning tree!',
          'Returning `mstCost` without checking connectivity: if the graph is disconnected, Kruskal finishes with `edgesUsed < V - 1` and Prim with `visitedCount < V`—always verify full span.',
          'Overflowing `int` total MST cost: if `V <= 10^5` and weights reach `10^9`, sum in `long` (Java) / `long long` (C++).',
          'Building `n^2` explicit edges in Python/Java on dense coordinate MSTs (`n = 1000` -> `500,000` objects): dense `O(V^2)` Prim uses only a 1D `minDist[n]` array and runs dramatically faster with near-zero allocations.',
          'Edge case `n <= 1`: an MST on 1 vertex needs `0` edges and costs `0` (don’t wait for edges on `n == 1`).',
        ],
        callouts: [
          {
            kind: 'warning',
            title: 'Verify Connectivity Before Returning Cost',
            body: 'A graph with 4 vertices and 2 edges can never form a spanning tree. Always return `-1` (or the problem sentinel) when `edgesUsed != n - 1` (Kruskal) or `visitedCount != n` (Prim).',
          },
        ],
      },
      {
        id: 'ch29-mst-implementations',
        numberLabel: '29.3.6',
        heading: 'Reference Implementations (Kruskal & Min-Heap Prim)',
        paragraphs: [
          'Note that unlike Dijkstra, both Kruskal and Prim handle negative edge weights seamlessly without negative-cycle issues because MSTs never take cycles.',
        ],
        codeBlocks: {
          java: {
            filename: 'MinimumSpanningTrees.java',
            note: 'Reference Java Kruskal (with DSU) and Prim (with Min-Heap).',
            code: `import java.util.*;

public class MinimumSpanningTrees {
    // 1. Kruskal's Algorithm O(E log E)
    public static long kruskalMst(int n, int[][] edges) {
        if (n <= 1) return 0;
        int[][] sorted = edges.clone();
        Arrays.sort(sorted, Comparator.comparingInt(e -> e[2]));

        int[] parent = new int[n];
        int[] size = new int[n];
        for (int i = 0; i < n; i++) {
            parent[i] = i;
            size[i] = 1;
        }

        long totalWeight = 0;
        int edgesUsed = 0;
        for (int[] e : sorted) {
            if (union(parent, size, e[0], e[1])) {
                totalWeight += e[2];
                if (++edgesUsed == n - 1) return totalWeight;
            }
        }
        return -1; // Graph is disconnected
    }

    private static int find(int[] parent, int x) {
        while (parent[x] != x) {
            parent[x] = parent[parent[x]];
            x = parent[x];
        }
        return x;
    }

    private static boolean union(int[] parent, int[] size, int a, int b) {
        int ra = find(parent, a), rb = find(parent, b);
        if (ra == rb) return false;
        if (size[ra] < size[rb]) {
            int t = ra; ra = rb; rb = t;
        }
        parent[rb] = ra;
        size[ra] += size[rb];
        return true;
    }

    // 2. Prim's Algorithm O((V + E) log V)
    public static long primMst(int n, List<List<int[]>> adj) {
        if (n <= 1) return 0;
        boolean[] inMst = new boolean[n];
        PriorityQueue<int[]> pq = new PriorityQueue<>(Comparator.comparingInt(a -> a[0]));
        pq.offer(new int[]{0, 0}); // {edgeWeight, vertex}

        long totalWeight = 0;
        int visited = 0;
        while (!pq.isEmpty() && visited < n) {
            int[] top = pq.poll();
            int w = top[0], u = top[1];
            if (inMst[u]) continue;
            inMst[u] = true;
            totalWeight += w;
            visited++;
            for (int[] edge : adj.get(u)) {
                int v = edge[0], nw = edge[1];
                if (!inMst[v]) {
                    pq.offer(new int[]{nw, v});
                }
            }
        }
        return visited == n ? totalWeight : -1;
    }

    public static void main(String[] args) {
        int[][] edges = {{0, 1, 1}, {0, 2, 4}, {1, 2, 2}, {1, 3, 5}, {2, 3, 3}};
        System.out.println("Kruskal MST: " + kruskalMst(4, edges)); // 6
    }
}`,
          },
          cpp: {
            filename: 'minimum_spanning_trees.cpp',
            note: 'Reference C++20 Kruskal and Prim MST implementations.',
            code: `#include <algorithm>
#include <iostream>
#include <numeric>
#include <queue>
#include <tuple>
#include <utility>
#include <vector>

long long kruskalMst(int n, std::vector<std::tuple<int, int, int>> edges) {
    if (n <= 1) return 0;
    std::sort(edges.begin(), edges.end(),
              [](const auto& a, const auto& b) { return std::get<2>(a) < std::get<2>(b); });

    std::vector<int> parent(n), sz(n, 1);
    std::iota(parent.begin(), parent.end(), 0);
    auto find = [&](int x) {
        while (parent[x] != x) {
            parent[x] = parent[parent[x]];
            x = parent[x];
        }
        return x;
    };

    long long total = 0;
    int used = 0;
    for (auto [u, v, w] : edges) {
        int ru = find(u), rv = find(v);
        if (ru == rv) continue;
        if (sz[ru] < sz[rv]) std::swap(ru, rv);
        parent[rv] = ru;
        sz[ru] += sz[rv];
        total += w;
        if (++used == n - 1) return total;
    }
    return -1;
}

long long primMst(int n, const std::vector<std::vector<std::pair<int, int>>>& adj) {
    if (n <= 1) return 0;
    std::vector<bool> inMst(n, false);
    using P = std::pair<int, int>;
    std::priority_queue<P, std::vector<P>, std::greater<P>> pq;
    pq.emplace(0, 0);

    long long total = 0;
    int visited = 0;
    while (!pq.empty() && visited < n) {
        auto [w, u] = pq.top();
        pq.pop();
        if (inMst[u]) continue;
        inMst[u] = true;
        total += w;
        ++visited;
        for (auto [v, nw] : adj[u]) {
            if (!inMst[v]) pq.emplace(nw, v);
        }
    }
    return visited == n ? total : -1;
}

int main() {
    std::vector<std::tuple<int, int, int>> edges = {{0,1,1},{0,2,4},{1,2,2},{1,3,5},{2,3,3}};
    std::cout << kruskalMst(4, edges) << "\\n"; // 6
}`,
          },
          python: {
            filename: 'minimum_spanning_trees.py',
            note: 'Concise Python Kruskal and Prim implementations.',
            code: `import heapq


def kruskal_mst(n: int, edges: list[tuple[int, int, int]]) -> int:
    if n <= 1:
        return 0
    parent = list(range(n))
    size = [1] * n

    def find(x: int) -> int:
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x

    total = used = 0
    for u, v, w in sorted(edges, key=lambda e: e[2]):
        ru, rv = find(u), find(v)
        if ru == rv:
            continue
        if size[ru] < size[rv]:
            ru, rv = rv, ru
        parent[rv] = ru
        size[ru] += size[rv]
        total += w
        used += 1
        if used == n - 1:
            return total
    return -1


def prim_mst(n: int, adj: list[list[tuple[int, int]]]) -> int:
    if n <= 1:
        return 0
    in_mst = [False] * n
    pq: list[tuple[int, int]] = [(0, 0)]
    total = visited = 0
    while pq and visited < n:
        w, u = heapq.heappop(pq)
        if in_mst[u]:
            continue
        in_mst[u] = True
        total += w
        visited += 1
        for v, nw in adj[u]:
            if not in_mst[v]:
                heapq.heappush(pq, (nw, v))
    return total if visited == n else -1`,
          },
        },
      },
    ],
    recallQuestions: [
      {
        id: 'rc-ch29-mst-1',
        question: 'State the Cut Property that proves both Kruskal and Prim produce optimal MSTs.',
        answer: 'For any cut `(S, V \\ S)` of a connected weighted graph, a minimum-weight edge crossing the cut always belongs to some Minimum Spanning Tree.',
        explanation: 'Swapping any heavier crossing edge in a candidate MST for the cut minimum lowers or preserves total weight without disconnecting the tree.',
      },
      {
        id: 'rc-ch29-mst-2',
        question: 'What is the difference between the priority-queue key pushed in Prim vs. Dijkstra?',
        answer: 'Prim pushes ONLY the single connecting edge weight `w(u, v)`, whereas Dijkstra pushes the cumulative distance `dist[u] + w(u, v)`.',
        explanation: 'Prim grows a tree minimizing total edge weight; Dijkstra minimizes path length from the fixed source.',
      },
      {
        id: 'rc-ch29-mst-3',
        question: 'Why should you use O(V^2) array-based Prim instead of Kruskal on a 1,000-point Euclidean/Manhattan complete graph?',
        answer: 'Generating all V*(V-1)/2 ~ 500,000 edges and sorting them wastes O(V^2 log V) time and O(V^2) memory, whereas dense Prim runs in O(V^2) time and O(V) space.',
        explanation: 'A single `minDist[n]` array computes edge weights on the fly as each new point joins the MST.',
      },
    ],
    revisionPoints: [
      'A spanning tree of V connected vertices always contains exactly V - 1 edges and zero cycles.',
      'Use Kruskal (`O(E log E)` sort + DSU) when given a sparse edge list; use O(V^2) Prim for complete coordinate graphs.',
      'Check `edgesUsed == n - 1` (Kruskal) or `visited == n` (Prim) to detect disconnected graphs safely.',
      'MSTs accept negative weights cleanly because spanning trees are acyclic.',
    ],
    exerciseGroups: [],
  }),

  // ============================================================================
  // CHAPTER 30 — GRAPHS III: ADVANCED GRAPH ALGORITHMS
  // ============================================================================
  defineLesson({
    id: 'dsa-ch30-advanced-graphs',
    slug: 'advanced-graphs',
    chapterNumber: 30,
    phaseId: '5',
    orderInChapter: 1,
    title: 'Advanced Graphs: Eulerian, Hamiltonian, Bridges, SCCs, Floyd-Warshall & A*',
    subtitle:
      'Master Hierholzer Eulerian trails, Tarjan bridges & articulation points, Kosaraju strongly connected components, Floyd-Warshall all-pairs DP, and A* heuristic search.',
    type: 'pattern',
    priority: 'recommended',
    optional: false,
    officialRefUrl: officialAlgoMasterUrl('advanced-graphs'),
    videoIds: [],
    diagramIds: ['diagram-ch30-advanced-graphs'],
    labId: 'shortest-path',
    sections: [
      {
        id: 'ch30-adv-intuition',
        numberLabel: '30.1',
        diagramId: 'diagram-ch30-advanced-graphs',
        heading: 'Core Idea: Structural Decomposition & All-Pairs Paths',
        paragraphs: [
          'Phase 5 concludes with specialized graph theorems that appear in hard interviews and systems problems. Eulerian trails (Hierholzer) walk EVERY EDGE once in O(V + E), contrasting starkly with Hamiltonian paths that visit EVERY VERTEX once and require exponential O(n^2 * 2^n) bitmask DP or backtracking.',
          'Tarjan’s DFS discovery/low-link numbers (`disc` and `low`) expose critical single-point-of-failure edges (bridges) and vertices (articulation points) in one O(V + E) pass, while Kosaraju’s 2-pass DFS collapses directed graphs into Strongly Connected Components (SCCs). For all-pairs shortest paths on small graphs (`V <= 400`), Floyd-Warshall solves DP over intermediate nodes in O(V^3), and A* guides single-target search with an admissible heuristic `h(u)`.',
        ],
        callouts: [
          {
            kind: 'intuition',
            title: 'Eulerian (Edges) vs. Hamiltonian (Vertices)',
            body: 'Checking whether you can traverse every edge once depends ONLY on vertex degrees (`O(V + E)` Hierholzer), whereas visiting every vertex once is NP-complete!',
          },
        ],
      },
      {
        id: 'ch30-adv-recognize',
        numberLabel: '30.2',
        heading: 'When to Recognize Each Advanced Graph Technique',
        paragraphs: [
          'Match the problem’s structural requirement directly to its specialized algorithm:',
        ],
        bullets: [
          'Use EVERY edge / itinerary ticket exactly once (`Reconstruct Itinerary`, `Cracking the Safe`): Hierholzer Eulerian Path (`outdeg - indeg == 1` start for directed path, or `odd degree == 0 or 2` for undirected).',
          'Visit EVERY vertex once (`Shortest Path Visiting All Nodes`, TSP): Bitmask DP `dp[mask][u]` or backtracking (`n <= 20`).',
          'Single-edge failure disconnects network (`Critical Connections in a Network`): Tarjan Bridges (`low[v] > disc[u]`). Articulation points use `low[v] >= disc[u]` (plus `children >= 2` for DFS root).',
          'Maximal mutually reachable directed subgraphs / 2-SAT: Kosaraju 2-pass DFS (postorder stack on `G`, then DFS on reversed graph `G^T` in decreasing finish time) or Tarjan SCC.',
          'All-pairs shortest paths or minimum threshold graph (`V <= 400`, `Find the City With the Smallest Number of Neighbors`): Floyd-Warshall with intermediate pivot `k` as the OUTERmost loop.',
          'Single-goal shortest path with geometric/Manhattan lower bound (`h(u) <= trueDist(u, goal)`): A* ordering heap by `f(u) = g(u) + h(u)`.',
        ],
        table: {
          headers: ['Problem / Concept', 'Key Criterion / Formula', 'Time Complexity', 'Space'],
          rows: [
            ['Eulerian Circuit / Path (Hierholzer)', 'Directed: all `in==out` (or one `+1` start, one `-1` end); Undirected: 0 or 2 odd-deg nodes', 'O(V + E)', 'O(V + E)'],
            ['Hamiltonian Path / TSP', 'Visit every vertex once (NP-complete; bitmask DP)', 'O(n^2 * 2^n)', 'O(n * 2^n)'],
            ['Tarjan Bridges & Articulation Points', 'Bridge: `low[v] > disc[u]`; AP: `low[v] >= disc[u]` (non-root)', 'O(V + E)', 'O(V + E)'],
            ['Kosaraju SCCs', 'Pass 1 finish stack on `G`; Pass 2 DFS on `G^T`', 'O(V + E)', 'O(V + E)'],
            ['Floyd-Warshall', '`dist[i][j] = min(dist[i][j], dist[i][k] + dist[k][j])`', 'O(V^3)', 'O(V^2)'],
            ['A* Heuristic Search', 'Priority `f(u) = g(u) + h(u)`, `h(u) <= d*(u, target)`', 'O(E log V) worst', 'O(V)'],
          ],
        },
      },
      {
        id: 'ch30-adv-worked-trace',
        numberLabel: '30.3',
        heading: "Worked Trace: Tarjan's Bridge Discovery (disc & low)",
        paragraphs: [
          'Trace Tarjan DFS from node `0` on the 5-node graph containing triangle `0-1-2` connected to a chain `1-3-4`. Watch how back edge `2 -> 0` lowers `low` inside the cycle, exposing `(1, 3)` and `(3, 4)` as bridges.',
        ],
        workedTrace: {
          title: "Tarjan's Bridges on 0-1-2 Triangle + 1-3-4 Tail",
          input: 'n = 5, edges = [(0,1), (1,2), (2,0), (1,3), (3,4)]',
          steps: [
            {
              step: 1,
              state: 'Enter 0 -> 1 -> 2: disc = [0, 1, 2, -, -], low = [0, 1, 2, -, -]',
              note: 'Assign DFS discovery timestamps along tree path 0 -> 1 -> 2.',
            },
            {
              step: 2,
              state: 'At 2, inspect back edge 2 -> 0: low[2] = min(low[2], disc[0]) = 0',
              note: 'Vertex 2 can climb to ancestor 0 without using tree edge (1, 2).',
            },
            {
              step: 3,
              state: 'Return 2 -> 1: low[1] = min(low[1], low[2]) = 0; check low[2] > disc[1]? 0 > 1 false',
              note: 'Edge (1, 2) is NOT a bridge because subtree(2) reaches ancestor 0.',
            },
            {
              step: 4,
              state: 'From 1 visit 3 -> 4: disc[3]=3, low[3]=3, disc[4]=4, low[4]=4',
              note: 'Leaf 4 has no back edges; low[4] stays 4.',
            },
            {
              step: 5,
              state: 'Return 4 -> 3: low[4]=4 > disc[3]=3 -> BRIDGE (3, 4)! Return 3 -> 1: low[3]=3 > disc[1]=1 -> BRIDGE (1, 3)!',
              note: 'Neither subtree 4 nor subtree 3 can bypass its parent edge, identifying both bridges in one pass.',
            },
          ],
        },
        labPresetId: 'dijkstra-5-node',
      },
      {
        id: 'ch30-adv-invariant',
        numberLabel: '30.4',
        heading: 'Why It Works (Low-Link, Transpose SCC & Pivot DP Invariants)',
        paragraphs: [
          'In Tarjan’s algorithm, `low[u]` records the smallest `disc` timestamp reachable from `u`’s DFS subtree using tree edges plus AT MOST ONE back edge. Tree edge `(u, v)` is a bridge if and only if NO edge inside `v`’s subtree jumps back to `u` or higher—precisely `low[v] > disc[u]`.',
          'In Kosaraju’s algorithm, reversing all edges preserves every SCC while reversing the condensation DAG! The vertex finishing LAST in Pass 1 belongs to a source SCC of `G` (a sink SCC of `G^T`), so DFS on `G^T` starting from that vertex stays trapped inside its exact SCC without spilling into other components. In Floyd-Warshall, looping `k` outermost guarantees `dist[i][j]` after phase `k` represents the shortest path using only intermediate vertices in `{0..k}`. In A*, if `h(u)` is admissible (`h(u) <= trueDist(u, goal)`) and consistent (`h(u) <= w(u, v) + h(v)`), the first time `goal` pops from the priority queue, `g(goal)` is guaranteed optimal.',
        ],
        callouts: [
          {
            kind: 'invariant',
            title: 'Floyd-Warshall Loop Order Is Mandatory',
            body: 'The intermediate pivot `k` MUST be the outermost loop (`for k -> for i -> for j`). Putting `k` inside computes paths using unready subpaths and gives wrong answers.',
          },
        ],
        table: {
          headers: ['Algorithm', 'Core Invariant', 'Failure / Edge Condition'],
          rows: [
            ['Hierholzer Eulerian', 'Pop dead-end vertex onto circuit postorder, then reverse', 'Disconnected nonzero-degree edges -> `path.size != E + 1`'],
            ['Tarjan Bridges', '`low[v] > disc[u]` means no back edge bypasses `(u, v)`', 'Must skip immediate parent (`v == parent`)—or handle multi-edges'],
            ['Kosaraju SCC', 'Decreasing Pass-1 finish times peel `G^T` sink SCCs cleanly', 'Requires building reverse adjacency list `G^T`'],
            ['Floyd-Warshall', 'Phase `k` unlocks `{0..k}` as intermediate nodes', '`dist[i][i] < 0` signals a negative cycle'],
            ['A* Search', 'Admissible `h(u) <= h*(u)` preserves first-pop optimality', 'Inadmissible `h(u) > h*(u)` trades optimality for speed'],
          ],
        },
      },
      {
        id: 'ch30-adv-mistakes',
        numberLabel: '30.5',
        heading: 'Common Mistakes & Edge Cases',
        paragraphs: [
          'Advanced graph algorithms fail subtly on multi-edges, self-loops, back-edge `low` updates, and post-Hierholzer edge checks.',
        ],
        bullets: [
          'Updating `low[u] = Math.min(low[u], low[v])` on a back edge instead of `disc[v]`: for Articulation Points, following `low[v]` across a back edge lets `u` piggyback further up through `v`’s already-computed cycle—always use `disc[v]` on back edges!',
          'Skipping parallel edges in Tarjan Bridges: if two edges connect `(u, v)`, neither is a bridge. Track `parentEdgeId` rather than `parentVertex` when multi-edges can occur.',
          'Hierholzer connectivity check: satisfying degree criteria alone is NOT enough if two separate components each form loops (`0-1-0` and `2-3-2`). Always verify `circuit.size() == totalEdges + 1`.',
          'Floyd-Warshall overflow: check `dist[i][k] < INF && dist[k][j] < INF` before adding `dist[i][k] + dist[k][j]` when negative edges exist.',
          'Forgetting to reverse Hierholzer’s postorder path: vertices are appended as branches dead-end, so the start node lands last and must be reversed.',
        ],
        callouts: [
          {
            kind: 'warning',
            title: 'Back-Edge Rule in Tarjan: Use disc[v], Not low[v]',
            body: 'On a tree edge `u -> v`, update `low[u] = min(low[u], low[v])`. On a back edge to an already-visited ancestor `v != parent`, update `low[u] = min(low[u], disc[v])`.',
          },
        ],
      },
      {
        id: 'ch30-adv-implementations',
        numberLabel: '30.6',
        heading: 'Reference Implementations (Hierholzer, Tarjan Bridges, Kosaraju SCC & Floyd-Warshall)',
        paragraphs: [
          'These concise, self-contained templates cover the four workhorse advanced graph algorithms ready for interview adaptation.',
        ],
        codeBlocks: {
          java: {
            filename: 'AdvancedGraphs.java',
            note: 'Reference Java implementations: Hierholzer directed Euler path, Tarjan Bridges, Kosaraju SCC, and Floyd-Warshall.',
            code: `import java.util.*;

public class AdvancedGraphs {
    // 1. Hierholzer Directed Eulerian Path/Circuit O(V + E)
    public static List<Integer> hierholzerDirected(int n, int[][] edges, int start) {
        List<Deque<Integer>> adj = new ArrayList<>(n);
        for (int i = 0; i < n; i++) adj.add(new ArrayDeque<>());
        for (int[] e : edges) adj.get(e[0]).push(e[1]);

        List<Integer> path = new ArrayList<>();
        Deque<Integer> stack = new ArrayDeque<>();
        stack.push(start);
        while (!stack.isEmpty()) {
            int u = stack.peek();
            if (!adj.get(u).isEmpty()) {
                stack.push(adj.get(u).pop());
            } else {
                path.add(stack.pop());
            }
        }
        Collections.reverse(path);
        return path.size() == edges.length + 1 ? path : List.of();
    }

    // 2. Tarjan Bridges O(V + E)
    private static int timer;
    public static List<int[]> findBridges(int n, List<List<Integer>> adj) {
        int[] disc = new int[n], low = new int[n];
        Arrays.fill(disc, -1);
        timer = 0;
        List<int[]> bridges = new ArrayList<>();
        for (int i = 0; i < n; i++) {
            if (disc[i] == -1) dfsBridge(i, -1, adj, disc, low, bridges);
        }
        return bridges;
    }

    private static void dfsBridge(int u, int parent, List<List<Integer>> adj,
                                  int[] disc, int[] low, List<int[]> bridges) {
        disc[u] = low[u] = timer++;
        for (int v : adj.get(u)) {
            if (v == parent) continue;
            if (disc[v] == -1) {
                dfsBridge(v, u, adj, disc, low, bridges);
                low[u] = Math.min(low[u], low[v]);
                if (low[v] > disc[u]) bridges.add(new int[]{u, v});
            } else {
                low[u] = Math.min(low[u], disc[v]);
            }
        }
    }

    // 3. Kosaraju Strongly Connected Components O(V + E)
    public static List<List<Integer>> kosarajuScc(int n, int[][] edges) {
        List<List<Integer>> g = new ArrayList<>(n), gt = new ArrayList<>(n);
        for (int i = 0; i < n; i++) { g.add(new ArrayList<>()); gt.add(new ArrayList<>()); }
        for (int[] e : edges) { g.get(e[0]).add(e[1]); gt.get(e[1]).add(e[0]); }

        boolean[] vis = new boolean[n];
        Deque<Integer> order = new ArrayDeque<>();
        for (int i = 0; i < n; i++) if (!vis[i]) dfsOrder(i, g, vis, order);

        Arrays.fill(vis, false);
        List<List<Integer>> sccs = new ArrayList<>();
        while (!order.isEmpty()) {
            int u = order.pop();
            if (!vis[u]) {
                List<Integer> comp = new ArrayList<>();
                dfsCollect(u, gt, vis, comp);
                sccs.add(comp);
            }
        }
        return sccs;
    }

    private static void dfsOrder(int u, List<List<Integer>> g, boolean[] vis, Deque<Integer> order) {
        vis[u] = true;
        for (int v : g.get(u)) if (!vis[v]) dfsOrder(v, g, vis, order);
        order.push(u);
    }

    private static void dfsCollect(int u, List<List<Integer>> gt, boolean[] vis, List<Integer> comp) {
        vis[u] = true;
        comp.add(u);
        for (int v : gt.get(u)) if (!vis[v]) dfsCollect(v, gt, vis, comp);
    }

    // 4. Floyd-Warshall All-Pairs Shortest Paths O(V^3)
    public static long[][] floydWarshall(int n, int[][] edges) {
        long INF = Long.MAX_VALUE / 4;
        long[][] dist = new long[n][n];
        for (int i = 0; i < n; i++) {
            Arrays.fill(dist[i], INF);
            dist[i][i] = 0;
        }
        for (int[] e : edges) dist[e[0]][e[1]] = Math.min(dist[e[0]][e[1]], e[2]);
        for (int k = 0; k < n; k++) {
            for (int i = 0; i < n; i++) {
                if (dist[i][k] == INF) continue;
                for (int j = 0; j < n; j++) {
                    if (dist[k][j] < INF) {
                        dist[i][j] = Math.min(dist[i][j], dist[i][k] + dist[k][j]);
                    }
                }
            }
        }
        return dist;
    }

    public static void main(String[] args) {
        List<List<Integer>> adj = new ArrayList<>();
        for (int i = 0; i < 5; i++) adj.add(new ArrayList<>());
        int[][] undir = {{0,1},{1,2},{2,0},{1,3},{3,4}};
        for (int[] e : undir) { adj.get(e[0]).add(e[1]); adj.get(e[1]).add(e[0]); }
        for (int[] b : findBridges(5, adj)) System.out.println("Bridge: " + Arrays.toString(b));
    }
}`,
          },
          cpp: {
            filename: 'advanced_graphs.cpp',
            note: 'Reference C++20 implementations for Hierholzer, Tarjan Bridges, Kosaraju SCC, and Floyd-Warshall.',
            code: `#include <algorithm>
#include <iostream>
#include <limits>
#include <stack>
#include <utility>
#include <vector>

std::vector<int> hierholzerDirected(int n, const std::vector<std::pair<int, int>>& edges, int start) {
    std::vector<std::vector<int>> adj(n);
    for (auto [u, v] : edges) adj[u].push_back(v);
    std::vector<int> path, st = {start};
    while (!st.empty()) {
        int u = st.back();
        if (!adj[u].empty()) {
            st.push_back(adj[u].back());
            adj[u].pop_back();
        } else {
            path.push_back(u);
            st.pop_back();
        }
    }
    std::reverse(path.begin(), path.end());
    return path.size() == edges.size() + 1 ? path : std::vector<int>{};
}

void dfsBridge(int u, int p, int& timer, const std::vector<std::vector<int>>& adj,
               std::vector<int>& disc, std::vector<int>& low,
               std::vector<std::pair<int, int>>& bridges) {
    disc[u] = low[u] = timer++;
    for (int v : adj[u]) {
        if (v == p) continue;
        if (disc[v] == -1) {
            dfsBridge(v, u, timer, adj, disc, low, bridges);
            low[u] = std::min(low[u], low[v]);
            if (low[v] > disc[u]) bridges.emplace_back(u, v);
        } else {
            low[u] = std::min(low[u], disc[v]);
        }
    }
}

std::vector<std::vector<long long>> floydWarshall(int n, const std::vector<std::vector<int>>& edges) {
    constexpr long long INF = std::numeric_limits<long long>::max() / 4;
    std::vector<std::vector<long long>> dist(n, std::vector<long long>(n, INF));
    for (int i = 0; i < n; ++i) dist[i][i] = 0;
    for (const auto& e : edges) dist[e[0]][e[1]] = std::min(dist[e[0]][e[1]], 1LL * e[2]);
    for (int k = 0; k < n; ++k) {
        for (int i = 0; i < n; ++i) {
            if (dist[i][k] == INF) continue;
            for (int j = 0; j < n; ++j) {
                if (dist[k][j] < INF) dist[i][j] = std::min(dist[i][j], dist[i][k] + dist[k][j]);
            }
        }
    }
    return dist;
}

int main() {
    std::vector<std::vector<int>> adj(5);
    for (auto [u, v] : std::vector<std::pair<int, int>>{{0,1},{1,2},{2,0},{1,3},{3,4}}) {
        adj[u].push_back(v);
        adj[v].push_back(u);
    }
    std::vector<int> disc(5, -1), low(5, 0);
    std::vector<std::pair<int, int>> bridges;
    int timer = 0;
    dfsBridge(0, -1, timer, adj, disc, low, bridges);
    for (auto [u, v] : bridges) std::cout << "Bridge: " << u << "-" << v << "\\n";
}`,
          },
          python: {
            filename: 'advanced_graphs.py',
            note: 'Concise Python Hierholzer, Tarjan Bridges, Kosaraju SCC, and Floyd-Warshall.',
            code: `def hierholzer_directed(n: int, edges: list[tuple[int, int]], start: int) -> list[int]:
    adj: list[list[int]] = [[] for _ in range(n)]
    for u, v in edges:
        adj[u].append(v)
    stack, path = [start], []
    while stack:
        u = stack[-1]
        if adj[u]:
            stack.append(adj[u].pop())
        else:
            path.append(stack.pop())
    path.reverse()
    return path if len(path) == len(edges) + 1 else []


def find_bridges(n: int, adj: list[list[int]]) -> list[tuple[int, int]]:
    disc, low = [-1] * n, [0] * n
    timer = 0
    bridges: list[tuple[int, int]] = []

    def dfs(u: int, parent: int) -> None:
        nonlocal timer
        disc[u] = low[u] = timer
        timer += 1
        for v in adj[u]:
            if v == parent:
                continue
            if disc[v] == -1:
                dfs(v, u)
                low[u] = min(low[u], low[v])
                if low[v] > disc[u]:
                    bridges.append((u, v))
            else:
                low[u] = min(low[u], disc[v])

    for i in range(n):
        if disc[i] == -1:
            dfs(i, -1)
    return bridges


def kosaraju_scc(n: int, edges: list[tuple[int, int]]) -> list[list[int]]:
    g: list[list[int]] = [[] for _ in range(n)]
    gt: list[list[int]] = [[] for _ in range(n)]
    for u, v in edges:
        g[u].append(v)
        gt[v].append(u)

    vis = [False] * n
    order: list[int] = []

    def dfs1(u: int) -> None:
        vis[u] = True
        for v in g[u]:
            if not vis[v]:
                dfs1(v)
        order.append(u)

    for i in range(n):
        if not vis[i]:
            dfs1(i)

    vis = [False] * n
    sccs: list[list[int]] = []

    def dfs2(u: int, comp: list[int]) -> None:
        vis[u] = True
        comp.append(u)
        for v in gt[u]:
            if not vis[v]:
                dfs2(v, comp)

    for u in reversed(order):
        if not vis[u]:
            comp: list[int] = []
            dfs2(u, comp)
            sccs.append(comp)
    return sccs


def floyd_warshall(n: int, edges: list[tuple[int, int, int]]) -> list[list[int]]:
    INF = 10**18
    dist = [[INF] * n for _ in range(n)]
    for i in range(n):
        dist[i][i] = 0
    for u, v, w in edges:
        dist[u][v] = min(dist[u][v], w)
    for k in range(n):
        for i in range(n):
            if dist[i][k] == INF:
                continue
            for j in range(n):
                if dist[k][j] < INF:
                    dist[i][j] = min(dist[i][j], dist[i][k] + dist[k][j])
    return dist`,
          },
        },
      },
    ],
    recallQuestions: [
      {
        id: 'rc-ch30-adv-1',
        question: "In Tarjan's bridge-finding DFS, why does `low[v] > disc[u]` identify `(u, v)` as a bridge, whereas articulation points test `low[v] >= disc[u]`?",
        answer: 'For an edge `(u, v)`, reaching `u` itself via an alternate cycle still bypasses `(u, v)` (`low[v] == disc[u]` is safe); for removing vertex `u`, reaching `u` does not help because `u` disappears!',
        explanation: 'Wait also to handle the DFS root separately for articulation points: root `u` is an articulation point iff it has >= 2 DFS tree children.',
      },
      {
        id: 'rc-ch30-adv-2',
        question: 'Why must the intermediate vertex `k` sit on the OUTERmost loop in Floyd-Warshall?',
        answer: 'Because phase `k` builds shortest paths permitting `{0..k}` from already completed paths using `{0..k-1}`; placing `k` inside uses incomplete future transitions.',
        explanation: 'Each outer iteration `k` corresponds to one DP state transition layer across all `(i, j)` pairs.',
      },
      {
        id: 'rc-ch30-adv-3',
        question: 'What are the degree conditions for a connected directed graph to possess an Eulerian circuit vs. an Eulerian path?',
        answer: 'Circuit: every vertex has `indegree == outdegree`. Open path: one start has `out - in == 1`, one end has `in - out == 1`, and all others have `in == out`.',
        explanation: 'Always pair degree checks with verifying all `E` edges were traversed (`path.length == E + 1`).',
      },
      {
        id: 'rc-ch30-adv-4',
        question: 'What makes a heuristic `h(u)` admissible in A* search?',
        answer: 'It never overestimates the true remaining shortest distance to the target (`0 <= h(u) <= trueDist(u, goal)`).',
        explanation: 'Overestimating `h(u)` can push the true shortest path behind a suboptimal detour and break optimality.',
      },
    ],
    revisionPoints: [
      'Hierholzer finds Eulerian paths/circuits in `O(V + E)` by reversing dead-end postorder; verify `path.size == E + 1`.',
      'Tarjan Bridges check `low[v] > disc[u]`, using `disc[v]` (never `low[v]`) on back edges.',
      'Kosaraju finds all Strongly Connected Components in `O(V + E)` by running DFS on `G^T` in decreasing Pass-1 finish time.',
      'Floyd-Warshall runs in `O(V^3)` with `k` outermost; check `dist[i][i] < 0` for negative cycles.',
    ],
    exerciseGroups: [],
  }),
];

import type {
  CurriculumLesson,
  CurriculumTask,
  OriginalExercise,
  RecallPrompt,
  ResourceAssignment,
  TaskKind,
} from '../../curriculum/schema';

// ==============================================================================
// GUIDED LESSON DRAFTS: DSA EXPANSION (18) · SQL/DBMS (10) · OS/NETWORKS (10)
// Standalone draft in src/lib/curriculum-drafts/lessons/.
//
// Grounding & Provenance:
//   - Every `resourceId` exists verbatim in `src/lib/curriculum-drafts/verified-resources.ts`
//     (A2 verified 2026-12-20 IDs; normalized to `res.*` during catalog assembly).
//   - Every `problemId` exists verbatim in `src/lib/curriculum-drafts/problem-catalog.ts`
//     using canonical `leetcode:<slug>` keys, with ZERO duplicate problem IDs across lessons.
//   - Original concepts, invariants, SQL drills, and systems exercises selectively adapted
//     from Gradient history (no copyrighted/paywalled course prose or code, no `eel.is` URLs).
//   - Every lesson follows Learn -> Understand -> Implement -> Practise -> Recall -> Revise.
//   - `estimatedMinutes` strictly equals the sum of required task `durationMinutes`;
//     `optionalMinutes` strictly equals the sum of optional task `durationMinutes`.
// ==============================================================================

interface TaskSpec {
  idSuffix: string;
  kind: TaskKind;
  title: string;
  durationMinutes: number;
  required: boolean;
  resourceRefs?: ResourceAssignment[];
  problemRefs?: string[];
  instructions: string;
  observableCriteria: string;
}

interface GuidedLessonSpec {
  id: string;
  moduleId:
    | 'mod.dsa.trees-heaps'
    | 'mod.dsa.graphs-dp'
    | 'mod.dsa.advanced'
    | 'mod.db.sql-core'
    | 'mod.db.transactions-indexes'
    | 'mod.cs.os-core'
    | 'mod.cs.concurrency';
  title: string;
  objective: string;
  objectiveIds: string[];
  resourceAssignments: ResourceAssignment[];
  originalExercise: OriginalExercise;
  recallPrompts: RecallPrompt[];
  evidenceCriteria: string[];
  tasks: TaskSpec[];
}

interface BuiltLessonBundle {
  lesson: CurriculumLesson;
  tasks: CurriculumTask[];
}

function buildGuidedLesson(spec: GuidedLessonSpec): BuiltLessonBundle {
  const expectedPrefix = spec.id.replace(/^les\./, 'tsk.');
  const tasks: CurriculumTask[] = spec.tasks.map((task, index) => ({
    id: `${expectedPrefix}.${task.idSuffix}`,
    lessonId: spec.id,
    moduleId: spec.moduleId,
    order: index + 1,
    kind: task.kind,
    title: task.title,
    durationMinutes: task.durationMinutes,
    required: task.required,
    resourceRefs: task.resourceRefs ?? [],
    problemRefs: task.problemRefs ?? [],
    instructions: task.instructions,
    observableCriteria: task.observableCriteria,
  }));

  const estimatedMinutes = tasks
    .filter(t => t.required)
    .reduce((sum, t) => sum + t.durationMinutes, 0);
  const optionalMinutes = tasks
    .filter(t => !t.required)
    .reduce((sum, t) => sum + t.durationMinutes, 0);

  const lesson: CurriculumLesson = {
    id: spec.id,
    moduleId: spec.moduleId,
    title: spec.title,
    objective: spec.objective,
    objectiveIds: spec.objectiveIds,
    taskIds: tasks.map(t => t.id),
    estimatedMinutes,
    optionalMinutes,
    resourceAssignments: spec.resourceAssignments,
    originalExercise: spec.originalExercise,
    recallPrompts: spec.recallPrompts,
    evidenceCriteria: spec.evidenceCriteria,
    isLegacyAdapter: false,
    isOutlineOnly: false,
  };

  return { lesson, tasks };
}

function ref(
  resourceId: string,
  exactSection: string,
  purpose: string,
  noteWhatToSkip?: string,
): ResourceAssignment {
  return noteWhatToSkip
    ? { resourceId, exactSection, purpose, noteWhatToSkip }
    : { resourceId, exactSection, purpose };
}

// ==============================================================================
// 1. DSA GUIDED EXPANSION (18 LESSONS)
//    - mod.dsa.trees-heaps: 6 lessons (backtracking, binary trees, BSTs, heaps)
//    - mod.dsa.graphs-dp:   7 lessons (greedy/intervals, graphs, 1D/2D/Knapsack/LIS/LCS DP)
//    - mod.dsa.advanced:    5 lessons (tries, bits, state/tree DP, mixed design, exit sprint)
//    Language-neutral conceptual framing supporting both C++ and Java learners.
// ==============================================================================

const DSA_BUNDLES: BuiltLessonBundle[] = [
  // ----------------------------------------------------------------------------
  // mod.dsa.trees-heaps (6 lessons)
  // ----------------------------------------------------------------------------
  buildGuidedLesson({
    id: 'les.dsa.backtracking-subsets',
    moduleId: 'mod.dsa.trees-heaps',
    title: 'Backtracking Foundations: Subsets, Combinations & State Restoration',
    objective:
      'Model recursive choice trees cleanly, restore shared mutable path state on return, and deduplicate sorted siblings without hashing full paths.',
    objectiveIds: ['obj.dsa.recursion-backtracking'],
    resourceAssignments: [
      ref('res-am-dsa-backtracking', 'Backtracking Introduction', 'Learn the choose-explore-unchoose template and pruning basics.', 'Skip memorizing language-specific templates; write the invariant first.'),
      ref('res-striver-subsets', 'Subsets I', 'Free alternate walkthrough of pick/skip recursion trees and call-stack depth.'),
      ref('res-usaco-complete-rec', 'Complete Search with Recursion', 'Understand exponential branching factor and base-case bounds.'),
    ],
    originalExercise: {
      prompt:
        'In C++ or Java, write a backtracking function that returns all unique subsets summing to target from an array containing duplicates (each index usable at most once). Pass one mutable path list by reference/argument and snapshot a copy only when recording an answer.',
      checks:
        'Test [2, 2, 2] with target 4 (expect exactly [[2, 2]]), empty input with target 0 (expect [[]]), and negative-free target impossible cases (expect []). Verify no duplicate subsets appear without placing results into a Set.',
      hint: 'Sort the input first, then skip index i when i > start && nums[i] == nums[i - 1] so equal siblings at the same recursion level are explored only once.',
    },
    recallPrompts: [
      {
        prompt: 'Why must you check `i > start` (not `i > 0`) when skipping duplicate values in sorted combination search?',
        answer: 'Using `i > 0` would block picking a duplicate value along a deeper vertical branch (`i == start`). Checking `i > start` only skips duplicate choices among siblings at the same recursion level.',
      },
      {
        prompt: 'What happens if you push a reference to your mutable path directly into the answer list instead of copying it?',
        answer: 'Subsequent backtracking pop/push calls mutate every stored entry, leaving the final result full of empty or identical lists.',
      },
    ],
    evidenceCriteria: [
      'Draws the decision tree for a 3-element duplicate input and marks pruned branches.',
      'States time and auxiliary stack space explicitly, separating output storage from working path.',
      'Restores shared state identically on every return path in C++ or Java.',
    ],
    tasks: [
      {
        idSuffix: 'learn',
        kind: 'learn',
        title: 'Study choose-explore-unchoose recursion trees',
        durationMinutes: 20,
        required: true,
        resourceRefs: [
          ref('res-am-dsa-backtracking', 'Backtracking Introduction', 'Core backtracking template and complexity.'),
          ref('res-striver-subsets', 'Subsets I', 'Alternative free explanation of subset branching.'),
        ],
        instructions: 'Read the backtracking intro (or free Striver alternative). Write down the exact state carried per stack frame: current index, remaining target, and mutable path.',
        observableCriteria: 'Notes list base case, choice loop, pruning condition, and undo step.',
      },
      {
        idSuffix: 'understand',
        kind: 'understand',
        title: 'Trace duplicate sibling skipping on paper',
        durationMinutes: 15,
        required: true,
        resourceRefs: [ref('res-usaco-complete-rec', 'Complete Search with Recursion', 'Branching bounds and state discipline.')],
        instructions: 'Hand-trace [1, 2, 2] for subset generation using `i > start && nums[i] == nums[i - 1]`. Contrast with `i > 0`.',
        observableCriteria: 'Paper trace shows [1, 2, 2] is preserved while the second sibling [1, 2] is pruned.',
      },
      {
        idSuffix: 'implement',
        kind: 'implement',
        title: 'Implement unique target-sum subsets with single mutable path',
        durationMinutes: 25,
        required: true,
        instructions: 'Write the original exercise in C++ (`vector<int>&`) or Java (`List<Integer>`), testing empty, duplicate-heavy, and unreachable targets.',
        observableCriteria: 'Runs cleanly with zero Set-based post-deduplication and exact copy-on-record.',
      },
      {
        idSuffix: 'practice',
        kind: 'practice',
        title: 'Solve core subset & combination problems',
        durationMinutes: 55,
        required: true,
        problemRefs: [
          'leetcode:subsets',
          'leetcode:combination-sum',
          'leetcode:combination-sum-ii',
          'leetcode:letter-combinations-of-a-phone-number',
        ],
        instructions: 'Solve all four problems independently in C++ or Java. Before coding each one, state whether elements can be reused (`start = i` vs `start = i + 1`).',
        observableCriteria: 'All four accepted with complexity derived as branching × depth + copy cost.',
      },
      {
        idSuffix: 'practice-stretch',
        kind: 'practice',
        title: 'Stretch: Constrained parentheses generation',
        durationMinutes: 30,
        required: false,
        problemRefs: ['leetcode:generate-parentheses'],
        instructions: 'Optional: generate well-formed parentheses by pruning whenever `close > open` or `open > n`.',
        observableCriteria: 'Produces valid Catalan count without generating invalid strings.',
      },
      {
        idSuffix: 'recall',
        kind: 'recall',
        title: 'Closed-book invariant check',
        durationMinutes: 10,
        required: true,
        instructions: 'Answer both recall prompts aloud without checking notes: `i > start` rationale and snapshot-copy invariant.',
        observableCriteria: 'Correctly distinguishes sibling deduplication from reusing identical elements along one branch.',
      },
      {
        idSuffix: 'revise',
        kind: 'revise',
        title: 'Log pruning bugs and schedule reattempt',
        durationMinutes: 10,
        required: true,
        instructions: 'Record any missed base case, forgotten pop/remove, or wrong `start` increment. Flag any assisted problem for a blank-editor reattempt in 3 days.',
        observableCriteria: 'Mistake log names exact bug category (state/prune/bound) and next review date.',
      },
    ],
  }),

  buildGuidedLesson({
    id: 'les.dsa.backtracking-permutations-pruning',
    moduleId: 'mod.dsa.trees-heaps',
    title: 'Permutations, Grid Search & Constraint Pruning',
    objective:
      'Use `used`/availability arrays and diagonal/column bit or boolean flags to enforce permutation and board constraints in O(1) per candidate.',
    objectiveIds: ['obj.dsa.recursion-backtracking'],
    resourceAssignments: [
      ref('res-am-dsa-backtracking', 'Pruning & Constraint Satisfaction', 'How O(1) validity flags replace linear board rescans.'),
      ref('res-usaco-complete-rec', 'Permutations & N-Queens patterns', 'Bounding factorials and early feasibility rejection.'),
      ref('res-am-dsa-divide-conquer', 'Divide and Conquer', 'Compare backtracking search with halving recursion (`pow(x, n)`).'),
    ],
    originalExercise: {
      prompt:
        'Implement an N-Queens solver in C++ or Java that tracks occupied columns, main diagonals (`r - c + n - 1`), and anti-diagonals (`r + c`) in three O(1) boolean arrays instead of scanning prior rows.',
      checks:
        'Verify solution counts for n = 1 (1), n = 2 (0), n = 3 (0), n = 4 (2), and n = 8 (92). Confirm all three boolean arrays return completely false after backtracking finishes.',
      hint: 'Each square on a main diagonal shares `r - c`; add `n - 1` to keep array indices non-negative.',
    },
    recallPrompts: [
      {
        prompt: 'Why is the upper bound on diagonal array sizes `2 * n - 1`?',
        answer: 'Both `r + c` and `r - c + (n - 1)` span integers from `0` through `2n - 2` inclusive, which is `2n - 1` distinct diagonals.',
      },
      {
        prompt: 'When does recursive halving (`pow(x, n)`) avoid backtracking blow-up?',
        answer: 'When each call delegates to only one smaller subproblem instead of branching over multiple choices, giving O(log n) calls instead of O(b^n).',
      },
    ],
    evidenceCriteria: [
      'Uses O(1) constraint checks for column and diagonal conflicts and restores them symmetrically.',
      'Handles `INT_MIN` / `Integer.MIN_VALUE` safely when negating exponent in binary exponentiation.',
    ],
    tasks: [
      {
        idSuffix: 'learn',
        kind: 'learn',
        title: 'Compare permutation vs combination state and O(1) pruning',
        durationMinutes: 15,
        required: true,
        resourceRefs: [
          ref('res-am-dsa-backtracking', 'Pruning & N-Queens', 'O(1) constraint tracking.'),
          ref('res-am-dsa-divide-conquer', 'Divide and Conquer', 'Contrast single-branch recursion vs branching search.'),
        ],
        instructions: 'Note how permutations iterate from 0 with a `used[]` array (unlike combinations starting at `start`), and derive the diagonal formulas.',
        observableCriteria: 'Written formulas for `r - c + (n - 1)` and `r + c` with index bounds.',
      },
      {
        idSuffix: 'understand',
        kind: 'understand',
        title: 'Estimate search space for N=4 and N=8',
        durationMinutes: 15,
        required: true,
        resourceRefs: [ref('res-usaco-complete-rec', 'Complete Search', 'Factorial pruning intuition.')],
        instructions: 'Sketch row 0 and row 1 of 4-Queens to show why placing one queen per row reduces `16 choose 4` down to at most `4! = 24` states before diagonal pruning.',
        observableCriteria: 'Shows exact count reduction from row uniqueness alone.',
      },
      {
        idSuffix: 'implement',
        kind: 'implement',
        title: 'Build O(1)-checked N-Queens solver',
        durationMinutes: 30,
        required: true,
        instructions: 'Implement the original exercise in C++ or Java and assert zero leftover `true` flags after top-level return.',
        observableCriteria: 'Matches counts 1, 0, 0, 2, 92 for n = 1, 2, 3, 4, 8.',
      },
      {
        idSuffix: 'practice',
        kind: 'practice',
        title: 'Solve permutations, partitioning, halving & N-Queens',
        durationMinutes: 55,
        required: true,
        problemRefs: [
          'leetcode:permutations',
          'leetcode:palindrome-partitioning',
          'leetcode:powx-n',
          'leetcode:n-queens',
        ],
        instructions: 'Solve all four problems. In `powx-n`, widen `n` to 64-bit signed integer (`long long` / `long`) before negating negative exponents.',
        observableCriteria: 'All four pass edge cases including negative minimum exponent and n = 1.',
      },
      {
        idSuffix: 'recall',
        kind: 'recall',
        title: 'Closed-book constraint formulas',
        durationMinutes: 10,
        required: true,
        instructions: 'Recall both diagonal index expressions, array sizes, and why `powx-n` needs 64-bit widening.',
        observableCriteria: 'States `0..2n-2` bounds and integer overflow reason accurately.',
      },
      {
        idSuffix: 'revise',
        kind: 'revise',
        title: 'Cleanly document backtracking complexity',
        durationMinutes: 10,
        required: true,
        instructions: 'Compare O(n!) worst-case N-Queens cost with O(n * 2^n) palindrome partitioning. Log any forgotten undo mutation.',
        observableCriteria: 'Complexity summary distinguishes auxiliary space from output size.',
      },
    ],
  }),

  buildGuidedLesson({
    id: 'les.dsa.binary-tree-traversals',
    moduleId: 'mod.dsa.trees-heaps',
    title: 'Binary Trees: DFS Traversals, Level-Order BFS & Structural Equality',
    objective:
      'Implement preorder, inorder, postorder (recursive and iterative stack intuition) plus queue-sized level-order BFS with explicit null handling.',
    objectiveIds: ['obj.dsa.trees-heaps'],
    resourceAssignments: [
      ref('res-am-dsa-binary-tree', 'Binary Tree Introduction', 'Node definitions, DFS traversal orders, and BFS level snapshots.'),
      ref('res-striver-a2z-hub', 'Binary Trees section', 'Free alternate reference for iterative DFS/BFS traversals.', 'Use only the binary tree traversal notes; skip advanced tree DP for now.'),
    ],
    originalExercise: {
      prompt:
        'Build a binary tree helper in C++ or Java supporting recursive preorder/inorder/postorder, iterative inorder using an explicit stack, and level-order BFS grouped into per-level lists by snapshotting `queue.size()` before dequeuing each level.',
      checks:
        'Test an empty tree (all return []), a single node, a left-skewed 4-node chain, and a complete 7-node tree. Confirm iterative inorder matches recursive inorder identically.',
      hint: 'In BFS, capture `levelSize = queue.size()` once per outer loop iteration so newly enqueued children wait for the next level list.',
    },
    recallPrompts: [
      {
        prompt: 'Why is space complexity O(H) for DFS vs O(W) for BFS?',
        answer: 'DFS holds one root-to-leaf path on the call/explicit stack (up to height H: O(log N) balanced, O(N) skewed), while BFS holds the widest level frontier (up to ~N/2 nodes in a complete tree).',
      },
      {
        prompt: 'Why is `sameTree(a, b)` insufficient to test symmetry without mirroring child pairs?',
        answer: 'Symmetry compares `left.left` with `right.right` and `left.right` with `right.left`, not left-to-left.',
      },
    ],
    evidenceCriteria: [
      'Writes null checks cleanly before dereferencing node children in all traversals.',
      'States O(N) time and distinguishes O(H) stack space from O(W) queue width.',
    ],
    tasks: [
      {
        idSuffix: 'learn',
        kind: 'learn',
        title: 'Study DFS orders and level-snapshot BFS',
        durationMinutes: 20,
        required: true,
        resourceRefs: [ref('res-am-dsa-binary-tree', 'Binary Tree Introduction', 'DFS/BFS definitions and complexity.')],
        instructions: 'Diagram a 7-node binary tree and write out preorder, inorder, postorder, and level-order outputs.',
        observableCriteria: 'All four traversal outputs match the drawn tree.',
      },
      {
        idSuffix: 'understand',
        kind: 'understand',
        title: 'Contrast recursive stack vs explicit stack for inorder',
        durationMinutes: 15,
        required: true,
        resourceRefs: [ref('res-striver-a2z-hub', 'Binary Trees / Iterative Inorder', 'Explicit stack equivalence.')],
        instructions: 'Trace the push-left-then-pop-visit-right loop on a 3-node skewed tree and identify the exact moment the node is emitted.',
        observableCriteria: 'Trace shows each node pushed and popped exactly once.',
      },
      {
        idSuffix: 'implement',
        kind: 'implement',
        title: 'Implement all four traversals + iterative inorder',
        durationMinutes: 25,
        required: true,
        instructions: 'Code the original exercise in C++ (`struct TreeNode`) or Java (`class TreeNode`) and run the four structural edge tests.',
        observableCriteria: 'Empty, singleton, skewed, and complete trees pass with identical recursive/iterative inorder.',
      },
      {
        idSuffix: 'practice',
        kind: 'practice',
        title: 'Solve core traversal and structural equality problems',
        durationMinutes: 50,
        required: true,
        problemRefs: [
          'leetcode:binary-tree-preorder-traversal',
          'leetcode:binary-tree-inorder-traversal',
          'leetcode:binary-tree-postorder-traversal',
          'leetcode:binary-tree-level-order-traversal',
          'leetcode:same-tree',
          'leetcode:symmetric-tree',
        ],
        instructions: 'Solve all six Easy/Medium problems without copying notes. Include iterative stack solution for at least one DFS traversal.',
        observableCriteria: 'All six accepted; null/empty roots return cleanly.',
      },
      {
        idSuffix: 'practice-stretch',
        kind: 'practice',
        title: 'Stretch: Zigzag levels and tree inversion',
        durationMinutes: 25,
        required: false,
        problemRefs: [
          'leetcode:binary-tree-zigzag-level-order-traversal',
          'leetcode:invert-binary-tree',
        ],
        instructions: 'Optional: write zigzag level order by writing into index `i` vs `levelSize - 1 - i` without reversing twice.',
        observableCriteria: 'O(N) time with no redundant reversals.',
      },
      {
        idSuffix: 'recall',
        kind: 'recall',
        title: 'Explain O(H) vs O(W) and symmetry pairing',
        durationMinutes: 10,
        required: true,
        instructions: 'Answer both recall prompts closed-book with a concrete tree shape favoring DFS and one favoring BFS.',
        observableCriteria: 'Mentions skewed chain (DFS O(N) vs BFS O(1)) and complete tree (DFS O(log N) vs BFS O(N)).',
      },
      {
        idSuffix: 'revise',
        kind: 'revise',
        title: 'Record traversal pitfalls',
        durationMinutes: 10,
        required: true,
        instructions: 'Note whether any solution forgot to guard `root == null` or mutated `queue.size()` inside the BFS inner loop.',
        observableCriteria: 'Checklist updated with concrete test cases.',
      },
    ],
  }),

  buildGuidedLesson({
    id: 'les.dsa.binary-tree-summaries-lca',
    moduleId: 'mod.dsa.trees-heaps',
    title: 'Tree Postorder Summaries: Diameter, Views, LCA & Serialization',
    objective:
      'Combine child summaries in a single O(N) postorder pass, distinguish LCA identity checks when a target might be absent, and design lossless null-marked serialization.',
    objectiveIds: ['obj.dsa.trees-heaps'],
    resourceAssignments: [
      ref('res-am-dsa-binary-tree', 'Tree Height, Diameter & LCA patterns', 'Single-pass postorder aggregation vs naive O(N^2) height recomputation.'),
      ref('res-striver-a2z-hub', 'Binary Trees / Hard patterns', 'Alternate reference for views, max path sum, and codec.'),
    ],
    originalExercise: {
      prompt:
        'Implement (1) a single-pass postorder function returning height (in nodes), diameter (in edges), and balance flag, and (2) an identity-based LCA that tracks a 2-bit presence mask (`1` for p, `2` for q) so it returns null if either target is missing.',
      checks:
        'Empty tree: height 0, diameter 0, balanced true. Singleton: diameter 0. Four-node chain: height 4, diameter 3, unbalanced. LCA on tree 8->(3->(1,6), 12): LCA(1,6)=3, LCA(6,6)=6, and an external node with value 6 counts as absent (returns null).',
      hint: 'Keep units explicit: height in nodes (`1 + max(lh, rh)`), crossing diameter in edges (`lh + rh`). Compare pointer/reference identity for p and q, not node values.',
    },
    recallPrompts: [
      {
        prompt: 'What bug appears if the classic LCA recursion returns immediately upon matching `p` when `q` is not in the tree?',
        answer: 'It falsely reports `p` as the LCA even though `q` is missing. Requiring a 2-bit presence mask at the root prevents false positives (and handles `p == q` by setting both bits on the matching node).',
      },
      {
        prompt: 'In maximum path sum, why can a node return only one downward branch to its parent while updating the global best with both branches?',
        answer: 'A valid simple path cannot fork upward through a parent after already splitting across both children, so only `node.val + max(0, leftGain, rightGain)` extends upward.',
      },
    ],
    evidenceCriteria: [
      'Avoids O(N^2) repeated height calls by returning a composite postorder summary.',
      'Handles all-negative trees cleanly in maximum path sum by initializing best to first/sentinel below valid sums.',
      'Uses explicit null tokens in preorder serialization to make deserialization unambiguous.',
    ],
    tasks: [
      {
        idSuffix: 'learn',
        kind: 'learn',
        title: 'Study postorder summaries and null-marked codecs',
        durationMinutes: 20,
        required: true,
        resourceRefs: [ref('res-am-dsa-binary-tree', 'Advanced Binary Tree Patterns', 'Single-pass postorder and serialization.')],
        instructions: 'Review how bottom-up child summaries carry only what the parent needs, and why inorder alone cannot reconstruct a tree without preorder/postorder or null markers.',
        observableCriteria: 'Notes distinguish node-count height from edge-count diameter.',
      },
      {
        idSuffix: 'understand',
        kind: 'understand',
        title: 'Dry-run all-negative path sum and absent-target LCA',
        durationMinutes: 15,
        required: true,
        resourceRefs: [ref('res-striver-a2z-hub', 'Binary Trees', 'Verify clamping child gains to 0.')],
        instructions: 'Trace max path sum on `-5 -> (left: -2 -> right: -3, right: -9)` and trace 2-bit LCA when `q` is absent.',
        observableCriteria: 'Reports `-2` as max path sum (not `0`) and `null` for missing `q`.',
      },
      {
        idSuffix: 'implement',
        kind: 'implement',
        title: 'Code single-pass summary and identity-checked LCA',
        durationMinutes: 30,
        required: true,
        instructions: 'Write both functions from the original exercise in C++ or Java and execute all empty/chain/absent-node tests.',
        observableCriteria: 'All edge checks pass in a single O(N) traversal per query.',
      },
      {
        idSuffix: 'practice',
        kind: 'practice',
        title: 'Solve tree summaries, views, LCA & reconstruction',
        durationMinutes: 60,
        required: true,
        problemRefs: [
          'leetcode:diameter-of-binary-tree',
          'leetcode:binary-tree-right-side-view',
          'leetcode:lowest-common-ancestor-of-a-binary-tree',
          'leetcode:binary-tree-paths',
          'leetcode:construct-binary-tree-from-preorder-and-inorder-traversal',
        ],
        instructions: 'Solve all five problems. Use a hash map of inorder value indices so reconstruction runs in O(N) rather than O(N^2).',
        observableCriteria: 'All five pass; reconstruction confirms distinct-value precondition.',
      },
      {
        idSuffix: 'practice-stretch',
        kind: 'practice',
        title: 'Stretch: Maximum Path Sum & Binary Tree Codec',
        durationMinutes: 45,
        required: false,
        problemRefs: [
          'leetcode:binary-tree-maximum-path-sum',
          'leetcode:serialize-and-deserialize-binary-tree',
        ],
        instructions: 'Optional Hard pair: clamp negative downward gains to 0 and serialize with explicit `#` null tokens.',
        observableCriteria: 'Round-trips empty, negative, and skewed trees cleanly.',
      },
      {
        idSuffix: 'recall',
        kind: 'recall',
        title: 'Closed-book LCA and branching-path check',
        durationMinutes: 10,
        required: true,
        instructions: 'Explain both recall prompts without looking at code.',
        observableCriteria: 'Clearly states why parent-extension cannot fork and why naive LCA fails on missing targets.',
      },
      {
        idSuffix: 'revise',
        kind: 'revise',
        title: 'Audit edge vs node unit consistency',
        durationMinutes: 10,
        required: true,
        instructions: 'Inspect all tree solutions for off-by-one confusion between height-in-nodes and diameter-in-edges; tag missed cases.',
        observableCriteria: 'Unit comment added to each summary helper and reattempt scheduled if needed.',
      },
    ],
  }),

  buildGuidedLesson({
    id: 'les.dsa.bst-invariants',
    moduleId: 'mod.dsa.trees-heaps',
    title: 'Binary Search Trees: Strict Bounds, Sorted Inorder & Iterators',
    objective:
      'Enforce ancestor-inherited strict `(lo, hi)` bounds when validating BSTs, exploit sorted inorder traversal, and implement lazy O(H)-space BST iteration.',
    objectiveIds: ['obj.dsa.trees-heaps'],
    resourceAssignments: [
      ref('res-am-dsa-bst', 'BST Introduction', 'Search, insert, delete, validation bounds, and kth smallest.'),
      ref('res-am-dsa-avl-tree', 'AVL Tree (conceptual only)', 'Understand why unbalanced BSTs degrade to O(N) height and how rotations bound H to O(log N).', 'Skip hand-implementing full AVL delete rotations unless targeting deep stretch.'),
      ref('res-striver-a2z-hub', 'Binary Search Trees section', 'Free alternate walkthrough of BST validation and deletion cases.'),
    ],
    originalExercise: {
      prompt:
        'Write a strict BST validator using optional/nullable ancestor bounds (so `INT_MIN`/`INT_MAX` values work without sentinel overflow!) and a two-child BST delete function that replaces the target with its inorder successor and removes that successor from the right subtree.',
      checks:
        'Test a deceptive tree where root 10 has left 5 with right child 12 (invalid!). Test a single node holding `INT_MIN` and another holding `INT_MAX` (both valid!). Test deleting a root that has two children and verify inorder remains strictly increasing.',
      hint: 'Use nullable `Integer`/`Long` bounds in Java or `const int*`/`std::optional<int>` in C++ rather than sentinel magic numbers.',
    },
    recallPrompts: [
      {
        prompt: 'Why is checking only `left.val < node.val < right.val` insufficient to validate a BST?',
        answer: 'A node deep in the left subtree can be smaller than its own parent while still exceeding an ancestor, violating the global strict ordering invariant.',
      },
      {
        prompt: 'What is the amortized time per `next()` call on a stack-based BST iterator?',
        answer: 'O(1) amortized, because across all N nodes each node is pushed onto the stack once and popped once, while peak stack memory is O(H).',
      },
    ],
    evidenceCriteria: [
      'Uses sentinel-free strict `(lo, hi)` bounds handling extreme 32-bit integer values.',
      'Explains BST operations as O(H), distinguishing balanced O(log N) from degenerate O(N).',
    ],
    tasks: [
      {
        idSuffix: 'learn',
        kind: 'learn',
        title: 'Study strict BST invariants and balance motivation',
        durationMinutes: 20,
        required: true,
        resourceRefs: [
          ref('res-am-dsa-bst', 'BST Introduction', 'Operations and validation bounds.'),
          ref('res-am-dsa-avl-tree', 'AVL Tree', 'Height-balance intuition (conceptual).'),
        ],
        instructions: 'Review BST search/insert/delete and why self-balancing trees guarantee O(log N) height.',
        observableCriteria: 'Notes distinguish local child checks from global ancestor ranges.',
      },
      {
        idSuffix: 'understand',
        kind: 'understand',
        title: 'Trace sentinel overflow and two-child deletion',
        durationMinutes: 15,
        required: true,
        resourceRefs: [ref('res-striver-a2z-hub', 'BST Delete Node', 'Successor replacement logic.')],
        instructions: 'Draw a counterexample that passes local parent-child checks yet fails strict bounds, and trace deleting a node with two children.',
        observableCriteria: 'Shows successor has no left child, making recursive removal trivial.',
      },
      {
        idSuffix: 'implement',
        kind: 'implement',
        title: 'Implement sentinel-free validator and successor delete',
        durationMinutes: 25,
        required: true,
        instructions: 'Implement the original exercise in C++ or Java and run extreme-value and deceptive-subtree tests.',
        observableCriteria: 'Handles `INT_MIN`/`INT_MAX` cleanly and keeps strict sorted inorder after deletes.',
      },
      {
        idSuffix: 'practice',
        kind: 'practice',
        title: 'Solve core BST validation, construction & iterator problems',
        durationMinutes: 55,
        required: true,
        problemRefs: [
          'leetcode:validate-binary-search-tree',
          'leetcode:convert-sorted-array-to-binary-search-tree',
          'leetcode:kth-smallest-element-in-a-bst',
          'leetcode:minimum-absolute-difference-in-bst',
          'leetcode:binary-search-tree-iterator',
        ],
        instructions: 'Solve all five problems. Use an iterative stack or streaming inorder counter for `kth-smallest` so it stops early at `k`.',
        observableCriteria: 'All five pass; iterator uses O(H) auxiliary space.',
      },
      {
        idSuffix: 'practice-stretch',
        kind: 'practice',
        title: 'Stretch: Trim a Binary Search Tree',
        durationMinutes: 20,
        required: false,
        problemRefs: ['leetcode:trim-a-binary-search-tree'],
        instructions: 'Optional: prune whole out-of-range subtrees in O(N) without touching surviving links unnecessarily.',
        observableCriteria: 'Passes when root itself falls outside `[low, high]`.',
      },
      {
        idSuffix: 'recall',
        kind: 'recall',
        title: 'Closed-book amortized iterator and strict bounds check',
        durationMinutes: 10,
        required: true,
        instructions: 'Explain both recall prompts without notes.',
        observableCriteria: 'Accurately states amortized push/pop charge and strict inequality rule.',
      },
      {
        idSuffix: 'revise',
        kind: 'revise',
        title: 'Review duplicates policy & complexity claims',
        durationMinutes: 10,
        required: true,
        instructions: 'Double-check whether your notes ever claimed "BST search is always O(log N)" — revise to O(H) unless balanced.',
        observableCriteria: 'All complexity notes explicitly specify O(H).',
      },
    ],
  }),

  buildGuidedLesson({
    id: 'les.dsa.heaps-priority-queues',
    moduleId: 'mod.dsa.trees-heaps',
    title: 'Heaps & Priority Queues: Top-K, K-Way Merge & Streaming Median',
    objective:
      'Pick min-heap vs max-heap deliberately, bound Top-K memory to O(K), merge sorted streams in O(N log K), and balance two heaps for O(log N) streaming medians.',
    objectiveIds: ['obj.dsa.trees-heaps'],
    resourceAssignments: [
      ref('res-am-dsa-heaps', 'Heaps Introduction', 'Array-backed binary heap invariants, heapify O(N), and Top-K pattern.'),
      ref('res-am-dsa-divide-conquer', 'Divide and Conquer', 'Compare Quickselect average O(N) vs bounded min-heap O(N log K).'),
      ref('res-striver-a2z-hub', 'Heaps / Priority Queues', 'Free alternate reference for k-way merge and two-heap median.'),
    ],
    originalExercise: {
      prompt:
        'Implement a StreamingMedian structure using a lower max-heap (`lo`) and upper min-heap (`hi`) obeying `0 <= lo.size() - hi.size() <= 1` and `lo.top() <= hi.top()`. Guard against calling `findMedian()` on an empty stream and avoid integer overflow when averaging two extreme ints.',
      checks:
        'Feed [5, 1, 10, 2, 8] and expect medians [5, 3, 5, 3.5, 5]. Also feed [INT_MAX, INT_MAX] and verify the mean equals `INT_MAX` without overflow (`lo + (hi - lo) / 2.0`).',
      hint: 'Push every new value into `lo`, move `lo.top()` to `hi`, and if `hi.size() > lo.size()` move `hi.top()` back to `lo` — this preserves ordering in three uniform lines.',
    },
    recallPrompts: [
      {
        prompt: 'Why use a min-heap of size K (not a max-heap of size N) to find the K largest elements?',
        answer: 'The min-heap exposes the smallest element currently retained in the Top-K frontier so anything smaller can be discarded immediately, lowering time to O(N log K) and space to O(K).',
      },
      {
        prompt: 'Why is bottom-up `buildHeap` (heapify) O(N) instead of O(N log N)?',
        answer: 'Most nodes lie near the bottom and sift down only a few levels; the weighted sum of `nodes_at_height * height` converges to O(N).',
      },
    ],
    evidenceCriteria: [
      'States exact comparator direction in C++ (`priority_queue` is max-heap by default) and Java (`PriorityQueue` is min-heap by default).',
      'Maintains two-heap size and ordering invariants cleanly with overflow-safe median averaging.',
    ],
    tasks: [
      {
        idSuffix: 'learn',
        kind: 'learn',
        title: 'Study heap invariants and language comparator defaults',
        durationMinutes: 20,
        required: true,
        resourceRefs: [ref('res-am-dsa-heaps', 'Heaps Introduction', 'Binary heap operations and Top-K template.')],
        instructions: 'Note parent/child array index math (`(i-1)/2`, `2i+1`, `2i+2`) and default ordering: C++ max-heap vs Java min-heap.',
        observableCriteria: 'Comparison table lists comparator traps (avoid `a - b` subtraction overflow in Java!).',
      },
      {
        idSuffix: 'understand',
        kind: 'understand',
        title: 'Trace two-heap rebalancing and K-way frontier',
        durationMinutes: 15,
        required: true,
        resourceRefs: [ref('res-am-dsa-divide-conquer', 'Divide and Conquer', 'Contrast Quickselect vs heap Top-K.')],
        instructions: 'Trace [5, 1, 10, 2] through `lo`/`hi` heaps after every push and explain why `lo.size()` stays equal to or 1 ahead of `hi.size()`.',
        observableCriteria: 'Every step preserves both invariants.',
      },
      {
        idSuffix: 'implement',
        kind: 'implement',
        title: 'Build overflow-safe StreamingMedian class',
        durationMinutes: 25,
        required: true,
        instructions: 'Implement the original exercise in C++ or Java and test empty-stream guard plus `[INT_MAX, INT_MAX]`.',
        observableCriteria: 'All medians match exactly with zero signed integer overflow.',
      },
      {
        idSuffix: 'practice',
        kind: 'practice',
        title: 'Solve core Top-K and scheduling heap problems',
        durationMinutes: 60,
        required: true,
        problemRefs: [
          'leetcode:kth-largest-element-in-a-stream',
          'leetcode:kth-largest-element-in-an-array',
          'leetcode:top-k-frequent-elements',
          'leetcode:k-closest-points-to-origin',
          'leetcode:task-scheduler',
        ],
        instructions: 'Solve all five problems using explicit bounded-heap or bucket/greedy reasoning. Avoid integer subtraction comparators.',
        observableCriteria: 'All five accepted with stated O(N log K) or better bounds.',
      },
      {
        idSuffix: 'practice-stretch',
        kind: 'practice',
        title: 'Stretch: Merge K Sorted Lists & Find Median',
        durationMinutes: 40,
        required: false,
        problemRefs: [
          'leetcode:merge-k-sorted-lists',
          'leetcode:find-median-from-data-stream',
        ],
        instructions: 'Optional Hard pair: skip null list heads before pushing to the k-way min-heap.',
        observableCriteria: 'Handles empty lists array and all-null entries safely.',
      },
      {
        idSuffix: 'recall',
        kind: 'recall',
        title: 'Closed-book heapify and Top-K direction check',
        durationMinutes: 10,
        required: true,
        instructions: 'Answer both recall prompts and recite C++/Java default heap types without notes.',
        observableCriteria: 'Zero confusion between min-heap and max-heap choice.',
      },
      {
        idSuffix: 'revise',
        kind: 'revise',
        title: 'Audit comparators for overflow and tie handling',
        durationMinutes: 10,
        required: true,
        instructions: 'Replace any `b - a` comparator with `Integer.compare` / `<` strict weak ordering and record review items.',
        observableCriteria: 'All written comparators obey strict weak ordering.',
      },
    ],
  }),

  // ----------------------------------------------------------------------------
  // mod.dsa.graphs-dp (7 lessons)
  // ----------------------------------------------------------------------------
  buildGuidedLesson({
    id: 'les.dsa.greedy-intervals',
    moduleId: 'mod.dsa.graphs-dp',
    title: 'Greedy Exchange Arguments & Interval Merging/Scheduling',
    objective:
      'Match interval sort keys (start vs end time) to the exact objective, justify greedy choices via exchange arguments, and construct counterexamples for broken heuristics.',
    objectiveIds: ['obj.dsa.greedy-intervals'],
    resourceAssignments: [
      ref('res-am-dsa-intervals', 'Intervals Introduction', 'Merge, insert, non-overlapping intervals, and touching-boundary rules.'),
      ref('res-am-dsa-greedy', 'Greedy Introduction', 'Exchange arguments and verifying when greedy fails (e.g. arbitrary coin sets).'),
      ref('res-striver-intervals', 'Merge Overlapping Intervals', 'Free alternate walkthrough.'),
      ref('res-striver-greedy', 'Jump Game I', 'Free alternate walkthrough of farthest-reach greedy invariant.'),
    ],
    originalExercise: {
      prompt:
        'Implement (1) `mergeIntervals` where touching endpoints `[1,3]` and `[3,5]` merge, and (2) `maxNonOverlapping` (activity selection) sorting by earliest end time where `[1,3]` and `[3,5]` are compatible. Also write down a 3-interval counterexample showing why shortest-duration-first fails `maxNonOverlapping`.',
      checks:
        'Verify merge on `[[3,5],[1,3],[2,4]]` -> `[[1,5]]`, empty input -> `[]`. Verify maxNonOverlapping on `[[1,5],[2,3],[3,6],[5,7]]` -> 2 (or with `[1,3],[3,5]` -> 2). Counterexample: `[1,5], [4,6], [5,9]` (shortest `[4,6]` picks 1, optimal picks 2).',
      hint: 'Merging wants overlaps contiguous, so sort by start. Maximizing disjoint count wants maximum remaining room after each pick, so sort by end.',
    },
    recallPrompts: [
      {
        prompt: 'Why does sorting by start time fail to maximize the count of non-overlapping intervals?',
        answer: 'A very long interval starting early blocks multiple shorter intervals inside it. Choosing the earliest-ending compatible interval never leaves less remaining time than any optimal first pick (exchange argument).',
      },
      {
        prompt: 'In `mergeIntervals`, why update `currentEnd = max(currentEnd, nextEnd)` instead of `currentEnd = nextEnd`?',
        answer: 'The next interval may be completely contained inside the current interval (`[1,10]` followed by `[2,5]`).',
      },
    ],
    evidenceCriteria: [
      'States explicitly whether touching endpoints overlap or are compatible.',
      'Provides both an exchange proof sketch and a concrete counterexample for a tempting wrong greedy rule.',
    ],
    tasks: [
      {
        idSuffix: 'learn',
        kind: 'learn',
        title: 'Study interval sort keys and greedy exchange proofs',
        durationMinutes: 20,
        required: true,
        resourceRefs: [
          ref('res-am-dsa-intervals', 'Intervals Introduction', 'Merging vs scheduling rules.'),
          ref('res-am-dsa-greedy', 'Greedy Introduction', 'Exchange argument template.'),
        ],
        instructions: 'Compare start-sorted merge, end-sorted selection, and min-heap room allocation.',
        observableCriteria: 'Three-row table pairs goal, sort key, and tie/touching semantics.',
      },
      {
        idSuffix: 'understand',
        kind: 'understand',
        title: 'Build counterexamples for two broken heuristics',
        durationMinutes: 15,
        required: true,
        resourceRefs: [ref('res-striver-greedy', 'Jump Game (Greedy)', 'Invariant thinking.')],
        instructions: 'Write concrete 3-interval counterexamples proving earliest-start and shortest-length both fail activity selection.',
        observableCriteria: 'Both counterexamples clearly beat the naive heuristic by >= 1 interval.',
      },
      {
        idSuffix: 'implement',
        kind: 'implement',
        title: 'Implement mergeIntervals & maxNonOverlapping',
        durationMinutes: 25,
        required: true,
        instructions: 'Code both functions in C++ or Java with full nested/touching/unsorted/empty tests.',
        observableCriteria: 'Passes all checks including `[1,10]` containing `[2,5]`.',
      },
      {
        idSuffix: 'practice',
        kind: 'practice',
        title: 'Solve core interval and greedy problems',
        durationMinutes: 60,
        required: true,
        problemRefs: [
          'leetcode:merge-intervals',
          'leetcode:insert-interval',
          'leetcode:non-overlapping-intervals',
          'leetcode:jump-game-ii',
          'leetcode:gas-station',
        ],
        instructions: 'Solve all five problems. For `gas-station`, write out why resetting start to `i + 1` never skips a valid start between old `start` and `i`.',
        observableCriteria: 'All five accepted in O(N log N) (intervals) or O(N) (jump/gas).',
      },
      {
        idSuffix: 'practice-stretch',
        kind: 'practice',
        title: 'Stretch: Burst Balloons (arrows) & Candy',
        durationMinutes: 35,
        required: false,
        problemRefs: [
          'leetcode:minimum-number-of-arrows-to-burst-balloons',
          'leetcode:candy',
        ],
        instructions: 'Optional: verify touching endpoint semantics in arrows (`xend >= nextStart` shares one arrow) and two-pass constraints in Candy.',
        observableCriteria: 'No overflow on extreme arrow coordinates when sorting.',
      },
      {
        idSuffix: 'recall',
        kind: 'recall',
        title: 'Defend greedy choice closed-book',
        durationMinutes: 10,
        required: true,
        instructions: 'Answer both recall prompts and contrast closed vs half-open touching intervals.',
        observableCriteria: 'Clean exchange argument without hand-waving.',
      },
      {
        idSuffix: 'revise',
        kind: 'revise',
        title: 'Check comparator overflow & mistake log',
        durationMinutes: 10,
        required: true,
        instructions: 'Audit interval comparators against extreme `[-2^31, 2^31-1]` endpoints and tag missed edge cases.',
        observableCriteria: 'Zero subtraction-based comparators remain.',
      },
    ],
  }),

  buildGuidedLesson({
    id: 'les.dsa.graphs-bfs-dfs',
    moduleId: 'mod.dsa.graphs-dp',
    title: 'Graphs: Adjacency Lists, Components, Grid BFS/DFS & Multi-Source BFS',
    objective:
      'Represent sparse graphs with adjacency lists, mark nodes visited on discovery to prevent queue bloat, sweep disconnected components, and run multi-source BFS for simultaneous nearest distances.',
    objectiveIds: ['obj.dsa.graphs-traversal'],
    resourceAssignments: [
      ref('res-am-dsa-graphs', 'Graphs Introduction', 'Adjacency lists vs matrices and O(V+E) complexity.'),
      ref('res-am-dsa-bfs', 'BFS Introduction', 'Level distances and multi-source queue seeding.'),
      ref('res-am-dsa-dfs', 'DFS Introduction', 'Flood-fill and recursive vs iterative DFS.'),
      ref('res-striver-bfs-sp', 'Shortest Path in Unweighted Graph (BFS)', 'Free alternate proof of unweighted BFS optimality.'),
      ref('res-striver-graph-trav', 'Graph Traversal Techniques', 'Free alternate walkthrough of components.'),
    ],
    originalExercise: {
      prompt:
        'Implement a grid multi-source BFS in C++ or Java that seeds every `0` cell at distance 0 simultaneously and returns the shortest 4-directional step count to the nearest `0` for every cell. Return `-1` for cells if no `0` exists in the grid.',
      checks:
        'Test a 3x3 grid with two `0` corners (verify center gets distance 2), an all-`0` grid (all 0), an all-`1` grid (all -1), and a 1x1 grid. Assert every cell is enqueued at most once.',
      hint: 'Initialize distances to `-1` and use `dist[nr][nc] == -1` as the single source of truth for both unvisited status and distance storage.',
    },
    recallPrompts: [
      {
        prompt: 'Why should you mark a vertex visited when enqueueing it in BFS rather than when popping it?',
        answer: 'Marking on dequeue allows multiple neighbors to push the same vertex repeatedly before it is popped, wasting queue memory and redundant edge checks (still correct if checked on pop, but slower on dense graphs).',
      },
      {
        prompt: 'Why does multi-source BFS avoid running V separate single-source BFS calls?',
        answer: 'Seeding all sources at distance 0 effectively adds a virtual super-source with zero-cost edges to every real source, producing exact nearest-source distances in one O(V + E) pass.',
      },
    ],
    evidenceCriteria: [
      'Uses adjacency lists for sparse graphs and sweeps all vertices for disconnected components.',
      'Marks discovery on enqueue and derives O(V + E) or O(R * C) time and space.',
    ],
    tasks: [
      {
        idSuffix: 'learn',
        kind: 'learn',
        title: 'Study adjacency representations and BFS/DFS mechanics',
        durationMinutes: 20,
        required: true,
        resourceRefs: [
          ref('res-am-dsa-graphs', 'Graphs Introduction', 'Representations and trade-offs.'),
          ref('res-am-dsa-bfs', 'BFS Introduction', 'Queue invariants and multi-source seeding.'),
          ref('res-am-dsa-dfs', 'DFS Introduction', 'Component sweeping.'),
        ],
        instructions: 'Compare adjacency matrix O(V^2) vs list O(V+E) memory and list the four direction vectors cleanly.',
        observableCriteria: 'Notes justify why sparse graphs use adjacency lists.',
      },
      {
        idSuffix: 'understand',
        kind: 'understand',
        title: 'Compare mark-on-push vs mark-on-pop on a 3x3 grid',
        durationMinutes: 15,
        required: true,
        resourceRefs: [ref('res-striver-bfs-sp', 'Unweighted BFS Shortest Path', 'Level monotonicity proof.')],
        instructions: 'Count exact queue pushes on a 3x3 all-open grid starting from `(0,0)` for mark-on-push vs mark-on-pop.',
        observableCriteria: 'Shows mark-on-push enqueues exactly 9 cells while mark-on-pop enqueues duplicates.',
      },
      {
        idSuffix: 'implement',
        kind: 'implement',
        title: 'Build multi-source nearest-zero BFS',
        durationMinutes: 25,
        required: true,
        instructions: 'Implement the original exercise in C++ or Java and assert push count <= R * C.',
        observableCriteria: 'All four test grids pass including no-zero and 1x1 grids.',
      },
      {
        idSuffix: 'practice',
        kind: 'practice',
        title: 'Solve core BFS/DFS and multi-source grid problems',
        durationMinutes: 65,
        required: true,
        problemRefs: [
          'leetcode:number-of-islands',
          'leetcode:rotting-oranges',
          'leetcode:01-matrix',
          'leetcode:clone-graph',
          'leetcode:pacific-atlantic-water-flow',
        ],
        instructions: 'Solve all five problems. In `pacific-atlantic`, reverse the flow from ocean borders inward so two O(R*C) traversals replace naive per-cell DFS.',
        observableCriteria: 'All five accepted with O(V+E) / O(R*C) bounds.',
      },
      {
        idSuffix: 'practice-stretch',
        kind: 'practice',
        title: 'Stretch: State-space BFS (Word Ladder & Open the Lock)',
        durationMinutes: 40,
        required: false,
        problemRefs: ['leetcode:word-ladder', 'leetcode:open-the-lock'],
        instructions: 'Optional: treat strings/combinations as implicit unweighted graph vertices.',
        observableCriteria: 'Marks generated neighbors visited before pushing; handles unreachable end cleanly.',
      },
      {
        idSuffix: 'recall',
        kind: 'recall',
        title: 'Closed-book BFS shortest-path proof',
        durationMinutes: 10,
        required: true,
        instructions: 'Answer both recall prompts and explain why BFS fails on weighted edges with differing positive costs.',
        observableCriteria: 'Mentions FIFO preserves non-decreasing hop count only for uniform weights.',
      },
      {
        idSuffix: 'revise',
        kind: 'revise',
        title: 'Audit bounds checks and visited resets',
        durationMinutes: 10,
        required: true,
        instructions: 'Review whether `rotting-oranges` handles zero initial fresh oranges (returns 0 immediately) and update mistake log.',
        observableCriteria: 'All edge cases documented.',
      },
    ],
  }),

  buildGuidedLesson({
    id: 'les.dsa.graphs-cycles-topo-bipartite',
    moduleId: 'mod.dsa.graphs-dp',
    title: 'Directed Cycles, Bipartite Two-Coloring & Topological Sort (Kahn)',
    objective:
      'Distinguish undirected parent checks from directed 3-color active-stack cycle detection, two-color graphs to test bipartiteness, and order DAG dependencies with Kahn’s indegree queue.',
    objectiveIds: ['obj.dsa.graphs-traversal'],
    resourceAssignments: [
      ref('res-am-dsa-topo', 'Topological Sort Introduction', 'Kahn’s BFS indegree algorithm and DFS postorder.'),
      ref('res-striver-topo', 'Topological Sort / Kahn Algorithm', 'Free alternate walkthrough with cycle detection check.'),
      ref('res-usaco-graph-trav', 'Graph Traversal', 'Bipartite two-coloring and connected components.'),
    ],
    originalExercise: {
      prompt:
        'Given `n` tasks and directed prerequisite edges `(u -> v)` meaning `u` precedes `v`, implement both (1) Kahn’s algorithm returning a topological order or empty list if a cycle exists, and (2) 3-color DFS (`0 = unvisited`, `1 = active`, `2 = done`) reporting whether a directed cycle exists.',
      checks:
        'Test a diamond DAG (`0->1, 0->2, 1->3, 2->3`: valid order, NOT a cycle!), a 2-cycle (`0->1, 1->0`: empty / cycle true), a self-loop (`2->2`: cycle true), and disconnected vertices with no edges.',
      hint: 'In a directed graph, hitting a `done` (color 2) node from another branch is a cross/forward edge in a diamond — only hitting an `active` (color 1) ancestor is a back edge (cycle).',
    },
    recallPrompts: [
      {
        prompt: 'How does Kahn’s algorithm prove whether a directed graph contains a cycle?',
        answer: 'Vertices inside or blocked by a directed cycle never reach indegree 0, so the emitted topological list has strictly fewer than `V` vertices.',
      },
      {
        prompt: 'What characterizes a bipartite graph in terms of cycles?',
        answer: 'A graph is bipartite if and only if it contains no odd-length cycle; two-coloring every component catches any conflict edge linking two same-color endpoints.',
      },
    ],
    evidenceCriteria: [
      'Correctly handles diamond DAGs without false-positive cycle reports.',
      'Sweeps every component for both two-coloring and cycle detection.',
    ],
    tasks: [
      {
        idSuffix: 'learn',
        kind: 'learn',
        title: 'Study 3-color DFS, Kahn’s queue, and two-coloring',
        durationMinutes: 20,
        required: true,
        resourceRefs: [
          ref('res-am-dsa-topo', 'Topological Sort Introduction', 'Kahn and DFS postorder.'),
          ref('res-striver-topo', 'Kahn Algorithm', 'Indegree reduction trace.'),
        ],
        instructions: 'Write down edge direction conventions clearly (`prereq -> course` vs `course -> prereq`) before writing code.',
        observableCriteria: 'Notes distinguish undirected parent check from directed active-stack color 1.',
      },
      {
        idSuffix: 'understand',
        kind: 'understand',
        title: 'Contrast diamond DAG vs cycle under 2-color vs 3-color DFS',
        durationMinutes: 15,
        required: true,
        resourceRefs: [ref('res-usaco-graph-trav', 'Graph Traversal', 'Component coloring invariants.')],
        instructions: 'Trace 2-color visited on `0->1, 0->2, 1->3, 2->3` to show the false cycle bug, then fix with color 1 vs 2.',
        observableCriteria: 'Clearly marks `0->2->3` edge as cross/forward to color-2 node `3`.',
      },
      {
        idSuffix: 'implement',
        kind: 'implement',
        title: 'Implement Kahn’s topo sort and 3-color cycle detector',
        durationMinutes: 25,
        required: true,
        instructions: 'Implement both in C++ or Java and assert both agree on diamond, 2-cycle, self-loop, and isolated-node graphs.',
        observableCriteria: 'Exact agreement across all four test cases.',
      },
      {
        idSuffix: 'practice',
        kind: 'practice',
        title: 'Solve core dependency, bipartite & boundary-DFS problems',
        durationMinutes: 60,
        required: true,
        problemRefs: [
          'leetcode:course-schedule-ii',
          'leetcode:is-graph-bipartite',
          'leetcode:surrounded-regions',
          'leetcode:all-paths-from-source-to-target',
          'leetcode:number-of-provinces',
        ],
        instructions: 'Solve all five problems. Sweep every node `0..n-1` for disconnected components in `is-graph-bipartite` and `number-of-provinces`.',
        observableCriteria: 'All five accepted in O(V+E) (or output-sensitive for all-paths).',
      },
      {
        idSuffix: 'practice-stretch',
        kind: 'practice',
        title: 'Stretch: Safe States & Minimum Height Trees',
        durationMinutes: 35,
        required: false,
        problemRefs: [
          'leetcode:find-eventual-safe-states',
          'leetcode:minimum-height-trees',
        ],
        instructions: 'Optional: reverse edges + Kahn’s for safe states, and peel leaves layer-by-layer for MHT centroids.',
        observableCriteria: 'Handles n = 1 single-node tree in MHT (`[0]`).',
      },
      {
        idSuffix: 'recall',
        kind: 'recall',
        title: 'Closed-book cycle & bipartite proofs',
        durationMinutes: 10,
        required: true,
        instructions: 'Explain both recall prompts without notes.',
        observableCriteria: 'States exact `< V` criterion and odd-cycle theorem.',
      },
      {
        idSuffix: 'revise',
        kind: 'revise',
        title: 'Verify edge direction habits',
        durationMinutes: 10,
        required: true,
        instructions: 'Note one edge-reversal pitfall from `course-schedule-ii` and review self-loop handling.',
        observableCriteria: 'Mistake log updated cleanly.',
      },
    ],
  }),

  buildGuidedLesson({
    id: 'les.dsa.graphs-dijkstra-dsu',
    moduleId: 'mod.dsa.graphs-dp',
    title: 'Weighted Shortest Paths (Dijkstra / Bellman-Ford) & Union-Find (DSU)',
    objective:
      'Relax non-negative weighted graphs using a min-heap Dijkstra with lazy stale-entry skipping, contrast bounded-hop Bellman-Ford when edge limits or negatives apply, and maintain dynamic connectivity with DSU (path compression + union by size/rank).',
    objectiveIds: ['obj.dsa.graphs-traversal'],
    resourceAssignments: [
      ref('res-am-dsa-dijkstra', 'Dijkstra Algorithm', 'Priority-queue relaxation, non-negative precondition, and stale pops.'),
      ref('res-am-dsa-union-find', 'Union-Find (DSU) Introduction', 'Path compression, union by rank/size, and cycle detection / Kruskal MST.'),
      ref('res-striver-dijkstra', 'Dijkstra Algorithm', 'Free alternate trace of relaxation and negative-edge failure.'),
      ref('res-striver-a2z-hub', 'Disjoint Set & MST', 'Free alternate walkthrough of Kruskal MST.'),
    ],
    originalExercise: {
      prompt:
        'Implement (1) a Disjoint Set Union (DSU) class with path compression and union by size returning `bool unite(u, v)` (`false` if already connected), and (2) lazy-heap Dijkstra using 64-bit distances (`long long` / `long`) that ignores stale queue entries (`if (d > dist[u]) continue;`). Add one 3-vertex negative-edge counterexample where Dijkstra freezes a wrong distance.',
      checks:
        'DSU tracks exact component count on merging edges with duplicates/self-loops. Dijkstra handles disconnected unreachable vertices (returns INF/unreachable) and matches brute-force on non-negative graphs. Counterexample: `0->1 (2), 0->2 (5), 2->1 (-4)` freezes `dist[1] = 2` before discovering path cost `1`.',
      hint: 'In bounded-hop Bellman-Ford (like K stops), always read from the previous iteration’s distance snapshot so one pass does not chain multiple edges.',
    },
    recallPrompts: [
      {
        prompt: 'Why is it safe to finalize `dist[u]` when popped from Dijkstra’s min-heap on non-negative edges?',
        answer: 'Any alternative path leaving the finalized set via an unfinalized vertex already has cost >= `dist[u]`, and adding non-negative edges can never make it cheaper.',
      },
      {
        prompt: 'What is the amortized cost per DSU operation with both path compression and union by size/rank?',
        answer: 'O(alpha(N)), the inverse Ackermann function (effectively constant for any practical N).',
      },
    ],
    evidenceCriteria: [
      'Uses 64-bit distance arithmetic and skips stale heap entries cleanly.',
      'Knows when to pick Dijkstra vs bounded Bellman-Ford vs DSU + Kruskal MST.',
    ],
    tasks: [
      {
        idSuffix: 'learn',
        kind: 'learn',
        title: 'Study Dijkstra invariants and DSU optimizations',
        durationMinutes: 20,
        required: true,
        resourceRefs: [
          ref('res-am-dsa-dijkstra', 'Dijkstra Algorithm', 'Lazy heap relaxation.'),
          ref('res-am-dsa-union-find', 'Union-Find (DSU)', 'Path compression + union by rank/size.'),
        ],
        instructions: 'Note the exact preconditions for Dijkstra (non-negative weights), Bellman-Ford (negative weights or stop bounds), and Kruskal MST (undirected, sort edges).',
        observableCriteria: 'Algorithm selection matrix written clearly.',
      },
      {
        idSuffix: 'understand',
        kind: 'understand',
        title: 'Trace negative-edge failure and stop-limit snapshot',
        durationMinutes: 15,
        required: true,
        resourceRefs: [ref('res-striver-dijkstra', 'Dijkstra Algorithm', 'Why negative weights break finality.')],
        instructions: 'Walk through `0->1 (2), 0->2 (5), 2->1 (-4)` under finalized-on-pop Dijkstra and verify `dist[1]` becomes stale.',
        observableCriteria: 'Shows exact wrong value (2) vs true shortest path (1).',
      },
      {
        idSuffix: 'implement',
        kind: 'implement',
        title: 'Implement reusable DSU and 64-bit lazy Dijkstra',
        durationMinutes: 30,
        required: true,
        instructions: 'Code both structures cleanly in C++ or Java and run disconnected, duplicate-edge, and self-loop tests.',
        observableCriteria: 'Both match reference outputs and handle `d > dist[u]` cleanly.',
      },
      {
        idSuffix: 'practice',
        kind: 'practice',
        title: 'Solve core shortest-path, DSU & MST problems',
        durationMinutes: 70,
        required: true,
        problemRefs: [
          'leetcode:network-delay-time',
          'leetcode:cheapest-flights-within-k-stops',
          'leetcode:redundant-connection',
          'leetcode:accounts-merge',
          'leetcode:min-cost-to-connect-all-points',
        ],
        instructions: 'Solve all five problems. Use `prevDist` snapshot Bellman-Ford (or `(cost, node, stops)` pruned Dijkstra) on `cheapest-flights`.',
        observableCriteria: 'All five accepted with complexity `O((V+E) log V)` / `O(K * E)` / `O(E alpha V)`.',
      },
      {
        idSuffix: 'practice-stretch',
        kind: 'practice',
        title: 'Stretch: Minimax-path Dijkstra',
        durationMinutes: 35,
        required: false,
        problemRefs: [
          'leetcode:path-with-minimum-effort',
          'leetcode:swim-in-rising-water',
        ],
        instructions: 'Optional: replace `+ w` with `max(currEffort, w)` inside Dijkstra and explain why monotonicity still holds.',
        observableCriteria: 'Handles 1x1 grid cleanly (effort 0 / grid[0][0]).',
      },
      {
        idSuffix: 'recall',
        kind: 'recall',
        title: 'Closed-book Dijkstra finality & DSU bound',
        durationMinutes: 10,
        required: true,
        instructions: 'Answer both recall prompts and contrast Bellman-Ford snapshot copying.',
        observableCriteria: 'Explains non-negative requirement and inverse Ackermann bound accurately.',
      },
      {
        idSuffix: 'revise',
        kind: 'revise',
        title: 'Tag graph pattern triggers',
        durationMinutes: 10,
        required: true,
        instructions: 'Summarize trigger phrases separating BFS, multi-source BFS, Kahn’s, Dijkstra, Bellman-Ford, and DSU.',
        observableCriteria: 'One-page cheat sheet verified without memorized code.',
      },
    ],
  }),

  buildGuidedLesson({
    id: 'les.dsa.dp-1d-foundations',
    moduleId: 'mod.dsa.graphs-dp',
    title: '1D Dynamic Programming: State Design, Memoization, Tabulation & Space',
    objective:
      'Define state meaning, base cases, recurrence transition, and evaluation order before writing code, then compress rolling 1D DP states to O(1) space safely.',
    objectiveIds: ['obj.dsa.dp-foundations'],
    resourceAssignments: [
      ref('res-am-dsa-dp-intro', 'Dynamic Programming Introduction', 'Optimal substructure, overlapping subproblems, top-down vs bottom-up.'),
      ref('res-am-dsa-dp-1d', '1D DP Introduction', 'Staircase, House Robber, circular wrap, and rolling variables.'),
      ref('res-striver-dp-intro', 'DP: Memoization and Tabulation Explained', 'Free alternate step-by-step transition from recursion to O(1) space.'),
      ref('res-usaco-intro-dp', 'Introduction to DP', 'State-transition modeling discipline.'),
    ],
    originalExercise: {
      prompt:
        'For House Robber on a linear array, write (1) top-down memoized recursion, (2) bottom-up `dp[]` table, and (3) O(1)-space rolling `(prev2, prev1)` loop. Then adapt it to a circular array by evaluating `[0..n-2]` vs `[1..n-1]` while handling `n == 0` and `n == 1` explicitly.',
      checks:
        'Verify all three linear versions agree on `[]` (0), `[7]` (7), `[2, 1, 1, 2]` (4), and `[0, 0, 0]` (0). Verify circular gives `5` for `[5]`, `3` for `[2, 3, 2]`, and `4` for `[1, 2, 3, 1]`.',
      hint: 'Write the English sentence "dp[i] = maximum loot using houses 0..i" before writing any transition or base case.',
    },
    recallPrompts: [
      {
        prompt: 'What four items must you specify before coding any dynamic programming solution?',
        answer: 'State definition (exact English meaning), base cases, recurrence transition between smaller states, and valid iteration/evaluation order.',
      },
      {
        prompt: 'Why must circular House Robber handle `n == 1` separately before splitting into `[0..n-2]` and `[1..n-1]`?',
        answer: 'Both split ranges are empty when `n == 1`, which would falsely return `0` instead of `nums[0]`.',
      },
    ],
    evidenceCriteria: [
      'Converts a working memoized solution to tabulation and rolling O(1) space while keeping outputs identical.',
      'States when invalid states return 0 vs negative/INF sentinels (e.g., `decode-ways` leading zero).',
    ],
    tasks: [
      {
        idSuffix: 'learn',
        kind: 'learn',
        title: 'Study the 4-step DP framing and memo-to-tab conversion',
        durationMinutes: 20,
        required: true,
        resourceRefs: [
          ref('res-am-dsa-dp-intro', 'DP Introduction', 'Overlapping subproblems & optimal substructure.'),
          ref('res-am-dsa-dp-1d', '1D DP Introduction', 'Core linear recurrences.'),
        ],
        instructions: 'Read both chapters (or Striver memoization/tabulation) and write the 4-step template in your own words.',
        observableCriteria: 'Includes explicit sentence meaning of `dp[i]` before code.',
      },
      {
        idSuffix: 'understand',
        kind: 'understand',
        title: 'Draw the dependency DAG of `decode-ways` on "1206"',
        durationMinutes: 15,
        required: true,
        resourceRefs: [ref('res-striver-dp-intro', 'Memoization & Tabulation', 'State order reasoning.')],
        instructions: 'Trace every transition for `"1206"` and `"1006"` to see why `"06"` is invalid and `"00"` yields 0 ways.',
        observableCriteria: 'Correctly reports 1 way for `"1206"` and 0 ways for `"1006"`.',
      },
      {
        idSuffix: 'implement',
        kind: 'implement',
        title: 'Implement memo, table, and O(1) rolling House Robber',
        durationMinutes: 25,
        required: true,
        instructions: 'Write all three linear variants plus the circular adapter in C++ or Java and assert identical results across all edge arrays.',
        observableCriteria: 'All variants match on empty, singleton, and duplicate-zero inputs.',
      },
      {
        idSuffix: 'practice',
        kind: 'practice',
        title: 'Solve core 1D DP problems',
        durationMinutes: 60,
        required: true,
        problemRefs: [
          'leetcode:climbing-stairs',
          'leetcode:min-cost-climbing-stairs',
          'leetcode:house-robber',
          'leetcode:house-robber-ii',
          'leetcode:decode-ways',
        ],
        instructions: 'Solve all five problems. State the exact meaning of `dp[i]` in a comment at the top of each function.',
        observableCriteria: 'All five accepted; `decode-ways` handles leading/double zeros cleanly.',
      },
      {
        idSuffix: 'practice-stretch',
        kind: 'practice',
        title: 'Stretch: Word Break prefix DP',
        durationMinutes: 30,
        required: false,
        problemRefs: ['leetcode:word-break'],
        instructions: 'Optional: store dictionary words in a hash set and compute `dp[i]` as reachability of prefix length `i`.',
        observableCriteria: 'Avoids exponential DFS timeout via prefix memoization/tabulation.',
      },
      {
        idSuffix: 'recall',
        kind: 'recall',
        title: 'Closed-book 4-step DP framing check',
        durationMinutes: 10,
        required: true,
        instructions: 'Recite all 4 DP design steps and explain circular `n == 1` guard.',
        observableCriteria: 'Complete and crisp explanation without peeking.',
      },
      {
        idSuffix: 'revise',
        kind: 'revise',
        title: 'Audit sentinel and overflow choices',
        durationMinutes: 10,
        required: true,
        instructions: 'Check base indices (`dp[0]` vs `dp[1]`) across all five problems and log any off-by-one mistake for reattempt.',
        observableCriteria: 'All mistakes categorized honestly.',
      },
    ],
  }),

  buildGuidedLesson({
    id: 'les.dsa.dp-2d-knapsack',
    moduleId: 'mod.dsa.graphs-dp',
    title: '2D Grid DP & Knapsack (0/1, Unbounded & Subset Sum)',
    objective:
      'Compress 2D grid DP into a rolling row safely, and control item multiplicity (0/1 vs unbounded) and ordered vs unordered counting via loop order.',
    objectiveIds: ['obj.dsa.dp-foundations'],
    resourceAssignments: [
      ref('res-am-dsa-dp-2d', '2D Grid DP Introduction', 'Path counting, obstacles, min-path-sum, and rolling-row updates.'),
      ref('res-am-dsa-knapsack', '0/1 Knapsack DP Introduction', 'Backward vs forward 1D loop order invariants.'),
      ref('res-striver-knapsack', '0/1 Knapsack', 'Free alternate derivation of take/skip recurrence.'),
      ref('res-usaco-intro-dp', 'Knapsack & Grid DP examples', 'Complexity analysis O(N * W).'),
    ],
    originalExercise: {
      prompt:
        'Implement two 1D coin-sum functions for coins `[1, 2]` and amount `3`: (1) `countCombinations` (order does NOT matter: `{1+1+1, 1+2}` -> 2) with coins outer and amount forward, and (2) `minCoins01` where each coin entry may be used AT MOST ONCE (amount iterated backward). Explain why reversing the `minCoins01` inner loop breaks multiplicity.',
      checks:
        'Verify `countCombinations([1,2], 3) == 2` and amount `0` returns `1` (empty combination). Verify `minCoins01([2, 3], 4)` returns unreachable (`-1`) instead of reusing coin `2` twice, while `minCoins01([2, 2, 3], 4)` returns `2`.',
      hint: 'Iterating capacity backward guarantees `dp[w - weight]` still comes from the previous item row (`i - 1`); iterating forward lets the current item reuse its own just-updated state.',
    },
    recallPrompts: [
      {
        prompt: 'In 1D space-optimized 0/1 Knapsack, why must capacity `w` iterate from `W` down to `weight`?',
        answer: 'So `dp[w - weight]` has not yet been updated for the current item, ensuring each item is used at most once instead of becoming unbounded.',
      },
      {
        prompt: 'In Coin Change II, what changes if you put amount in the outer loop and coins in the inner loop?',
        answer: 'It counts ordered permutations (e.g. `1+2` and `2+1` separately) rather than unordered combinations.',
      },
    ],
    evidenceCriteria: [
      'Uses exact unreachable sentinel (`amount + 1` or INF with overflow check) without wrapping `INT_MAX + 1`.',
      'Explains rolling-row overwrite direction for both grid DP and knapsack.',
    ],
    tasks: [
      {
        idSuffix: 'learn',
        kind: 'learn',
        title: 'Study grid rolling rows and knapsack loop order',
        durationMinutes: 20,
        required: true,
        resourceRefs: [
          ref('res-am-dsa-dp-2d', '2D Grid DP Introduction', 'Rolling row left-to-right dependencies.'),
          ref('res-am-dsa-knapsack', '0/1 Knapsack DP', 'Take/skip and backward capacity loop.'),
        ],
        instructions: 'Write a 2x2 table mapping `{0/1 vs Unbounded} × {Combinations vs Permutations}` to loop nesting and direction.',
        observableCriteria: 'Table clearly differentiates all three active cases.',
      },
      {
        idSuffix: 'understand',
        kind: 'understand',
        title: 'Trace obstacle overwrite in 2D grid rolling row',
        durationMinutes: 15,
        required: true,
        resourceRefs: [ref('res-striver-knapsack', '0/1 Knapsack', 'State transition clarity.')],
        instructions: 'Trace `unique-paths-ii` on a 3x3 grid with a center obstacle using a single 1D row of length 3; verify obstacle cell resets to 0!',
        observableCriteria: 'Explicitly zeros `dp[c]` on blocked cells instead of leaving old upper-row count.',
      },
      {
        idSuffix: 'implement',
        kind: 'implement',
        title: 'Implement countCombinations & minCoins01',
        durationMinutes: 25,
        required: true,
        instructions: 'Code the original exercise in C++ or Java and prove `[2,3]` target `4` returns unreachable under 0/1 loop order.',
        observableCriteria: 'All tests pass with zero `INT_MAX + 1` overflow.',
      },
      {
        idSuffix: 'practice',
        kind: 'practice',
        title: 'Solve core grid DP and knapsack problems',
        durationMinutes: 65,
        required: true,
        problemRefs: [
          'leetcode:unique-paths-ii',
          'leetcode:minimum-path-sum',
          'leetcode:triangle',
          'leetcode:coin-change',
          'leetcode:partition-equal-subset-sum',
        ],
        instructions: 'Solve all five problems. Use 1D rolling state in at least three of them after verifying the 2D recurrence.',
        observableCriteria: 'All five accepted; `partition-equal-subset-sum` returns `false` early on odd total sum.',
      },
      {
        idSuffix: 'practice-stretch',
        kind: 'practice',
        title: 'Stretch: Coin Change II & Target Sum',
        durationMinutes: 35,
        required: false,
        problemRefs: ['leetcode:coin-change-ii', 'leetcode:target-sum'],
        instructions: 'Optional: reduce `target-sum` to subset sum `(total + target) / 2` checking parity and `|target| <= total`.',
        observableCriteria: 'Handles negative target and zero entries (`0` doubles ways!) cleanly.',
      },
      {
        idSuffix: 'recall',
        kind: 'recall',
        title: 'Closed-book loop order invariants',
        durationMinutes: 10,
        required: true,
        instructions: 'Answer both recall prompts and explain why `pseudo-polynomial O(N * W)` is not polynomial in input bit-length.',
        observableCriteria: 'Accurate distinction of loop direction and pseudo-polynomial cost.',
      },
      {
        idSuffix: 'revise',
        kind: 'revise',
        title: 'Check blocked-cell & zero-sum base cases',
        durationMinutes: 10,
        required: true,
        instructions: 'Verify start/end blocked cells in `unique-paths-ii` and `dp[0] = 1` vs `dp[0] = 0` conventions.',
        observableCriteria: 'Base-case table saved in study notes.',
      },
    ],
  }),

  buildGuidedLesson({
    id: 'les.dsa.dp-lis-lcs-strings',
    moduleId: 'mod.dsa.graphs-dp',
    title: 'Sequence & String DP: LIS (Patience Sorting), LCS & Edit Distance',
    objective:
      'Solve two-string alignment DP (LCS, edit distance, interleaving), reconstruct an actual subsequence, and accelerate strict LIS from O(N^2) to O(N log N) using `lower_bound` on tails.',
    objectiveIds: ['obj.dsa.dp-foundations'],
    resourceAssignments: [
      ref('res-am-dsa-lis', 'Longest Increasing Subsequence', 'Quadratic DP vs patience-sorting tails binary search.'),
      ref('res-am-dsa-lcs', 'Longest Common Subsequence', 'Prefix table, match/skip recurrence, and backtracking reconstruction.'),
      ref('res-am-dsa-string-dp', 'Introduction to String DP', 'Edit distance and interleaving state design.'),
      ref('res-striver-dp-intro', 'DP Memoization & Tabulation', 'Free alternate DP pattern reference.'),
    ],
    originalExercise: {
      prompt:
        'Implement (1) O(N log N) strict LIS length using a `tails` array and lower-bound replacement (noting why `tails` itself is NOT necessarily a valid subsequence!), and (2) LCS length + string reconstruction walking backward from `(m, n)` to `(0, 0)`.',
      checks:
        'Verify LIS on `[3, 10, 2, 1, 20]` -> 3, `[7, 7, 7]` -> 1 (strict!), and `[]` -> 0. Show `tails` after `[10, 9, 2, 5, 3, 7, 101, 18]` is NOT the actual order of the subsequence in the input even though its length (4) is exact. Verify LCS reconstruction on `"abcbdab"` & `"bdcaba"` yields a valid length-4 common subsequence.',
      hint: 'Strict LIS uses `lower_bound` (`>= key`) so equal values overwrite rather than extend. Russian Doll 2D reduction sorts width ascending and height descending so equal widths cannot both be chosen!',
    },
    recallPrompts: [
      {
        prompt: 'Why does the `tails` array in O(N log N) LIS correctly compute the length even though its final contents may not be a valid subsequence?',
        answer: '`tails[k]` stores the minimum possible ending value of any strictly increasing subsequence of length `k + 1` seen so far; overwriting an earlier slot lowers a future extension barrier without shrinking the longest length already achieved.',
      },
      {
        prompt: 'Why does Russian Doll Envelopes sort equal widths by descending height before running strict LIS on heights?',
        answer: 'Sorting equal widths descending prevents strict LIS on heights from picking two envelopes that share the same width.',
      },
    ],
    evidenceCriteria: [
      'Uses `lower_bound` vs `upper_bound` deliberately for strict vs non-decreasing LIS.',
      'Defines base row/column for Edit Distance (`dp[i][0] = i`, `dp[0][j] = j`) clearly.',
    ],
    tasks: [
      {
        idSuffix: 'learn',
        kind: 'learn',
        title: 'Study LIS tails invariant and 2-string prefix alignment',
        durationMinutes: 20,
        required: true,
        resourceRefs: [
          ref('res-am-dsa-lis', 'LIS', 'Patience sorting intuition.'),
          ref('res-am-dsa-lcs', 'LCS', '2D prefix table and reconstruction.'),
          ref('res-am-dsa-string-dp', 'String DP', 'Edit distance insert/delete/replace transitions.'),
        ],
        instructions: 'Write the three edit operations (`insert`, `delete`, `replace`) mapped to `(i, j-1)`, `(i-1, j)`, and `(i-1, j-1)`.',
        observableCriteria: 'Clear mapping including empty-string base cases.',
      },
      {
        idSuffix: 'understand',
        kind: 'understand',
        title: 'Trace `tails` array on `[10, 9, 2, 5, 3, 7, 101, 18]`',
        durationMinutes: 15,
        required: true,
        resourceRefs: [ref('res-am-dsa-lis', 'LIS trace', 'Verify replacement vs append.')],
        instructions: 'Trace every element step-by-step and compare `tails` with `[2, 5, 3, 7, 18]` to confirm why length is exact even when elements move out of order.',
        observableCriteria: 'Shows final `tails` length 4 and notes invalid-subsequence example.',
      },
      {
        idSuffix: 'implement',
        kind: 'implement',
        title: 'Implement O(N log N) LIS and LCS reconstruction',
        durationMinutes: 25,
        required: true,
        instructions: 'Write both in C++ (`std::lower_bound`) or Java (`Collections.binarySearch` / custom lower-bound) and validate all checks.',
        observableCriteria: 'Matches strict duplicates (`[7,7,7] -> 1`) and reconstructs a verified common subsequence.',
      },
      {
        idSuffix: 'practice',
        kind: 'practice',
        title: 'Solve core LIS, LCS, Edit Distance & Interleaving problems',
        durationMinutes: 65,
        required: true,
        problemRefs: [
          'leetcode:longest-increasing-subsequence',
          'leetcode:longest-common-subsequence',
          'leetcode:edit-distance',
          'leetcode:interleaving-string',
        ],
        instructions: 'Solve all four problems. Include length check `s1.len + s2.len != s3.len` upfront in `interleaving-string`.',
        observableCriteria: 'All four accepted; LIS runs in O(N log N).',
      },
      {
        idSuffix: 'practice-stretch',
        kind: 'practice',
        title: 'Stretch: Russian Doll Envelopes & Longest Palindromic Subsequence',
        durationMinutes: 40,
        required: false,
        problemRefs: [
          'leetcode:russian-doll-envelopes',
          'leetcode:longest-palindromic-subsequence',
        ],
        instructions: 'Optional: reduce LPS(s) to LCS(s, reverse(s)) and Russian Doll to 1D LIS after `(w asc, h desc)` sort.',
        observableCriteria: 'Both accepted cleanly with proof of reduction.',
      },
      {
        idSuffix: 'recall',
        kind: 'recall',
        title: 'Closed-book tails & descending tiebreak proof',
        durationMinutes: 10,
        required: true,
        instructions: 'Answer both recall prompts without notes.',
        observableCriteria: 'States exact invariant for `tails[k]` and Russian Doll tie-break.',
      },
      {
        idSuffix: 'revise',
        kind: 'revise',
        title: 'Consolidate Internship DP milestone review',
        durationMinutes: 10,
        required: true,
        instructions: 'Summarize 1D, Grid, Knapsack, LIS, and String DP triggers in one concise table and tag weak patterns for Month 6 reattempts.',
        observableCriteria: 'All 5 DP families have trigger, state, and edge-case summary.',
      },
    ],
  }),

  // ----------------------------------------------------------------------------
  // mod.dsa.advanced (5 lessons — Placement Sprint)
  // ----------------------------------------------------------------------------
  buildGuidedLesson({
    id: 'les.dsa.tries-string-search',
    moduleId: 'mod.dsa.advanced',
    title: 'Prefix Trees (Tries), Wildcard Search & Backtracking Pruning',
    objective:
      'Build memory-aware prefix tries for exact/prefix/wildcard queries and combine tries with DFS board pruning to eliminate redundant prefixes early.',
    objectiveIds: ['obj.dsa.advanced-placement'],
    resourceAssignments: [
      ref('res-am-dsa-tries', 'Tries Introduction', 'Node layout (array[26] vs map), insert/search/startsWith complexity O(L).'),
      ref('res-striver-trie', 'Implement a Trie', 'Free alternate walkthrough of prefix counts and terminal flags.'),
      ref('res-am-dsa-pattern-matching', 'Introduction to Pattern Matching', 'Contrast prefix-trie dictionary search against single-pattern string matching.'),
    ],
    originalExercise: {
      prompt:
        'Implement a Trie supporting `insert`, `search`, `startsWith`, and `countPrefix` for lowercase ASCII words (`a..z`). Add a helper that deletes one word logically while decrements keep shared prefixes intact.',
      checks:
        'Insert `"app"` and `"apple"`: `search("ap") == false`, `startsWith("ap") == true`, `countPrefix("app") == 2`. Delete `"app"`: `search("app") == false`, `search("apple") == true`, `countPrefix("app") == 1`. Test empty string boundary.',
      hint: 'Store `prefixCount` and `isEnd` per node; only treat exact matches as found when `isEnd > 0` (or `true`).',
    },
    recallPrompts: [
      {
        prompt: 'When is a Trie preferable to a hash set of strings?',
        answer: 'When you need prefix enumeration, autocomplete, longest common prefix, wildcard `.` branching, or early pruning during board DFS — operations where a hash set must re-scan or hash every prefix separately.',
      },
      {
        prompt: 'What is the main memory trade-off of `children[26]` per Trie node vs a hash map per node?',
        answer: 'Fixed arrays give O(1) deterministic indexing with zero hashing overhead, but waste pointer slots on sparse alphabets or large Unicode character sets.',
      },
    ],
    evidenceCriteria: [
      'Uses deterministic character bounds (`c - \'a\'`) only when lowercase ASCII precondition holds.',
      'Prunes exhausted Trie branches during `word-search-ii` DFS to stay fast on large boards.',
    ],
    tasks: [
      {
        idSuffix: 'learn',
        kind: 'learn',
        title: 'Study Trie structure and complexity vs hash tables',
        durationMinutes: 20,
        required: true,
        resourceRefs: [
          ref('res-am-dsa-tries', 'Tries Introduction', 'Insert/search/prefix operations.'),
          ref('res-striver-trie', 'Implement a Trie', 'Alternate prefix-count perspective.'),
        ],
        instructions: 'Compare O(L) Trie lookup vs O(L) hashing cost and list memory blow-up factors.',
        observableCriteria: 'Notes distinguish `isEnd` from non-null child pointer.',
      },
      {
        idSuffix: 'understand',
        kind: 'understand',
        title: 'Trace Trie pruning inside 2D board search',
        durationMinutes: 15,
        required: true,
        resourceRefs: [ref('res-am-dsa-pattern-matching', 'Pattern Matching overview', 'Search-space pruning context.')],
        instructions: 'Explain why testing 10,000 dictionary words separately on a 12x12 board blows up while walking one Trie aborts dead prefixes immediately.',
        observableCriteria: 'Notes clearing `node.word = null` after match avoids duplicates.',
      },
      {
        idSuffix: 'implement',
        kind: 'implement',
        title: 'Implement Trie with countPrefix and safe logical delete',
        durationMinutes: 25,
        required: true,
        instructions: 'Implement the original exercise in C++ (smart pointers or arena vector — no leaks!) or Java.',
        observableCriteria: 'All `"app"`/`"apple"` delete and empty checks pass.',
      },
      {
        idSuffix: 'practice',
        kind: 'practice',
        title: 'Solve core Trie & board-pruning problems',
        durationMinutes: 65,
        required: true,
        problemRefs: [
          'leetcode:implement-trie-prefix-tree',
          'leetcode:design-add-and-search-words-data-structure',
          'leetcode:search-suggestions-system',
          'leetcode:word-search-ii',
        ],
        instructions: 'Solve all four problems. In `word-search-ii`, detach matched leaf nodes when possible and restore visited board characters on backtrack.',
        observableCriteria: 'All four accepted without TLE on dense word lists.',
      },
      {
        idSuffix: 'practice-stretch',
        kind: 'practice',
        title: 'Stretch: Bitwise Binary XOR Trie',
        durationMinutes: 35,
        required: false,
        problemRefs: ['leetcode:maximum-xor-of-two-numbers-in-an-array'],
        instructions: 'Optional: insert 31-bit binary representations MSB-first and greedily walk the opposite bit at each depth.',
        observableCriteria: 'O(N * 31) beats naive O(N^2) pair scan.',
      },
      {
        idSuffix: 'recall',
        kind: 'recall',
        title: 'Closed-book Trie trade-offs check',
        durationMinutes: 10,
        required: true,
        instructions: 'Answer both recall prompts and explain safe deletion in C++/Java.',
        observableCriteria: 'Accurately states memory vs prefix-query trade-off.',
      },
      {
        idSuffix: 'revise',
        kind: 'revise',
        title: 'Audit C++ ownership / Java allocation overhead',
        durationMinutes: 10,
        required: true,
        instructions: 'Verify zero raw `new` leaks (C++) and record one optimization idea (flat arena vector / char array).',
        observableCriteria: 'Clean review note saved.',
      },
    ],
  }),

  buildGuidedLesson({
    id: 'les.dsa.bit-manipulation-masks',
    moduleId: 'mod.dsa.advanced',
    title: 'Bit Manipulation, XOR Cancellation & Bitmask Enumeration',
    objective:
      'Use unsigned masks safely to clear/isolate lowest set bits, exploit XOR pair cancellation to separate two unique survivors, and avoid signed shift UB.',
    objectiveIds: ['obj.dsa.advanced-placement'],
    resourceAssignments: [
      ref('res-am-dsa-bit', 'Bit Manipulation Introduction', 'AND/OR/XOR identities, Brian Kernighan `x & (x - 1)`, and shifts.'),
      ref('res-striver-xor', 'XOR Basics', 'Free alternate walkthrough of pair cancellation.'),
      ref('res-am-dsa-modular-arithmetic', 'Modular Arithmetic', 'Safe unsigned/64-bit arithmetic habits alongside bitwise masks.'),
    ],
    originalExercise: {
      prompt:
        'In C++ (`uint64_t`) or Java (`long` with unsigned shift `>>>`), implement (1) `twoUnique` recovering two singleton values when every other value appears twice using O(1) extra space, and (2) `enumerateSubsets(n)` for `n <= 16` using unsigned bitmasks.',
      checks:
        'Test `twoUnique` on `[10, 5, 10, 12, 5, 9]` -> `{9, 12}` (order-independent) and `[0, 9223372036854775808]` (bit 63 set!) -> both returned accurately. Test `enumerateSubsets(0)` -> 1 empty subset and `enumerateSubsets(3)` -> 8 subsets.',
      hint: 'Isolate the lowest set bit of unsigned `xorAll` with `xorAll & (0u - xorAll)` (C++ `uint64_t`) or `xorAll & -xorAll` (Java `long`), never signed `int` negation of `INT_MIN`!',
    },
    recallPrompts: [
      {
        prompt: 'What do `x & (x - 1)` and `x & -x` (on unsigned width) each compute?',
        answer: '`x & (x - 1)` clears the lowest set 1-bit (useful for popcount and power-of-2 checks on `x > 0`), while `x & (0 - x)` isolates only the lowest set 1-bit.',
      },
      {
        prompt: 'Why should you use unsigned wide literals (`1ULL << i` in C++ or `1L << i` with `>>>` in Java) instead of `1 << i`?',
        answer: 'Shifting a 32-bit `1` by `>= 32` is undefined behavior in C++ and wraps modulo 32 in Java; using a 64-bit unsigned mask prevents silent truncation and signed-overflow traps.',
      },
    ],
    evidenceCriteria: [
      'Uses unsigned shift widths cleanly (`uint64_t` / `>>>`) and guards `0 <= i < width`.',
      'Explains why `x & (x - 1) == 0` requires `x > 0` to test powers of two.',
    ],
    tasks: [
      {
        idSuffix: 'learn',
        kind: 'learn',
        title: 'Study XOR identities, Kernighan trick & shift widths',
        durationMinutes: 15,
        required: true,
        resourceRefs: [
          ref('res-am-dsa-bit', 'Bit Manipulation Introduction', 'Core operators and masks.'),
          ref('res-striver-xor', 'XOR Basics', 'Free alternate XOR walkthrough.'),
        ],
        instructions: 'Write the 6 core identities (`x^x=0`, `x^0=x`, clear LSB, isolate LSB, check bit `i`, set bit `i`) with unsigned types.',
        observableCriteria: 'Every shift expression specifies operand width.',
      },
      {
        idSuffix: 'understand',
        kind: 'understand',
        title: 'Trace twoUnique bucket split on `[10, 5, 10, 12, 5, 9]`',
        durationMinutes: 15,
        required: true,
        resourceRefs: [ref('res-am-dsa-modular-arithmetic', 'Modular/Width safety', 'Signed vs unsigned boundaries.')],
        instructions: 'Show binary forms, compute `xorAll = 9 ^ 12 = 5`, pick bit 0, and verify duplicate pairs land in identical buckets.',
        observableCriteria: 'Clearly proves duplicates always cancel within the same bucket.',
      },
      {
        idSuffix: 'implement',
        kind: 'implement',
        title: 'Implement uint64 twoUnique and mask subset enumerator',
        durationMinutes: 25,
        required: true,
        instructions: 'Implement the original exercise and verify bit-63 high-bit input works without signed overflow.',
        observableCriteria: 'Passes `[0, 2^63]` and `n = 0, 3` checks.',
      },
      {
        idSuffix: 'practice',
        kind: 'practice',
        title: 'Solve core bit-manipulation problems',
        durationMinutes: 50,
        required: true,
        problemRefs: [
          'leetcode:single-number',
          'leetcode:number-of-1-bits',
          'leetcode:counting-bits',
          'leetcode:reverse-bits',
          'leetcode:single-number-iii',
        ],
        instructions: 'Solve all five problems. In `single-number-iii`, handle `xorAll == INT_MIN` cleanly using unsigned arithmetic.',
        observableCriteria: 'All five accepted; zero signed-negation UB.',
      },
      {
        idSuffix: 'practice-stretch',
        kind: 'practice',
        title: 'Stretch: Bitwise AND of Numbers Range',
        durationMinutes: 20,
        required: false,
        problemRefs: ['leetcode:bitwise-and-of-numbers-range'],
        instructions: 'Optional: find the common binary prefix of `left` and `right` (or strip lowest set bits of `right` while `right > left`).',
        observableCriteria: 'O(log max) solution handles `[0, 2147483647]` instantly.',
      },
      {
        idSuffix: 'recall',
        kind: 'recall',
        title: 'Closed-book bit trick & shift-width check',
        durationMinutes: 10,
        required: true,
        instructions: 'Answer both recall prompts and check `isPowerOfTwo(0)` edge case.',
        observableCriteria: 'Explicitly excludes `0` from power-of-two test.',
      },
      {
        idSuffix: 'revise',
        kind: 'revise',
        title: 'Document operator precedence traps',
        durationMinutes: 10,
        required: true,
        instructions: 'Note that `==` binds tighter than `&` in both C++ and Java, so always parenthesize `(x & mask) == 0`.',
        observableCriteria: 'Added to personal code-review checklist.',
      },
    ],
  }),

  buildGuidedLesson({
    id: 'les.dsa.advanced-dp-trees-states',
    moduleId: 'mod.dsa.advanced',
    title: 'State-Machine DP, Tree DP & Bitmask/Interval Extensions',
    objective:
      'Model finite-state trading constraints as explicit transitions, return conditional `(take, skip)` summaries in Tree DP, and reason cleanly about bitmask/interval subproblems.',
    objectiveIds: ['obj.dsa.advanced-placement'],
    resourceAssignments: [
      ref('res-am-dsa-state-machine-dp', 'State Machine DP', 'Holding, sold, cooldown, and transaction-count states.'),
      ref('res-am-dsa-tree-dp', 'Introduction to Tree DP', 'Bottom-up conditional subtree states (e.g., House Robber III).'),
      ref('res-striver-dp-intro', 'DP State Transitions', 'Free alternate memoization/tabulation reminder.'),
    ],
    originalExercise: {
      prompt:
        'Implement (1) Stock Trading with 1-day cooldown modeling three explicit states (`hold`, `cooldown`, `ready`), and (2) House Robber III returning a pair `[robRoot, skipRoot]` per subtree in one O(N) postorder call.',
      checks:
        'Verify stock cooldown on `[1, 2, 3, 0, 2]` -> `3`, `[]` -> `0`, and `[5]` -> `0`. Verify House Robber III on `[3, 2, 3, null, 3, null, 1]` -> `7` and `[3, 4, 5, 1, 3, null, 1]` -> `9`.',
      hint: 'In `skipRoot`, take `max(leftRob, leftSkip) + max(rightRob, rightSkip)` — skipping the root does NOT force taking its children!',
    },
    recallPrompts: [
      {
        prompt: 'In Tree DP for House Robber III, why is `skipRoot` NOT simply `leftRob + rightRob`?',
        answer: 'Two adjacent levels cannot both be robbed, yet both may be skipped if skipping a child lets you pick richer grandchildren.',
      },
      {
        prompt: 'Why does interval DP (like Burst Balloons) iterate over interval length and choose the *last* balloon to burst?',
        answer: 'Choosing the first burst changes adjacency between the left and right halves so subproblems stop being independent; choosing the last burst fixes the outer boundaries `(L, R)` permanently.',
      },
    ],
    evidenceCriteria: [
      'Names every state transition mathematically before coding.',
      'Identifies independence requirement for interval and bitmask DP subproblems.',
    ],
    tasks: [
      {
        idSuffix: 'learn',
        kind: 'learn',
        title: 'Study finite-state DP and conditional Tree DP pairs',
        durationMinutes: 20,
        required: true,
        resourceRefs: [
          ref('res-am-dsa-state-machine-dp', 'State Machine DP', 'Drawing state transition arrows.'),
          ref('res-am-dsa-tree-dp', 'Tree DP', 'Returning per-state pairs from children.'),
        ],
        instructions: 'Sketch the 3-state diagram (`ready -> hold -> cooldown -> ready`) with edge deltas (`-price`, `+price`, `0`).',
        observableCriteria: 'No illegal transition (such as `cooldown -> hold`) appears.',
      },
      {
        idSuffix: 'understand',
        kind: 'understand',
        title: 'Compare "first burst" vs "last burst" subproblem independence',
        durationMinutes: 15,
        required: true,
        resourceRefs: [ref('res-striver-dp-intro', 'Optimal Substructure', 'Independent subproblem test.')],
        instructions: 'Show on 4 balloons `[3, 1, 5, 8]` why bursting `1` first couples `3` and `5`, whereas bursting `5` last cleanly decouples `(L, 5)` and `(5, R)`.',
        observableCriteria: 'Exact boundary score written for both halves.',
      },
      {
        idSuffix: 'implement',
        kind: 'implement',
        title: 'Implement 3-state stock cooldown & House Robber III pair',
        durationMinutes: 25,
        required: true,
        instructions: 'Write both cleanly in C++ or Java using simultaneous next-state updates (avoid in-place clobbering!).',
        observableCriteria: 'Passes all empty, singleton, and multi-branch tests.',
      },
      {
        idSuffix: 'practice',
        kind: 'practice',
        title: 'Solve core state-machine, tree & pruning/mask DP problems',
        durationMinutes: 70,
        required: true,
        problemRefs: [
          'leetcode:best-time-to-buy-and-sell-stock-with-cooldown',
          'leetcode:best-time-to-buy-and-sell-stock-iii',
          'leetcode:house-robber-iii',
          'leetcode:fair-distribution-of-cookies',
        ],
        instructions: 'Solve all four problems. In `stock-iii`, initialize impossible `hold` states to safe negative sentinel so Day 0 cannot sell unbought stock.',
        observableCriteria: 'All four accepted with explicit state definitions.',
      },
      {
        idSuffix: 'practice-stretch',
        kind: 'practice',
        title: 'Stretch: Hard Tree, Interval & Bitmask DP',
        durationMinutes: 60,
        required: false,
        problemRefs: [
          'leetcode:binary-tree-cameras',
          'leetcode:burst-balloons',
          'leetcode:shortest-path-visiting-all-nodes',
        ],
        instructions: 'Optional Hard trio for deep placement sprints: 3-state camera DP, last-burst interval DP, and `(node, mask)` BFS.',
        observableCriteria: 'At least one completed independently with clear recurrence proof.',
      },
      {
        idSuffix: 'recall',
        kind: 'recall',
        title: 'Closed-book state-pair & interval split check',
        durationMinutes: 10,
        required: true,
        instructions: 'Explain both recall prompts without notes.',
        observableCriteria: 'Articulates subproblem independence cleanly.',
      },
      {
        idSuffix: 'revise',
        kind: 'revise',
        title: 'Log DP transition bugs for placement sprint review',
        durationMinutes: 10,
        required: true,
        instructions: 'Record any simultaneous-update clobber or impossible-state sentinel error and schedule a spaced reattempt.',
        observableCriteria: 'Actionable bug note logged.',
      },
    ],
  }),

  buildGuidedLesson({
    id: 'les.dsa.mixed-timed-design',
    moduleId: 'mod.dsa.advanced',
    title: 'Timed Mixed Sets: Data Structure Design & Line Sweep Synthesis',
    objective:
      'Combine primitive data structures (hash map + doubly linked list, swap-with-last array, timestamp binary search, event sweep) under realistic 45–60 minute timing.',
    objectiveIds: ['obj.dsa.advanced-placement'],
    resourceAssignments: [
      ref('res-am-dsa-patterns-300', 'Mixed Pattern Practice', 'Identify patterns without topic labels visible.'),
      ref('res-am-dsa-line-sweep', 'Line Sweep', 'Decompose intervals into sorted `(time, delta)` events and tie-breaking.'),
      ref('res-cses', 'CSES Problem Set (optional timed drills)', 'Extra free judge for timed sorting/sweep practice.'),
    ],
    originalExercise: {
      prompt:
        'Design and implement an O(1) `LruCache(capacity)` combining a hash map and a sentinel-bounded doubly linked list. Handle `capacity == 0` or `1`, updating an existing key’s value without increasing size, and freeing/detaching evicted nodes cleanly.',
      checks:
        'On capacity 2: `put(1,1), put(2,2), get(1)->1, put(3,3)` evicts key `2`; `get(2)->-1`; `put(1,10)` refreshes `1` without evicting `3`; `put(4,4)` evicts `3`. Confirm map size always equals list node count.',
      hint: 'Sentinel `head` and `tail` dummy nodes eliminate every null check inside `removeNode` and `insertAtFront`.',
    },
    recallPrompts: [
      {
        prompt: 'Why does swap-with-last achieve O(1) deletion in `RandomizedSet` without breaking index lookups?',
        answer: 'Moving the last element into the deleted slot requires updating only that single moved element’s map index before popping the array tail in O(1).',
      },
      {
        prompt: 'When sorting line-sweep `(time, delta)` events with identical timestamps, how should ties break for max simultaneous intervals?',
        answer: 'For half-open `[start, end)` intervals, process departures (`-1`) before arrivals (`+1`) so touching intervals do not count as overlapping; for closed `[start, end]`, process arrivals before departures.',
      },
    ],
    evidenceCriteria: [
      'Maintains bijection invariant between hash map entries and linked list / array slots.',
      'Solves mixed problem set within time budget, tagging mistakes across concept/edge/speed.',
    ],
    tasks: [
      {
        idSuffix: 'learn',
        kind: 'learn',
        title: 'Study composite DS invariants and line-sweep tie-breaking',
        durationMinutes: 20,
        required: true,
        resourceRefs: [
          ref('res-am-dsa-line-sweep', 'Line Sweep', 'Event tie-breaking for touching endpoints.'),
          ref('res-am-dsa-patterns-300', 'Pattern Synthesis', 'Review multi-structure design checklists.'),
        ],
        instructions: 'Note the exact paired invariant for LRU (map + DLL), RandomizedSet (map + array), and TimeMap (map + sorted append log).',
        observableCriteria: 'Every structure lists its O(1)/O(log N) contract and memory cleanup rule.',
      },
      {
        idSuffix: 'understand',
        kind: 'understand',
        title: 'Walk through self-swap and duplicate-key edge cases',
        durationMinutes: 15,
        required: true,
        resourceRefs: [ref('res-cses', 'Sorting & Searching timing mindset', 'Edge-case first habit.')],
        instructions: 'Trace deleting the LAST element in `RandomizedSet` (don’t re-insert it into the map after erasing!) and updating an existing key in `LruCache` when already at capacity.',
        observableCriteria: 'Shows exact safe order of map update vs erase.',
      },
      {
        idSuffix: 'implement',
        kind: 'implement',
        title: 'Implement sentinel-bounded O(1) LruCache',
        durationMinutes: 30,
        required: true,
        instructions: 'Implement the original exercise in C++ (`std::list` iterators or custom sentinel nodes) or Java and assert `map.size() == list.size()` after every op.',
        observableCriteria: 'Passes capacity 0/1/2 sequences and existing-key refresh.',
      },
      {
        idSuffix: 'practice',
        kind: 'practice',
        title: 'Timed mixed block: Design & Event Scheduling (70 min cap)',
        durationMinutes: 70,
        required: true,
        problemRefs: [
          'leetcode:lru-cache',
          'leetcode:insert-delete-getrandom-o1',
          'leetcode:time-based-key-value-store',
          'leetcode:maximum-number-of-events-that-can-be-attended',
        ],
        instructions: 'Run a 70-minute timer hiding pattern tags. Spend the first 4 minutes per problem confirming invariants, complexity, and edge cases before coding.',
        observableCriteria: 'Logs elapsed time and honest hint count per problem.',
      },
      {
        idSuffix: 'practice-stretch',
        kind: 'practice',
        title: 'Stretch: FreqStack & The Skyline Problem',
        durationMinutes: 45,
        required: false,
        problemRefs: [
          'leetcode:maximum-frequency-stack',
          'leetcode:the-skyline-problem',
        ],
        instructions: 'Optional Hard design/sweep pair: frequency-bucket stacks and active-height multiset/heap sweep.',
        observableCriteria: 'Correctly skips redundant same-height skyline keypoints.',
      },
      {
        idSuffix: 'recall',
        kind: 'recall',
        title: 'Closed-book swap-delete and sweep tie-break',
        durationMinutes: 10,
        required: true,
        instructions: 'Answer both recall prompts aloud.',
        observableCriteria: 'Correctly distinguishes half-open vs closed tie-breaking.',
      },
      {
        idSuffix: 'revise',
        kind: 'revise',
        title: 'Post-timer error triage',
        durationMinutes: 15,
        required: true,
        instructions: 'Tag every friction point from the timed block as `concept`, `edge-case`, `implementation`, or `speed`. Reattempt the slowest one next day.',
        observableCriteria: 'Dated triage table completed.',
      },
    ],
  }),

  buildGuidedLesson({
    id: 'les.dsa.placement-sprint-gate',
    moduleId: 'mod.dsa.advanced',
    title: 'Placement DSA Exit Sprint: Unseen Synthesis & Defense',
    objective:
      'Execute a full interview-style unseen mixed assessment combining constraints-to-algorithm selection, edge-case testing, complexity proof, and calm verbal trade-off defense.',
    objectiveIds: ['obj.dsa.advanced-placement'],
    resourceAssignments: [
      ref('res-am-dsa-patterns-300', 'AlgoMaster 300 Tier', 'Select unseen mixed problems outside recent topics.'),
      ref('res-neetcode-roadmap', 'NeetCode 150 Roadmap', 'Cross-check any remaining pattern gaps before interviews.'),
      ref('res-striver-a2z-hub', 'Striver A2Z Hub', 'Free reference for targeted weak-topic repair after the mock.'),
      ref('res-cses', 'CSES Problem Set', 'Optional unseen algorithmic benchmark set.'),
    ],
    originalExercise: {
      prompt:
        'Run a strict 90-minute closed-notes exit mock (2 unseen Medium + 1 Hard-leaning or 3 mixed Mediums without pattern hints). For each problem spend: 5 min constraints/plan, 20 min code, 5 min dry-run edge tests (empty/min/max/duplicates/overflow), plus a 3-sentence post-mortem defense.',
      checks:
        'Verify at least 2 problems pass on the first or second submission without external hints, every Big-O claim accounts for auxiliary space and constraint limits (`N <= 10^5` forbids O(N^2)), and zero unhandled overflow exists.',
      hint: 'Read input constraints BEFORE brainstorming: `N <= 20` signals bitmask/backtracking, `N <= 2000` allows O(N^2), `N <= 10^5` demands O(N log N) or O(N), and `N <= 10^9` signals O(log N) or O(1) math.',
    },
    recallPrompts: [
      {
        prompt: 'Give a fast constraints-to-target-complexity rule of thumb for a 1-second judge limit.',
        answer: 'Roughly `N <= 20` fits `O(2^N)` / `O(N!)` pruning; `N <= 500` fits `O(N^3)`; `N <= 5,000` fits `O(N^2)`; `N <= 2e5` fits `O(N log N)` or `O(N)`; `N >= 10^9` requires `O(log N)` or math.',
      },
      {
        prompt: 'What should you do when stuck for 10 minutes inside an interview?',
        answer: 'State a working brute-force baseline and its bottleneck aloud, test a small concrete example, and identify repeated work or monotonicity you can eliminate with hashing, sorting, heap, or DP.',
      },
    ],
    evidenceCriteria: [
      'Demonstrates structured constraints -> brute force -> bottleneck -> optimal narrative.',
      'Closes out top 3 remaining weak patterns with dated reattempt proof.',
    ],
    tasks: [
      {
        idSuffix: 'learn',
        kind: 'learn',
        title: 'Calibrate weak-pattern checklist & constraints heuristic',
        durationMinutes: 15,
        required: true,
        resourceRefs: [
          ref('res-neetcode-roadmap', 'Roadmap coverage check', 'Spot any untouched pattern family.'),
          ref('res-am-dsa-patterns-300', 'Pattern sheet', 'Confirm unseen status of mock problems.'),
        ],
        instructions: 'Write your personal top-5 recurring mistakes (off-by-one, empty root, int overflow, stale heap pop, wrong sort tie-break) on one index card to review pre-mock.',
        observableCriteria: '5 concrete checklist items tailored to your past mistake log.',
      },
      {
        idSuffix: 'understand',
        kind: 'understand',
        title: 'Practice constraint-to-algorithm narration',
        durationMinutes: 15,
        required: true,
        resourceRefs: [ref('res-striver-a2z-hub', 'Core patterns overview', 'Verify trigger keywords.')],
        instructions: 'For 4 problem constraints (no coding), write the target complexity, candidate data structure, and one disqualifying edge case in 90 seconds each.',
        observableCriteria: 'Four defensible plans generated in <= 6 minutes total.',
      },
      {
        idSuffix: 'implement',
        kind: 'implement',
        title: 'Build local edge-test harness & mock scorecard template',
        durationMinutes: 15,
        required: true,
        instructions: 'Set up your blank-editor C++ or Java test template with empty, singleton, duplicate, min/max overflow, and timing helpers plus a 4-column scorecard (`problem`, `time`, `hints`, `bugs caught`).',
        observableCriteria: 'Reusable blank-editor harness compiles cleanly before starting the mock timer.',
      },
      {
        idSuffix: 'practice',
        kind: 'practice',
        title: 'Execute 90-minute unseen exit mock protocol',
        durationMinutes: 90,
        required: true,
        problemRefs: [
          'leetcode:longest-increasing-path-in-a-matrix',
          'leetcode:reorganize-string',
          'leetcode:ipo',
          'leetcode:count-square-submatrices-with-all-ones',
        ],
        instructions: 'Pick 3 of these 4 unseen problems (or tackle all 4 across 2 sessions) with zero pattern hints. Narrate invariants before typing and dry-run edge cases before clicking Run.',
        observableCriteria: 'Records timestamps, submissions, bugs caught on dry run, and final Big-O proofs.',
      },
      {
        idSuffix: 'practice-stretch',
        kind: 'practice',
        title: 'Stretch: Hard Synthesis Trio',
        durationMinutes: 60,
        required: false,
        problemRefs: [
          'leetcode:minimum-interval-to-include-each-query',
          'leetcode:reconstruct-itinerary',
          'leetcode:distinct-subsequences',
        ],
        instructions: 'Optional Placement-Hard set: offline sweep + heap, Eulerian Hierholzer DFS, and 2D subsequence counting DP.',
        observableCriteria: 'Complete problem defense notes written for every attempted Hard.',
      },
      {
        idSuffix: 'recall',
        kind: 'recall',
        title: 'Closed-book interview recovery & complexity bounds',
        durationMinutes: 10,
        required: true,
        instructions: 'Recite both recall prompts and deliver a 2-minute spoken walkthrough of your cleanest mock solution.',
        observableCriteria: 'Clear, calm defense covering correctness, edge cases, and space/time.',
      },
      {
        idSuffix: 'revise',
        kind: 'revise',
        title: 'Final sprint handoff & targeted repair queue',
        durationMinutes: 15,
        required: true,
        instructions: 'Archive the mock scorecard. Schedule 3 specific follow-up reattempts for any assisted or slow solution before upcoming OAs/interviews.',
        observableCriteria: 'Written readiness verdict with honest gap list.',
      },
    ],
  }),
];

// ==============================================================================
// 2. SQL & DBMS GUIDED LESSONS (10 LESSONS)
//    - mod.db.sql-core:             6 lessons (keys/FKs, SELECT/NULL, joins, grouping, windows, BCNF)
//    - mod.db.transactions-indexes: 4 lessons (B-tree/EXPLAIN, ACID/WAL, MVCC, migrations/SQLi)
//    Covers all 50 LeetCode Top SQL 50 problems across lessons with ZERO duplicates.
// ==============================================================================

const SQL_DBMS_BUNDLES: BuiltLessonBundle[] = [
  // ----------------------------------------------------------------------------
  // mod.db.sql-core (6 lessons)
  // ----------------------------------------------------------------------------
  buildGuidedLesson({
    id: 'les.db.relational-keys-fks',
    moduleId: 'mod.db.sql-core',
    title: 'Relational Modeling, Keys, Constraints & Foreign Key Actions',
    objective:
      'Decide what one row represents before picking its key, enforce entity/referential integrity with PK/FK/UNIQUE/CHECK constraints, and choose exact numeric/timestamp types.',
    objectiveIds: ['obj.db.sql-core'],
    resourceAssignments: [
      ref('res-pg-2-2', 'PostgreSQL Tutorial 2.2 — Concepts', 'Tables, rows, columns, and relational schema basics.'),
      ref('res-pg-3-3', 'PostgreSQL Tutorial 3.3 — Foreign Keys', 'Referential integrity, parent/child constraints, and deletion behavior.'),
      ref('res-pg-2-4', 'PostgreSQL Tutorial 2.4 — Populating a Table', 'INSERT discipline and constraint rejection verification.'),
    ],
    originalExercise: {
      prompt:
        'In a scratch PostgreSQL database, create `students(id int PRIMARY KEY, email text NOT NULL UNIQUE)`, `courses(id int PRIMARY KEY, credits int NOT NULL CHECK (credits BETWEEN 1 AND 6), fee NUMERIC(12,2) NOT NULL)`, and `enrollments(student_id int NOT NULL, course_id int NOT NULL, enrolled_at timestamptz NOT NULL, completed_at timestamptz, PRIMARY KEY (student_id, course_id), CHECK (completed_at >= enrolled_at))`. Add `ON DELETE CASCADE` on `student_id` and `ON DELETE RESTRICT` on `course_id`.',
      checks:
        'Test duplicate enrollment `(1, 10)` -> unique violation; missing student `(999, 10)` -> FK violation; deleting course 10 while enrolled -> FK restrict violation; deleting student 1 -> cascades `(1,10)` leaving `(2,10)`. Test `completed_at = NULL` (accepted because CHECK passes UNKNOWN!), premature `completed_at` (rejected), credits 1/6 (ok) vs 7/NULL (fail), and `0.10::numeric + 0.20::numeric = 0.30::numeric` (true).',
      hint: 'A CHECK rejects FALSE and accepts both TRUE and UNKNOWN — pair it with NOT NULL whenever missing values should be forbidden.',
    },
    recallPrompts: [
      {
        prompt: 'Why should accounting amounts use `NUMERIC(p, s)` or integer minor units instead of `REAL` / `DOUBLE PRECISION`?',
        answer: 'Binary floating point approximates many decimal fractions (like `0.1 + 0.2`), causing rounding drift and equality surprises; exact decimal/integer types let you enforce an explicit rounding policy.',
      },
      {
        prompt: 'When would you add a surrogate `enrollment_id` key, and what constraint must you keep if repeat enrollments are forbidden?',
        answer: 'Use a surrogate ID when other tables reference an enrollment or attributes evolve, while keeping `UNIQUE (student_id, course_id)` and `NOT NULL` on both foreign keys.',
      },
    ],
    evidenceCriteria: [
      'Verifies `unique_violation`, `foreign_key_violation`, and `CHECK` vs `NOT NULL` rejections directly in PostgreSQL.',
      'Uses `timestamptz` for instants and exact `NUMERIC` for money.',
    ],
    tasks: [
      {
        idSuffix: 'learn',
        kind: 'learn',
        title: 'Read PostgreSQL relational concepts and foreign keys',
        durationMinutes: 20,
        required: true,
        resourceRefs: [
          ref('res-pg-2-2', '2.2 Concepts', 'Relational model basics.'),
          ref('res-pg-3-3', '3.3 Foreign Keys', 'Referential actions.'),
        ],
        instructions: 'Note the difference between `ON DELETE CASCADE` (dependent lifecycle) and `ON DELETE RESTRICT` (protect referenced records).',
        observableCriteria: 'Written rule stating when to choose CASCADE vs RESTRICT.',
      },
      {
        idSuffix: 'understand',
        kind: 'understand',
        title: 'Contrast composite PK vs surrogate PK and CHECK with NULL',
        durationMinutes: 15,
        required: true,
        resourceRefs: [ref('res-pg-2-4', '2.4 Populating a Table', 'Safe INSERT tests.')],
        instructions: 'Predict which of `(credits=7)`, `(credits=NULL)`, and `(completed_at=NULL)` pass vs fail before executing SQL.',
        observableCriteria: 'Correctly predicts `completed_at=NULL` succeeds under `CHECK (completed_at >= enrolled_at)`.',
      },
      {
        idSuffix: 'implement',
        kind: 'implement',
        title: 'Build and test the constrained enrollment schema in PostgreSQL',
        durationMinutes: 30,
        required: true,
        instructions: 'Run the DDL and every positive/negative statement from the original exercise in a scratch PostgreSQL DB.',
        observableCriteria: 'Captures exact error codes/messages and final remaining `(2,10)` row after cascade.',
      },
      {
        idSuffix: 'practice',
        kind: 'practice',
        title: 'Practice SQL data hygiene & deduplication drills',
        durationMinutes: 35,
        required: true,
        problemRefs: [
          'leetcode:fix-names-in-a-table',
          'leetcode:patients-with-a-condition',
          'leetcode:delete-duplicate-emails',
        ],
        instructions: 'Solve all three verified SQL problems. In `delete-duplicate-emails`, explain what UNIQUE constraint prevents the bad data from ever re-entering.',
        observableCriteria: 'All three pass; note links cleanup SQL back to schema-level prevention.',
      },
      {
        idSuffix: 'recall',
        kind: 'recall',
        title: 'Closed-book exact-types & surrogate-key check',
        durationMinutes: 10,
        required: true,
        instructions: 'Answer both recall prompts without notes.',
        observableCriteria: 'Explains `UNKNOWN` passing CHECK and binary float drift accurately.',
      },
      {
        idSuffix: 'revise',
        kind: 'revise',
        title: 'Audit schema constraints for API tables',
        durationMinutes: 10,
        required: true,
        instructions: 'Draft a 1-page constraint checklist (`NOT NULL`, `UNIQUE`, `CHECK`, `FK ON DELETE`, `NUMERIC`/`timestamptz`) for future backend schemas.',
        observableCriteria: 'Checklist saved for Project 1 reuse.',
      },
    ],
  }),

  buildGuidedLesson({
    id: 'les.db.select-filtering-nulls',
    moduleId: 'mod.db.sql-core',
    title: 'SELECT, Filtering & Three-Valued NULL Logic',
    objective:
      'Write clean single-table projections and filters while handling SQL three-valued logic (`TRUE`, `FALSE`, `UNKNOWN`) accurately so rows carrying `NULL` are never silently dropped.',
    objectiveIds: ['obj.db.sql-core'],
    resourceAssignments: [
      ref('res-pg-2-5', 'PostgreSQL Tutorial 2.5 — Querying a Table', 'SELECT, WHERE, DISTINCT, ORDER BY, and expressions.'),
      ref('res-sqlbolt', 'SQLBolt — Lessons 1–4', 'Interactive single-table SELECT and filtering warmup.'),
      ref('res-tuf-sql-practice', 'takeUforward — SQL Practice Hub', 'Free HTTP-200 SQL practice fallback alongside LeetCode.'),
      ref('res-lc-sql-50', 'LeetCode Top SQL 50 — Select', 'Account-free SQL judge (note: bot-gated to curl; use takeUforward fallback if unavailable).'),
    ],
    originalExercise: {
      prompt:
        'Seed a scratch `customers(id, name, referee_id)` table with rows `(1, "Ada", NULL), (2, "Ben", 1), (3, "Cy", 2), (4, "Di", 2)`. Run `WHERE referee_id != 2` and compare it with `WHERE referee_id IS DISTINCT FROM 2` (or `referee_id != 2 OR referee_id IS NULL`). Also compare `LENGTH()` vs `CHAR_LENGTH()` on a multi-byte UTF-8 string.',
      checks:
        'Confirm `!= 2` drops Ada (NULL evaluates to UNKNOWN!), while `IS DISTINCT FROM 2` keeps Ada and Ben. Confirm multi-byte UTF-8 character count differs from byte count.',
      hint: 'In SQL, `NULL = NULL` and `NULL != 2` both return `UNKNOWN`, never `TRUE` or `FALSE` — WHERE keeps strictly `TRUE`.',
    },
    recallPrompts: [
      {
        prompt: 'Why does `WHERE referee_id != 2` omit rows where `referee_id IS NULL`?',
        answer: 'Comparing any value with `NULL` using `=` or `!=` yields `UNKNOWN`; `WHERE` retains only rows for which the predicate evaluates to `TRUE`.',
      },
      {
        prompt: 'Why avoid `SELECT *` in production queries?',
        answer: 'Explicit column lists prevent accidental over-fetching of large/sensitive columns, avoid breaking positional callers after schema changes, and allow index-only scans.',
      },
    ],
    evidenceCriteria: [
      'Uses `IS NULL`, `IS NOT NULL`, or `IS DISTINCT FROM` intentionally on nullable columns.',
      'Solves all 5 SQL 50 Select problems cleanly.',
    ],
    tasks: [
      {
        idSuffix: 'learn',
        kind: 'learn',
        title: 'Read PostgreSQL 2.5 Querying a Table & SQLBolt basics',
        durationMinutes: 20,
        required: true,
        resourceRefs: [
          ref('res-pg-2-5', '2.5 Querying a Table', 'Projection, predicates, aliases, DISTINCT, ORDER BY.'),
          ref('res-sqlbolt', 'SQLBolt Lessons 1–4', 'Interactive filtering reps.'),
        ],
        instructions: 'Note SQL logical clause order (`FROM -> WHERE -> SELECT -> DISTINCT -> ORDER BY -> LIMIT`) vs written order.',
        observableCriteria: 'Written truth table for `AND`, `OR`, `NOT` with `UNKNOWN`.',
      },
      {
        idSuffix: 'understand',
        kind: 'understand',
        title: 'Verify SQL three-valued logic & string length semantics',
        durationMinutes: 15,
        required: true,
        resourceRefs: [ref('res-tuf-sql-practice', 'SQL Practice Hub', 'Review SQL Select patterns.')],
        instructions: 'Hand-evaluate `NOT (NULL = 2)`, `NULL OR TRUE`, and `NULL AND FALSE` before testing in `psql`.',
        observableCriteria: 'All three results (`UNKNOWN`, `TRUE`, `FALSE`) explained clearly.',
      },
      {
        idSuffix: 'implement',
        kind: 'implement',
        title: 'Run nullable referee & UTF-8 length drill in PostgreSQL',
        durationMinutes: 15,
        required: true,
        instructions: 'Execute the original exercise queries and record side-by-side outputs.',
        observableCriteria: '`IS DISTINCT FROM 2` returns Ada and Ben; `!= 2` returns only Ben.',
      },
      {
        idSuffix: 'practice',
        kind: 'practice',
        title: 'Solve all 5 LeetCode SQL 50 Select problems',
        durationMinutes: 40,
        required: true,
        problemRefs: [
          'leetcode:recyclable-and-low-fat-products',
          'leetcode:find-customer-referee',
          'leetcode:big-countries',
          'leetcode:article-views-i',
          'leetcode:invalid-tweets',
        ],
        instructions: 'Solve all five problems in PostgreSQL dialect (or verify via `psql` if skipping LeetCode login).',
        observableCriteria: 'All five return exact expected columns, aliases, and sort order.',
      },
      {
        idSuffix: 'recall',
        kind: 'recall',
        title: 'Closed-book three-valued logic check',
        durationMinutes: 10,
        required: true,
        instructions: 'Answer both recall prompts aloud without checking the truth table.',
        observableCriteria: 'Accurately explains `UNKNOWN` filtering and `SELECT *` risks.',
      },
      {
        idSuffix: 'revise',
        kind: 'revise',
        title: 'Log nullable-column checklist',
        durationMinutes: 10,
        required: true,
        instructions: 'List any nullable columns in your queries and verify whether `NULL` rows should be included or excluded.',
        observableCriteria: 'Explicit NULL decision note recorded.',
      },
    ],
  }),

  buildGuidedLesson({
    id: 'les.db.joins-on-vs-where',
    moduleId: 'mod.db.sql-core',
    title: 'INNER, LEFT, FULL & Self Joins: `ON` vs `WHERE` and Anti-Joins',
    objective:
      'Predict exact surviving rows for INNER, LEFT, FULL, CROSS, and self joins, keep right-side filters in `ON` for outer joins, and write safe NULL-proof anti-joins.',
    objectiveIds: ['obj.db.sql-core'],
    resourceAssignments: [
      ref('res-pg-2-6', 'PostgreSQL Tutorial 2.6 — Joins Between Tables', 'INNER, LEFT/RIGHT/FULL outer joins, and self joins.'),
      ref('res-sqlbolt', 'SQLBolt — Lessons 6–8 (Joins & NULLs)', 'Interactive multi-table join warmup.'),
      ref('res-tuf-sql-practice', 'takeUforward — SQL Practice Hub', 'Free fallback reference for join patterns.'),
    ],
    originalExercise: {
      prompt:
        'Create `customers(id)` with `{1, 2}` and `orders(id, customer_id, status)` with `(10, 1, "cancelled"), (11, 1, "paid")`. Compare `LEFT JOIN orders o ON o.customer_id = c.id AND o.status = \'paid\'` against putting `WHERE o.status = \'paid\'` after `LEFT JOIN`. Then add a `FULL OUTER JOIN` over `{1, 2}` and `{2, 3}` and a self-join finding employees earning more than their manager.',
      checks:
        'With the filter in `ON`, customer `2` survives with `NULL` order; moving `o.status = \'paid\'` to `WHERE` drops customer `2` (behaves like INNER JOIN!). FULL OUTER JOIN produces `(1, NULL), (2, 2), (NULL, 3)`. Also check `WHERE o.status = \'paid\' OR o.id IS NULL` — explain why it still drops customer `1` if `1` only had cancelled orders!',
      hint: '`ON` filters candidate matches *before* preserving unmatched left rows; `WHERE` filters *after* the join has already padded unmatched rows with NULLs.',
    },
    recallPrompts: [
      {
        prompt: 'Does moving every right-side filter from `ON` to `WHERE` always turn a `LEFT JOIN` into an `INNER JOIN`?',
        answer: 'Any strict non-null predicate (like `o.status = \'paid\'`) discards NULL-extended rows and turns it into an INNER JOIN. A predicate that explicitly accepts NULLs (like `o.id IS NULL`) keeps unmatched left rows instead (anti-join!).',
      },
      {
        prompt: 'How do you distinguish an unmatched `LEFT JOIN` row from a matched row whose right-side attribute column legitimately holds `NULL`?',
        answer: 'Test the right table’s non-null primary key (e.g. `o.id IS NULL`), never a nullable attribute column.',
      },
    ],
    evidenceCriteria: [
      'Explains `ON` vs `WHERE` evaluation timing with a concrete counterexample.',
      'Uses `LEFT JOIN ... WHERE right.pk IS NULL` or `NOT EXISTS` safely for missing-row queries.',
    ],
    tasks: [
      {
        idSuffix: 'learn',
        kind: 'learn',
        title: 'Read PostgreSQL 2.6 Joins & SQLBolt join lessons',
        durationMinutes: 20,
        required: true,
        resourceRefs: [
          ref('res-pg-2-6', '2.6 Joins Between Tables', 'Join types and self-join aliases.'),
          ref('res-sqlbolt', 'SQLBolt Lessons 6–8', 'Interactive outer join drills.'),
        ],
        instructions: 'Sketch Venn/row-pairing outcomes for INNER, LEFT, FULL, CROSS, and self joins, noting row multiplication on 1:N joins.',
        observableCriteria: 'Correctly predicts output row count for 1:N and N:M join fan-out.',
      },
      {
        idSuffix: 'understand',
        kind: 'understand',
        title: 'Analyze `ON` vs `WHERE` filter placement',
        durationMinutes: 15,
        required: true,
        resourceRefs: [ref('res-pg-2-2', '2.2 Concepts', 'Key uniqueness and foreign key matching.')],
        instructions: 'Trace the `(1, cancelled)` + `(2, no orders)` case under all three queries: `ON` filter, `WHERE` filter, and `WHERE o.status = \'paid\' OR o.id IS NULL`.',
        observableCriteria: 'Shows the third query falsely drops customer 1 when customer 1 has only a cancelled order!',
      },
      {
        idSuffix: 'implement',
        kind: 'implement',
        title: 'Execute outer-join, FULL JOIN & self-join drills in PostgreSQL',
        durationMinutes: 20,
        required: true,
        instructions: 'Run the original exercise queries against PostgreSQL and verify all expected rows.',
        observableCriteria: 'All three join outcomes match the checks exactly.',
      },
      {
        idSuffix: 'practice',
        kind: 'practice',
        title: 'Solve core SQL 50 basic join problems',
        durationMinutes: 50,
        required: true,
        problemRefs: [
          'leetcode:replace-employee-id-with-the-unique-identifier',
          'leetcode:product-sales-analysis-i',
          'leetcode:customer-who-visited-but-did-not-make-any-transactions',
          'leetcode:rising-temperature',
          'leetcode:employee-bonus',
        ],
        instructions: 'Solve all five problems. In `employee-bonus`, remember employees with NO bonus row (`bonus IS NULL`) must survive!',
        observableCriteria: 'All five pass; `rising-temperature` uses explicit date arithmetic (not fragile `id + 1`).',
      },
      {
        idSuffix: 'practice-stretch',
        kind: 'practice',
        title: 'Stretch: CROSS JOIN grid & paired self-join',
        durationMinutes: 30,
        required: false,
        problemRefs: [
          'leetcode:students-and-examinations',
          'leetcode:average-time-of-process-per-machine',
        ],
        instructions: 'Optional: generate every `(student, subject)` pair via `CROSS JOIN` before `LEFT JOIN`ing examinations.',
        observableCriteria: 'Zero-exam student/subject pairs appear with count `0`.',
      },
      {
        idSuffix: 'recall',
        kind: 'recall',
        title: 'Closed-book `ON` vs `WHERE` defense',
        durationMinutes: 10,
        required: true,
        instructions: 'Answer both recall prompts without notes.',
        observableCriteria: 'Distinguishes `right.pk IS NULL` from nullable attribute checks.',
      },
      {
        idSuffix: 'revise',
        kind: 'revise',
        title: 'Inspect join fan-out risk notes',
        durationMinutes: 10,
        required: true,
        instructions: 'Check each query for accidental duplicate multiplication when joining two 1:N child tables simultaneously.',
        observableCriteria: 'Documented rule: pre-aggregate child tables before joining siblings.',
      },
    ],
  }),

  buildGuidedLesson({
    id: 'les.db.grouping-having-counts',
    moduleId: 'mod.db.sql-core',
    title: 'GROUP BY, HAVING, Conditional Aggregates & `COUNT(col)` vs `COUNT(*)`',
    objective:
      'Build accurate reports that keep zero-activity groups, filter pre-group rows in `WHERE` and post-group aggregates in `HAVING`, and avoid `COUNT(*)` inflation on empty outer joins.',
    objectiveIds: ['obj.db.sql-core'],
    resourceAssignments: [
      ref('res-pg-2-7', 'PostgreSQL Tutorial 2.7 — Aggregate Functions', 'GROUP BY, HAVING, aggregate functions, and NULL skipping.'),
      ref('res-pg-3-2', 'PostgreSQL Tutorial 3.2 — Views', 'Encapsulating clean reporting aggregations as views.'),
      ref('res-tuf-sql-practice', 'takeUforward — SQL Practice Hub', 'Free SQL aggregation reference.'),
    ],
    originalExercise: {
      prompt:
        'Seed `courses` `{10, 11, 12}` and `enrollments` with 2 rows for course 10 (one completed), 0 rows for course 11, and 1 uncompleted row for course 12. Write (1) enrollment count per course keeping course 11 at `0`, (2) `HAVING` keeping only courses with >= 2 enrollments, and (3) completed-only counts per course keeping all 3 courses visible (`1, 0, 0`) using `FILTER (WHERE ...)` or conditional `SUM`/`COUNT`.',
      checks:
        'Base counts: course 10 -> 2, 11 -> 0, 12 -> 1 (confirm `COUNT(*)` erroneously gives `1` for empty course 11!). HAVING returns only course 10. Completed report returns `(10, 1), (11, 0), (12, 0)`.',
      hint: 'Count the child table’s non-null key `COUNT(e.student_id)` (never `COUNT(*)`) after a `LEFT JOIN`, and guard percentage denominators with `NULLIF(denom, 0)` or `COALESCE(..., 0)`.',
    },
    recallPrompts: [
      {
        prompt: 'Why does `COUNT(*)` report `1` for a course with zero matching enrollments after a `LEFT JOIN`?',
        answer: 'The `LEFT JOIN` emits one NULL-padded row for the unmatched course, and `COUNT(*)` counts rows while `COUNT(e.student_id)` ignores NULLs and returns `0`.',
      },
      {
        prompt: 'Why can’t you put `COUNT(*) >= 2` inside `WHERE`, and why does putting `e.completed_at IS NOT NULL` in `WHERE` break a zero-count report?',
        answer: '`WHERE` executes before `GROUP BY`, so aggregates don’t exist yet; also filtering child rows in `WHERE` removes unmatched parent rows before grouping, hiding courses with `0` completions.',
      },
    ],
    evidenceCriteria: [
      'Uses `COUNT(child_key)` or `COUNT(*) FILTER (WHERE ...)` / `AVG(CASE ...)` accurately.',
      'Guards division by zero and avoids integer truncation (`100.0 * num / denom` or `::numeric`).',
    ],
    tasks: [
      {
        idSuffix: 'learn',
        kind: 'learn',
        title: 'Read PostgreSQL 2.7 Aggregates & SQL execution order',
        durationMinutes: 20,
        required: true,
        resourceRefs: [ref('res-pg-2-7', '2.7 Aggregate Functions', 'GROUP BY, HAVING, and NULL semantics.')],
        instructions: 'Review how `SUM`, `AVG`, `MIN`, `MAX`, and `COUNT(col)` skip NULLs — including how `AVG` skips NULL rows rather than treating them as `0`.',
        observableCriteria: 'Written warning comparing `AVG(col)` vs `AVG(COALESCE(col, 0))`.',
      },
      {
        idSuffix: 'understand',
        kind: 'understand',
        title: 'Contrast `COUNT(*)`, `COUNT(col)`, `COUNT(DISTINCT col)` & `FILTER`',
        durationMinutes: 15,
        required: true,
        resourceRefs: [ref('res-pg-3-2', '3.2 Views', 'Reusable summary query design.')],
        instructions: 'Evaluate all four on `{10, 10, NULL}` and on a single NULL-padded `LEFT JOIN` row.',
        observableCriteria: 'Exact outputs `(3, 2, 1)` and `(1, 0, 0)` verified.',
      },
      {
        idSuffix: 'implement',
        kind: 'implement',
        title: 'Run zero-enrollment course report in PostgreSQL',
        durationMinutes: 20,
        required: true,
        instructions: 'Execute all three queries from the original exercise and verify `COUNT(*)` vs `COUNT(e.student_id)` side by side.',
        observableCriteria: 'Reports return `(2, 0, 1)`, `(10)`, and `(1, 0, 0)` accurately.',
      },
      {
        idSuffix: 'practice',
        kind: 'practice',
        title: 'Solve core grouping, HAVING & rate problems',
        durationMinutes: 55,
        required: true,
        problemRefs: [
          'leetcode:managers-with-at-least-5-direct-reports',
          'leetcode:confirmation-rate',
          'leetcode:average-selling-price',
          'leetcode:project-employees-i',
          'leetcode:classes-more-than-5-students',
        ],
        instructions: 'Solve all five problems. In `average-selling-price`, keep products with zero sales at `0.00` via `LEFT JOIN` + `COALESCE` + date predicate in `ON`.',
        observableCriteria: 'All five pass with zero integer-division truncation bugs.',
      },
      {
        idSuffix: 'practice-stretch',
        kind: 'practice',
        title: 'Stretch: Conditional monthly & quality percentages',
        durationMinutes: 35,
        required: false,
        problemRefs: [
          'leetcode:monthly-transactions-i',
          'leetcode:percentage-of-users-attended-a-contest',
          'leetcode:queries-quality-and-percentage',
        ],
        instructions: 'Optional: use single-pass conditional aggregates (`SUM(CASE WHEN ... END)`) instead of joining multiple subqueries.',
        observableCriteria: 'Matches rounded 2-decimal precision and handles zero counts.',
      },
      {
        idSuffix: 'recall',
        kind: 'recall',
        title: 'Closed-book `COUNT(*)` and `WHERE` vs `HAVING` check',
        durationMinutes: 10,
        required: true,
        instructions: 'Answer both recall prompts without notes.',
        observableCriteria: 'Explains NULL-padded row counting and pre/post-group filtering.',
      },
      {
        idSuffix: 'revise',
        kind: 'revise',
        title: 'Audit rounding and `NULLIF` safety',
        durationMinutes: 10,
        required: true,
        instructions: 'Inspect every ratio query for integer division (`1 / 2 == 0` in Postgres!) and empty denominator division-by-zero.',
        observableCriteria: 'Division-safety rule added to SQL notes.',
      },
    ],
  }),

  buildGuidedLesson({
    id: 'les.db.subqueries-windows',
    moduleId: 'mod.db.sql-core',
    title: 'Subqueries, `NOT EXISTS` vs `NOT IN`, CTEs & Window Functions',
    objective:
      'Avoid the `NOT IN` NULL trap with `NOT EXISTS`, structure readable multi-step queries with CTEs, and compute rankings, offsets, and running frames with window functions without collapsing rows.',
    objectiveIds: ['obj.db.sql-core'],
    resourceAssignments: [
      ref('res-pg-3-5', 'PostgreSQL Tutorial 3.5 — Window Functions', 'OVER, PARTITION BY, ORDER BY, RANK/DENSE_RANK/ROW_NUMBER, LAG/LEAD.'),
      ref('res-pg-3-2', 'PostgreSQL Tutorial 3.2 — Views', 'Composing layered query definitions cleanly.'),
      ref('res-tuf-sql-practice', 'takeUforward — SQL Practice Hub', 'Free subquery & window function drills.'),
    ],
    originalExercise: {
      prompt:
        'In PostgreSQL: (1) seed lessons `{1, 2, 3}` and attempts `{1, NULL}`; compare `id NOT IN (SELECT lesson_id FROM attempts)` vs `NOT EXISTS`. (2) Seed department A scores `(1,98), (2,98), (3,92), (4,90), (5,90), (6,85)` and B `(7,70)`; keep top 3 distinct scores per department using `DENSE_RANK`. (3) Compute day-over-day `LAG`, `LEAD`, and 3-row trailing average on counts `10, 14, 11`.',
      checks:
        '`NOT IN` returns 0 rows while `NOT EXISTS` returns `{2, 3}`! Top-3 distinct scores keeps A IDs `1–5` and B ID `7`. Deltas are `NULL, 4, -3`; next counts `14, 11, NULL`; trailing averages `10, 12, 35/3 (~11.67)`.',
      hint: 'Wrap window calculations in a CTE or subquery before filtering `rnk <= 3` — a `WHERE` clause in the same `SELECT` runs before window functions.',
    },
    recallPrompts: [
      {
        prompt: 'Why can `x NOT IN (1, 2, NULL)` never evaluate to `TRUE`?',
        answer: 'It expands to `x <> 1 AND x <> 2 AND x <> NULL`. A match yields `FALSE`; otherwise `x <> NULL` yields `UNKNOWN`, making the entire conjunction `UNKNOWN` (dropped by `WHERE`).',
      },
      {
        prompt: 'When should you pick `DENSE_RANK()` instead of `ROW_NUMBER()` or `RANK()`?',
        answer: 'When you want "top K distinct values including all ties" without skipping rank numbers after a tie (e.g., `98, 98, 92, 90 -> 1, 1, 2, 3`).',
      },
    ],
    evidenceCriteria: [
      'Uses `NOT EXISTS` instead of nullable `NOT IN` for anti-queries.',
      'Specifies explicit `ROWS BETWEEN` frame for row-count moving averages (distinguishing `ROWS` vs default `RANGE`).',
    ],
    tasks: [
      {
        idSuffix: 'learn',
        kind: 'learn',
        title: 'Read PostgreSQL 3.5 Window Functions',
        durationMinutes: 20,
        required: true,
        resourceRefs: [ref('res-pg-3-5', '3.5 Window Functions', 'Partitioning, framing, ranking, and offsets.')],
        instructions: 'Compare `GROUP BY` (collapses rows) vs `OVER (...)` (preserves rows) and record peer behavior of `ROW_NUMBER`, `RANK`, `DENSE_RANK`.',
        observableCriteria: 'Three-function ranking table filled for `[98, 98, 92]`.',
      },
      {
        idSuffix: 'understand',
        kind: 'understand',
        title: 'Analyze `NOT IN` NULL expansion & window `ROWS` vs `RANGE`',
        durationMinutes: 15,
        required: true,
        resourceRefs: [ref('res-tuf-sql-practice', 'SQL Practice Hub', 'Review subquery edge cases.')],
        instructions: 'Expand `3 NOT IN (1, 2, NULL)` logically and note why missing calendar dates break naive `LAG` day-over-day comparisons.',
        observableCriteria: 'Explains both traps clearly.',
      },
      {
        idSuffix: 'implement',
        kind: 'implement',
        title: 'Execute anti-query, DENSE_RANK & moving-average drills',
        durationMinutes: 25,
        required: true,
        instructions: 'Run all three parts of the original exercise in PostgreSQL and record exact outputs.',
        observableCriteria: 'Outputs match `{2, 3}`, A IDs `1–5` + B `7`, and trailing avg `35/3`.',
      },
      {
        idSuffix: 'practice',
        kind: 'practice',
        title: 'Solve core subquery & window problems',
        durationMinutes: 65,
        required: true,
        problemRefs: [
          'leetcode:employees-whose-manager-left-the-company',
          'leetcode:second-highest-salary',
          'leetcode:consecutive-numbers',
          'leetcode:last-person-to-fit-in-the-bus',
          'leetcode:department-top-three-salaries',
        ],
        instructions: 'Solve all five problems. In `second-highest-salary`, verify empty / all-equal tables return one `NULL` row, not zero rows!',
        observableCriteria: 'All five pass including empty/tie cases.',
      },
      {
        idSuffix: 'practice-stretch',
        kind: 'practice',
        title: 'Stretch: Moving window, UNION ALL & as-of pricing',
        durationMinutes: 45,
        required: false,
        problemRefs: [
          'leetcode:restaurant-growth',
          'leetcode:movie-rating',
          'leetcode:product-price-at-a-given-date',
        ],
        instructions: 'Optional: use `UNION ALL` in `movie-rating` so a user name equal to a movie title is not silently deduplicated.',
        observableCriteria: 'Handles ties, duplicates across union branches, and pre-change default price `10`.',
      },
      {
        idSuffix: 'recall',
        kind: 'recall',
        title: 'Closed-book `NOT IN` & ranking check',
        durationMinutes: 10,
        required: true,
        instructions: 'Answer both recall prompts aloud.',
        observableCriteria: 'Exact explanation with zero peeking.',
      },
      {
        idSuffix: 'revise',
        kind: 'revise',
        title: 'Audit CTE readability & frame defaults',
        durationMinutes: 10,
        required: true,
        instructions: 'Check every running total/moving average specifies an explicit `ROWS BETWEEN` frame when duplicate sort keys could exist.',
        observableCriteria: 'Notes updated with default `RANGE` pitfall warning.',
      },
    ],
  }),

  buildGuidedLesson({
    id: 'les.db.normalization-bcnf',
    moduleId: 'mod.db.sql-core',
    title: 'Functional Dependencies, 1NF–BCNF Normalization & Lossless Decomposition',
    objective:
      'Identify update, insertion, and deletion anomalies in denormalized tables, express functional dependencies, decompose cleanly into 3NF/BCNF, and prove lossless reconstruction via key joins.',
    objectiveIds: ['obj.db.sql-core'],
    resourceAssignments: [
      ref('res-pg-2-2', 'PostgreSQL Tutorial 2.2 — Concepts', 'Entity separation and relational modeling.'),
      ref('res-pg-3-3', 'PostgreSQL Tutorial 3.3 — Foreign Keys', 'Enforcing decomposed parent-child invariants.'),
      ref('res-pg-ch2', 'PostgreSQL Tutorial Ch. 2 — SQL Language', 'Verify reconstruction queries and views.'),
    ],
    originalExercise: {
      prompt:
        'Start with a flat table `flat_enroll(student_id, course_id, course_title, room)` holding functional dependency `course_id -> course_title, room` where candidate key is `(student_id, course_id)`. Decompose it into `courses(course_id PK, course_title, room)` and `enrollments(student_id, course_id FK, PRIMARY KEY(student_id, course_id))`. Run symmetric difference (`EXCEPT`) queries proving joining them reconstructs `flat_enroll` losslessly.',
      checks:
        'Both `flat EXCEPT joined` and `joined EXCEPT flat` are empty initially. Updating `room` in `courses` updates one base row yet reflects across all enrolled students. Inserting a brand-new course with zero students works (no insertion anomaly), and deleting the last enrollment keeps the course row (no deletion anomaly).',
      hint: 'A decomposition `R -> (R1, R2)` is lossless when their intersection `R1 ∩ R2` is a superkey of at least one of `R1` or `R2` (here `{course_id}` is the PK of `courses`).',
    },
    recallPrompts: [
      {
        prompt: 'What condition must hold in BCNF for every non-trivial functional dependency `X -> Y`?',
        answer: '`X` must be a superkey of the relation; otherwise `X -> Y` stores redundant facts that cause update, insertion, and deletion anomalies.',
      },
      {
        prompt: 'When might intentionally denormalizing a derived field (like `comment_count` on `posts`) be justified, and how do you protect consistency?',
        answer: 'When read frequency far exceeds writes and measured `COUNT` scans bottleneck latency; protect it via same-transaction updates, triggers, or periodic reconciliation checks comparing cached vs actual counts.',
      },
    ],
    evidenceCriteria: [
      'Demonstrates lossless decomposition via empty bidirectional `EXCEPT` diff.',
      'Explains BCNF vs pragmatic denormalization trade-off with concrete anomaly examples.',
    ],
    tasks: [
      {
        idSuffix: 'learn',
        kind: 'learn',
        title: 'Study functional dependencies and the three anomalies',
        durationMinutes: 20,
        required: true,
        resourceRefs: [
          ref('res-pg-2-2', '2.2 Concepts', 'Table decomposition fundamentals.'),
          ref('res-pg-3-3', '3.3 Foreign Keys', 'Foreign keys linking decomposed entities.'),
        ],
        instructions: 'Write 1NF (atomic values), 2NF (no partial key deps), 3NF (no transitive non-key deps), and BCNF (every determinant is a superkey).',
        observableCriteria: 'Includes concrete partial-dependency example on composite key.',
      },
      {
        idSuffix: 'understand',
        kind: 'understand',
        title: 'Prove lossless vs lossy join on paper',
        durationMinutes: 15,
        required: true,
        resourceRefs: [ref('res-pg-ch2', 'Ch. 2 SQL Language', 'Join reconstruction concept.')],
        instructions: 'Construct a tiny 2-row counterexample showing a bad split without a shared superkey generates spurious rows upon rejoining.',
        observableCriteria: 'Shows exact extra bogus row created by lossy split.',
      },
      {
        idSuffix: 'implement',
        kind: 'implement',
        title: 'Decompose `flat_enroll` and prove lossless EXCEPT check',
        durationMinutes: 25,
        required: true,
        instructions: 'Run the DDL, seed 3+ enrollments across 2 courses, execute both `EXCEPT` directions, and test all three anomaly fixes.',
        observableCriteria: 'Empty diffs, single-row room update, standalone new course, surviving course after enrollment delete.',
      },
      {
        idSuffix: 'practice',
        kind: 'practice',
        title: 'Solve SQL relational-division & entity-grouping problems',
        durationMinutes: 45,
        required: true,
        problemRefs: [
          'leetcode:number-of-unique-subjects-taught-by-each-teacher',
          'leetcode:find-followers-count',
          'leetcode:customers-who-bought-all-products',
          'leetcode:the-number-of-employees-which-report-to-each-employee',
        ],
        instructions: 'Solve all four problems. In `customers-who-bought-all-products`, use `COUNT(DISTINCT product_key) = (SELECT COUNT(*) FROM Product)` (and watch for orphaned keys if FK wasn’t enforced).',
        observableCriteria: 'All four pass cleanly including duplicate purchase rows.',
      },
      {
        idSuffix: 'practice-stretch',
        kind: 'practice',
        title: 'Stretch: Primary dept & single max number',
        durationMinutes: 25,
        required: false,
        problemRefs: [
          'leetcode:primary-department-for-each-employee',
          'leetcode:biggest-single-number',
        ],
        instructions: 'Optional: handle single-department employees with `primary_flag = \'N\'` and empty max returning `NULL`.',
        observableCriteria: 'Returns `NULL` when no number has frequency 1.',
      },
      {
        idSuffix: 'recall',
        kind: 'recall',
        title: 'Closed-book BCNF & denormalization defense',
        durationMinutes: 10,
        required: true,
        instructions: 'Answer both recall prompts without notes.',
        observableCriteria: 'Accurately states superkey rule and reconciliation invariant.',
      },
      {
        idSuffix: 'revise',
        kind: 'revise',
        title: 'Check Project 1 schema for hidden update anomalies',
        durationMinutes: 10,
        required: true,
        instructions: 'List every repeated non-key column in your planned app schema and decide whether to normalize or explicitly maintain.',
        observableCriteria: 'Brief schema normalization memo written.',
      },
    ],
  }),

  // ----------------------------------------------------------------------------
  // mod.db.transactions-indexes (4 lessons)
  // ----------------------------------------------------------------------------
  buildGuidedLesson({
    id: 'les.db.btree-indexes-explain',
    moduleId: 'mod.db.transactions-indexes',
    title: 'Heap Pages, Multicolumn B-Tree Indexes & Reading `EXPLAIN ANALYZE`',
    objective:
      'Design composite B-tree index column orders around equality-before-range/sort predicates, interpret `EXPLAIN (ANALYZE, BUFFERS)`, and recognize when PostgreSQL legitimately prefers a sequential scan.',
    objectiveIds: ['obj.db.transactions-indexes'],
    resourceAssignments: [
      ref('res-pg-indexes-intro', 'PostgreSQL Docs 11.1 — Indexes Introduction', 'Why indexes speed selective lookups and slow writes.'),
      ref('res-pg-indexes-types', 'PostgreSQL Docs 11.2 — Index Types', 'B-tree default vs Hash, GIN, GiST.'),
      ref('res-pg-explain', 'PostgreSQL Docs 14.1 — Using EXPLAIN', 'Estimated vs actual rows, loops, and buffer reads.'),
      ref('res-am-sd-indexing', 'AlgoMaster — Indexing', 'High-level visual B-tree & cardinality review.'),
      ref('res-cmu-15445', 'CMU 15-445 Database Systems (optional deep dive)', 'Optional university lecture schedule; fallback to PG 11.1 if offline.'),
    ],
    originalExercise: {
      prompt:
        'Generate 100,000 synthetic rows into `events(id bigserial PK, tenant_id int, created_at timestamptz, payload text)`. Run `ANALYZE events`. Capture `EXPLAIN (ANALYZE, BUFFERS)` for `SELECT id, created_at FROM events WHERE tenant_id = 7 ORDER BY created_at DESC LIMIT 10` before and after creating `INDEX idx_events_tenant_created ON events (tenant_id, created_at DESC)`. Compare a selective filter (1 row) against a broad filter matching ~40% of rows.',
      checks:
        'Confirm both runs return the identical 10 rows. Compare plan nodes (`Seq Scan` + `Sort` vs `Index Scan`/`Index Only Scan`), shared hit/read buffers, and actual vs estimated rows. Verify `tenant_id` leading index beats `(created_at, tenant_id)` for equality+range queries.',
      hint: 'Lead a composite B-tree index with equality columns (`=`), then range/order columns (`>`, `ORDER BY`). Remember `EXPLAIN ANALYZE` actually executes the statement — wrap mutating tests in a rolled-back transaction!',
    },
    recallPrompts: [
      {
        prompt: 'For composite index `(a, b, c)` and query `WHERE a = 1 AND b > 5 AND c = 10`, how does `c` behave?',
        answer: 'Leading equality `a = 1` narrows to one contiguous range and `b > 5` bounds the scan range; `c = 10` cannot narrow the B-tree slice further (though PostgreSQL can filter it inside the index entry itself before fetching heap pages).',
      },
      {
        prompt: 'Why might PostgreSQL choose a sequential scan even when an index exists on a query matching 40% of a table?',
        answer: 'Random heap fetches across 40% of pages touch nearly every page repeatedly plus index overhead; reading the table sequentially once with fewer random I/O seeks is cheaper.',
      },
    ],
    evidenceCriteria: [
      'Saves before/after `EXPLAIN (ANALYZE, BUFFERS)` output noting node types, rows, and buffer counts (no fake speedup claims).',
      'Explains write amplification & storage cost of adding unnecessary indexes.',
    ],
    tasks: [
      {
        idSuffix: 'learn',
        kind: 'learn',
        title: 'Read PostgreSQL 11.1, 11.2, and 14.1 EXPLAIN guides',
        durationMinutes: 25,
        required: true,
        resourceRefs: [
          ref('res-pg-indexes-intro', '11.1 Indexes Introduction', 'Selectivity vs write cost.'),
          ref('res-pg-indexes-types', '11.2 Index Types', 'B-tree vs GIN/Hash.'),
          ref('res-pg-explain', '14.1 Using EXPLAIN', 'Plan reading and buffers.'),
        ],
        instructions: 'Note what `Index Scan`, `Index Only Scan` (plus Heap Fetches!), `Bitmap Heap Scan`, `Seq Scan`, `Hash Join`, and `Nested Loop` mean.',
        observableCriteria: 'Glossary defines all six plan nodes concisely.',
      },
      {
        idSuffix: 'understand',
        kind: 'understand',
        title: 'Predict composite index column order & join choices',
        durationMinutes: 15,
        required: true,
        resourceRefs: [ref('res-am-sd-indexing', 'Indexing', 'Cardinality & leftmost prefix rule.')],
        instructions: 'Rank `(tenant_id, created_at DESC)` vs `(created_at DESC, tenant_id)` for tenant-scoped feeds and list two write-side costs per extra index.',
        observableCriteria: 'Correctly places equality before range/sort and cites INSERT/UPDATE/VACUUM cost.',
      },
      {
        idSuffix: 'implement',
        kind: 'implement',
        title: 'Run 100k-row `EXPLAIN (ANALYZE, BUFFERS)` benchmark',
        durationMinutes: 30,
        required: true,
        instructions: 'Execute the original exercise in PostgreSQL (`generate_series(1, 100000)`), run `ANALYZE`, and save exact before/after plans for both selective and 40% queries.',
        observableCriteria: 'Actual rows, buffers, and sort removal documented honestly.',
      },
      {
        idSuffix: 'practice',
        kind: 'practice',
        title: 'Solve SQL range/first-year/period queries & reason about indexes',
        durationMinutes: 40,
        required: true,
        problemRefs: [
          'leetcode:user-activity-for-the-past-30-days-i',
          'leetcode:product-sales-analysis-iii',
          'leetcode:list-the-products-ordered-in-a-period',
        ],
        instructions: 'Solve all three problems. Prefer sargable date ranges (`col >= d1 AND col < d2`) instead of wrapping indexed columns in functions like `YEAR(col)`!',
        observableCriteria: 'All three pass; every query notes the optimal supporting composite index.',
      },
      {
        idSuffix: 'recall',
        kind: 'recall',
        title: 'Closed-book B-tree leftmost prefix & Seq Scan check',
        durationMinutes: 10,
        required: true,
        instructions: 'Answer both recall prompts aloud.',
        observableCriteria: 'Accurately explains index entry filtering vs range narrowing and 40% Seq Scan cost.',
      },
      {
        idSuffix: 'revise',
        kind: 'revise',
        title: 'Audit queries for non-sargable predicates',
        durationMinutes: 10,
        required: true,
        instructions: 'Check SQL queries for `LOWER(col)`, `DATE(ts)`, or leading wildcard `LIKE \'%foo\'` that defeat standard B-tree lookups.',
        observableCriteria: 'Sargability checklist appended to SQL notes.',
      },
    ],
  }),

  buildGuidedLesson({
    id: 'les.db.acid-wal-transactions',
    moduleId: 'mod.db.transactions-indexes',
    title: 'ACID Transactions, Savepoints, Rollback & Write-Ahead Logging (WAL)',
    objective:
      'Bundle multi-statement invariants into atomic transactions with savepoints for partial recovery, and explain how Write-Ahead Logging guarantees durability across power loss.',
    objectiveIds: ['obj.db.transactions-indexes'],
    resourceAssignments: [
      ref('res-pg-3-4', 'PostgreSQL Tutorial 3.4 — Transactions', 'BEGIN, COMMIT, ROLLBACK, SAVEPOINT, and atomic transfers.'),
      ref('res-pg-2-8', 'PostgreSQL Tutorial 2.8 — Updates', 'Safe UPDATE predicates inside transactions.'),
      ref('res-pg-2-9', 'PostgreSQL Tutorial 2.9 — Deletions', 'Safe DELETE predicates inside transactions.'),
      ref('res-am-sd-acid', 'AlgoMaster — ACID Transactions', 'Conceptual summary of Atomicity, Consistency, Isolation, Durability.'),
    ],
    originalExercise: {
      prompt:
        'Create `sections(id int PRIMARY KEY, seats_left int NOT NULL CHECK (seats_left >= 0))` seeded with `(1, 1)` and `(2, 1)`. Execute: (1) a `BEGIN` decrementing section 1, failing/rolling back before touching section 2; (2) an atomic transfer decrementing section 1 and incrementing section 2 (`COMMIT`), verified from a second `psql` connection; (3) a transaction creating `SAVEPOINT sp`, causing a `CHECK` violation, `ROLLBACK TO SAVEPOINT sp`, and continuing cleanly to query inside the same transaction.',
      checks:
        'After rollback #1: `(1, 1), (2, 1)`. After commit #2: `(1, 0), (2, 2)` visible in a fresh session. After savepoint rollback #3: same transaction stays usable (unlike an unrecovered error in Postgres, which aborts the whole block!) and counts remain `(0, 2)`.',
      hint: 'In PostgreSQL, once any statement fails inside a `BEGIN` block, every subsequent command errors until `ROLLBACK` or `ROLLBACK TO SAVEPOINT`.',
    },
    recallPrompts: [
      {
        prompt: 'How does PostgreSQL guarantee a committed transaction survives a power loss before dirty heap pages are flushed to disk?',
        answer: 'Write-Ahead Logging (WAL) requires log records describing the change to be flushed sequentially to durable storage *before* `COMMIT` returns success (and before dirty pages are written); after a crash, replay reconstructs committed state.',
      },
      {
        prompt: 'What do the "C" and "I" in ACID each refer to — and which one can the database NOT infer automatically?',
        answer: 'Consistency means moving from one valid invariant state to another (DB enforces declared constraints, while app logic must uphold business invariants); Isolation controls what concurrent transactions observe of each other.',
      },
    ],
    evidenceCriteria: [
      'Demonstrates zero partial writes on simulated mid-transfer failure.',
      'Explains WAL ordering and PostgreSQL aborted-transaction state after errors.',
    ],
    tasks: [
      {
        idSuffix: 'learn',
        kind: 'learn',
        title: 'Read PostgreSQL 3.4 Transactions & ACID overview',
        durationMinutes: 20,
        required: true,
        resourceRefs: [
          ref('res-pg-3-4', '3.4 Transactions', 'BEGIN/COMMIT/ROLLBACK/SAVEPOINT.'),
          ref('res-am-sd-acid', 'ACID Transactions', 'Four properties and failure modes.'),
        ],
        instructions: 'Note that DDL (`ALTER TABLE`, `CREATE TABLE`) is also transactional in PostgreSQL — unlike several other RDBMS engines.',
        observableCriteria: 'Written summary of all four ACID letters + WAL rule.',
      },
      {
        idSuffix: 'understand',
        kind: 'understand',
        title: 'Trace aborted-block recovery & WAL fsync timing',
        durationMinutes: 15,
        required: true,
        resourceRefs: [
          ref('res-pg-2-8', '2.8 Updates', 'Scoped UPDATE safety.'),
          ref('res-pg-2-9', '2.9 Deletions', 'Scoped DELETE safety.'),
        ],
        instructions: 'Diagram timeline: `BEGIN -> modify buffer -> append WAL -> fsync WAL -> return COMMIT -> checkpoint heap`. Mark crash points before vs after `fsync WAL`.',
        observableCriteria: 'Correctly classifies crash before fsync as rolled back and after fsync as replayed.',
      },
      {
        idSuffix: 'implement',
        kind: 'implement',
        title: 'Execute atomic transfer & savepoint rollback drill',
        durationMinutes: 25,
        required: true,
        instructions: 'Run all three sequences from the original exercise across two `psql` connections and verify uncommitted visibility.',
        observableCriteria: 'Counts match `(1,1)` -> `(0,2)` -> `(0,2)` with verified fresh-connection read.',
      },
      {
        idSuffix: 'practice',
        kind: 'practice',
        title: 'Solve SQL cohort, first-order & bucket aggregation drills',
        durationMinutes: 45,
        required: true,
        problemRefs: [
          'leetcode:immediate-food-delivery-ii',
          'leetcode:game-play-analysis-iv',
          'leetcode:count-salary-categories',
        ],
        instructions: 'Solve all three problems cleanly. In `count-salary-categories`, ensure all 3 buckets emit `0` even if no accounts fall in that range.',
        observableCriteria: 'All three pass cleanly including empty-category reporting.',
      },
      {
        idSuffix: 'recall',
        kind: 'recall',
        title: 'Closed-book WAL durability & ACID check',
        durationMinutes: 10,
        required: true,
        instructions: 'Answer both recall prompts without notes.',
        observableCriteria: 'Articulates write-ahead flush order clearly.',
      },
      {
        idSuffix: 'revise',
        kind: 'revise',
        title: 'Document transaction boundary rules for API endpoints',
        durationMinutes: 10,
        required: true,
        instructions: 'Note: never hold a DB transaction open while awaiting an external HTTP call or slow user input.',
        observableCriteria: 'Transaction hygiene rule recorded for backend track.',
      },
    ],
  }),

  buildGuidedLesson({
    id: 'les.db.mvcc-isolation-locks',
    moduleId: 'mod.db.transactions-indexes',
    title: 'MVCC Snapshots, Isolation Levels & Atomic Guarded Updates',
    objective:
      'Explain how MVCC keeps readers from blocking writers, reproduce a lost-update anomaly across two sessions, and eliminate it via atomic guarded `UPDATE` or `SELECT ... FOR UPDATE`.',
    objectiveIds: ['obj.db.transactions-indexes'],
    resourceAssignments: [
      ref('res-pg-mvcc', 'PostgreSQL Docs 13.1 — Concurrency Control / MVCC', 'Tuple snapshots and why readers do not block writers.'),
      ref('res-pg-tx-iso', 'PostgreSQL Docs 13.2 — Transaction Isolation', 'Read Committed, Repeatable Read, Serializable, and anomalies.'),
      ref('res-pg-3-4', 'PostgreSQL Tutorial 3.4 — Transactions', 'Refresher on transaction blocks.'),
    ],
    originalExercise: {
      prompt:
        'Open two `psql` sessions (A and B) against `seats(id=1, seats_left=1)`. (1) Reproduce a lost update: both A and B `SELECT` `seats_left` (`1`), then both run `UPDATE seats SET seats_left = 0` or decrement from read value (simulating naive `SET seats_left = 2 - 1` from stale app read -> final count stays `1` instead of `0`!). (2) Fix with atomic guarded `UPDATE seats SET seats_left = seats_left - 1 WHERE id = 1 AND seats_left > 0 RETURNING seats_left`. (3) Compare against `SELECT ... FOR UPDATE` inside `BEGIN`.',
      checks:
        'Stale literal read-modify-write oversells/loses an update. Under guarded `UPDATE` in Read Committed, A returns `0`; B blocks on the row lock, rechecks the predicate after A commits, and updates `0` rows! Under `FOR UPDATE`, B blocks then reads `0`.',
      hint: 'In PostgreSQL Read Committed, an `UPDATE` waits for an uncommitted row lock and then re-evaluates its `WHERE` clause against the newly committed tuple — preventing overselling automatically!',
    },
    recallPrompts: [
      {
        prompt: 'Why is an atomic guarded `UPDATE ... WHERE seats_left > 0` safer than `SELECT` followed by `UPDATE` in Read Committed?',
        answer: 'A separate `SELECT` reads a stale snapshot with no row lock, allowing two concurrent requests to both observe `seats_left = 1`. The atomic `UPDATE` locks the row and rechecks `seats_left > 0` on the latest committed row.',
      },
      {
        prompt: 'Does PostgreSQL `READ COMMITTED` allow dirty reads? What about `REPEATABLE READ` and write skew?',
        answer: 'PostgreSQL never permits dirty reads (even Read Uncommitted behaves like Read Committed). `REPEATABLE READ` prevents non-repeatable and phantom reads via a transaction snapshot, but only `SERIALIZABLE` (with app retry on `40001`!) prevents all write-skew anomalies.',
      },
    ],
    evidenceCriteria: [
      'Reproduces and fixes a real two-session concurrency bug in PostgreSQL.',
      'Explains retry requirement on `serialization_failure` (`40001`) under Repeatable Read/Serializable.',
    ],
    tasks: [
      {
        idSuffix: 'learn',
        kind: 'learn',
        title: 'Read PostgreSQL 13.1 MVCC & 13.2 Transaction Isolation',
        durationMinutes: 25,
        required: true,
        resourceRefs: [
          ref('res-pg-mvcc', '13.1 MVCC', 'Row versions and snapshots.'),
          ref('res-pg-tx-iso', '13.2 Transaction Isolation', 'Anomalies and PostgreSQL guarantees.'),
        ],
        instructions: 'Fill out the 3-row matrix comparing Read Committed, Repeatable Read, and Serializable across dirty read, non-repeatable read, phantom read, and write skew in PostgreSQL.',
        observableCriteria: 'Matrix accurately marks Postgres’s zero-dirty-read guarantee and `40001` retry need.',
      },
      {
        idSuffix: 'understand',
        kind: 'understand',
        title: 'Trace two-session seat reservation interleaving',
        durationMinutes: 15,
        required: true,
        resourceRefs: [ref('res-pg-3-4', '3.4 Transactions', 'Snapshot commit boundaries.')],
        instructions: 'Draw Session A and B vertical timelines comparing naive read-modify-write vs atomic guarded `UPDATE` vs `FOR UPDATE`.',
        observableCriteria: 'Marks exact lock wait and post-commit predicate recheck step.',
      },
      {
        idSuffix: 'implement',
        kind: 'implement',
        title: 'Reproduce lost update & verify guarded UPDATE in two `psql` tabs',
        durationMinutes: 25,
        required: true,
        instructions: 'Execute all three runs from the original exercise and capture terminal output proving B updates 0 rows after A commits.',
        observableCriteria: 'Verified `0` final seats and zero oversell.',
      },
      {
        idSuffix: 'practice',
        kind: 'practice',
        title: 'Solve SQL row-swap, graph-degree & multi-filter problems',
        durationMinutes: 45,
        required: true,
        problemRefs: [
          'leetcode:exchange-seats',
          'leetcode:friend-requests-ii-who-has-the-most-friends',
          'leetcode:investments-in-2016',
        ],
        instructions: 'Solve all three problems. For `exchange-seats`, handle odd final row ID cleanly without dropping it.',
        observableCriteria: 'All three pass including odd row count and tie-free aggregations.',
      },
      {
        idSuffix: 'recall',
        kind: 'recall',
        title: 'Closed-book MVCC & isolation matrix check',
        durationMinutes: 10,
        required: true,
        instructions: 'Answer both recall prompts and explain why MVCC requires periodic `VACUUM` cleanup.',
        observableCriteria: 'Mentions dead row versions (tuples) needing vacuuming.',
      },
      {
        idSuffix: 'revise',
        kind: 'revise',
        title: 'Note lock-ordering & retry patterns for Project 1',
        durationMinutes: 10,
        required: true,
        instructions: 'Document idempotent retry logic for SQLSTATE `40001` / `40P01` deadlocks and consistent row-lock ordering by PK ascending.',
        observableCriteria: 'Concurrency playbook saved.',
      },
    ],
  }),

  buildGuidedLesson({
    id: 'les.db.migrations-parameterized-sql',
    moduleId: 'mod.db.transactions-indexes',
    title: 'Safe Schema Migrations, Views & Parameterized Queries (SQLi Defense)',
    objective:
      'Add strict constraints safely onto populated legacy tables without locking outages, organize read abstractions with views, and eliminate SQL injection via bound parameters.',
    objectiveIds: ['obj.db.transactions-indexes'],
    resourceAssignments: [
      ref('res-pg-ch1', 'PostgreSQL Tutorial Ch. 1 — Getting Started', 'Environment hygiene and database setup.'),
      ref('res-pg-1-3', 'PostgreSQL Tutorial 1.3 — Creating a Database', 'Reproducible clean-scratch database builds.'),
      ref('res-pg-3-2', 'PostgreSQL Tutorial 3.2 — Views', 'Stable read contracts during refactors.'),
      ref('res-pg-2-8', 'PostgreSQL Tutorial 2.8 — Updates', 'Backfilling legacy rows safely before validating constraints.'),
      ref('res-owasp-top10-2025', 'OWASP Top 10:2025 — Injection', 'Authoritative guidance on preventing SQL injection via parameterization.'),
    ],
    originalExercise: {
      prompt:
        'Create a legacy `enrollments_legacy(id, enrolled_at, completed_at)` table containing one invalid row (`completed_at < enrolled_at`). Migrate it cleanly using the expand-backfill-validate sequence: (1) `ALTER TABLE ... ADD CONSTRAINT ... CHECK (completed_at >= enrolled_at) NOT VALID`, (2) repair the bad row in a tracked `UPDATE`, (3) `ALTER TABLE ... VALIDATE CONSTRAINT ...`. Then write one unsafe string-interpolated lookup example (on paper — never ship it!) next to its safe parameterized `$1` / `?` equivalent.',
      checks:
        'Adding the constraint with `NOT VALID` succeeds despite the legacy row while immediately blocking any *new* invalid inserts! `VALIDATE CONSTRAINT` initially fails until the backfill repairs the row, then passes cleanly. Parameterized query treats `"x\' OR \'1\'=\'1"` strictly as literal data.',
      hint: 'Separating `ADD CONSTRAINT ... NOT VALID` from `VALIDATE CONSTRAINT` avoids holding a heavy `ACCESS EXCLUSIVE` lock while scanning millions of historical rows.',
    },
    recallPrompts: [
      {
        prompt: 'Why is `ADD CONSTRAINT ... NOT VALID` followed by backfill and `VALIDATE CONSTRAINT` better than adding a strict `CHECK` immediately on a populated table?',
        answer: '`NOT VALID` enforces the rule on all future writes immediately without scanning old rows under an exclusive lock; after repairing old rows, `VALIDATE CONSTRAINT` takes a lighter share-update lock while checking history.',
      },
      {
        prompt: 'Why does parameterized SQL stop injection even when user input contains quotes, semicolons, or SQL keywords?',
        answer: 'The SQL command AST is parsed and compiled separately from bound parameter values, so the engine never interprets parameter bytes as SQL syntax.',
      },
    ],
    evidenceCriteria: [
      'Demonstrates reproducible clean-DB setup plus safe legacy constraint upgrade.',
      'Replaces string concatenation with bound parameters everywhere (citing OWASP Top 10:2025).',
    ],
    tasks: [
      {
        idSuffix: 'learn',
        kind: 'learn',
        title: 'Read PostgreSQL DB setup/views & OWASP Injection guidance',
        durationMinutes: 20,
        required: true,
        resourceRefs: [
          ref('res-pg-1-3', '1.3 Creating a Database', 'Clean reproducible scratch DB.'),
          ref('res-pg-3-2', '3.2 Views', 'View abstraction over tables.'),
          ref('res-owasp-top10-2025', 'OWASP Top 10:2025 (Injection)', 'Parameterized queries & allowlists.'),
        ],
        instructions: 'Note why dynamic identifiers (like `ORDER BY` column names) cannot use `$1` value parameters and require strict server-side allowlists instead.',
        observableCriteria: 'Distinguishes value binding (`$1`) from identifier allowlisting.',
      },
      {
        idSuffix: 'understand',
        kind: 'understand',
        title: 'Walk through expand-contract migration & SQLi parse boundary',
        durationMinutes: 15,
        required: true,
        resourceRefs: [ref('res-pg-2-8', '2.8 Updates', 'Targeted backfill updates.')],
        instructions: 'Sketch the 4-step zero-downtime column rename (add new -> dual write/backfill -> switch reads -> drop old) and contrast `f"SELECT ... {x}"` vs `cursor.execute("... $1", (x,))`.',
        observableCriteria: 'Both diagrams clearly show why old/new app versions stay compatible during rollout.',
      },
      {
        idSuffix: 'implement',
        kind: 'implement',
        title: 'Run `NOT VALID` -> backfill -> `VALIDATE CONSTRAINT` migration',
        durationMinutes: 25,
        required: true,
        instructions: 'Execute the original exercise in a freshly created scratch PostgreSQL database and test rejecting a new bad row before fixing history.',
        observableCriteria: 'Matches exact three-step validation lifecycle.',
      },
      {
        idSuffix: 'practice',
        kind: 'practice',
        title: 'Complete final 4 SQL 50 problems (50/50 coverage!)',
        durationMinutes: 45,
        required: true,
        problemRefs: [
          'leetcode:group-sold-products-by-the-date',
          'leetcode:find-users-with-valid-e-mails',
          'leetcode:not-boring-movies',
          'leetcode:triangle-judgement',
        ],
        instructions: 'Solve all four problems (using `STRING_AGG` in PostgreSQL for `group-sold-products` and anchored regex `~` for valid emails). Verify all 50 SQL 50 problems are now accounted for!',
        observableCriteria: 'All four pass; email regex anchors start `^` and end `$` and escapes literal dot `\\.`.',
      },
      {
        idSuffix: 'recall',
        kind: 'recall',
        title: 'Closed-book migration & SQLi defense check',
        durationMinutes: 10,
        required: true,
        instructions: 'Answer both recall prompts without notes.',
        observableCriteria: 'Accurate explanation of AST/data separation and `NOT VALID` locking.',
      },
      {
        idSuffix: 'revise',
        kind: 'revise',
        title: 'Consolidate SQL & DBMS capstone readiness checklist',
        durationMinutes: 10,
        required: true,
        instructions: 'Review notes across all 10 SQL/DBMS lessons (keys, NULL logic, joins, grouping, windows, BCNF, indexes, WAL, MVCC, migrations/SQLi) and flag top 2 weak spots.',
        observableCriteria: 'Complete readiness sheet ready for backend CRUD module.',
      },
    ],
  }),
];

// ==============================================================================
// 3. OS & COMPUTER NETWORKS GUIDED LESSONS (10 LESSONS)
//    - mod.cs.os-core:     6 lessons (processes/syscalls, scheduling, VM/paging,
//                                     DNS/routing, TCP/UDP/TLS, HTTP/idempotency/caching)
//    - mod.cs.concurrency: 4 lessons (threads/races, mutexes/spinlocks,
//                                     condition vars/semaphores, deadlocks/lock ordering)
// Linked directly to A2's verified OSTEP PDFs, MDN HTTP/TLS, Beej, and AlgoMaster SD.
// Zero `eel.is` or unverified historical links.
// ==============================================================================

const OS_NETWORKS_BUNDLES: BuiltLessonBundle[] = [
  // ----------------------------------------------------------------------------
  // mod.cs.os-core (6 lessons)
  // ----------------------------------------------------------------------------
  buildGuidedLesson({
    id: 'les.cs.processes-syscalls-exec',
    moduleId: 'mod.cs.os-core',
    title: 'Processes vs Programs, `fork`/`exec`, File Descriptors & Context Switches',
    objective:
      'Contrast a static binary on disk with a running OS process, explain kernel mode transitions via system calls vs context switches, and trace what survives `fork()` and `exec()`.',
    objectiveIds: ['obj.cs.os-processes-memory'],
    resourceAssignments: [
      ref('res-ostep-cpu-intro', 'OSTEP Ch. 4 — Abstraction: The Process', 'Process states, PCB, and limited direct execution mental model.'),
      ref('res-ostep-cpu-api', 'OSTEP Ch. 5 — Interlude: Process API', '`fork`, `exec`, `wait`, and why Unix separates process creation from program replacement.'),
      ref('res-ostep-file-intro', 'OSTEP Ch. 39 — Files and Directories', 'File descriptor table vs open file description intuition.'),
    ],
    originalExercise: {
      prompt:
        'Write a tiny C++ or Java program that prints its OS PID, an argument string, and waits for Enter (`std::cin.get()` / `System.in.read()`). Launch two instances simultaneously in separate terminals with distinct arguments. Optionally on Unix/C (or trace on paper), trace `fork()` -> redirect fd 1 to `log.txt` (fd 3) -> `exec("/bin/echo", ...)` -> `waitpid()` and predict stdout for parent vs child.',
      checks:
        'Both live instances display distinct PIDs and isolated values even if a C++ local variable prints the same *virtual* address! In the `fork`+`exec` trace, only the child writes to `log.txt`, the parent keeps its original stdout, and successful `exec` never returns to the old child code.',
      hint: 'Separate the per-process file descriptor slot number (fd 1) from the kernel open file description it points to; `fork` copies slot entries pointing to the same open file description.',
    },
    recallPrompts: [
      {
        prompt: 'Why does Unix split `fork()` and `exec()` into two separate system calls instead of offering only one `spawn()`?',
        answer: 'The window between `fork()` and `exec()` lets the child adjust its execution environment (redirecting stdin/stdout into pipes, changing working directory or permissions) without adding dozens of parameters to `exec()`.',
      },
      {
        prompt: 'How is a system call different from a context switch?',
        answer: 'A system call traps safely into kernel mode and often returns directly to the *same* thread; a context switch saves one thread/process’s registers and resumes a *different* runnable thread (e.g., on blocking I/O or timer preemption).',
      },
    ],
    evidenceCriteria: [
      'Diagrams two isolated processes with separate PIDs, virtual address spaces, and fd tables.',
      'Explains `fork` + `exec` + `wait` lifecycle and `FD_CLOEXEC` behavior accurately.',
    ],
    tasks: [
      {
        idSuffix: 'learn',
        kind: 'learn',
        title: 'Read OSTEP Ch. 4 (Processes) & Ch. 5 (Process API)',
        durationMinutes: 25,
        required: true,
        resourceRefs: [
          ref('res-ostep-cpu-intro', 'OSTEP Ch. 4 PDF', 'Process states & PCB.'),
          ref('res-ostep-cpu-api', 'OSTEP Ch. 5 PDF', 'fork/exec/wait separation.'),
        ],
        instructions: 'Note the three core process states (`running`, `ready`, `blocked`) and sketch the state transitions triggered by scheduler dispatch, I/O wait, and I/O completion.',
        observableCriteria: 'Complete 3-state transition diagram in notes.',
      },
      {
        idSuffix: 'understand',
        kind: 'understand',
        title: 'Trace file descriptor survival across `fork` and `exec`',
        durationMinutes: 15,
        required: true,
        resourceRefs: [ref('res-ostep-file-intro', 'OSTEP Ch. 39 PDF', 'Descriptors and open file descriptions.')],
        instructions: 'Predict output destination and file offset sharing when parent opens `log.txt` as fd 3, forks, and child redirects fd 1 to fd 3 before `exec`.',
        observableCriteria: 'Explains why PID stays unchanged across `exec` and which fds close under `FD_CLOEXEC`.',
      },
      {
        idSuffix: 'implement',
        kind: 'implement',
        title: 'Run two isolated PID instances and verify address/value separation',
        durationMinutes: 20,
        required: true,
        instructions: 'Compile and launch two instances concurrently from two terminals (C++ or Java). Record both PIDs and values (`ps` / Activity Monitor / Task Manager optional).',
        observableCriteria: 'Demonstrates distinct PIDs and zero cross-process memory bleed.',
      },
      {
        idSuffix: 'practice',
        kind: 'practice',
        title: 'Sketch shell pipeline `ls | grep foo > out.txt` syscall sequence',
        durationMinutes: 20,
        required: true,
        instructions: 'Write the exact sequence of `pipe`, `fork`, `dup2`, `close`, `exec`, and `wait` calls needed to wire two commands together — and identify why forgetting to close the unused write end hangs `grep`!',
        observableCriteria: 'Notes that EOF arrives only when *every* descriptor referencing the pipe write end is closed.',
      },
      {
        idSuffix: 'recall',
        kind: 'recall',
        title: 'Closed-book `fork`/`exec` & syscall vs context switch check',
        durationMinutes: 10,
        required: true,
        instructions: 'Answer both recall prompts aloud without checking OSTEP.',
        observableCriteria: 'Crisp distinction between kernel trap and scheduling switch.',
      },
      {
        idSuffix: 'revise',
        kind: 'revise',
        title: 'Note zombie vs orphan process cleanup',
        durationMinutes: 10,
        required: true,
        instructions: 'Add 3 bullet lines distinguishing a zombie process (exited, parent hasn’t called `wait`) from an orphan process (parent exited first, reparented to init/PID 1).',
        observableCriteria: 'Both terms defined accurately in OS summary sheet.',
      },
    ],
  }),

  buildGuidedLesson({
    id: 'les.cs.cpu-scheduling',
    moduleId: 'mod.cs.os-core',
    title: 'CPU Scheduling: Turnaround, Response Time, Round Robin & MLFQ',
    objective:
      'Compute turnaround and response metrics from a Gantt timeline, explain the convoy effect and preemption trade-offs, and reason about starvation prevention in MLFQ.',
    objectiveIds: ['obj.cs.os-processes-memory'],
    resourceAssignments: [
      ref('res-ostep-cpu-sched', 'OSTEP Ch. 7 — Scheduling: Introduction', 'Turnaround vs response time, FCFS, SJF, STCF, and Round Robin.'),
      ref('res-ostep-index', 'OSTEP Textbook Index — Ch. 8 (MLFQ optional)', 'Scan MLFQ rules (priority queues, allotment, periodic boost) from the official free index.'),
    ],
    originalExercise: {
      prompt:
        'At `t = 0`, jobs A, B, C, D arrive in order with CPU bursts `[8, 4, 2, 1]` ms (zero switch overhead). Hand-trace Gantt charts and compute per-job turnaround (`completion - arrival`), response (`first_run - arrival`), and means for: (1) FCFS, (2) SJF, and (3) Round Robin with quantum `q = 2` ms (requeueing unfinished jobs at the tail).',
      checks:
        'SJF turnaround `[15, 7, 3, 1]` (mean `6.5` ms), response `[7, 3, 1, 0]` (mean `2.75` ms). RR `q=2` turnaround `[15, 11, 6, 7]` (mean `9.75` ms), response `[0, 2, 4, 6]` (mean `3.0` ms — notice RR improves A’s response from 7 to 0, yet does NOT beat SJF’s mean on this trace!). Under FCFS, short job D waits `14` ms before first dispatch (convoy effect!).',
      hint: 'Track the FIFO ready queue explicitly at every 2 ms boundary under RR so new arrivals and requeued jobs never swap order.',
    },
    recallPrompts: [
      {
        prompt: 'What is the convoy effect, and why does a tiny Round Robin quantum hurt throughput?',
        answer: 'The convoy effect traps short interactive jobs behind a long CPU-bound job under FCFS. A tiny RR quantum wastes CPU cycles and cache locality on frequent context switches, reducing useful work per second.',
      },
      {
        prompt: 'How does MLFQ prevent starvation of long CPU-bound jobs and prevent interactive jobs from gaming priorities?',
        answer: 'Periodic priority boosts move all jobs back to the top queue so long jobs cannot starve; tracking cumulative CPU time used at each level (rather than resetting on voluntary I/O yield) stops gaming.',
      },
    ],
    evidenceCriteria: [
      'Computes turnaround and response metrics accurately across FCFS, SJF, and RR.',
      'Explains turnaround (completion) vs response (interactive latency) trade-off clearly.',
    ],
    tasks: [
      {
        idSuffix: 'learn',
        kind: 'learn',
        title: 'Read OSTEP Ch. 7 CPU Scheduling Introduction',
        durationMinutes: 25,
        required: true,
        resourceRefs: [ref('res-ostep-cpu-sched', 'OSTEP Ch. 7 PDF', 'Turnaround, response, FIFO, SJF, STCF, RR.')],
        instructions: 'Record the exact formulas for turnaround and response time plus the idealized assumptions SJF/STCF rely on (known lengths, zero switch cost).',
        observableCriteria: 'Lists at least 3 unrealistic assumptions dropped in real OS schedulers.',
      },
      {
        idSuffix: 'understand',
        kind: 'understand',
        title: 'Study MLFQ anti-starvation & anti-gaming rules',
        durationMinutes: 15,
        required: true,
        resourceRefs: [ref('res-ostep-index', 'OSTEP Index -> Ch. 8 MLFQ', 'Free overview of the 5 MLFQ rules.')],
        instructions: 'Explain how a scheduler infers interactive vs batch jobs dynamically without asking programs for their runtime in advance.',
        observableCriteria: 'Mentions demotion on exhausted allotment and periodic priority boost.',
      },
      {
        idSuffix: 'implement',
        kind: 'implement',
        title: 'Build Gantt traces (or tiny C++/Java simulator) for FCFS, SJF & RR',
        durationMinutes: 25,
        required: true,
        instructions: 'Produce exact timelines and metric tables for `[8, 4, 2, 1]` under FCFS, SJF, and RR `q = 2` (bonus: verify by coding a 30-line simulator!).',
        observableCriteria: 'All turnaround/response arrays and means match the checks verbatim.',
      },
      {
        idSuffix: 'practice',
        kind: 'practice',
        title: 'Analyze staggered-arrival STCF vs RR scenario',
        durationMinutes: 20,
        required: true,
        instructions: 'Trace job X (arrival 0, burst 10) and job Y (arrival 1, burst 2) under non-preemptive SJF vs preemptive STCF. Report both turnaround means.',
        observableCriteria: 'Demonstrates STCF preempting X at `t=1` cuts mean turnaround dramatically.',
      },
      {
        idSuffix: 'recall',
        kind: 'recall',
        title: 'Closed-book convoy effect & MLFQ check',
        durationMinutes: 10,
        required: true,
        instructions: 'Answer both recall prompts without notes.',
        observableCriteria: 'Clearly differentiates throughput, turnaround, and response.',
      },
      {
        idSuffix: 'revise',
        kind: 'revise',
        title: 'Summarize scheduler trade-offs for interviews',
        durationMinutes: 10,
        required: true,
        instructions: 'Add a 4-row table (FCFS, SJF/STCF, RR, MLFQ) listing strength, weakness, and real-world intuition.',
        observableCriteria: 'Table ready for closed-book revision.',
      },
    ],
  }),

  buildGuidedLesson({
    id: 'les.cs.virtual-memory-paging',
    moduleId: 'mod.cs.os-core',
    title: 'Virtual Address Spaces, Paging, TLBs, Page Faults & Replacement',
    objective:
      'Locate code/heap/stack inside isolated virtual address spaces, split virtual addresses into VPN + offset, calculate page-table overhead, and trace FIFO vs LRU page replacement.',
    objectiveIds: ['obj.cs.os-processes-memory'],
    resourceAssignments: [
      ref('res-ostep-vm-intro', 'OSTEP Ch. 13 — Abstraction: Address Spaces', 'Code, heap, stack layout and process memory isolation.'),
      ref('res-ostep-vm-paging', 'OSTEP Ch. 18 — Paging: Introduction', 'Pages, frames, VPN/offset translation, and page table entries.'),
      ref('res-ostep-index', 'OSTEP Index — Ch. 19–22 (TLB & Replacement optional)', 'Official free references for TLB caching, multi-level tables, and replacement policies.'),
    ],
    originalExercise: {
      prompt:
        'Work two concrete problems: (1) With 32-bit virtual addresses and 4 KiB pages, compute the offset bits, VPN bits, total virtual pages, and byte size of a single-level flat page table at 4 bytes/PTE (why do real OSes use multi-level tables?). (2) Trace the reference string `[1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5]` with 3 and then 4 initially empty frames under both FIFO and exact LRU, logging hit/fault and frame contents.',
      checks:
        '(1) 12 offset bits (`2^12 = 4096`), 20 VPN bits (`2^20 = 1,048,576` pages), flat table = **4 MiB per process**! (2) Counting initial fills as faults: FIFO gives **9 faults (3 frames) and 10 faults (4 frames)** — Belady’s anomaly! Exact LRU gives **10 faults (3 frames) and 8 faults (4 frames)**.',
      hint: 'In FIFO, order tracks insertion time only; in exact LRU, every *hit* promotes the accessed page to most-recently-used.',
    },
    recallPrompts: [
      {
        prompt: 'What is Belady’s anomaly, and why can exact LRU never suffer from it?',
        answer: 'Belady’s anomaly occurs when adding more physical frames causes *more* page faults (as in FIFO). Under exact LRU, the `k` most recently used pages are always a subset of the `k + 1` most recently used pages, so any hit at `k` frames must also hit at `k + 1`.',
      },
      {
        prompt: 'Why is a TLB essential for paging performance, and what happens on a TLB miss vs a page fault?',
        answer: 'Without a TLB, every memory access would need extra RAM reads to walk the page table. A TLB miss is handled quickly by walking the in-RAM page table (hardware/OS); a page fault means the page is unmapped/on disk and requires an expensive OS trap and disk I/O (or kills the process on invalid segfault!).',
      },
    ],
    evidenceCriteria: [
      'Splits virtual addresses cleanly into VPN and page offset.',
      'Explains copy-on-write `fork()` optimization and thrashing accurately.',
    ],
    tasks: [
      {
        idSuffix: 'learn',
        kind: 'learn',
        title: 'Read OSTEP Ch. 13 (Address Spaces) & Ch. 18 (Paging)',
        durationMinutes: 25,
        required: true,
        resourceRefs: [
          ref('res-ostep-vm-intro', 'OSTEP Ch. 13 PDF', 'Virtual memory isolation.'),
          ref('res-ostep-vm-paging', 'OSTEP Ch. 18 PDF', 'VPN, offset, and PTE structure.'),
        ],
        instructions: 'Sketch a process address space showing code (text), static/data, heap (grows up), gap, and stack (grows down). Mark why two processes can print the same virtual pointer yet hold different values.',
        observableCriteria: 'Complete address-space diagram with separate physical frame mapping.',
      },
      {
        idSuffix: 'understand',
        kind: 'understand',
        title: 'Explain TLB, multi-level page tables, CoW & thrashing',
        durationMinutes: 15,
        required: true,
        resourceRefs: [ref('res-ostep-index', 'OSTEP Index -> Ch. 19, 20, 22', 'TLB, smaller tables, policies.')],
        instructions: 'Write 2-line explanations for: (a) why sparse processes save huge RAM under multi-level tables, (b) copy-on-write `fork()`, and (c) thrashing when working set > RAM.',
        observableCriteria: 'All three concepts differentiated clearly from CPU cache misses.',
      },
      {
        idSuffix: 'implement',
        kind: 'implement',
        title: 'Compute 32-bit flat table math & trace FIFO vs LRU faults',
        durationMinutes: 25,
        required: true,
        instructions: 'Complete both calculations from the original exercise step-by-step (recording frame state after every reference).',
        observableCriteria: '4 MiB per process verified; FIFO `9 -> 10` and LRU `10 -> 8` verified.',
      },
      {
        idSuffix: 'practice',
        kind: 'practice',
        title: 'Trace cyclic `[1, 2, 3, 4]` pattern under LRU 3 vs 4 frames',
        durationMinutes: 15,
        required: true,
        instructions: 'Run 2 full cycles of `[1, 2, 3, 4]` under LRU with 3 frames vs 4 frames and connect the result to real database buffer-pool thrashing.',
        observableCriteria: 'Shows 100% fault rate with 3 frames vs only 4 initial faults with 4 frames.',
      },
      {
        idSuffix: 'recall',
        kind: 'recall',
        title: 'Closed-book Belady, TLB & page-fault check',
        durationMinutes: 10,
        required: true,
        instructions: 'Answer both recall prompts without notes.',
        observableCriteria: 'Distinguishes TLB miss, valid demand-page fault, and invalid segfault.',
      },
      {
        idSuffix: 'revise',
        kind: 'revise',
        title: 'Add address-translation quick card to CS notes',
        durationMinutes: 10,
        required: true,
        instructions: 'Summarize `VA -> (VPN, offset) -> TLB -> Page Table -> (PFN, offset) -> PA` in one clean flowchart.',
        observableCriteria: 'Flowchart includes hit/miss/fault branches.',
      },
    ],
  }),

  buildGuidedLesson({
    id: 'les.cs.dns-url-routing',
    moduleId: 'mod.cs.os-core',
    title: 'URLs, DNS Resolution, IP Routing/NAT & Layer-by-Layer Diagnosis',
    objective:
      'Parse every component of a URL, trace recursive vs iterative DNS resolution with TTL caching, and outline IPv4 CIDR longest-prefix routing and NAT.',
    objectiveIds: ['obj.cs.networking-http'],
    resourceAssignments: [
      ref('res-mdn-url', 'MDN — What is a URL?', 'Scheme, authority, port, path, query, and fragment (never sent to server!).'),
      ref('res-am-sd-dns', 'AlgoMaster System Design — DNS', 'Free HTTP-200 primary walkthrough of root/TLD/authoritative hierarchy & caching.'),
      ref('res-cf-dns', 'Cloudflare Learning — What is DNS?', 'Optional secondary reference (bot-gated to curl; use AlgoMaster DNS fallback if blocked).'),
      ref('res-beej-net-concepts', 'Beej’s Guide to Networking Concepts', 'Free approachable foundation for IP addresses, ports, subnets, and sockets.'),
    ],
    originalExercise: {
      prompt:
        'Dissect `https://api.example.com:8443/v1/tasks?status=open#top` into all 6 URL parts (marking which part stays strictly client-side). Then trace a cold-cache DNS lookup from browser -> OS -> recursive resolver -> root -> `.com` TLD -> authoritative server, and run `dig` / `nslookup` (or `curl -v`) on one public domain to inspect its A/AAAA records and TTL.',
      checks:
        'Fragment `#top` is NOT transmitted in the HTTP request line. DNS trace distinguishes A (IPv4), AAAA (IPv6), and CNAME (alias) records plus why DNS traditionally uses UDP port 53 (falling back to TCP when responses truncate or for zone transfers).',
      hint: 'Longest-prefix match governs IPv4 forwarding: `/24` beats `/16` even if the `/16` entry appears earlier in the routing table.',
    },
    recallPrompts: [
      {
        prompt: 'Which part of a URL is never sent over HTTP to the origin server?',
        answer: 'The `#fragment` identifier — browsers handle it locally (for anchor scrolling or client-side routing).',
      },
      {
        prompt: 'Why does DNS cache records with a TTL, and what happens right after you change a server’s IP address?',
        answer: 'TTL caching eliminates repeated root/TLD round trips and shields authoritative servers from traffic; during the old TTL window, clients with cached entries still reach the previous IP until expiration.',
      },
    ],
    evidenceCriteria: [
      'Traces cold vs warm DNS lookup across recursive resolver and authoritative hierarchy.',
      'Explains CIDR longest-prefix match and NAT port translation concisely.',
    ],
    tasks: [
      {
        idSuffix: 'learn',
        kind: 'learn',
        title: 'Read MDN URL Guide, AlgoMaster DNS & Beej’s Concepts',
        durationMinutes: 25,
        required: true,
        resourceRefs: [
          ref('res-mdn-url', 'What is a URL?', 'Six URL components and default ports.'),
          ref('res-am-sd-dns', 'DNS', 'Recursive vs authoritative resolution and record types.'),
          ref('res-beej-net-concepts', 'Beej Networking Concepts', 'IPs, subnets, CIDR, and ports.'),
        ],
        instructions: 'Note the difference between A, AAAA, CNAME, MX, and TXT records and default ports (HTTP 80, HTTPS 443, DNS 53, Postgres 5432).',
        observableCriteria: 'Clean reference table created.',
      },
      {
        idSuffix: 'understand',
        kind: 'understand',
        title: 'Walk through CIDR longest-prefix match & NAT',
        durationMinutes: 15,
        required: true,
        resourceRefs: [ref('res-cf-dns', 'Cloudflare DNS (optional fallback: AlgoMaster DNS)', 'Double-check caching layers.')],
        instructions: 'Given routes `0.0.0.0/0 -> ISP`, `10.0.0.0/8 -> corp`, and `10.20.0.0/16 -> db-net`, pick the next hop for `10.20.1.5` and `8.8.8.8`. Explain how home NAT shares one public IP across multiple laptops.',
        observableCriteria: 'Picks `db-net` (`/16` beats `/8`) and `ISP`; notes `(src_ip, src_port)` translation.',
      },
      {
        idSuffix: 'implement',
        kind: 'implement',
        title: 'Dissect URL and inspect live DNS records safely',
        durationMinutes: 20,
        required: true,
        instructions: 'Complete the original exercise breakdown and run one safe read-only `nslookup` or `dig` command to capture actual TTL and IP record output.',
        observableCriteria: 'Recorded record types, IP address, and remaining TTL.',
      },
      {
        idSuffix: 'practice',
        kind: 'practice',
        title: 'Diagnose 3 synthetic DNS/routing failures',
        durationMinutes: 15,
        required: true,
        instructions: 'Write the first failing layer for: (a) `NXDOMAIN` error, (b) IP reachable via curl yet hostname fails, and (c) DNS resolves to stale IP right after deploy.',
        observableCriteria: 'Each case maps to exact DNS record, resolver cache, or routing cause.',
      },
      {
        idSuffix: 'recall',
        kind: 'recall',
        title: 'Closed-book URL fragment & DNS TTL check',
        durationMinutes: 10,
        required: true,
        instructions: 'Answer both recall prompts without notes.',
        observableCriteria: 'Explains client-only `#fragment` and propagation delay accurately.',
      },
      {
        idSuffix: 'revise',
        kind: 'revise',
        title: 'Add layer-by-layer debugging order to notes',
        durationMinutes: 10,
        required: true,
        instructions: 'Record `DNS -> IP/Route -> TCP port -> TLS cert -> HTTP status` diagnostic checklist for backend API debugging.',
        observableCriteria: 'Checklist saved alongside curl commands.',
      },
    ],
  }),

  buildGuidedLesson({
    id: 'les.cs.tcp-udp-tls-https',
    moduleId: 'mod.cs.os-core',
    title: 'TCP Handshake, Flow/Congestion Control, UDP Trade-offs & TLS/HTTPS',
    objective:
      'Compare reliable ordered TCP streams against low-overhead UDP datagrams, trace the 3-way handshake, `TIME_WAIT`, and TLS handshake (asymmetric key exchange -> symmetric encryption), and isolate transport vs TLS errors.',
    objectiveIds: ['obj.cs.networking-http'],
    resourceAssignments: [
      ref('res-am-sd-tcp-udp', 'AlgoMaster System Design — TCP vs UDP', 'Reliability, ordering, framing, and use-case trade-offs.'),
      ref('res-mdn-tls', 'MDN — Transport Layer Security (TLS)', 'Free HTTP-200 primary reference for certificates, authentication, integrity, and encryption.'),
      ref('res-cf-tls', 'Cloudflare Learning — What is TLS?', 'Optional secondary reference (bot-gated; use MDN TLS fallback).'),
      ref('res-beej-net-prog', 'Beej’s Guide to Network Programming', 'Stream sockets vs datagram sockets mental model (message boundaries!).'),
      ref('res-stanford-cs144', 'Stanford CS144 (optional reference)', 'Optional deeper packet-switching/transport course link.'),
    ],
    originalExercise: {
      prompt:
        'Diagram a full HTTPS connection setup from scratch on one page: (1) TCP 3-way handshake (`SYN`, `SYN-ACK`, `ACK`) noting sequence numbers, (2) TLS 1.3 handshake (`ClientHello`, `ServerHello` + cert + key share, certificate chain verification, shared symmetric session key), and (3) graceful teardown (`FIN`/`ACK`, `TIME_WAIT`). Run `curl -vI https://example.com` to inspect the negotiated TLS version, ALPN protocol (`h2` vs `http/1.1`), and certificate dates.',
      checks:
        'Explains that TCP is a *byte stream* (two `send()` calls can coalesce into one `recv()`!) whereas UDP preserves datagram boundaries. TLS uses asymmetric crypto strictly for identity & key agreement, then fast symmetric encryption (e.g., AES-GCM / ChaCha20) for payload data.',
      hint: 'Distinguish **flow control** (receiver advertises receive window so sender doesn’t overflow receiver buffer) from **congestion control** (sender probes network bottleneck to avoid dropping packets in routers).',
    },
    recallPrompts: [
      {
        prompt: 'Why does TCP enter `TIME_WAIT` (2 * MSL) after active close instead of reusing the port immediately?',
        answer: 'To ensure delayed duplicate packets from the old connection cannot corrupt a brand-new connection on the same 4-tuple, and to allow retransmission of the final `ACK` if it was lost.',
      },
      {
        prompt: 'Why doesn’t TLS encrypt the entire HTTP payload with RSA directly?',
        answer: 'Asymmetric cryptography is orders of magnitude slower and size-limited; TLS uses asymmetric signatures/key exchange only during the handshake to authenticate the server and agree on a fast symmetric session key for bulk data.',
      },
    ],
    evidenceCriteria: [
      'Narrates DNS -> TCP -> TLS -> HTTP end-to-end and identifies which layer throws timeout vs connection refused vs cert expired.',
      'Explains flow control vs congestion control and TCP head-of-line blocking vs HTTP/3 QUIC (over UDP) intuition.',
    ],
    tasks: [
      {
        idSuffix: 'learn',
        kind: 'learn',
        title: 'Study TCP vs UDP & MDN TLS overview',
        durationMinutes: 25,
        required: true,
        resourceRefs: [
          ref('res-am-sd-tcp-udp', 'TCP vs UDP', 'Handshake, ordering, reliability, framing.'),
          ref('res-mdn-tls', 'MDN TLS', 'Certificates, confidentiality, integrity, and forward secrecy.'),
        ],
        instructions: 'Note 3 examples fitting TCP (HTTP/1.1-2, Postgres wire, SSH) and 3 fitting UDP (DNS, live video/voice, QUIC/HTTP/3).',
        observableCriteria: 'Includes byte-stream vs datagram-boundary distinction.',
      },
      {
        idSuffix: 'understand',
        kind: 'understand',
        title: 'Contrast flow control vs congestion control and HTTP/2 vs HTTP/3',
        durationMinutes: 15,
        required: true,
        resourceRefs: [ref('res-beej-net-prog', 'Beej’s Guide — Stream vs Datagram', 'Socket framing reality.')],
        instructions: 'Explain what happens when one lost TCP packet stalls 10 multiplexed HTTP/2 streams (head-of-line blocking) and how QUIC over UDP isolates stream loss.',
        observableCriteria: 'Accurate distinction of receiver window vs congestion window.',
      },
      {
        idSuffix: 'implement',
        kind: 'implement',
        title: 'Diagram TLS+TCP handshake and inspect live `curl -vI` trace',
        durationMinutes: 20,
        required: true,
        instructions: 'Complete the original diagram and run one read-only `curl -vI` command against a public HTTPS site, recording TLS version, cipher/ALPN, and cert expiry.',
        observableCriteria: 'Annotated output identifies exact TCP connect, TLS verify, and HTTP headers lines.',
      },
      {
        idSuffix: 'practice',
        kind: 'practice',
        title: 'Classify 4 real-world backend connection failures',
        durationMinutes: 15,
        required: true,
        instructions: 'Identify the failing layer (DNS / TCP / TLS / HTTP) and first diagnostic check for: `ECONNREFUSED`, connect timeout, expired certificate / SAN mismatch, and `502 Bad Gateway`.',
        observableCriteria: 'All four mapped accurately without conflating transport failures and 4xx/5xx.',
      },
      {
        idSuffix: 'recall',
        kind: 'recall',
        title: 'Closed-book `TIME_WAIT` & hybrid TLS crypto check',
        durationMinutes: 10,
        required: true,
        instructions: 'Answer both recall prompts aloud.',
        observableCriteria: 'Clear, technically accurate explanations.',
      },
      {
        idSuffix: 'revise',
        kind: 'revise',
        title: 'Link handshake RTT cost to connection pooling',
        durationMinutes: 10,
        required: true,
        instructions: 'Note why HTTP keep-alive and DB connection pooling save DNS + TCP + TLS setup latency per request.',
        observableCriteria: 'Added to system-design/backend notes.',
      },
    ],
  }),

  buildGuidedLesson({
    id: 'les.cs.http-idempotency-resilience',
    moduleId: 'mod.cs.os-core',
    title: 'HTTP Methods, Status Codes, Cookies/CORS, Idempotency, Retries & Caching',
    objective:
      'Apply HTTP method safety/idempotency and accurate 2xx/3xx/4xx/5xx codes, explain Same-Origin/CORS and cookie flags, and design safe client retries with timeouts, backoff, and HTTP caching.',
    objectiveIds: ['obj.cs.networking-http'],
    resourceAssignments: [
      ref('res-mdn-http-overview', 'MDN — An Overview of HTTP', 'Request/response messages, headers, statelessness, and proxies.'),
      ref('res-mdn-http-methods', 'MDN — HTTP Request Methods', 'Safe vs idempotent semantics (GET, HEAD, PUT, DELETE, POST, PATCH).'),
      ref('res-mdn-http-status', 'MDN — HTTP Response Status Codes', '200/201/204, 304, 400/401/403/404/409/422/429, 500/502/503/504.'),
      ref('res-mdn-cors', 'MDN — CORS', 'Browser same-origin policy and preflight OPTIONS checks.'),
      ref('res-mdn-cookies', 'MDN — Using HTTP Cookies', '`HttpOnly`, `Secure`, `SameSite` flags.'),
      ref('res-am-sd-http', 'AlgoMaster — HTTP/HTTPS', 'Compact visual HTTP summary.'),
      ref('res-am-sd-idempotency', 'AlgoMaster — Idempotency', 'Idempotency keys and duplicate-charge prevention on retries.'),
      ref('res-am-sd-caching', 'AlgoMaster — What is Caching?', 'Cache hits/misses, TTL, `ETag`/`Cache-Control` intuition.'),
    ],
    originalExercise: {
      prompt:
        'Design the HTTP contract for a `POST /orders` payment endpoint and a `GET /tasks/{id}` endpoint: (1) assign status codes for success, invalid payload, unauthenticated, wrong owner, missing ID, conflict, and rate limit; (2) describe how an `Idempotency-Key` header prevents double charges when a client times out *after* the server committed; (3) specify explicit connect/read timeout, bounded exponential backoff with jitter, and which status codes (`400` vs `429`/`503`) are safe to retry.',
      checks:
        'Correctly distinguishes `401` (unauthenticated) vs `403` (authenticated, forbidden), `POST` (not idempotent without key) vs `PUT`/`DELETE` (idempotent), `Cache-Control` + `ETag`/`304 Not Modified`, and explains why CORS stops *browsers* from reading responses, NOT `curl`/attackers (so servers still enforce auth!).',
      hint: 'Never retry a blind `POST` payment without an idempotency key — a network timeout only tells you the client didn’t receive the reply, NOT whether the server aborted!',
    },
    recallPrompts: [
      {
        prompt: 'Why is retrying a timed-out `POST` without an `Idempotency-Key` dangerous, and why do retries need exponential backoff plus jitter?',
        answer: 'The server may have already executed the `POST` before the response packet dropped, creating duplicate side effects. Backoff plus jitter spreads retry bursts over time so recovering services aren’t hammered by synchronized retry storms.',
      },
      {
        prompt: 'What is the difference between `401 Unauthorized` and `403 Forbidden`, and does CORS replace server-side authorization?',
        answer: '`401` means missing/invalid identity (authentication); `403` means valid identity lacks permission (authorization). CORS is enforced purely by browsers and never protects APIs from non-browser clients.',
      },
    ],
    evidenceCriteria: [
      'Maps methods, status codes, cookies (`HttpOnly`, `Secure`, `SameSite`), and CORS accurately.',
      'Designs safe retry/timeout/idempotency/cache rules before starting backend CRUD APIs.',
    ],
    tasks: [
      {
        idSuffix: 'learn',
        kind: 'learn',
        title: 'Read MDN HTTP Methods, Status Codes, Cookies & CORS',
        durationMinutes: 25,
        required: true,
        resourceRefs: [
          ref('res-mdn-http-overview', 'Overview of HTTP', 'Stateless request/response model.'),
          ref('res-mdn-http-methods', 'HTTP Methods', 'Safe vs idempotent table.'),
          ref('res-mdn-http-status', 'Status Codes', 'Key 2xx/3xx/4xx/5xx meanings.'),
          ref('res-mdn-cookies', 'Cookies', 'Session cookie security attributes.'),
          ref('res-mdn-cors', 'CORS', 'Preflight OPTIONS & Access-Control headers.'),
        ],
        instructions: 'Write a compact table listing method, safe?, idempotent?, and typical success status (`200`/`201`/`204`).',
        observableCriteria: 'Accurately notes GET is safe+idempotent, PUT/DELETE idempotent (not safe), POST neither by default.',
      },
      {
        idSuffix: 'understand',
        kind: 'understand',
        title: 'Study idempotency keys, retries with jitter & HTTP caching',
        durationMinutes: 20,
        required: true,
        resourceRefs: [
          ref('res-am-sd-http', 'HTTP/HTTPS', 'Quick recap.'),
          ref('res-am-sd-idempotency', 'Idempotency', 'Key storage & replay.'),
          ref('res-am-sd-caching', 'Caching', 'Cache-Control, ETag, and invalidation.'),
        ],
        instructions: 'Walk through the "commit succeeded, TCP response dropped" scenario and trace how `Idempotency-Key` returns the cached original response instead of charging twice.',
        observableCriteria: 'Explains why missing timeouts exhaust server thread/connection pools.',
      },
      {
        idSuffix: 'implement',
        kind: 'implement',
        title: 'Draft `POST /orders` & `GET /tasks/{id}` HTTP contract sheet',
        durationMinutes: 25,
        required: true,
        instructions: 'Complete the original exercise contract sheet including `ETag`/`If-None-Match` (`304`), `Cache-Control: max-age=...` (vs `private`/`no-store` for sensitive data!), cookie flags, and retry table.',
        observableCriteria: 'Contract marks sensitive user responses `private`/`no-store` so shared CDNs never leak them.',
      },
      {
        idSuffix: 'practice',
        kind: 'practice',
        title: 'Inspect HTTP headers with DevTools or `curl -i` (read-only)',
        durationMinutes: 15,
        required: true,
        instructions: 'Send one safe read-only `GET` via `curl -i` to a public doc endpoint (e.g. MDN or example.com) and identify `Content-Type`, `Cache-Control`, `ETag`, and `Date`.',
        observableCriteria: 'Every header explained accurately without logging personal cookies or tokens.',
      },
      {
        idSuffix: 'recall',
        kind: 'recall',
        title: 'Closed-book idempotency, 401/403 & CORS check',
        durationMinutes: 10,
        required: true,
        instructions: 'Answer both recall prompts aloud without notes.',
        observableCriteria: 'Correctly distinguishes authn/authz, retry jitter, and browser-only CORS.',
      },
      {
        idSuffix: 'revise',
        kind: 'revise',
        title: 'Lock HTTP checklist for FastAPI / Spring Boot backend module',
        durationMinutes: 10,
        required: true,
        instructions: 'Save a 10-line API checklist covering timeouts, idempotency, `401`/`403`/`404`/`422`, cookie security flags, and cache safety.',
        observableCriteria: 'Checklist ready for `mod.be.crud-auth`.',
      },
    ],
  }),

  // ----------------------------------------------------------------------------
  // mod.cs.concurrency (4 lessons)
  // ----------------------------------------------------------------------------
  buildGuidedLesson({
    id: 'les.cs.threads-data-races',
    moduleId: 'mod.cs.concurrency',
    title: 'Threads vs Processes, Shared Memory & Lost-Update Data Races',
    objective:
      'Separate per-thread state (registers, PC, stack) from shared process resources (heap, code, fds) and trace why unsynchronized read-modify-write increments lose updates.',
    objectiveIds: ['obj.cs.os-concurrency'],
    resourceAssignments: [
      ref('res-ostep-threads-intro', 'OSTEP Ch. 26 — Concurrency: An Introduction', 'Why threads share address spaces, race conditions, critical sections, and atomicity.'),
      ref('res-ostep-index', 'OSTEP Index — Concurrency chapters overview', 'Roadmap linking threads -> locks -> condition vars -> semaphores -> deadlock bugs.'),
    ],
    originalExercise: {
      prompt:
        'Write a two-thread counter in C++ (`std::atomic<int>` + `std::thread`) or Java (`AtomicInteger` + `Thread`/`CyclicBarrier`). First force BOTH threads to `.load()`/`get()` `10` via a barrier *before* either calls `.store()`/`set(val + 1)` — observing a deterministic lost update (`11`, NOT `12`!). Then replace with atomic `fetch_add(1)` / `incrementAndGet()` across 1,000,000 increments per thread and verify exact `2,000,000`.',
      checks:
        'Forced load-then-store round ends at `11` (atomic individual loads/stores still allow non-atomic read-modify-write!). Atomic `fetch_add` / `incrementAndGet` finishes strictly at `2,000,000`. Explain why plain unsynchronized `count++` is a data race (UB in C++, visibility/lost-update bug in Java).',
      hint: 'In both C++ and Java, joining threads only orders the final read *after* both workers finish — it does NOT synchronize concurrent writes while they run.',
    },
    recallPrompts: [
      {
        prompt: 'Why does each thread need its own stack even though all threads in a process share the same address space and heap?',
        answer: 'Each thread can execute at a different function call depth with distinct return addresses, saved registers, and local variables; separate stacks stop concurrent calls from overwriting each other’s frames.',
      },
      {
        prompt: 'If a single load and single store are atomic, why can two concurrent `x = x + 1` statements still lose an update?',
        answer: 'Because the read-modify-write spans three separate steps (`load -> add -> store`), so both threads can read the stale value before either writes back. The entire operation must be atomic (`fetch_add` or guarded by a mutex).',
      },
    ],
    evidenceCriteria: [
      'Draws shared vs private thread state table accurately.',
      'Demonstrates a reproducible lost-update interleaving and its atomic fix.',
    ],
    tasks: [
      {
        idSuffix: 'learn',
        kind: 'learn',
        title: 'Read OSTEP Ch. 26 — Concurrency: An Introduction',
        durationMinutes: 25,
        required: true,
        resourceRefs: [ref('res-ostep-threads-intro', 'OSTEP Ch. 26 PDF', 'Thread state, critical sections, and atomicity.')],
        instructions: 'Create a 2-column table separating **shared across threads** (code, heap, static data, open fds) vs **private per thread** (registers, PC, stack pointer, call stack).',
        observableCriteria: 'Table clearly separates all items without putting fds in private.',
      },
      {
        idSuffix: 'understand',
        kind: 'understand',
        title: 'Trace exact lost-update assembly interleaving',
        durationMinutes: 15,
        required: true,
        resourceRefs: [ref('res-ostep-index', 'OSTEP Concurrency index', 'Context within lock primitives.')],
        instructions: 'Write a 6-step schedule showing Thread A and Thread B both loading `10`, incrementing to `11`, and storing `11`. Explain why single-core preemption still causes races!',
        observableCriteria: 'Explicitly notes races happen on single-core CPUs via timer preemption, not only multi-core.',
      },
      {
        idSuffix: 'implement',
        kind: 'implement',
        title: 'Run forced lost-update vs atomic increment experiment',
        durationMinutes: 25,
        required: true,
        instructions: 'Implement the original exercise in C++ (`-pthread`) or Java and verify `11` vs `2,000,000`. (C++ learners may optionally test a plain `int` under `-fsanitize=thread` to see the TSan race report.)',
        observableCriteria: 'Reproduces both deterministic lost update and exact `2,000,000` fix.',
      },
      {
        idSuffix: 'practice',
        kind: 'practice',
        title: 'Audit a shared-map helper for hidden races',
        durationMinutes: 15,
        required: true,
        instructions: 'Explain why `if (!map.containsKey(k)) map.put(k, v)` fails even when `map` itself uses thread-safe individual methods (check-then-act race!). Specify how `computeIfAbsent` or an external lock fixes it.',
        observableCriteria: 'Names check-then-act compound invariant clearly.',
      },
      {
        idSuffix: 'recall',
        kind: 'recall',
        title: 'Closed-book stack & compound-atomicity check',
        durationMinutes: 10,
        required: true,
        instructions: 'Answer both recall prompts without notes.',
        observableCriteria: 'Accurately explains why `join()` doesn’t fix mid-run races.',
      },
      {
        idSuffix: 'revise',
        kind: 'revise',
        title: 'Add data-race vs race-condition distinction to notes',
        durationMinutes: 10,
        required: true,
        instructions: 'Note the distinction: a *data race* is unsynchronized conflicting memory access (at least one write); a higher-level *race condition* (timing bug) can still happen even with locks if the compound check isn’t atomic!',
        observableCriteria: 'Both definitions cleanly documented.',
      },
    ],
  }),

  buildGuidedLesson({
    id: 'les.cs.mutexes-spinlocks',
    moduleId: 'mod.cs.concurrency',
    title: 'Mutual Exclusion, Mutexes vs Spinlocks & Critical Section Granularity',
    objective:
      'Protect shared invariants with scoped mutex locks (RAII / `try-finally`), compare busy-wait spinlocks against sleeping mutexes, and balance coarse vs fine locking.',
    objectiveIds: ['obj.cs.os-concurrency'],
    resourceAssignments: [
      ref('res-ostep-threads-locks', 'OSTEP Ch. 28 — Locks', 'Evaluating locks (correctness, fairness, performance), spinlocks, CAS, and parking.'),
      ref('res-ostep-threads-intro', 'OSTEP Ch. 26 — Critical sections refresher', 'Identifying exact shared invariants needing protection.'),
    ],
    originalExercise: {
      prompt:
        'Implement a thread-safe `BankAccount` (`deposit`, `withdraw`, `balance`) in C++ (`std::mutex` + `std::lock_guard`) or Java (`ReentrantLock` with `try { ... } finally { lock.unlock(); }` or `synchronized`). Make sure `withdraw` checks `balance >= amount` *inside* the same lock acquisition, and test with 8 threads running random deposits/withdrawals preserving non-negative balance and exact total sum.',
      checks:
        'Zero negative balances ever observed; final balance matches `initial + sum(deposits) - sum(acceptedWithdrawals)`. Early returns or thrown exceptions still release the lock (no permanently locked mutex!).',
      hint: 'Wrap locks inside scoped guards (`std::lock_guard` / `try-finally`) so exceptions never strand a locked mutex; hold the lock strictly around reading/mutating the shared invariant — never while doing logging or network I/O.',
    },
    recallPrompts: [
      {
        prompt: 'When does a sleeping mutex outperform a busy-wait spinlock?',
        answer: 'Whenever waits can be longer than a context switch, on single-core CPUs (where spinning starves the lock holder!), or whenever the lock holder might be preempted or block on I/O.',
      },
      {
        prompt: 'Why is checking `balance >= amount` outside the lock and then acquiring the lock to subtract broken?',
        answer: 'Another thread can withdraw between the check and the lock acquisition, turning a valid balance check stale and allowing an overdraft (time-of-check to time-of-use race).',
      },
    ],
    evidenceCriteria: [
      'Uses scoped lock release (`lock_guard` / `try-finally`) preventing leaked locks on exceptions.',
      'Explains lock granularity trade-off (contention vs complexity/deadlock risk) and hardware CAS intuition.',
    ],
    tasks: [
      {
        idSuffix: 'learn',
        kind: 'learn',
        title: 'Read OSTEP Ch. 28 — Locks',
        durationMinutes: 25,
        required: true,
        resourceRefs: [ref('res-ostep-threads-locks', 'OSTEP Ch. 28 PDF', 'Spinlocks, CAS, ticket locks, and futex/sleeping queues.')],
        instructions: 'Note the three evaluation criteria for any lock: mutual exclusion, fairness (no starvation), and performance (low overhead).',
        observableCriteria: 'Explains why naive `flag = 1` software check fails without atomic hardware test-and-set/CAS.',
      },
      {
        idSuffix: 'understand',
        kind: 'understand',
        title: 'Compare coarse-grained vs fine-grained locks & I/O outside locks',
        durationMinutes: 15,
        required: true,
        resourceRefs: [ref('res-ostep-threads-intro', 'OSTEP Ch. 26 PDF', 'Critical section scope.')],
        instructions: 'Sketch a single global lock vs per-bucket locks on a concurrent hash map; list one scalability gain and one complexity risk (e.g., resizing!).',
        observableCriteria: 'Identifies exact trade-off accurately.',
      },
      {
        idSuffix: 'implement',
        kind: 'implement',
        title: 'Build scoped-lock BankAccount stress test (8 threads)',
        durationMinutes: 25,
        required: true,
        instructions: 'Implement the original exercise in C++ or Java and assert exact accounting conservation invariant across 100k+ operations.',
        observableCriteria: 'Passes conservation check with zero negative balance violations.',
      },
      {
        idSuffix: 'practice',
        kind: 'practice',
        title: 'Refactor a bloated critical section',
        durationMinutes: 15,
        required: true,
        instructions: 'Given pseudocode that holds a mutex during `parseJSON() -> lock updateMap() -> writeDiskLog()`, rewrite it so only the shared map mutation runs under the lock while parsing and disk I/O run outside.',
        observableCriteria: 'Zero unnecessary work left inside lock scope.',
      },
      {
        idSuffix: 'recall',
        kind: 'recall',
        title: 'Closed-book spinlock vs mutex & TOCTOU check',
        durationMinutes: 10,
        required: true,
        instructions: 'Answer both recall prompts without notes.',
        observableCriteria: 'Mentions single-CPU spinlock hazard and TOCTOU race.',
      },
      {
        idSuffix: 'revise',
        kind: 'revise',
        title: 'Add RAII / `try-finally` checklist note',
        durationMinutes: 10,
        required: true,
        instructions: 'Log that `volatile` in C++ does NOT provide thread safety (and Java `volatile` gives visibility/ordering, NOT compound atomicity like `count++`).',
        observableCriteria: 'Prevents the #1 C++/Java interview misconception.',
      },
    ],
  }),

  buildGuidedLesson({
    id: 'les.cs.cvs-semaphores',
    moduleId: 'mod.cs.concurrency',
    title: 'Condition Variables, Spurious Wakeups, Bounded Queues & Semaphores',
    objective:
      'Coordinate sleeping producers and consumers cleanly using mutex + condition variable `while` loops (handling spurious wakeups and missed signals), and compare semaphores against CVs.',
    objectiveIds: ['obj.cs.os-concurrency'],
    resourceAssignments: [
      ref('res-ostep-threads-cv', 'OSTEP Ch. 30 — Condition Variables', 'Why waiting requires a lock + `while` loop, producer/consumer bounded buffer, and separate `empty`/`fill` CVs.'),
      ref('res-ostep-threads-sema', 'OSTEP Ch. 31 — Semaphores', 'Counting permits, binary semaphore as lock, and ordering lock vs `sem_wait`!'),
    ],
    originalExercise: {
      prompt:
        'Implement a thread-safe `BoundedQueue<T>(capacity)` in C++ (`std::mutex`, `std::unique_lock`, two `std::condition_variable`s `notFull`/`notEmpty`) or Java (`ReentrantLock` + two `Condition` objects). Both `push` and `pop` must wait in a `while` loop (or predicate overload), release the lock while sleeping, and support clean shutdown signaling so waiting workers exit instead of hanging forever.',
      checks:
        'Test capacity `1` with 2 producers and 2 consumers processing 10,000 sequential items: exact sum produced equals exact sum consumed, queue size stays inside `[0, 1]`, and zero lost/duplicated items or hangs occur.',
      hint: 'Always use **two** separate condition variables (`notFull` and `notEmpty`) — using one shared CV with `notify_one()` can wake another producer instead of a consumer and stall forever (Mesa semantics)!',
    },
    recallPrompts: [
      {
        prompt: 'Why must a condition variable wait sit inside a `while (!condition)` loop instead of `if (!condition)`?',
        answer: 'Two reasons under Mesa semantics: (1) another thread may steal the condition between notification and lock reacquisition, and (2) operating systems permit spurious wakeups where a wait returns without any signal.',
      },
      {
        prompt: 'In a semaphore-based bounded buffer, what catastrophic bug occurs if a producer acquires the mutex BEFORE calling `sem_wait(empty)`?',
        answer: 'When the buffer is full, the producer sleeps holding the mutex; consumers then block trying to acquire the mutex to drain an item, causing an immediate deadlock.',
      },
    ],
    evidenceCriteria: [
      'Uses `while` loop / predicate wait + separate `notFull`/`notEmpty` condition signals.',
      'Explains exact semaphore ordering (`wait(empty)` -> `lock` -> mutate -> `unlock` -> `post(full)`).',
    ],
    tasks: [
      {
        idSuffix: 'learn',
        kind: 'learn',
        title: 'Read OSTEP Ch. 30 (CVs) & Ch. 31 (Semaphores)',
        durationMinutes: 30,
        required: true,
        resourceRefs: [
          ref('res-ostep-threads-cv', 'OSTEP Ch. 30 PDF', 'Wait/signal discipline & producer/consumer.'),
          ref('res-ostep-threads-sema', 'OSTEP Ch. 31 PDF', 'Permits, reader-writer locks, and wait order.'),
        ],
        instructions: 'Note why updating shared state *without* holding the mutex before `signal()` can cause a lost wake-up (sleeping forever).',
        observableCriteria: 'Records exact lock-acquire/release rule around condition predicates.',
      },
      {
        idSuffix: 'understand',
        kind: 'understand',
        title: 'Trace single-CV `notify_one` stall & semaphore deadlock',
        durationMinutes: 15,
        required: true,
        resourceRefs: [ref('res-ostep-threads-cv', 'OSTEP Ch. 30 — Broken single CV', 'Mesa semantics stall trace.')],
        instructions: 'Trace 1 consumer + 2 producers on capacity 1 sharing a single CV with `signal()` to show producer A waking producer B while consumer sleeps.',
        observableCriteria: 'Shows both why two CVs solve it and why `sem_wait` goes outside the mutex.',
      },
      {
        idSuffix: 'implement',
        kind: 'implement',
        title: 'Build capacity-1 `BoundedQueue` with 2 producers & 2 consumers',
        durationMinutes: 30,
        required: true,
        instructions: 'Code the original exercise in C++ (`unique_lock`) or Java (`ReentrantLock` + `Condition`) and run the 10,000-item conservation test.',
        observableCriteria: 'Exact sum match, `[0, capacity]` invariant respected, clean exit without hang.',
      },
      {
        idSuffix: 'practice',
        kind: 'practice',
        title: 'Compare mutex+CV vs semaphore for rate/slot limiting',
        durationMinutes: 15,
        required: true,
        instructions: 'Choose between mutex+CV and counting semaphore for: (a) max 5 concurrent DB connections, (b) bounded task queue with shutdown flag, and (c) barrier rendezvous. Justify each in 2 lines.',
        observableCriteria: 'Correctly notes semaphores lack ownership/state predicates compared to mutex+CV.',
      },
      {
        idSuffix: 'recall',
        kind: 'recall',
        title: 'Closed-book spurious wakeup & semaphore lock order',
        durationMinutes: 10,
        required: true,
        instructions: 'Answer both recall prompts aloud without notes.',
        observableCriteria: 'Mentions Mesa semantics, spurious wakeups, and semaphore-outside-mutex rule.',
      },
      {
        idSuffix: 'revise',
        kind: 'revise',
        title: 'Check shutdown wake-up path (`notify_all`)',
        durationMinutes: 10,
        required: true,
        instructions: 'Verify your queue shutdown sets `closed = true` under the mutex and calls `notify_all()` / `signalAll()` on BOTH CVs so no worker stays parked.',
        observableCriteria: 'Clean shutdown invariant documented.',
      },
    ],
  }),

  buildGuidedLesson({
    id: 'les.cs.deadlocks-lock-ordering',
    moduleId: 'mod.cs.concurrency',
    title: 'Deadlocks, Coffman Conditions, Wait-For Cycles & Prevention',
    objective:
      'Diagnose wait-for cycles, state all four Coffman necessary conditions for deadlock, and eliminate circular waits reliably using total lock ordering or simultaneous multi-lock helpers.',
    objectiveIds: ['obj.cs.os-concurrency'],
    resourceAssignments: [
      ref('res-ostep-threads-bugs', 'OSTEP Ch. 32 — Common Concurrency Problems & Deadlocks', 'Non-deadlock bugs (atomicity/order violations), 4 Coffman conditions, and deadlock prevention/avoidance.'),
      ref('res-ostep-threads-locks', 'OSTEP Ch. 28 — Locks refresher', 'Lock-address / ID ordering foundations.'),
      ref('res-ostep-threads-cv', 'OSTEP Ch. 30 — Wait/signal refresher', 'Liveness contrast: deadlock vs livelock vs starvation.'),
    ],
    originalExercise: {
      prompt:
        'Write a `transfer(from, to, amount)` function between two `Account` objects in C++ or Java. (1) Guard self-transfer (`from.id == to.id`) so a non-recursive mutex cannot self-deadlock! (2) Prevent AB/BA deadlock by always locking the smaller `account.id` first (or `std::scoped_lock(from.mtx, to.mtx)` in C++). (3) Stress-test with two threads calling `transfer(A, B, 1)` and `transfer(B, A, 1)` 100,000 times concurrently.',
      checks:
        'Total balance `A.balance + B.balance` remains conserved exactly after 200,000 transfers; zero hangs occur; self-transfer `transfer(A, A, 5)` succeeds safely without hanging or doubling money.',
      hint: 'In Java or C++ without `std::scoped_lock`, locking by unique stable `id` ascending creates a strict DAG over lock acquisitions, making circular wait mathematically impossible.',
    },
    recallPrompts: [
      {
        prompt: 'List the 4 Coffman conditions required for deadlock, and identify which one total lock ordering breaks.',
        answer: 'Mutual exclusion, hold-and-wait, no preemption, and circular wait. Total lock ordering (always locking lower ID first) breaks **circular wait**.',
      },
      {
        prompt: 'How do deadlock, livelock, and starvation differ?',
        answer: 'In deadlock, threads are permanently blocked waiting for each other with zero progress. In livelock, threads actively retry/yield (burning CPU!) while still making zero progress. In starvation, other threads proceed while one unlucky thread is repeatedly bypassed.',
      },
    ],
    evidenceCriteria: [
      'Draws a wait-for cycle for AB/BA or Dining Philosophers and removes it cleanly.',
      'Tests self-transfer and high-contention bidirectional transfers with conservation assertion.',
    ],
    tasks: [
      {
        idSuffix: 'learn',
        kind: 'learn',
        title: 'Read OSTEP Ch. 32 — Common Concurrency Bugs & Deadlocks',
        durationMinutes: 25,
        required: true,
        resourceRefs: [ref('res-ostep-threads-bugs', 'OSTEP Ch. 32 PDF', 'Atomicity violations, order violations, Coffman conditions, and prevention.')],
        instructions: 'For each of the 4 Coffman conditions, write one concrete engineering technique that breaks it (e.g., lock-free atomics, try-lock backoff, total lock ordering).',
        observableCriteria: 'Complete 4-row prevention matrix.',
      },
      {
        idSuffix: 'understand',
        kind: 'understand',
        title: 'Draw Dining Philosophers wait-for cycle & lock-order fix',
        durationMinutes: 15,
        required: true,
        resourceRefs: [ref('res-ostep-threads-locks', 'OSTEP Ch. 28 PDF', 'Ordering rationale.')],
        instructions: 'Draw 5 philosophers holding their left fork waiting for their right fork (5-node cycle). Show how forcing even ONE philosopher to pick up the lower-numbered fork first turns the wait-for graph acyclic.',
        observableCriteria: 'Clearly proves no cycle can form when every edge points `low_id -> high_id`.',
      },
      {
        idSuffix: 'implement',
        kind: 'implement',
        title: 'Implement deadlock-free `transfer(from, to, amount)` stress test',
        durationMinutes: 25,
        required: true,
        instructions: 'Implement the original exercise in C++ (`std::scoped_lock` or ID ordering) or Java (ID ordering + `try-finally`). Test `transfer(A, A, 5)` AND 200k opposing transfers.',
        observableCriteria: 'Conservation holds exactly with zero hangs or self-deadlock.',
      },
      {
        idSuffix: 'practice',
        kind: 'practice',
        title: 'Spot concurrency bugs in 3 short backend scenarios',
        durationMinutes: 15,
        required: true,
        instructions: 'Classify each scenario as deadlock, livelock, starvation, or atomicity violation: (a) two DB tx updating row 1&2 in opposite order, (b) retry loop with zero jitter always colliding, (c) reader-preferred lock blocking writers indefinitely.',
        observableCriteria: 'All three classified with exact remediation.',
      },
      {
        idSuffix: 'recall',
        kind: 'recall',
        title: 'Closed-book Coffman conditions & liveness triad',
        durationMinutes: 10,
        required: true,
        instructions: 'Answer both recall prompts without notes.',
        observableCriteria: 'States all 4 conditions and distinguishes deadlock/livelock/starvation.',
      },
      {
        idSuffix: 'revise',
        kind: 'revise',
        title: 'Consolidate OS & Networking interview sheet',
        durationMinutes: 15,
        required: true,
        instructions: 'Cross-link OS threads/locks/deadlocks with SQL MVCC row-lock ordering (`40P01`) and HTTP timeout/retry safety into one cohesive 1-page systems review card.',
        observableCriteria: 'Complete CS systems capstone note ready for mock interviews.',
      },
    ],
  }),
];

// ==============================================================================
// AGGREGATED EXPORTS & MODULE INDEX
// ==============================================================================

export const DSA_EXPANSION_LESSONS: readonly CurriculumLesson[] = Object.freeze(
  DSA_BUNDLES.map(b => b.lesson),
);
export const DSA_EXPANSION_TASKS: readonly CurriculumTask[] = Object.freeze(
  DSA_BUNDLES.flatMap(b => b.tasks),
);

export const SQL_DBMS_LESSONS: readonly CurriculumLesson[] = Object.freeze(
  SQL_DBMS_BUNDLES.map(b => b.lesson),
);
export const SQL_DBMS_TASKS: readonly CurriculumTask[] = Object.freeze(
  SQL_DBMS_BUNDLES.flatMap(b => b.tasks),
);

export const OS_NETWORKS_LESSONS: readonly CurriculumLesson[] = Object.freeze(
  OS_NETWORKS_BUNDLES.map(b => b.lesson),
);
export const OS_NETWORKS_TASKS: readonly CurriculumTask[] = Object.freeze(
  OS_NETWORKS_BUNDLES.flatMap(b => b.tasks),
);

const ALL_BUNDLES = [...DSA_BUNDLES, ...SQL_DBMS_BUNDLES, ...OS_NETWORKS_BUNDLES];

export const DSA_DB_CS_LESSONS: readonly CurriculumLesson[] = Object.freeze(
  ALL_BUNDLES.map(b => b.lesson),
);
export const DSA_DB_CS_TASKS: readonly CurriculumTask[] = Object.freeze(
  ALL_BUNDLES.flatMap(b => b.tasks),
);

export const DSA_DB_CS_BY_MODULE: Readonly<Record<string, readonly string[]>> = Object.freeze({
  'mod.dsa.trees-heaps': DSA_DB_CS_LESSONS.filter(l => l.moduleId === 'mod.dsa.trees-heaps').map(l => l.id),
  'mod.dsa.graphs-dp': DSA_DB_CS_LESSONS.filter(l => l.moduleId === 'mod.dsa.graphs-dp').map(l => l.id),
  'mod.dsa.advanced': DSA_DB_CS_LESSONS.filter(l => l.moduleId === 'mod.dsa.advanced').map(l => l.id),
  'mod.db.sql-core': DSA_DB_CS_LESSONS.filter(l => l.moduleId === 'mod.db.sql-core').map(l => l.id),
  'mod.db.transactions-indexes': DSA_DB_CS_LESSONS.filter(l => l.moduleId === 'mod.db.transactions-indexes').map(l => l.id),
  'mod.cs.os-core': DSA_DB_CS_LESSONS.filter(l => l.moduleId === 'mod.cs.os-core').map(l => l.id),
  'mod.cs.concurrency': DSA_DB_CS_LESSONS.filter(l => l.moduleId === 'mod.cs.concurrency').map(l => l.id),
});

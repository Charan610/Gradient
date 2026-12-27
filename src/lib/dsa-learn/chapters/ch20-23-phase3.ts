import { defineLesson, officialAlgoMasterUrl } from '../curriculum-helpers';
import type { DsaLearnLesson } from '../manifest-schema';

/**
 * Phase 3: Recursion, Trees & Tries (Chapters 20–23)
 * Covers Backtracking, Divide & Conquer, Binary Trees, BSTs, and Prefix Tries.
 */
export const CH20_23_LESSONS: readonly DsaLearnLesson[] = [
  // ===========================================================================
  // CHAPTER 20 — LESSON 1: BACKTRACKING
  // ===========================================================================
  defineLesson({
    id: 'dsa-ch20-backtracking',
    slug: 'backtracking',
    chapterNumber: 20,
    phaseId: '3',
    orderInChapter: 1,
    title: 'Backtracking & Decision Tree Search',
    subtitle:
      'Systematically explore exponential decision trees using choose-explore-unchoose, duplicate skipping, and constraint pruning.',
    type: 'pattern',
    priority: 'core',
    optional: false,
    officialRefUrl: officialAlgoMasterUrl('backtracking'),
    videoIds: [],
    diagramIds: ['diagram-ch20-backtracking-tree'],
    labId: 'backtracking',
    sections: [
      {
        id: 'bt-intuition',
        numberLabel: '20.1',
        heading: 'Core Idea: Depth-First Search over a Virtual State Tree',
        paragraphs: [
          'Backtracking is controlled brute force over a tree of partial decisions. Instead of enumerating all candidates blindly at the leaves, you build one partial candidate incrementally along a shared mutable path: choose a next step, recurse deeper to explore all completions, and undo ("unchoose") the step on return so sibling branches reuse the same state cleanly.',
          'Its real superpower is **pruning**: the moment a partial prefix violates a constraint (exceeding target sum, placing two queens on the same diagonal, or failing a dictionary prefix), you immediately abort that entire subtree instead of generating millions of dead leaves.',
        ],
        callouts: [
          {
            kind: 'intuition',
            title: 'Choose -> Explore -> Unchoose Template',
            body: 'Mutating a single `path` (or board) in-place and popping on return keeps memory at O(depth) instead of copying arrays at every node—just remember to clone `new ArrayList<>(path)` when recording a valid leaf.',
          },
        ],
        diagramId: 'diagram-ch20-backtracking-tree',
      },
      {
        id: 'bt-recognize',
        numberLabel: '20.2',
        heading: 'When to Recognize Subsets, Combinations, Permutations & Pruning',
        paragraphs: [
          'Small input bounds (`n <= 15..20` for subsets, `n <= 8..10` for permutations, `9x9` boards) combined with requests for "all valid combinations/arrangements/partitions" signal backtracking rather than DP.',
        ],
        bullets: [
          'Subsets (Order does not matter, each index used <= 1 time): pass `start` forward and recurse with `i + 1` (`2^n` leaves). Record `path` at EVERY node, not just leaves.',
          'Combination Sum (Reuse allowed vs single-use): pass `i` to allow unlimited reuse of `candidates[i]`, or `i + 1` for single use. Sort first and `break` early when `candidates[i] > remain`.',
          'Duplicate elements (Subsets II / Combination Sum II): sort the array, then skip same-level siblings via `if (i > start && nums[i] == nums[i - 1]) continue;`. Never skip across different recursion depths!',
          'Permutations (Order matters): loop `i` from `0` to `n - 1` guarded by a `boolean[] used` array. For Permutations II with duplicates, add `if (i > 0 && nums[i] == nums[i - 1] && !used[i - 1]) continue;`.',
          'Constraint boards (N-Queens, Sudoku, Word Search): track row/col/diagonal bitmasks or `HashSet`s (`r - c` and `r + c`) for O(1) conflict validation before recursing.',
        ],
        table: {
          headers: ['Variant', 'Loop Start', 'Next Call Index', 'Base / Record Point', 'Complexity'],
          rows: [
            ['Subsets', '`i = start`', '`i + 1`', 'Every recursive entry (copies `path`)', 'O(n * 2^n)'],
            ['Combinations (size k)', '`i = start`', '`i + 1`', 'When `path.size() == k` (prune if insufficient items left)', 'O(k * C(n, k))'],
            ['Combination Sum (reuse)', '`i = start`', '`i` (same index)', 'When `remain == 0` (break if `c[i] > remain`)', 'O(N^(T/M + 1))'],
            ['Permutations', '`i = 0` with `used[]`', 'Any `!used[i]`', 'When `path.size() == n`', 'O(n * n!)'],
            ['N-Queens', 'Iterate columns `c = 0..n-1` at row `r`', '`r + 1`', 'When `r == n`; validate `cols`, `r-c`, `r+c` in O(1)', 'O(n!) upper bound'],
          ],
        },
      },
      {
        id: 'bt-trace',
        numberLabel: '20.3',
        heading: 'Worked Trace & Interactive Lab: All Subsets of [1, 2, 3]',
        paragraphs: [
          'Trace how the `start`-index loop explores all 8 subsets of `[1, 2, 3]` depth-first in lexicographical tree order, pushing before recursing and popping immediately upon return. Open the interactive Backtracking Lab below to step through both Subsets and Permutations of `[1, 2, 3]`.',
        ],
        workedTrace: {
          title: 'Subsets Decision Tree on nums = [1, 2, 3]',
          input: 'nums = [1, 2, 3], start = 0, path = []',
          steps: [
            {
              step: 1,
              state: 'enter(start=0, path=[]): record []',
              note: 'Empty subset recorded at root; loop chooses i=0 (1).',
            },
            {
              step: 2,
              state: 'choose 1 -> enter(start=1, path=[1]): record [1]',
              note: 'Recurse with start=1; loop chooses i=1 (2).',
            },
            {
              step: 3,
              state: 'choose 2 -> enter(start=2, path=[1, 2]): record [1, 2]',
              note: 'Recurse with start=2; loop chooses i=2 (3).',
            },
            {
              step: 4,
              state: 'choose 3 -> enter(start=3, path=[1, 2, 3]): record [1, 2, 3] -> pop 3, pop 2',
              note: 'start=3 loop ends; unchoose 3, return, unchoose 2 back to [1].',
            },
            {
              step: 5,
              state: 'from [1], i=2 chooses 3 -> path=[1, 3]: record [1, 3] -> pop 3, pop 1',
              note: 'Explore remaining sibling [1, 3], then unchoose back to root [].',
            },
            {
              step: 6,
              state: 'root i=1 -> [2], [2, 3]; root i=2 -> [3]; total = 8 subsets',
              note: 'All 2^3 = 8 subsets emitted cleanly without duplicates.',
            },
          ],
        },
        labPresetId: 'subsets-123',
      },
      {
        id: 'bt-invariant',
        numberLabel: '20.4',
        heading: 'Why It Works (State Restoration & Duplicate-Skip Proof)',
        paragraphs: [
          'Why does `if (i > start && nums[i] == nums[i - 1]) continue;` eliminate duplicate subsets on sorted input while preserving `[1, 2, 2]`? Look at the two roles of duplicate `2`s: choosing the FIRST `2` at `i == start` enters a subtree that explores picking a SECOND `2` one level deeper (`start + 1`). When the loop later returns to `i == start + 1`, skipping the second `2` at the SAME horizontal level prevents generating another branch starting with `2`—which would strictly duplicate a subset already found inside the first `2`’s subtree!',
          'Similarly, in N-Queens, every cell along a main diagonal (`\` direction) shares the constant difference `row - col`, and every cell along an anti-diagonal (`/` direction) shares the constant sum `row + col`. Maintaining boolean arrays or bitmasks of occupied columns and both diagonal invariants reduces board validation from O(n) scanning to O(1).',
        ],
        callouts: [
          {
            kind: 'invariant',
            title: 'Path State Symmetry',
            body: 'Every recursive call leaves `path`, `used[]`, and board/grid state identical on exit as it was on entry. If any early `return` bypasses the unchoose step, sibling branches inherit corrupted state.',
          },
        ],
        table: {
          headers: ['Strategy', 'Stack Space', 'Total Output Space', 'Pruning Impact'],
          rows: [
            ['Subsets / Combinations', 'O(n) recursion depth', 'O(n * 2^n)', 'Sort + `break` when remaining target < candidate'],
            ['Permutations', 'O(n) depth + `used[]`', 'O(n * n!)', 'Skip duplicate siblings with `!used[i - 1]`'],
            ['Constraint Backtracking (N-Queens)', 'O(n) depth + O(n) masks', 'O(S * n^2) for S solutions', 'Diagonal + column O(1) bitmasks cut >90% of invalid nodes'],
          ],
        },
      },
      {
        id: 'bt-pitfalls',
        numberLabel: '20.5',
        heading: 'Common Mistakes & Edge Cases',
        paragraphs: [
          'Backtracking bugs almost always appear in reference sharing, missing undo steps, or duplicate-skipping conditions.',
        ],
        bullets: [
          'Appending `result.add(path)` directly instead of `result.add(new ArrayList<>(path))`: mutating `path` later turns every previously stored answer into `[]`!',
          'Writing `i > 0` instead of `i > start` in Subsets II / Combination Sum II: `i > 0` illegally skips the second copy at a deeper level, making `[2, 2]` impossible to form.',
          'Continuing after `remain < 0` on unsorted inputs vs `break` on sorted inputs: only use `break` if you sorted `candidates` in ascending order first; otherwise negative/smaller candidates later in the array get missed.',
          'Forgetting to restore mutated grid cells (`board[r][c] = savedChar`) before returning in Word Search or Sudoku.',
          'Returning early on `target == 0` without unchoosing if mutation happened outside the base case.',
        ],
        callouts: [
          {
            kind: 'warning',
            title: 'Reference Aliasing Bug (`result.add(path)`)',
            body: 'In Java, C++ (if storing pointers), and Python (`res.append(path)`), appending a mutable list without copying stores a reference to the single working list—leaving every entry empty at the end!',
          },
        ],
      },
      {
        id: 'bt-code',
        numberLabel: '20.6',
        heading: 'Runnable Reference Examples (Subsets II, Permutations & N-Queens)',
        paragraphs: [
          'Complete Java, C++, and Python templates for duplicate-safe Subsets II, `used[]`-based Permutations, and O(1)-diagonal-check N-Queens.',
        ],
        codeBlocks: {
          java: {
            filename: 'BacktrackingPatterns.java',
            note: 'Reference Java implementation covering subsetsWithDup, permute, and solveNQueens.',
            code: `import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

public class BacktrackingPatterns {
    // 1. Subsets II (handles duplicate elements cleanly) -> O(n * 2^n)
    public static List<List<Integer>> subsetsWithDup(int[] nums) {
        Arrays.sort(nums);
        List<List<Integer>> res = new ArrayList<>();
        backtrackSubsets(nums, 0, new ArrayList<>(), res);
        return res;
    }

    private static void backtrackSubsets(int[] nums, int start, List<Integer> path, List<List<Integer>> res) {
        res.add(new ArrayList<>(path));
        for (int i = start; i < nums.length; i++) {
            if (i > start && nums[i] == nums[i - 1]) continue;
            path.add(nums[i]);
            backtrackSubsets(nums, i + 1, path, res);
            path.remove(path.size() - 1);
        }
    }

    // 2. Permutations -> O(n * n!)
    public static List<List<Integer>> permute(int[] nums) {
        List<List<Integer>> res = new ArrayList<>();
        backtrackPermute(nums, new boolean[nums.length], new ArrayList<>(), res);
        return res;
    }

    private static void backtrackPermute(int[] nums, boolean[] used, List<Integer> path, List<List<Integer>> res) {
        if (path.size() == nums.length) {
            res.add(new ArrayList<>(path));
            return;
        }
        for (int i = 0; i < nums.length; i++) {
            if (used[i]) continue;
            used[i] = true;
            path.add(nums[i]);
            backtrackPermute(nums, used, path, res);
            path.remove(path.size() - 1);
            used[i] = false;
        }
    }

    // 3. N-Queens with O(1) column & diagonal arrays
    public static int countNQueens(int n) {
        return placeQueen(0, n, new boolean[n], new boolean[2 * n], new boolean[2 * n]);
    }

    private static int placeQueen(int r, int n, boolean[] cols, boolean[] diag1, boolean[] diag2) {
        if (r == n) return 1;
        int total = 0;
        for (int c = 0; c < n; c++) {
            int d1 = r - c + n, d2 = r + c;
            if (cols[c] || diag1[d1] || diag2[d2]) continue;
            cols[c] = diag1[d1] = diag2[d2] = true;
            total += placeQueen(r + 1, n, cols, diag1, diag2);
            cols[c] = diag1[d1] = diag2[d2] = false;
        }
        return total;
    }

    public static void main(String[] args) {
        System.out.println("Subsets II [1,2,2]: " + subsetsWithDup(new int[]{1, 2, 2}));
        System.out.println("4-Queens solutions: " + countNQueens(4)); // 2
    }
}`,
          },
          cpp: {
            filename: 'backtracking_patterns.cpp',
            note: 'Reference C++20 implementation.',
            code: `#include <algorithm>
#include <vector>

void dfsSubsets(const std::vector<int>& nums, int start, std::vector<int>& path, std::vector<std::vector<int>>& res) {
    res.push_back(path);
    for (int i = start; i < static_cast<int>(nums.size()); ++i) {
        if (i > start && nums[i] == nums[i - 1]) continue;
        path.push_back(nums[i]);
        dfsSubsets(nums, i + 1, path, res);
        path.pop_back();
    }
}

std::vector<std::vector<int>> subsetsWithDup(std::vector<int> nums) {
    std::sort(nums.begin(), nums.end());
    std::vector<std::vector<int>> res;
    std::vector<int> path;
    dfsSubsets(nums, 0, path, res);
    return res;
}

int placeQueen(int r, int n, std::vector<bool>& cols, std::vector<bool>& d1, std::vector<bool>& d2) {
    if (r == n) return 1;
    int ways = 0;
    for (int c = 0; c < n; ++c) {
        if (cols[c] || d1[r - c + n] || d2[r + c]) continue;
        cols[c] = d1[r - c + n] = d2[r + c] = true;
        ways += placeQueen(r + 1, n, cols, d1, d2);
        cols[c] = d1[r - c + n] = d2[r + c] = false;
    }
    return ways;
}`,
          },
          python: {
            filename: 'backtracking_patterns.py',
            note: 'Concise Python reference using path.copy().',
            code: `def subsets_with_dup(nums: list[int]) -> list[list[int]]:
    nums.sort()
    res: list[list[int]] = []
    path: list[int] = []

    def dfs(start: int) -> None:
        res.append(path.copy())
        for i in range(start, len(nums)):
            if i > start and nums[i] == nums[i - 1]:
                continue
            path.append(nums[i])
            dfs(i + 1)
            path.pop()

    dfs(0)
    return res

def count_n_queens(n: int) -> int:
    cols: set[int] = set()
    diag1: set[int] = set() # r - c
    diag2: set[int] = set() # r + c

    def dfs(r: int) -> int:
        if r == n:
            return 1
        total = 0
        for c in range(n):
            if c in cols or (r - c) in diag1 or (r + c) in diag2:
                continue
            cols.add(c); diag1.add(r - c); diag2.add(r + c)
            total += dfs(r + 1)
            cols.remove(c); diag1.remove(r - c); diag2.remove(r + c)
        return total

    return dfs(0)`,
          },
        },
      },
    ],
    recallQuestions: [
      {
        id: 'rc-ch20-1',
        question: 'In Subsets II on sorted `[1, 2, 2]`, why do we skip `nums[i] == nums[i - 1]` only when `i > start` rather than `i > 0`?',
        hint: 'Distinguish choosing a second `2` at a deeper depth vs choosing it as a same-level sibling.',
        answer: 'When `i == start`, we are picking the first element at a NEW recursion depth (forming `[1, 2, 2]`), which is valid. When `i > start`, we are iterating horizontally at the SAME depth, where another branch starting with `2` would duplicate the first branch.',
        explanation: 'This ensures duplicate subsets are pruned at their shared parent level without blocking multi-copy valid subsets.',
      },
      {
        id: 'rc-ch20-2',
        question: 'Why does `Combination Sum` recurse with `(i, remain - candidates[i])` whereas `Subsets` recurses with `i + 1`?',
        hint: 'Can the same candidate index be picked multiple times?',
        answer: 'Passing `i` allows unlimited reuse of `candidates[i]` while still prohibiting backward picks (`< i`) that would create permutation duplicates like `[2, 3]` and `[3, 2]`.',
        explanation: 'Non-decreasing index order ensures every multiset combination has a single canonical traversal path.',
      },
      {
        id: 'rc-ch20-3',
        question: 'How do `row - col` and `row + col` index diagonals in N-Queens in O(1)?',
        hint: 'Notice what happens to `row` and `col` when moving down-right vs down-left.',
        answer: 'Moving down-right increments both `row` and `col`, keeping `row - col` constant; moving down-left increments `row` and decrements `col`, keeping `row + col` constant.',
        explanation: 'Offsetting `row - col + n` avoids negative indices in fixed boolean arrays.',
      },
    ],
    revisionPoints: [
      'Follow Choose -> Explore -> Unchoose on a single shared path/state, and ALWAYS copy (`new ArrayList<>(path)` / `path.copy()`) when recording solutions.',
      'Sort first and skip same-level duplicates (`i > start && nums[i] == nums[i - 1]`) in Subsets II / Combination Sum II.',
      'Pass `start` forward for order-independent combinations (`i` for reuse, `i + 1` for single use), and loop `0..n-1` with `used[]` for permutations.',
      'In N-Queens and Sudoku, pre-indexed column/diagonal/box constraint tables turn validity checks into O(1) operations.',
    ],
    exerciseGroups: [],
  }),

  // ===========================================================================
  // CHAPTER 21 — LESSON 1: DIVIDE AND CONQUER
  // ===========================================================================
  defineLesson({
    id: 'dsa-ch21-divide-and-conquer',
    slug: 'divide-and-conquer',
    chapterNumber: 21,
    phaseId: '3',
    orderInChapter: 1,
    title: 'Divide & Conquer: Recurrences, Merge Sort & Quickselect',
    subtitle:
      'Analyze T(n) = aT(n/b) + f(n) recurrences and solve sorting, cross-half inversion counting, and O(n) selection via splitting and partitioning.',
    type: 'pattern',
    priority: 'core',
    optional: false,
    officialRefUrl: officialAlgoMasterUrl('divide-and-conquer'),
    videoIds: [],
    diagramIds: ['diagram-ch21-merge-sort'],
    labId: 'divide-conquer',
    sections: [
      {
        id: 'dc-intuition',
        numberLabel: '21.1',
        heading: 'Core Idea: Split, Solve Independently, Combine Cross-Boundary Work',
        paragraphs: [
          'Divide and Conquer breaks a problem of size `n` into `a` smaller, non-overlapping subproblems of size `n/b`, solves them recursively down to trivial base cases, and combines their results. Unlike Dynamic Programming—where overlapping subproblems share caches—Divide and Conquer subproblems are disjoint.',
          'All power (and complexity) lives in the **combine** or **partition** step. In Merge Sort, dividing is trivial (`mid = lo + (hi - lo) / 2`) while merging two sorted halves takes O(n), producing O(n log n) guaranteed worst-case runtime and enabling cross-half counting (like inversions). In Quick Sort and Quickselect, partitioning around a pivot does the work upfront so combining requires zero extra work.',
        ],
        callouts: [
          {
            kind: 'intuition',
            title: 'Master Theorem Intuition in One Picture',
            body: 'For `T(n) = aT(n/b) + f(n)`, compare leaf count cost `n^(log_b a)` against per-level combine work `f(n)`: whichever level dominates (root, uniform across all `log n` levels, or leaves) dictates the runtime.',
          },
        ],
        diagramId: 'diagram-ch21-merge-sort',
      },
      {
        id: 'dc-recognize',
        numberLabel: '21.2',
        heading: 'When to Recognize Divide & Conquer & Recurrences',
        paragraphs: [
          'Reach for Divide and Conquer when splitting an array, list, or geometric space in half reveals either an O(n log n) guaranteed sort/merge or an O(n) single-branch descent.',
        ],
        bullets: [
          'Stable O(n log n) worst-case sorting or Linked List sorting: Merge Sort runs in deterministic O(n log n) and sorts linked lists in O(1) auxiliary node space (only O(log n) recursion stack).',
          'Counting cross-half pairs (`i < j` with `nums[i] > nums[j]` or `nums[i] > 2 * nums[j]`): count right-before-left inversions in O(n) right inside the merge step!',
          'Kth Largest / Kth Smallest Element (without sorting all `n` items): Randomized Quickselect partitions around a pivot and recurses into ONLY the half containing target index `k` (`T(n) = T(n/2) + O(n) => O(n)` expected).',
          'Master Theorem quick recognition: `2T(n/2) + O(n)` -> `O(n log n)` (Merge Sort); `T(n/2) + O(1)` -> `O(log n)` (Binary Search); `T(n/2) + O(n)` -> `O(n)` (Quickselect); `2T(n/2) + O(1)` -> `O(n)` (Tree traversal).',
        ],
        table: {
          headers: ['Algorithm / Recurrence', 'Subproblems', 'Combine / Split Work', 'Time (Avg / Worst)', 'Extra Space'],
          rows: [
            ['Merge Sort (`2T(n/2) + O(n)`)', '2 halves', 'O(n) two-pointer merge', 'O(n log n) / O(n log n)', 'O(n) array (O(log n) list)'],
            ['Inversion Count (Merge)', '2 halves', 'Add `mid - i + 1` when `R[j] < L[i]`', 'O(n log n) / O(n log n)', 'O(n)'],
            ['Quick Sort (Randomized)', '2 partitions', 'O(n) in-place partition', 'O(n log n) / O(n^2) rare', 'O(log n) stack'],
            ['Quickselect (`T(n/2) + O(n)`)', '1 partition only', 'O(n) partition', 'O(n) expected / O(n^2) rare', 'O(1) iterative'],
          ],
        },
      },
      {
        id: 'dc-trace',
        numberLabel: '21.3',
        heading: 'Worked Trace & Interactive Lab: Merge Sort on [38, 27, 43, 3, 9, 82, 10]',
        paragraphs: [
          'Trace how Merge Sort recursively halves [38, 27, 43, 3, 9, 82, 10] down to singletons and merges sorted halves upward. Every merge comparison between left and right halves automatically resolves all cross-half inversions! Test both Classic and Descending inputs in the interactive Divide & Conquer Lab below.',
        ],
        workedTrace: {
          title: 'Merge Sort Split & Merge on [38, 27, 43, 3, 9, 82, 10]',
          input: 'nums = [38, 27, 43, 3, 9, 82, 10]',
          steps: [
            {
              step: 1,
              state: 'split [38, 27, 43, 3, 9, 82, 10] -> [38, 27, 43, 3] | [9, 82, 10]',
              note: 'Divide at mid = 3 into left (len 4) and right (len 3).',
            },
            {
              step: 2,
              state: 'left splits -> [38, 27] | [43, 3] -> merge -> [27, 38] and [3, 43]',
              note: 'Singletons merge into sorted pairs; [27,38] has 1 inversion, [3,43] has 1 inversion.',
            },
            {
              step: 3,
              state: 'merge [27, 38] & [3, 43] -> [3, 27, 38, 43]',
              note: 'When 3 enters before 27, it jumps past BOTH remaining left items (2 inversions added).',
            },
            {
              step: 4,
              state: 'right merges [9, 82] & [10] -> [9, 10, 82]',
              note: 'Right half sorted recursively in O(3 log 3).',
            },
            {
              step: 5,
              state: 'merge [3, 27, 38, 43] & [9, 10, 82] -> [3, 9, 10, 27, 38, 43, 82]',
              note: 'Linear two-pointer merge completes in O(n) -> total O(n log n).',
            },
          ],
        },
        labPresetId: 'merge-sort-classic',
      },
      {
        id: 'dc-invariant',
        numberLabel: '21.4',
        heading: 'Why It Works (Tree Level Sums & Randomized Pivot Proof)',
        paragraphs: [
          'In Merge Sort (`T(n) = 2T(n/2) + O(n)`), level 0 does `n` merge work, level 1 has 2 subproblems doing `2 * (n/2) = n` work, and every level `d` has `2^d` subproblems doing `2^d * (n / 2^d) = n` work. Since halving reaches size 1 after `log2(n)` levels, total work is exactly `O(n log n)`.',
          'Why does Randomized Quickselect achieve `O(n)` expected time instead of `O(n log n)`? Because we discard one side after partitioning, expected problem sizes shrink geometrically (`n + (3/4)n + (3/4)^2 n + ... <= 4n = O(n)`). Picking a random pivot defeats pre-sorted adversarial inputs that otherwise force Lomuto partition into `O(n^2)` behavior; for many duplicate values, Hoare or 3-way Dutch National Flag partitioning prevents quadratic slowdowns.',
        ],
        callouts: [
          {
            kind: 'invariant',
            title: 'Inversion Counting Invariant',
            body: 'Before merging sorted `left[lo..mid]` and `right[mid+1..hi]`, all inversions WITHIN `left` and WITHIN `right` are already counted. When `right[j] < left[i]`, every remaining element `left[i..mid]` forms an inversion with `right[j]`, adding `mid - i + 1` in O(1).',
          },
        ],
        table: {
          headers: ['Recurrence', 'Master Theorem Case', 'Asymptotic Bound', 'Canonical Example'],
          rows: [
            ['T(n) = T(n/2) + O(1)', 'Balanced (`n^0 == f(n)`)', 'O(log n)', 'Binary Search'],
            ['T(n) = T(n/2) + O(n)', 'Root-dominated (`f(n) > n^0`)', 'O(n)', 'Randomized Quickselect'],
            ['T(n) = 2T(n/2) + O(1)', 'Leaf-dominated (`n^1 > O(1)`)', 'O(n)', 'DFS over full binary tree'],
            ['T(n) = 2T(n/2) + O(n)', 'Balanced (`n^1 == f(n)`)', 'O(n log n)', 'Merge Sort / Inversion Count'],
          ],
        },
      },
      {
        id: 'dc-pitfalls',
        numberLabel: '21.5',
        heading: 'Common Mistakes & Edge Cases',
        paragraphs: [
          'Off-by-one bounds in splits, degenerate pivot selection, and quadratic temporary buffer allocations are the top Divide and Conquer errors.',
        ],
        bullets: [
          'Allocating a brand-new `new int[n]` inside every recursive `merge()` call: reuse ONE pre-allocated scratch array `tmp` of size `n` across the entire Merge Sort to cut GC pressure and keep peak memory O(n).',
          'Using a deterministic last-element pivot on Quickselect/Quicksort against already-sorted or all-equal inputs: degrades directly to `O(n^2)` TLE. Randomize pivot selection (`lo + rand.nextInt(hi - lo + 1)`) and/or use 3-way partitioning when duplicates abound.',
          'Confusing `k`th largest with index `k`: `k`th largest in a 0-indexed array of length `n` lives at sorted index `n - k`.',
          'Integer overflow when computing `(lo + hi) / 2` in C++/Java: always write `lo + (hi - lo) / 2`.',
          'Inversion count overflow: up to `n(n - 1) / 2` inversions (~`5 * 10^9` for `n = 10^5`) exceed 32-bit `int`—return `long` / `long long`.',
        ],
        callouts: [
          {
            kind: 'warning',
            title: 'Never Allocate `tmp` Inside `merge` Per Level',
            body: 'Creating an array of size `n` per merge or copying slices via Python slicing inside tight loops adds massive hidden allocation overhead. Allocate one `tmp` buffer once in the wrapper.',
          },
        ],
      },
      {
        id: 'dc-code',
        numberLabel: '21.6',
        heading: 'Runnable Reference Examples (Merge Sort + Inversions & Quickselect)',
        paragraphs: [
          'Complete Java, C++, and Python code for Merge Sort with 64-bit cross-half inversion counting and Randomized Quickselect for Kth Largest.',
        ],
        codeBlocks: {
          java: {
            filename: 'DivideAndConquerPatterns.java',
            note: 'Reference Java implementation with reusable scratch buffer and randomized Quickselect.',
            code: `import java.util.Arrays;
import java.util.Random;

public class DivideAndConquerPatterns {
    private static final Random RNG = new Random();

    // 1. Merge Sort + Inversion Count -> O(n log n) time, O(n) space
    public static long countInversionsAndSort(int[] nums) {
        if (nums.length <= 1) return 0;
        int[] tmp = new int[nums.length];
        return mergeSort(nums, tmp, 0, nums.length - 1);
    }

    private static long mergeSort(int[] nums, int[] tmp, int lo, int hi) {
        if (lo >= hi) return 0;
        int mid = lo + (hi - lo) / 2;
        long inv = mergeSort(nums, tmp, lo, mid) + mergeSort(nums, tmp, mid + 1, hi);
        int i = lo, j = mid + 1, k = lo;
        while (i <= mid && j <= hi) {
            if (nums[i] <= nums[j]) {
                tmp[k++] = nums[i++];
            } else {
                inv += (mid - i + 1); // All remaining nums[i..mid] > nums[j]
                tmp[k++] = nums[j++];
            }
        }
        while (i <= mid) tmp[k++] = nums[i++];
        while (j <= hi) tmp[k++] = nums[j++];
        System.arraycopy(tmp, lo, nums, lo, hi - lo + 1);
        return inv;
    }

    // 2. Randomized Quickselect (Kth Largest, 1-indexed k) -> O(n) expected time, O(1) space
    public static int findKthLargest(int[] nums, int k) {
        int targetIdx = nums.length - k;
        int lo = 0, hi = nums.length - 1;
        while (lo <= hi) {
            int p = randomizedPartition(nums, lo, hi);
            if (p == targetIdx) return nums[p];
            if (p < targetIdx) lo = p + 1;
            else hi = p - 1;
        }
        throw new IllegalArgumentException("Invalid k");
    }

    private static int randomizedPartition(int[] nums, int lo, int hi) {
        int pivotIdx = lo + RNG.nextInt(hi - lo + 1);
        swap(nums, pivotIdx, hi);
        int pivot = nums[hi], store = lo;
        for (int i = lo; i < hi; i++) {
            if (nums[i] < pivot) {
                swap(nums, store++, i);
            }
        }
        swap(nums, store, hi);
        return store;
    }

    private static void swap(int[] a, int i, int j) {
        int t = a[i]; a[i] = a[j]; a[j] = t;
    }

    public static void main(String[] args) {
        int[] arr = {38, 27, 43, 3, 9, 82, 10};
        System.out.println("2nd largest: " + findKthLargest(arr.clone(), 2)); // 43
        long inv = countInversionsAndSort(arr);
        System.out.println("Sorted: " + Arrays.toString(arr) + ", inversions = " + inv);
    }
}`,
          },
          cpp: {
            filename: 'divide_and_conquer.cpp',
            note: 'Reference C++20 implementation.',
            code: `#include <algorithm>
#include <random>
#include <vector>

long long mergeSort(std::vector<int>& nums, std::vector<int>& tmp, int lo, int hi) {
    if (lo >= hi) return 0;
    int mid = lo + (hi - lo) / 2;
    long long inv = mergeSort(nums, tmp, lo, mid) + mergeSort(nums, tmp, mid + 1, hi);
    int i = lo, j = mid + 1, k = lo;
    while (i <= mid && j <= hi) {
        if (nums[i] <= nums[j]) tmp[k++] = nums[i++];
        else {
            inv += (mid - i + 1);
            tmp[k++] = nums[j++];
        }
    }
    while (i <= mid) tmp[k++] = nums[i++];
    while (j <= hi) tmp[k++] = nums[j++];
    std::copy(tmp.begin() + lo, tmp.begin() + hi + 1, nums.begin() + lo);
    return inv;
}

int findKthLargest(std::vector<int> nums, int k) {
    int target = static_cast<int>(nums.size()) - k;
    int lo = 0, hi = static_cast<int>(nums.size()) - 1;
    std::mt19937 rng(42);
    while (lo <= hi) {
        int pIdx = std::uniform_int_distribution<int>(lo, hi)(rng);
        std::swap(nums[pIdx], nums[hi]);
        int pivot = nums[hi], store = lo;
        for (int i = lo; i < hi; ++i) {
            if (nums[i] < pivot) std::swap(nums[store++], nums[i]);
        }
        std::swap(nums[store], nums[hi]);
        if (store == target) return nums[store];
        if (store < target) lo = store + 1;
        else hi = store - 1;
    }
    return -1;
}`,
          },
          python: {
            filename: 'divide_and_conquer.py',
            note: 'Concise Python reference.',
            code: `import random

def count_inversions_and_sort(nums: list[int]) -> int:
    tmp = [0] * len(nums)

    def sort(lo: int, hi: int) -> int:
        if lo >= hi:
            return 0
        mid = lo + (hi - lo) // 2
        inv = sort(lo, mid) + sort(mid + 1, hi)
        i, j, k = lo, mid + 1, lo
        while i <= mid and j <= hi:
            if nums[i] <= nums[j]:
                tmp[k] = nums[i]; i += 1
            else:
                inv += mid - i + 1
                tmp[k] = nums[j]; j += 1
            k += 1
        while i <= mid:
            tmp[k] = nums[i]; i += 1; k += 1
        while j <= hi:
            tmp[k] = nums[j]; j += 1; k += 1
        nums[lo:hi + 1] = tmp[lo:hi + 1]
        return inv

    return sort(0, len(nums) - 1) if nums else 0

def find_kth_largest(nums: list[int], k: int) -> int:
    target = len(nums) - k
    lo, hi = 0, len(nums) - 1
    while lo <= hi:
        p_idx = random.randint(lo, hi)
        nums[p_idx], nums[hi] = nums[hi], nums[p_idx]
        pivot, store = nums[hi], lo
        for i in range(lo, hi):
            if nums[i] < pivot:
                nums[store], nums[i] = nums[i], nums[store]
                store += 1
        nums[store], nums[hi] = nums[hi], nums[store]
        if store == target:
            return nums[store]
        if store < target:
            lo = store + 1
        else:
            hi = store - 1
    raise ValueError("Invalid k")`,
          },
        },
      },
    ],
    recallQuestions: [
      {
        id: 'rc-ch21-1',
        question: 'Why does `T(n) = 2T(n/2) + O(n)` evaluate to `O(n log n)`, whereas `T(n) = T(n/2) + O(n)` evaluates to `O(n)`?',
        hint: 'Sum the per-level work across all levels of the recursion tree.',
        answer: 'In `2T(n/2) + n`, every one of the `log n` levels sums to `n` work (`n * log n`). In `T(n/2) + n`, only ONE branch survives per level, so work halves every step: `n + n/2 + n/4 + ... < 2n = O(n)`.',
        explanation: 'Quickselect drops half the array on every step, turning `O(n log n)` sorting into `O(n)` expected selection.',
      },
      {
        id: 'rc-ch21-2',
        question: 'During the merge step of Merge Sort, why do we add `mid - i + 1` (not `1`) to the inversion count when `nums[j] < nums[i]`?',
        hint: 'What do you know about `nums[i..mid]` relative to `nums[i]`?',
        answer: 'Because the left half `nums[lo..mid]` is already sorted ascending, every element from `i` through `mid` is `>= nums[i] > nums[j]`, giving `mid - i + 1` inversions at once.',
        explanation: 'Counting a whole suffix of the left subarray in O(1) avoids an O(n^2) nested comparison.',
      },
      {
        id: 'rc-ch21-3',
        question: 'Why do we use `<=` (`nums[i] <= nums[j]`) when picking from the left half during Merge Sort?',
        hint: 'Think about both stability and equal-value inversions.',
        answer: 'Picking from the left half on ties preserves sorting **stability** (earlier equal values stay ahead) and avoids miscounting `nums[i] == nums[j]` as an inversion.',
        explanation: 'Only strictly smaller right elements (`nums[j] < nums[i]`) jump over remaining left elements.',
      },
    ],
    revisionPoints: [
      'Master Theorem intuition: equal per-level work -> `O(n log n)`; shrinking single-branch linear work -> `O(n)`.',
      'Reuse a single `tmp` buffer across Merge Sort calls and pick `nums[i] <= nums[j]` to keep sort stability.',
      'Count cross-half inversions in O(1) per right pick via `inv += (mid - i + 1)`, stored in 64-bit `long` / `long long`.',
      'Randomize pivots in Quicksort/Quickselect (or use 3-way partition on many duplicates) to avoid `O(n^2)` worst-case splits.',
    ],
    exerciseGroups: [],
  }),

  // ===========================================================================
  // CHAPTER 22 — LESSON 1: BINARY TREE TRAVERSALS & PROPERTIES
  // ===========================================================================
  defineLesson({
    id: 'dsa-ch22-binary-tree-traversals',
    slug: 'binary-tree-traversals',
    chapterNumber: 22,
    phaseId: '3',
    orderInChapter: 1,
    title: 'Binary Tree Traversals, Paths & Lowest Common Ancestor',
    subtitle:
      'Master recursive and iterative DFS (preorder, inorder, postorder), level-order BFS, bottom-up tree metrics, and LCA.',
    type: 'concept',
    priority: 'core',
    optional: false,
    officialRefUrl: officialAlgoMasterUrl('binary-tree-traversals'),
    videoIds: ['video-marker-22-1', 'video-supp-level-order-traversal'],
    diagramIds: ['diagram-ch22-tree-traversals'],
    labId: 'binary-tree',
    sections: [
      {
        id: 'bt-trav-intuition',
        numberLabel: '22.1',
        diagramId: 'diagram-ch22-tree-traversals',
        heading: 'Core Idea: Top-Down Context Passing vs Bottom-Up Subtree Aggregation',
        paragraphs: [
          'Every binary tree algorithm walks nodes using one of two philosophies. **Depth-First Search (DFS)** plunges down branches before backtracking, appearing in three visit orders relative to `left` and `right`: Preorder (`root, left, right` — serializing/copying or passing constraints top-down), Inorder (`left, root, right` — sorted order in BSTs), and Postorder (`left, right, root` — aggregating child heights, sizes, or validity bottom-up before deciding at `root`).',
          '**Breadth-First Search (BFS)** processes one depth wave at a time via a FIFO queue, snapping `levelSize = queue.size()` at the start of each level. Choose BFS whenever shortest depth, level averages, zigzag levels, or right-side level views matter.',
        ],
        callouts: [
          {
            kind: 'intuition',
            title: 'Decide Information Flow First',
            body: 'Ask two questions on every tree problem: (1) What does a node need FROM its parent (top-down preorder parameters like `runningSum`, `depth`, or `(min, max)`)? (2) What must a node return TO its parent (bottom-up postorder return values like `height`, `subtreeSum`, or LCA node)?',
          },
        ],
      },
      {
        id: 'bt-trav-recognize',
        numberLabel: '22.2',
        heading: 'When to Recognize DFS Orders, BFS Waves & LCA',
        paragraphs: [
          'Recognizing which traversal order matches the dependency direction keeps tree solutions under 15 lines.',
        ],
        bullets: [
          'Preorder (`N -> L -> R`): cloning/inverting, path sums from root to leaf, passing `(low, high)` bounds, building/serializing with null markers.',
          'Inorder (`L -> N -> R`): BST sorted queries, `k`th smallest, validating monotonic order.',
          'Postorder (`L -> R -> N`): height/depth, tree diameter (`leftH + rightH`), balanced check, binary tree max path sum, deleting nodes, and Lowest Common Ancestor (LCA).',
          'Iterative DFS with explicit stack: avoid recursion stack overflow on skewed chains up to `10^5` nodes; iterative postorder reverses a modified `N -> R -> L` preorder or tracks `lastVisited`.',
          'Level-order BFS: minimum depth (return immediately on first leaf!), level averages, right-side view (`i == levelSize - 1`).',
        ],
        table: {
          headers: ['Problem Type', 'Traversal / Direction', 'Key Pattern', 'Time / Space'],
          rows: [
            ['Preorder / Inorder / Postorder', 'DFS (Recursive or Stack)', 'Position of `visit(node)` relative to children', 'O(n) / O(H)'],
            ['Level Order / Right View / Min Depth', 'BFS Queue', 'Loop `size = q.size()` per level', 'O(n) / O(W) max width'],
            ['Diameter / Max Path Sum', 'Postorder Bottom-Up', 'Update global `best` with arch `L + R`; return single branch `max(L, R)`', 'O(n) / O(H)'],
            ['Lowest Common Ancestor (LCA)', 'Postorder Bottom-Up', 'Return `root` if `root == p || root == q` or both `L` and `R` non-null', 'O(n) / O(H)'],
          ],
        },
      },
      {
        id: 'bt-trav-trace',
        numberLabel: '22.3',
        heading: 'Worked Trace & Interactive Lab: Level-Order BFS on [8, 3, 10, 1, 6, 14]',
        paragraphs: [
          'Follow how snapshotting `levelSize` groups `[8, 3, 10, 1, 6, 14]` cleanly into depth layers `[[8], [3, 10], [1, 6, 14]]`. Launch the interactive Binary Tree Lab below to watch each node pop from the queue and inspect BST searches on the same tree.',
        ],
        workedTrace: {
          title: 'Level-Order BFS on Tree [8, 3, 10, 1, 6, null, 14]',
          input: 'root = 8 (left=3 [1, 6], right=10 [null, 14])',
          steps: [
            {
              step: 0,
              state: 'queue = [8], levels = []',
              note: 'Seed BFS queue with root node 8.',
            },
            {
              step: 1,
              state: 'levelSize = 1 -> pop 8, enqueue 3, 10 -> levels = [[8]], queue = [3, 10]',
              note: 'Level 0 finishes after popping 1 node.',
            },
            {
              step: 2,
              state: 'levelSize = 2 -> pop 3 (enqueue 1, 6), pop 10 (enqueue 14) -> levels = [[8], [3, 10]], queue = [1, 6, 14]',
              note: 'Snapshot size=2 prevents newly pushed grandchildren from mixing into Level 1.',
            },
            {
              step: 3,
              state: 'levelSize = 3 -> pop 1, 6, 14 (leaves) -> levels = [[8], [3, 10], [1, 6, 14]], queue = []',
              note: 'Queue empties; all 3 levels complete in O(n) time.',
            },
          ],
        },
        labPresetId: 'tree-bfs',
      },
      {
        id: 'bt-trav-invariant',
        numberLabel: '22.4',
        heading: 'Why It Works (Diameter Arch vs Branch & LCA Bubbling)',
        paragraphs: [
          'In Tree Diameter and Binary Tree Maximum Path Sum, why can’t a helper function simply return the best arch (`left + node + right`) up to its parent? Because a path in a tree cannot fork at a child and continue up to the parent! So each postorder call performs TWO distinct jobs: (1) update a global best using the arch passing through `node` (`leftGain + node.val + rightGain`), and (2) return ONLY the single highest downward chain (`node.val + max(leftGain, rightGain)`, clamping negative gains to `0` for Max Path Sum) to its parent.',
          'In Lowest Common Ancestor (`lca(root, p, q)`), if `root` equals `p` or `q` (or `null`), returning `root` immediately is valid even if the other target lives inside `root`’s subtree—because `root` itself IS the LCA! Otherwise, if both `left` and `right` recursive calls return non-null nodes, `p` and `q` live in opposite subtrees, making `root` their split point and true LCA.',
        ],
        callouts: [
          {
            kind: 'invariant',
            title: 'DFS Recursion Space Is Height O(H), Not O(n) Balanced',
            body: 'On a balanced tree `H = O(log n)`, so DFS uses O(log n) stack space while BFS uses O(n) queue space (for the `n/2` bottom leaves). On a skewed single-branch tree, `H = O(n)` for DFS while BFS uses O(1) space.',
          },
        ],
        table: {
          headers: ['Metric', 'Balanced Tree (H = log n)', 'Skewed Linked-List Tree (H = n)'],
          rows: [
            ['Recursive / Iterative DFS Space', 'O(log n)', 'O(n) — watch stack depth!'],
            ['BFS Queue Peak Space', 'O(n) (`~n/2` leaves)', 'O(1)'],
            ['Traversal Time (Every Node Once)', 'O(n)', 'O(n)'],
          ],
        },
      },
      {
        id: 'bt-trav-pitfalls',
        numberLabel: '22.5',
        heading: 'Common Mistakes & Edge Cases',
        paragraphs: [
          'Tree bugs usually involve mutating a path variable improperly, assuming non-negative node values, or misreading `queue.size()` inside the inner BFS loop.',
        ],
        bullets: [
          'Calling `for (int i = 0; i < queue.size(); i++)` inside BFS: `queue.size()` changes on every `offer`! Always capture `int levelSize = queue.size();` before the inner `for` loop.',
          'Negative node values in Binary Tree Max Path Sum: initializing `globalMax = 0` fails if all nodes are negative (e.g., `[-3]` must return `-3`). Initialize `globalMax = Integer.MIN_VALUE`, while clamping child contributions with `Math.max(0, dfs(child))`.',
          'Returning `diameter` vs `height`: in Diameter of Binary Tree, depth/height counts nodes or edges differently—define `height(null) = 0` and update `diam = Math.max(diam, leftH + rightH)` directly as edge count.',
          'Checking `root.left == null && root.right == null` only for leaves in Path Sum: a non-leaf node with one child whose prefix happens to match `targetSum` is NOT a root-to-leaf path!',
          'Empty tree `root == null` and single-node tree (`root.left == null && root.right == null`).',
        ],
        callouts: [
          {
            kind: 'warning',
            title: 'Snapshot `levelSize` Outside the Inner BFS Loop',
            body: 'If you write `i < q.size()` directly in the `for` header, newly enqueued children grow `q.size()` during the loop and merge multiple tree depths into a single flat level.',
          },
        ],
      },
      {
        id: 'bt-trav-code',
        numberLabel: '22.6',
        heading: 'Runnable Reference Examples (Iterative Inorder, BFS, Diameter & LCA)',
        paragraphs: [
          'Complete Java, C++, and Python templates for iterative stack inorder traversal, level-order BFS, bottom-up diameter calculation, and Lowest Common Ancestor.',
        ],
        codeBlocks: {
          java: {
            filename: 'BinaryTreeTraversals.java',
            note: 'Reference Java implementation for iterative DFS, BFS, Diameter, and LCA.',
            code: `import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.Deque;
import java.util.List;

public class BinaryTreeTraversals {
    static class TreeNode {
        int val;
        TreeNode left, right;
        TreeNode(int val) { this.val = val; }
        TreeNode(int val, TreeNode left, TreeNode right) {
            this.val = val; this.left = left; this.right = right;
        }
    }

    // 1. Iterative Inorder Traversal -> O(n) time, O(H) space
    public static List<Integer> inorderIterative(TreeNode root) {
        List<Integer> res = new ArrayList<>();
        Deque<TreeNode> stack = new ArrayDeque<>();
        TreeNode cur = root;
        while (cur != null || !stack.isEmpty()) {
            while (cur != null) {
                stack.push(cur);
                cur = cur.left;
            }
            cur = stack.pop();
            res.add(cur.val);
            cur = cur.right;
        }
        return res;
    }

    // 2. Level-Order BFS -> O(n) time, O(W) space
    public static List<List<Integer>> levelOrder(TreeNode root) {
        List<List<Integer>> levels = new ArrayList<>();
        if (root == null) return levels;
        Deque<TreeNode> q = new ArrayDeque<>();
        q.offer(root);
        while (!q.isEmpty()) {
            int size = q.size();
            List<Integer> level = new ArrayList<>(size);
            for (int i = 0; i < size; i++) {
                TreeNode node = q.poll();
                level.add(node.val);
                if (node.left != null) q.offer(node.left);
                if (node.right != null) q.offer(node.right);
            }
            levels.add(level);
        }
        return levels;
    }

    // 3. Diameter of Binary Tree (edges) via Postorder -> O(n) time, O(H) space
    public static int diameterOfBinaryTree(TreeNode root) {
        int[] maxEdges = {0};
        heightAndUpdate(root, maxEdges);
        return maxEdges[0];
    }

    private static int heightAndUpdate(TreeNode node, int[] maxEdges) {
        if (node == null) return 0;
        int leftH = heightAndUpdate(node.left, maxEdges);
        int rightH = heightAndUpdate(node.right, maxEdges);
        maxEdges[0] = Math.max(maxEdges[0], leftH + rightH);
        return 1 + Math.max(leftH, rightH);
    }

    // 4. Lowest Common Ancestor -> O(n) time, O(H) space
    public static TreeNode lowestCommonAncestor(TreeNode root, TreeNode p, TreeNode q) {
        if (root == null || root == p || root == q) return root;
        TreeNode left = lowestCommonAncestor(root.left, p, q);
        TreeNode right = lowestCommonAncestor(root.right, p, q);
        if (left != null && right != null) return root;
        return left != null ? left : right;
    }

    public static void main(String[] args) {
        TreeNode root = new TreeNode(8,
            new TreeNode(3, new TreeNode(1), new TreeNode(6)),
            new TreeNode(10, null, new TreeNode(14)));
        System.out.println("BFS: " + levelOrder(root)); // [[8], [3, 10], [1, 6, 14]]
        System.out.println("Inorder: " + inorderIterative(root)); // [1, 3, 6, 8, 10, 14]
        System.out.println("Diameter: " + diameterOfBinaryTree(root)); // 4
    }
}`,
          },
          cpp: {
            filename: 'binary_tree_traversals.cpp',
            note: 'Reference C++20 implementation.',
            code: `#include <algorithm>
#include <queue>
#include <stack>
#include <vector>

struct TreeNode {
    int val;
    TreeNode *left = nullptr, *right = nullptr;
    explicit TreeNode(int v) : val(v) {}
};

std::vector<int> inorderIterative(TreeNode* root) {
    std::vector<int> res;
    std::stack<TreeNode*> st;
    TreeNode* cur = root;
    while (cur || !st.empty()) {
        while (cur) { st.push(cur); cur = cur->left; }
        cur = st.top(); st.pop();
        res.push_back(cur->val);
        cur = cur->right;
    }
    return res;
}

std::vector<std::vector<int>> levelOrder(TreeNode* root) {
    std::vector<std::vector<int>> levels;
    if (!root) return levels;
    std::queue<TreeNode*> q;
    q.push(root);
    while (!q.empty()) {
        int sz = static_cast<int>(q.size());
        std::vector<int> level;
        level.reserve(sz);
        for (int i = 0; i < sz; ++i) {
            TreeNode* node = q.front(); q.pop();
            level.push_back(node->val);
            if (node->left) q.push(node->left);
            if (node->right) q.push(node->right);
        }
        levels.push_back(std::move(level));
    }
    return levels;
}

TreeNode* lowestCommonAncestor(TreeNode* root, TreeNode* p, TreeNode* q) {
    if (!root || root == p || root == q) return root;
    TreeNode* left = lowestCommonAncestor(root->left, p, q);
    TreeNode* right = lowestCommonAncestor(root->right, p, q);
    if (left && right) return root;
    return left ? left : right;
}`,
          },
          python: {
            filename: 'binary_tree_traversals.py',
            note: 'Concise Python reference.',
            code: `from collections import deque
from typing import Optional

class TreeNode:
    def __init__(self, val: int = 0, left: Optional["TreeNode"] = None, right: Optional["TreeNode"] = None) -> None:
        self.val = val
        self.left = left
        self.right = right

def inorder_iterative(root: Optional[TreeNode]) -> list[int]:
    res: list[int] = []
    stack: list[TreeNode] = []
    cur = root
    while cur or stack:
        while cur:
            stack.append(cur)
            cur = cur.left
        cur = stack.pop()
        res.append(cur.val)
        cur = cur.right
    return res

def level_order(root: Optional[TreeNode]) -> list[list[int]]:
    if not root:
        return []
    res: list[list[int]] = []
    q: deque[TreeNode] = deque([root])
    while q:
        level: list[int] = []
        for _ in range(len(q)):
            node = q.popleft()
            level.append(node.val)
            if node.left: q.append(node.left)
            if node.right: q.append(node.right)
        res.append(level)
    return res

def lowest_common_ancestor(root: Optional[TreeNode], p: TreeNode, q: TreeNode) -> Optional[TreeNode]:
    if not root or root is p or root is q:
        return root
    left = lowest_common_ancestor(root.left, p, q)
    right = lowest_common_ancestor(root.right, p, q)
    if left and right:
        return root
    return left or right`,
          },
        },
      },
    ],
    recallQuestions: [
      {
        id: 'rc-ch22-1-1',
        question: 'In `diameterOfBinaryTree`, why does the helper return `1 + max(leftH, rightH)` to the parent while updating `best` with `leftH + rightH`?',
        hint: 'Can a single path fork into both subtrees AND pass upward through its parent?',
        answer: 'A valid simple path through `node` can connect `node`’s left and right branches once (`leftH + rightH`), so we score that arch globally—but any ancestor above `node` can only extend ONE branch (`1 + max(leftH, rightH)`).',
        explanation: 'Separating global arch scoring from single-branch return values solves Diameter and Max Path Sum in one postorder pass.',
      },
      {
        id: 'rc-ch22-1-2',
        question: 'When finding Minimum Depth of a Binary Tree, why is BFS often much faster in practice than DFS?',
        hint: 'Imagine a tree with a 1-edge leaf on the left and a 10,000-node chain on the right.',
        answer: 'BFS explores depth by depth and returns immediately upon hitting the very first leaf, avoiding traversing deep branches entirely.',
        explanation: 'DFS must inspect deep left/right paths unless explicitly pruned, whereas BFS naturally guarantees shortest hop distance first.',
      },
      {
        id: 'rc-ch22-1-3',
        question: 'In `lowestCommonAncestor(root, p, q)`, why is it safe to return `root` immediately when `root == p` without searching below `p` for `q`?',
        hint: 'Assume both `p` and `q` are guaranteed to exist in the tree.',
        answer: 'If `q` is inside `p`’s subtree, `p` itself is the LCA; if `q` is elsewhere, `p` bubbles upward until an ancestor receives non-null results from both subtrees.',
        explanation: 'Either way, `root == p` is the exact value that needs to bubble upward.',
      },
    ],
    revisionPoints: [
      'Choose Preorder for top-down state/serialization, Inorder for sorted BST order, and Postorder for bottom-up heights/LCA.',
      'Always snapshot `int size = q.size()` outside the inner BFS level loop.',
      'In Diameter and Max Path Sum, score the forked arch (`left + right`) locally while returning only the single best downward branch.',
      'DFS uses O(H) space (`O(log n)` balanced, `O(n)` skewed); BFS uses O(W) space (`O(n)` balanced, `O(1)` skewed).',
    ],
    exerciseGroups: [],
  }),

  // ===========================================================================
  // CHAPTER 22 — LESSON 2: BINARY SEARCH TREES
  // ===========================================================================
  defineLesson({
    id: 'dsa-ch22-binary-search-trees',
    slug: 'binary-search-trees',
    chapterNumber: 22,
    phaseId: '3',
    orderInChapter: 2,
    title: 'Binary Search Trees: Strict Bounds, Deletion & Balancing',
    subtitle:
      'Enforce global (min, max) subtree invariants, handle successor-based deletion, run O(H + k) queries, and understand balanced height guarantees.',
    type: 'pattern',
    priority: 'core',
    optional: false,
    officialRefUrl: officialAlgoMasterUrl('binary-search-trees'),
    videoIds: ['video-marker-22-2'],
    diagramIds: ['diagram-ch22-binary-tree-bst'],
    labId: 'binary-tree',
    sections: [
      {
        id: 'bst-intuition',
        numberLabel: '22.7',
        heading: 'Core Idea: Global Subtree Ordering, Not Just Local Parent Comparisons',
        paragraphs: [
          'A Binary Search Tree (BST) strengthens a binary tree with an ordering invariant: for **every** node `x`, ALL values in `x.left` (including deep right-leaning grandchildren!) are strictly less than `x.val`, and ALL values in `x.right` are strictly greater than `x.val`. That invariant turns search, insertion, predecessor/successor lookup, and LCA into a single root-to-leaf path of length `O(H)`.',
          'Because BSTs split values into left `< root < right`, an **inorder traversal** (`left -> root -> right`) visits every key in strictly ascending sorted order. Simultaneously, passing tight `(minBound, maxBound)` intervals downward lets you validate any BST or prune range sums in one pass.',
        ],
        callouts: [
          {
            kind: 'intuition',
            title: 'The Classic Trap: Local Checks Fail Deep Descendants',
            body: 'Checking only `left.val < root.val < right.val` misses `[5, 1, 6, null, null, 3, 7]`: node `3` is `< 6`, which looks fine locally, yet `3 < 5` violates root `5`’s right-subtree invariant! Always propagate `(low, high)` bounds.',
          },
        ],
        diagramId: 'diagram-ch22-binary-tree-bst',
      },
      {
        id: 'bst-recognize',
        numberLabel: '22.8',
        heading: 'When to Recognize BST Invariants & Operations',
        paragraphs: [
          'Whenever a binary tree is explicitly labeled a **Binary Search Tree**, never discard the O(H) directional pruning or sorted inorder structure by running blind O(n) scans.',
        ],
        bullets: [
          'BST Validation: pass nullable bounds `(low, high)` down preorder (`(low, node.val)` left, `(node.val, high)` right), OR verify strictly increasing values during iterative inorder traversal.',
          'Search / Insert / BST LCA: move left if `target < node.val`, move right if `target > node.val`. In BST LCA, the first node where `p` and `q` split (`p.val <= root.val <= q.val`) IS the LCA in O(H) time and O(1) iterative space!',
          'BST Deletion (`deleteNode`): 0 children -> return `null`; 1 child -> return that child; 2 children -> replace `node.val` with its **inorder successor** (leftmost node in `node.right`), then recursively delete that successor from `node.right`.',
          'Kth Smallest / BST Iterator: pause an iterative inorder stack so calling `next()` runs in amortized O(1) and finding `k`th smallest stops early in `O(H + k)` rather than `O(n)`.',
          'Balanced BST intuition: inserting sorted `[1, 2, 3, 4, 5]` naively creates a skewed chain of height `H = n`, degrading O(H) ops to O(n). Converting a sorted array into a balanced BST picks `mid` as root recursively (`H = O(log n)`), mirroring self-balancing AVL / Red-Black rotations.',
        ],
        table: {
          headers: ['Operation', 'Balanced BST (H = log n)', 'Skewed BST (H = n)', 'Key Technique'],
          rows: [
            ['Search / Insert / Delete', 'O(log n)', 'O(n)', 'Binary descent + successor swap for 2-child delete'],
            ['LCA in BST (Iterative)', 'O(log n) time, O(1) space', 'O(n)', 'Walk down while both `p, q < root` or both `> root`'],
            ['Validate BST', 'O(n) time, O(H) space', 'O(n)', 'Strict `(low, high)` bounds or inorder `prev < cur`'],
            ['Kth Smallest (Early Stop)', 'O(log n + k)', 'O(n)', 'Iterative inorder stack counting pops'],
          ],
        },
      },
      {
        id: 'bst-trace',
        numberLabel: '22.9',
        heading: 'Worked Trace & Interactive Lab: BST Search & Bounds Validation',
        paragraphs: [
          'Trace BST Search for target = 6 in [8, 3, 10, 1, 6, 14] alongside the strict `(low, high)` bounds carried at every step. Launch the Binary Tree Lab below and select the BST Search preset to watch each comparison narrow the search path.',
        ],
        workedTrace: {
          title: 'BST Search for 6 & Bounds Check on [8, 3, 10, 1, 6, 14]',
          input: 'BST root = 8 (L=3 [1, 6], R=10 [null, 14]), target = 6',
          steps: [
            {
              step: 1,
              state: 'node = 8, validBounds = (-inf, +inf), compare 6 < 8 -> go LEFT',
              note: 'Root 8 checks out; since 6 < 8, discard entire right subtree [10, 14] in O(1).',
            },
            {
              step: 2,
              state: 'node = 3, validBounds = (-inf, 8), compare 6 > 3 -> go RIGHT',
              note: 'Node 3 satisfies 3 < 8; since 6 > 3, discard left child [1] and narrow bounds to (3, 8).',
            },
            {
              step: 3,
              state: 'node = 6, validBounds = (3, 8), compare 6 == 6 -> FOUND!',
              note: '3 < 6 < 8 confirms BST validity AND matches target in 3 comparisons (O(H)).',
            },
          ],
        },
        labPresetId: 'bst-search-6',
      },
      {
        id: 'bst-invariant',
        numberLabel: '22.10',
        heading: 'Why It Works (Inorder Monotonicity & Successor Deletion Proof)',
        paragraphs: [
          'Why is replacing a deleted two-child node with the leftmost node of its right subtree (`successor`) guaranteed to keep the BST valid? Because `successor` is the **smallest** key in `root.right` (strictly larger than everything in `root.left`, and smaller than every other node in `root.right`) AND `successor` has **at most one child** (its `left` pointer is guaranteed `null` because we walked as far left as possible!). Deleting `successor` from `root.right` therefore collapses cleanly to the easy 0-or-1-child base case.',
          'Why do AVL and Red-Black trees stay `O(log n)` under arbitrary insertions? Whenever one side grows deeper than the other beyond a balance threshold (height difference > 1 in AVL, or black-height/red-link violations in Red-Black trees), local O(1) tree rotations (`leftRotate` / `rightRotate`) restore `H = O(log n)` while preserving exact inorder key sequence.',
        ],
        callouts: [
          {
            kind: 'invariant',
            title: '32-Bit Integer Sentinel Trap in BST Validation',
            body: 'Never initialize bounds with `Integer.MIN_VALUE` / `Integer.MAX_VALUE` as inclusive/exclusive sentinels if node values themselves can equal `-2^31` or `2^31 - 1`! Use nullable `Integer`/`TreeNode` bounds (or `long` `Long.MIN_VALUE` / `Long.MAX_VALUE`).',
          },
        ],
        table: {
          headers: ['Tree Variant', 'Worst-Case Height', 'Lookup / Insert / Delete', 'Where Used'],
          rows: [
            ['Unbalanced BST', 'O(n) worst', 'O(n) worst / O(log n) avg', 'Static sorted splits or random inputs'],
            ['Balanced BST (AVL / Red-Black)', 'O(log n) strict', 'O(log n) guaranteed', '`TreeMap`/`TreeSet` (Java), `std::map`/`set` (C++)'],
            ['Sorted Array -> Balanced BST', 'ceil(log2(n+1))', 'O(n) build', 'Pick `mid` as root recursively'],
          ],
        },
      },
      {
        id: 'bst-pitfalls',
        numberLabel: '22.11',
        heading: 'Common Mistakes & Edge Cases',
        paragraphs: [
          'BST bugs typically stem from weak local parent checks, integer boundary overflow, or broken duplicate policies.',
        ],
        bullets: [
          'Validating BST with only `node.left.val < node.val < node.right.val` — misses deep cross-subtree violations.',
          'Allowing `<=` instead of strict `<` when `isValidBST` forbids duplicates: `[2, 2, 2]` must return `false`.',
          'Forgetting `Long` / nullable bounds when a single-node BST contains `Integer.MAX_VALUE` (`2147483647`).',
          'Failing to reassign `root.left = deleteNode(root.left, key)` or `root.right = deleteNode(root.right, key)` when deleting recursively.',
          'Counting `k` from 0 instead of 1 in `kthSmallest` (`--k == 0`).',
        ],
        callouts: [
          {
            kind: 'warning',
            title: 'Reconnect Returned Subtree Roots on Insert & Delete',
            body: 'In recursive BST insert/delete, `insert(node.left, val)` only updates the tree if you assign `node.left = insert(node.left, val)`. Dropping the return value silently loses leaf mutations.',
          },
        ],
      },
      {
        id: 'bst-code',
        numberLabel: '22.12',
        heading: 'Runnable Reference Examples (Validate, Delete Successor & Kth Smallest)',
        paragraphs: [
          'Complete Java, C++, and Python implementations for nullable/64-bit bounded BST validation, two-child successor deletion, and early-stop O(H + k) `kthSmallest`.',
        ],
        codeBlocks: {
          java: {
            filename: 'BinarySearchTrees.java',
            note: 'Reference Java implementation handling INT_MIN/INT_MAX safely via nullable bounds.',
            code: `import java.util.ArrayDeque;
import java.util.Deque;

public class BinarySearchTrees {
    static class TreeNode {
        int val;
        TreeNode left, right;
        TreeNode(int val) { this.val = val; }
        TreeNode(int val, TreeNode left, TreeNode right) {
            this.val = val; this.left = left; this.right = right;
        }
    }

    // 1. Validate BST using nullable Integer bounds -> O(n) time, O(H) space
    public static boolean isValidBST(TreeNode root) {
        return validate(root, null, null);
    }

    private static boolean validate(TreeNode node, Integer low, Integer high) {
        if (node == null) return true;
        if ((low != null && node.val <= low) || (high != null && node.val >= high)) {
            return false;
        }
        return validate(node.left, low, node.val) && validate(node.right, node.val, high);
    }

    // 2. Delete node from BST using inorder successor -> O(H) time, O(H) space
    public static TreeNode deleteNode(TreeNode root, int key) {
        if (root == null) return null;
        if (key < root.val) {
            root.left = deleteNode(root.left, key);
        } else if (key > root.val) {
            root.right = deleteNode(root.right, key);
        } else {
            if (root.left == null) return root.right;
            if (root.right == null) return root.left;
            TreeNode succ = root.right;
            while (succ.left != null) succ = succ.left;
            root.val = succ.val;
            root.right = deleteNode(root.right, succ.val);
        }
        return root;
    }

    // 3. Kth Smallest in BST (early stop iterative inorder) -> O(H + k) time, O(H) space
    public static int kthSmallest(TreeNode root, int k) {
        Deque<TreeNode> stack = new ArrayDeque<>();
        TreeNode cur = root;
        while (cur != null || !stack.isEmpty()) {
            while (cur != null) {
                stack.push(cur);
                cur = cur.left;
            }
            cur = stack.pop();
            if (--k == 0) return cur.val;
            cur = cur.right;
        }
        throw new IllegalArgumentException("k exceeds tree size");
    }

    public static void main(String[] args) {
        TreeNode root = new TreeNode(8,
            new TreeNode(3, new TreeNode(1), new TreeNode(6)),
            new TreeNode(10, null, new TreeNode(14)));
        System.out.println("Valid BST: " + isValidBST(root)); // true
        System.out.println("3rd smallest: " + kthSmallest(root, 3)); // 6
    }
}`,
          },
          cpp: {
            filename: 'binary_search_trees.cpp',
            note: 'Reference C++20 implementation using TreeNode* bounds to dodge INT_MIN/INT_MAX issues.',
            code: `#include <stack>

struct TreeNode {
    int val;
    TreeNode *left = nullptr, *right = nullptr;
    explicit TreeNode(int v) : val(v) {}
};

bool validate(TreeNode* node, TreeNode* low, TreeNode* high) {
    if (!node) return true;
    if ((low && node->val <= low->val) || (high && node->val >= high->val)) return false;
    return validate(node->left, low, node) && validate(node->right, node, high);
}

bool isValidBST(TreeNode* root) {
    return validate(root, nullptr, nullptr);
}

TreeNode* deleteNode(TreeNode* root, int key) {
    if (!root) return nullptr;
    if (key < root->val) root->left = deleteNode(root->left, key);
    else if (key > root->val) root->right = deleteNode(root->right, key);
    else {
        if (!root->left) return root->right;
        if (!root->right) return root->left;
        TreeNode* succ = root->right;
        while (succ->left) succ = succ->left;
        root->val = succ->val;
        root->right = deleteNode(root->right, succ->val);
    }
    return root;
}

int kthSmallest(TreeNode* root, int k) {
    std::stack<TreeNode*> st;
    TreeNode* cur = root;
    while (cur || !st.empty()) {
        while (cur) { st.push(cur); cur = cur->left; }
        cur = st.top(); st.pop();
        if (--k == 0) return cur->val;
        cur = cur->right;
    }
    return -1;
}`,
          },
          python: {
            filename: 'binary_search_trees.py',
            note: 'Concise Python reference (Python float("-inf") / float("inf") avoids 32-bit overflow).',
            code: `from typing import Optional

class TreeNode:
    def __init__(self, val: int = 0, left: Optional["TreeNode"] = None, right: Optional["TreeNode"] = None) -> None:
        self.val = val
        self.left = left
        self.right = right

def is_valid_bst(root: Optional[TreeNode], low: float = float("-inf"), high: float = float("inf")) -> bool:
    if not root:
        return True
    if not (low < root.val < high):
        return False
    return is_valid_bst(root.left, low, root.val) and is_valid_bst(root.right, root.val, high)

def delete_node(root: Optional[TreeNode], key: int) -> Optional[TreeNode]:
    if not root:
        return None
    if key < root.val:
        root.left = delete_node(root.left, key)
    elif key > root.val:
        root.right = delete_node(root.right, key)
    else:
        if not root.left: return root.right
        if not root.right: return root.left
        succ = root.right
        while succ.left:
            succ = succ.left
        root.val = succ.val
        root.right = delete_node(root.right, succ.val)
    return root

def kth_smallest(root: Optional[TreeNode], k: int) -> int:
    stack: list[TreeNode] = []
    cur = root
    while cur or stack:
        while cur:
            stack.append(cur)
            cur = cur.left
        cur = stack.pop()
        k -= 1
        if k == 0:
            return cur.val
        cur = cur.right
    raise ValueError("k exceeds tree size")`,
          },
        },
      },
    ],
    recallQuestions: [
      {
        id: 'rc-ch22-2-1',
        question: 'Why does validating a BST by only checking `root.left.val < root.val < root.right.val` fail?',
        hint: 'Consider a node deep inside `root.right` whose value is smaller than `root.val`.',
        answer: 'A deep descendant in `root.right` could satisfy its immediate parent (`3 < 6`) while violating an ancestor (`3 < 5`), so strict `(low, high)` bounds must propagate all the way down.',
        explanation: 'Passing `(low, node.val)` left and `(node.val, high)` right checks every ancestor bound in O(1) per node.',
      },
      {
        id: 'rc-ch22-2-2',
        question: 'When deleting a BST node that has two children, why is the leftmost node of its right subtree guaranteed to have zero left children?',
        hint: 'How did we find that successor node?',
        answer: 'Because we walked `while (succ.left != null) succ = succ.left` until no further left child existed, so deleting `succ` from `root.right` reduces immediately to the 0-or-1-child case.',
        explanation: 'Its value is also the minimum key strictly larger than `root.val`, preserving global BST ordering.',
      },
      {
        id: 'rc-ch22-2-3',
        question: 'How does finding LCA in a BST improve upon general binary tree LCA?',
        hint: 'Do you ever need to visit both `left` and `right` subtrees at the same time?',
        answer: 'Using BST values, if both `p` and `q` are smaller than `cur.val`, move left; if both are larger, move right; otherwise `cur` is the split point (LCA) in O(H) time and O(1) iterative space.',
        explanation: 'General binary trees require O(n) worst-case postorder search, while BST ordering narrows down a single root-to-LCA path.',
      },
    ],
    revisionPoints: [
      'A valid BST enforces global `(low, high)` subtree bounds—never check only direct left/right children.',
      'Use nullable bounds or `Node*` pointers rather than `INT_MIN`/`INT_MAX` to avoid 32-bit edge failures.',
      'Deleting a two-child BST node replaces its value with its inorder successor (`right` then far `left`) and deletes the successor recursively.',
      'An iterative inorder stack solves `kthSmallest` in `O(H + k)` time and stops early.',
    ],
    exerciseGroups: [],
  }),

  // ===========================================================================
  // CHAPTER 23 — LESSON 1: TRIES (PREFIX TREES)
  // ===========================================================================
  defineLesson({
    id: 'dsa-ch23-tries-prefix-trees',
    slug: 'tries-prefix-trees',
    chapterNumber: 23,
    phaseId: '3',
    orderInChapter: 1,
    title: 'Tries (Prefix Trees) & Bitwise XOR Tries',
    subtitle:
      'Share string and binary prefixes so exact lookup, prefix matching, wildcard DFS, and maximum XOR pairs run in O(L) independent of dictionary size.',
    type: 'pattern',
    priority: 'core',
    optional: false,
    officialRefUrl: officialAlgoMasterUrl('tries-prefix-trees'),
    videoIds: ['video-marker-23-1'],
    diagramIds: ['diagram-ch23-trie'],
    labId: 'trie',
    sections: [
      {
        id: 'trie-intuition',
        numberLabel: '23.1',
        heading: 'Core Idea: Merging Shared Prefixes into Tree Edges',
        paragraphs: [
          'Storing `"app"`, `"apple"`, and `"apt"` separately in a `HashSet` answers exact word queries in O(L) time, but answering `startsWith("ap")` or finding all autocomplete suggestions requires scanning every word in the dictionary. A **Trie** (prefix tree) collapses shared leading characters onto shared root-to-node paths: `root -> a -> p` is stored once, and only the diverging tails branch off.',
          'Each node holds links to next characters (`children[26]` for lowercase English letters or a `HashMap<Character, TrieNode>` for Unicode) plus a boolean `isEnd` flag (and optionally `prefixCount` / `word`). Notice that edges carry characters while `isEnd` marks complete dictionary words—so `"app"` is a word even though `"apple"` continues past it.',
        ],
        callouts: [
          {
            kind: 'intuition',
            title: 'O(L) Query Time Independent of N Words',
            body: 'Once built, checking `search(word)` or `startsWith(prefix)` walks strictly `L` hops (the query length), whether the dictionary holds 10 words or 1,000,000 words.',
          },
        ],
        diagramId: 'diagram-ch23-trie',
      },
      {
        id: 'trie-recognize',
        numberLabel: '23.2',
        heading: 'When to Recognize Trie & Binary XOR Trie Problems',
        paragraphs: [
          'Choose a Trie over a plain HashSet whenever queries ask about prefixes, wildcard patterns, word-grid pruning, or MSB-first bitwise maximization.',
        ],
        bullets: [
          'Prefix dictionary (`insert`, `search`, `startsWith`, autocomplete): walk `ch - \'a\'` links; distinguish `startsWith` (node exists) from `search` (node exists AND `node.isEnd == true`).',
          'Wildcard `.` matching (`WordDictionary`): when `word[idx] == \'.\'`, DFS recursively over all non-null children at the current node.',
          'Grid / Boggle pruning (`Word Search II`): insert all target words into a Trie, DFS the board, and immediately prune any board branch whose letter is missing from `node.children` (plus clear `node.word = null` after finding a match to avoid duplicates!).',
          'Maximum XOR of Two Numbers (`Bitwise XOR Trie`): insert every integer’s 31-bit binary representation from Most Significant Bit (bit 30 down to 0) into a 2-child binary trie; to maximize XOR with `num`, greedily take edge `1 - bit` whenever present!',
        ],
        table: {
          headers: ['Operation / Pattern', 'Time Complexity', 'Space Complexity', 'Key Node Design'],
          rows: [
            ['insert / search / startsWith (length L)', 'O(L)', 'O(sum of unique prefix nodes * alphabet)', '`children[26]` + `isEnd` boolean'],
            ['Wildcard `.` DFS (`WordDictionary`)', 'O(L) normal, O(26^dots) worst', 'O(L) call stack', 'Branch on all non-null `children` only at `.`'],
            ['Autocomplete (top k lexicographical)', 'O(L + subtree)', 'O(total chars)', 'Walk to prefix node, then preorder DFS `a..z`'],
            ['Bitwise XOR Trie (Max XOR pair)', 'O(32 * n) = O(n)', 'O(32 * n) nodes', 'Binary `child[0/1]`, greedily pick opposite bit MSB-first'],
          ],
        },
      },
      {
        id: 'trie-trace',
        numberLabel: '23.3',
        heading: 'Worked Trace & Interactive Lab: Inserting & Prefix Querying',
        paragraphs: [
          'Walk through inserting `"cat"`, `"car"`, and `"dog"`, then running `startsWith("ca")` and `search("ca")`. Notice how `"cat"` and `"car"` reuse `root -> c -> a` and diverge only at index 2. Experiment live with both `"cat"/"car"/"dog"` and `"app"/"apple"/"ape"` presets in the interactive Trie Lab below.',
        ],
        workedTrace: {
          title: 'Trie Insert ["cat", "car", "dog"] & Query "ca"',
          input: 'words = ["cat", "car", "dog"], query = "ca"',
          steps: [
            {
              step: 1,
              state: 'insert("cat"): root -> c -> a -> t(isEnd=true); nodes created = 3',
              note: 'Creates fresh path c -> a -> t and marks node t as word terminal.',
            },
            {
              step: 2,
              state: 'insert("car"): reuse c -> a, add r(isEnd=true); nodes created = 1 (total 4)',
              note: 'Shared prefix "ca" reuses existing c and a nodes; only branch r is allocated.',
            },
            {
              step: 3,
              state: 'insert("dog"): root -> d -> o -> g(isEnd=true); total nodes = 7',
              note: 'Disjoint initial letter d starts a separate subtree from root.',
            },
            {
              step: 4,
              state: 'startsWith("ca") -> walk c -> a (non-null) => true',
              note: 'Prefix exists regardless of `isEnd` on node a.',
            },
            {
              step: 5,
              state: 'search("ca") -> walk c -> a (isEnd == false) => false',
              note: 'Because `a.isEnd` is false, "ca" is a valid prefix but NOT a stored complete word.',
            },
          ],
        },
        labPresetId: 'trie-cat-car-dog',
      },
      {
        id: 'trie-invariant',
        numberLabel: '23.4',
        heading: 'Why It Works (Prefix Bijection & MSB-First Greedy Bitwise Proof)',
        paragraphs: [
          'Every node at depth `d` in a Trie uniquely represents the `d`-character prefix spelled along the edges from `root` to that node. Because children at a node are indexed by character (`0..25` or hash map), descending step by step neither compares whole strings nor suffers hash-table string hashing collisions across queries.',
          'Why must a Bitwise XOR Trie store bits **Most Significant Bit (MSB, bit 30) down to Least Significant Bit (bit 0)**? Because in binary, `2^k > 2^{k-1} + 2^{k-2} + ... + 1`: winning a single `1` bit at a higher position outweighs EVERY lower bit combined! Choosing `1 - bit` whenever that child exists at bit `k` is therefore globally optimal by a pure greedy stays-ahead property.',
        ],
        callouts: [
          {
            kind: 'invariant',
            title: 'Never Delete Shared Nodes Without Reference Counts',
            body: 'If your Trie supports deletion (or pruning empty branches in Word Search II), decrement a `passCount` / `refCount` per node before clearing a child pointer—otherwise deleting `"car"` could accidentally delete `"cat"`’s prefix `"ca"`.',
          },
        ],
        table: {
          headers: ['Node Children Representation', 'Lookup Time', 'Memory per Node', 'Best Fit'],
          rows: [
            ['Fixed `TrieNode[26]`', 'O(1) array index', '26 pointers (~104–208B)', 'Lowercase ASCII `a–z` (fast cache locality)'],
            ['`HashMap<Character, TrieNode>`', 'O(1) amortized', 'Shrinks sparse leaves', 'Unicode, mixed symbols, or very sparse large tries'],
            ['Flat `int[MAX_NODES][2]`', 'O(1) index', 'Minimal GC overhead', 'Bitwise XOR tries in tight constraints'],
          ],
        },
      },
      {
        id: 'trie-pitfalls',
        numberLabel: '23.5',
        heading: 'Common Mistakes & Edge Cases',
        paragraphs: [
          'Trie bugs mostly arise from confusing prefix nodes with full words, forgetting character-set offsets, or exploding memory with unpruned arrays.',
        ],
        bullets: [
          'Returning `true` in `search("ca")` when `"cat"` was inserted: always check `node != null && node.isEnd` for `search`, and `node != null` for `startsWith`.',
          'Forgetting to handle empty query strings `""` or words not matching `[a-z]` when indexing `ch - \'a\'` (causes `ArrayIndexOutOfBoundsException`).',
          'Overwriting `children` arrays unnecessarily instead of lazily initializing `if (node.children[idx] == null)`.',
          'In Bitwise XOR Trie, scanning bits `0 -> 30` (LSB first) instead of `30 -> 0` (MSB first) produces completely suboptimal XOR pairs!',
          'In Word Search II, forgetting to de-duplicate matches when the same word can be reached via multiple paths—mark `node.word = null` upon matching.',
        ],
        callouts: [
          {
            kind: 'warning',
            title: 'MSB-First Order in Binary XOR Tries',
            body: 'Always iterate `for (int bit = 30; bit >= 0; bit--)` when inserting and querying non-negative 32-bit integers in a bitwise XOR trie; bit 30 carries `2^30`, dominating bits `29..0`.',
          },
        ],
      },
      {
        id: 'trie-code',
        numberLabel: '23.6',
        heading: 'Runnable Reference Examples (Trie + Wildcard DFS + Bitwise XOR Trie)',
        paragraphs: [
          'Complete Java, C++, and Python implementations for a Prefix Trie supporting exact search, prefix lookup, wildcard `.` DFS matching, and Maximum XOR Pair via a 31-bit binary trie.',
        ],
        codeBlocks: {
          java: {
            filename: 'TrieAndXorPatterns.java',
            note: 'Reference Java implementation for Prefix Trie with wildcard search and Bitwise XOR Trie.',
            code: `public class TrieAndXorPatterns {
    static class TrieNode {
        TrieNode[] children = new TrieNode[26];
        boolean isEnd = false;
    }

    static class Trie {
        private final TrieNode root = new TrieNode();

        public void insert(String word) {
            TrieNode cur = root;
            for (int i = 0; i < word.length(); i++) {
                int idx = word.charAt(i) - 'a';
                if (cur.children[idx] == null) cur.children[idx] = new TrieNode();
                cur = cur.children[idx];
            }
            cur.isEnd = true;
        }

        public boolean search(String word) {
            TrieNode node = walk(word);
            return node != null && node.isEnd;
        }

        public boolean startsWith(String prefix) {
            return walk(prefix) != null;
        }

        // Wildcard '.' DFS search -> O(L) without dots
        public boolean searchWildcard(String pattern) {
            return dfsWildcard(pattern, 0, root);
        }

        private boolean dfsWildcard(String pattern, int pos, TrieNode node) {
            if (node == null) return false;
            if (pos == pattern.length()) return node.isEnd;
            char ch = pattern.charAt(pos);
            if (ch == '.') {
                for (TrieNode child : node.children) {
                    if (child != null && dfsWildcard(pattern, pos + 1, child)) return true;
                }
                return false;
            }
            return dfsWildcard(pattern, pos + 1, node.children[ch - 'a']);
        }

        private TrieNode walk(String s) {
            TrieNode cur = root;
            for (int i = 0; i < s.length(); i++) {
                int idx = s.charAt(i) - 'a';
                if (cur.children[idx] == null) return null;
                cur = cur.children[idx];
            }
            return cur;
        }
    }

    // Bitwise XOR Trie -> Maximum XOR of two numbers in O(31 * n)
    static class BinaryXorTrieNode {
        BinaryXorTrieNode[] child = new BinaryXorTrieNode[2];
    }

    public static int findMaximumXOR(int[] nums) {
        BinaryXorTrieNode root = new BinaryXorTrieNode();
        int maxXor = 0;
        for (int num : nums) {
            BinaryXorTrieNode ins = root, qry = root;
            int curXor = 0;
            for (int b = 30; b >= 0; b--) {
                int bit = (num >>> b) & 1;
                if (ins.child[bit] == null) ins.child[bit] = new BinaryXorTrieNode();
                ins = ins.child[bit];

                int want = 1 - bit;
                if (qry.child[want] != null) {
                    curXor |= (1 << b);
                    qry = qry.child[want];
                } else {
                    qry = qry.child[bit];
                }
            }
            maxXor = Math.max(maxXor, curXor);
        }
        return maxXor;
    }

    public static void main(String[] args) {
        Trie trie = new Trie();
        trie.insert("cat");
        trie.insert("car");
        trie.insert("dog");
        System.out.println("startsWith('ca'): " + trie.startsWith("ca")); // true
        System.out.println("search('ca'): " + trie.search("ca"));         // false
        System.out.println("wildcard('c.r'): " + trie.searchWildcard("c.r")); // true
        System.out.println("maxXOR: " + findMaximumXOR(new int[]{3, 10, 5, 25, 2, 8})); // 28
    }
}`,
          },
          cpp: {
            filename: 'trie_and_xor_patterns.cpp',
            note: 'Reference C++20 implementation.',
            code: `#include <algorithm>
#include <array>
#include <memory>
#include <string>
#include <vector>

struct TrieNode {
    std::array<std::unique_ptr<TrieNode>, 26> children{};
    bool isEnd = false;
};

class Trie {
    TrieNode root;
    bool dfsWild(const std::string& p, int i, const TrieNode* node) const {
        if (!node) return false;
        if (i == static_cast<int>(p.size())) return node->isEnd;
        if (p[i] == '.') {
            for (const auto& ch : node->children) {
                if (ch && dfsWild(p, i + 1, ch.get())) return true;
            }
            return false;
        }
        return dfsWild(p, i + 1, node->children[p[i] - 'a'].get());
    }
public:
    void insert(const std::string& word) {
        TrieNode* cur = &root;
        for (char c : word) {
            int idx = c - 'a';
            if (!cur->children[idx]) cur->children[idx] = std::make_unique<TrieNode>();
            cur = cur->children[idx].get();
        }
        cur->isEnd = true;
    }
    bool searchWildcard(const std::string& pattern) const {
        return dfsWild(pattern, 0, &root);
    }
};

struct XorNode {
    std::array<XorNode*, 2> child{nullptr, nullptr};
};

int findMaximumXOR(const std::vector<int>& nums) {
    std::vector<XorNode> pool(1);
    pool.reserve(nums.size() * 32 + 1);
    int best = 0;
    for (int num : nums) {
        int ins = 0, qry = 0, curXor = 0;
        for (int b = 30; b >= 0; --b) {
            int bit = (num >> b) & 1;
            if (!pool[ins].child[bit]) {
                pool.emplace_back();
                pool[ins].child[bit] = &pool.back();
            }
            int nextIns = static_cast<int>(pool[ins].child[bit] - pool.data());
            int want = 1 - bit;
            if (pool[qry].child[want]) {
                curXor |= (1 << b);
                qry = static_cast<int>(pool[qry].child[want] - pool.data());
            } else {
                qry = static_cast<int>(pool[qry].child[bit] - pool.data());
            }
            ins = nextIns;
        }
        best = std::max(best, curXor);
    }
    return best;
}`,
          },
          python: {
            filename: 'trie_and_xor_patterns.py',
            note: 'Concise Python reference using nested dict nodes.',
            code: `class TrieNode:
    def __init__(self) -> None:
        self.children: dict[str, TrieNode] = {}
        self.is_end = False

class Trie:
    def __init__(self) -> None:
        self.root = TrieNode()

    def insert(self, word: str) -> None:
        cur = self.root
        for ch in word:
            if ch not in cur.children:
                cur.children[ch] = TrieNode()
            cur = cur.children[ch]
        cur.is_end = True

    def starts_with(self, prefix: str) -> bool:
        cur = self.root
        for ch in prefix:
            if ch not in cur.children:
                return False
            cur = cur.children[ch]
        return True

    def search_wildcard(self, pattern: str) -> bool:
        def dfs(i: int, node: TrieNode) -> bool:
            if i == len(pattern):
                return node.is_end
            ch = pattern[i]
            if ch == ".":
                return any(dfs(i + 1, nxt) for nxt in node.children.values())
            return ch in node.children and dfs(i + 1, node.children[ch])
        return dfs(0, self.root)

def find_maximum_xor(nums: list[int]) -> int:
    root: dict[int, dict] = {}
    best = 0
    for num in nums:
        ins = qry = root
        cur_xor = 0
        for b in range(30, -1, -1):
            bit = (num >> b) & 1
            ins = ins.setdefault(bit, {})
            want = 1 - bit
            if want in qry:
                cur_xor |= (1 << b)
                qry = qry[want]
            else:
                qry = qry[bit]
        best = max(best, cur_xor)
    return best`,
          },
        },
      },
    ],
    recallQuestions: [
      {
        id: 'rc-ch23-1',
        question: 'Why does a Trie answer `startsWith(prefix)` in O(len(prefix)) while a `HashSet<String>` takes O(N * len(prefix))?',
        hint: 'Can a HashSet retrieve keys by partial prefix without iterating every word?',
        answer: 'A HashSet hashes the entire word as an opaque key, so checking prefixes forces scanning stored strings (or pre-hashing all prefixes). A Trie indexes one character per edge, walking directly along `prefix` in O(len(prefix)).',
        explanation: 'Tries trade per-node pointer memory for deterministic prefix lookup speed independent of dictionary size.',
      },
      {
        id: 'rc-ch23-2',
        question: 'In a Bitwise XOR Trie, why must you insert and query bits from bit 30 down to bit 0 rather than from bit 0 up to bit 30?',
        hint: 'Compare `10000` (16) against `01111` (15) in binary.',
        answer: 'Because `2^b` is strictly greater than the sum of all smaller powers `2^0 + ... + 2^{b-1}`, maximizing the highest differing bit always produces a strictly larger XOR value.',
        explanation: 'Matching opposite bits from MSB downward is a classic greedy prefix optimality argument.',
      },
      {
        id: 'rc-ch23-3',
        question: 'In Word Search II, what happens if you mark a Trie node’s `word` as found without clearing it or tracking found words in a set?',
        hint: 'Think about a grid where `"oath"` can be traced or a shared cell restarts.',
        answer: 'Wait—you might add the same matched word multiple times if it appears in more than one grid path! Clearing `node.word = null` upon matching deduplicates in O(1) without extra HashSet checks.',
        explanation: 'You can also prune leaf nodes whose children map empties to speed up subsequent DFS walks.',
      },
    ],
    revisionPoints: [
      'Tries share common prefixes along tree edges; `startsWith` checks node reachability, while `search` also checks `node.isEnd`.',
      'Use `children[26]` for dense lowercase ASCII performance, or `HashMap<Character, TrieNode>` for sparse/Unicode alphabets.',
      'Wildcard `.` matching falls back to DFS across existing child edges at `.` positions only.',
      'Insert integers MSB-first (bit 30 -> 0) into a 2-way binary trie and pick opposite bit `1 - bit` to solve Max XOR Pair in O(n).',
    ],
    exerciseGroups: [],
  }),
];

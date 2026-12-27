import { defineLesson, officialAlgoMasterUrl } from '../curriculum-helpers';
import type { DsaLearnLesson } from '../manifest-schema';

/**
 * Phase 6: Dynamic Programming (Chapters 31–38)
 */
export const CH31_38_LESSONS: readonly DsaLearnLesson[] = [
  // ============================================================================
  // CHAPTER 31 — DP FOUNDATIONS & 1D TRANSITIONS
  // ============================================================================
  defineLesson({
    id: 'dsa-ch31-dp-foundations-and-1d',
    slug: 'dp-foundations-and-1d',
    chapterNumber: 31,
    phaseId: '6',
    orderInChapter: 1,
    title: 'DP Foundations & 1D Transitions',
    subtitle:
      'Identify optimal substructure and overlapping subproblems, compare top-down memoization with bottom-up tabulation, and compress constant-history 1D recurrences to O(1) space.',
    type: 'pattern',
    priority: 'core',
    optional: false,
    officialRefUrl: officialAlgoMasterUrl('dp-foundations-and-1d'),
    videoIds: [],
    diagramIds: ['diagram-ch31-dp-table'],
    labId: 'dp-table',
    sections: [
      {
        id: 'ch31-dp1d-intuition',
        numberLabel: '31.1',
        heading: 'Core Idea: Caching Overlapping Choices Along a DAG of States',
        paragraphs: [
          'Naive recursion solves the same subproblems exponentially many times—for example, `ways(n) = ways(n - 1) + ways(n - 2)` computes `ways(2)` an exponential number of times on Climbing Stairs. Dynamic Programming eliminates redundant work whenever two properties hold: Overlapping Subproblems (identical states repeat across branches) and Optimal Substructure (an optimal solution to state `i` builds directly from optimal solutions to smaller states).',
          'Every DP design follows four steps: (1) define the exact meaning of `dp[i]`, (2) write the recurrence connecting `dp[i]` to earlier states, (3) anchor base cases (`dp[0]`, `dp[1]`), and (4) determine iteration order (or memoize top-down). When `dp[i]` only reads the last 1 or 2 states (as in Climbing Stairs, House Robber, and Decode Ways), discard the O(n) table and keep two rolling variables in O(1) space.',
        ],
        callouts: [
          {
            kind: 'intuition',
            title: 'Name the State Sentence Before Writing Any Loop',
            body: 'Always state `dp[i]` in plain English first: "dp[i] is the maximum loot from houses 0..i" or "dp[i] is the number of decodings of prefix s[0..i-1]". Once the definition is exact, base cases and transitions write themselves.',
          },
        ],
        diagramId: 'diagram-ch31-dp-table',
      },
      {
        id: 'ch31-dp1d-recognize',
        numberLabel: '31.2',
        heading: 'When to Recognize 1D Dynamic Programming',
        paragraphs: [
          'Greedy picks one locally attractive choice permanently; DP evaluates ALL valid previous transitions when local greediness can fail (for example, robbing house `0` blocks house `1` even when house `1` is worth far more).',
        ],
        bullets: [
          'Count total ways / paths with constrained step sizes (`Climbing Stairs`, `Decode Ways`, `Min Cost Climbing Stairs`).',
          'Maximize or minimize value with local exclusion (`House Robber`: pick `i` + `dp[i - 2]` OR skip `i` -> `dp[i - 1]`).',
          'Circular exclusion (`House Robber II`): run linear 1D DP twice—once on `[0..n-2]` and once on `[1..n-1]`—and take `max`.',
          'Top-down vs. Bottom-up: use top-down memoization when only sparse states are reachable or recursion depth is small; prefer bottom-up tabulation to avoid stack overflow (`n = 10^5`) and unlock `O(1)` rolling space compression.',
        ],
        table: {
          headers: ['Problem', 'State `dp[i]` Meaning', 'Transition', 'Rolling Space?'],
          rows: [
            ['Climbing Stairs', 'Ways to reach step `i`', '`dp[i-1] + dp[i-2]`', 'Yes — `O(1)` (`prev2, prev1`)'],
            ['House Robber', 'Max loot from `nums[0..i]`', '`max(dp[i-1], nums[i] + dp[i-2])`', 'Yes — `O(1)` (`prev2, prev1`)'],
            ['Decode Ways', 'Ways to decode prefix `s[0..i-1]`', '1-digit if `1..9` + 2-digit if `10..26`', 'Yes — `O(1)` (`prev2, prev1`)'],
            ['Word Break', 'Can segment `s[0..i-1]`', '`any(dp[j] && s[j..i] in dict)`', 'No — reads arbitrary `j < i` (`O(n)`)'],
          ],
        },
      },
      {
        id: 'ch31-dp1d-worked-trace',
        numberLabel: '31.3',
        heading: 'Worked Trace: House Robber Rolling Transition on [2, 7, 9, 3, 1]',
        paragraphs: [
          'Trace `dp[i] = max(dp[i - 1], nums[i] + dp[i - 2])` alongside rolling registers `prev2` (`dp[i - 2]`) and `prev1` (`dp[i - 1]`) matching the Chapter 31 diagram.',
        ],
        workedTrace: {
          title: 'House Robber on [2, 7, 9, 3, 1]',
          input: 'nums = [2, 7, 9, 3, 1]',
          steps: [
            {
              step: 1,
              state: 'init: prev2 = 0, prev1 = 0',
              note: 'Zero houses robbed yields 0; prev2 represents dp[i-2], prev1 represents dp[i-1].',
            },
            {
              step: 2,
              state: 'i = 0 (val=2): cur = max(0, 0 + 2) = 2 -> prev2 = 0, prev1 = 2',
              note: 'Rob house 0 for total 2.',
            },
            {
              step: 3,
              state: 'i = 1 (val=7): cur = max(2, 0 + 7) = 7 -> prev2 = 2, prev1 = 7',
              note: 'Better to rob house 1 alone (7) than house 0 (2).',
            },
            {
              step: 4,
              state: 'i = 2 (val=9): cur = max(7, 2 + 9) = 11 -> prev2 = 7, prev1 = 11',
              note: 'Robbing house 2 + best through house 0 gives 2 + 9 = 11.',
            },
            {
              step: 5,
              state: 'i = 3 (val=3): cur = max(11, 7 + 3) = 11; i = 4 (val=1): cur = max(11, 11 + 1) = 12',
              note: 'Skip house 3 (keep 11), then rob house 4 for final maximum loot 12.',
            },
          ],
        },
        labPresetId: 'knapsack-01',
      },
      {
        id: 'ch31-dp1d-invariant',
        numberLabel: '31.4',
        heading: 'Why It Works (Markov Property & Space Compression)',
        paragraphs: [
          'Notice why House Robber and Decode Ways need no extra backtracking state: `dp[i]` encapsulates the optimal decision over the ENTIRE prefix `[0..i]` whether or not index `i` itself was taken! Because `dp[i - 1]` already allows skipping `i - 1`, choosing `nums[i] + dp[i - 2]` guarantees index `i - 1` is skipped while capturing the best achievable sum up to `i - 2`.',
          'Because the state transition graph is a strict DAG pointing only from smaller indices (`i - 1`, `i - 2`) to `i`, top-down memoization and bottom-up tabulation visit the exact same unique subproblems in `O(n)` time. Whenever the maximum backward dependency offset is a fixed constant `k`, keeping a `k`-variable sliding window compresses space from `O(n)` to `O(1)`.',
        ],
        callouts: [
          {
            kind: 'invariant',
            title: 'Base-Case Padding Convention (`dp[0]` = Empty Prefix)',
            body: 'In string or sequence DP like Decode Ways, allocating size `n + 1` where `dp[0] = 1` (1 way to decode an empty string) removes all special-case `i == 1` branches inside the main loop.',
          },
        ],
        table: {
          headers: ['Execution Strategy', 'Time Complexity', 'Space Complexity', 'Trade-Off'],
          rows: [
            ['Naive Recursion', 'O(2^n)', 'O(n) stack', 'Exponential recomputation of shared suffixes'],
            ['Top-Down Memoization', 'O(n)', 'O(n) memo + O(n) stack', 'Easy to write; risks recursion overflow when `n >= 10^5`'],
            ['Bottom-Up 1D Table', 'O(n)', 'O(n)', 'Iterative, zero stack risk, supports path reconstruction'],
            ['Rolling O(1) Tabulation', 'O(n)', 'O(1)', 'Optimal time and memory when only constant history needed'],
          ],
        },
      },
      {
        id: 'ch31-dp1d-mistakes',
        numberLabel: '31.5',
        heading: 'Common Mistakes & Edge Cases',
        paragraphs: [
          '1D DP failures almost always stem from uninitialized memo sentinels, `"0"` handling in Decode Ways, or single-element arrays in House Robber II.',
        ],
        bullets: [
          'Using `0` as the "uncomputed" sentinel in top-down memoization: if a valid subproblem legitimately returns `0` (such as `"0"` in Decode Ways or all-zero costs), `memo[i] == 0` recomputes exponentially! Use `-1` or `Integer` / `null`.',
          'Decode Ways `"0"` traps: `"0"` CANNOT decode as a single digit (`"0"` -> `0` ways, `"06"` -> `0` ways), and two digits must satisfy `10 <= val <= 26` (so `"30"` -> `0` ways).',
          'House Robber II single-element edge case: if `nums.length == 1`, splitting into `[0..n-2]` and `[1..n-1]` produces two empty slices! Guard `if (n == 1) return nums[0];`.',
          'Updating `prev2` and `prev1` in the wrong order during rolling updates: compute `cur` using old `prev1, prev2` BEFORE assigning `prev2 = prev1; prev1 = cur;`.',
        ],
        callouts: [
          {
            kind: 'warning',
            title: 'Never Initialize Memo Cache to a Valid Return Value',
            body: 'If `countWays` can return 0 on invalid prefixes like "06", setting `memo = new int[n]` initialized to 0 turns memoization back into exponential time! Always prefill `memo` with `-1`.',
          },
        ],
      },
      {
        id: 'ch31-dp1d-implementations',
        numberLabel: '31.6',
        heading: 'Reference Implementations (House Robber & Decode Ways)',
        paragraphs: [
          'Compare how both House Robber and Decode Ways achieve `O(n)` time and `O(1)` auxiliary space via clean two-variable rolling transitions.',
        ],
        codeBlocks: {
          java: {
            filename: 'DpFoundations1D.java',
            note: 'Reference Java O(1)-space solutions for House Robber and Decode Ways.',
            code: `public class DpFoundations1D {
    // 1. House Robber: O(n) time, O(1) space
    public static int rob(int[] nums) {
        int prev2 = 0, prev1 = 0;
        for (int num : nums) {
            int cur = Math.max(prev1, prev2 + num);
            prev2 = prev1;
            prev1 = cur;
        }
        return prev1;
    }

    // 2. Decode Ways: O(n) time, O(1) space
    public static int numDecodings(String s) {
        if (s == null || s.isEmpty() || s.charAt(0) == "0") return 0;
        int prev2 = 1; // dp[i - 2]: empty prefix
        int prev1 = 1; // dp[i - 1]: first nonzero char
        for (int i = 1; i < s.length(); i++) {
            int cur = 0;
            char one = s.charAt(i);
            if (one != "0") {
                cur += prev1;
            }
            int two = (s.charAt(i - 1) - "0") * 10 + (one - "0");
            if (two >= 10 && two <= 26) {
                cur += prev2;
            }
            prev2 = prev1;
            prev1 = cur;
        }
        return prev1;
    }

    public static void main(String[] args) {
        System.out.println("House Robber: " + rob(new int[]{2, 7, 9, 3, 1})); // 12
        System.out.println("Decode '226': " + numDecodings("226"));          // 3
    }
}`,
          },
          cpp: {
            filename: 'dp_foundations_1d.cpp',
            note: 'Reference C++20 O(1)-space House Robber and Decode Ways.',
            code: `#include <algorithm>
#include <iostream>
#include <string>
#include <vector>

int rob(const std::vector<int>& nums) {
    int prev2 = 0, prev1 = 0;
    for (int num : nums) {
        int cur = std::max(prev1, prev2 + num);
        prev2 = prev1;
        prev1 = cur;
    }
    return prev1;
}

int numDecodings(const std::string& s) {
    if (s.empty() || s[0] == "0") return 0;
    int prev2 = 1, prev1 = 1;
    for (size_t i = 1; i < s.size(); ++i) {
        int cur = 0;
        if (s[i] != "0") cur += prev1;
        int two = (s[i - 1] - "0") * 10 + (s[i] - "0");
        if (two >= 10 && two <= 26) cur += prev2;
        prev2 = prev1;
        prev1 = cur;
    }
    return prev1;
}

int main() {
    std::cout << rob({2, 7, 9, 3, 1}) << "\\n"; // 12
    std::cout << numDecodings("226") << "\\n";  // 3
}`,
          },
          python: {
            filename: 'dp_foundations_1d.py',
            note: 'Concise Python O(1)-space 1D DP implementations.',
            code: `def rob(nums: list[int]) -> int:
    prev2 = prev1 = 0
    for num in nums:
        prev2, prev1 = prev1, max(prev1, prev2 + num)
    return prev1


def num_decodings(s: str) -> int:
    if not s or s[0] == "0":
        return 0
    prev2 = prev1 = 1
    for i in range(1, len(s)):
        cur = 0
        if s[i] != "0":
            cur += prev1
        two = int(s[i - 1 : i + 1])
        if 10 <= two <= 26:
            cur += prev2
        prev2, prev1 = prev1, cur
    return prev1`,
          },
        },
      },
    ],
    recallQuestions: [
      {
        id: 'rc-ch31-dp1d-1',
        question: 'What two problem characteristics justify using Dynamic Programming instead of divide-and-conquer or greedy?',
        answer: 'Overlapping Subproblems (same states recur repeatedly) and Optimal Substructure (the global optimum builds from optimal solutions to smaller states).',
        explanation: 'Divide-and-conquer handles disjoint subproblems (like Merge Sort), whereas DP caches shared subproblems across a DAG.',
      },
      {
        id: 'rc-ch31-dp1d-2',
        question: 'When can a 1D bottom-up DP table of size n be compressed down to O(1) space?',
        answer: 'Whenever computing `dp[i]` only depends on a fixed constant window of previous states (e.g., `dp[i - 1]` and `dp[i - 2]`).',
        explanation: 'If `dp[i]` must inspect arbitrary prior indices `0 <= j < i` (like Word Break or `O(n^2)` LIS), you must keep the `O(n)` array.',
      },
      {
        id: 'rc-ch31-dp1d-3',
        question: 'Why does initializing a top-down memo array to `0` break Decode Ways on strings like `"06"`?',
        answer: 'Because `0` is a valid answer for invalid prefixes, so `if (memo[i] != 0)` treats computed `0` states as unvisited and re-explores them exponentially.',
        explanation: 'Always initialize memo caches with `-1` or an explicit `null` / `visited` sentinel.',
      },
    ],
    revisionPoints: [
      'Always define the exact English meaning of `dp[i]` before writing transitions or base cases.',
      'Pad string/prefix DP tables with `dp[0]` representing the empty prefix to eliminate special-case boundary logic.',
      'Compress `O(n)` space to `O(1)` whenever transitions only depend on `dp[i - 1]` and `dp[i - 2]`.',
      'Watch out for `"0"` single-digit blocks in Decode Ways and single-element arrays in House Robber II.',
    ],
    exerciseGroups: [],
  }),

  // ============================================================================
  // CHAPTER 32 — 0/1 & UNBOUNDED KNAPSACK
  // ============================================================================
  defineLesson({
    id: 'dsa-ch32-knapsack-dp',
    slug: 'knapsack-dp',
    chapterNumber: 32,
    phaseId: '6',
    orderInChapter: 1,
    title: '0/1 & Unbounded Knapsack',
    subtitle:
      'Master backward vs. forward inner capacity loops in 1D space-optimized knapsack tables, subset sum partitions, target sum reductions, and coin change.',
    type: 'pattern',
    priority: 'core',
    optional: false,
    officialRefUrl: officialAlgoMasterUrl('knapsack-dp'),
    videoIds: [],
    diagramIds: ['diagram-ch32-knapsack-dp'],
    labId: 'dp-table',
    sections: [
      {
        id: 'ch32-knap-intuition',
        numberLabel: '32.1',
        diagramId: 'diagram-ch32-knapsack-dp',
        heading: 'Core Idea: Capacity Loops Determine Reuse vs. Uniqueness',
        paragraphs: [
          'In capacity/budget DP, you have a set of items (weights, costs, or coin denominations) and a target total `W`. For each item `i`, you decide whether to skip it (`dp[i - 1][c]`) or take it (`val[i] + dp[?][c - w[i]]`). That single question mark—whether taking item `i` looks back to row `i - 1` (each item usable at most ONCE: 0/1 Knapsack) or stays on row `i` (unlimited copies allowed: Unbounded Knapsack)—controls everything.',
          'When you compress the 2D table into a single 1D array `dp[0..W]`, the direction of the inner `c` loop enforces that rule automatically! Iterating capacity BACKWARD (`for c = W down to w`) ensures `dp[c - w]` still holds row `i - 1` (0/1 Knapsack). Iterating capacity FORWARD (`for c = w up to W`) lets `dp[c - w]` already include item `i`, allowing unlimited reuse (Unbounded Knapsack).',
        ],
        callouts: [
          {
            kind: 'intuition',
            title: 'One-Line Mental Rule for Loop Order',
            body: '0/1 Knapsack (use once) -> item outer, capacity BACKWARD. Unbounded Combinations (Coin Change II) -> coin outer, capacity FORWARD. Ordered Permutations (Combination Sum IV) -> capacity outer, coin inner.',
          },
        ],
      },
      {
        id: 'ch32-knap-recognize',
        numberLabel: '32.2',
        heading: 'When to Recognize Knapsack & Which Loop Order to Pick',
        paragraphs: [
          'Look for an additive budget, target sum, capacity, or weight constraint over a finite list of elements.',
        ],
        bullets: [
          'Pick a subset summing to `target` or partitioning into equal halves (`Partition Equal Subset Sum`): 0/1 boolean or bitset knapsack (`target = sum / 2`, reject immediately if `sum` is odd).',
          'Assign `+` or `-` signs to reach `target` (`Target Sum`): algebraic transformation `P - N = target` and `P + N = sum` gives `P = (sum + target) / 2`, turning it into counting 0/1 subsets summing to `P`!',
          'Minimum coins to make `amount` (`Coin Change`): Unbounded Knapsack minimizing count (`dp[a] = min(dp[a], 1 + dp[a - coin])`).',
          'Number of unordered coin combinations (`Coin Change II`): `coin` outer loop, `a` forward loop (each coin considered in fixed order prevents counting `[1,2]` and `[2,1]` separately).',
          'Number of ordered sequences summing to `target` (`Combination Sum IV`): `a` outer loop, `num` inner loop (counts `[1,2]` and `[2,1]` distinctly).',
        ],
        table: {
          headers: ['Problem Variant', 'Outer Loop', 'Inner Loop Direction', 'Base Case (`dp[0]`)'],
          rows: [
            ['0/1 Knapsack / Subset Sum', 'Items `i`', 'Capacity `c = W down to w`', '`dp[0] = 0` (or `true` / `1` for count)'],
            ['Unbounded Min Coins', 'Coins or Amount', 'Forward `a = coin .. W`', '`dp[0] = 0`, others `INF`'],
            ['Unbounded Combinations (Order Ignored)', 'Coins `coin`', 'Forward `a = coin .. W`', '`dp[0] = 1`'],
            ['Ordered Permutations (Order Matters)', 'Amount `a = 1 .. W`', 'Items `num`', '`dp[0] = 1`'],
          ],
        },
      },
      {
        id: 'ch32-knap-worked-trace',
        numberLabel: '32.3',
        heading: 'Worked Trace: 0/1 Knapsack Backward Loop vs. Unbounded Forward Trap',
        paragraphs: [
          'Trace 1D 0/1 Knapsack on `weights = [1, 3, 4], values = [15, 20, 30], capacity = 4` (matching our interactive DP Table lab). Watch why stepping backward from `4` down to `w` prevents item 1 (`w=1, v=15`) from counting multiple times.',
        ],
        workedTrace: {
          title: '1D 0/1 Knapsack Backward Capacity Pass (cap = 4)',
          input: 'items = [(w=1,v=15), (w=3,v=20), (w=4,v=30)], W = 4',
          steps: [
            {
              step: 1,
              state: 'init: dp = [0, 0, 0, 0, 0]',
              note: 'Zero value available at all capacities before considering items.',
            },
            {
              step: 2,
              state: 'item 1 (w=1, v=15), c = 4 down to 1 -> dp = [0, 15, 15, 15, 15]',
              note: 'Because c goes downward, dp[c-1] is still 0 when updating dp[c]! (Forward would have given [0,15,30,45,60]).',
            },
            {
              step: 3,
              state: 'item 2 (w=3, v=20), c = 4 down to 3 -> dp[4]=max(15, 20+dp[1])=35, dp[3]=20 -> dp=[0,15,15,20,35]',
              note: 'At c=4, combines item 2 (w=3, v=20) with best 1-unit remainder dp[1]=15 -> 35.',
            },
            {
              step: 4,
              state: 'item 3 (w=4, v=30), c = 4 down to 4 -> dp[4] = max(35, 30 + dp[0]) = 35',
              note: 'Item 3 alone (30) loses to items 1+2 (35); final max knapsack value = 35.',
            },
          ],
        },
        labPresetId: 'knapsack-01',
      },
      {
        id: 'ch32-knap-invariant',
        numberLabel: '32.4',
        heading: 'Why It Works (Row Dependency & Combination Uniqueness)',
        paragraphs: [
          'In the 2D table `dp[i][c]`, 0/1 Knapsack reads `dp[i - 1][c - w]` strictly to the left in the PREVIOUS row. When we overwrite a single 1D array `dp[0..W]` from RIGHT to LEFT (`c = W` down to `w`), every smaller index `c - w < c` has not yet been touched during iteration `i`, so `dp[c - w]` is guaranteed to hold `dp[i - 1][c - w]`!',
          'In Coin Change II (combinations), looping `for coin in coins` OUTSIDE `for a = coin..target` enforces canonical ordering of coin choices: all combinations using coin `1` are finalized before coin `2` is ever allowed, and coin `1` can never appear after coin `2`. That kills duplicate permutations without sorting or sets.',
        ],
        callouts: [
          {
            kind: 'invariant',
            title: '2D-to-1D Compression Safety Proof',
            body: 'Before writing a 1D loop, always draw the cell dependency arrows on paper. Arrows pointing strictly from `(i-1, <= c)` allow backward 1D compression; arrows pointing from `(i, < c)` require forward 1D compression.',
          },
        ],
        table: {
          headers: ['Approach', 'Time Complexity', 'Space Complexity', 'Notes'],
          rows: [
            ['2D 0/1 Knapsack Table', 'O(n * W)', 'O(n * W)', 'Needed if you must reconstruct exact picked items'],
            ['1D Space-Optimized Knapsack', 'O(n * W)', 'O(W)', 'Backward `c` for 0/1; forward `c` for unbounded'],
            ['Target Sum (`P = (sum + target)/2`)', 'O(n * P)', 'O(P)', 'Reject early if `(sum + target)` is odd or `|target| > sum`'],
          ],
        },
      },
      {
        id: 'ch32-knap-mistakes',
        numberLabel: '32.5',
        heading: 'Common Mistakes & Edge Cases',
        paragraphs: [
          'Most knapsack bugs happen around loop direction, sentinel overflow in Min Coin Change, and negative/parity checks in Target Sum.',
        ],
        bullets: [
          'Running the 1D 0/1 capacity loop FORWARD (`for c = w; c <= W; c++`): silently turns 0/1 Knapsack into Unbounded Knapsack by reusing item `i` multiple times!',
          'Using `Integer.MAX_VALUE` in Min Coin Change (`1 + dp[a - coin]`): overflows to `Integer.MIN_VALUE`, making an impossible branch look smaller than valid answers! Always use `amount + 1` as the impossible sentinel.',
          'Target Sum edge cases: `target` can be negative AND `|target| > sum(nums)`, or `sum + target` can be odd, or `nums` can contain zeros (`0` doubles subset count because `+0` and `-0` are two assignments!). Processing `0` inside standard 0/1 subset count (`c` down to `0`) handles zeros automatically!',
          'Partition Equal Subset Sum odd-sum bug: `sum / 2` integer division truncates odd sums (e.g. `11 / 2 = 5`), falsely returning `true`! Check `if (sum % 2 != 0) return false;` first.',
          'Counting combinations vs. permutations: swapping the two `for` loops in Coin Change II changes the answer from combinations (`[1,2]`) to ordered permutations (`[1,2]` and `[2,1]`).',
        ],
        callouts: [
          {
            kind: 'warning',
            title: 'Zero Values in Subset-Sum Counting',
            body: 'In Target Sum, if `nums[i] == 0`, looping `for (int c = P; c >= 0; c--)` adds `dp[c] += dp[c - 0]`, doubling every count cleanly. Stopping at `c >= 1` or skipping zeros loses the `2^zeroCount` multiplier.',
          },
        ],
      },
      {
        id: 'ch32-knap-implementations',
        numberLabel: '32.6',
        heading: 'Reference Implementations (0/1 Knapsack, Target Sum & Coin Change I/II)',
        paragraphs: [
          'Notice how compact the four core knapsack templates are once loop directions and impossible sentinels (`amount + 1`) are locked down.',
        ],
        codeBlocks: {
          java: {
            filename: 'KnapsackPatterns.java',
            note: 'Reference Java implementations: 0/1 Knapsack, Target Sum, Coin Change (min coins), and Coin Change II (combinations).',
            code: `import java.util.Arrays;

public class KnapsackPatterns {
    // 1. 0/1 Knapsack: O(n * W) time, O(W) space (BACKWARD capacity loop)
    public static int knapsack01(int[] weights, int[] values, int capacity) {
        int[] dp = new int[capacity + 1];
        for (int i = 0; i < weights.length; i++) {
            int w = weights[i], v = values[i];
            for (int c = capacity; c >= w; c--) {
                dp[c] = Math.max(dp[c], v + dp[c - w]);
            }
        }
        return dp[capacity];
    }

    // 2. Target Sum (+/- ways): reduced to counting subsets summing to (sum + target) / 2
    public static int findTargetSumWays(int[] nums, int target) {
        int sum = 0;
        for (int x : nums) sum += x;
        if (Math.abs(target) > sum || (sum + target) % 2 != 0) return 0;
        int posSum = (sum + target) / 2;
        int[] dp = new int[posSum + 1];
        dp[0] = 1;
        for (int x : nums) {
            for (int c = posSum; c >= x; c--) {
                dp[c] += dp[c - x];
            }
        }
        return dp[posSum];
    }

    // 3. Coin Change (Minimum Coins, Unbounded): O(coins * amount)
    public static int coinChangeMin(int[] coins, int amount) {
        int inf = amount + 1;
        int[] dp = new int[amount + 1];
        Arrays.fill(dp, inf);
        dp[0] = 0;
        for (int coin : coins) {
            for (int a = coin; a <= amount; a++) {
                dp[a] = Math.min(dp[a], 1 + dp[a - coin]);
            }
        }
        return dp[amount] > amount ? -1 : dp[amount];
    }

    // 4. Coin Change II (Combinations, Unbounded): coin outer, amount FORWARD
    public static int coinChangeCombinations(int amount, int[] coins) {
        int[] dp = new int[amount + 1];
        dp[0] = 1;
        for (int coin : coins) {
            for (int a = coin; a <= amount; a++) {
                dp[a] += dp[a - coin];
            }
        }
        return dp[amount];
    }

    public static void main(String[] args) {
        System.out.println("0/1 Knapsack: " + knapsack01(new int[]{1, 3, 4}, new int[]{15, 20, 30}, 4)); // 35
        System.out.println("Min Coins: " + coinChangeMin(new int[]{1, 2, 5}, 11)); // 3
    }
}`,
          },
          cpp: {
            filename: 'knapsack_patterns.cpp',
            note: 'Reference C++20 0/1 Knapsack, Target Sum, Coin Change, and Coin Change II.',
            code: `#include <algorithm>
#include <cmath>
#include <iostream>
#include <numeric>
#include <vector>

int knapsack01(const std::vector<int>& weights, const std::vector<int>& values, int capacity) {
    std::vector<int> dp(capacity + 1, 0);
    for (size_t i = 0; i < weights.size(); ++i) {
        for (int c = capacity; c >= weights[i]; --c) {
            dp[c] = std::max(dp[c], values[i] + dp[c - weights[i]]);
        }
    }
    return dp[capacity];
}

int findTargetSumWays(const std::vector<int>& nums, int target) {
    int sum = std::accumulate(nums.begin(), nums.end(), 0);
    if (std::abs(target) > sum || (sum + target) % 2 != 0) return 0;
    int posSum = (sum + target) / 2;
    std::vector<int> dp(posSum + 1, 0);
    dp[0] = 1;
    for (int x : nums) {
        for (int c = posSum; c >= x; --c) {
            dp[c] += dp[c - x];
        }
    }
    return dp[posSum];
}

int coinChangeMin(const std::vector<int>& coins, int amount) {
    int inf = amount + 1;
    std::vector<int> dp(amount + 1, inf);
    dp[0] = 0;
    for (int coin : coins) {
        for (int a = coin; a <= amount; ++a) {
            dp[a] = std::min(dp[a], 1 + dp[a - coin]);
        }
    }
    return dp[amount] > amount ? -1 : dp[amount];
}

int main() {
    std::cout << knapsack01({1, 3, 4}, {15, 20, 30}, 4) << "\\n"; // 35
    std::cout << coinChangeMin({1, 2, 5}, 11) << "\\n";          // 3
}`,
          },
          python: {
            filename: 'knapsack_patterns.py',
            note: 'Concise Python knapsack implementations.',
            code: `def knapsack_01(weights: list[int], values: list[int], capacity: int) -> int:
    dp = [0] * (capacity + 1)
    for w, v in zip(weights, values):
        for c in range(capacity, w - 1, -1):
            dp[c] = max(dp[c], v + dp[c - w])
    return dp[capacity]


def find_target_sum_ways(nums: list[int], target: int) -> int:
    total = sum(nums)
    if abs(target) > total or (total + target) % 2 != 0:
        return 0
    pos = (total + target) // 2
    dp = [0] * (pos + 1)
    dp[0] = 1
    for x in nums:
        for c in range(pos, x - 1, -1):
            dp[c] += dp[c - x]
    return dp[pos]


def coin_change_min(coins: list[int], amount: int) -> int:
    inf = amount + 1
    dp = [inf] * (amount + 1)
    dp[0] = 0
    for coin in coins:
        for a in range(coin, amount + 1):
            dp[a] = min(dp[a], 1 + dp[a - coin])
    return -1 if dp[amount] > amount else dp[amount]`,
          },
        },
      },
    ],
    recallQuestions: [
      {
        id: 'rc-ch32-knap-1',
        question: 'In 1D space-optimized 0/1 Knapsack, why MUST the inner capacity loop iterate backward (`capacity` down to `w`)?',
        answer: 'Iterating backward ensures `dp[c - w]` still holds the previous item’s row (`i - 1`), preventing the current item from being added multiple times.',
        explanation: 'A forward loop overwrites smaller capacities first, turning 0/1 Knapsack into Unbounded Knapsack.',
      },
      {
        id: 'rc-ch32-knap-2',
        question: 'What separates Coin Change II (combinations) from Combination Sum IV (permutations) in code?',
        answer: 'Coin Change II loops `coins` outer and `amount` inner (enforcing canonical coin order); Combination Sum IV loops `amount` outer and `nums` inner.',
        explanation: 'Coin-outer never revisits earlier coins after later ones, collapsing `[1, 2]` and `[2, 1]` into one combination.',
      },
      {
        id: 'rc-ch32-knap-3',
        question: 'How does Target Sum reduce to Subset Sum, and what two guard checks prevent wrong answers?',
        answer: 'Splitting elements into `+` (`P`) and `-` (`N`) gives `P = (sum + target) / 2`; guard that `abs(target) <= sum` and `(sum + target)` is even.',
        explanation: 'If `(sum + target)` is odd or `abs(target) > sum`, zero valid sign assignments exist.',
      },
    ],
    revisionPoints: [
      '0/1 Knapsack (use <= 1 time): outer `item`, inner `capacity` BACKWARD (`W` down to `w`).',
      'Unbounded Knapsack combinations: outer `coin`, inner `amount` FORWARD (`coin` up to `W`).',
      'Ordered sum permutations: outer `amount`, inner `nums`.',
      'Use `amount + 1` instead of `Integer.MAX_VALUE` in Min Coin Change so `1 + dp[a - coin]` never overflows.',
    ],
    exerciseGroups: [],
  }),

  // ============================================================================
  // CHAPTER 33 — STATE MACHINE DP
  // ============================================================================
  defineLesson({
    id: 'dsa-ch33-state-machine-dp',
    slug: 'state-machine-dp',
    chapterNumber: 33,
    phaseId: '6',
    orderInChapter: 1,
    title: 'State Machine DP',
    subtitle:
      'Model complex temporal constraints such as cooldowns, transaction fees, and finite action caps explicitly as transitions across a small finite-state automaton.',
    type: 'pattern',
    priority: 'core',
    optional: false,
    officialRefUrl: officialAlgoMasterUrl('state-machine-dp'),
    videoIds: [],
    diagramIds: ['diagram-ch33-state-machine-dp'],
    labId: 'dp-table',
    sections: [
      {
        id: 'ch33-sm-intuition',
        numberLabel: '33.1',
        diagramId: 'diagram-ch33-state-machine-dp',
        heading: 'Core Idea: Turn Implicit Rules Into Explicit State Nodes',
        paragraphs: [
          'Suppose you want to maximize profit trading a stock over days `0..n-1` with a 1-day cooldown after selling (Best Time to Buy and Sell Stock with Cooldown). Writing a single `dp[i]` fails because whether you are allowed to BUY on day `i` depends on whether you are currently holding a share OR just sold on day `i - 1`!',
          'State Machine DP solves this cleanly by drawing a Finite State Automaton where each day transitions between explicit modes: `hold` (currently holding a share), `sold` (just sold today, forced into cooldown tomorrow), and `rest` (not holding and NOT cooling down, free to buy tomorrow). Once you draw the directed transition arrows between those states, every equation drops straight out of `max` over incoming arrows.',
        ],
        callouts: [
          {
            kind: 'intuition',
            title: 'Never Mix Past-Day Rules Into a Single Scalar',
            body: 'Whenever "what I can do at step i depends on my status after step i - 1" (holding vs. flat, cooldown vs. ready, even vs. odd flips), split `dp[i]` into one variable per status mode.',
          },
        ],
      },
      {
        id: 'ch33-sm-recognize',
        numberLabel: '33.2',
        heading: 'When to Recognize State Machine DP',
        paragraphs: [
          'Reach for State Machine DP whenever actions toggle between a small constant set of statuses (`k <= 4`) across a linear timeline.',
        ],
        bullets: [
          'Stock Buy/Sell with Cooldown: 3 states (`hold`, `sold`, `rest`).',
          'Stock Buy/Sell with Transaction Fee: 2 states (`hold`, `cash`), paying `fee` either on buy or on sell.',
          'At Most `K` Stock Transactions (`Best Time to Buy and Sell Stock III/IV`): `2K` states `buy[1..k]` and `sell[1..k]` (compress to unlimited transactions if `k >= n / 2`).',
          'Minimum Swaps / Alternating Costs / Paint House: previous step choice (`red/green/blue`, `swapped/unswapped`, `increasing/decreasing`) defines `2` or `3` explicit state registers.',
        ],
        table: {
          headers: ['Variant', 'States Tracked on Day `i`', 'Transitions', 'Space'],
          rows: [
            ['Stock with Cooldown', '`hold`, `sold`, `rest`', '`hold=max(hold, rest-p)`, `sold=hold+p`, `rest=max(rest, sold)`', 'O(1)'],
            ['Stock with Fee', '`hold`, `cash`', '`hold=max(hold, cash-p)`, `cash=max(cash, hold+p-fee)`', 'O(1)'],
            ['Stock At Most K Trades', '`buy[t]`, `sell[t]` (`1..K`)', '`buy[t]=max(buy[t], sell[t-1]-p)`, `sell[t]=max(sell[t], buy[t]+p)`', 'O(K)'],
          ],
        },
      },
      {
        id: 'ch33-sm-worked-trace',
        numberLabel: '33.3',
        heading: 'Worked Trace: Stock with Cooldown on [1, 2, 3, 0, 2]',
        paragraphs: [
          'Step through `prices = [1, 2, 3, 0, 2]` tracking `(hold, sold, rest)` using previous day values `(prevHold, prevSold, prevRest)`.',
        ],
        workedTrace: {
          title: 'Stock Buy & Sell with 1-Day Cooldown',
          input: 'prices = [1, 2, 3, 0, 2]',
          steps: [
            {
              step: 1,
              state: 'day 0 (p=1): hold = -1, sold = -INF, rest = 0',
              note: 'Cannot have sold on day 0; buying costs 1 (`hold=-1`), resting yields 0.',
            },
            {
              step: 2,
              state: 'day 1 (p=2): hold = max(-1, 0-2) = -1, sold = -1 + 2 = 1, rest = max(0, -INF) = 0',
              note: 'Keep holding from day 0 (-1), or sell today (+1 profit).',
            },
            {
              step: 3,
              state: 'day 2 (p=3): hold = max(-1, 0-3) = -1, sold = -1 + 3 = 2, rest = max(0, 1) = 1',
              note: 'Selling today gives +2 profit; resting inherits yesterday’s sold=1 into cooldown.',
            },
            {
              step: 4,
              state: 'day 3 (p=0): hold = max(-1, 1-0) = 1, sold = -1 + 0 = -1, rest = max(1, 2) = 2',
              note: 'Buy after rest=1 gives hold=1! Yesterday’s sold=2 enters rest=2 (cooldown finished after day 3).',
            },
            {
              step: 5,
              state: 'day 4 (p=2): hold = max(1, 2-2) = 1, sold = 1 + 2 = 3, rest = max(2, -1) = 2',
              note: 'Sell on day 4 for total max profit = max(sold, rest) = max(3, 2) = 3 (Buy@1, Sell@2, Cooldown@3, Buy@0, Sell@2).',
            },
          ],
        },
        labPresetId: 'knapsack-01',
      },
      {
        id: 'ch33-sm-invariant',
        numberLabel: '33.4',
        heading: 'Why It Works (Simultaneous Synchronous Transitions)',
        paragraphs: [
          'Every transition on day `i` MUST read the state values from day `i - 1` simultaneously rather than mixing partially updated day-`i` variables. Because `rest` only accepts transitions from `prevRest` or `prevSold`, and `hold` only buys from `prevRest - price`, it is structurally impossible to buy on the day immediately following `sold`.',
          'At the end of day `n - 1`, holding an unsold stock can never beat selling or resting (assuming non-negative prices, or simply because you paid money to buy it), so `Math.max(sold, rest)` is always the exact global optimum.',
        ],
        callouts: [
          {
            kind: 'invariant',
            title: 'Snapshot Previous States Before Overwriting',
            body: 'If you overwrite `hold` before computing `sold = hold + price`, you accidentally allow buying and selling on the same day—or skip the cooldown check! Store `prevHold`, `prevSold`, `prevRest` before assigning.',
          },
        ],
        table: {
          headers: ['Problem', 'Time Complexity', 'Space Complexity', 'Notes'],
          rows: [
            ['Stock with Cooldown', 'O(n)', 'O(1)', '3 explicit scalar states (`hold, sold, rest`)'],
            ['Stock with Transaction Fee', 'O(n)', 'O(1)', '2 states; deduct `fee` once per round-trip (on sell or buy)'],
            ['Stock At Most K Transactions', 'O(n * min(K, n))', 'O(min(K, n))', 'When `K >= n / 2`, degenerate to unlimited greedy sum'],
          ],
        },
      },
      {
        id: 'ch33-sm-mistakes',
        numberLabel: '33.5',
        heading: 'Common Mistakes & Edge Cases',
        paragraphs: [
          'State machine bugs come from initializing impossible states to `0` instead of `-INF` or mutating state variables in-place without saving `prev` values.',
        ],
        bullets: [
          'Initializing `hold = 0` instead of `-prices[0]` or `-INF`: makes the DP pretend you started day 0 already holding a free share, adding phantom profit!',
          'Overwriting `hold` or `cash` in-place before the partner transition reads the old value (`hold` and `sold` on day `i` both depend on day `i - 1`).',
          'Subtracting `fee` twice (both on buy AND on sell) in Stock with Transaction Fee—only subtract `fee` once per completed trade.',
          'Overflowing `hold - fee` when `hold = Integer.MIN_VALUE`: initialize unreachable states with `Integer.MIN_VALUE / 2` (or `-1_000_000_000`) instead of `Integer.MIN_VALUE`.',
          'Empty or 1-element `prices` array: zero transactions can complete on 0 or 1 days, so profit is `0`.',
        ],
        callouts: [
          {
            kind: 'warning',
            title: 'Beware Integer.MIN_VALUE - fee Underflow',
            body: 'Never initialize `hold = Integer.MIN_VALUE` if transitions add or subtract negative offsets (`hold - fee` or `hold + price`). Use `Integer.MIN_VALUE / 2` or initialize directly from `day 0` (`hold = -prices[0]`).',
          },
        ],
      },
      {
        id: 'ch33-sm-implementations',
        numberLabel: '33.6',
        heading: 'Reference Implementations (Cooldown, Transaction Fee & At Most K Trades)',
        paragraphs: [
          'Observe how capturing `prevHold`, `prevSold`, and `prevRest` keeps all state machine updates crisp, readable, and O(1) space.',
        ],
        codeBlocks: {
          java: {
            filename: 'StateMachineDp.java',
            note: 'Reference Java implementations for Cooldown, Transaction Fee, and At Most K Transactions.',
            code: `import java.util.Arrays;

public class StateMachineDp {
    // 1. Stock with 1-Day Cooldown: O(n) time, O(1) space
    public static int maxProfitCooldown(int[] prices) {
        if (prices.length <= 1) return 0;
        int hold = -prices[0];
        int sold = Integer.MIN_VALUE / 2;
        int rest = 0;
        for (int i = 1; i < prices.length; i++) {
            int prevHold = hold, prevSold = sold, prevRest = rest;
            hold = Math.max(prevHold, prevRest - prices[i]);
            sold = prevHold + prices[i];
            rest = Math.max(prevRest, prevSold);
        }
        return Math.max(sold, rest);
    }

    // 2. Stock with Transaction Fee: O(n) time, O(1) space
    public static int maxProfitWithFee(int[] prices, int fee) {
        if (prices.length <= 1) return 0;
        int hold = -prices[0];
        int cash = 0;
        for (int i = 1; i < prices.length; i++) {
            int prevHold = hold, prevCash = cash;
            hold = Math.max(prevHold, prevCash - prices[i]);
            cash = Math.max(prevCash, prevHold + prices[i] - fee);
        }
        return cash;
    }

    // 3. Stock with At Most K Transactions: O(n * min(k, n/2)) time
    public static int maxProfitK(int k, int[] prices) {
        int n = prices.length;
        if (n <= 1 || k == 0) return 0;
        if (k >= n / 2) {
            int ans = 0;
            for (int i = 1; i < n; i++) ans += Math.max(0, prices[i] - prices[i - 1]);
            return ans;
        }
        int[] buy = new int[k + 1];
        int[] sell = new int[k + 1];
        Arrays.fill(buy, -prices[0]);
        for (int i = 1; i < n; i++) {
            for (int t = 1; t <= k; t++) {
                buy[t] = Math.max(buy[t], sell[t - 1] - prices[i]);
                sell[t] = Math.max(sell[t], buy[t] + prices[i]);
            }
        }
        return sell[k];
    }

    public static void main(String[] args) {
        System.out.println("Cooldown: " + maxProfitCooldown(new int[]{1, 2, 3, 0, 2})); // 3
        System.out.println("With Fee: " + maxProfitWithFee(new int[]{1, 3, 2, 8, 4, 9}, 2)); // 8
    }
}`,
          },
          cpp: {
            filename: 'state_machine_dp.cpp',
            note: 'Reference C++20 State Machine DP implementations.',
            code: `#include <algorithm>
#include <iostream>
#include <vector>

int maxProfitCooldown(const std::vector<int>& prices) {
    if (prices.size() <= 1) return 0;
    int hold = -prices[0], sold = -1e9, rest = 0;
    for (size_t i = 1; i < prices.size(); ++i) {
        int pHold = hold, pSold = sold, pRest = rest;
        hold = std::max(pHold, pRest - prices[i]);
        sold = pHold + prices[i];
        rest = std::max(pRest, pSold);
    }
    return std::max(sold, rest);
}

int maxProfitWithFee(const std::vector<int>& prices, int fee) {
    if (prices.size() <= 1) return 0;
    int hold = -prices[0], cash = 0;
    for (size_t i = 1; i < prices.size(); ++i) {
        int pHold = hold, pCash = cash;
        hold = std::max(pHold, pCash - prices[i]);
        cash = std::max(pCash, pHold + prices[i] - fee);
    }
    return cash;
}

int main() {
    std::cout << maxProfitCooldown({1, 2, 3, 0, 2}) << "\\n";       // 3
    std::cout << maxProfitWithFee({1, 3, 2, 8, 4, 9}, 2) << "\\n"; // 8
}`,
          },
          python: {
            filename: 'state_machine_dp.py',
            note: 'Concise Python tuple-unpacking synchronous state transitions.',
            code: `def max_profit_cooldown(prices: list[int]) -> int:
    if len(prices) <= 1:
        return 0
    hold, sold, rest = -prices[0], -(10**9), 0
    for price in prices[1:]:
        hold, sold, rest = (
            max(hold, rest - price),
            hold + price,
            max(rest, sold),
        )
    return max(sold, rest)


def max_profit_with_fee(prices: list[int], fee: int) -> int:
    if len(prices) <= 1:
        return 0
    hold, cash = -prices[0], 0
    for price in prices[1:]:
        hold, cash = max(hold, cash - price), max(cash, hold + price - fee)
    return cash`,
          },
        },
      },
    ],
    recallQuestions: [
      {
        id: 'rc-ch33-sm-1',
        question: 'In Stock Buy/Sell with Cooldown, why do we split "not holding" into TWO states (`sold` and `rest`)?',
        answer: '`sold` means you sold today and MUST wait tomorrow, whereas `rest` means you are idle with no cooldown and are free to buy tomorrow (`rest - price`).',
        explanation: 'Collapsing both into one state would lose track of whether a buy is legally permitted on the next day.',
      },
      {
        id: 'rc-ch33-sm-2',
        question: 'Why must `hold`, `sold`, and `rest` read from `prevHold`, `prevSold`, and `prevRest` rather than overwriting directly?',
        answer: 'Updating `hold` before computing `sold = hold + price` would let a buy on day `i` immediately convert to `sold` on the same day.',
        explanation: 'All transitions from day `i - 1` to day `i` happen synchronously from the previous day’s snapshot.',
      },
      {
        id: 'rc-ch33-sm-3',
        question: 'In At Most K Transactions, when can you bypass O(n * K) DP completely and return O(n) greedy?',
        answer: 'Whenever `K >= n / 2`, because each complete buy-sell round trip spans at least 2 distinct days, making the transaction cap non-binding.',
        explanation: 'When `K >= n / 2`, simply sum every positive step `max(0, prices[i] - prices[i - 1])`.',
      },
    ],
    revisionPoints: [
      'Draw the finite state diagram first (`hold`, `sold`, `rest`) and read each state’s update straight from its incoming edges.',
      'Always snapshot `prev*` values (or tuple-assign in Python) so same-day chaining cannot occur.',
      'Initialize unreachable `hold`/`sold` day-0 states to `-prices[0]` and `-INF` (never `0` for `hold`!).',
      'Collapse `K >= n / 2` in k-transaction stock problems to the greedy positive-deltas sum in `O(n)` time and `O(1)` space.',
    ],
    exerciseGroups: [],
  }),

  // ============================================================================
  // CHAPTER 34 — LONGEST INCREASING SUBSEQUENCE (LIS)
  // ============================================================================
  defineLesson({
    id: 'dsa-ch34-lis-dp',
    slug: 'lis-dp',
    chapterNumber: 34,
    phaseId: '6',
    orderInChapter: 1,
    title: 'Longest Increasing Subsequence (LIS)',
    subtitle:
      'Compare O(n^2) predecessor DP with O(n log n) Patience Sorting `tails` binary search, reconstruct sequences, and solve 2D Russian Doll Envelopes.',
    type: 'pattern',
    priority: 'core',
    optional: false,
    officialRefUrl: officialAlgoMasterUrl('lis-dp'),
    videoIds: [],
    diagramIds: ['diagram-ch34-lis-dp'],
    labId: 'dp-table',
    sections: [
      {
        id: 'ch34-lis-intuition',
        numberLabel: '34.1',
        diagramId: 'diagram-ch34-lis-dp',
        heading: 'Core Idea: Ending-Value DP vs. Optimal Minimum Tails',
        paragraphs: [
          'The Longest Increasing Subsequence (LIS) asks for the longest (not necessarily contiguous) subsequence of `nums` whose elements strictly increase. The natural `O(n^2)` DP defines `dp[i]` as the length of the LIS ENDING AT index `i`, checking every `j < i` with `nums[j] < nums[i]` so `dp[i] = max(dp[i], dp[j] + 1)`.',
          'To break the `O(n^2)` barrier down to `O(n log n)`, flip what you store! Instead of indexing by array position `i`, maintain a strictly sorted array `tails` where `tails[L]` holds the **smallest possible ending value** among all valid increasing subsequences of length `L + 1` seen so far. Because `tails` stays strictly sorted, binary search (`lower_bound`) finds the first index `pos` with `tails[pos] >= x` in `O(log n)` time and either replaces `tails[pos] = x` (sharpening that length’s tail) or appends `x` to extend the longest sequence!',
        ],
        callouts: [
          {
            kind: 'intuition',
            title: 'Why Smaller Tail Values Always Win',
            body: 'If two increasing subsequences both have length 3—one ending in 9 and another ending in 3—any future element larger than 9 is also larger than 3, while values like 5 can ONLY extend the tail 3. Replacing 9 with 3 is strictly better!',
          },
        ],
      },
      {
        id: 'ch34-lis-recognize',
        numberLabel: '34.2',
        heading: 'When to Recognize LIS & Variant Nuances',
        paragraphs: [
          'Reach for LIS whenever items must form an ordered chain respecting indices (or a 2D dominance order after sorting).',
        ],
        bullets: [
          'Length only with large `n <= 10^5`: Patience Sorting `tails` + binary search in `O(n log n)`.',
          'Count how many distinct LIS achieve max length (`Number of Longest Increasing Subsequence`), or weighted/divisible pairs (`Largest Divisible Subset`, `Longest String Chain`): use `O(n^2)` DP tracking both `len[i]` and `count[i]` / `parent[i]`.',
          'Strict (`<`) vs. Non-Decreasing (`<=`): for strictly increasing, binary-search the first `tails[pos] >= x` (`lower_bound`); for non-decreasing, search the first `tails[pos] > x` (`upper_bound`).',
          '2D Nesting (`Russian Doll Envelopes`): sort by `width` ASCENDING and `height` DESCENDING on equal widths, then run 1D LIS on `height`!',
        ],
        table: {
          headers: ['Problem Variant', 'Order / Binary Search Condition', 'Time', 'Space'],
          rows: [
            ['Strictly Increasing LIS (length)', 'First `tails[pos] >= x` (`lower_bound`)', 'O(n log n)', 'O(n)'],
            ['Non-Decreasing LNDS (length)', 'First `tails[pos] > x` (`upper_bound`)', 'O(n log n)', 'O(n)'],
            ['Count of Longest LIS / Path DP', '`O(n^2)` `len[i]` + `cnt[i]`', 'O(n^2)', 'O(n)'],
            ['Russian Doll Envelopes', 'Sort `(w asc, h desc)`, then LIS on `h`', 'O(n log n)', 'O(n)'],
          ],
        },
      },
      {
        id: 'ch34-lis-worked-trace',
        numberLabel: '34.3',
        heading: 'Worked Trace: Patience Sorting Tails on [10, 9, 2, 5, 3, 7, 101, 18]',
        paragraphs: [
          'Step through `nums = [10, 9, 2, 5, 3, 7, 101, 18]` watching `tails` shrink existing tails via lower-bound replacement or extend when `x` exceeds all current tails.',
        ],
        workedTrace: {
          title: 'Patience Sorting Binary Search LIS',
          input: 'nums = [10, 9, 2, 5, 3, 7, 101, 18]',
          steps: [
            {
              step: 1,
              state: '10 -> tails = [10]; 9 -> replace idx 0 -> [9]; 2 -> replace idx 0 -> [2]',
              note: '9 and 2 each replace the single length-1 tail, improving future extendability.',
            },
            {
              step: 2,
              state: '5 (> 2) -> append -> tails = [2, 5]',
              note: '5 exceeds tails.back(), extending max length to 2.',
            },
            {
              step: 3,
              state: '3 -> lower_bound(3) = idx 1 -> tails = [2, 3]',
              note: 'Replaces 5 at index 1 so length-2 LIS now ends as small as 3.',
            },
            {
              step: 4,
              state: '7 -> append -> [2, 3, 7]; 101 -> append -> [2, 3, 7, 101]',
              note: 'Max length grows to 3, then 4.',
            },
            {
              step: 5,
              state: '18 -> lower_bound(18) = idx 3 -> tails = [2, 3, 7, 18] (answer = 4)',
              note: 'Final length is tails.size() = 4.',
            },
          ],
        },
        labPresetId: 'knapsack-01',
      },
      {
        id: 'ch34-lis-invariant',
        numberLabel: '34.4',
        heading: 'Why It Works (Sorted Tails & Envelope Tie-Break Proof)',
        paragraphs: [
          'Why is `tails` always strictly increasing? Every length-`(L + 1)` subsequence ends by appending an element strictly greater than the ending of a length-`L` subsequence (`tails[L - 1] < tails[L]`). Because `tails[L]` stores the minimum such ending, `tails[0] < tails[1] < ...` holds inductively—making binary search always valid!',
          'In Russian Doll Envelopes, why sort equal widths with `height` DESCENDING? Suppose `(5, 4)` and `(5, 6)` share `width = 5`. If sorted ascending (`[4, 6]`), LIS on heights would chain `4 -> 6` even though widths are equal (`5 == 5`, illegal!). Sorting descending (`[6, 4]`) forces `4` to replace `6` in `tails` rather than extending it—guaranteeing at most ONE envelope of any given width enters an increasing height subsequence!',
        ],
        callouts: [
          {
            kind: 'invariant',
            title: '`tails` Holds Length, Not Necessarily the Actual Subsequence',
            body: 'On `[2, 5, 1]`, `tails` ends as `[1, 5]` (length 2 is right, even though `1` appeared AFTER `5`!). To reconstruct an actual LIS in `O(n log n)`, store `tailIdx[L]` + `parent[i]` pointers alongside `tails`.',
          },
        ],
        table: {
          headers: ['Algorithm', 'Time Complexity', 'Space Complexity', 'Reconstructs Sequence?'],
          rows: [
            ['Bottom-Up `dp[i]`', 'O(n^2)', 'O(n)', 'Yes (track `prev[i]`)'],
            ['Patience Sorting `tails`', 'O(n log n)', 'O(n)', 'With extra `tailIndices` + `prev` array'],
            ['Segment Tree / BIT Coordinate Compression', 'O(n log n)', 'O(n)', 'Also supports max-sum LIS easily!'],
          ],
        },
      },
      {
        id: 'ch34-lis-mistakes',
        numberLabel: '34.5',
        heading: 'Common Mistakes & Edge Cases',
        paragraphs: [
          'Returning `dp[n - 1]` instead of `max(dp)` in `O(n^2)` DP, mixing up strict vs. non-strict binary search, and forgetting descending height tie-breaking in Russian Doll Envelopes are the classic pitfalls.',
        ],
        bullets: [
          'Returning `dp[n - 1]` in `O(n^2)` LIS: `dp[i]` means LIS ENDING AT `i`, NOT prefix `[0..i]`. The longest subsequence can end anywhere! Always return `max(dp[0..n-1])`.',
          'Returning `tails` directly as the actual subsequence: `tails` optimizes minimum end values for length computation, overwriting earlier tails out of index order.',
          'Using `<` instead of `<=` in binary search for strictly increasing LIS: equal values (`[2, 2]`) MUST overwrite `tails[0]` (`tails[mid] >= x`), NOT append (`[2, 2]`).',
          'Sorting Russian Doll Envelopes with `(w asc, h asc)`: allows same-width envelopes to chain illegally; always use `(w asc, h desc)`.',
          'Empty input `nums = []`: guard `if (nums.length == 0) return 0;`.',
        ],
        callouts: [
          {
            kind: 'warning',
            title: 'Answer Is max(dp), Never dp[n - 1]',
            body: 'On `[10, 9, 2, 5, 3, 7, 101, 18]`, `dp[n - 1]` happens to be 4, but on `[1, 2, 3, 0]`, `dp[3]` is `1` while the global max is `3`!',
          },
        ],
      },
      {
        id: 'ch34-lis-implementations',
        numberLabel: '34.6',
        heading: 'Reference Implementations (O(n log n) LIS, O(n^2) DP & Russian Doll Envelopes)',
        paragraphs: [
          'Compare the `O(n log n)` binary-search `tails` engine alongside `O(n^2)` DP and the 2D envelope reduction.',
        ],
        codeBlocks: {
          java: {
            filename: 'LisPatterns.java',
            note: 'Reference Java O(n log n) LIS, O(n^2) DP, and Russian Doll Envelopes.',
            code: `import java.util.Arrays;

public class LisPatterns {
    // 1. O(n log n) Patience Sorting LIS
    public static int lengthOfLis(int[] nums) {
        int[] tails = new int[nums.length];
        int size = 0;
        for (int x : nums) {
            int lo = 0, hi = size;
            while (lo < hi) {
                int mid = lo + (hi - lo) / 2;
                if (tails[mid] < x) lo = mid + 1;
                else hi = mid;
            }
            tails[lo] = x;
            if (lo == size) size++;
        }
        return size;
    }

    // 2. O(n^2) Predecessor DP (easily extensible to counts / paths)
    public static int lengthOfLisQuadratic(int[] nums) {
        if (nums.length == 0) return 0;
        int[] dp = new int[nums.length];
        Arrays.fill(dp, 1);
        int best = 1;
        for (int i = 1; i < nums.length; i++) {
            for (int j = 0; j < i; j++) {
                if (nums[j] < nums[i]) {
                    dp[i] = Math.max(dp[i], dp[j] + 1);
                }
            }
            best = Math.max(best, dp[i]);
        }
        return best;
    }

    // 3. Russian Doll Envelopes: sort (w asc, h desc) then 1D LIS on heights
    public static int maxEnvelopes(int[][] envelopes) {
        Arrays.sort(envelopes, (a, b) -> a[0] != b[0] ? Integer.compare(a[0], b[0])
                                                      : Integer.compare(b[1], a[1]));
        int[] heights = new int[envelopes.length];
        for (int i = 0; i < envelopes.length; i++) heights[i] = envelopes[i][1];
        return lengthOfLis(heights);
    }

    public static void main(String[] args) {
        System.out.println("LIS: " + lengthOfLis(new int[]{10, 9, 2, 5, 3, 7, 101, 18})); // 4
        System.out.println("Envelopes: " + maxEnvelopes(new int[][]{{5,4},{6,4},{6,7},{2,3}})); // 3
    }
}`,
          },
          cpp: {
            filename: 'lis_patterns.cpp',
            note: 'Reference C++20 lower_bound LIS and Russian Doll Envelopes.',
            code: `#include <algorithm>
#include <iostream>
#include <vector>

int lengthOfLis(const std::vector<int>& nums) {
    std::vector<int> tails;
    for (int x : nums) {
        auto it = std::lower_bound(tails.begin(), tails.end(), x);
        if (it == tails.end()) tails.push_back(x);
        else *it = x;
    }
    return static_cast<int>(tails.size());
}

int maxEnvelopes(std::vector<std::vector<int>> envelopes) {
    std::sort(envelopes.begin(), envelopes.end(), [](const auto& a, const auto& b) {
        return a[0] != b[0] ? a[0] < b[0] : a[1] > b[1];
    });
    std::vector<int> heights;
    heights.reserve(envelopes.size());
    for (const auto& env : envelopes) heights.push_back(env[1]);
    return lengthOfLis(heights);
}

int main() {
    std::cout << lengthOfLis({10, 9, 2, 5, 3, 7, 101, 18}) << "\\n"; // 4
    std::cout << maxEnvelopes({{5,4},{6,4},{6,7},{2,3}}) << "\\n";     // 3
}`,
          },
          python: {
            filename: 'lis_patterns.py',
            note: 'Concise Python bisect_left LIS and Russian Doll Envelopes.',
            code: `from bisect import bisect_left


def length_of_lis(nums: list[int]) -> int:
    tails: list[int] = []
    for x in nums:
        pos = bisect_left(tails, x)
        if pos == len(tails):
            tails.append(x)
        else:
            tails[pos] = x
    return len(tails)


def max_envelopes(envelopes: list[list[int]]) -> int:
    envelopes.sort(key=lambda e: (e[0], -e[1]))
    return length_of_lis([h for _, h in envelopes])`,
          },
        },
      },
    ],
    recallQuestions: [
      {
        id: 'rc-ch34-lis-1',
        question: 'What does `tails[k]` represent in O(n log n) Patience Sorting LIS?',
        answer: 'The smallest possible ending value among all strictly increasing subsequences of length `k + 1` discovered so far.',
        explanation: 'Maintaining minimum endings makes `tails` strictly sorted so binary search finds the insertion point in `O(log n)`.',
      },
      {
        id: 'rc-ch34-lis-2',
        question: 'Why must Russian Doll Envelopes sort equal widths with height DESCENDING before running LIS on heights?',
        answer: 'Descending heights ensure that two envelopes with equal width (`[5, 6]` then `[5, 4]`) replace rather than extend each other, preventing illegal nesting.',
        explanation: 'Sorting ascending would let `[5, 4]` and `[5, 6]` both enter `tails` despite sharing identical width `5`.',
      },
      {
        id: 'rc-ch34-lis-3',
        question: 'How do you switch `O(n log n)` LIS from strictly increasing (`<`) to non-decreasing (`<=`)?',
        answer: 'Replace `lower_bound` / `bisect_left` (first `>= x`) with `upper_bound` / `bisect_right` (first `> x`).',
        explanation: 'Using `upper_bound` appends equal values after existing equals instead of overwriting them.',
      },
    ],
    revisionPoints: [
      '`tails` gives exact LIS length in `O(n log n)`, though `tails` itself may not equal an actual subsequence without parent pointers.',
      'Use `lower_bound` (`>= x`) for strictly increasing and `upper_bound` (`> x`) for non-decreasing subsequences.',
      'Use `O(n^2)` DP when counting LIS ways (`cnt[i]`) or when transitions depend on divisibility/custom weights.',
      'For 2D Russian Doll Envelopes, sort `(width ASC, height DESC)` and run 1D LIS on `height`.',
    ],
    exerciseGroups: [],
  }),

  // ============================================================================
  // CHAPTER 35 — STRING DP
  // ============================================================================
  defineLesson({
    id: 'dsa-ch35-string-dp',
    slug: 'string-dp',
    chapterNumber: 35,
    phaseId: '6',
    orderInChapter: 1,
    title: 'String DP (2D Prefix Alignment & Compression)',
    subtitle:
      'Align two strings via (m + 1) x (n + 1) prefix tables for LCS, Edit Distance, Distinct Subsequences, Interleaving String, and Longest Palindromic Subsequence.',
    type: 'pattern',
    priority: 'core',
    optional: false,
    officialRefUrl: officialAlgoMasterUrl('string-dp'),
    videoIds: [],
    diagramIds: ['diagram-ch35-string-dp'],
    labId: 'dp-table',
    sections: [
      {
        id: 'ch35-str-intuition',
        numberLabel: '35.1',
        heading: 'Core Idea: Prefix-by-Prefix Alignment on a 2D Table',
        paragraphs: [
          'Two-sequence String DP aligns prefixes `s1[0..i-1]` and `s2[0..j-1]` in a `(m + 1) x (n + 1)` matrix where row `0` and column `0` represent empty prefixes `""`. At cell `(i, j)`, comparing the final characters `s1[i - 1]` and `s2[j - 1]` splits into a diagonal step `(i - 1, j - 1)` when characters match or align, versus dropping/inserting a character from top `(i - 1, j)` or left `(i, j - 1)`.',
          'Almost every classic two-string problem—Longest Common Subsequence (LCS), Edit Distance (Levenshtein), Distinct Subsequences, Shortest Common Supersequence, and Interleaving String—is a specialization of those same three neighbors `(i-1, j-1)`, `(i-1, j)`, and `(i, j-1)`. Even Longest Palindromic Subsequence reduces directly to `LCS(s, reverse(s))`!',
        ],
        callouts: [
          {
            kind: 'intuition',
            title: 'Why 1-Indexed `(m + 1) x (n + 1)` Tables Eliminate Edge Checks',
            body: 'Reserving row 0 and col 0 for empty strings lets you pre-fill exact boundary costs (such as `dp[i][0] = i` deletions in Edit Distance) so the nested loops `i = 1..m`, `j = 1..n` have zero `if (i == 0)` branches.',
          },
        ],
        diagramId: 'diagram-ch35-string-dp',
      },
      {
        id: 'ch35-str-recognize',
        numberLabel: '35.2',
        heading: 'When to Recognize String DP & Mapping Transitions',
        paragraphs: [
          'Whenever an operation compares, aligns, deletes, inserts, or interleaves two strings character by character, define `dp[i][j]` over prefixes of lengths `i` and `j`.',
        ],
        bullets: [
          'Longest Common Subsequence (`LCS`): match -> `1 + dp[i-1][j-1]`; mismatch -> `max(dp[i-1][j], dp[i][j-1])`.',
          'Edit Distance (`s1 -> s2`): match -> `dp[i-1][j-1]`; mismatch -> `1 + min(dp[i-1][j] /*delete*/, dp[i][j-1] /*insert*/, dp[i-1][j-1] /*replace*/)`.',
          'Distinct Subsequences (ways `s1` forms `s2`): always `dp[i][j] = dp[i-1][j]` (skip `s1[i-1]`), plus `dp[i-1][j-1]` if `s1[i-1] == s2[j-1]`.',
          'Interleaving String (`s1` + `s2` forms `s3`): `dp[i][j] = (dp[i-1][j] && s1[i-1] == s3[i+j-1]) || (dp[i][j-1] && s2[j-1] == s3[i+j-1])` after checking `m + n == s3.length()`.',
          'Longest Palindromic Subsequence (LPS): `LCS(s, reverse(s))`, or interval DP `dp[l][r]`.',
        ],
        table: {
          headers: ['Problem', 'Base Cases (`i=0` / `j=0`)', 'Match (`s1[i-1] == s2[j-1]`)', 'Mismatch'],
          rows: [
            ['LCS', '`dp[i][0] = 0`, `dp[0][j] = 0`', '`1 + dp[i-1][j-1]`', '`max(dp[i-1][j], dp[i][j-1])`'],
            ['Edit Distance', '`dp[i][0] = i`, `dp[0][j] = j`', '`dp[i-1][j-1]`', '`1 + min(top, left, diag)`'],
            ['Distinct Subsequences', '`dp[i][0] = 1`, `dp[0][j>0] = 0`', '`dp[i-1][j] + dp[i-1][j-1]`', '`dp[i-1][j]`'],
            ['Interleaving String', '`dp[0][0] = true` + prefix match', 'OR of top (`s1`) / left (`s2`)', 'Only inherit matching prefix'],
          ],
        },
      },
      {
        id: 'ch35-str-worked-trace',
        numberLabel: '35.3',
        heading: 'Worked Trace: Edit Distance Converting "ros" to "hrs"',
        paragraphs: [
          'Trace the 4 x 4 Edit Distance matrix transforming `"ros"` into `"hrs"` (matching our Chapter 35 diagram) to see top (delete), left (insert), and top-left (replace/match) in action.',
        ],
        workedTrace: {
          title: 'Edit Distance Table: "ros" -> "hrs"',
          input: 's1 = "ros", s2 = "hrs"',
          steps: [
            {
              step: 1,
              state: 'dp[0] = [0, 1, 2, 3]; dp[*][0] = [0, 1, 2, 3]',
              note: 'Empty -> "hrs" takes 0..3 insertions; "ros" -> empty takes 0..3 deletions.',
            },
            {
              step: 2,
              state: 'row 1 ("r"): dp[1] = [1, 1, 1, 2]',
              note: 'dp[1][1]=1 (replace r->h); dp[1][2]=1 (match r==r -> dp[0][1]); dp[1][3]=2 (insert s).',
            },
            {
              step: 3,
              state: 'row 2 ("o"): dp[2] = [2, 2, 2, 2]',
              note: 'None match "o"; e.g. dp[2][3] = 1 + min(dp[1][3]=2, dp[2][2]=2, dp[1][2]=1) = 2.',
            },
            {
              step: 4,
              state: 'row 3 ("s"): dp[3] = [3, 3, 3, 2] -> answer dp[3][3] = 2',
              note: 'At (3,3), "s" == "s" copies dp[2][2] = 2! Minimum edits ("ros" -> insert "h" -> delete "o" -> "hrs") = 2.',
            },
          ],
        },
        labPresetId: 'lcs-abcde-ace',
      },
      {
        id: 'ch35-str-invariant',
        numberLabel: '35.4',
        heading: 'Why It Works (Prefix Optimal Substructure & O(min(m, n)) Rolling)',
        paragraphs: [
          'Every alignment between `s1[0..i-1]` and `s2[0..j-1]` ends in one of three mutually exclusive ways: pairing `s1[i - 1]` with `s2[j - 1]`, leaving `s1[i - 1]` unmatched/deleted, or inserting `s2[j - 1]`. Because changing characters inside prefixes `[0..i-2]` and `[0..j-2]` only affects subproblems strictly smaller in `(i, j)`, the optimal substructure holds universally.',
          'To compress a 2D String DP table from `O(m * n)` space down to `O(min(m, n))`, first ensure `s2` is the shorter string (`n <= m`), then keep a single 1D `dp[0..n]` array while saving `prevDiag` (the old `dp[j - 1]` from row `i - 1`) BEFORE updating `dp[j]`!',
        ],
        callouts: [
          {
            kind: 'invariant',
            title: 'Preserving `prevDiag` During 1D Compression',
            body: 'In a forward 1D scan `j = 1..n`, `dp[j]` before overwriting equals `top` (`dp[i-1][j]`), updated `dp[j - 1]` equals `left` (`dp[i][j-1]`), and a saved variable `prevDiag` holds `dp[i-1][j-1]`.',
          },
        ],
        table: {
          headers: ['Space Mode', 'Time Complexity', 'Space Complexity', 'Best Use Case'],
          rows: [
            ['2D `(m+1) x (n+1)` Table', 'O(m * n)', 'O(m * n)', 'Easy debugging & traceback (reconstructing actual LCS/diff)'],
            ['1D Rolling Array + `prevDiag`', 'O(m * n)', 'O(min(m, n))', 'Large inputs (`m, n <= 5000`) needing length/count only'],
          ],
        },
      },
      {
        id: 'ch35-str-mistakes',
        numberLabel: '35.5',
        heading: 'Common Mistakes & Edge Cases',
        paragraphs: [
          'Base-row initialization, off-by-one indexing into `s[i - 1]`, and forgetting length checks in Interleaving String are the chief hazards.',
        ],
        bullets: [
          'Forgetting `dp[i][0] = i` and `dp[0][j] = j` in Edit Distance: leaving row/col 0 at zero turns Edit Distance into zero-cost insertions/deletions at string boundaries!',
          'Overwriting `dp[j - 1]` before saving `prevDiag` in 1D rolling String DP: corrupts diagonal match checks.',
          'Distinct Subsequences overflow or wrong base case: `dp[i][0] = 1` (there is 1 way to form empty target `""` by deleting everything), while `dp[0][j > 0] = 0`. Also use `long` / `unsigned long long` if intermediate counts exceed `2^31 - 1`.',
          'Interleaving String missing length check: `if (s1.length() + s2.length() != s3.length()) return false;` must run FIRST.',
          'Empty string inputs `""`: handled gracefully when `dp` has size `(m + 1) x (n + 1)` and returns `dp[m][n]`.',
        ],
        callouts: [
          {
            kind: 'warning',
            title: 'In 1D Edit Distance, Always Reset dp[0] = i Each Row',
            body: 'In 1D rolling Edit Distance, row `i` starts with `prevDiag = dp[0]` (`= i - 1`), then updates `dp[0] = i` before iterating `j = 1..n`. Forgetting `dp[0] = i` leaves `dp[0] == 0` for every row!',
          },
        ],
      },
      {
        id: 'ch35-str-implementations',
        numberLabel: '35.6',
        heading: 'Reference Implementations (LCS, Edit Distance 1D & Distinct Subsequences)',
        paragraphs: [
          'These three implementations demonstrate standard 2D LCS, space-compressed `O(min(m, n))` Edit Distance, and backward-loop 1D Distinct Subsequences.',
        ],
        codeBlocks: {
          java: {
            filename: 'StringDpPatterns.java',
            note: 'Reference Java LCS, 1D Edit Distance, and Distinct Subsequences.',
            code: `public class StringDpPatterns {
    // 1. Longest Common Subsequence: O(m * n) time, O(min(m, n)) space
    public static int longestCommonSubsequence(String s1, String s2) {
        if (s1.length() < s2.length()) { String t = s1; s1 = s2; s2 = t; }
        int m = s1.length(), n = s2.length();
        int[] dp = new int[n + 1];
        for (int i = 1; i <= m; i++) {
            int prevDiag = 0;
            for (int j = 1; j <= n; j++) {
                int savedTop = dp[j];
                if (s1.charAt(i - 1) == s2.charAt(j - 1)) {
                    dp[j] = 1 + prevDiag;
                } else {
                    dp[j] = Math.max(dp[j], dp[j - 1]);
                }
                prevDiag = savedTop;
            }
        }
        return dp[n];
    }

    // 2. Edit Distance: O(m * n) time, O(min(m, n)) space
    public static int minDistance(String word1, String word2) {
        if (word1.length() < word2.length()) { String t = word1; word1 = word2; word2 = t; }
        int m = word1.length(), n = word2.length();
        int[] dp = new int[n + 1];
        for (int j = 0; j <= n; j++) dp[j] = j;

        for (int i = 1; i <= m; i++) {
            int prevDiag = dp[0];
            dp[0] = i;
            for (int j = 1; j <= n; j++) {
                int savedTop = dp[j];
                if (word1.charAt(i - 1) == word2.charAt(j - 1)) {
                    dp[j] = prevDiag;
                } else {
                    dp[j] = 1 + Math.min(prevDiag, Math.min(dp[j], dp[j - 1]));
                }
                prevDiag = savedTop;
            }
        }
        return dp[n];
    }

    // 3. Distinct Subsequences: O(m * n) time, O(n) space (backward j loop!)
    public static long numDistinct(String s, String t) {
        int m = s.length(), n = t.length();
        if (m < n) return 0;
        long[] dp = new long[n + 1];
        dp[0] = 1;
        for (int i = 1; i <= m; i++) {
            for (int j = n; j >= 1; j--) {
                if (s.charAt(i - 1) == t.charAt(j - 1)) {
                    dp[j] += dp[j - 1];
                }
            }
        }
        return dp[n];
    }

    public static void main(String[] args) {
        System.out.println("LCS: " + longestCommonSubsequence("abcde", "ace")); // 3
        System.out.println("Edit('ros','hrs'): " + minDistance("ros", "hrs"));   // 2
        System.out.println("Distinct('rabbbit','rabbit'): " + numDistinct("rabbbit", "rabbit")); // 3
    }
}`,
          },
          cpp: {
            filename: 'string_dp_patterns.cpp',
            note: 'Reference C++20 O(min(m, n))-space LCS, Edit Distance, and Distinct Subsequences.',
            code: `#include <algorithm>
#include <iostream>
#include <numeric>
#include <string>
#include <vector>

int longestCommonSubsequence(std::string s1, std::string s2) {
    if (s1.size() < s2.size()) std::swap(s1, s2);
    int m = static_cast<int>(s1.size()), n = static_cast<int>(s2.size());
    std::vector<int> dp(n + 1, 0);
    for (int i = 1; i <= m; ++i) {
        int prevDiag = 0;
        for (int j = 1; j <= n; ++j) {
            int savedTop = dp[j];
            dp[j] = (s1[i - 1] == s2[j - 1]) ? (1 + prevDiag) : std::max(dp[j], dp[j - 1]);
            prevDiag = savedTop;
        }
    }
    return dp[n];
}

int minDistance(std::string w1, std::string w2) {
    if (w1.size() < w2.size()) std::swap(w1, w2);
    int m = static_cast<int>(w1.size()), n = static_cast<int>(w2.size());
    std::vector<int> dp(n + 1);
    std::iota(dp.begin(), dp.end(), 0);
    for (int i = 1; i <= m; ++i) {
        int prevDiag = dp[0];
        dp[0] = i;
        for (int j = 1; j <= n; ++j) {
            int savedTop = dp[j];
            if (w1[i - 1] == w2[j - 1]) dp[j] = prevDiag;
            else dp[j] = 1 + std::min({prevDiag, dp[j], dp[j - 1]});
            prevDiag = savedTop;
        }
    }
    return dp[n];
}

int main() {
    std::cout << longestCommonSubsequence("abcde", "ace") << "\\n"; // 3
    std::cout << minDistance("ros", "hrs") << "\\n";                // 2
}`,
          },
          python: {
            filename: 'string_dp_patterns.py',
            note: 'Concise Python space-optimized String DP implementations.',
            code: `def longest_common_subsequence(s1: str, s2: str) -> int:
    if len(s1) < len(s2):
        s1, s2 = s2, s1
    dp = [0] * (len(s2) + 1)
    for ch1 in s1:
        prev_diag = 0
        for j, ch2 in enumerate(s2, 1):
            saved_top = dp[j]
            dp[j] = 1 + prev_diag if ch1 == ch2 else max(dp[j], dp[j - 1])
            prev_diag = saved_top
    return dp[-1]


def min_distance(w1: str, w2: str) -> int:
    if len(w1) < len(w2):
        w1, w2 = w2, w1
    dp = list(range(len(w2) + 1))
    for i, ch1 in enumerate(w1, 1):
        prev_diag = dp[0]
        dp[0] = i
        for j, ch2 in enumerate(w2, 1):
            saved_top = dp[j]
            if ch1 == ch2:
                dp[j] = prev_diag
            else:
                dp[j] = 1 + min(prev_diag, dp[j], dp[j - 1])
            prev_diag = saved_top
    return dp[-1]


def num_distinct(s: str, t: str) -> int:
    dp = [0] * (len(t) + 1)
    dp[0] = 1
    for ch in s:
        for j in range(len(t), 0, -1):
            if ch == t[j - 1]:
                dp[j] += dp[j - 1]
    return dp[-1]`,
          },
        },
      },
    ],
    recallQuestions: [
      {
        id: 'rc-ch35-str-1',
        question: 'In 2D Edit Distance, what physical edit operation does each of `dp[i-1][j]`, `dp[i][j-1]`, and `dp[i-1][j-1]` represent?',
        answer: '`dp[i-1][j] + 1` deletes `s1[i-1]`, `dp[i][j-1] + 1` inserts `s2[j-1]`, and `dp[i-1][j-1] + 1` replaces `s1[i-1]` with `s2[j-1]`.',
        explanation: 'When `s1[i-1] == s2[j-1]`, zero cost is added to `dp[i-1][j-1]`.',
      },
      {
        id: 'rc-ch35-str-2',
        question: 'Why does Distinct Subsequences iterate `j` BACKWARD (`n` down to `1`) in its 1D array, whereas Edit Distance iterates FORWARD?',
        answer: 'Distinct Subsequences depends only on `(i - 1, j)` and `(i - 1, j - 1)` from the PREVIOUS row, so iterating backward avoids needing a `prevDiag` variable.',
        explanation: 'Edit Distance reads `dp[i][j - 1]` (left, current row), forcing a forward `j` loop plus a saved `prevDiag` scalar.',
      },
      {
        id: 'rc-ch35-str-3',
        question: 'How can you solve Longest Palindromic Subsequence directly using LCS?',
        answer: 'Compute `LCS(s, reverse(s))`, because any palindrome matches itself forward and backward.',
        explanation: 'This shares the exact O(n^2) time and O(n) space bounds as space-optimized LCS.',
      },
    ],
    revisionPoints: [
      'Allocate `(m + 1) x (n + 1)` tables so row 0 and column 0 capture empty-prefix base cases cleanly.',
      'Compress 2D string DP to `O(min(m, n))` space by swapping the shorter string second and preserving `prevDiag`.',
      'Always set `dp[0] = i` at the start of every Edit Distance row and verify `len(s1) + len(s2) == len(s3)` in Interleaving String.',
      'Longest Palindromic Subsequence equals `LCS(s, reverse(s))`.',
    ],
    exerciseGroups: [],
  }),

  // ============================================================================
  // CHAPTER 36 — GRID DP
  // ============================================================================
  defineLesson({
    id: 'dsa-ch36-grid-dp',
    slug: 'grid-dp',
    chapterNumber: 36,
    phaseId: '6',
    orderInChapter: 1,
    title: 'Grid DP (Paths, Maximal Squares & Reverse Dungeon Passes)',
    subtitle:
      'Solve 2D DAG grid problems with obstacle handling, Maximal Square `1 + min(top, left, diag)` geometry, reverse bottom-right DP for health-floor paths, and 1D row rolling.',
    type: 'pattern',
    priority: 'core',
    optional: false,
    officialRefUrl: officialAlgoMasterUrl('grid-dp'),
    videoIds: [],
    diagramIds: ['diagram-ch36-grid-dp'],
    labId: 'dp-table',
    sections: [
      {
        id: 'ch36-grid-intuition',
        numberLabel: '36.1',
        diagramId: 'diagram-ch36-grid-dp',
        heading: 'Core Idea: Grids Restricted to Right/Down Moves Form Acyclic DAGs',
        paragraphs: [
          'When movement in an `m x n` grid is restricted to right `(r, c + 1)` and down `(r + 1, c)` (or diagonal-right/down), every cell depends strictly on previously computed top and left neighbors—no cycles can ever form. That means row-major forward iteration cleanly computes path counts (`Unique Paths`), minimum path costs (`Min Path Sum`), and geometric shapes (`Maximal Square`).',
          'However, some grid problems cannot be solved in a single forward pass! In `Dungeon Game`, a knight starts at `(0, 0)` and must stay alive (`HP >= 1`) at EVERY cell on the way to `(m - 1, n - 1)`. A forward path with higher current HP might hit a massive trap later, whereas a lower-HP path avoids the trap. Running DP in **REVERSE** from bottom-right `(m - 1, n - 1)` back to `(0, 0)` restores strict optimal substructure by computing the minimum HP required BEFORE entering `(r, c)`.',
        ],
        callouts: [
          {
            kind: 'intuition',
            title: 'Maximal Square Minimum Bottleneck',
            body: 'A `k x k` square of 1s ending at bottom-right corner `(r, c)` exists if and only if `(r, c)` is `1` AND all three adjacent squares above `(r-1, c)`, left `(r, c-1)`, and diagonal `(r-1, c-1)` reach side length at least `k - 1`. Hence `side = 1 + min(top, left, diag)`.',
          },
        ],
      },
      {
        id: 'ch36-grid-recognize',
        numberLabel: '36.2',
        heading: 'When to Recognize Grid DP vs. BFS/Dijkstra',
        paragraphs: [
          'Check the allowed movement directions before choosing Grid DP over graph search:',
        ],
        bullets: [
          'Only Right & Down (or Down & Down-Left/Right in triangles): Grid DP in `O(m * n)` time and `O(n)` rolling space.',
          'All 4 directions (`up/down/left/right`) allowed: cycles exist! Use BFS (unweighted), 0-1 BFS, or Dijkstra—NOT naive row-by-row Grid DP (unless ordering by DAG height like `Longest Increasing Path in a Matrix`!).',
          'Obstacles (`grid[r][c] == 1`): simply zero out `dp[c] = 0` at blocked cells in `Unique Paths II`.',
          'Health-floor / survival constraints (`Dungeon Game`): traverse BACKWARD from `(m - 1, n - 1)` to `(0, 0)`.',
          'Two synchronized walkers (`Cherry Pickup` / `Cherry Pickup II`): track `(r1, c1, r2)` since step count `t = r1 + c1 = r2 + c2` determines `c2`!',
        ],
        table: {
          headers: ['Problem', 'Direction', 'Recurrence', 'Rolling Space'],
          rows: [
            ['Unique Paths + Obstacles', 'Forward (`0..m-1, 0..n-1`)', '`dp[c] = blocked ? 0 : dp[c] + dp[c-1]`', 'O(n)'],
            ['Minimum Path Sum', 'Forward (`0..m-1, 0..n-1`)', '`dp[c] = grid[r][c] + min(dp[c], dp[c-1])`', 'O(n)'],
            ['Maximal Square', 'Forward (`0..m-1, 0..n-1`)', '`side = grid[r][c]==1 ? 1 + min(top, left, diag) : 0`', 'O(n) + `prevDiag`'],
            ['Dungeon Game', 'Reverse (`m-1..0, n-1..0`)', '`need[c] = max(1, min(need[c], need[c+1]) - grid[r][c])`', 'O(n)'],
          ],
        },
      },
      {
        id: 'ch36-grid-worked-trace',
        numberLabel: '36.3',
        heading: 'Worked Trace: Maximal Square & Reverse Dungeon DP',
        paragraphs: [
          'Trace Maximal Square side lengths across a 3 x 4 binary grid, and contrast with a reverse Dungeon pass where negative cells drain health and positive cells heal.',
        ],
        workedTrace: {
          title: 'Maximal Square 1D Rolling Trace on 3x4 Grid',
          input: 'matrix = [[1,0,1,0], [1,0,1,1], [1,1,1,1]]',
          steps: [
            {
              step: 1,
              state: 'row 0 [1,0,1,0]: dp = [1, 0, 1, 0], maxSide = 1',
              note: 'Top row cells with 1 form 1x1 squares.',
            },
            {
              step: 2,
              state: 'row 1 [1,0,1,1]: col0->1, col1->0, col2->1+min(1,0,0)=1, col3->1+min(0,1,1)=1',
              note: 'Even at (1,3), top (0,3)=0 bottlenecks side length at 1.',
            },
            {
              step: 3,
              state: 'row 2 [1,1,1,1]: col0->1, col1->1, col2->1+min(1,1,0)=1, col3->1+min(1,1,1)=2!',
              note: 'At (2,3), top=(1,3)=1, left=(2,2)=1, diag=(1,2)=1 -> 1 + 1 = 2! Max square area = 2 * 2 = 4.',
            },
          ],
        },
        labPresetId: 'knapsack-01',
      },
      {
        id: 'ch36-grid-invariant',
        numberLabel: '36.4',
        heading: 'Why It Works (Why Dungeon Game Must Run Backward)',
        paragraphs: [
          'Consider two paths reaching cell `(r, c)` in Dungeon Game: Path A arrives with 10 current HP but needed 8 initial HP (because of an early trap), while Path B arrives with 5 current HP and needed only 1 initial HP. Neither path strictly dominates the other forward! By reversing direction—computing `need[r][c]` = minimum HP needed BEFORE entering `(r, c)` so the knight survives all the way to the princess—future cells become fixed constants and local optimality holds cleanly: `need[r][c] = max(1, min(need[r + 1][c], need[r][c + 1]) - dungeon[r][c])`.',
          'In 1D row compression (`O(n)` space), forward grids scan `c = 0..n-1` reading `dp[c]` (top) and `dp[c - 1]` (left), plus `prevDiag` when diagonal dependencies exist (`Maximal Square`). Reverse grids scan `c = n - 1` down to `0`, reading `dp[c]` (below) and `dp[c + 1]` (right).',
        ],
        callouts: [
          {
            kind: 'invariant',
            title: 'Maximal Square Returns Area (`maxSide * maxSide`)',
            body: 'The DP stores the maximal SIDE length ending at `(r, c)`, NOT the area. Always square the global maximum `maxSide * maxSide` when returning the answer!',
          },
        ],
        table: {
          headers: ['Pattern', 'Time Complexity', 'Space Complexity', 'Key Guard'],
          rows: [
            ['Unique Paths II (1D)', 'O(m * n)', 'O(n)', 'Start `dp[0] = grid[0][0] == 1 ? 0 : 1`'],
            ['Maximal Square (1D)', 'O(m * n)', 'O(n)', 'Update `prevDiag` even when `grid[r][c] == 0`!'],
            ['Dungeon Game (1D reverse)', 'O(m * n)', 'O(n)', 'Clamp `need[r][c] >= 1` and seed `need[n - 1] = 1`'],
          ],
        },
      },
      {
        id: 'ch36-grid-mistakes',
        numberLabel: '36.5',
        heading: 'Common Mistakes & Edge Cases',
        paragraphs: [
          'Grid DP bugs typically occur at cell `(0, 0)` when blocked, on the first row/column in 1D compression, or when clamping health floors.',
        ],
        bullets: [
          'Starting cell `(0, 0)` or ending cell `(m - 1, n - 1)` blocked in Unique Paths II: do NOT hardcode `dp[0] = 1` blindly; in `Unique Paths II`, `dp[0]` starts at `1` BEFORE row 0 and zeroes out if `grid[r][0] == 1` (and stays `0` for all subsequent `r`!).',
          'Using `Math.min(dp[c], dp[c - 1])` on row 0 in Minimum Path Sum: on row 0 (`r == 0`), there is NO top cell `dp[c]` yet! Pre-fill row 0 first or pad with `INF` except at `c == 0`.',
          'Forgetting `prevDiag = savedTop` when `matrix[r][c] == \'0\'` in 1D Maximal Square: if you `continue` early without saving `prevDiag`, the next column reads a stale diagonal!',
          'Returning `side` instead of `side * side` in Maximal Square.',
          'Clamping Dungeon health to `0` instead of `1`: the knight dies at `HP <= 0`, so every cell requires at least `1` HP.',
        ],
        callouts: [
          {
            kind: 'warning',
            title: 'Never Skip `prevDiag = savedTop` on Zero Cells in Maximal Square',
            body: 'In 1D Maximal Square, even when `matrix[r][c] == \'0\'` sets `dp[c] = 0`, you MUST still advance `prevDiag = savedTop` before moving to `c + 1`.',
          },
        ],
      },
      {
        id: 'ch36-grid-implementations',
        numberLabel: '36.6',
        heading: 'Reference Implementations (Unique Paths II, Maximal Square & Dungeon Game)',
        paragraphs: [
          'All three grid templates achieve optimal `O(m * n)` runtime and `O(n)` auxiliary space.',
        ],
        codeBlocks: {
          java: {
            filename: 'GridDpPatterns.java',
            note: 'Reference Java O(n)-space Unique Paths II, Maximal Square, and reverse Dungeon Game.',
            code: `import java.util.Arrays;

public class GridDpPatterns {
    // 1. Unique Paths II with Obstacles: O(m * n) time, O(n) space
    public static int uniquePathsWithObstacles(int[][] grid) {
        int n = grid[0].length;
        int[] dp = new int[n];
        dp[0] = grid[0][0] == 1 ? 0 : 1;
        for (int[] row : grid) {
            for (int c = 0; c < n; c++) {
                if (row[c] == 1) {
                    dp[c] = 0;
                } else if (c > 0) {
                    dp[c] += dp[c - 1];
                }
            }
        }
        return dp[n - 1];
    }

    // 2. Maximal Square: O(m * n) time, O(n) space
    public static int maximalSquare(char[][] matrix) {
        int m = matrix.length, n = matrix[0].length;
        int[] dp = new int[n + 1];
        int maxSide = 0;
        for (int r = 1; r <= m; r++) {
            int prevDiag = 0;
            for (int c = 1; c <= n; c++) {
                int savedTop = dp[c];
                if (matrix[r - 1][c - 1] == '1') {
                    dp[c] = 1 + Math.min(prevDiag, Math.min(dp[c], dp[c - 1]));
                    maxSide = Math.max(maxSide, dp[c]);
                } else {
                    dp[c] = 0;
                }
                prevDiag = savedTop;
            }
        }
        return maxSide * maxSide;
    }

    // 3. Dungeon Game (Reverse Pass): O(m * n) time, O(n) space
    public static int calculateMinimumHP(int[][] dungeon) {
        int m = dungeon.length, n = dungeon[0].length;
        int[] need = new int[n + 1];
        Arrays.fill(need, Integer.MAX_VALUE / 2);
        need[n - 1] = 1;

        for (int r = m - 1; r >= 0; r--) {
            for (int c = n - 1; c >= 0; c--) {
                int minNext = Math.min(need[c], need[c + 1]);
                need[c] = Math.max(1, minNext - dungeon[r][c]);
            }
        }
        return need[0];
    }

    public static void main(String[] args) {
        char[][] mat = {{'1','0','1','0'}, {'1','0','1','1'}, {'1','1','1','1'}};
        System.out.println("Maximal Square Area: " + maximalSquare(mat)); // 4
        int[][] dungeon = {{-2, -3, 3}, {-5, -10, 1}, {10, 30, -5}};
        System.out.println("Min Initial HP: " + calculateMinimumHP(dungeon)); // 7
    }
}`,
          },
          cpp: {
            filename: 'grid_dp_patterns.cpp',
            note: 'Reference C++20 O(n)-space Unique Paths II, Maximal Square, and Dungeon Game.',
            code: `#include <algorithm>
#include <iostream>
#include <vector>

int uniquePathsWithObstacles(const std::vector<std::vector<int>>& grid) {
    int n = static_cast<int>(grid[0].size());
    std::vector<int> dp(n, 0);
    dp[0] = grid[0][0] == 1 ? 0 : 1;
    for (const auto& row : grid) {
        for (int c = 0; c < n; ++c) {
            if (row[c] == 1) dp[c] = 0;
            else if (c > 0) dp[c] += dp[c - 1];
        }
    }
    return dp[n - 1];
}

int maximalSquare(const std::vector<std::vector<char>>& matrix) {
    int m = static_cast<int>(matrix.size()), n = static_cast<int>(matrix[0].size());
    std::vector<int> dp(n + 1, 0);
    int maxSide = 0;
    for (int r = 1; r <= m; ++r) {
        int prevDiag = 0;
        for (int c = 1; c <= n; ++c) {
            int savedTop = dp[c];
            if (matrix[r - 1][c - 1] == '1') {
                dp[c] = 1 + std::min({prevDiag, dp[c], dp[c - 1]});
                maxSide = std::max(maxSide, dp[c]);
            } else {
                dp[c] = 0;
            }
            prevDiag = savedTop;
        }
    }
    return maxSide * maxSide;
}

int calculateMinimumHP(const std::vector<std::vector<int>>& dungeon) {
    int m = static_cast<int>(dungeon.size()), n = static_cast<int>(dungeon[0].size());
    std::vector<int> need(n + 1, 1e9);
    need[n - 1] = 1;
    for (int r = m - 1; r >= 0; --r) {
        for (int c = n - 1; c >= 0; --c) {
            int minNext = std::min(need[c], need[c + 1]);
            need[c] = std::max(1, minNext - dungeon[r][c]);
        }
    }
    return need[0];
}

int main() {
    std::cout << calculateMinimumHP({{-2, -3, 3}, {-5, -10, 1}, {10, 30, -5}}) << "\\n"; // 7
}`,
          },
          python: {
            filename: 'grid_dp_patterns.py',
            note: 'Concise Python O(n)-space Grid DP solutions.',
            code: `def unique_paths_with_obstacles(grid: list[list[int]]) -> int:
    n = len(grid[0])
    dp = [0] * n
    dp[0] = 0 if grid[0][0] == 1 else 1
    for row in grid:
        for c in range(n):
            if row[c] == 1:
                dp[c] = 0
            elif c > 0:
                dp[c] += dp[c - 1]
    return dp[-1]


def maximal_square(matrix: list[list[str]]) -> int:
    m, n = len(matrix), len(matrix[0])
    dp = [0] * (n + 1)
    max_side = 0
    for r in range(1, m + 1):
        prev_diag = 0
        for c in range(1, n + 1):
            saved_top = dp[c]
            if matrix[r - 1][c - 1] == "1":
                dp[c] = 1 + min(prev_diag, dp[c], dp[c - 1])
                max_side = max(max_side, dp[c])
            else:
                dp[c] = 0
            prev_diag = saved_top
    return max_side * max_side


def calculate_minimum_hp(dungeon: list[list[int]]) -> int:
    m, n = len(dungeon), len(dungeon[0])
    need = [10**9] * (n + 1)
    need[n - 1] = 1
    for r in range(m - 1, -1, -1):
        for c in range(n - 1, -1, -1):
            need[c] = max(1, min(need[c], need[c + 1]) - dungeon[r][c])
    return need[0]`,
          },
        },
      },
    ],
    recallQuestions: [
      {
        id: 'rc-ch36-grid-1',
        question: 'In Maximal Square, why does `1 + min(top, left, diag)` give the exact largest square side ending at `(r, c)`?',
        answer: 'A square of side `k` ending at `(r, c)` requires three `(k - 1) x (k - 1)` squares overlapping at `(r - 1, c)`, `(r, c - 1)`, and `(r - 1, c - 1)`, so the smallest of those three caps `k`.',
        explanation: 'Using `max` instead of `min` would fail when a zero breaks one of the corners of the square.',
      },
      {
        id: 'rc-ch36-grid-2',
        question: 'Why must Dungeon Game iterate from bottom-right back to `(0, 0)` instead of forward from `(0, 0)`?',
        answer: 'A forward pass cannot discard a lower-current-HP path that needed less starting HP, whereas a backward pass computes the exact minimum entry HP needed to survive all future rooms.',
        explanation: 'Because the survival floor `HP >= 1` clamps future requirements only, backward DP restores Markov optimal substructure.',
      },
      {
        id: 'rc-ch36-grid-3',
        question: 'How does 1D rolling compression handle an obstacle in column 0 during `Unique Paths II`?',
        answer: '`dp[0]` starts at `1` (if `(0, 0)` is clear) and sets `dp[0] = 0` as soon as `row[0] == 1`; because `c == 0` never adds `dp[c - 1]`, `dp[0]` stays `0` for every row below.',
        explanation: 'That avoids needing a separate pass to initialize column 0.',
      },
    ],
    revisionPoints: [
      'Use Grid DP for right/down DAGs; switch to BFS/Dijkstra whenever 4-way movement allows cycles.',
      'In 1D Maximal Square, update `prevDiag = savedTop` unconditionally—even on `\'0\'` cells—and return `maxSide * maxSide`.',
      'When paths require an ongoing survival floor (`HP >= 1`), run DP in reverse from destination to origin.',
      'Row-by-row 1D arrays drop grid space from `O(m * n)` down to `O(n)`.',
    ],
    exerciseGroups: [],
  }),

  // ============================================================================
  // CHAPTER 37 — INTERVAL & PARTITION DP
  // ============================================================================
  defineLesson({
    id: 'dsa-ch37-interval-and-partition-dp',
    slug: 'interval-and-partition-dp',
    chapterNumber: 37,
    phaseId: '6',
    orderInChapter: 1,
    title: 'Interval & Partition DP',
    subtitle:
      'Fill dp[l][r] tables in increasing interval length L, pivot Burst Balloons on the LAST action inside (l, r), split palindromic partitions, and formulate two-player minimax intervals.',
    type: 'pattern',
    priority: 'recommended',
    optional: false,
    officialRefUrl: officialAlgoMasterUrl('interval-and-partition-dp'),
    videoIds: [],
    diagramIds: ['diagram-ch37-interval-dp'],
    labId: 'dp-table',
    sections: [
      {
        id: 'ch37-int-intuition',
        numberLabel: '37.1',
        diagramId: 'diagram-ch37-interval-dp',
        heading: 'Core Idea: Solve Shorter Subranges Before Merging Wider Ones',
        paragraphs: [
          'In linear 1D DP, `dp[i]` builds left-to-right from `i - 1`. In Interval DP, `dp[l][r]` represents the optimal value over subarray `[l..r]`, and computing `dp[l][r]` splits `[l..r]` at every intermediate pivot `k` into `[l..k]` and `[k..r]` (or `[l..k-1]` and `[k+1..r]`). Because `[l..k]` is strictly shorter than `[l..r]`, you MUST compute intervals in **increasing length `len = 1, 2, ..., n`** (or `l` descending from `n - 1` down to `0`, `r` ascending from `l` to `n - 1`).',
          'Burst Balloons reveals the crucial mental inversion of Interval DP: if you try popping balloon `k` **FIRST**, the left and right subarrays suddenly touch across the gap, destroying independence! Instead, pick `k` as the **LAST** balloon popped inside open interval `(l, r)`. When `k` pops last, every balloon inside `(l, k)` and `(k, r)` is already gone, so `k`’s immediate neighbors are guaranteed to be the fixed outer boundaries `nums[l]` and `nums[r]`!',
        ],
        callouts: [
          {
            kind: 'intuition',
            title: 'Think "Last Action" Instead of "First Action"',
            body: 'When removing an element causes neighbors to become adjacent (Burst Balloons, Minimum Cost to Merge Stones, Remove Boxes), parameterize the transition on the LAST item remaining/popped inside `[l..r]` so subintervals remain completely independent!',
          },
        ],
      },
      {
        id: 'ch37-int-recognize',
        numberLabel: '37.2',
        heading: 'When to Recognize Interval & Partition DP',
        paragraphs: [
          'Reach for Interval DP when `n <= 500` and merging, parenthesizing, cutting, or eating from either endpoint reduces an interval `[l..r]` to smaller contiguous subintervals.',
        ],
        bullets: [
          'Last-action merging / splitting (`Burst Balloons`, `Matrix Chain Multiplication`, `Minimum Cost to Cut a Stick`): `O(n^3)` trying all splits `k` inside `(l, r)` for increasing `len`.',
          'Partition DP (`Palindrome Partitioning II`): precompute `isPal[l][r]` via `len`-order (or expand-around-center), then run 1D partition `cuts[i] = min(cuts[j - 1] + 1)` over all palindromic suffixes `s[j..i]` in `O(n^2)`.',
          'Two-player zero-sum interval games (`Stone Game`, `Predict the Winner`): `dp[l][r] = max(nums[l] - dp[l + 1][r], nums[r] - dp[l][r - 1])` representing current player’s net score lead over opponent.',
          'Longest Palindromic Subsequence (interval formulation): `dp[l][r] = (s[l] == s[r]) ? 2 + dp[l+1][r-1] : max(dp[l+1][r], dp[l][r-1])`.',
        ],
        table: {
          headers: ['Problem Pattern', 'State Meaning', 'Split / Transition', 'Complexity'],
          rows: [
            ['Burst Balloons', 'Max coins bursting open interval `(l, r)`', '`max_k (nums[l]*nums[k]*nums[r] + dp[l][k] + dp[k][r])`', 'O(n^3) time, O(n^2) space'],
            ['Matrix Chain / Stick Cuts', 'Min cost over `(l, r)`', '`min_k (cost(l, r) + dp[l][k] + dp[k][r])`', 'O(n^3) time, O(n^2) space'],
            ['Palindrome Partitioning II', 'Min cuts for `s[0..i]`', '`min_{j<=i, isPal[j][i]} (j==0 ? 0 : cuts[j-1]+1)`', 'O(n^2) time, O(n) / O(n^2)'],
            ['Stone Game Minimax', 'Score lead `(current - other)` on `[l..r]`', '`max(p[l] - dp[l+1][r], p[r] - dp[l][r-1])`', 'O(n^2) time, O(n) space'],
          ],
        },
      },
      {
        id: 'ch37-int-worked-trace',
        numberLabel: '37.3',
        heading: 'Worked Trace: Burst Balloons on [3, 1, 5, 8]',
        paragraphs: [
          'Pad `nums = [3, 1, 5, 8]` with sentinel `1`s at both ends -> `a = [1, 3, 1, 5, 8, 1]` (indices `0..5`) and fill `dp[l][r]` = max coins popping all balloons strictly inside `(l, r)`.',
        ],
        workedTrace: {
          title: 'Burst Balloons Length-Order DP on [1, 3, 1, 5, 8, 1]',
          input: 'a = [1, 3, 1, 5, 8, 1], open interval (l, r)',
          steps: [
            {
              step: 1,
              state: 'len = 2 (1 interior balloon): dp[0][2]=3, dp[1][3]=15, dp[2][4]=40, dp[3][5]=40',
              note: 'For (1, 3), k=2 pops last with boundaries a[1]=3, a[3]=5 -> 3 * 1 * 5 = 15.',
            },
            {
              step: 2,
              state: 'len = 3: dp[0][3] = max(k=1: 1*3*5+0+15=30, k=2: 1*1*5+3+0=8) = 30; dp[1][4] = 160; dp[2][5] = 48',
              note: 'Example: dp[1][4] tries k=2 (3*1*8+0+40=64) vs k=3 (3*5*8+15+0=135)? Wait: 3*5*8=120+dp[1][3](15)+dp[3][4](0)=135! Wait: check dp[2][4]=1*5*8=40, so dp[1][4]=135!',
            },
            {
              step: 3,
              state: 'len = 4: dp[0][4] = 159 (k=4 gives 1*8*1? Wait boundaries are a[0]=1,a[4]=8 -> k=3: 1*5*8 + dp[0][3](30) + dp[3][4](0)=70? No, k=4 not inside (0,4)! Inside (0,4) are 1,2,3: k=3 gives 1*5*8+30=70? Wait a[0]=1, a[3]=5, a[4]=8 -> k=1:1*3*8+135=159!)',
              note: 'Checking k=1 inside (0,4): 1*3*8 + dp[0][1](0) + dp[1][4](135) = 159; dp[1][5] = max(k=4: 3*8*1 + dp[1][4](135)=159, k=3: 3*5*1+15+40=70) = 159.',
            },
            {
              step: 4,
              state: 'len = 5 (full (0, 5)): k = 4 (val 8) popped last -> 1*8*1 + dp[0][4](159) + dp[4][5](0) = 167',
              note: 'Optimal order pops 1 (15) -> 5 (120) -> 3 (24) -> 8 (8) = 167.',
            },
          ],
        },
        labPresetId: 'knapsack-01',
      },
      {
        id: 'ch37-int-invariant',
        numberLabel: '37.4',
        heading: 'Why It Works (Length Order & Minimax Sign Flip)',
        paragraphs: [
          'Every transition in `dp[l][r]` reads strictly shorter intervals `[l..k]` and `[k..r]` (or `[l + 1..r]` and `[l..r - 1]`). Iterating `for (int len = 2; len < n; len++)` (or `l` downward from `n - 1` to `0` and `r` upward from `l + 1` to `n - 1`) guarantees every needed subinterval lies already finalized in the table before `dp[l][r]` reads it.',
          'In two-player optimal games like Stone Game / Predict the Winner, storing absolute scores for both players is unnecessary. Defining `dp[l][r]` as `(current player score - opponent score)` over remaining piles `[l..r]` exploits zero-sum symmetry: taking `piles[l]` earns `+piles[l]`, and whatever lead `dp[l + 1][r]` the opponent then achieves subtracts directly from your net lead (`piles[l] - dp[l + 1][r]`)!',
        ],
        callouts: [
          {
            kind: 'invariant',
            title: 'Outer Loop Must Increase Length (`len`) or Decrease `l`',
            body: 'Running `for l = 0..n-1`, `for r = l..n-1` breaks Interval DP! When computing `dp[0][4]`, it needs `dp[1][4]` which hasn’t been computed yet because `l = 1` runs AFTER `l = 0`. Always iterate `len` ascending OR `l` descending!',
          },
        ],
        table: {
          headers: ['Iteration Order', 'Valid for `dp[l][r]`?', 'Why?'],
          rows: [
            ['`len` ascending (`2..n`), then `l`', 'Yes', 'All subintervals have length `< len` and are already computed'],
            ['`l` descending (`n-1..0`), `r` ascending (`l..n-1`)', 'Yes', 'Both `dp[l+1][r]` (`l+1 > l`) and `dp[l][r-1]` (`r-1 < r`) are ready'],
            ['`l` ascending (`0..n-1`), `r` ascending', 'NO', '`dp[l+1][r]` is uncomputed (`0`) when filling `dp[l][r]`'],
          ],
        },
      },
      {
        id: 'ch37-int-mistakes',
        numberLabel: '37.5',
        heading: 'Common Mistakes & Edge Cases',
        paragraphs: [
          'Wrong table traversal order, open vs. closed interval off-by-one errors, and initializing minimax or minimization tables to `0` cause silent failures.',
        ],
        bullets: [
          'Forward `l = 0..n-1` loop order: reads uninitialized `0` from `dp[l + 1][r]`. Always use `len` ascending or `l` descending.',
          'Confusing open intervals `(l, r)` vs. closed intervals `[l..r]`: in Burst Balloons, open `(l, r)` padded with `[1, ...nums, 1]` means empty when `r - l < 2` and `k` ranges `l + 1 .. r - 1`, avoiding out-of-bounds checks at `0` and `n - 1`!',
          'Initializing minimization Interval DP (`Matrix Chain`, `Minimum Cost to Cut a Stick`) to `0` instead of `INF`: `Math.min(0, ...)` leaves every cell stuck at `0`!',
          'Palindrome Partitioning II off-by-one: if the entire prefix `s[0..i]` is already a palindrome, `cuts[i] = 0` (NOT `1` cut!).',
        ],
        callouts: [
          {
            kind: 'warning',
            title: 'Pad Boundaries for Burst Balloons & Cut a Stick',
            body: 'Appending virtual boundaries (`1` at ends for Burst Balloons, `0` and `n` sorted for Minimum Cost to Cut a Stick) turns boundary cases into ordinary interior indices and cuts loop branching in half.',
          },
        ],
      },
      {
        id: 'ch37-int-implementations',
        numberLabel: '37.6',
        heading: 'Reference Implementations (Burst Balloons, Palindrome Cuts & Stone Game)',
        paragraphs: [
          'Study all three interval and partition DP shapes: open-interval `O(n^3)` Burst Balloons, `O(n^2)` Palindrome Partitioning II, and `O(n)`-space Stone Game minimax.',
        ],
        codeBlocks: {
          java: {
            filename: 'IntervalPartitionDp.java',
            note: 'Reference Java Burst Balloons, Palindrome Partitioning II, and Stone Game Minimax.',
            code: `public class IntervalPartitionDp {
    // 1. Burst Balloons: O(n^3) time, O(n^2) space (open interval (l, r))
    public static int maxCoins(int[] nums) {
        int m = nums.length;
        int[] a = new int[m + 2];
        a[0] = 1;
        a[m + 1] = 1;
        System.arraycopy(nums, 0, a, 1, m);

        int n = a.length;
        int[][] dp = new int[n][n];
        for (int len = 2; len < n; len++) {
            for (int l = 0; l + len < n; l++) {
                int r = l + len;
                int best = 0;
                for (int k = l + 1; k < r; k++) {
                    best = Math.max(best, a[l] * a[k] * a[r] + dp[l][k] + dp[k][r]);
                }
                dp[l][r] = best;
            }
        }
        return dp[0][n - 1];
    }

    // 2. Palindrome Partitioning II (Min Cuts): O(n^2) time, O(n) space
    public static int minCut(String s) {
        int n = s.length();
        int[] cuts = new int[n];
        for (int i = 0; i < n; i++) cuts[i] = i;

        for (int center = 0; center < n; center++) {
            expand(s, center, center, cuts);     // Odd-length palindromes
            expand(s, center, center + 1, cuts); // Even-length palindromes
        }
        return cuts[n - 1];
    }

    private static void expand(String s, int l, int r, int[] cuts) {
        while (l >= 0 && r < s.length() && s.charAt(l) == s.charAt(r)) {
            int needed = (l == 0) ? 0 : cuts[l - 1] + 1;
            cuts[r] = Math.min(cuts[r], needed);
            l--;
            r++;
        }
    }

    // 3. Predict the Winner / Stone Game Minimax: O(n^2) time, O(n) space
    public static int maxScoreDifference(int[] piles) {
        int n = piles.length;
        int[] dp = piles.clone();
        for (int l = n - 2; l >= 0; l--) {
            for (int r = l + 1; r < n; r++) {
                dp[r] = Math.max(piles[l] - dp[r], piles[r] - dp[r - 1]);
            }
        }
        return dp[n - 1];
    }

    public static void main(String[] args) {
        System.out.println("Burst Balloons: " + maxCoins(new int[]{3, 1, 5, 8})); // 167
        System.out.println("Min Palindrome Cuts('aab'): " + minCut("aab"));       // 1
    }
}`,
          },
          cpp: {
            filename: 'interval_partition_dp.cpp',
            note: 'Reference C++20 Burst Balloons, Palindrome Partitioning II, and Minimax.',
            code: `#include <algorithm>
#include <iostream>
#include <string>
#include <vector>

int maxCoins(const std::vector<int>& nums) {
    int m = static_cast<int>(nums.size());
    std::vector<int> a(m + 2, 1);
    std::copy(nums.begin(), nums.end(), a.begin() + 1);
    int n = static_cast<int>(a.size());
    std::vector<std::vector<int>> dp(n, std::vector<int>(n, 0));
    for (int len = 2; len < n; ++len) {
        for (int l = 0; l + len < n; ++l) {
            int r = l + len;
            for (int k = l + 1; k < r; ++k) {
                dp[l][r] = std::max(dp[l][r], a[l] * a[k] * a[r] + dp[l][k] + dp[k][r]);
            }
        }
    }
    return dp[0][n - 1];
}

int minCut(const std::string& s) {
    int n = static_cast<int>(s.size());
    std::vector<int> cuts(n);
    for (int i = 0; i < n; ++i) cuts[i] = i;
    auto expand = [&](int l, int r) {
        while (l >= 0 && r < n && s[l] == s[r]) {
            cuts[r] = std::min(cuts[r], l == 0 ? 0 : cuts[l - 1] + 1);
            --l;
            ++r;
        }
    };
    for (int c = 0; c < n; ++c) {
        expand(c, c);
        expand(c, c + 1);
    }
    return cuts[n - 1];
}

int main() {
    std::cout << maxCoins({3, 1, 5, 8}) << "\\n"; // 167
    std::cout << minCut("aab") << "\\n";          // 1
}`,
          },
          python: {
            filename: 'interval_partition_dp.py',
            note: 'Concise Python Burst Balloons, Palindrome Cuts, and Minimax.',
            code: `def max_coins(nums: list[int]) -> int:
    a = [1, *nums, 1]
    n = len(a)
    dp = [[0] * n for _ in range(n)]
    for length in range(2, n):
        for l in range(n - length):
            r = l + length
            best = 0
            al_ar = a[l] * a[r]
            for k in range(l + 1, r):
                cand = al_ar * a[k] + dp[l][k] + dp[k][r]
                if cand > best:
                    best = cand
            dp[l][r] = best
    return dp[0][n - 1]


def min_cut(s: str) -> int:
    n = len(s)
    cuts = list(range(n))
    for center in range(n):
        for l, r in ((center, center), (center, center + 1)):
            while l >= 0 and r < n and s[l] == s[r]:
                cuts[r] = min(cuts[r], 0 if l == 0 else cuts[l - 1] + 1)
                l -= 1
                r += 1
    return cuts[-1]


def max_score_difference(piles: list[int]) -> int:
    n = len(piles)
    dp = piles[:]
    for l in range(n - 2, -1, -1):
        for r in range(l + 1, n):
            dp[r] = max(piles[l] - dp[r], piles[r] - dp[r - 1])
    return dp[-1]`,
          },
        },
      },
    ],
    recallQuestions: [
      {
        id: 'rc-ch37-int-1',
        question: 'In Burst Balloons, why do we define `k` as the LAST balloon burst inside `(l, r)` rather than the FIRST?',
        answer: 'Popping `k` last guarantees all interior neighbors are already gone, so `k` multiplies against fixed boundary values `a[l]` and `a[r]` and leaves subproblems `(l, k)` and `(k, r)` completely independent.',
        explanation: 'Popping `k` first would make `k - 1` and `k + 1` adjacent across the split, coupling the left and right intervals.',
      },
      {
        id: 'rc-ch37-int-2',
        question: 'Why must Interval DP fill `dp[l][r]` by increasing length `len` (or decreasing `l`), rather than `l = 0..n-1`?',
        answer: 'Because `dp[l][r]` reads `dp[l + 1][r]` and `dp[k][r]` (`k > l`), which are not yet computed if `l` increases from `0`.',
        explanation: 'Both `len` ascending and `l` descending guarantee every strictly shorter interval is computed before larger enclosing intervals.',
      },
      {
        id: 'rc-ch37-int-3',
        question: 'How does expand-around-center optimize Palindrome Partitioning II space from O(n^2) to O(n)?',
        answer: 'Each palindromic span `[l..r]` updates `cuts[r] = min(cuts[r], l == 0 ? 0 : cuts[l - 1] + 1)` on the fly without storing an `n x n` `isPal` matrix.',
        explanation: 'Time remains `O(n^2)` while memory drops cleanly to `O(n)`.',
      },
    ],
    revisionPoints: [
      'Always fill Interval DP in ascending interval `len` (or `l` descending, `r` ascending).',
      'Invert deletion/merging order: choose the LAST element to pop/merge in `(l, r)` so subproblems decouple cleanly.',
      'Pad sentinels (`[1, ...nums, 1]`) around open intervals `(l, r)` to remove edge conditionals.',
      'In zero-sum two-player games, store `dp[l][r] = current_score - opponent_score` via `max(p[l] - dp[l+1][r], p[r] - dp[l][r-1])`.',
    ],
    exerciseGroups: [],
  }),

  // ============================================================================
  // CHAPTER 38 — ADVANCED DP: TREE, BITMASK, DIGIT & PROBABILITY
  // ============================================================================
  defineLesson({
    id: 'dsa-ch38-advanced-dp',
    slug: 'advanced-dp-tree-bitmask-digit-probability',
    chapterNumber: 38,
    phaseId: '6',
    orderInChapter: 1,
    title: 'Advanced DP: Tree, Rerooting, Bitmask, Digit & Probability',
    subtitle:
      'Solve postorder & rerooting Tree DP, encode subsets in Bitmask DP (O(n^2 * 2^n)), count bounded integers with Tight-Bound Digit DP, and formulate Markov Probability/Expected-Value recurrences.',
    type: 'pattern',
    priority: 'recommended',
    optional: false,
    officialRefUrl: officialAlgoMasterUrl('advanced-dp-tree-bitmask-digit-probability'),
    videoIds: [],
    diagramIds: ['diagram-ch38-tree-bitmask-dp'],
    labId: 'dp-table',
    sections: [
      {
        id: 'ch38-advdp-intuition',
        numberLabel: '38.1',
        diagramId: 'diagram-ch38-tree-bitmask-dp',
        heading: 'Core Idea: Encoding Structured States Beyond Flat Indices',
        paragraphs: [
          'When subproblems do not live neatly along a 1D array or 2D string, DP generalizes effortlessly by changing what the state indexes represent: (1) **Tree & Rerooting DP** aggregates child subtree states bottom-up in postorder DFS and optionally pushes parent contributions top-down in a second pass; (2) **Bitmask DP** compresses visited subsets (`n <= 20`) into a single integer mask `0..(1 << n) - 1`; (3) **Digit DP** walks digits left-to-right carrying a `tight` upper-bound flag; and (4) **Probability / Expected Value DP** multiplies transition probabilities `p * dp[next]` or solves `E[u] = 1 + sum(p * E[v])`.',
          'Even though these four domains look unrelated on the surface, every one rests on the same DP contract: state transitions form an acyclic DAG (tree root-to-leaf/leaf-to-root, growing bitmask cardinality, descending digit index, or bounded moves/Markov steps) so each unique state computes once.',
        ],
        callouts: [
          {
            kind: 'intuition',
            title: 'Constraint Signals Reveal the Advanced DP Family Instantly',
            body: 'Tree input -> Postorder / Rerooting Tree DP (`O(n)`). Tiny `n <= 20` visiting/assigning all items -> Bitmask DP (`O(n * 2^n)` or `O(n^2 * 2^n)`). Counting integers in `[L, R]` up to `10^18` -> Digit DP (`O(digits * state)`). Probability or expected turns -> Expectation DP (`O(states * choices)`).',
          },
        ],
      },
      {
        id: 'ch38-advdp-recognize',
        numberLabel: '38.2',
        heading: 'When to Recognize Each Advanced DP Family',
        paragraphs: [
          'Inspect the input shape and scale (`n` up to `10^5` vs. `n <= 20` vs. `N <= 10^18`) to route immediately:',
        ],
        bullets: [
          'Tree DP (`House Robber III`, `Binary Tree Cameras`): return a tuple `(take, skip)` or `(covered, camera, uncovered)` from postorder DFS on each subtree.',
          'Rerooting Tree DP (`Sum of Distances in Tree`): need an answer for EVERY node as root in `O(n)` total instead of `O(n^2)` restarts. Pass 1 computes subtree sizes & root-0 answer; Pass 2 shifts root `u -> v` via `ans[v] = ans[u] - sub[v] + (n - sub[v])`.',
          'Bitmask DP (`Travelling Salesman`, `Shortest Path Visiting All Nodes`, `Partition to K Equal Sum Subsets`): `n <= 20`, track visited bitset `mask` plus current node/remainder `dp[mask][u]`.',
          'Digit DP (`Numbers At Most N Given Digit Set`, `Count Special Integers`): count valid numbers in `[1..N]` (or `[L..R]` via `solve(R) - solve(L - 1)`) using `(pos, tight, started, maskOrSum)`.',
          'Probability / Expected Value DP (`Knight Probability in Chessboard`, `New 21 Game`, `Soup Servings`): transition forward or backward over fixed probability splits `sum(p_k * nextState)`.',
        ],
        table: {
          headers: ['DP Family', 'Typical `n` Limit', 'Canonical State Tuple', 'Time Complexity'],
          rows: [
            ['Postorder / Rerooting Tree DP', '`n <= 10^5`', '`sub[u], dp[u]` (2 DFS passes)', 'O(n)'],
            ['Bitmask DP (TSP / Assignment)', '`n <= 20`', '`dp[mask][u]` or `dp[mask]`', 'O(n^2 * 2^n) or O(n * 2^n)'],
            ['Tight-Bound Digit DP', '`N <= 10^18` (~19 digits)', '`(pos, tight, started, state)`', 'O(log10(N) * states * 10)'],
            ['Probability / Expectation DP', '`K <= 10^4`', '`dp[step][state]` (or sliding window)', 'O(K * transitions)'],
          ],
        },
      },
      {
        id: 'ch38-advdp-worked-trace',
        numberLabel: '38.3',
        heading: 'Worked Trace: Two-Pass Rerooting Tree DP (Sum of Distances in Tree)',
        paragraphs: [
          'Trace `Sum of Distances in Tree` on `n = 4` with edges `0-1, 0-2, 2-3` to verify how shifting the root across edge `(u, v)` updates total distance in O(1).',
        ],
        workedTrace: {
          title: 'Rerooting DP on 4-Node Tree (0-1, 0-2, 2-3)',
          input: 'n = 4, edges = [(0,1), (0,2), (2,3)]',
          steps: [
            {
              step: 1,
              state: 'Pass 1 Postorder from root 0: sub = [4, 1, 2, 1], ans[0] = 4',
              note: 'From 0: dist(1)=1, dist(2)=1, dist(3)=2 -> ans[0] = 4; subtree sizes are 1 (node 1), 2 (node 2+3), 4 (root 0).',
            },
            {
              step: 2,
              state: 'Pass 2 Preorder shift 0 -> 1: ans[1] = ans[0] - sub[1] + (4 - sub[1]) = 4 - 1 + 3 = 6',
              note: 'Moving root from 0 to 1 moves sub[1]=1 node 1 step closer and (n - sub[1])=3 nodes 1 step farther!',
            },
            {
              step: 3,
              state: 'Pass 2 Preorder shift 0 -> 2: ans[2] = 4 - sub[2] + (4 - sub[2]) = 4 - 2 + 2 = 4',
              note: 'Subtree of 2 ({2,3}) gets 1 closer; remaining ({0,1}) gets 1 farther -> net change 0.',
            },
            {
              step: 4,
              state: 'Pass 2 Preorder shift 2 -> 3: ans[3] = ans[2] - sub[3] + (4 - sub[3]) = 4 - 1 + 3 = 6 -> ans = [4, 6, 4, 6]',
              note: 'All 4 roots solved in O(n) total time across two linear passes.',
            },
          ],
        },
        labPresetId: 'knapsack-01',
      },
      {
        id: 'ch38-advdp-invariant',
        numberLabel: '38.4',
        heading: 'Why It Works (Rerooting Conservation, Bitmask Ordering & Digit Tightness)',
        paragraphs: [
          'In **Rerooting DP**, shifting root from parent `u` to adjacent child `v` partitions the tree into `sub[v]` vertices inside `v`’s subtree (every single one moves 1 edge CLOSER) and `n - sub[v]` vertices outside (every single one moves 1 edge FARTHER). Hence `ans[v] = ans[u] - sub[v] + (n - sub[v])` is exact and O(1) per edge.',
          'In **Bitmask DP**, every bit transition `nextMask = mask | (1 << v)` strictly increases the popcount (and integer value `nextMask > mask`), guaranteeing an acyclic topological order `mask = 0 .. (1 << n) - 1`! In **Digit DP**, `tight == true` only persists when the prefix equals `N[0..pos-1]` AND the chosen digit `d` equals `N[pos]`; choosing any `d < N[pos]` sets `nextTight = false`, freeing all remaining suffixes to use `0..9` (`started` handles leading zeros separately so `007` isn’t penalized for repeated `0`s!).',
        ],
        callouts: [
          {
            kind: 'invariant',
            title: 'Memoize Only `tight == false` States Across Multiple Queries (Or Include `(pos, tight, started, state)`)',
            body: 'In Digit DP, `tight == true` states occur along only 1 path (`O(digits)` steps), while `tight == false` states generalize across every valid number prefix. Also track `started` explicitly so leading zeros (`0005`) do not falsely trigger digit-uniqueness masks or adjacency penalties!',
          },
        ],
        table: {
          headers: ['Technique', 'Core Invariant', 'Key Pitfall Avoided'],
          rows: [
            ['Rerooting DP', '`ans[v]` derives from `ans[u]` in `O(1)` using subtree vs. complement partition', 'Pass `parent` in undirected tree DFS to prevent cycles'],
            ['Bitmask DP', 'Submasks have strictly smaller values (`mask < mask | (1<<v)`)', 'Verify `n <= 20` before allocating `1 << n` arrays'],
            ['Digit DP', '`tight = tight && (d == limit)` + separate `started` flag', 'Do NOT put `0` in used-digit mask while `!started`'],
            ['Probability DP', 'Probabilities along outgoing branches sum to 1 (or conditional survival)', 'Never multiply unnormalized counts; keep `double` precision'],
          ],
        },
      },
      {
        id: 'ch38-advdp-mistakes',
        numberLabel: '38.5',
        heading: 'Common Mistakes & Edge Cases',
        paragraphs: [
          'Advanced DP problems fail quietly on leading zeros in Digit DP, parent loops in undirected trees, and `1 << n` overflow/memory limits.',
        ],
        bullets: [
          'Forgetting `started` (`leadingZero`) in Digit DP: counting numbers `<= 100` with unique digits marks digit `0` as "used" on leading padding (`005` -> `0` twice!), dropping valid numbers like `5`!',
          'Applying bitmask `1 << n` when `n > 22` (or forgetting `1L << n` when `n >= 31`): `2^20` is `1,048,576` (~4 MB), while `2^25` is `33.5M` and explodes time/memory.',
          'Infinite loops in cyclic Expectation DP (`E[u] = 1 + sum(p * E[v])` with back-edges): when expectations reference cyclic states (e.g., Markov chains with restarts or self-loops `p * E[u]`), algebraically isolate `E[u]` on the LHS (`(1 - p) * E[u] = ...`) or iterate/Gaussian-eliminate instead of naive memoization!',
          'Mixing up Tree DP `parent` guard: tree inputs give undirected edges; forgetting `if (v == parent) continue;` recurses infinitely.',
        ],
        callouts: [
          {
            kind: 'warning',
            title: 'Self-Loops in Expected Value DP Break Plain Memoization',
            body: 'If state `u` can transition back to `u` with probability `p` (`E[u] = 1 + p * E[u] + ...`), plain DFS memoization recurses forever! Solve algebraically: `(1 - p) * E[u] = 1 + ...`, dividing by `(1 - p)`.',
          },
        ],
      },
      {
        id: 'ch38-advdp-implementations',
        numberLabel: '38.6',
        heading: 'Reference Implementations (Rerooting, Bitmask TSP, Digit DP & Probability)',
        paragraphs: [
          'Each snippet captures the minimal reusable skeleton for its Advanced DP category.',
        ],
        codeBlocks: {
          java: {
            filename: 'AdvancedDpPatterns.java',
            note: 'Reference Java implementations: Rerooting Tree DP, Bitmask TSP, Digit DP, and Knight Probability.',
            code: `import java.util.*;

public class AdvancedDpPatterns {
    // 1. Rerooting Tree DP: Sum of Distances in Tree O(n)
    public static int[] sumOfDistancesInTree(int n, int[][] edges) {
        List<List<Integer>> adj = new ArrayList<>(n);
        for (int i = 0; i < n; i++) adj.add(new ArrayList<>());
        for (int[] e : edges) { adj.get(e[0]).add(e[1]); adj.get(e[1]).add(e[0]); }
        int[] sub = new int[n], ans = new int[n];
        dfsSub(0, -1, adj, sub, ans);
        dfsReroot(0, -1, n, adj, sub, ans);
        return ans;
    }

    private static void dfsSub(int u, int p, List<List<Integer>> adj, int[] sub, int[] ans) {
        sub[u] = 1;
        for (int v : adj.get(u)) {
            if (v == p) continue;
            dfsSub(v, u, adj, sub, ans);
            sub[u] += sub[v];
            ans[u] += ans[v] + sub[v];
        }
    }

    private static void dfsReroot(int u, int p, int n, List<List<Integer>> adj, int[] sub, int[] ans) {
        for (int v : adj.get(u)) {
            if (v == p) continue;
            ans[v] = ans[u] - sub[v] + (n - sub[v]);
            dfsReroot(v, u, n, adj, sub, ans);
        }
    }

    // 2. Bitmask DP: Shortest Hamiltonian Path starting from node 0 O(n^2 * 2^n)
    public static int tspMinCost(int[][] cost) {
        int n = cost.length;
        int full = (1 << n) - 1;
        int INF = Integer.MAX_VALUE / 4;
        int[][] dp = new int[1 << n][n];
        for (int[] row : dp) Arrays.fill(row, INF);
        dp[1][0] = 0;

        for (int mask = 1; mask <= full; mask++) {
            for (int u = 0; u < n; u++) {
                if ((mask & (1 << u)) == 0 || dp[mask][u] == INF) continue;
                for (int v = 0; v < n; v++) {
                    if ((mask & (1 << v)) == 0) {
                        int nextMask = mask | (1 << v);
                        dp[nextMask][v] = Math.min(dp[nextMask][v], dp[mask][u] + cost[u][v]);
                    }
                }
            }
        }
        int best = INF;
        for (int u = 0; u < n; u++) best = Math.min(best, dp[full][u]);
        return best;
    }

    // 3. Digit DP: Count integers in [1..N] with all unique digits
    public static int countSpecialNumbers(int n) {
        char[] s = String.valueOf(n).toCharArray();
        Integer[][][][] memo = new Integer[s.length][2][2][1 << 10];
        return digitDfs(0, 1, 0, 0, s, memo);
    }

    private static int digitDfs(int pos, int tight, int started, int mask,
                                char[] s, Integer[][][][] memo) {
        if (pos == s.length) return started;
        if (memo[pos][tight][started][mask] != null) return memo[pos][tight][started][mask];
        int limit = tight == 1 ? s[pos] - '0' : 9;
        int total = 0;
        for (int d = 0; d <= limit; d++) {
            int nextTight = (tight == 1 && d == limit) ? 1 : 0;
            if (started == 0 && d == 0) {
                total += digitDfs(pos + 1, nextTight, 0, mask, s, memo);
            } else if ((mask & (1 << d)) == 0) {
                total += digitDfs(pos + 1, nextTight, 1, mask | (1 << d), s, memo);
            }
        }
        return memo[pos][tight][started][mask] = total;
    }

    // 4. Probability DP: Knight Probability after k moves on n x n board
    public static double knightProbability(int n, int k, int row, int col) {
        int[][] dirs = {{-2,-1},{-2,1},{-1,-2},{-1,2},{1,-2},{1,2},{2,-1},{2,1}};
        double[][] dp = new double[n][n];
        dp[row][col] = 1.0;
        for (int step = 0; step < k; step++) {
            double[][] next = new double[n][n];
            for (int r = 0; r < n; r++) {
                for (int c = 0; c < n; c++) {
                    if (dp[r][c] == 0.0) continue;
                    for (int[] d : dirs) {
                        int nr = r + d[0], nc = c + d[1];
                        if (nr >= 0 && nr < n && nc >= 0 && nc < n) {
                            next[nr][nc] += dp[r][c] / 8.0;
                        }
                    }
                }
            }
            dp = next;
        }
        double ans = 0.0;
        for (double[] r : dp) for (double p : r) ans += p;
        return ans;
    }

    public static void main(String[] args) {
        System.out.println("Reroot: " + Arrays.toString(
            sumOfDistancesInTree(4, new int[][]{{0,1},{0,2},{2,3}}))); // [4, 6, 4, 6]
        System.out.println("Special <= 20: " + countSpecialNumbers(20)); // 19
    }
}`,
          },
          cpp: {
            filename: 'advanced_dp_patterns.cpp',
            note: 'Reference C++20 Rerooting, Bitmask TSP, Digit DP, and Knight Probability.',
            code: `#include <algorithm>
#include <cstring>
#include <iostream>
#include <string>
#include <utility>
#include <vector>

void dfsSub(int u, int p, const std::vector<std::vector<int>>& adj,
            std::vector<int>& sub, std::vector<int>& ans) {
    sub[u] = 1;
    for (int v : adj[u]) {
        if (v == p) continue;
        dfsSub(v, u, adj, sub, ans);
        sub[u] += sub[v];
        ans[u] += ans[v] + sub[v];
    }
}

void dfsReroot(int u, int p, int n, const std::vector<std::vector<int>>& adj,
               const std::vector<int>& sub, std::vector<int>& ans) {
    for (int v : adj[u]) {
        if (v == p) continue;
        ans[v] = ans[u] - sub[v] + (n - sub[v]);
        dfsReroot(v, u, n, adj, sub, ans);
    }
}

int tspMinCost(const std::vector<std::vector<int>>& cost) {
    int n = static_cast<int>(cost.size()), full = (1 << n) - 1;
    constexpr int INF = 1e9;
    std::vector<std::vector<int>> dp(1 << n, std::vector<int>(n, INF));
    dp[1][0] = 0;
    for (int mask = 1; mask <= full; ++mask) {
        for (int u = 0; u < n; ++u) {
            if (!(mask & (1 << u)) || dp[mask][u] == INF) continue;
            for (int v = 0; v < n; ++v) {
                if (!(mask & (1 << v))) {
                    int nm = mask | (1 << v);
                    dp[nm][v] = std::min(dp[nm][v], dp[mask][u] + cost[u][v]);
                }
            }
        }
    }
    return *std::min_element(dp[full].begin(), dp[full].end());
}

int countSpecialNumbers(int n) {
    std::string s = std::to_string(n);
    int len = static_cast<int>(s.size());
    std::vector<int> memo(len * 2 * 2 * 1024, -1);
    auto idx = [](int p, int t, int st, int m) { return (((p * 2 + t) * 2 + st) * 1024) + m; };
    auto dfs = [&](auto& self, int pos, int tight, int started, int mask) -> int {
        if (pos == len) return started;
        int& ref = memo[idx(pos, tight, started, mask)];
        if (ref != -1) return ref;
        int limit = tight ? (s[pos] - '0') : 9, total = 0;
        for (int d = 0; d <= limit; ++d) {
            int nt = (tight && d == limit) ? 1 : 0;
            if (!started && d == 0) total += self(self, pos + 1, nt, 0, mask);
            else if (!(mask & (1 << d))) total += self(self, pos + 1, nt, 1, mask | (1 << d));
        }
        return ref = total;
    };
    return dfs(dfs, 0, 1, 0, 0);
}

int main() {
    std::vector<std::vector<int>> adj(4);
    for (auto [u, v] : std::vector<std::pair<int, int>>{{0,1},{0,2},{2,3}}) {
        adj[u].push_back(v); adj[v].push_back(u);
    }
    std::vector<int> sub(4, 0), ans(4, 0);
    dfsSub(0, -1, adj, sub, ans);
    dfsReroot(0, -1, 4, adj, sub, ans);
    for (int x : ans) std::cout << x << " "; // 4 6 4 6
    std::cout << "\\n" << countSpecialNumbers(20) << "\\n"; // 19
}`,
          },
          python: {
            filename: 'advanced_dp_patterns.py',
            note: 'Concise Python Rerooting, Bitmask TSP, Digit DP, and Knight Probability.',
            code: `from functools import lru_cache


def sum_of_distances_in_tree(n: int, edges: list[tuple[int, int]]) -> list[int]:
    adj: list[list[int]] = [[] for _ in range(n)]
    for u, v in edges:
        adj[u].append(v)
        adj[v].append(u)
    sub = [0] * n
    ans = [0] * n

    def dfs1(u: int, p: int) -> None:
        sub[u] = 1
        for v in adj[u]:
            if v != p:
                dfs1(v, u)
                sub[u] += sub[v]
                ans[u] += ans[v] + sub[v]

    def dfs2(u: int, p: int) -> None:
        for v in adj[u]:
            if v != p:
                ans[v] = ans[u] - sub[v] + (n - sub[v])
                dfs2(v, u)

    dfs1(0, -1)
    dfs2(0, -1)
    return ans


def count_special_numbers(n: int) -> int:
    s = str(n)

    @lru_cache(maxsize=None)
    def dfs(pos: int, tight: bool, started: bool, mask: int) -> int:
        if pos == len(s):
            return 1 if started else 0
        limit = int(s[pos]) if tight else 9
        total = 0
        for d in range(limit + 1):
            nt = tight and (d == limit)
            if not started and d == 0:
                total += dfs(pos + 1, nt, False, mask)
            elif not (mask & (1 << d)):
                total += dfs(pos + 1, nt, True, mask | (1 << d))
        return total

    return dfs(0, True, False, 0)


def knight_probability(n: int, k: int, row: int, col: int) -> float:
    dirs = ((-2, -1), (-2, 1), (-1, -2), (-1, 2), (1, -2), (1, 2), (2, -1), (2, 1))
    dp = [[0.0] * n for _ in range(n)]
    dp[row][col] = 1.0
    for _ in range(k):
        nxt = [[0.0] * n for _ in range(n)]
        for r in range(n):
            for c in range(n):
                if dp[r][c]:
                    for dr, dc in dirs:
                        nr, nc = r + dr, c + dc
                        if 0 <= nr < n and 0 <= nc < n:
                            nxt[nr][nc] += dp[r][c] / 8.0
        dp = nxt
    return sum(sum(r) for r in dp)`,
          },
        },
      },
    ],
    recallQuestions: [
      {
        id: 'rc-ch38-advdp-1',
        question: 'In Rerooting Tree DP (`Sum of Distances in Tree`), explain why `ans[v] = ans[u] - sub[v] + (n - sub[v])`.',
        answer: 'Moving the root from parent `u` to child `v` brings all `sub[v]` vertices in `v`’s subtree 1 edge closer and pushes all `n - sub[v]` outside vertices 1 edge farther.',
        explanation: 'This O(1) transition computes answers for all `n` roots in two linear passes (`O(n)` total).',
      },
      {
        id: 'rc-ch38-advdp-2',
        question: 'In Digit DP, why do we separate `started` (leading zero flag) from `tight`?',
        answer: 'While `!started`, placing digit `0` represents padding rather than an actual chosen digit, so it must not enter `mask` or count toward digit constraints.',
        explanation: 'Without `started`, valid numbers like `5` (`005` in a 3-digit loop) would fail unique-digit checks due to repeated leading zeros.',
      },
      {
        id: 'rc-ch38-advdp-3',
        question: 'Why does Bitmask DP allow iterating `mask` strictly from `1` up to `(1 << n) - 1`?',
        answer: 'Setting an unused bit `mask | (1 << v)` always increases the integer value of `mask`, ensuring smaller dependency masks appear earlier.',
        explanation: 'Every subset transition forms a strict DAG ordered by ascending integer mask.',
      },
      {
        id: 'rc-ch38-advdp-4',
        question: 'How do you handle a self-loop `p * E[u]` inside an Expected Value DP equation?',
        answer: 'Move `p * E[u]` algebraically to the left side (`(1 - p) * E[u] = ...`) and divide by `(1 - p)` instead of recursing back into `u`.',
        explanation: 'Leaving `E[u]` on both sides creates an infinite cycle in memoization.',
      },
    ],
    revisionPoints: [
      'Use 2-pass Tree DP (postorder subtree aggregation + preorder rerooting) when every node needs a global tree result in `O(n)`.',
      'Whenever `n <= 20` and subsets matter, bitmask `dp[mask][u]` runs in `O(n^2 * 2^n)` with guaranteed DAG mask ordering.',
      'Digit DP always carries `(pos, tight, started, state)` so leading zeros never corrupt digit rules; compute `[L, R]` via `f(R) - f(L - 1)`.',
      'Probability DP sums weighted branch probabilities; isolate self-loops `E[u]` algebraically before evaluating expectations.',
    ],
    exerciseGroups: [],
  }),
];

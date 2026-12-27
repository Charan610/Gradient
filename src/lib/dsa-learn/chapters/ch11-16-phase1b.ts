import { defineLesson, officialAlgoMasterUrl } from '../curriculum-helpers';
import type { DsaLearnLesson } from '../manifest-schema';

/**
 * Phase 1B Lessons: Chapters 11–16
 * - Ch 11: Prefix Sums & Difference Arrays
 * - Ch 12: Kadane's Algorithm
 * - Ch 13: Binary Search & Search on Answer
 * - Ch 14: Cyclic Sort & In-Place Placement
 * - Ch 15: Bit Manipulation & Bitmasks
 * - Ch 16: Matrix Operations & In-Place Grid Transforms
 */
export const CH11_16_LESSONS: readonly DsaLearnLesson[] = [
  // ============================================================================
  // CHAPTER 11: PREFIX SUMS & DIFFERENCE ARRAYS
  // ============================================================================
  defineLesson({
    id: 'dsa-ch11-prefix-sums',
    slug: 'prefix-sums',
    chapterNumber: 11,
    phaseId: '1',
    orderInChapter: 1,
    title: 'Prefix Sums & Difference Arrays',
    subtitle:
      'Answer static 1D and 2D range sum queries in O(1), count target subarrays with negative numbers via Prefix + HashMap, and apply offline range increments in O(1) using Difference Arrays.',
    type: 'pattern',
    priority: 'core',
    optional: false,
    officialRefUrl: officialAlgoMasterUrl('prefix-sums'),
    videoIds: ['vid-11-1'],
    diagramIds: ['diagram-ch11-prefix-sum'],
    labId: 'prefix-sum',
    sections: [
      {
        id: 'intuition-and-basics',
        numberLabel: '11.1',
        heading: 'Core Idea: Precompute Once, Subtract in O(1)',
        paragraphs: [
          'If an immutable array receives Q range-sum queries `sum(l..r)`, summing `[l..r]` from scratch each time costs O(Q * n). Prefix Sums eliminate repeated work by precomputing a cumulative array `pref` of length `n + 1` where `pref[0] = 0` and `pref[i + 1] = pref[i] + nums[i]`. Every elements before index `l` cancels out upon subtraction: `sum(l..r) = pref[r + 1] - pref[l]` in O(1) with zero special case for `l = 0`.',
          'Three powerful extensions generalize this idea across Phase 1: (1) **Prefix + HashMap (`pref - k`)** counts subarrays summing to target `k` even when negative numbers break Sliding Window—if running sum is `P`, any prior prefix equal to `P - k` defines a valid ending-here subarray; (2) **2D Prefix Sums** compute any subrectangle sum in O(1) via inclusion-exclusion (`pref[r2+1][c2+1] - pref[r1][c2+1] - pref[r2+1][c1] + pref[r1][c1]`); and (3) **Difference Arrays**, the exact inverse of prefix sums, record `+val` at `diff[l]` and `-val` at `diff[r + 1]` in O(1) per batch range update, then reconstruct the final array with one O(n) prefix pass.',
        ],
        bullets: [
          'Sentinel `(n + 1)` indexing: defining `pref[0] = 0` makes `pref[r + 1] - pref[l]` uniform across all `0 <= l <= r < n`.',
          'Prefix + HashMap seeding: always seed `freq.put(0L, 1)` BEFORE the loop so subarrays starting at index `0` (`pref == k`) are counted properly.',
          'Modulo prefix residues: for "Subarray Sums Divisible by K", track normalized residue `((pref % k) + k) % k` in the frequency map.',
          'Prefix/Suffix Products: when division is disallowed (or `0` appears), pair a left-to-right prefix product with a right-to-left suffix accumulator in O(1) extra space.',
        ],
        callouts: [
          {
            kind: 'intuition',
            title: 'Prefix + HashMap vs Sliding Window',
            body: 'Sliding Window requires monotonicity (shrinking left decreases sum), which fails when negative integers appear. Prefix + HashMap works for ANY positive, zero, or negative values because `pref[j] - pref[i] = k` is pure algebra.',
          },
        ],
        diagramId: 'diagram-ch11-prefix-sum',
      },
      {
        id: 'when-to-recognize',
        numberLabel: '11.2',
        heading: 'When to Recognize Prefix Sums & Difference Arrays',
        paragraphs: [
          'Choose between static Prefix Sums, Prefix + HashMap, Difference Arrays, and mutable Range Trees based on whether queries are static, exact-target with negatives, or interleaved with point updates.',
        ],
        table: {
          headers: ['Problem Signal', 'Pattern Variant', 'Key Formula / State', 'Time / Space'],
          rows: [
            ['Many range sum queries on static 1D array', '1D Prefix Sum', '`pref[r + 1] - pref[l]`', 'O(n) build, O(1) query / O(n)'],
            ['Count/longest subarray with sum `== k` (with negatives)', 'Prefix + HashMap', 'Lookup `pref - k` before insert; seed `{0: 1}`', 'O(n) / O(n)'],
            ['Subarray sum divisible by `k`', 'Modulo Prefix Map', 'Store `((pref % k) + k) % k`', 'O(n) / O(min(n, k))'],
            ['2D immutable submatrix sum queries', '2D Inclusion-Exclusion', '`+bottomRight - top - left + topLeft`', 'O(mn) build, O(1) query / O(mn)'],
            ['Batch offline range additions `[l..r] += v`', 'Difference Array', '`diff[l] += v; diff[r + 1] -= v` -> prefix sum', 'O(1) update, O(n) finalize'],
            ['Interleaved point updates + dynamic queries', 'Fenwick / Segment Tree (Ch 41)', 'Logarithmic partial trees', 'O(log n) update & query'],
          ],
        },
      },
      {
        id: 'worked-trace-and-lab',
        numberLabel: '11.3',
        heading: 'Worked Trace & Interactive Lab: 1D Prefix Build & Range Query',
        paragraphs: [
          'Trace the default preset of the attached Prefix Sums lab (`nums = [2, 4, 1, 5, 3, 6]`, querying `[1..4]`), then switch to the "Subarray Sum Equals K = 3 on [1, 2, 3, -2, 5]" preset inside the lab to watch negative numbers work effortlessly with the prefix frequency map.',
        ],
        workedTrace: {
          title: '1D Prefix Sum & O(1) Range Query [1..4] on [2, 4, 1, 5, 3, 6]',
          input: 'nums = [2, 4, 1, 5, 3, 6], query = [1, 4]',
          steps: [
            {
              step: 0,
              state: 'prefix = [0]',
              note: 'Prepend sentinel prefix[0] = 0 so 0-indexed ranges require no conditional branch.',
            },
            {
              step: 1,
              state: 'i = 0..2 -> prefix = [0, 2, 6, 7]',
              note: 'Accumulate prefix[1]=2, prefix[2]=6, prefix[3]=7.',
            },
            {
              step: 2,
              state: 'i = 3..5 -> prefix = [0, 2, 6, 7, 12, 15, 21]',
              note: 'Finish building full prefix array in one O(n) pass.',
            },
            {
              step: 3,
              state: 'sum[1..4] = prefix[5] - prefix[1] = 15 - 2 = 13',
              note: 'Verify slice [4, 1, 5, 3]: 4 + 1 + 5 + 3 = 13 answered in O(1) subtraction.',
            },
          ],
        },
        labPresetId: 'range-query-default',
      },
      {
        id: 'why-it-works-and-complexity',
        numberLabel: '11.4',
        heading: 'Why It Works (Telescoping & Inclusion-Exclusion Proofs)',
        paragraphs: [
          'By definition `pref[k] = nums[0] + nums[1] + ... + nums[k - 1]`. Subtracting `pref[l]` from `pref[r + 1]` cancels every term from `0` through `l - 1`, leaving strictly `nums[l] + ... + nums[r]`. In `Subarray Sum Equals K`, `sum(i..j) = k` iff `pref[j + 1] - pref[i] = k`, i.e., `pref[i] = pref[j + 1] - k`. Tracking counts of earlier `pref[i]` values in a map counts all valid start indices `i <= j` simultaneously in O(1).',
          'In 2D prefix sums, `pref[r2 + 1][c2 + 1]` covers rectangle `[0..r2] x [0..c2]`. Subtracting the top strip `pref[r1][c2 + 1]` and left strip `pref[r2 + 1][c1]` removes the top-left overlap `[0..r1-1] x [0..c1-1]` twice, so adding `pref[r1][c1]` restores the exact inclusion-exclusion count.',
        ],
        callouts: [
          {
            kind: 'invariant',
            title: 'Difference Array Telescoping Recovery',
            body: 'Adding `+v` at `diff[l]` causes every prefix index `>= l` to increase by `+v`; placing `-v` at `diff[r + 1]` cancels that `+v` for every index `>= r + 1`, confining the net change strictly to `[l..r]`.',
          },
        ],
        table: {
          headers: ['Operation', 'Time Complexity', 'Space Complexity', 'Notes'],
          rows: [
            ['1D Prefix Build / Query', 'O(n) build / O(1) query', 'O(n)', 'Use 64-bit `long` / `long long`'],
            ['Prefix + HashMap Count (`== k`)', 'O(n) expected', 'O(n)', 'Handles negative, zero, and positive values'],
            ['2D Prefix Matrix Build / Query', 'O(m * n) build / O(1) query', 'O(m * n)', 'Inclusion-exclusion over `(m+1) x (n+1)`'],
            ['Difference Array Updates + Build', 'O(1) per update + O(n) final', 'O(n)', 'Allocate `n + 1` to guard `r + 1 == n`'],
          ],
        },
      },
      {
        id: 'common-mistakes-and-edge-cases',
        numberLabel: '11.5',
        heading: 'Common Mistakes & Edge Cases',
        paragraphs: [
          'Prefix sum algorithms are concise, yet tiny order-of-operations mistakes on map updates or signed modulo arithmetic routinely break edge cases.',
        ],
        bullets: [
          'Forgetting `{0: 1}` seed or inserting BEFORE looking up: if you insert `prefix` into `freq` BEFORE looking up `prefix - k`, then when `k = 0`, `prefix - 0` matches the current index itself (falsely counting an empty subarray)! Always look up `prefix - k` FIRST, then increment `freq[prefix]`.',
          'Negative modulo trap in Java and C++: `-1 % 5` evaluates to `-1`, whereas `4` is the canonical residue class in `[0, k - 1]`. Always normalize via `((prefix % k) + k) % k`.',
          'Difference array out-of-bounds at `r == n - 1`: allocate `diff` of size `n + 1` (or guard `if (r + 1 < n) diff[r + 1] -= val;`) so updating through the last element never crashes.',
          '32-bit signed integer overflow: summing `10^5` elements up to `+-10^9` reaches `+-10^14`. Always store prefix sums in `long` (Java) or `long long` (C++).',
        ],
        callouts: [
          {
            kind: 'warning',
            title: 'Look Up `pref - k` Before Updating `freq[pref]`',
            body: 'Even if `k != 0` in one problem, enforcing lookup-before-insert as a strict muscle memory prevents self-matching bugs whenever `k = 0` appears.',
          },
        ],
      },
      {
        id: 'reference-implementations',
        numberLabel: '11.6',
        heading: 'Runnable Reference Examples (1D, Prefix+HashMap, 2D & Difference Array)',
        paragraphs: [
          'Java (default), C++, and Python templates below cover all four core Phase 1 prefix patterns using 64-bit accumulators where sums can exceed 32-bit bounds.',
        ],
        codeBlocks: {
          java: {
            filename: 'PrefixSumsAndDiff.java',
            note: 'Reference Java implementation (default language; JDK 17+).',
            code: `import java.util.Arrays;
import java.util.HashMap;
import java.util.Map;

public class PrefixSumsAndDiff {
    // 1. 1D Prefix Sum range query [l..r]
    public static long[] buildPrefix(int[] nums) {
        long[] pref = new long[nums.length + 1];
        for (int i = 0; i < nums.length; i++) {
            pref[i + 1] = pref[i] + nums[i];
        }
        return pref;
    }

    public static long queryRange(long[] pref, int l, int r) {
        return pref[r + 1] - pref[l];
    }

    // 2. Subarray Sum Equals K (works with negatives & k == 0)
    public static int subarraySumEqualsK(int[] nums, long k) {
        Map<Long, Integer> freq = new HashMap<>();
        freq.put(0L, 1);
        long pref = 0;
        int count = 0;
        for (int x : nums) {
            pref += x;
            count += freq.getOrDefault(pref - k, 0);
            freq.merge(pref, 1, Integer::sum);
        }
        return count;
    }

    // 3. 2D Prefix Matrix (Inclusion-Exclusion)
    public static long[][] build2DPrefix(int[][] mat) {
        int m = mat.length, n = mat[0].length;
        long[][] p = new long[m + 1][n + 1];
        for (int r = 0; r < m; r++) {
            for (int c = 0; c < n; c++) {
                p[r + 1][c + 1] = mat[r][c] + p[r][c + 1] + p[r + 1][c] - p[r][c];
            }
        }
        return p;
    }

    public static long sumRegion(long[][] p, int r1, int c1, int r2, int c2) {
        return p[r2 + 1][c2 + 1] - p[r1][c2 + 1] - p[r2 + 1][c1] + p[r1][c1];
    }

    // 4. Difference Array batch updates: each update is [l, r, val]
    public static long[] applyRangeAdds(int n, int[][] updates) {
        long[] diff = new long[n + 1];
        for (int[] u : updates) {
            diff[u[0]] += u[2];
            if (u[1] + 1 < n) diff[u[1] + 1] -= u[2];
        }
        long[] out = new long[n];
        long running = 0;
        for (int i = 0; i < n; i++) {
            running += diff[i];
            out[i] = running;
        }
        return out;
    }

    public static void main(String[] args) {
        long[] pref = buildPrefix(new int[]{2, 4, 1, 5, 3, 6});
        System.out.println("Range [1..4]: " + queryRange(pref, 1, 4)); // 13
        System.out.println("Subarray sum == 3: " + subarraySumEqualsK(new int[]{1, 2, 3, -2, 5}, 3)); // 2
        System.out.println("Diff array: " + Arrays.toString(applyRangeAdds(5, new int[][]{{1, 3, 2}, {2, 4, 3}})));
    }
}`,
          },
          cpp: {
            filename: 'prefix_sums_and_diff.cpp',
            note: 'Reference C++17 implementation preserving 64-bit sums.',
            code: `#include <iostream>
#include <unordered_map>
#include <vector>

std::vector<long long> buildPrefix(const std::vector<int>& nums) {
    std::vector<long long> pref(nums.size() + 1, 0);
    for (std::size_t i = 0; i < nums.size(); ++i) pref[i + 1] = pref[i] + nums[i];
    return pref;
}

int subarraySumEqualsK(const std::vector<int>& nums, long long k) {
    std::unordered_map<long long, int> freq;
    freq[0] = 1;
    long long pref = 0;
    int count = 0;
    for (int x : nums) {
        pref += x;
        auto it = freq.find(pref - k);
        if (it != freq.end()) count += it->second;
        ++freq[pref];
    }
    return count;
}

std::vector<long long> applyRangeAdds(int n, const std::vector<std::vector<int>>& updates) {
    std::vector<long long> diff(n + 1, 0);
    for (const auto& u : updates) {
        diff[u[0]] += u[2];
        if (u[1] + 1 < n) diff[u[1] + 1] -= u[2];
    }
    std::vector<long long> out(n, 0);
    long long running = 0;
    for (int i = 0; i < n; ++i) {
        running += diff[i];
        out[i] = running;
    }
    return out;
}

int main() {
    auto pref = buildPrefix({2, 4, 1, 5, 3, 6});
    std::cout << (pref[5] - pref[1]) << "\\n"; // 13
    std::cout << subarraySumEqualsK({1, 2, 3, -2, 5}, 3) << "\\n"; // 2
}`,
          },
          python: {
            filename: 'prefix_sums_and_diff.py',
            note: 'Concise Python 3 implementation.',
            code: `from collections import defaultdict


def build_prefix(nums: list[int]) -> list[int]:
    pref = [0] * (len(nums) + 1)
    for i, x in enumerate(nums):
        pref[i + 1] = pref[i] + x
    return pref


def subarray_sum_equals_k(nums: list[int], k: int) -> int:
    freq: dict[int, int] = defaultdict(int)
    freq[0] = 1
    pref = count = 0
    for x in nums:
        pref += x
        count += freq[pref - k]
        freq[pref] += 1
    return count


def apply_range_adds(n: int, updates: list[list[int]]) -> list[int]:
    diff = [0] * (n + 1)
    for l, r, val in updates:
        diff[l] += val
        diff[r + 1] -= val
    out = [0] * n
    running = 0
    for i in range(n):
        running += diff[i]
        out[i] = running
    return out`,
          },
        },
      },
    ],
    recallQuestions: [
      {
        id: 'rc-ch11-1',
        question:
          'In Prefix + HashMap for Subarray Sum Equals K, why must you seed `{0: 1}` initially AND look up `pref - k` before inserting `pref`?',
        answer:
          'Seeding `{0: 1}` accounts for valid subarrays beginning at index `0` where `pref == k`. Looking up `pref - k` before updating `freq[pref]` prevents an empty zero-length subarray from matching itself when `k == 0`.',
        explanation:
          'Both invariants are required together so subarrays `[0..j]` count once and empty slices `[j+1..j]` never count.',
      },
      {
        id: 'rc-ch11-2',
        question:
          'How do you avoid negative remainder bugs in Java or C++ when solving Subarray Sums Divisible by K?',
        answer:
          'Normalize every prefix remainder into `[0, k - 1]` using `int mod = (int) (((pref % k) + k) % k);`.',
        explanation:
          'In Java and C++, `-2 % 5` is `-2`, which would hash separately from `+3` even though their difference is divisible by `5`.',
      },
      {
        id: 'rc-ch11-3',
        question:
          'In the 2D prefix query `p[r2+1][c2+1] - p[r1][c2+1] - p[r2+1][c1] + p[r1][c1]`, why is the `+ p[r1][c1]` term added back?',
        answer:
          'Subtracting both the upper rectangle (`r1` rows) and left rectangle (`c1` cols) removes their overlapping top-left corner `[0..r1-1] x [0..c1-1]` twice, so adding `p[r1][c1]` restores it once.',
        explanation:
          'This is the 2D inclusion-exclusion principle.',
      },
      {
        id: 'rc-ch11-4',
        question:
          'How does a Difference Array turn m batch range increments `[l, r] += delta` into O(m + n) total time?',
        answer:
          'Each update performs only two O(1) edits: `diff[l] += delta` and `diff[r + 1] -= delta`. One final O(n) prefix pass reconstructs every array value.',
        explanation:
          'Difference arrays act as the exact inverse of prefix sums when all range updates precede queries.',
      },
    ],
    revisionPoints: [
      'Always prepend sentinel `pref[0] = 0` (`n + 1` length) so `sum(l..r) = pref[r + 1] - pref[l]` with zero edge branches.',
      'Combine running `pref` with a frequency HashMap (`lookup pref - k` BEFORE `freq[pref]++`, seeded `{0: 1}`) whenever negatives prevent Sliding Window.',
      'Normalize modulo residues via `((pref % k) + k) % k` in Java/C++ so negative sums group cleanly with positive equivalents.',
      'Use 2D `(m+1) x (n+1)` inclusion-exclusion for O(1) static rectangle sums, and Difference Arrays for O(1) offline range additions.',
      'Store cumulative sums in `long` / `long long` to prevent 32-bit overflow.',
    ],
    exerciseGroups: [],
  }),

  // ============================================================================
  // CHAPTER 12: KADANE'S ALGORITHM
  // ============================================================================
  defineLesson({
    id: 'dsa-ch12-kadanes-algorithm',
    slug: 'kadanes-algorithm',
    chapterNumber: 12,
    phaseId: '1',
    orderInChapter: 1,
    title: "Kadane's Algorithm",
    subtitle:
      'Find maximum contiguous subarray sums in O(n) time and O(1) space using the extend-or-restart invariant, handle all-negative inputs safely, and solve circular arrays via total - minSubarray.',
    type: 'pattern',
    priority: 'core',
    optional: false,
    officialRefUrl: officialAlgoMasterUrl('kadanes-algorithm'),
    videoIds: ['vid-12-1'],
    diagramIds: ['diagram-ch12-kadane'],
    labId: 'kadane',
    sections: [
      {
        id: 'intuition-and-basics',
        numberLabel: '12.1',
        heading: 'Core Idea: Extend the Prior Subarray or Restart Fresh',
        paragraphs: [
          "Kadane's Algorithm asks one crisp question at every index i: \"What is the maximum sum of a non-empty contiguous subarray ENDING strictly at index i?\" There are only two ways to build a subarray ending at i: either extend the best subarray ending at `i - 1` (`cur + nums[i]`), or throw away the prior prefix and start fresh right at `nums[i]`.",
          'That yields the iconic one-line transition: `cur = max(nums[i], cur + nums[i])` and `best = max(best, cur)`. Notice that `cur + nums[i] < nums[i]` happens if and only if `cur < 0`—a negative running sum is pure dead weight that can only drag future suffixes down, so resetting `cur` to `nums[i]` is strictly optimal.',
          'Two crucial variants build right on top of Kadane: (1) **Circular Subarray Maximum Sum**: a contiguous subarray in a wrap-around ring either stays inside `[0..n-1]` (standard `maxKadane`) OR wraps around the ends—which means it equals the whole array sum MINUS an unsplit interior **minimum subarray** (`totalSum - minKadane`)! (2) **Maximum Product Subarray**: because multiplying by a negative integer turns the largest positive into the most negative (and the most negative into the largest positive!), track BOTH `curMax` and `curMin` at every index.',
        ],
        bullets: [
          'All-Negative Initialization Rule: NEVER initialize `cur = 0, best = 0` when non-empty subarrays are required! Initialize `cur = nums[0]; best = nums[0];` and loop from `i = 1`.',
          'Circular All-Negative Guard: if every element is negative, `totalSum == minKadane`, making `totalSum - minKadane == 0` (the forbidden empty subarray!). Guard with `if (maxSum < 0) return maxSum;`.',
          'Buy & Sell Stock I equivalence: maximizing `prices[j] - prices[i]` (`j > i`) equals running Kadane on the daily deltas `diff[k] = prices[k] - prices[k - 1]` (or tracking `minPriceSoFar`).',
        ],
        callouts: [
          {
            kind: 'intuition',
            title: 'Why Circular Max Sum Reduces to Min Subarray',
            body: 'Every wrapping subarray leaves behind one contiguous non-wrapping gap in the middle. Maximizing the wrapped sum is algebraically identical to minimizing the discarded interior gap: `wrappedMax = totalSum - minSubarraySum`.',
          },
        ],
        diagramId: 'diagram-ch12-kadane',
      },
      {
        id: 'when-to-recognize',
        numberLabel: '12.2',
        heading: "When to Recognize Kadane's Pattern",
        paragraphs: [
          "Reach for Kadane's state transition whenever you optimize (maximize or minimize) an objective over a single contiguous subarray without fixed length constraints, and the previous suffix interacts with `nums[i]` purely through a scalar state.",
        ],
        table: {
          headers: ['Problem Signal', 'State Variable(s)', 'Transition Formula', 'Contrast Pattern'],
          rows: [
            ['Maximum / Minimum non-empty subarray sum', '`cur, best` initialized to `nums[0]`', '`cur = max(x, cur + x)`', 'Exact sum `== k` -> Prefix + HashMap (Ch 11)'],
            ['Maximum Sum Circular Subarray', '`maxSum, minSum, total`', '`maxSum < 0 ? maxSum : max(maxSum, total - minSum)`', 'Fixed-size wrap -> Sliding Window on doubled array'],
            ['Maximum Product Subarray', '`curMax, curMin, best`', 'Include `x, curMax * x, curMin * x`', 'Zero resets products naturally; track min for negatives'],
            ['Max Subarray Sum with One Deletion', '`keepNoDel, oneDel`', '`oneDel = max(keepNoDel, oneDel + x)`', 'Two-state 1D DP (Ch 31 / Ch 33)'],
          ],
        },
      },
      {
        id: 'worked-trace-and-lab',
        numberLabel: '12.3',
        heading: 'Worked Trace & Interactive Lab: [-2, 1, -3, 4, -1, 2, 1, -5, 4]',
        paragraphs: [
          'Follow the classic Kadane trace below matching the default input of the attached Kadane lab. Watch `currStart` jump whenever restarting at `nums[i]` beats extending a negative sum (`i = 1` and `i = 3`). After verifying the default case, try the "All negative [-5, -2, -8, -1, -4]" preset in the lab.',
        ],
        workedTrace: {
          title: "Kadane's Algorithm on [-2, 1, -3, 4, -1, 2, 1, -5, 4]",
          input: 'nums = [-2, 1, -3, 4, -1, 2, 1, -5, 4]',
          steps: [
            {
              step: 0,
              state: 'i = 0 (-2): cur = -2, best = -2, currRange = [0, 0], bestRange = [0, 0]',
              note: 'Seed cur and best with nums[0] = -2 (not 0!).',
            },
            {
              step: 1,
              state: 'i = 1 (1): restart at 1 (> -2 + 1 = -1) -> cur = 1, best = 1, bestRange = [1, 1]',
              note: 'Prior sum -2 was negative, so restart cleanly at index 1.',
            },
            {
              step: 2,
              state: 'i = 2 (-3): extend 1 + (-3) = -2 -> cur = -2, best = 1, currRange = [1, 2]',
              note: 'Extending beats starting at -3, though cur turns negative.',
            },
            {
              step: 3,
              state: 'i = 3 (4): restart at 4 (> -2 + 4 = 2) -> cur = 4, best = 4, bestRange = [3, 3]',
              note: 'Negative prefix -2 dragged sum down, so start fresh at index 3 (4).',
            },
            {
              step: 4,
              state: 'i = 4..6 (-1, 2, 1): cur = 3 -> 5 -> 6, best = 6, bestRange = [3, 6]',
              note: 'Subarray [4, -1, 2, 1] climbs to peak sum 6 at index 6.',
            },
            {
              step: 5,
              state: 'i = 7..8 (-5, 4): cur = 1 -> 5, best remains 6 at [3, 6]',
              note: 'Final slice [4, -1, 2, 1] across indices [3..6] wins with sum = 6.',
            },
          ],
        },
        labPresetId: 'kadane-classic',
      },
      {
        id: 'why-it-works-and-complexity',
        numberLabel: '12.4',
        heading: 'Why It Works (DP Reduction & Complexity Analysis)',
        paragraphs: [
          'Kadane is space-compressed 1D Dynamic Programming (Chapter 31). Define `dp[i]` as the maximum sum of any non-empty subarray ending at index `i`. Every such subarray either has length 1 (`nums[i]`) or appends `nums[i]` onto a non-empty subarray ending at `i - 1`. By optimal substructure, extending the best subarray ending at `i - 1` yields `dp[i - 1] + nums[i]`, so `dp[i] = max(nums[i], dp[i - 1] + nums[i])`. Because `dp[i]` depends solely on `dp[i - 1]`, keeping a single scalar `cur` reduces space from O(n) to O(1).',
          'For Circular Subarray Maximum Sum, notice every valid non-empty circular subarray belongs to one of two disjoint categories: Case 1 stays within `0..n-1` (captured by `maxSum`), or Case 2 crosses the `n - 1 -> 0` boundary, meaning its complement is a contiguous subarray inside `[1..n-2]` (or `[0..n-1]` except when all elements are negative, where `minSum == total` must be rejected by checking `maxSum < 0`).',
        ],
        callouts: [
          {
            kind: 'invariant',
            title: 'Kadane Loop Invariant',
            body: 'After processing index `i`, `cur` equals the maximum non-empty subarray sum ending at `i`, and `best` equals `max_{0 <= k <= i} cur_k`.',
          },
        ],
        table: {
          headers: ['Approach', 'Time Complexity', 'Extra Space', 'Capabilities'],
          rows: [
            ['Brute Force All Subarrays', 'O(n^2) (with running sum)', 'O(1)', 'Too slow when n > 5,000'],
            ['1D DP Array `dp[n]`', 'O(n)', 'O(n)', 'Explicit recurrence without space compression'],
            ["Classic Kadane's Algorithm", 'O(n)', 'O(1)', 'Max sum + optional `[bestL, bestR]` slice'],
            ['Circular Kadane (`maxSum, minSum`)', 'O(n)', 'O(1)', 'Single pass computing both extrema + total'],
            ['Dual-State Product Kadane', 'O(n)', 'O(1)', 'Tracks `curMax` and `curMin` simultaneously'],
          ],
        },
      },
      {
        id: 'common-mistakes-and-edge-cases',
        numberLabel: '12.5',
        heading: 'Common Mistakes & Edge Cases',
        paragraphs: [
          'Kadane looks effortless in 6 lines, yet three edge cases trip up candidates during interviews.',
        ],
        bullets: [
          'Initializing `best = 0` instead of `nums[0]`: on `[-5, -2, -8, -1, -4]`, `best = 0` falsely returns `0` instead of `-1`. Always seed `cur = nums[0]; best = nums[0];`.',
          'Missing the all-negative guard in Circular Kadane: when all values are negative, `minSum == total`, so `total - minSum = 0` beats the negative `maxSum` unless you explicitly return `maxSum` whenever `maxSum < 0`.',
          'Stale `curMax` while updating `curMin` in Max Product Subarray: if you overwrite `curMax` before computing `curMin`, the new `curMin` reads the wrong `curMax`! Save `prevMax = curMax` (or swap `curMax, curMin` when `x < 0`).',
          'Integer overflow when summing large integers: use `long` / `long long` for `cur`, `best`, and `totalSum`.',
        ],
      },
      {
        id: 'reference-implementations',
        numberLabel: '12.6',
        heading: "Runnable Reference Examples (Classic, Circular & Max Product Kadane)",
        paragraphs: [
          'Java (default), C++, and Python templates below demonstrate classic Kadane (handling all-negative inputs), Circular Subarray Max Sum, and Dual-State Max Product Subarray.',
        ],
        codeBlocks: {
          java: {
            filename: 'KadanePatterns.java',
            note: 'Reference Java implementation (default language; JDK 17+).',
            code: `public class KadanePatterns {
    // 1. Classic Kadane handling all-negative arrays safely
    public static long maxSubArray(int[] nums) {
        long cur = nums[0];
        long best = nums[0];
        for (int i = 1; i < nums.length; i++) {
            cur = Math.max(nums[i], cur + nums[i]);
            best = Math.max(best, cur);
        }
        return best;
    }

    // 2. Maximum Sum Circular Subarray
    public static long maxSubarraySumCircular(int[] nums) {
        long total = nums[0];
        long curMax = nums[0], maxSum = nums[0];
        long curMin = nums[0], minSum = nums[0];

        for (int i = 1; i < nums.length; i++) {
            long x = nums[i];
            total += x;
            curMax = Math.max(x, curMax + x);
            maxSum = Math.max(maxSum, curMax);
            curMin = Math.min(x, curMin + x);
            minSum = Math.min(minSum, curMin);
        }
        // If all elements are negative, maxSum < 0 and total - minSum == 0 (empty!)
        return maxSum < 0 ? maxSum : Math.max(maxSum, total - minSum);
    }

    // 3. Maximum Product Subarray (dual max/min state)
    public static long maxProduct(int[] nums) {
        long curMax = nums[0], curMin = nums[0], best = nums[0];
        for (int i = 1; i < nums.length; i++) {
            long x = nums[i];
            if (x < 0) {
                long tmp = curMax;
                curMax = curMin;
                curMin = tmp;
            }
            curMax = Math.max(x, curMax * x);
            curMin = Math.min(x, curMin * x);
            best = Math.max(best, curMax);
        }
        return best;
    }

    public static void main(String[] args) {
        System.out.println("Classic: " + maxSubArray(new int[]{-2, 1, -3, 4, -1, 2, 1, -5, 4})); // 6
        System.out.println("All neg: " + maxSubArray(new int[]{-5, -2, -8, -1, -4})); // -1
        System.out.println("Circular: " + maxSubarraySumCircular(new int[]{5, -3, 5})); // 10
        System.out.println("Product: " + maxProduct(new int[]{2, 3, -2, 4})); // 6
    }
}`,
          },
          cpp: {
            filename: 'kadane_patterns.cpp',
            note: 'Reference C++17 implementation.',
            code: `#include <algorithm>
#include <iostream>
#include <utility>
#include <vector>

long long maxSubArray(const std::vector<int>& nums) {
    long long cur = nums[0], best = nums[0];
    for (std::size_t i = 1; i < nums.size(); ++i) {
        long long x = nums[i];
        cur = std::max(x, cur + x);
        best = std::max(best, cur);
    }
    return best;
}

long long maxSubarraySumCircular(const std::vector<int>& nums) {
    long long total = nums[0];
    long long curMax = nums[0], maxSum = nums[0];
    long long curMin = nums[0], minSum = nums[0];
    for (std::size_t i = 1; i < nums.size(); ++i) {
        long long x = nums[i];
        total += x;
        curMax = std::max(x, curMax + x);
        maxSum = std::max(maxSum, curMax);
        curMin = std::min(x, curMin + x);
        minSum = std::min(minSum, curMin);
    }
    return maxSum < 0 ? maxSum : std::max(maxSum, total - minSum);
}

long long maxProduct(const std::vector<int>& nums) {
    long long curMax = nums[0], curMin = nums[0], best = nums[0];
    for (std::size_t i = 1; i < nums.size(); ++i) {
        long long x = nums[i];
        if (x < 0) std::swap(curMax, curMin);
        curMax = std::max(x, curMax * x);
        curMin = std::min(x, curMin * x);
        best = std::max(best, curMax);
    }
    return best;
}

int main() {
    std::cout << maxSubArray({-2, 1, -3, 4, -1, 2, 1, -5, 4}) << "\\n"; // 6
    std::cout << maxSubarraySumCircular({5, -3, 5}) << "\\n"; // 10
}`,
          },
          python: {
            filename: 'kadane_patterns.py',
            note: 'Concise Python 3 implementation.',
            code: `def max_sub_array(nums: list[int]) -> int:
    cur = best = nums[0]
    for x in nums[1:]:
        cur = max(x, cur + x)
        best = max(best, cur)
    return best


def max_subarray_sum_circular(nums: list[int]) -> int:
    total = cur_max = max_sum = cur_min = min_sum = nums[0]
    for x in nums[1:]:
        total += x
        cur_max = max(x, cur_max + x)
        max_sum = max(max_sum, cur_max)
        cur_min = min(x, cur_min + x)
        min_sum = min(min_sum, cur_min)
    return max_sum if max_sum < 0 else max(max_sum, total - min_sum)


def max_product(nums: list[int]) -> int:
    cur_max = cur_min = best = nums[0]
    for x in nums[1:]:
        if x < 0:
            cur_max, cur_min = cur_min, cur_max
        cur_max = max(x, cur_max * x)
        cur_min = min(x, cur_min * x)
        best = max(best, cur_max)
    return best`,
          },
        },
      },
    ],
    recallQuestions: [
      {
        id: 'rc-ch12-1',
        question:
          'Why does resetting `cur` to `nums[i]` whenever `cur + nums[i] < nums[i]` never miss an optimal subarray?',
        answer:
          'That inequality holds only when `cur < 0`. Any prior subarray whose sum is negative strictly reduces the sum of whatever suffix starts at `nums[i]`, so dropping it can only improve or match the result.',
        explanation:
          'If `cur >= 0`, keeping it never hurts `nums[i]`, so `max(nums[i], cur + nums[i])` covers both cases cleanly.',
      },
      {
        id: 'rc-ch12-2',
        question:
          'What bug happens on `[-5, -2, -8, -1, -4]` if you initialize `cur = 0` and `best = 0`?',
        answer:
          'The algorithm returns `0` (representing an empty subarray) instead of the true non-empty maximum `-1`.',
        explanation:
          'Initializing `cur = nums[0]` and `best = nums[0]` and starting the loop at index `1` guarantees non-empty subarray selection.',
      },
      {
        id: 'rc-ch12-3',
        question:
          'In Maximum Sum Circular Subarray, why do we return `maxSum` directly when `maxSum < 0` instead of `max(maxSum, total - minSum)`?',
        answer:
          'When `maxSum < 0`, every single array value is negative, so `minSum` spans the entire array (`minSum == total`) and `total - minSum` equals `0` (the invalid empty subarray).',
        explanation:
          'Checking `maxSum < 0` prevents picking the empty complement when all numbers are negative.',
      },
      {
        id: 'rc-ch12-4',
        question:
          'Why does Maximum Product Subarray track `curMin` alongside `curMax`?',
        answer:
          'Multiplying a large negative `curMin` by a negative `nums[i]` flips the sign to create a new maximum positive product.',
        explanation:
          'Because sign flips invert inequalities, swapping `curMax` and `curMin` when `nums[i] < 0` preserves exact optimal substructure.',
      },
    ],
    revisionPoints: [
      'Kadane transition `cur = max(x, cur + x)` discards negative prefixes automatically in O(n) time and O(1) space.',
      'Always initialize `cur = nums[0]; best = nums[0];` and start from `i = 1` so all-negative inputs return the largest negative element, not `0`.',
      'For Circular Subarray Max Sum, compute `maxSum`, `minSum`, and `total` in one pass; return `maxSum` if `maxSum < 0`, else `max(maxSum, total - minSum)`.',
      'For Maximum Product Subarray, track both `curMax` and `curMin` (swapping them whenever `nums[i] < 0`).',
      'Use `long` / `long long` for running sums when `n * |nums[i]|` can exceed 32-bit limits.',
    ],
    exerciseGroups: [],
  }),

  // ============================================================================
  // CHAPTER 13: BINARY SEARCH & SEARCH ON ANSWER
  // ============================================================================
  defineLesson({
    id: 'dsa-ch13-binary-search',
    slug: 'binary-search',
    chapterNumber: 13,
    phaseId: '1',
    orderInChapter: 1,
    title: 'Binary Search & Search on Answer',
    subtitle:
      'Eliminate half of any monotonic search space per step without off-by-one loops using overflow-safe midpoints, lower/upper bound templates, rotated array invariants, and Binary Search on Answer.',
    type: 'pattern',
    priority: 'core',
    optional: false,
    officialRefUrl: officialAlgoMasterUrl('binary-search'),
    videoIds: ['vid-13-1'],
    diagramIds: ['diagram-ch13-binary-search'],
    labId: 'binary-search',
    sections: [
      {
        id: 'intuition-and-basics',
        numberLabel: '13.1',
        heading: 'Core Idea: Monotonic Halving Beyond Just Sorted Arrays',
        paragraphs: [
          'Classic Binary Search locates `target` inside a sorted array by comparing the middle element `mid = lo + (hi - lo) / 2` (never `(lo + hi) / 2`, which overflows 32-bit integers when `lo + hi > 2^31 - 1`) and discarding the half that cannot contain `target`.',
          'However, the true power of Binary Search in interviews lies in **monotonic predicates** (`[F, F, ..., F, T, T, ..., T]`): whenever you can partition a search space into a contiguous prefix of `False` and a contiguous suffix of `True`, binary search finds the exact transition boundary—whether that is `lower_bound` (first index with `nums[i] >= target`), `upper_bound` (first index with `nums[i] > target`), a rotated sorted array (where one half of `[lo..mid]` or `[mid..hi]` is guaranteed sorted), or **Binary Search on Answer** (e.g., finding the smallest banana-eating speed `k` or ship capacity `C` such that `canFinish(mid)` turns `true`).',
        ],
        bullets: [
          'Exact Match Template (`[lo, hi]` closed): `lo = 0, hi = n - 1`, `while (lo <= hi)` returning `mid` on hit, else `lo = mid + 1` or `hi = mid - 1`.',
          'First-True / Lower-Bound Template (`[lo, hi)` half-open): `lo = 0, hi = n`, `while (lo < hi)`: if `ok(mid)` is true, `hi = mid` (keep `mid` as candidate!), else `lo = mid + 1`. Terminates at `lo == hi`.',
          'Last-True Template: use ceiling mid `mid = lo + (hi - lo + 1) / 2` when `lo = mid; else hi = mid - 1;` to prevent an infinite loop when `hi == lo + 1`!',
          'Search on Answer: identify range `[minPossible, maxPossible]` and monotonic `boolean feasible(guess)`, shrinking complexity from `O(Range * n)` to `O(n log Range)`.',
        ],
        callouts: [
          {
            kind: 'intuition',
            title: 'Every Binary Search Is Just Finding the Boundary of F...F T...T',
            body: 'Standard `lower_bound` searches predicate `nums[i] >= target`. Koko Eating Bananas searches predicate `hoursNeeded(speed) <= h`. Once a problem exhibits "if speed X works, every faster speed > X also works," Binary Search on Answer applies immediately.',
          },
        ],
        diagramId: 'diagram-ch13-binary-search',
      },
      {
        id: 'when-to-recognize',
        numberLabel: '13.2',
        heading: 'When to Recognize Binary Search & Parametric Search',
        paragraphs: [
          'Large input sizes can rule out a quadratic scan. Before using binary search on an unsorted input, identify an ordered answer range and prove that feasibility changes at most once along it.',
        ],
        table: {
          headers: ['Prompt Signal', 'Search Space', 'Monotonic Predicate / Rule', 'Template'],
          rows: [
            ['Find exact `target` in sorted array', 'Indices `[0, n - 1]`', 'Compare `nums[mid]` vs `target`', '`while (lo <= hi)`'],
            ['First / Last position or insertion index', 'Indices `[0, n]`', '`nums[mid] >= target` (`lower_bound`) or `> target` (`upper_bound`)', '`while (lo < hi)` -> `hi = mid`'],
            ['Search in Rotated Sorted Array', 'Indices `[0, n - 1]`', 'Check which half `[lo..mid]` vs `[mid..hi]` is sorted first', '`nums[lo] <= nums[mid]`'],
            ['Find Peak Element / Bitonic Max', 'Indices `[0, n - 1]`', 'Compare slope `nums[mid] < nums[mid + 1]`', '`while (lo < hi)`'],
            ['"Minimize the maximum X" / "Maximize minimum X"', 'Answer `[minX, maxX]`', '`feasible(mid)` is `O(n)` greedy validation', 'Binary Search on Answer'],
          ],
        },
      },
      {
        id: 'worked-trace-and-lab',
        numberLabel: '13.3',
        heading: 'Worked Trace & Interactive Lab: Sorted Search & Lower Bound',
        paragraphs: [
          'Trace the default exact-search preset (`nums = [-1, 0, 3, 5, 9, 12], target = 9`) in the attached Binary Search lab below, then switch to the "Missing target 2" and "Lower bound >= 4 in [1, 2, 4, 4, 4, 7, 9]" presets inside the lab to verify half-open `[lo, hi)` convergence.',
        ],
        workedTrace: {
          title: 'Binary Search on [-1, 0, 3, 5, 9, 12], target = 9',
          input: 'nums = [-1, 0, 3, 5, 9, 12], target = 9',
          steps: [
            {
              step: 0,
              state: 'lo = 0, hi = 5, active interval [-1, 0, 3, 5, 9, 12]',
              note: 'Initialize closed bounds [0..5] covering all 6 sorted elements.',
            },
            {
              step: 1,
              state: 'mid = 0 + (5 - 0) / 2 = 2 -> nums[2] = 3 < 9 -> discard [0..2], lo = 3',
              note: '3 < 9 eliminates left half including index 2; search shrinks to [3..5].',
            },
            {
              step: 2,
              state: 'mid = 3 + (5 - 3) / 2 = 4 -> nums[4] = 9 == 9 -> return 4',
              note: 'Found exact target 9 at index 4 in only 2 probes (log2(6) ~ 2.58).',
            },
          ],
        },
        labPresetId: 'bs-found',
      },
      {
        id: 'why-it-works-and-complexity',
        numberLabel: '13.4',
        heading: 'Why It Works (Half-Open Invariant & Complexity)',
        paragraphs: [
          'In the `lower_bound` template with `lo = 0, hi = n` and `while (lo < hi)`, we enforce two strict invariants: every index `< lo` is verified `False` (`nums[i] < target`), and every index `>= hi` is verified `True` (`nums[i] >= target`). Because `lo < hi` ensures `lo <= mid = lo + (hi - lo) / 2 < hi`, BOTH branches (`hi = mid` and `lo = mid + 1`) strictly reduce `hi - lo` by at least half every iteration—proving zero infinite loops and convergence at `lo == hi`, the exact first `True` index (or `n` if all elements are `< target`).',
          'In Rotated Sorted Arrays with distinct values, splitting at `mid` ALWAYS leaves at least one side monotonically sorted. Checking `nums[lo] <= nums[mid]` tells you whether `[lo..mid]` is sorted; if `nums[lo] <= target && target < nums[mid]`, `target` MUST lie in `[lo..mid - 1]`, otherwise it can only lie in `[mid + 1..hi]`. (With duplicate values when `nums[lo] == nums[mid] == nums[hi]`, shrinking `lo++, hi--` preserves correctness, degrading worst-case to O(n) on all-equal arrays).',
        ],
        callouts: [
          {
            kind: 'invariant',
            title: 'Preventing Infinite Loops in `while (lo < hi)`',
            body: 'Whenever your update sets `lo = mid` (without `+ 1`), floor division `mid = lo + (hi - lo) / 2` loops forever when `hi == lo + 1`! Pair `hi = mid` with floor mid (first `True`), and pair `lo = mid` with ceiling mid `lo + (hi - lo + 1) / 2` (last `True`).',
          },
        ],
        table: {
          headers: ['Variant', 'Time Complexity', 'Extra Space', 'Key Constraint'],
          rows: [
            ['Exact / Lower / Upper Bound', 'O(log n)', 'O(1)', 'Sorted array or predicate'],
            ['Rotated Sorted Array (Distinct)', 'O(log n)', 'O(1)', 'At least one half around `mid` is sorted'],
            ['Rotated Sorted Array (With Duplicates)', 'O(log n) avg / O(n) worst', 'O(1)', '`lo++, hi--` when `nums[lo] == nums[mid] == nums[hi]`'],
            ['Binary Search on Answer', 'O(n * log(Range))', 'O(1)', 'Feasibility check `feasible(mid)` takes O(n)'],
          ],
        },
      },
      {
        id: 'common-mistakes-and-edge-cases',
        numberLabel: '13.5',
        heading: 'Common Mistakes & Edge Cases',
        paragraphs: [
          'Binary search is notorious for off-by-one bugs. Eliminating them permanently comes from sticking consistently to one closed `[lo, hi]` exact template and one `[lo, hi)` first-True template.',
        ],
        bullets: [
          '`(lo + hi) / 2` signed 32-bit overflow: when `lo = 1.5e9, hi = 2e9`, `lo + hi` overflows negative! Always write `lo + (hi - lo) / 2` (or `lo + ((hi - lo) >>> 1)` in Java).',
          'Using `nums[lo] < nums[mid]` instead of `nums[lo] <= nums[mid]` in Rotated Search: when the remaining range has 2 elements, `mid == lo`! Strict `<` misclassifies `[3, 1]` as unsorted on the left and discards `1` or jumps the wrong direction.',
          'Wrong `lo` / `hi` bounds in Binary Search on Answer: for Koko Eating Bananas, setting `lo = 0` risks division by zero (`pile / 0`); for Capacity To Ship Packages, `lo` MUST be `max(weights)` (not `1`!) and `hi` must be `sum(weights)` (use `long` if sums exceed `2^31 - 1`).',
          'Forgetting `lo == nums.length` check after `lower_bound`: if all elements are smaller than `target`, `lower_bound` validly returns `nums.length` (the end insertion index), which throws an index error if accessed without checking `idx < nums.length`.',
        ],
      },
      {
        id: 'reference-implementations',
        numberLabel: '13.6',
        heading: 'Runnable Reference Examples (Exact, Lower Bound, Rotated & Search on Answer)',
        paragraphs: [
          'Java (default), C++, and Python templates below implement all four essential binary search patterns with overflow-safe midpoints and `long` feasibility accumulators.',
        ],
        codeBlocks: {
          java: {
            filename: 'BinarySearchPatterns.java',
            note: 'Reference Java implementation (default language; JDK 17+).',
            code: `public class BinarySearchPatterns {
    // 1. Exact binary search [lo, hi]
    public static int binarySearchExact(int[] nums, int target) {
        int lo = 0, hi = nums.length - 1;
        while (lo <= hi) {
            int mid = lo + (hi - lo) / 2;
            if (nums[mid] == target) return mid;
            if (nums[mid] < target) lo = mid + 1;
            else hi = mid - 1;
        }
        return -1;
    }

    // 2. Half-open lower_bound: first index where nums[i] >= target
    public static int lowerBound(int[] nums, int target) {
        int lo = 0, hi = nums.length;
        while (lo < hi) {
            int mid = lo + (hi - lo) / 2;
            if (nums[mid] >= target) hi = mid;
            else lo = mid + 1;
        }
        return lo;
    }

    // 3. Search in Rotated Sorted Array (distinct elements)
    public static int searchRotated(int[] nums, int target) {
        int lo = 0, hi = nums.length - 1;
        while (lo <= hi) {
            int mid = lo + (hi - lo) / 2;
            if (nums[mid] == target) return mid;
            if (nums[lo] <= nums[mid]) { // Left half [lo..mid] is sorted
                if (nums[lo] <= target && target < nums[mid]) hi = mid - 1;
                else lo = mid + 1;
            } else { // Right half [mid..hi] is sorted
                if (nums[mid] < target && target <= nums[hi]) lo = mid + 1;
                else hi = mid - 1;
            }
        }
        return -1;
    }

    // 4. Binary Search on Answer: Koko Eating Bananas (minimum speed k <= h hours)
    public static int minEatingSpeed(int[] piles, int h) {
        int maxPile = 0;
        for (int p : piles) maxPile = Math.max(maxPile, p);
        int lo = 1, hi = maxPile;
        while (lo < hi) {
            int mid = lo + (hi - lo) / 2;
            if (canFinish(piles, h, mid)) hi = mid;
            else lo = mid + 1;
        }
        return lo;
    }

    private static boolean canFinish(int[] piles, int h, int speed) {
        long hours = 0;
        for (int p : piles) {
            hours += (p + (long) speed - 1) / speed;
        }
        return hours <= h;
    }

    public static void main(String[] args) {
        System.out.println("Exact idx: " + binarySearchExact(new int[]{-1, 0, 3, 5, 9, 12}, 9)); // 4
        System.out.println("LowerBound: " + lowerBound(new int[]{1, 2, 4, 4, 4, 7, 9}, 4)); // 2
        System.out.println("Rotated idx: " + searchRotated(new int[]{4, 5, 6, 7, 0, 1, 2}, 0)); // 4
        System.out.println("Min speed: " + minEatingSpeed(new int[]{3, 6, 7, 11}, 8)); // 4
    }
}`,
          },
          cpp: {
            filename: 'binary_search_patterns.cpp',
            note: 'Reference C++17 implementation.',
            code: `#include <algorithm>
#include <iostream>
#include <vector>

int binarySearchExact(const std::vector<int>& nums, int target) {
    int lo = 0, hi = static_cast<int>(nums.size()) - 1;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;
        if (nums[mid] == target) return mid;
        if (nums[mid] < target) lo = mid + 1;
        else hi = mid - 1;
    }
    return -1;
}

int lowerBound(const std::vector<int>& nums, int target) {
    int lo = 0, hi = static_cast<int>(nums.size());
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (nums[mid] >= target) hi = mid;
        else lo = mid + 1;
    }
    return lo;
}

int searchRotated(const std::vector<int>& nums, int target) {
    int lo = 0, hi = static_cast<int>(nums.size()) - 1;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;
        if (nums[mid] == target) return mid;
        if (nums[lo] <= nums[mid]) {
            if (nums[lo] <= target && target < nums[mid]) hi = mid - 1;
            else lo = mid + 1;
        } else {
            if (nums[mid] < target && target <= nums[hi]) lo = mid + 1;
            else hi = mid - 1;
        }
    }
    return -1;
}

int minEatingSpeed(const std::vector<int>& piles, int h) {
    int lo = 1, hi = *std::max_element(piles.begin(), piles.end());
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        long long hours = 0;
        for (int p : piles) hours += (p + static_cast<long long>(mid) - 1) / mid;
        if (hours <= h) hi = mid;
        else lo = mid + 1;
    }
    return lo;
}

int main() {
    std::cout << binarySearchExact({-1, 0, 3, 5, 9, 12}, 9) << "\\n"; // 4
    std::cout << minEatingSpeed({3, 6, 7, 11}, 8) << "\\n"; // 4
}`,
          },
          python: {
            filename: 'binary_search_patterns.py',
            note: 'Concise Python 3 implementation.',
            code: `def binary_search_exact(nums: list[int], target: int) -> int:
    lo, hi = 0, len(nums) - 1
    while lo <= hi:
        mid = lo + (hi - lo) // 2
        if nums[mid] == target:
            return mid
        if nums[mid] < target:
            lo = mid + 1
        else:
            hi = mid - 1
    return -1


def lower_bound(nums: list[int], target: int) -> int:
    lo, hi = 0, len(nums)
    while lo < hi:
        mid = lo + (hi - lo) // 2
        if nums[mid] >= target:
            hi = mid
        else:
            lo = mid + 1
    return lo


def search_rotated(nums: list[int], target: int) -> int:
    lo, hi = 0, len(nums) - 1
    while lo <= hi:
        mid = lo + (hi - lo) // 2
        if nums[mid] == target:
            return mid
        if nums[lo] <= nums[mid]:
            if nums[lo] <= target < nums[mid]:
                hi = mid - 1
            else:
                lo = mid + 1
        else:
            if nums[mid] < target <= nums[hi]:
                lo = mid + 1
            else:
                hi = mid - 1
    return -1


def min_eating_speed(piles: list[int], h: int) -> int:
    lo, hi = 1, max(piles)
    while lo < hi:
        mid = lo + (hi - lo) // 2
        if sum((p + mid - 1) // mid for p in piles) <= h:
            hi = mid
        else:
            lo = mid + 1
    return lo`,
          },
        },
      },
    ],
    recallQuestions: [
      {
        id: 'rc-ch13-1',
        question:
          'Why can `(lo + hi) / 2` fail in Java or C++, and why does `lo = mid` with `mid = lo + (hi - lo) / 2` trigger an infinite loop when `hi == lo + 1`?',
        answer:
          '`lo + hi` overflows 32-bit signed integers when `lo + hi > 2^31 - 1`. Meanwhile, floor division makes `mid == lo` when `hi == lo + 1`, so setting `lo = mid` leaves `[lo, hi]` unchanged forever.',
        explanation:
          'Pair `hi = mid; else lo = mid + 1;` with floor mid for first-True, or pair `lo = mid; else hi = mid - 1;` with ceiling mid `lo + (hi - lo + 1) / 2` for last-True.',
      },
      {
        id: 'rc-ch13-2',
        question:
          'In half-open `lower_bound(nums, target)` (`hi = nums.length`, `while (lo < hi)`), what does the returned index represent if `target` is greater than every element in `nums`?',
        answer:
          'It returns `nums.length` (one past the last element), representing the sorted insertion index.',
        explanation:
          'Because `hi` starts at `nums.length` and `lo` advances up to `hi`, callers looking for an actual match must verify `idx < nums.length && nums[idx] == target`.',
      },
      {
        id: 'rc-ch13-3',
        question:
          'In Search in Rotated Sorted Array (distinct values), why must the left-sorted check write `nums[lo] <= nums[mid]` instead of `<`?',
        answer:
          'When `lo` and `mid` converge onto a 2-element slice (`hi == lo + 1`), `mid == lo`, so `nums[lo] == nums[mid]`. Strict `<` falsely treats the 1-element left side as unsorted and inspects the wrong half.',
        explanation:
          'Using `<=` cleanly treats `[lo..mid]` as sorted when `lo == mid`.',
      },
      {
        id: 'rc-ch13-4',
        question:
          'What property of a problem signals Binary Search on Answer, and what is the runtime of Koko Eating Bananas?',
        answer:
          'A monotonic feasibility predicate ("if answer X works, every X\' >= X also works") over a bounded numeric range `[L, R]`. Koko runs in `O(n log(maxPile))` time and `O(1)` space.',
        explanation:
          'Each of the `log2(maxPile)` binary search probes evaluates `canFinish(mid)` in `O(n)` time.',
      },
    ],
    revisionPoints: [
      'Always write `mid = lo + (hi - lo) / 2` to eliminate signed 32-bit midpoint overflow.',
      'Use `[lo, hi]` with `while (lo <= hi)` for exact matches, and `[lo, hi)` (`hi = n`, `while (lo < hi)`, `if (ok(mid)) hi = mid; else lo = mid + 1;`) for first-True / `lower_bound` boundaries.',
      'For last-True (`lo = mid`), switch to upper-biased midpoint `lo + (hi - lo + 1) / 2` to prevent infinite loops.',
      'In rotated distinct arrays, test `nums[lo] <= nums[mid]` to identify which half is sorted before narrowing `target`.',
      'Whenever asked to minimize a max threshold or maximize a min capacity with monotonic feasibility, apply Binary Search on Answer over `[minAns, maxAns]`.',
    ],
    exerciseGroups: [],
  }),

  // ============================================================================
  // CHAPTER 14: CYCLIC SORT & IN-PLACE PLACEMENT
  // ============================================================================
  defineLesson({
    id: 'dsa-ch14-cyclic-sort',
    slug: 'cyclic-sort',
    chapterNumber: 14,
    phaseId: '1',
    orderInChapter: 1,
    title: 'Cyclic Sort & In-Place Placement',
    subtitle:
      'Sort bounded permutations and pinpoint missing, duplicate, or first-missing-positive integers in O(n) time and O(1) space by swapping each in-range value directly to its home index.',
    type: 'pattern',
    priority: 'recommended',
    optional: false,
    officialRefUrl: officialAlgoMasterUrl('cyclic-sort'),
    videoIds: [],
    diagramIds: ['diagram-ch14-cyclic-sort'],
    labId: 'cyclic-sort',
    sections: [
      {
        id: 'intuition-and-basics',
        numberLabel: '14.1',
        heading: 'Core Idea: Every In-Range Value Knows Its Exact Array Index',
        paragraphs: [
          'Suppose an array of length n holds numbers drawn from `[1..n]` (or `[0..n]`). Instead of sorting with O(n log n) comparisons or allocating an O(n) HashSet to find what is missing or duplicated, Cyclic Sort exploits a structural bijection: value `v` in `[1..n]` belongs at index `v - 1` (and value `v` in `[0..n-1]` belongs at index `v`).',
          'Scan with pointer `i = 0`. Let `correct = nums[i] - 1` (for `[1..n]`). If `nums[i]` is within range AND `nums[i] != nums[correct]`, swap `nums[i]` directly into its final home `nums[correct]`—WITHOUT incrementing `i`, because the newly arrived value at `nums[i]` might also be out of place! Advance `i++` ONLY when `nums[i]` is already home, out of range (`<= 0` or `> n`), or equal to the duplicate value already sitting at `nums[correct]`. Afterward, one linear scan finds every index where `nums[i] != i + 1`, exposing missing numbers, duplicates, or First Missing Positive in O(n) time and O(1) space.',
        ],
        bullets: [
          '`[1..n]` mapping: target index is `correct = nums[i] - 1`; second pass checks `nums[i] != i + 1`.',
          '`[0..n]` Missing Number mapping: target index is `correct = nums[i]` (only swap when `nums[i] < n`); if every slot `0..n - 1` matches, `n` is missing.',
          'First Missing Positive (hard classic): ignore values `<= 0` or `> n`! Only swap values in `[1..n]`; the first index `i` where `nums[i] != i + 1` yields `i + 1` (or `n + 1` if all `1..n` are present).',
        ],
        callouts: [
          {
            kind: 'intuition',
            title: 'Amortized O(n) Despite the Nested Loop',
            body: 'Even though `i` waits while `nums[i]` swaps repeatedly, EVERY swap puts at least one value into its permanent home `correct`—and the condition `nums[i] != nums[correct]` guarantees no home-placed element is ever swapped away. Thus at most `n` swaps occur total.',
          },
        ],
        diagramId: 'diagram-ch14-cyclic-sort',
      },
      {
        id: 'when-to-recognize',
        numberLabel: '14.2',
        heading: 'When to Recognize Cyclic Sort',
        paragraphs: [
          'The biggest clue is an integer domain coupled directly to array length `n` alongside an explicit `O(n)` time and `O(1)` extra space constraint.',
        ],
        table: {
          headers: ['Problem Signal', 'Target Slot Formula', 'Second-Pass Extraction', 'Guard Condition'],
          rows: [
            ['Permutation `[1..n]` sorting', '`correct = nums[i] - 1`', 'Array sorted in place', '`nums[i] != nums[correct]`'],
            ['Missing Number in `[0..n]`', '`correct = nums[i]`', 'First `i` with `nums[i] != i`, else `n`', '`nums[i] < n && nums[i] != nums[correct]`'],
            ['Find All Duplicates / Missing in `[1..n]`', '`correct = nums[i] - 1`', 'Any `i` with `nums[i] != i + 1`: `nums[i]` is dup, `i + 1` is missing', '`nums[i] != nums[correct]` stops duplicate cycles'],
            ['First Missing Positive (arbitrary ints)', '`correct = nums[i] - 1`', 'First `i` with `nums[i] != i + 1`, else `n + 1`', '`nums[i] >= 1 && nums[i] <= n && ...`'],
            ['Read-only array (`Find Duplicate` immutably)', 'Do NOT mutate input!', 'Use Floyd Tortoise/Hare on value pointers (Ch 17)', 'Cyclic Sort requires mutability'],
          ],
        },
      },
      {
        id: 'worked-trace-and-lab',
        numberLabel: '14.3',
        heading: 'Worked Trace & Interactive Lab: Placing [3, 1, 5, 4, 2]',
        paragraphs: [
          'Trace Cyclic Sort on `[3, 1, 5, 4, 2]` below, matching the default preset of the attached Cyclic Sort lab. Watch how all 3 swaps occur while `i = 0`, placing 3, 5, 2, and 1 into their exact slots before `i` marches straight across `[1..4]` with zero remaining swaps. Also try the "Find Missing Number in [3, 0, 1]" preset in the lab.',
        ],
        workedTrace: {
          title: 'Cyclic Sort Placement on [3, 1, 5, 4, 2]',
          input: 'nums = [3, 1, 5, 4, 2]',
          steps: [
            {
              step: 0,
              state: 'i = 0: nums = [3, 1, 5, 4, 2], swaps = 0',
              note: 'nums[0] = 3 belongs at slot 3 - 1 = 2 (currently holding 5).',
            },
            {
              step: 1,
              state: 'i = 0: swap(0, 2) -> [5, 1, 3, 4, 2], swaps = 1',
              note: '3 lands home at index 2; stay at i = 0 because 5 arrived at index 0.',
            },
            {
              step: 2,
              state: 'i = 0: swap(0, 4) -> [2, 1, 3, 4, 5], swaps = 2',
              note: '5 lands home at index 4; stay at i = 0 because 2 arrived at index 0.',
            },
            {
              step: 3,
              state: 'i = 0: swap(0, 1) -> [1, 2, 3, 4, 5], swaps = 3',
              note: '2 lands home at index 1 and 1 arrives at index 0.',
            },
            {
              step: 4,
              state: 'i = 0..4: every nums[i] == i + 1 -> sorted in 3 swaps',
              note: 'Each index now holds val = i + 1; i advances cleanly to termination.',
            },
          ],
        },
        labPresetId: 'cyclic-1-to-n',
      },
      {
        id: 'why-it-works-and-complexity',
        numberLabel: '14.4',
        heading: 'Why It Works (Cycle Decomposition & Swap Bound)',
        paragraphs: [
          'Every permutation of `[1..n]` decomposes into disjoint cycles. Whenever `nums[i]` is swapped into its target index `correct = nums[i] - 1`, the count of elements sitting at their correct home indices (`|{k : nums[k] == k + 1}|`) increases by at least 1 (and by 2 if the swapped-in element happens to belong at `i`!). Since at most `n` elements can enter their home positions and none ever leave, the total number of swaps across the entire run is strictly bounded by `n - 1` (at most `n - 1` swaps, and `n` advancements of `i`), proving strict O(n) worst-case time and O(1) space.',
        ],
        callouts: [
          {
            kind: 'invariant',
            title: 'Duplicate-Safe Guard `nums[i] != nums[correct]`',
            body: 'Comparing `nums[i] != i + 1` alone fails catastrophically on duplicates: if both index 0 and index 2 contain `3`, swapping them repeats infinitely! Always compare `nums[i] != nums[correct]`, which treats a matching occupant at `correct` as proof `nums[i]` is an extra duplicate and advances `i++`.',
          },
        ],
        table: {
          headers: ['Strategy', 'Time Complexity', 'Extra Space', 'Mutates Input?'],
          rows: [
            ['Comparison Sort + Scan', 'O(n log n)', 'O(1) to O(n)', 'Yes'],
            ['Boolean / HashSet Seen Array', 'O(n)', 'O(n)', 'No'],
            ['Cyclic Sort Placement', 'O(n)', 'O(1)', 'Yes'],
            ['Floyd Cycle Detection (Single Duplicate)', 'O(n)', 'O(1)', 'No (Read-only safe)'],
          ],
        },
      },
      {
        id: 'common-mistakes-and-edge-cases',
        numberLabel: '14.5',
        heading: 'Common Mistakes & Edge Cases',
        paragraphs: [
          'Cyclic Sort implementations almost always break on duplicates, out-of-range integers, or integer subtraction overflow.',
        ],
        bullets: [
          'Infinite swap loop on duplicates: checking `while (nums[i] != i + 1)` swaps duplicate values back and forth forever. Always check `nums[i] != nums[nums[i] - 1]`.',
          'Signed overflow in First Missing Positive: if `nums[i] == Integer.MIN_VALUE`, computing `int correct = nums[i] - 1;` BEFORE checking `nums[i] >= 1 && nums[i] <= n` underflows into `Integer.MAX_VALUE`! Always check range bounds FIRST.',
          'Missing `n` in `[0..n]` Missing Number or `n + 1` in First Missing Positive: when `[0, 1, 2]` or `[1, 2, 3]` are all perfectly placed, the second-pass loop finishes without mismatch—always return `n` (or `n + 1`) after the loop.',
          'Corrupting input when caller forbids mutation: clarify in interviews whether modifying `nums` in place is permitted.',
        ],
      },
      {
        id: 'reference-implementations',
        numberLabel: '14.6',
        heading: 'Runnable Reference Examples (Cyclic Sort, Missing Number & First Missing Positive)',
        paragraphs: [
          'Java (default), C++, and Python templates below showcase `[1..n]` placement, `[0..n]` missing number detection, and bounded `First Missing Positive` in O(n) time and O(1) space.',
        ],
        codeBlocks: {
          java: {
            filename: 'CyclicSortPatterns.java',
            note: 'Reference Java implementation (default language; JDK 17+).',
            code: `import java.util.Arrays;

public class CyclicSortPatterns {
    // 1. Classic [1..n] Cyclic Sort
    public static void cyclicSort(int[] nums) {
        int i = 0;
        while (i < nums.length) {
            int correct = nums[i] - 1;
            if (nums[i] != nums[correct]) {
                swap(nums, i, correct);
            } else {
                i++;
            }
        }
    }

    // 2. Missing Number in [0..n]
    public static int missingNumber(int[] nums) {
        int i = 0, n = nums.length;
        while (i < n) {
            int correct = nums[i];
            if (correct < n && nums[i] != nums[correct]) {
                swap(nums, i, correct);
            } else {
                i++;
            }
        }
        for (int idx = 0; idx < n; idx++) {
            if (nums[idx] != idx) return idx;
        }
        return n;
    }

    // 3. First Missing Positive (handles negatives, zeros, duplicates, > n)
    public static int firstMissingPositive(int[] nums) {
        int i = 0, n = nums.length;
        while (i < n) {
            // Check 1 <= nums[i] <= n BEFORE computing nums[i] - 1 to avoid MIN_VALUE underflow
            if (nums[i] >= 1 && nums[i] <= n && nums[i] != nums[nums[i] - 1]) {
                swap(nums, i, nums[i] - 1);
            } else {
                i++;
            }
        }
        for (int idx = 0; idx < n; idx++) {
            if (nums[idx] != idx + 1) return idx + 1;
        }
        return n + 1;
    }

    private static void swap(int[] a, int i, int j) {
        int tmp = a[i];
        a[i] = a[j];
        a[j] = tmp;
    }

    public static void main(String[] args) {
        int[] a = {3, 1, 5, 4, 2};
        cyclicSort(a);
        System.out.println("Sorted: " + Arrays.toString(a)); // [1, 2, 3, 4, 5]
        System.out.println("Missing: " + missingNumber(new int[]{3, 0, 1})); // 2
        System.out.println("First missing +: " + firstMissingPositive(new int[]{3, 4, -1, 1})); // 2
    }
}`,
          },
          cpp: {
            filename: 'cyclic_sort_patterns.cpp',
            note: 'Reference C++17 implementation.',
            code: `#include <iostream>
#include <utility>
#include <vector>

void cyclicSort(std::vector<int>& nums) {
    int i = 0, n = static_cast<int>(nums.size());
    while (i < n) {
        int correct = nums[i] - 1;
        if (nums[i] != nums[correct]) std::swap(nums[i], nums[correct]);
        else ++i;
    }
}

int missingNumber(std::vector<int> nums) {
    int i = 0, n = static_cast<int>(nums.size());
    while (i < n) {
        int correct = nums[i];
        if (correct < n && nums[i] != nums[correct]) std::swap(nums[i], nums[correct]);
        else ++i;
    }
    for (int idx = 0; idx < n; ++idx) {
        if (nums[idx] != idx) return idx;
    }
    return n;
}

int firstMissingPositive(std::vector<int> nums) {
    int i = 0, n = static_cast<int>(nums.size());
    while (i < n) {
        if (nums[i] >= 1 && nums[i] <= n && nums[i] != nums[nums[i] - 1]) {
            std::swap(nums[i], nums[nums[i] - 1]);
        } else {
            ++i;
        }
    }
    for (int idx = 0; idx < n; ++idx) {
        if (nums[idx] != idx + 1) return idx + 1;
    }
    return n + 1;
}

int main() {
    std::cout << missingNumber({3, 0, 1}) << "\\n"; // 2
    std::cout << firstMissingPositive({3, 4, -1, 1}) << "\\n"; // 2
}`,
          },
          python: {
            filename: 'cyclic_sort_patterns.py',
            note: 'Concise Python 3 implementation.',
            code: `def cyclic_sort(nums: list[int]) -> None:
    i = 0
    while i < len(nums):
        correct = nums[i] - 1
        if nums[i] != nums[correct]:
            nums[i], nums[correct] = nums[correct], nums[i]
        else:
            i += 1


def missing_number(nums: list[int]) -> int:
    i, n = 0, len(nums)
    while i < n:
        correct = nums[i]
        if correct < n and nums[i] != nums[correct]:
            nums[i], nums[correct] = nums[correct], nums[i]
        else:
            i += 1
    for idx, val in enumerate(nums):
        if val != idx:
            return idx
    return n


def first_missing_positive(nums: list[int]) -> int:
    i, n = 0, len(nums)
    while i < n:
        correct = nums[i] - 1
        if 1 <= nums[i] <= n and nums[i] != nums[correct]:
            nums[i], nums[correct] = nums[correct], nums[i]
        else:
            i += 1
    for idx, val in enumerate(nums):
        if val != idx + 1:
            return idx + 1
    return n + 1`,
          },
        },
      },
    ],
    recallQuestions: [
      {
        id: 'rc-ch14-1',
        question:
          'Why is Cyclic Sort guaranteed to run in O(n) total time even though `i` does not increment after a swap?',
        answer:
          'Each swap places at least one element into its permanent target index, and home-placed elements are never swapped out—so at most n - 1 swaps happen in total alongside n increments of `i`.',
        explanation:
          'Counting the number of elements at their final positions gives a strictly increasing potential function bounded by `n`.',
      },
      {
        id: 'rc-ch14-2',
        question:
          'What happens if you write `if (nums[i] != i + 1)` instead of `if (nums[i] != nums[nums[i] - 1])` on `[2, 3, 2, 1]`?',
        answer:
          'Once a duplicate `2` already sits at index 1, encountering the second `2` at index 2 swaps index 2 with index 1 forever in an infinite loop.',
        explanation:
          'Comparing `nums[i]` against the value currently sitting at `correct` detects duplicates and advances `i++`.',
      },
      {
        id: 'rc-ch14-3',
        question:
          'In First Missing Positive, why should `1 <= nums[i] <= n` be checked BEFORE subtracting `nums[i] - 1` in Java or C++?',
        answer:
          'If `nums[i]` equals `Integer.MIN_VALUE`, evaluating `nums[i] - 1` first causes signed 32-bit underflow.',
        explanation:
          'Short-circuiting `nums[i] >= 1 && nums[i] <= n` safely ignores negative values, zero, and values exceeding `n`.',
      },
      {
        id: 'rc-ch14-4',
        question:
          'In Missing Number over `[0..n]`, what is the answer when the second pass finishes with `nums[i] == i` for every `0 <= i < n`?',
        answer:
          'The missing number is `n`, because all indices `0` through `n - 1` are occupied by their matching values.',
        explanation:
          'For example, `[0, 1, 2]` has `n = 3` and every index holds `idx`, so `3` is missing.',
      },
    ],
    revisionPoints: [
      'Use Cyclic Sort when input values belong to `[1..n]` (`slot = val - 1`) or `[0..n]` (`slot = val`) and O(1) space is required.',
      'Only increment `i` when `nums[i]` is out of range or `nums[i] == nums[correct]` (handles duplicates without infinite loops).',
      'Every swap locks at least one element into its final home, bounding swaps to `<= n - 1` and total runtime to O(n).',
      'In First Missing Positive, ignore `<= 0` and `> n` before indexing `nums[i] - 1`, then return first `i + 1` mismatch (or `n + 1`).',
      'If mutating the input array is forbidden, switch to Floyd Tortoise & Hare or bit/math tricks instead.',
    ],
    exerciseGroups: [],
  }),

  // ============================================================================
  // CHAPTER 15: BIT MANIPULATION
  // ============================================================================
  defineLesson({
    id: 'dsa-ch15-bit-manipulation',
    slug: 'bit-manipulation',
    chapterNumber: 15,
    phaseId: '1',
    orderInChapter: 1,
    title: 'Bit Manipulation & Bitmasks',
    subtitle:
      "Manipulate binary registers directly using two's complement rules, XOR cancellation, bitmask CRUD operations, Brian Kernighan's n & (n - 1), and subset masks.",
    type: 'pattern',
    priority: 'recommended',
    optional: false,
    officialRefUrl: officialAlgoMasterUrl('bit-manipulation'),
    videoIds: ['vid-15-1'],
    diagramIds: ['diagram-ch15-bit-masks'],
    labId: 'bit-manipulation',
    sections: [
      {
        id: 'intuition-and-basics',
        numberLabel: '15.1',
        heading: "Core Idea: Two's Complement, XOR Algebra & Low-Bit Masks",
        paragraphs: [
          "Signed integers in modern CPUs use **two's complement**: the highest bit carries weight `-2^(w-1)` (making `-x == ~x + 1`), so `-1` is all `1` bits (`11111111...`). Arithmetic right shift `>>` replicates the sign bit on negative numbers, whereas Java's logical right shift `>>>` shifts `0`s into the top bit (essential when treating a 32-bit `int` as unsigned bits!).",
          'Bitwise operators turn whole loops into single CPU cycles: **XOR (`^`)** satisfies `x ^ x = 0` and `x ^ 0 = x` (commutative and associative), cancelling duplicate pairs in O(1) space. Four single-bit masks govern individual flags at position `k`: **Test** `(x & (1 << k)) != 0`, **Set** `x | (1 << k)`, **Clear** `x & ~(1 << k)`, and **Toggle** `x ^ (1 << k)`. Two classic low-bit identities unlock fast bit counting and set partitioning: **Brian Kernighan `n & (n - 1)`** clears strictly the lowest `1`-bit (solving Power of Two and Hamming Weight in `O(setBits)`), while **`n & -n`** isolates strictly the lowest `1`-bit (partitioning two unique numbers in Single Number III and driving Fenwick Trees).',
        ],
        bullets: [
          'Bitwise Addition without `+`: `sum = a ^ b`, `carry = (a & b) << 1` repeated until `carry == 0`.',
          'Power of Two: `n > 0 && (n & (n - 1)) == 0` checks that exactly one `1`-bit is set.',
          'Bitwise Subsets (`n <= 20`): integers `mask` in `[0 .. (1 << n) - 1]` encode all `2^n` subsets, with O(1) union `a | b` and intersection `a & b`.',
          'Word Character Set Mask: lowercase 26-letter presence fits inside one 32-bit `int` (`mask |= 1 << (ch - \'a\')`), allowing O(1) disjoint-word overlap checks via `(maskA & maskB) == 0`.',
        ],
        callouts: [
          {
            kind: 'intuition',
            title: 'Why `n & (n - 1)` Clears Only the Lowest Set Bit',
            body: 'Subtracting 1 from any nonzero binary number `...1000` borrows across the trailing zeros, flipping that lowest `1` to `0` and all lower `0`s to `1` (`...0111`). Bitwise AND preserves all higher bits untouched while zeroing the lowest `1` and below.',
          },
        ],
        diagramId: 'diagram-ch15-bit-masks',
      },
      {
        id: 'when-to-recognize',
        numberLabel: '15.2',
        heading: 'When to Recognize Bit Manipulation',
        paragraphs: [
          'Reach for bit operations whenever constraints demand `O(1)` extra space on duplicate/missing elements, `n <= 20` subset state compression, or fast set comparisons over small fixed alphabets.',
        ],
        table: {
          headers: ['Problem Signal', 'Bitwise Idiom', 'Mechanism', 'Complexity'],
          rows: [
            ['Every number appears twice except one', '`acc ^= x`', 'Paired values self-cancel (`x ^ x = 0`)', 'O(n) / O(1)'],
            ['Two unique numbers, rest appear twice', 'Split by `diff = xorAll & -xorAll`', 'Differing bit separates the two targets into two groups', 'O(n) / O(1)'],
            ['Count set bits / Power of 2 / Bit flips', '`n &= (n - 1)`', 'Clears lowest `1`-bit per loop step', 'O(popcount) / O(1)'],
            ['Every number appears 3x except one', 'Sum bits mod 3 (or 2-bit state machine)', 'Each bit column sums to `3k` or `3k + 1`', 'O(32n) / O(1)'],
            ['Small subset states (`n <= 20` / `a..z`)', 'Integer `mask` `[0 .. 1<<n)`', 'Bit `i` indicates membership of item `i`', 'O(n * 2^n) / O(1) per state'],
          ],
        },
      },
      {
        id: 'worked-trace-and-lab',
        numberLabel: '15.3',
        heading: 'Worked Trace & Interactive Lab: XOR Cancellation on [4, 1, 2, 1, 2]',
        paragraphs: [
          'Step through the default XOR cancellation trace below matching the attached Bit Manipulation lab, watching paired bits toggle twice back to zero. Then select the "Brian Kernighan n & (n - 1) on n = 29" preset inside the lab to watch `29 (011101)` drop its four set bits one by one.',
        ],
        workedTrace: {
          title: 'Single Number XOR Cancellation on [4, 1, 2, 1, 2]',
          input: 'nums = [4, 1, 2, 1, 2]',
          steps: [
            {
              step: 0,
              state: 'xor = 0 (000000)',
              note: 'Initialize accumulator with additive XOR identity 0.',
            },
            {
              step: 1,
              state: 'i = 0 (4 = 000100): 0 ^ 4 = 4 (000100)',
              note: 'Bit 2 (value 4) turns on.',
            },
            {
              step: 2,
              state: 'i = 1 (1 = 000001): 4 ^ 1 = 5 (000101)',
              note: 'Bit 0 (value 1) turns on alongside bit 2.',
            },
            {
              step: 3,
              state: 'i = 2 (2 = 000010): 5 ^ 2 = 7 (000111)',
              note: 'Bit 1 (value 2) turns on.',
            },
            {
              step: 4,
              state: 'i = 3 (1 = 000001): 7 ^ 1 = 6 (000110)',
              note: 'Duplicate 1 toggles bit 0 back to 0.',
            },
            {
              step: 5,
              state: 'i = 4 (2 = 000010): 6 ^ 2 = 4 (000100) -> survivor 4',
              note: 'Duplicate 2 toggles bit 1 back to 0, leaving only unpaired 4.',
            },
          ],
        },
        labPresetId: 'xor-single-number',
      },
      {
        id: 'why-it-works-and-complexity',
        numberLabel: '15.4',
        heading: 'Why It Works (Algebraic Laws & Two-Unique Split Proof)',
        paragraphs: [
          'Because XOR forms an abelian group over fixed-width bit strings, element order does not affect the final XOR sum: `a ^ b ^ a = (a ^ a) ^ b = 0 ^ b = b`. Extending to Single Number III (where two distinct values `x != y` appear once and all others appear twice), XORing the entire array leaves `xorAll = x ^ y != 0`. Because `x != y`, at least one bit position differs between them. Isolating the lowest differing bit via `lowBit = xorAll & -xorAll` partitions every number in the array into two buckets (bit set vs bit clear): identical pairs fall into the same bucket and cancel, while `x` and `y` fall into opposite buckets, reducing the problem to two independent Single Number runs!',
        ],
        callouts: [
          {
            kind: 'invariant',
            title: 'Unsigned / 64-Bit Safety on `x & -x`',
            body: 'If `xorAll == Integer.MIN_VALUE` (`0x80000000`), negating `-xorAll` in signed 32-bit C++ is Undefined Behavior! Cast to `unsigned int` (C++) or `long` (Java) before computing `xorAll & -xorAll`.',
          },
        ],
        table: {
          headers: ['Operation', 'Time Complexity', 'Extra Space', 'Notes'],
          rows: [
            ['Single Number (XOR)', 'O(n)', 'O(1)', 'Beats O(n) HashMap space'],
            ['Kernighan Popcount `n & (n - 1)`', 'O(popcount) <= O(32)', 'O(1)', 'Visits only `1`-bits, skips `0`-bits'],
            ['Single Number III (`xor & -xor`)', 'O(n)', 'O(1)', 'Two linear passes or single split pass'],
            ['Bitmask Subset Enumeration', 'O(n * 2^n)', 'O(1) per mask', 'Practical when `n <= 20`'],
          ],
        },
      },
      {
        id: 'common-mistakes-and-edge-cases',
        numberLabel: '15.5',
        heading: 'Common Mistakes & Edge Cases',
        paragraphs: [
          'Operator precedence and signed 32-bit shift semantics account for almost all bitwise bugs.',
        ],
        bullets: [
          'Operator precedence trap: in Java, C++, and Python, `==` and `!=` bind TIGHTER than `&`, `^`, and `|`! Writing `if (x & 1 == 0)` parses as `x & (1 == 0)` in C++/Python (`x & false` -> `0`) or fails to compile in Java. ALWAYS wrap bitmasks in parentheses: `(x & (1 << k)) != 0`.',
          'Signed left shift UB in C++ and sign-bit shift in Java: shifting `1 << 31` on a signed 32-bit `int` in C++ is Undefined Behavior (`1U << k` fixes it); in Java, `1 << 31` becomes `Integer.MIN_VALUE`, so use `1L << k` when shifts reach bit 31+ and `>>>` for unsigned right shift.',
          'Power of Two missing `n > 0`: `0 & -1 == 0` falsely passes `(n & (n - 1)) == 0`! Always guard `n > 0 && (n & (n - 1)) == 0`.',
          'Python arbitrary-precision negative integers: Python ints have infinite leading `1` bits when negative, so bit-counting loops like `while n:` run forever on negative numbers unless masked first (`n &= 0xFFFFFFFF`).',
        ],
        callouts: [
          {
            kind: 'warning',
            title: 'Parenthesize Every Bitwise Comparison!',
            body: 'Never write `x & mask == 0` or `a ^ b == 0` without outer parentheses around the bitwise subexpression: always write `(x & mask) == 0`.',
          },
        ],
      },
      {
        id: 'reference-implementations',
        numberLabel: '15.6',
        heading: 'Runnable Reference Examples (XOR, Kernighan, Single III & Subsets)',
        paragraphs: [
          'Java (default), C++, and Python implementations below follow strict unsigned/parenthesized bitwise hygiene.',
        ],
        codeBlocks: {
          java: {
            filename: 'BitManipulationPatterns.java',
            note: 'Reference Java implementation (default language; JDK 17+).',
            code: `import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

public class BitManipulationPatterns {
    // 1. Single Number via XOR cancellation
    public static int singleNumber(int[] nums) {
        int acc = 0;
        for (int x : nums) acc ^= x;
        return acc;
    }

    // 2. Brian Kernighan Hamming Weight (works on all 32-bit signed/unsigned patterns)
    public static int countSetBits(int n) {
        int count = 0;
        while (n != 0) {
            n &= (n - 1);
            count++;
        }
        return count;
    }

    // 3. Single Number III: two unique values amidst pairs (64-bit safe lowBit)
    public static int[] singleNumberIII(int[] nums) {
        int xorAll = 0;
        for (int x : nums) xorAll ^= x;
        long lowBit = (long) xorAll & (-(long) xorAll);
        int a = 0, b = 0;
        for (int x : nums) {
            if ((x & lowBit) != 0) a ^= x;
            else b ^= x;
        }
        return new int[]{a, b};
    }

    // 4. Bitmask subset enumeration (n <= 20)
    public static List<List<Integer>> subsetsBitmask(int[] nums) {
        int n = nums.length;
        int total = 1 << n;
        List<List<Integer>> res = new ArrayList<>(total);
        for (int mask = 0; mask < total; mask++) {
            List<Integer> cur = new ArrayList<>();
            for (int i = 0; i < n; i++) {
                if ((mask & (1 << i)) != 0) cur.add(nums[i]);
            }
            res.add(cur);
        }
        return res;
    }

    public static void main(String[] args) {
        System.out.println("Single: " + singleNumber(new int[]{4, 1, 2, 1, 2})); // 4
        System.out.println("Set bits in 29: " + countSetBits(29)); // 4 (011101)
        System.out.println("Single III: " + Arrays.toString(singleNumberIII(new int[]{1, 2, 1, 3, 2, 5}))); // [3, 5]
        System.out.println("Subsets count: " + subsetsBitmask(new int[]{1, 2, 3}).size()); // 8
    }
}`,
          },
          cpp: {
            filename: 'bit_manipulation_patterns.cpp',
            note: 'Reference C++17 implementation using uint32_t for UB-free shifts.',
            code: `#include <cstdint>
#include <iostream>
#include <vector>

int singleNumber(const std::vector<int>& nums) {
    int acc = 0;
    for (int x : nums) acc ^= x;
    return acc;
}

int countSetBits(int n) {
    uint32_t u = static_cast<uint32_t>(n);
    int count = 0;
    while (u != 0) {
        u &= (u - 1);
        ++count;
    }
    return count;
}

std::vector<int> singleNumberIII(const std::vector<int>& nums) {
    uint32_t xorAll = 0;
    for (int x : nums) xorAll ^= static_cast<uint32_t>(x);
    uint32_t lowBit = xorAll & (~xorAll + 1u); // safe unsigned lowest set bit
    int a = 0, b = 0;
    for (int x : nums) {
        if ((static_cast<uint32_t>(x) & lowBit) != 0) a ^= x;
        else b ^= x;
    }
    return {a, b};
}

int main() {
    std::cout << singleNumber({4, 1, 2, 1, 2}) << "\\n"; // 4
    std::cout << countSetBits(29) << "\\n"; // 4
    auto pair = singleNumberIII({1, 2, 1, 3, 2, 5});
    std::cout << pair[0] << "," << pair[1] << "\\n"; // 3,5
}`,
          },
          python: {
            filename: 'bit_manipulation_patterns.py',
            note: 'Concise Python 3 implementation masking 32-bit integers explicitly.',
            code: `def single_number(nums: list[int]) -> int:
    acc = 0
    for x in nums:
        acc ^= x
    return acc


def count_set_bits_32(n: int) -> int:
    u = n & 0xFFFFFFFF
    count = 0
    while u:
        u &= u - 1
        count += 1
    return count


def single_number_iii(nums: list[int]) -> list[int]:
    xor_all = 0
    for x in nums:
        xor_all ^= x
    low_bit = xor_all & -xor_all
    a = b = 0
    for x in nums:
        if x & low_bit:
            a ^= x
        else:
            b ^= x
    return [a, b]


def subsets_bitmask(nums: list[int]) -> list[list[int]]:
    n = len(nums)
    return [[nums[i] for i in range(n) if (mask & (1 << i)) != 0] for mask in range(1 << n)]`,
          },
        },
      },
    ],
    recallQuestions: [
      {
        id: 'rc-ch15-1',
        question:
          'Why does `if (x & 1 == 0)` fail silently in C++ and Python (and fail to compile in Java)?',
        answer:
          '`==` has higher operator precedence than `&`, so `x & 1 == 0` parses as `x & (1 == 0)` -> `x & 0` -> `0`. Always write `(x & 1) == 0`.',
        explanation:
          'Parenthesizing every bitwise subexpression before comparisons eliminates precedence bugs.',
      },
      {
        id: 'rc-ch15-2',
        question:
          'How does `n > 0 && (n & (n - 1)) == 0` test for Powers of Two, and why is `n > 0` critical?',
        answer:
          '`n & (n - 1)` clears the single lowest `1`-bit; if the result is `0`, `n` had at most one `1`-bit. `n > 0` excludes `0` and negative two’s-complement values like `Integer.MIN_VALUE` (where `MIN_VALUE & (MIN_VALUE - 1) == 0` too).',
        explanation:
          'Exactly one set bit among positive integers characterizes powers of 2.',
      },
      {
        id: 'rc-ch15-3',
        question:
          'In Single Number III (two unique numbers `a != b` amidst pairs), what does `lowBit = xorAll & -xorAll` achieve?',
        answer:
          'It isolates the lowest bit position where `a` and `b` differ (`1` in one and `0` in the other), splitting the array into two groups where `a` and `b` are separated and all duplicates cancel.',
        explanation:
          'Cast to unsigned or 64-bit before negating so `xorAll = INT_MIN` never causes signed negation overflow.',
      },
      {
        id: 'rc-ch15-4',
        question:
          'In Java, what is the difference between `>>` and `>>>` on negative integers?',
        answer:
          '`>>` (arithmetic shift) replicates the sign bit `1` on the left, keeping negative values negative indefinitely; `>>>` (logical shift) shifts `0`s into the top bit so a bit loop terminates in <= 32 steps.',
        explanation:
          'Using `>>` in a `while (n != 0)` right-shift popcount loop hangs forever (`-1 >> 1 == -1`)!',
      },
    ],
    revisionPoints: [
      'XOR (`^`) is commutative, associative, and self-inverse (`x ^ x = 0`, `x ^ 0 = x`), cancelling paired elements in O(1) space.',
      'Bitmask CRUD for bit `k`: test `(x & (1 << k)) != 0`, set `x | (1 << k)`, clear `x & ~(1 << k)`, toggle `x ^ (1 << k)`.',
      'Kernighan `n & (n - 1)` clears the lowest `1`-bit (popcount & `n > 0 && (n & (n - 1)) == 0`); `n & -n` isolates the lowest `1`-bit.',
      'Always parenthesize `(x & mask) != 0` because `==` and `!=` bind tighter than bitwise operators.',
      'Use `>>>` (Java), `uint32_t` (C++), or `& 0xFFFFFFFF` (Python) to avoid signed shift UB and infinite negative loops.',
    ],
    exerciseGroups: [],
  }),

  // ============================================================================
  // CHAPTER 16: MATRIX OPERATIONS
  // ============================================================================
  defineLesson({
    id: 'dsa-ch16-matrix-operations',
    slug: 'matrix-operations',
    chapterNumber: 16,
    phaseId: '1',
    orderInChapter: 1,
    title: 'Matrix Operations & In-Place Grid Transforms',
    subtitle:
      'Traverse matrices spirally using four shrinking boundaries, rotate n x n grids 90 degrees in place via transpose + reverse, compress zero-markers into O(1) space, and search sorted matrices in O(m + n).',
    type: 'pattern',
    priority: 'recommended',
    optional: false,
    officialRefUrl: officialAlgoMasterUrl('matrix-operations'),
    videoIds: ['vid-16-1'],
    diagramIds: ['diagram-ch16-matrix-spiral'],
    labId: 'matrix-traversal',
    sections: [
      {
        id: 'intuition-and-basics',
        numberLabel: '16.1',
        heading: 'Core Idea: Coordinate Geometry, Boundaries & In-Place Sentinels',
        paragraphs: [
          '2D matrix problems rarely require exotic data structures; instead they test geometric clarity, coordinate invariants, and O(1) auxiliary space discipline. Four signature patterns form the Phase 1 matrix toolkit.',
          'First, **Spiral Boundary Shrinking** maintains four inclusive walls (`top = 0, bottom = m - 1, left = 0, right = n - 1`). Walking right along `top` shrinks `top++`, walking down along `right` shrinks `right--`, then—only if `top <= bottom`—walking left along `bottom` shrinks `bottom--`, and—only if `left <= right`—walking up along `left` shrinks `left++`. Second, **In-Place 90-Degree Clockwise Rotation** (`(r, c) -> (c, n - 1 - r)`) splits into two clean passes: Transpose across the main diagonal (`c` from `r + 1` to `n - 1`), then reverse every row. Third, **Set Matrix Zeroes in O(1) Space** repurposes row `0` and column `0` as marker strips plus ONE extra boolean `col0Zero` so `matrix[0][0]` does not conflate row-0 and column-0 flags. Fourth, **Sorted Matrix Staircase Search** starts at top-right `(0, n - 1)` where moving down increases values and moving left decreases values, eliminating an entire row or column per comparison in O(m + n) time.',
        ],
        bullets: [
          'Counter-clockwise 90° rotation: reverse every row FIRST, then transpose (or transpose then reverse every column).',
          'Set Matrix Zeroes bottom-up pass: filling rows from `m - 1` down to `0` and cols from `n - 1` down to `1` (handling `col0Zero` last) ensures marker row 0 and col 0 are never overwritten prematurely!',
          'Game of Life bit-packing: store `nextState` in bit 1 (`board[r][c] |= 2`) while reading `curState = board[r][c] & 1`, then shift `board[r][c] >>= 1` at the end for O(1) space.',
          'Globally Row-Major Sorted Matrix vs Row-and-Col Sorted Matrix: if `mat[r][last] <= mat[r+1][0]`, flatten indices via `(mid / n, mid % n)` for `O(log(m * n))`; if only each row and column is independently sorted, use the `O(m + n)` top-right staircase.',
        ],
        callouts: [
          {
            kind: 'intuition',
            title: 'Why Staircase Search Starts at Top-Right (or Bottom-Left)',
            body: 'At `(0, 0)` both down and right increase, so you cannot eliminate either direction! At `(0, n - 1)`, down strictly increases while left strictly decreases—giving you a clear binary decision at every cell.',
          },
        ],
        diagramId: 'diagram-ch16-matrix-spiral',
      },
      {
        id: 'when-to-recognize',
        numberLabel: '16.2',
        heading: 'When to Recognize Matrix Pattern Variants',
        paragraphs: [
          'Before writing nested index loops, verify whether the grid is square (`n x n`) or rectangular (`m x n`), whether in-place O(1) mutation is required, and which monotonicity invariant holds.',
        ],
        table: {
          headers: ['Problem Signal', 'Matrix Technique', 'Key Invariant', 'Time / Space'],
          rows: [
            ['Spiral / concentric layer walk (`m x n`)', '4-Boundary Shrinking', 'Check `top <= bottom` & `left <= right` before 3rd/4th leg', 'O(m * n) / O(1) extra'],
            ['Rotate `n x n` matrix 90° clockwise', 'Transpose + Row Reverse', 'Loop transpose ONLY for `c = r + 1..n - 1`', 'O(n^2) / O(1)'],
            ['Propagate row/col zeroes in O(1) space', 'First Row/Col Sentinel + `col0`', 'Write interior before row 0 / col 0 (bottom-up)', 'O(m * n) / O(1)'],
            ['Row & col independently sorted search', 'Top-Right Staircase', '`val > target -> col--; val < target -> row++`', 'O(m + n) / O(1)'],
            ['Strictly row-major sorted matrix search', 'Flattened Binary Search', '`r = mid / cols, c = mid % cols`', 'O(log(m * n)) / O(1)'],
          ],
        },
      },
      {
        id: 'worked-trace-and-lab',
        numberLabel: '16.3',
        heading: 'Worked Trace & Interactive Lab: 3x3 Spiral Boundary Shrinking',
        paragraphs: [
          'Trace the default 3x3 spiral order walk below matching the attached Matrix Traversal lab, then switch to the "4x4 Matrix Spiral" preset in the lab to inspect two complete concentric rings peeling inward without any `visited[][]` matrix.',
        ],
        workedTrace: {
          title: 'Spiral Order Walk on 3x3 Matrix [[1,2,3],[4,5,6],[7,8,9]]',
          input: 'matrix = [[1, 2, 3], [4, 5, 6], [7, 8, 9]]',
          steps: [
            {
              step: 0,
              state: 'T = 0, B = 2, L = 0, R = 2, out = []',
              note: 'Initialize four inclusive boundary walls surrounding all 9 cells.',
            },
            {
              step: 1,
              state: 'Right row 0 (0,0..2): out = [1, 2, 3], T -> 1',
              note: 'Top row consumed; shrink top wall down to 1.',
            },
            {
              step: 2,
              state: 'Down col 2 (1..2, 2): out = [1, 2, 3, 6, 9], R -> 1',
              note: 'Right column consumed; shrink right wall left to 1.',
            },
            {
              step: 3,
              state: 'Left row 2 (2, 1..0): out = [1, 2, 3, 6, 9, 8, 7], B -> 1',
              note: 'Guard T <= B (1 <= 2) passes; consume bottom row right-to-left and shrink B to 1.',
            },
            {
              step: 4,
              state: 'Up col 0 (1..1, 0): out = [1, 2, 3, 6, 9, 8, 7, 4], L -> 1',
              note: 'Guard L <= R (0 <= 1) passes; consume left column upward and advance L to 1.',
            },
            {
              step: 5,
              state: 'T = 1, B = 1, L = 1, R = 1: Right row 1 -> [1, 2, 3, 6, 9, 8, 7, 4, 5], T -> 2',
              note: 'Center cell 5 emitted; T > B terminates outer while cleanly.',
            },
          ],
        },
        labPresetId: 'spiral-3x3',
      },
      {
        id: 'why-it-works-and-complexity',
        numberLabel: '16.4',
        heading: 'Why It Works (Boundary & Coordinate Composition Proofs)',
        paragraphs: [
          'In Spiral Order, non-square matrices like `1 x 4` or `3 x 1` degenerate on the final iteration into a single row or single column. After `top++` and `right--` finish the first two legs of that thin strip, either `top > bottom` or `left > right` already holds—so without the `if (top <= bottom)` and `if (left <= right)` guards, the third and fourth legs would traverse the exact same row or column backward, emitting duplicate cells!',
          'In 90-degree clockwise rotation, mapping `(r, c) -> (c, n - 1 - r)` factors cleanly into two involuntary permutations: transpose `(r, c) -> (c, r)` followed by horizontal row reversal `(r\', c\') -> (r\', n - 1 - c\')`. Composing them yields `(r, c) -> (c, r) -> (c, n - 1 - r)`—requiring zero temporary matrix allocation.',
        ],
        callouts: [
          {
            kind: 'invariant',
            title: 'Set Matrix Zeroes `col0` Separation Invariant',
            body: 'Because `matrix[0][0]` sits at the intersection of row 0 and column 0, using it for BOTH would conflate "zero out row 0" with "zero out column 0". Dedicate `matrix[0][0]` exclusively to row 0 and track column 0 in a separate `boolean col0Zero`.',
          },
        ],
        table: {
          headers: ['Algorithm', 'Time Complexity', 'Extra Space', 'Precondition'],
          rows: [
            ['Spiral Order Boundary Walk', 'O(m * n)', 'O(1) extra (excluding output)', 'Rectangular `m x n`, `m, n >= 1`'],
            ['In-Place 90° Rotation (Transpose + Reverse)', 'O(n^2)', 'O(1)', 'Square `n x n` matrix'],
            ['Set Matrix Zeroes (Row/Col Markers)', 'O(m * n)', 'O(1)', 'Mutable matrix; write bottom-up'],
            ['Sorted Matrix Staircase Search', 'O(m + n)', 'O(1)', 'Rows & columns sorted ascending'],
            ['Flattened Matrix Binary Search', 'O(log(m * n))', 'O(1)', 'First element of row `r+1` >= last of row `r`'],
          ],
        },
      },
      {
        id: 'common-mistakes-and-edge-cases',
        numberLabel: '16.5',
        heading: 'Common Mistakes & Edge Cases',
        paragraphs: [
          'Matrix index bugs happen silently when testing only square symmetric inputs like `3 x 3` grids.',
        ],
        bullets: [
          'Omitting `if (top <= bottom)` or `if (left <= right)` in Spiral Order: passes on `3 x 3` and `4 x 4`, then duplicates cells on `1 x 4`, `3 x 4`, or `4 x 1` rectangular grids!',
          'Transpose loop starting at `c = 0` instead of `c = r + 1`: `for (int c = 0; c < n; c++)` swaps `(r, c)` with `(c, r)` AND later swaps `(c, r)` back with `(r, c)`, leaving the matrix unchanged!',
          'Overwriting row `0` or col `0` early in Set Matrix Zeroes: updating top-down zeroes out `matrix[0][c]` before later rows read it, corrupting unrelated columns. Always populate rows `m - 1` down to `0` (and columns `n - 1` down to `1`, applying `col0Zero` last).',
          'Starting Staircase Search at `(0, 0)` or `(m - 1, n - 1)`: at both corners, the two orthogonal directions move in the SAME monotonic direction (both larger from `(0, 0)`, both smaller from `(m - 1, n - 1)`), eliminating nothing.',
          'Empty matrix guards (`m == 0 || n == 0`) and `1 x 1` matrices.',
        ],
      },
      {
        id: 'reference-implementations',
        numberLabel: '16.6',
        heading: 'Runnable Reference Examples (Spiral, Rotate 90°, Set Zeroes & Staircase)',
        paragraphs: [
          'Java (default), C++, and Python templates below showcase all four O(1)-auxiliary-space matrix algorithms with rectangular edge-case guards.',
        ],
        codeBlocks: {
          java: {
            filename: 'MatrixOperationsPatterns.java',
            note: 'Reference Java implementation (default language; JDK 17+).',
            code: `import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

public class MatrixOperationsPatterns {
    // 1. Spiral Order without visited[][]
    public static List<Integer> spiralOrder(int[][] matrix) {
        List<Integer> res = new ArrayList<>();
        if (matrix.length == 0 || matrix[0].length == 0) return res;
        int top = 0, bottom = matrix.length - 1;
        int left = 0, right = matrix[0].length - 1;

        while (top <= bottom && left <= right) {
            for (int c = left; c <= right; c++) res.add(matrix[top][c]);
            top++;
            for (int r = top; r <= bottom; r++) res.add(matrix[r][right]);
            right--;
            if (top <= bottom) {
                for (int c = right; c >= left; c--) res.add(matrix[bottom][c]);
                bottom--;
            }
            if (left <= right) {
                for (int r = bottom; r >= top; r--) res.add(matrix[r][left]);
                left++;
            }
        }
        return res;
    }

    // 2. In-place 90-degree clockwise rotation (n x n)
    public static void rotate90Clockwise(int[][] matrix) {
        int n = matrix.length;
        for (int r = 0; r < n; r++) {
            for (int c = r + 1; c < n; c++) {
                int tmp = matrix[r][c];
                matrix[r][c] = matrix[c][r];
                matrix[c][r] = tmp;
            }
        }
        for (int r = 0; r < n; r++) {
            int l = 0, rgt = n - 1;
            while (l < rgt) {
                int tmp = matrix[r][l];
                matrix[r][l] = matrix[r][rgt];
                matrix[r][rgt] = tmp;
                l++;
                rgt--;
            }
        }
    }

    // 3. Set Matrix Zeroes in O(1) extra space (bottom-up marker application)
    public static void setZeroes(int[][] matrix) {
        int m = matrix.length, n = matrix[0].length;
        boolean col0Zero = false;
        for (int r = 0; r < m; r++) {
            if (matrix[r][0] == 0) col0Zero = true;
            for (int c = 1; c < n; c++) {
                if (matrix[r][c] == 0) {
                    matrix[r][0] = 0;
                    matrix[0][c] = 0;
                }
            }
        }
        for (int r = m - 1; r >= 0; r--) {
            for (int c = n - 1; c >= 1; c--) {
                if (matrix[r][0] == 0 || matrix[0][c] == 0) matrix[r][c] = 0;
            }
            if (col0Zero) matrix[r][0] = 0;
        }
    }

    // 4. O(m + n) Sorted Matrix Staircase Search (rows & cols independently sorted)
    public static boolean searchMatrixStaircase(int[][] matrix, int target) {
        if (matrix.length == 0 || matrix[0].length == 0) return false;
        int r = 0, c = matrix[0].length - 1;
        while (r < matrix.length && c >= 0) {
            if (matrix[r][c] == target) return true;
            if (matrix[r][c] > target) c--;
            else r++;
        }
        return false;
    }

    public static void main(String[] args) {
        int[][] m = {{1, 2, 3}, {4, 5, 6}, {7, 8, 9}};
        System.out.println("Spiral: " + spiralOrder(m)); // [1, 2, 3, 6, 9, 8, 7, 4, 5]
        rotate90Clockwise(m);
        System.out.println("Rotated row 0: " + Arrays.toString(m[0])); // [7, 4, 1]
    }
}`,
          },
          cpp: {
            filename: 'matrix_operations_patterns.cpp',
            note: 'Reference C++17 implementation.',
            code: `#include <algorithm>
#include <iostream>
#include <utility>
#include <vector>

std::vector<int> spiralOrder(const std::vector<std::vector<int>>& matrix) {
    if (matrix.empty() || matrix[0].empty()) return {};
    int top = 0, bottom = static_cast<int>(matrix.size()) - 1;
    int left = 0, right = static_cast<int>(matrix[0].size()) - 1;
    std::vector<int> res;
    res.reserve(matrix.size() * matrix[0].size());

    while (top <= bottom && left <= right) {
        for (int c = left; c <= right; ++c) res.push_back(matrix[top][c]);
        ++top;
        for (int r = top; r <= bottom; ++r) res.push_back(matrix[r][right]);
        --right;
        if (top <= bottom) {
            for (int c = right; c >= left; --c) res.push_back(matrix[bottom][c]);
            --bottom;
        }
        if (left <= right) {
            for (int r = bottom; r >= top; --r) res.push_back(matrix[r][left]);
            ++left;
        }
    }
    return res;
}

void rotate90Clockwise(std::vector<std::vector<int>>& matrix) {
    int n = static_cast<int>(matrix.size());
    for (int r = 0; r < n; ++r) {
        for (int c = r + 1; c < n; ++c) std::swap(matrix[r][c], matrix[c][r]);
    }
    for (auto& row : matrix) std::reverse(row.begin(), row.end());
}

void setZeroes(std::vector<std::vector<int>>& matrix) {
    int m = static_cast<int>(matrix.size()), n = static_cast<int>(matrix[0].size());
    bool col0Zero = false;
    for (int r = 0; r < m; ++r) {
        if (matrix[r][0] == 0) col0Zero = true;
        for (int c = 1; c < n; ++c) {
            if (matrix[r][c] == 0) matrix[r][0] = matrix[0][c] = 0;
        }
    }
    for (int r = m - 1; r >= 0; --r) {
        for (int c = n - 1; c >= 1; --c) {
            if (matrix[r][0] == 0 || matrix[0][c] == 0) matrix[r][c] = 0;
        }
        if (col0Zero) matrix[r][0] = 0;
    }
}

bool searchMatrixStaircase(const std::vector<std::vector<int>>& matrix, int target) {
    if (matrix.empty() || matrix[0].empty()) return false;
    int r = 0, c = static_cast<int>(matrix[0].size()) - 1;
    while (r < static_cast<int>(matrix.size()) && c >= 0) {
        if (matrix[r][c] == target) return true;
        if (matrix[r][c] > target) --c;
        else ++r;
    }
    return false;
}

int main() {
    auto sp = spiralOrder({{1, 2, 3}, {4, 5, 6}, {7, 8, 9}});
    for (int x : sp) std::cout << x << ' ';
    std::cout << "\\n";
}`,
          },
          python: {
            filename: 'matrix_operations_patterns.py',
            note: 'Concise Python 3 implementation.',
            code: `def spiral_order(matrix: list[list[int]]) -> list[int]:
    if not matrix or not matrix[0]:
        return []
    top, bottom = 0, len(matrix) - 1
    left, right = 0, len(matrix[0]) - 1
    res: list[int] = []
    while top <= bottom and left <= right:
        for c in range(left, right + 1):
            res.append(matrix[top][c])
        top += 1
        for r in range(top, bottom + 1):
            res.append(matrix[r][right])
        right -= 1
        if top <= bottom:
            for c in range(right, left - 1, -1):
                res.append(matrix[bottom][c])
            bottom -= 1
        if left <= right:
            for r in range(bottom, top - 1, -1):
                res.append(matrix[r][left])
            left += 1
    return res


def rotate_90_clockwise(matrix: list[list[int]]) -> None:
    n = len(matrix)
    for r in range(n):
        for c in range(r + 1, n):
            matrix[r][c], matrix[c][r] = matrix[c][r], matrix[r][c]
    for row in matrix:
        row.reverse()


def set_zeroes(matrix: list[list[int]]) -> None:
    m, n = len(matrix), len(matrix[0])
    col0_zero = False
    for r in range(m):
        if matrix[r][0] == 0:
            col0_zero = True
        for c in range(1, n):
            if matrix[r][c] == 0:
                matrix[r][0] = matrix[0][c] = 0
    for r in range(m - 1, -1, -1):
        for c in range(n - 1, 0, -1):
            if matrix[r][0] == 0 or matrix[0][c] == 0:
                matrix[r][c] = 0
        if col0_zero:
            matrix[r][0] = 0


def search_matrix_staircase(matrix: list[list[int]], target: int) -> bool:
    if not matrix or not matrix[0]:
        return False
    r, c = 0, len(matrix[0]) - 1
    while r < len(matrix) and c >= 0:
        if matrix[r][c] == target:
            return True
        if matrix[r][c] > target:
            c -= 1
        else:
            r += 1
    return False`,
          },
        },
      },
    ],
    recallQuestions: [
      {
        id: 'rc-ch16-1',
        question:
          'Why do the bottom-row and left-column passes of Spiral Order require `if (top <= bottom)` and `if (left <= right)` guards?',
        answer:
          'On rectangular grids whose final inner strip is a single `1 x k` row or `k x 1` column, `top++` and `right--` finish consuming all remaining cells; without the guards, the backward legs re-read those exact cells in reverse.',
        explanation:
          'A `1 x 4` matrix demonstrates this immediately: after sweeping right (`top -> 1`) and down (empty), `top > bottom` is already true.',
      },
      {
        id: 'rc-ch16-2',
        question:
          'In In-Place 90-Degree Clockwise Matrix Rotation, what goes wrong if the transpose inner loop runs `for (int c = 0; c < n; c++)` instead of `c = r + 1`?',
        answer:
          'Every off-diagonal pair `(r, c)` and `(c, r)` gets swapped twice, cancelling the transpose completely and restoring the original matrix before row reversal.',
        explanation:
          'Iterating strictly above the main diagonal (`c = r + 1..n - 1`) swaps each pair exactly once.',
      },
      {
        id: 'rc-ch16-3',
        question:
          'In O(1)-space Set Matrix Zeroes, why can `matrix[0][0]` NOT hold the flag for both row 0 and column 0, and why is applying zeroes bottom-up helpful?',
        answer:
          'Sharing `matrix[0][0]` would falsely zero out column 0 when only row 0 had a zero (or vice versa), so column 0 needs a separate `boolean col0Zero`. Writing bottom-up (`r = m - 1..0`) ensures marker row 0 is read by all lower rows before row 0 itself is mutated.',
        explanation:
          'Processing `c = n - 1..1` before checking `col0Zero` on each row also prevents overwriting `matrix[r][0]` prematurely.',
      },
      {
        id: 'rc-ch16-4',
        question:
          'Why does Staircase Search in a row-and-column-sorted matrix run in O(m + n) when started at `(0, n - 1)`, and why would starting at `(0, 0)` fail?',
        answer:
          'At top-right `(0, n - 1)`, moving left strictly decreases values and moving down strictly increases them, eliminating one row or column per comparison. At `(0, 0)`, both right and down increase, preventing greedy elimination.',
        explanation:
          'Bottom-left `(m - 1, 0)` works symmetrically by moving up to decrease or right to increase.',
      },
    ],
    revisionPoints: [
      'Spiral Order shrinks four walls (`top++, right--, bottom--, left++`) and MUST guard `if (top <= bottom)` and `if (left <= right)` on rectangular grids.',
      'Rotate an `n x n` matrix 90° clockwise in O(1) space by transposing (`c = r + 1..n - 1`) and then reversing every row (counter-clockwise: reverse rows first, then transpose).',
      'Set Matrix Zeroes achieves O(1) space by using row 0 and col 0 as markers plus one `col0Zero` boolean, updating cells bottom-up from `(m - 1, n - 1)`.',
      'Search a row-and-col-sorted matrix in O(m + n) time starting from top-right `(0, n - 1)` or bottom-left `(m - 1, 0)`.',
      'When every row starts >= the previous row’s end, flatten `(mid / n, mid % n)` for `O(log(m * n))` binary search.',
    ],
    exerciseGroups: [],
  }),
];

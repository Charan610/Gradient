import { defineLesson, officialAlgoMasterUrl } from '../curriculum-helpers';
import type { DsaLearnLesson } from '../manifest-schema';

/**
 * Chapter 10: Sliding Window (Flagship Vertical Slice Reference Lesson)
 * Matches §3, §4, §5, and §6 of Gradient_DSA_Learn_Prompt.md.
 */
export const CH10_SLIDING_WINDOW_LESSONS: readonly DsaLearnLesson[] = [
  defineLesson({
    id: 'dsa-ch10-sliding-window',
    slug: 'sliding-window',
    chapterNumber: 10,
    phaseId: '1',
    orderInChapter: 1,
    title: 'Sliding Window Pattern',
    subtitle:
      'Replace repeated O(n * k) and O(n^2) subarray scans with an incremental O(n) window that adds incoming elements and drops outgoing elements.',
    type: 'pattern',
    priority: 'core',
    optional: false,
    officialRefUrl: officialAlgoMasterUrl('sliding-window'),
    videoIds: ['vid-10-1'],
    diagramIds: ['diagram-ch10-sliding-window'],
    labId: 'sliding-window',
    sections: [
      {
        id: 'intuition-and-basics',
        numberLabel: '10.1',
        heading: 'Core Idea: Why Re-Summing Wastes Work',
        paragraphs: [
          'Suppose you need the maximum sum among every contiguous subarray of length k = 3 in nums = [2, 1, 5, 1, 3, 2]. A brute-force nested loop recomputes 2 + 1 + 5 = 8, then starts over from index 1 to add 1 + 5 + 1 = 7. Notice that elements 1 and 5 are added twice.',
          'Sliding Window treats the current contiguous slice [left..right] as a persistent state. Moving the window one step right only requires adding nums[right] (entering) and subtracting nums[left] (leaving) before advancing left. Each update takes O(1) time regardless of how large k becomes.',
        ],
        callouts: [
          {
            kind: 'intuition',
            title: 'Overlap Conservation',
            body: 'Two adjacent contiguous subarrays of length k share k - 1 elements. Maintain running window state incrementally instead of iterating from left to right inside every outer step.',
          },
        ],
        diagramId: 'diagram-ch10-sliding-window',
      },
      {
        id: 'when-to-recognize',
        numberLabel: '10.2',
        heading: 'When to Recognize Sliding Window',
        paragraphs: [
          'Reach for Sliding Window whenever a problem asks for the longest, shortest, count, maximum, or minimum over a CONTIGUOUS subarray or substring—not an arbitrary non-contiguous subsequence—and expanding or shrinking the window predictably tightens or relaxes your validity invariant.',
        ],
        bullets: [
          'Fixed-width constraint: explicit window length k (maximum average subarray, max sum of k cards, fixed anagram check of pattern length m).',
          'Variable longest window: longest valid substring/subarray with at most K distinct characters, K flips, or zero duplicates.',
          'Variable shortest window: smallest contiguous subarray of nonnegative numbers whose sum is >= a positive target, or minimum window substring covering all required frequencies.',
          'Warning trigger: if the array contains NEGATIVE numbers and the condition is an exact target sum (subarray sum == k), monotonicity breaks—use Prefix Sum + HashMap (Chapter 11) instead of naive shrink-on-overshoot.',
        ],
        table: {
          headers: ['Signal in Prompt', 'Variant', 'Expand Condition', 'Shrink Condition', 'Answer Update Point'],
          rows: [
            ['Subarray/substring of exact length k', 'Fixed Window', 'Every step right++', 'When right - left + 1 > k', 'Once right - left + 1 == k'],
            ['Longest valid range (at most K violations)', 'Variable Max', 'Every step right++', 'while window violates invariant', 'After inner while finishes (window is valid)'],
            ['Shortest range meeting threshold (>= T)', 'Variable Min', 'Every step right++', 'while window satisfies threshold', 'INSIDE inner while BEFORE removing left'],
          ],
        },
      },
      {
        id: 'worked-trace-and-lab',
        numberLabel: '10.3',
        heading: 'Worked Trace: Window of Length 3 over [2, 1, 5, 1, 3, 2]',
        paragraphs: [
          'Step through the interactive trace below to watch left, right, the highlighted slice, runningSum, and bestSum evolve across every transition. Use Step Back to inspect earlier window sums (8, 7, 9, 6) and confirm that both the array highlight and running sum rewind accurately.',
        ],
        workedTrace: {
          title: 'Max Sum Subarray of Size k = 3 on [2, 1, 5, 1, 3, 2]',
          input: 'nums = [2, 1, 5, 1, 3, 2], k = 3',
          steps: [
            {
              step: 1,
              state: 'window [0..2] = [2, 1, 5], sum = 8, bestSum = 8, bestWindow = [0..2]',
              note: 'Build initial window of size 3; sum reaches 8.',
            },
            {
              step: 2,
              state: 'window [1..3] = [1, 5, 1], sum = 8 - 2 + 1 = 7, bestSum = 8, bestWindow = [0..2]',
              note: 'Slide right to index 3: add incoming 1, subtract outgoing 2.',
            },
            {
              step: 3,
              state: 'window [2..4] = [5, 1, 3], sum = 7 - 1 + 3 = 9, bestSum = 9, bestWindow = [2..4]',
              note: 'Slide right to index 4: add incoming 3, subtract outgoing 1 -> new max sum 9!',
            },
            {
              step: 4,
              state: 'window [3..5] = [1, 3, 2], sum = 9 - 5 + 2 = 6, bestSum = 9, bestWindow = [2..4]',
              note: 'Slide right to index 5: sum drops to 6; winning window stays [5, 1, 3] with sum 9.',
            },
          ],
        },
        labPresetId: 'fixed-max-sum',
      },
      {
        id: 'why-it-works-and-complexity',
        numberLabel: '10.4',
        heading: 'Why It Works (Invariant & Complexity)',
        paragraphs: [
          'For a longest window with at most `k` distinct values, adding another element cannot fix a window with too many distinct values. Move the left edge forward until the window is valid. For a shortest window whose sum reaches a positive target, record the length before shrinking. With nonnegative elements, extending an already valid window from the same start cannot improve that length.',
          'Each pointer moves forward at most `n` times. The window can become empty, with `left = right + 1`. If each insertion and removal takes constant time, total time is `O(n)`. A running sum needs constant extra space. A frequency map needs space proportional to the number of keys it retains.',
        ],
        callouts: [
          {
            kind: 'invariant',
            title: 'Amortized O(n) Guarantee',
            body: 'Do not multiply the outer loop by the inner while loop! Count total left++ operations across all n steps: left <= n and never decreases, so inner loop total work is bounded by O(n).',
          },
        ],
        table: {
          headers: ['Strategy', 'Time Complexity', 'Extra Space', 'When Safe'],
          rows: [
            ['Recompute every length-k sum', 'O((n − k + 1) × k)', 'O(1)', 'Useful as a baseline for small inputs'],
            ['Fixed Sliding Window', 'O(n)', 'O(1) / O(alphabet)', 'Exact window length k'],
            ['Variable Sliding Window', 'O(n)', 'O(1) / O(distinct)', 'Monotonic add/remove predicate'],
          ],
        },
      },
      {
        id: 'common-mistakes-and-edge-cases',
        numberLabel: '10.5',
        heading: 'Common Mistakes & Edge Cases',
        paragraphs: [
          'Most sliding window bugs come from updating the answer in the wrong branch, using if instead of while on variable-width shrink loops, or forgetting edge constraints before the loop starts.',
        ],
        bullets: [
          'Using `if` instead of `while` when shrinking a variable window: if a single duplicate or overshoot remains invalid, an `if` leaves the window corrupted.',
          'Updating longest vs shortest in the wrong spot: for LONGEST valid window, record `right - left + 1` AFTER `while (invalid)` exits. For SHORTEST window matching `>= target`, record `right - left + 1` INSIDE `while (valid)` before removing `nums[left]`.',
          'Alphabet frequency array cleanup: when using a frequency map to track unique characters, deleting key `c` when `freq[c] == 0` ensures `map.size` equals the true distinct character count.',
          'Edge cases to verify first: empty string `""`, `k > nums.length` in fixed-window problems, negative integers in target-sum variants, and 32-bit `int` overflow when subarray sums exceed `2^31 - 1` (use `long` in Java / `long long` in C++).',
        ],
        callouts: [
          {
            kind: 'warning',
            title: '32-Bit Integer Overflow Trap',
            body: 'If n <= 10^5 and |nums[i]| <= 10^9, a contiguous window sum can reach 10^14. Use `long` in Java and `long long` in C++ for running window sums.',
          },
        ],
      },
      {
        id: 'reference-implementations',
        numberLabel: '10.6',
        heading: 'Runnable Reference Examples (Fixed & Variable Templates)',
        paragraphs: [
          'Notice how cleanly Java (default) and C++ capture both templates: Template A maintains a fixed size k = 3 window ([2, 1, 5, 1, 3, 2] -> 9); Template B tracks a variable longest unique substring.',
        ],
        codeBlocks: {
          java: {
            filename: 'SlidingWindowPatterns.java',
            note: 'Reference Java implementation (default language; run locally in javac or JDK 17+).',
            code: `import java.util.HashMap;
import java.util.Map;

public class SlidingWindowPatterns {
    // Template A: Fixed window of length k (returns max sum over nums = [2, 1, 5, 1, 3, 2], k = 3 -> 9)
    public static long maxSumFixedWindow(int[] nums, int k) {
        if (k <= 0 || k > nums.length) {
            throw new IllegalArgumentException("Window k must satisfy 1 <= k <= nums.length");
        }
        long windowSum = 0;
        for (int i = 0; i < k; i++) {
            windowSum += nums[i];
        }
        long bestSum = windowSum;
        for (int right = k; right < nums.length; right++) {
            windowSum += (long) nums[right] - nums[right - k];
            bestSum = Math.max(bestSum, windowSum);
        }
        return bestSum;
    }

    // Template B: Variable window (Longest Substring Without Repeating Characters)
    public static int lengthOfLongestSubstring(String s) {
        Map<Character, Integer> lastSeen = new HashMap<>();
        int left = 0;
        int best = 0;
        for (int right = 0; right < s.length(); right++) {
            char ch = s.charAt(right);
            if (lastSeen.containsKey(ch)) {
                left = Math.max(left, lastSeen.get(ch) + 1);
            }
            lastSeen.put(ch, right);
            best = Math.max(best, right - left + 1);
        }
        return best;
    }

    public static void main(String[] args) {
        int[] nums = {2, 1, 5, 1, 3, 2};
        System.out.println("Fixed window max sum: " + maxSumFixedWindow(nums, 3)); // 9 ([5, 1, 3])
        System.out.println("Longest unique substr: " + lengthOfLongestSubstring("abcabcbb")); // 3
    }
}`,
          },
          cpp: {
            filename: 'sliding_window_patterns.cpp',
            note: 'Reference C++20 implementation preserving 64-bit sums.',
            code: `#include <algorithm>
#include <iostream>
#include <stdexcept>
#include <string>
#include <unordered_map>
#include <vector>

long long maxSumFixedWindow(const std::vector<int>& nums, int k) {
    if (k <= 0 || k > static_cast<int>(nums.size())) throw std::invalid_argument("invalid window length");
    long long windowSum = 0;
    for (int i = 0; i < k; ++i) windowSum += nums[i];
    long long bestSum = windowSum;
    for (int right = k; right < static_cast<int>(nums.size()); ++right) {
        windowSum += static_cast<long long>(nums[right]) - nums[right - k];
        bestSum = std::max(bestSum, windowSum);
    }
    return bestSum;
}

int lengthOfLongestSubstring(const std::string& s) {
    std::unordered_map<char, int> lastSeen;
    int left = 0;
    int best = 0;
    for (int right = 0; right < static_cast<int>(s.size()); ++right) {
        char ch = s[right];
        auto it = lastSeen.find(ch);
        if (it != lastSeen.end()) {
            left = std::max(left, it->second + 1);
        }
        lastSeen[ch] = right;
        best = std::max(best, right - left + 1);
    }
    return best;
}

int main() {
    std::vector<int> nums = {2, 1, 5, 1, 3, 2};
    std::cout << maxSumFixedWindow(nums, 3) << "\\n"; // 9
    std::cout << lengthOfLongestSubstring("abcabcbb") << "\\n"; // 3
}`,
          },
          python: {
            filename: 'sliding_window.py',
            note: 'Concise Python reference.',
            code: `def max_sum_fixed_window(nums: list[int], k: int) -> int:
    if not 1 <= k <= len(nums):
        raise ValueError("invalid window length")
    window_sum = sum(nums[i] for i in range(k))
    best = window_sum
    for right in range(k, len(nums)):
        window_sum += nums[right] - nums[right - k]
        best = max(best, window_sum)
    return best

def length_of_longest_substring(s: str) -> int:
    last_seen: dict[str, int] = {}
    left = best = 0
    for right, ch in enumerate(s):
        if ch in last_seen:
            left = max(left, last_seen[ch] + 1)
        last_seen[ch] = right
        best = max(best, right - left + 1)
    return best`,
          },
          javascript: {
            filename: 'sliding-window.js',
            note: 'Modern JavaScript reference.',
            code: `export function maxSumFixedWindow(nums, k) {
  if (!Number.isInteger(k) || k < 1 || k > nums.length) throw new RangeError("invalid window length");
  let windowSum = 0;
  for (let i = 0; i < k; i++) windowSum += nums[i];
  let best = windowSum;
  for (let right = k; right < nums.length; right++) {
    windowSum += nums[right] - nums[right - k];
    if (windowSum > best) best = windowSum;
  }
  return best;
}`,
          },
          typescript: {
            filename: 'sliding-window.ts',
            note: 'Strict TypeScript reference.',
            code: `export function maxSumFixedWindow(nums: readonly number[], k: number): number {
  if (!Number.isInteger(k) || k < 1 || k > nums.length) throw new RangeError("invalid window length");
  let windowSum = 0;
  for (let i = 0; i < k; i += 1) windowSum += nums[i];
  let best = windowSum;
  for (let right = k; right < nums.length; right += 1) {
    windowSum += nums[right] - nums[right - k];
    best = Math.max(best, windowSum);
  }
  return best;
}`,
          },
        },
      },
    ],
    recallQuestions: [
      {
        id: 'rc-ch10-1',
        question: 'In the variable-size Longest Substring with At Most K Distinct Characters problem, why can you replace the inner `while` shrink with a single `if` when ONLY asking for max length?',
        hint: 'Think about whether the window ever needs to shrink smaller than the largest valid length seen so far.',
        answer: 'Because we only care about maximizing length, keeping the window non-shrinking (sliding at size `best + 1`) avoids an explicit shrink loop, though a `while` loop is clearer and works for BOTH min and max variants.',
        explanation: 'A `while (distinct > k)` loop maintains a strictly valid window at every iteration, making correctness easier to prove in interviews without subtle off-by-one invariants.',
      },
      {
        id: 'rc-ch10-2',
        question: 'When finding the SHORTEST contiguous subarray with sum >= target over positive integers, where must `best = Math.min(best, right - left + 1)` execute?',
        hint: 'Should you record length before or after `windowSum -= nums[left++]`?',
        answer: 'Inside the `while (windowSum >= target)` loop BEFORE removing `nums[left]` and incrementing `left`.',
        explanation: 'Each iteration inside `while (windowSum >= target)` represents a verified valid subarray; once the loop exits, the window sum is strictly `< target`, so checking outside the loop would miss valid answers.',
      },
      {
        id: 'rc-ch10-3',
        question: 'Why does standard two-pointer sliding window fail on "Subarray Sum Equals K" when the input contains negative integers?',
        hint: 'Does shrinking `left++` guarantee that `windowSum` decreases?',
        answer: 'Subtracting a negative number INCREASES `windowSum`, destroying the monotonic shrink invariant.',
        explanation: 'When negative elements exist, both expanding and shrinking can miss valid subarrays. Instead, pair a running Prefix Sum with a frequency HashMap counting `prefixSum - k`.',
      },
      {
        id: 'rc-ch10-4',
        question: 'Over nums = [2, 1, 5, 1, 3, 2] with k = 3, what are the four consecutive fixed-window sums and why is the time complexity O(n) rather than O(n * k)?',
        answer: 'Sums are 8 ([2,1,5]), 7 ([1,5,1]), 9 ([5,1,3]), and 6 ([1,3,2]). Time is O(n) because each slide performs O(1) add+subtract instead of re-summing k elements.',
        explanation: 'Even as k grows to n / 2, each element enters once and exits at most once, bounding work to 2n operations.',
      },
    ],
    revisionPoints: [
      'Maintain incremental state when neighboring subarrays overlap: add incoming `nums[right]`, drop outgoing `nums[left]`.',
      'Check contiguity and monotonicity before choosing Sliding Window; negative numbers on sum targets require Prefix Sum + HashMap.',
      'For longest valid window -> update answer AFTER `while (invalid)`. For shortest valid window -> update answer INSIDE `while (valid)`.',
      'Even with an inner `while` loop, monotonic `left++` never rewinds, yielding O(n) total amortized work.',
      'Watch out for `k > n`, empty strings, deleting zero-count keys from frequency maps, and `long`/`long long` sum sums.',
    ],
    exerciseGroups: [],
  }),
];

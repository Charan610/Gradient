import { defineLesson, officialAlgoMasterUrl } from '../curriculum-helpers';
import type { DsaLearnLesson } from '../manifest-schema';

/**
 * Phase 1A Lessons: Chapters 06–09
 * - Ch 06: Arrays & Strings Basics
 * - Ch 07: Hash Tables & Frequency Counting
 * - Ch 08: Sorting (Counting & Bucket Sort + Optional Classical & Hybrid Sorting)
 * - Ch 09: Two Pointers
 */
export const CH06_09_LESSONS: readonly DsaLearnLesson[] = [
  // ============================================================================
  // CHAPTER 06: ARRAYS & STRINGS BASICS
  // ============================================================================
  defineLesson({
    id: 'dsa-ch06-arrays-and-strings',
    slug: 'arrays-and-strings',
    chapterNumber: 6,
    phaseId: '1',
    orderInChapter: 1,
    title: 'Arrays & Strings Basics',
    subtitle:
      'Master contiguous memory addressing, geometric 2x dynamic array resizing, string immutability vs mutable builders, and O(1)-space array transformations.',
    type: 'concept',
    priority: 'core',
    optional: false,
    officialRefUrl: officialAlgoMasterUrl('arrays-and-strings'),
    videoIds: ['vid-06-1'],
    diagramIds: ['diagram-ch06-arrays'],
    labId: 'arrays-hashing',
    sections: [
      {
        id: 'intuition-and-basics',
        numberLabel: '6.1',
        heading: 'Core Idea: Contiguous Memory, Dynamic Growth & String Builders',
        paragraphs: [
          'An array stores elements side-by-side in one unbroken block of RAM. Because every element occupies the same byte width (for example, 4 bytes per 32-bit int), the CPU computes the address of arr[i] in a single arithmetic instruction: address(i) = base + i * elementSize. That constant-stride layout gives O(1) random access and exceptional CPU cache-line locality, because reading arr[0] preloads arr[1..15] into L1 cache automatically.',
          'Dynamic arrays (Java ArrayList, C++ std::vector, Python list) wrap a contiguous fixed-capacity buffer. When an append exceeds capacity, they allocate a new buffer of roughly 2x capacity (1.5x in some C++ standard libraries), copy existing elements over, and free the old block. Meanwhile, strings in Java and Python are immutable objects: concatenating s = s + ch inside an n-iteration loop allocates and copies an increasingly long string on every step (1 + 2 + ... + n = O(n^2) work). Using a mutable builder (StringBuilder, char[], C++ std::string, or "".join(chunks)) restores O(n) linear assembly.',
        ],
        bullets: [
          'Random read/write at index i: O(1) time via direct offset arithmetic.',
          'Insertion or deletion at front/middle: O(n) time because trailing elements must shift by one slot.',
          'In-place array transforms: solve rotation, filtering, and majority voting inside the input buffer using O(1) extra memory via slice reversal or voting counters.',
        ],
        callouts: [
          {
            kind: 'intuition',
            title: 'Amortized O(1) Append via 2x Doubling',
            body: 'Even though an occasional resize copies n elements in O(n), doubling capacity guarantees resizes happen only at powers of two. Across n appends, total copy operations are 1 + 2 + 4 + ... + n/2 < 2n, averaging fewer than 2 copies per push.',
          },
        ],
        diagramId: 'diagram-ch06-arrays',
      },
      {
        id: 'when-to-recognize',
        numberLabel: '6.2',
        heading: 'When to Recognize Linear Array & String Patterns',
        paragraphs: [
          'Almost every linear pattern in Phase 1 builds directly on contiguous indexing and controlled mutation. Before reaching for auxiliary hash tables or sorting, ask whether a single pass, greedy threshold, or in-place index rearrangement solves the problem in O(n) time and O(1) extra space.',
        ],
        bullets: [
          'Cyclic shifts & rotations: shifting elements by k positions in place decomposes into three reverse(l, r) calls instead of allocating a rotated copy.',
          'Incremental string construction: any problem assembling characters/words dynamically requires StringBuilder (Java), list.append + join (Python), or push_back (C++).',
          'Stream/single-pass statistics: consecutive zero runs, Boyer-Moore majority element (> n / 2 votes), or greedy increasing triplets track a handful of scalars in O(1) space.',
          'Boundary contrast: when you need O(1) membership checks or arbitrary value-to-index lookups rather than positional indexing, pair your array with a Hash Table (Chapter 7).',
        ],
        table: {
          headers: ['Prompt Clue', 'Technique', 'Time', 'Extra Space'],
          rows: [
            ['Rotate array right/left by k in place', '3-Step Slice Reversal', 'O(n)', 'O(1)'],
            ['Build/reverse/reformat words or zigzag text', 'StringBuilder / Mutable Buffer', 'O(n)', 'O(n)'],
            ['Element appearing > floor(n / 2) times', 'Boyer-Moore Majority Vote', 'O(n)', 'O(1)'],
            ['Count contiguous runs (e.g., all-zero subarrays)', 'Streak Counter Accumulation', 'O(n)', 'O(1)'],
            ['Pair with target sum or fast lookup by value', 'Complement HashMap (Ch 7)', 'O(n)', 'O(n)'],
          ],
        },
      },
      {
        id: 'worked-trace-and-lab',
        numberLabel: '6.3',
        heading: 'Worked Trace & Interactive Lab: Indexed Scans vs Complement Lookup',
        paragraphs: [
          'The attached Arrays & Hashing lab demonstrates why contiguous O(1) indexing combined with a seen-index map beats brute-force O(n^2) pair scans on nums = [2, 7, 11, 15], target = 9. Step through the trace below and then inspect the live array highlights and index map inside the interactive lab.',
        ],
        workedTrace: {
          title: 'Contiguous Array Addressing & Single-Pass Pair Check on [2, 7, 11, 15]',
          input: 'nums = [2, 7, 11, 15], target = 9',
          steps: [
            {
              step: 0,
              state: 'base = 0x1000, stride = 4 bytes, seen = {}, target = 9',
              note: 'Array occupies contiguous addresses 0x1000..0x100C; initialize empty value->index map.',
            },
            {
              step: 1,
              state: 'i = 0 (addr 0x1000): nums[0] = 2, need = 9 - 2 = 7 -> miss, seen = {2 -> 0}',
              note: 'O(1) offset lookup reads 2; complement 7 is absent, so record value 2 at index 0.',
            },
            {
              step: 2,
              state: 'i = 1 (addr 0x1004): nums[1] = 7, need = 9 - 7 = 2 -> hit idx 0 -> [0, 1]',
              note: 'O(1) offset lookup reads 7; complement 2 was already indexed at 0, returning [0, 1].',
            },
          ],
        },
        labPresetId: 'two-sum-classic',
      },
      {
        id: 'why-it-works-and-complexity',
        numberLabel: '6.4',
        heading: 'Why It Works (Invariants & Complexity Analysis)',
        paragraphs: [
          'For 3-reversal right rotation by k positions, normalize k = k % n so k lies in [0, n). Split nums into prefix A = nums[0..n - k - 1] and suffix B = nums[n - k..n - 1]. Reversing the full array A + B produces rev(B) + rev(A). Reversing the first k elements turns rev(B) back into B, and reversing the remaining n - k elements turns rev(A) back into A—leaving B + A with every element shifted cleanly to (i + k) % n.',
          'For Boyer-Moore Majority Voting, imagine pairing each vote for the true majority candidate (> n / 2 occurrences) with one vote for any non-majority value and cancelling both. Because the majority value outnumbers all other values combined, at least one majority occurrence always survives cancellation.',
        ],
        callouts: [
          {
            kind: 'invariant',
            title: '3-Reversal Algebraic Identity',
            body: 'If rev(X) reverses slice X, then rev(rev(A) + rev(B)) = B + A. Every reversal swaps symmetric endpoints in place, preserving O(1) auxiliary space.',
          },
        ],
        table: {
          headers: ['Operation / Pattern', 'Time Complexity', 'Space Complexity', 'Notes'],
          rows: [
            ['Random Access arr[i]', 'O(1)', 'O(1)', 'Direct base + i * size calculation'],
            ['Dynamic Array Append (2x growth)', 'O(1) amortized (O(n) worst)', 'O(n)', 'Copy cost sums to < 2n across n appends'],
            ['Insert / Erase at Front or Middle', 'O(n)', 'O(1)', 'Shifts up to n elements right or left'],
            ['String `+` Concatenation in Loop', 'O(n^2)', 'O(n^2) transient', 'Immutable languages reallocate every step'],
            ['StringBuilder / Array Join', 'O(n)', 'O(n)', 'Single amortized buffer pass'],
            ['In-Place 3-Reversal Rotation', 'O(n)', 'O(1)', 'Each element swapped at most twice'],
          ],
        },
      },
      {
        id: 'common-mistakes-and-edge-cases',
        numberLabel: '6.5',
        heading: 'Common Mistakes & Edge Cases',
        paragraphs: [
          'Array and string bugs rarely involve advanced math; they almost always come from hidden quadratic string concatenation, unnormalized shift counts, or skipping boundary guards on empty inputs.',
        ],
        bullets: [
          'Hidden O(n^2) string concatenation: writing `ans += s.charAt(i)` in Java or `ans += ch` in Python inside a loop fails TLE on `n = 10^5`. Always accumulate into `StringBuilder` or a Python list and join once.',
          'Forgetting `k %= n` (and negative `k` or `n == 0`) in array rotation: rotating a 5-element array by `k = 12` crashes with `IndexOutOfBoundsException` unless you guard `n == 0` first and reduce `k = ((k % n) + n) % n`.',
          'Boyer-Moore majority assumption: the algorithm ONLY guarantees the surviving `candidate` is the majority element IF a strict majority (> n / 2) actually exists. When existence is not guaranteed, run a second O(n) verification pass counting `candidate`.',
          'Off-by-one whitespace trimming in string parsing: collapsing multiple leading, trailing, and interior spaces requires handling empty strings `""` and all-space strings `"   "` explicitly.',
        ],
        callouts: [
          {
            kind: 'warning',
            title: 'Never Assume Fixed ASCII Without Checking Constraints',
            body: 'Before allocating `new int[26]` or `new int[128]`, confirm whether inputs are lowercase English letters only, printable ASCII, or full Unicode code points (where Java `char` represents UTF-16 code units).',
          },
        ],
      },
      {
        id: 'reference-implementations',
        numberLabel: '6.6',
        heading: 'Runnable Reference Examples (Rotation, StringBuilder & Majority Vote)',
        paragraphs: [
          'Java is the primary reference below, followed by C++ and Python equivalents. Each example runs in O(n) time and avoids extra array allocations or quadratic string copying.',
        ],
        codeBlocks: {
          java: {
            filename: 'ArraysAndStringsBasics.java',
            note: 'Reference Java implementation (default language; JDK 17+).',
            code: `import java.util.Arrays;

public class ArraysAndStringsBasics {
    // 1. In-place right rotation by k in O(n) time, O(1) space
    public static void rotateRight(int[] nums, int k) {
        if (nums == null || nums.length <= 1) return;
        int n = nums.length;
        int shift = ((k % n) + n) % n;
        if (shift == 0) return;

        reverse(nums, 0, n - 1);
        reverse(nums, 0, shift - 1);
        reverse(nums, shift, n - 1);
    }

    private static void reverse(int[] nums, int left, int right) {
        while (left < right) {
            int tmp = nums[left];
            nums[left] = nums[right];
            nums[right] = tmp;
            left++;
            right--;
        }
    }

    // 2. O(n) StringBuilder word reversal collapsing extra whitespace
    public static String reverseWords(String s) {
        StringBuilder sb = new StringBuilder();
        int i = s.length() - 1;
        while (i >= 0) {
            while (i >= 0 && s.charAt(i) == ' ') i--;
            if (i < 0) break;
            int end = i;
            while (i >= 0 && s.charAt(i) != ' ') i--;
            if (sb.length() > 0) sb.append(' ');
            sb.append(s, i + 1, end + 1);
        }
        return sb.toString();
    }

    // 3. Boyer-Moore majority vote (> n / 2 occurrences)
    public static int majorityElement(int[] nums) {
        int candidate = 0;
        int count = 0;
        for (int num : nums) {
            if (count == 0) candidate = num;
            count += (num == candidate) ? 1 : -1;
        }
        return candidate;
    }

    public static void main(String[] args) {
        int[] arr = {1, 2, 3, 4, 5, 6, 7};
        rotateRight(arr, 3);
        System.out.println("Rotated: " + Arrays.toString(arr)); // [5, 6, 7, 1, 2, 3, 4]
        System.out.println("Words: '" + reverseWords("  the   sky  is blue ") + "'");
        System.out.println("Majority: " + majorityElement(new int[]{2, 2, 1, 1, 1, 2, 2}));
    }
}`,
          },
          cpp: {
            filename: 'arrays_and_strings_basics.cpp',
            note: 'Reference C++17 implementation.',
            code: `#include <algorithm>
#include <iostream>
#include <string>
#include <vector>

void rotateRight(std::vector<int>& nums, int k) {
    int n = static_cast<int>(nums.size());
    if (n <= 1) return;
    int shift = ((k % n) + n) % n;
    if (shift == 0) return;
    std::reverse(nums.begin(), nums.end());
    std::reverse(nums.begin(), nums.begin() + shift);
    std::reverse(nums.begin() + shift, nums.end());
}

std::string reverseWords(const std::string& s) {
    std::string out;
    int i = static_cast<int>(s.size()) - 1;
    while (i >= 0) {
        while (i >= 0 && s[i] == ' ') --i;
        if (i < 0) break;
        int end = i;
        while (i >= 0 && s[i] != ' ') --i;
        if (!out.empty()) out.push_back(' ');
        out.append(s, i + 1, end - i);
    }
    return out;
}

int majorityElement(const std::vector<int>& nums) {
    int candidate = 0;
    int count = 0;
    for (int num : nums) {
        if (count == 0) candidate = num;
        count += (num == candidate) ? 1 : -1;
    }
    return candidate;
}

int main() {
    std::vector<int> arr = {1, 2, 3, 4, 5, 6, 7};
    rotateRight(arr, 3); // [5, 6, 7, 1, 2, 3, 4]
    std::cout << reverseWords("  the   sky  is blue ") << "\\n";
    std::cout << majorityElement({2, 2, 1, 1, 1, 2, 2}) << "\\n";
}`,
          },
          python: {
            filename: 'arrays_and_strings_basics.py',
            note: 'Concise Python 3 implementation.',
            code: `def rotate_right(nums: list[int], k: int) -> None:
    n = len(nums)
    if n <= 1:
        return
    shift = k % n
    if shift == 0:
        return

    def rev(l: int, r: int) -> None:
        while l < r:
            nums[l], nums[r] = nums[r], nums[l]
            l += 1
            r -= 1

    rev(0, n - 1)
    rev(0, shift - 1)
    rev(shift, n - 1)


def reverse_words(s: str) -> str:
    return " ".join(reversed(s.split()))


def majority_element(nums: list[int]) -> int:
    candidate = 0
    count = 0
    for num in nums:
        if count == 0:
            candidate = num
        count += 1 if num == candidate else -1
    return candidate`,
          },
        },
      },
    ],
    recallQuestions: [
      {
        id: 'rc-ch06-1',
        question:
          'Why is appending n elements to a dynamic array O(1) amortized per append even though capacity resizing takes O(n) time?',
        hint: 'Sum the geometric copy work done whenever capacity doubles (1 + 2 + 4 + ... + n).',
        answer:
          'Doubling capacity ensures resize copies follow a geometric series totaling strictly less than 2n across n appends, averaging under 2 copies per operation.',
        explanation:
          'Because capacity doubles rather than growing by a fixed constant, the vast majority of appends execute in O(1) and pay for the rare O(n) reallocation.',
      },
      {
        id: 'rc-ch06-2',
        question:
          'Why can repeated `res = res + ch` inside an n-step loop in Java or Python cause Time Limit Exceeded when n = 10^5?',
        hint: 'Think about string immutability and how many bytes are copied on iteration i.',
        answer:
          'Strings in Java and Python are immutable, so each concatenation allocates a new string and copies all i characters so far, totaling O(n^2) work (~5 * 10^9 copies for n = 10^5).',
        explanation:
          'Using a mutable StringBuilder (Java) or list of chunks joined once with "".join() (Python) keeps total allocation and copy cost at O(n).',
      },
      {
        id: 'rc-ch06-3',
        question:
          'In 3-reversal right rotation on an array of length n, what two normalizations must happen to k before calling reverse?',
        answer:
          'Guard n <= 1 first, then normalize shift = ((k % n) + n) % n so shifts larger than n or negative counts map cleanly into [0, n - 1].',
        explanation:
          'Rotating right by n returns the exact original array; without k % n, slicing [0..k-1] immediately goes out of bounds when k > n.',
      },
      {
        id: 'rc-ch06-4',
        question:
          'If Boyer-Moore majority voting outputs `candidate = 5` on `[1, 2, 5]`, is 5 guaranteed to appear more than n / 2 times?',
        hint: 'Does `[1, 2, 5]` even have a strict majority element?',
        answer:
          'No! Boyer-Moore only identifies the sole possible candidate; if a strict majority (> n / 2) is not guaranteed by problem constraints, a second pass must verify its count.',
        explanation:
          'On `[1, 2, 5]`, `1` and `2` cancel each other out, leaving `5` with count = 1 even though 1 <= 3 / 2.',
      },
    ],
    revisionPoints: [
      'Contiguous array memory gives O(1) index access via `base + i * size` and high cache locality, but O(n) front/middle insertions.',
      'Geometric 2x dynamic array resizing yields O(1) amortized append; avoid O(n^2) string `+` loops by using `StringBuilder` or `"".join()`.',
      'Right-rotate in O(n) time and O(1) space using `shift = k % n` and three reversals: full array, `[0..shift-1]`, and `[shift..n-1]`.',
      'Boyer-Moore voting finds a guaranteed majority (> n / 2) in O(n) time and O(1) space; add a count verification pass if majority existence is unverified.',
      'Always test empty arrays/strings (`n = 0`), single elements (`n = 1`), `k >= n`, and leading/trailing spaces.',
    ],
    exerciseGroups: [],
  }),

  // ============================================================================
  // CHAPTER 07: HASH TABLES & FREQUENCY COUNTING
  // ============================================================================
  defineLesson({
    id: 'dsa-ch07-hashing-and-frequencies',
    slug: 'hashing-and-frequencies',
    chapterNumber: 7,
    phaseId: '1',
    orderInChapter: 1,
    title: 'Hash Tables & Frequency Counting',
    subtitle:
      'Convert O(n^2) nested search and grouping loops into O(1) expected operations using bucket hashing, frequency tables, complement maps, and canonical signatures.',
    type: 'pattern',
    priority: 'core',
    optional: false,
    officialRefUrl: officialAlgoMasterUrl('hashing-and-frequencies'),
    videoIds: ['vid-07-1'],
    diagramIds: ['diagram-ch07-hashmap'],
    labId: 'arrays-hashing',
    sections: [
      {
        id: 'intuition-and-basics',
        numberLabel: '7.1',
        heading: 'Core Idea: Bucket Hashing, Load Factor & Frequency Counting',
        paragraphs: [
          'A hash table stores key-value pairs inside a contiguous array of B buckets. A deterministic hash function maps any key k to a bucket index idx = hash(k) % B. Because two different keys can map to the same bucket (a collision), implementations resolve collisions either via Separate Chaining (storing a short linked list or balanced tree inside each bucket) or Open Addressing (probing adjacent empty slots).',
          'Performance depends directly on the load factor alpha = n / B (entries divided by bucket capacity). When alpha grows above roughly 0.75, the table doubles B and rehashes existing entries so average chain length stays O(1). In interviews, hash tables unlock two dominant patterns: Complement Lookup (trading O(n) extra space to find target - x in O(1) time) and Frequency Counting / Canonical Signature Grouping (comparing anagrams or grouping equivalent structures without sorting every pair).',
        ],
        bullets: [
          'Fixed Frequency Array vs HashMap: when keys come from a tiny bounded universe (such as 26 lowercase letters `c - \'a\'` or 128 ASCII chars), a fixed `int[26]` array beats HashMap in constant-factor speed and zero boxing overhead.',
          'HashMap / HashSet: when keys are arbitrary integers, negative values, or strings of unbounded length, use a hash table (`HashMap`, `unordered_map`, `dict`).',
          'Canonical Signatures: reduce structurally equivalent items (like anagrams `"eat"`, `"tea"`, `"ate"`) to one invariant key (`"1#0#0#...#1#..."` or sorted `"aet"`).',
        ],
        callouts: [
          {
            kind: 'intuition',
            title: 'Time-Space Tradeoff Principle',
            body: 'Whenever a brute-force inner loop repeatedly asks "have I seen value X before?" or "how many times did X appear?", a HashMap answers that question in O(1) expected time by remembering past elements as you scan once.',
          },
        ],
        diagramId: 'diagram-ch07-hashmap',
      },
      {
        id: 'when-to-recognize',
        numberLabel: '7.2',
        heading: 'When to Recognize Hashing & Frequency Patterns',
        paragraphs: [
          'Reach for hashing whenever order does NOT restrict your lookup—or when converting unordered items into frequencies/signatures turns a quadratic comparison problem into a single linear pass.',
        ],
        bullets: [
          'Pair / Complement target (`a + b == target`): store previously visited values -> indices and check `seen.containsKey(target - cur)` in one pass.',
          'Anagrams, permutations & letter budgets: identical 26-letter frequency histograms guarantee two strings are anagrams; serialize counts with delimiters to group them in O(N * K).',
          'Consecutive streaks in unsorted input: put all numbers in a HashSet and ONLY start counting upward from `x` when `x - 1` is absent—each streak is traversed once for O(n) total time.',
          'Bijections (`isomorphic strings`, `word pattern`): maintain TWO maps (`a -> b` and `b -> a`) or a `Set` of already-claimed targets so two distinct keys cannot map to one value.',
        ],
        table: {
          headers: ['Problem Signal', 'Hash Structure Choice', 'Key / Value Design', 'Contrast Pattern'],
          rows: [
            ['Find indices summing to target', 'HashMap<Val, Index>', 'Check `target - x` BEFORE insert', 'Sorted array -> Two Pointers O(1) space'],
            ['Group anagrams across N strings of len K', 'HashMap<Signature, List>', 'Delimiter frequency key `c0#c1...#c25`', 'Sorted word key costs O(K log K) per word'],
            ['Longest consecutive integer run', 'HashSet<Integer>', 'Walk `x+1` only if `!set.contains(x - 1)`', 'Sorting takes O(n log n) time'],
            ['Fixed lowercase character counts', '`int[26]` array', 'Index via `ch - \'a\'`', 'HashMap needed for Unicode / arbitrary keys'],
          ],
        },
      },
      {
        id: 'worked-trace-and-lab',
        numberLabel: '7.3',
        heading: 'Worked Trace & Interactive Lab: Single-Pass Complement Lookup',
        paragraphs: [
          'Trace Two Sum on nums = [2, 7, 11, 15], target = 9 below, matching the default preset of the attached Arrays & Hashing lab. After stepping through this default case, switch to the "Avoid self-pair [3, 2, 4], target = 6" preset inside the interactive lab to see why checking before inserting prevents 3 from pairing with itself.',
        ],
        workedTrace: {
          title: 'Two Sum Single-Pass HashMap Trace on [2, 7, 11, 15], target = 9',
          input: 'nums = [2, 7, 11, 15], target = 9',
          steps: [
            {
              step: 0,
              state: 'seen = {}, target = 9',
              note: 'Start with an empty value -> index map before scanning index 0.',
            },
            {
              step: 1,
              state: 'i = 0: nums[0] = 2, need = 9 - 2 = 7 (miss) -> seen = {2 -> 0}',
              note: 'Check map for 7 BEFORE inserting 2; not present, so record 2 -> 0.',
            },
            {
              step: 2,
              state: 'i = 1: nums[1] = 7, need = 9 - 7 = 2 (hit!) -> return [0, 1]',
              note: 'Complement 2 exists at index 0; return [0, 1] immediately without scanning 11 or 15.',
            },
          ],
        },
        labPresetId: 'two-sum-skip-self',
      },
      {
        id: 'why-it-works-and-complexity',
        numberLabel: '7.4',
        heading: 'Why It Works (Invariants & Complexity Analysis)',
        paragraphs: [
          'In single-pass Two Sum, the invariant at the start of iteration i is that `seen` contains every element from indices `[0..i - 1]`. Therefore checking `target - nums[i]` in `seen` checks ALL earlier partner indices `j < i` simultaneously in O(1), while strictly guaranteeing `j != i`.',
          'For Longest Consecutive Sequence, inserting all n elements into a HashSet and running the inner `while (set.contains(cur + 1))` loop ONLY when `!set.contains(x - 1)` ensures only the smallest element of each maximal contiguous sequence initiates a walk. Each element in the set is visited at most twice (once in the outer iteration over unique keys, and at most once by an upward streak walk), proving strictly O(n) expected time.',
        ],
        callouts: [
          {
            kind: 'invariant',
            title: 'Check-Before-Insert Self-Pair Prevention',
            body: 'Checking `seen.containsKey(target - nums[i])` BEFORE `seen.put(nums[i], i)` guarantees you never pair `nums[i]` with itself (e.g., `nums = [3, 2, 4], target = 6` returns `[1, 2]`, never `[0, 0]`), while still finding duplicate pairs like `[3, 3], target = 6` on the second `3`.',
          },
        ],
        table: {
          headers: ['Approach', 'Expected Time', 'Worst-Case Time', 'Extra Space'],
          rows: [
            ['Nested Pair Scan (Brute Force)', 'O(n^2)', 'O(n^2)', 'O(1)'],
            ['HashMap Single-Pass Lookup', 'O(n)', 'O(n^2) adversarial hash collisions*', 'O(n)'],
            ['Group Anagrams (26-Count Signature)', 'O(N * K)', 'O(N * K) expected', 'O(N * K)'],
            ['Fixed `int[26]` Frequency Array', 'O(n)', 'O(n) deterministic', 'O(1)'],
          ],
        },
      },
      {
        id: 'common-mistakes-and-edge-cases',
        numberLabel: '7.5',
        heading: 'Common Mistakes & Edge Cases',
        paragraphs: [
          'Hash-table bugs are subtle because tests pass small cases and then silently fail on collisions, duplicate inputs, or ambiguous key formatting.',
        ],
        bullets: [
          'Pre-loading the entire map before checking complements: doing a two-pass map without checking `seen.get(need) != i` matches `nums[0] = 3` against itself on `[3, 2, 4], target = 6`. Single-pass check-before-insert eliminates this bug.',
          'Missing separator in count signatures: concatenating counts without `#` turns `[1, 11]` and `[11, 1]` into the identical string `"111"`. Always separate bucket counts with `#` (`"1#11"` vs `"11#1"`).',
          'Iterating over `nums` instead of the deduplicated `HashSet` in Longest Consecutive Sequence: if `nums` has 100,000 copies of the sequence start `1`, iterating over `nums` re-walks the entire streak 100,000 times (`O(n^2)` TLE)! Iterate over `set`.',
          'One-way bijection mapping (`"ab"` -> `"aa"`): checking only `mapAtoB` misses two keys colliding on the same value. Track `usedValues` or a second reverse map.',
          'Mutable keys & anti-hash tests: never mutate a list/object after inserting it as a map key; in C++, `std::unordered_map` with default `std::hash<int>` can hit O(n^2) on crafted power-of-2 modulo inputs unless you provide a randomized/splitmix64 custom hash.',
        ],
        callouts: [
          {
            kind: 'warning',
            title: 'Java Integer Caching vs `.equals()`',
            body: 'In Java, comparing two `Integer` values returned from `Map.get()` with `==` works for `-128..127` but FAILS silently for `128+`! Always use `.equals()` or unbox to primitive `int`.',
          },
        ],
      },
      {
        id: 'reference-implementations',
        numberLabel: '7.6',
        heading: 'Runnable Reference Examples (Two Sum, Group Anagrams & Consecutive Runs)',
        paragraphs: [
          'Notice how each implementation respects the subtle invariants above: check-before-insert in Two Sum, `#`-delimited 26-count signatures in Group Anagrams, and iterating over the deduplicated `Set` in Longest Consecutive Sequence.',
        ],
        codeBlocks: {
          java: {
            filename: 'HashingAndFrequencies.java',
            note: 'Reference Java implementation (default language; JDK 17+).',
            code: `import java.util.*;

public class HashingAndFrequencies {
    // 1. Single-pass O(n) Two Sum avoiding self-pairing
    public static int[] twoSum(int[] nums, int target) {
        Map<Integer, Integer> seen = new HashMap<>();
        for (int i = 0; i < nums.length; i++) {
            int need = target - nums[i];
            if (seen.containsKey(need)) {
                return new int[]{seen.get(need), i};
            }
            seen.put(nums[i], i);
        }
        return new int[0];
    }

    // 2. O(N * K) Group Anagrams via # delimited 26-count signature
    public static List<List<String>> groupAnagrams(String[] strs) {
        Map<String, List<String>> groups = new HashMap<>();
        int[] counts = new int[26];
        for (String s : strs) {
            Arrays.fill(counts, 0);
            for (int i = 0; i < s.length(); i++) {
                counts[s.charAt(i) - 'a']++;
            }
            StringBuilder key = new StringBuilder(52);
            for (int c : counts) {
                key.append(c).append('#');
            }
            groups.computeIfAbsent(key.toString(), k -> new ArrayList<>()).add(s);
        }
        return new ArrayList<>(groups.values());
    }

    // 3. O(n) Longest Consecutive Sequence iterating over unique set keys
    public static int longestConsecutive(int[] nums) {
        Set<Integer> set = new HashSet<>();
        for (int x : nums) set.add(x);
        int best = 0;
        for (int x : set) {
            if (!set.contains(x - 1)) {
                int cur = x;
                int streak = 1;
                while (set.contains(cur + 1)) {
                    cur++;
                    streak++;
                }
                best = Math.max(best, streak);
            }
        }
        return best;
    }

    public static void main(String[] args) {
        System.out.println(Arrays.toString(twoSum(new int[]{2, 7, 11, 15}, 9))); // [0, 1]
        System.out.println(groupAnagrams(new String[]{"eat", "tea", "tan", "ate", "nat", "bat"}));
        System.out.println("Longest streak: " + longestConsecutive(new int[]{100, 4, 200, 1, 3, 2})); // 4
    }
}`,
          },
          cpp: {
            filename: 'hashing_and_frequencies.cpp',
            note: 'Reference C++17 implementation.',
            code: `#include <algorithm>
#include <array>
#include <iostream>
#include <string>
#include <unordered_map>
#include <unordered_set>
#include <vector>

std::vector<int> twoSum(const std::vector<int>& nums, int target) {
    std::unordered_map<int, int> seen;
    seen.reserve(nums.size());
    for (int i = 0; i < static_cast<int>(nums.size()); ++i) {
        int need = target - nums[i];
        auto it = seen.find(need);
        if (it != seen.end()) return {it->second, i};
        seen[nums[i]] = i;
    }
    return {};
}

std::vector<std::vector<std::string>> groupAnagrams(const std::vector<std::string>& strs) {
    std::unordered_map<std::string, std::vector<std::string>> groups;
    for (const std::string& s : strs) {
        std::array<int, 26> counts{};
        for (char ch : s) ++counts[ch - 'a'];
        std::string key;
        key.reserve(52);
        for (int c : counts) {
            key += std::to_string(c);
            key.push_back('#');
        }
        groups[key].push_back(s);
    }
    std::vector<std::vector<std::string>> out;
    out.reserve(groups.size());
    for (auto& [k, v] : groups) out.push_back(std::move(v));
    return out;
}

int longestConsecutive(const std::vector<int>& nums) {
    std::unordered_set<int> s(nums.begin(), nums.end());
    int best = 0;
    for (int x : s) {
        if (!s.count(x - 1)) {
            int cur = x;
            while (s.count(cur + 1)) ++cur;
            best = std::max(best, cur - x + 1);
        }
    }
    return best;
}

int main() {
    auto res = twoSum({2, 7, 11, 15}, 9);
    std::cout << res[0] << "," << res[1] << "\\n"; // 0,1
    std::cout << longestConsecutive({100, 4, 200, 1, 3, 2}) << "\\n"; // 4
}`,
          },
          python: {
            filename: 'hashing_and_frequencies.py',
            note: 'Concise Python 3 implementation using immutable tuple keys.',
            code: `from collections import defaultdict


def two_sum(nums: list[int], target: int) -> list[int]:
    seen: dict[int, int] = {}
    for i, x in enumerate(nums):
        need = target - x
        if need in seen:
            return [seen[need], i]
        seen[x] = i
    return []


def group_anagrams(strs: list[str]) -> list[list[str]]:
    groups: dict[tuple[int, ...], list[str]] = defaultdict(list)
    for s in strs:
        counts = [0] * 26
        for ch in s:
            counts[ord(ch) - ord("a")] += 1
        groups[tuple(counts)].append(s)
    return list(groups.values())


def longest_consecutive(nums: list[int]) -> int:
    num_set = set(nums)
    best = 0
    for x in num_set:
        if x - 1 not in num_set:
            cur = x
            while cur + 1 in num_set:
                cur += 1
            best = max(best, cur - x + 1)
    return best`,
          },
        },
      },
    ],
    recallQuestions: [
      {
        id: 'rc-ch07-1',
        question:
          'What is load factor alpha = n / B in a hash table, and why does resizing when alpha exceeds ~0.75 preserve O(1) expected lookups?',
        answer:
          'Load factor is the average number of entries per bucket. Doubling bucket count B when alpha exceeds ~0.75 bounds expected chain length/probe distance to a small constant.',
        explanation:
          'Without rehashing, n items squeezed into fixed B buckets degrade chain search to O(n / B) = O(n) as n grows.',
      },
      {
        id: 'rc-ch07-2',
        question:
          'On nums = [3, 2, 4] and target = 6, why does single-pass check-before-insert avoid returning [0, 0] while still solving [3, 3], target = 6 correctly?',
        answer:
          'At i = 0 (`3`), `seen` is empty so `need = 3` misses before inserting `3 -> 0`. For `[3, 2, 4]`, index `1` and `2` match; for `[3, 3]`, index `1` sees `3 -> 0` and returns `[0, 1]`.',
        explanation:
          'Checking `seen` prior to inserting `nums[i]` strictly enforces that any matched complement came from an index `j < i`.',
      },
      {
        id: 'rc-ch07-3',
        question:
          'Why must a stringified 26-letter frequency key for Group Anagrams use a delimiter like `#` between counts?',
        hint: 'Consider one word having 1 `a` and 11 `b`s versus another having 11 `a`s and 1 `b`.',
        answer:
          'Without a delimiter, multi-digit counts collide: `1` followed by `11` produces `"111"`, identical to `11` followed by `1`.',
        explanation:
          'Inserting `#` after every slot (`1#11#...` vs `11#1#...`) or using an immutable tuple of 26 ints guarantees an injective signature.',
      },
      {
        id: 'rc-ch07-4',
        question:
          'In Longest Consecutive Sequence, why does looping `for (int x : set)` instead of `for (int x : nums)` matter for worst-case O(n) runtime?',
        answer:
          'If `nums` contains many duplicates of a sequence start `x` (where `x - 1` is absent), looping over `nums` triggers the O(n) upward `while` walk repeatedly for every duplicate copy.',
        explanation:
          'Iterating over the deduplicated HashSet ensures each unique sequence start runs the upward walk at most once.',
      },
    ],
    revisionPoints: [
      'Hash tables map keys to buckets in O(1) expected time by keeping load factor `n / B <= 0.75` through periodic doubling and rehashing.',
      'Prefer fixed `int[26]` / `int[128]` arrays over HashMaps whenever the key domain is small, bounded ASCII.',
      'Always check `target - nums[i]` BEFORE inserting `nums[i]` in single-pass complement searches to eliminate self-pairing bugs.',
      'Use `#`-delimited frequency signatures (or immutable tuples) for O(N * K) Group Anagrams, and verify two-way mappings for bijection problems.',
      'In Java, never compare boxed `Integer` values from a Map with `==`; always unbox to `int` or call `.equals()`.',
    ],
    exerciseGroups: [],
  }),

  // ============================================================================
  // CHAPTER 08 (LESSON 1): COUNTING SORT & BUCKET SORT
  // ============================================================================
  defineLesson({
    id: 'dsa-ch08-counting-and-bucket-sort',
    slug: 'counting-and-bucket-sort',
    chapterNumber: 8,
    phaseId: '1',
    orderInChapter: 1,
    title: 'Counting Sort & Bucket Sort',
    subtitle:
      'Break the O(n log n) comparison sorting lower bound on bounded integers and frequency distributions using Counting Sort, right-to-left stability, and Bucket Sort.',
    type: 'pattern',
    priority: 'recommended',
    optional: false,
    officialRefUrl: officialAlgoMasterUrl('counting-and-bucket-sort'),
    videoIds: [],
    diagramIds: ['diagram-ch08-counting-sort'],
    labId: 'sorting',
    sections: [
      {
        id: 'intuition-and-basics',
        numberLabel: '8.1',
        heading: 'Core Idea: Bypassing Comparisons via Direct Addressing & Buckets',
        paragraphs: [
          'Any algorithm that sorts solely by comparing pairs (`a < b`) can be modeled as a binary decision tree with at least n! leaves—forcing a worst-case height of log2(n!) = Omega(n log n) comparisons. Counting Sort and Bucket Sort shatter that O(n log n) ceiling by NOT comparing elements against each other: instead, they use key values directly to compute array addresses or bucket indices.',
          'Counting Sort tallies how often each integer key appears inside an auxiliary `counts` array of size k = max - min + 1. When sorting primitive integers only, iterating `v` from `min` to `max` and emitting each `v` `counts[v - min]` times suffices. When sorting records with satellite payloads (or serving as the inner pass of Radix Sort), you must preserve stability: convert `counts` into prefix ending positions (`counts[i] += counts[i - 1]`) and place elements from the input **from right to left** so ties retain their original relative order.',
          'Bucket Sort generalizes this idea to continuous ranges or frequency distributions: partition the range into B buckets, distribute items into buckets, sort only small non-empty buckets (or collect directly from high to low frequency), and concatenate.',
        ],
        bullets: [
          'Counting Sort: ideal when integer range `k = max - min + 1` is small (`k = O(n)` or fixed like `0..255`, ages `0..120`, colors `{0, 1, 2}`).',
          'Top-K Frequency Buckets: element frequencies never exceed `n`, so an array `buckets[0..n]` lets you extract the Top K Frequent Elements in strictly O(n) time—faster than O(n log k) heaps!',
          'Maximum Gap (Pigeonhole Principle): dividing `[min, max]` into `n - 1` buckets of width `ceil((max - min) / (n - 1))` guarantees the max gap between consecutive sorted elements cannot lie inside a single bucket—only between non-empty buckets!',
        ],
        callouts: [
          {
            kind: 'intuition',
            title: 'Why Frequency Buckets Beat Heaps on Top-K',
            body: 'Once you know frequencies of n numbers, every frequency lies inside `[1..n]`. Mapping frequency -> list of numbers into `buckets[1..n]` acts like a direct-index Counting Sort, scanning downward from `n` to `1` in O(n) without heap pushes.',
          },
        ],
        diagramId: 'diagram-ch08-counting-sort',
      },
      {
        id: 'when-to-recognize',
        numberLabel: '8.2',
        heading: 'When to Recognize Non-Comparison Linear Sorting',
        paragraphs: [
          'Look closely at the domain constraints on values or counts: whenever keys are constrained to a small interval—or whenever an intermediate count lies in `[0..n]`—linear sorting turns O(n log n) into O(n + k).',
        ],
        bullets: [
          'Small bounded integers (`Sort Colors` `{0, 1, 2}`, heights `<= 100`, ages `<= 120`, relative sort order arrays): use Counting Sort.',
          'Bounded output metric (`Top K Frequent Elements`, `Sort Characters By Frequency`, `H-Index`): frequencies are capped at `n`, enabling O(n) frequency bucket indexing.',
          'Uniformly distributed floats or bounded pigeonhole intervals (`Maximum Gap` in O(n)): use Bucket Sort tracking `(bucketMin, bucketMax)` per bucket.',
          'Red flag against Counting Sort: arbitrary 32-bit integers up to `10^9` (`k = 2 * 10^9`) blow memory; use comparison O(n log n) or Radix Sort (Lesson 8.2) instead.',
        ],
        table: {
          headers: ['Problem Signal', 'Algorithm', 'Time', 'Extra Space', 'Stable?'],
          rows: [
            ['Bounded integers `[min..max]` with small `k`', 'Counting Sort (prefix + right-to-left)', 'O(n + k)', 'O(n + k)', 'Yes'],
            ['Small constant alphabet (`{0, 1, 2}`)', 'Counting Sort or Dutch Flag (Ch 9)', 'O(n)', 'O(1)', 'Yes / No'],
            ['Top K Frequent / Sort by Frequency', 'Frequency Bucket Sort `[1..n]`', 'O(n)', 'O(n)', 'Order within freq optional'],
            ['Uniform `[0, 1)` floats or Maximum Gap', 'Uniform / Min-Max Bucket Sort', 'O(n) avg / O(n) gap', 'O(n)', 'Depends on inner sort'],
          ],
        },
      },
      {
        id: 'worked-trace-and-lab',
        numberLabel: '8.3',
        heading: 'Worked Trace & Interactive Lab: Counting Sort on [4, 2, 2, 8, 3, 3, 1]',
        paragraphs: [
          'Follow the default Counting Sort trace below matching the attached Sorting interactive lab. Observe how zero element-to-element comparisons occur across all steps—every placement relies solely on key values indexing the frequency array.',
        ],
        workedTrace: {
          title: 'Counting Sort on [4, 2, 2, 8, 3, 3, 1]',
          input: 'nums = [4, 2, 2, 8, 3, 3, 1]',
          steps: [
            {
              step: 0,
              state: 'maxKey = 8, counts = [0, 0, 0, 0, 0, 0, 0, 0, 0]',
              note: 'Scan input once to find maxKey = 8; allocate 9 frequency buckets for values 0..8.',
            },
            {
              step: 1,
              state: 'tally pass complete -> counts = [0:0, 1:1, 2:2, 3:2, 4:1, 5:0, 6:0, 7:0, 8:1]',
              note: 'Increment counts[nums[i]] for each element across indices 0..6.',
            },
            {
              step: 2,
              state: 'prefix offsets -> [0, 1, 3, 5, 6, 6, 6, 6, 7]',
              note: 'For stable object/radix placement, prefix sums give the 1-based end position of each key.',
            },
            {
              step: 3,
              state: 'output = [1, 2, 2, 3, 3, 4, 8], comparisons = 0',
              note: 'Emit values in ascending bucket order (or place right-to-left using prefix offsets) in O(n + k).',
            },
          ],
        },
        labPresetId: 'counting-sort',
      },
      {
        id: 'why-it-works-and-complexity',
        numberLabel: '8.4',
        heading: 'Why It Works (Stability Proof & Complexity)',
        paragraphs: [
          'After transforming `counts[v]` into cumulative prefix sums, `counts[v]` equals the total count of elements less than or equal to `v`. Therefore the last element equal to `v` belongs at 0-based index `counts[v] - 1`. Scanning the input array **backward** from `i = n - 1` down to `0` places the rightmost original occurrence of `v` into the rightmost slot `counts[v] - 1`, then decrements `counts[v]` so earlier occurrences land strictly to its left. That preserves exact input ordering for equal keys.',
          'For Bucket Sort on uniform inputs in `[0, 1)`, distributing n numbers across n equal-width buckets gives an expected load of 1 item per bucket (`E[n_i^2] = O(1)`), so sorting each bucket with Insertion Sort totals O(n) expected time. However, skewed inputs that dump all n elements into a single bucket degrade Bucket Sort to the complexity of the per-bucket sorter (`O(n^2)` for Insertion Sort, or `O(n log n)` if using Merge/Timsort per bucket).',
        ],
        callouts: [
          {
            kind: 'invariant',
            title: 'Right-to-Left Stability Invariant',
            body: 'Prefix offsets record the RIGHTMOST available slot for each key. Iterating `i = n - 1` down to `0` ensures later elements claim higher slots while earlier elements claim lower slots—preserving stability.',
          },
        ],
        table: {
          headers: ['Variant', 'Best Time', 'Average Time', 'Worst Time', 'Space'],
          rows: [
            ['Counting Sort (range `k`)', 'O(n + k)', 'O(n + k)', 'O(n + k)', 'O(n + k)'],
            ['Top-K Frequency Buckets', 'O(n)', 'O(n)', 'O(n)', 'O(n)'],
            ['Bucket Sort (Insertion inside buckets)', 'O(n + B)', 'O(n + n^2/B + B)', 'O(n^2)', 'O(n + B)'],
            ['Bucket Sort (O(n log n) inner sort)', 'O(n + B)', 'O(n)', 'O(n log n)', 'O(n + B)'],
          ],
        },
      },
      {
        id: 'common-mistakes-and-edge-cases',
        numberLabel: '8.5',
        heading: 'Common Mistakes & Edge Cases',
        paragraphs: [
          'Counting and Bucket Sort fail catastrophically when inputs violate range assumptions or when offset/division arithmetic triggers edge-case errors.',
        ],
        bullets: [
          'Negative integers without `minVal` shift: indexing `counts[nums[i]]` crashes immediately on negative keys. Always compute `minVal` and `maxVal`, allocate `maxVal - minVal + 1`, and index via `nums[i] - minVal`.',
          'Memory blowup when `maxVal - minVal` is huge: if an array is `[1, 1_000_000_000]`, Counting Sort attempts to allocate 4 GB of RAM (`OutOfMemoryError`). Check key range before choosing Counting Sort.',
          'Iterating `0..n-1` during prefix-sum placement: forward placement reverses the order of equal keys, breaking stability for Radix Sort.',
          'Zero-width range in Bucket Sort (`max == min`): computing `bucketSize = (max - min) / bucketCount` yields `0` and triggers division-by-zero when all elements are equal! Return early when `n <= 1 || min == max`.',
        ],
        callouts: [
          {
            kind: 'warning',
            title: 'Beware `maxVal - minVal` 32-Bit Signed Overflow',
            body: 'If `minVal = -2_000_000_000` and `maxVal = 2_000_000_000`, computing `maxVal - minVal` in 32-bit `int` overflows! Even when checking range feasibility, cast `(long) maxVal - minVal`.',
          },
        ],
      },
      {
        id: 'reference-implementations',
        numberLabel: '8.6',
        heading: 'Runnable Reference Examples (Stable Counting Sort & Top-K Buckets)',
        paragraphs: [
          'Below are complete Java (default), C++, and Python implementations of shift-aware stable Counting Sort and O(n) Top-K Frequent Elements using frequency buckets.',
        ],
        codeBlocks: {
          java: {
            filename: 'CountingAndBucketSort.java',
            note: 'Reference Java implementation (default language; JDK 17+).',
            code: `import java.util.*;

public class CountingAndBucketSort {
    // 1. Shift-aware, stable Counting Sort in O(n + k)
    public static int[] countingSortStable(int[] nums) {
        if (nums.length <= 1) return nums.clone();
        int min = nums[0], max = nums[0];
        for (int x : nums) {
            min = Math.min(min, x);
            max = Math.max(max, x);
        }
        int range = max - min + 1;
        int[] counts = new int[range];
        for (int x : nums) counts[x - min]++;

        // Prefix ending positions for stability
        for (int i = 1; i < range; i++) counts[i] += counts[i - 1];

        int[] sorted = new int[nums.length];
        for (int i = nums.length - 1; i >= 0; i--) {
            int idx = nums[i] - min;
            sorted[--counts[idx]] = nums[i];
        }
        return sorted;
    }

    // 2. Top K Frequent Elements in O(n) time using frequency buckets [1..n]
    @SuppressWarnings("unchecked")
    public static int[] topKFrequent(int[] nums, int k) {
        Map<Integer, Integer> freq = new HashMap<>();
        for (int x : nums) freq.merge(x, 1, Integer::sum);

        List<Integer>[] buckets = new List[nums.length + 1];
        for (Map.Entry<Integer, Integer> e : freq.entrySet()) {
            int f = e.getValue();
            if (buckets[f] == null) buckets[f] = new ArrayList<>();
            buckets[f].add(e.getKey());
        }

        int[] res = new int[k];
        int write = 0;
        for (int f = nums.length; f >= 1 && write < k; f--) {
            if (buckets[f] == null) continue;
            for (int val : buckets[f]) {
                res[write++] = val;
                if (write == k) break;
            }
        }
        return res;
    }

    public static void main(String[] args) {
        System.out.println(Arrays.toString(countingSortStable(new int[]{4, 2, 2, 8, 3, 3, 1})));
        System.out.println(Arrays.toString(topKFrequent(new int[]{1, 1, 1, 2, 2, 3}, 2))); // [1, 2]
    }
}`,
          },
          cpp: {
            filename: 'counting_and_bucket_sort.cpp',
            note: 'Reference C++17 implementation.',
            code: `#include <algorithm>
#include <iostream>
#include <unordered_map>
#include <vector>

std::vector<int> countingSortStable(const std::vector<int>& nums) {
    if (nums.size() <= 1) return nums;
    auto [minIt, maxIt] = std::minmax_element(nums.begin(), nums.end());
    int minVal = *minIt, maxVal = *maxIt;
    int range = maxVal - minVal + 1;

    std::vector<int> counts(range, 0);
    for (int x : nums) ++counts[x - minVal];
    for (int i = 1; i < range; ++i) counts[i] += counts[i - 1];

    std::vector<int> sorted(nums.size());
    for (int i = static_cast<int>(nums.size()) - 1; i >= 0; --i) {
        sorted[--counts[nums[i] - minVal]] = nums[i];
    }
    return sorted;
}

std::vector<int> topKFrequent(const std::vector<int>& nums, int k) {
    std::unordered_map<int, int> freq;
    for (int x : nums) ++freq[x];

    std::vector<std::vector<int>> buckets(nums.size() + 1);
    for (const auto& [val, f] : freq) buckets[f].push_back(val);

    std::vector<int> res;
    res.reserve(k);
    for (int f = static_cast<int>(nums.size()); f >= 1 && static_cast<int>(res.size()) < k; --f) {
        for (int val : buckets[f]) {
            res.push_back(val);
            if (static_cast<int>(res.size()) == k) break;
        }
    }
    return res;
}

int main() {
    auto s = countingSortStable({4, 2, 2, 8, 3, 3, 1});
    for (int x : s) std::cout << x << ' ';
    std::cout << "\\n";
}`,
          },
          python: {
            filename: 'counting_and_bucket_sort.py',
            note: 'Concise Python 3 implementation.',
            code: `from collections import Counter


def counting_sort_stable(nums: list[int]) -> list[int]:
    if len(nums) <= 1:
        return list(nums)
    lo, hi = min(nums), max(nums)
    counts = [0] * (hi - lo + 1)
    for x in nums:
        counts[x - lo] += 1
    for i in range(1, len(counts)):
        counts[i] += counts[i - 1]
    sorted_arr = [0] * len(nums)
    for x in reversed(nums):
        counts[x - lo] -= 1
        sorted_arr[counts[x - lo]] = x
    return sorted_arr


def top_k_frequent(nums: list[int], k: int) -> list[int]:
    freq = Counter(nums)
    buckets: list[list[int]] = [[] for _ in range(len(nums) + 1)]
    for val, count in freq.items():
        buckets[count].append(val)
    res: list[int] = []
    for f in range(len(nums), 0, -1):
        for val in buckets[f]:
            res.append(val)
            if len(res) == k:
                return res
    return res`,
          },
        },
      },
    ],
    recallQuestions: [
      {
        id: 'rc-ch08-1',
        question:
          'Why is Omega(n log n) a hard lower bound for comparison-based sorting, and how do Counting Sort and Bucket Sort beat it?',
        answer:
          'A comparison sort must distinguish n! permutations using binary `<` outcomes, requiring a decision tree of height at least log2(n!) = Omega(n log n). Counting and Bucket Sort use key values directly as array offsets rather than pairwise comparisons.',
        explanation:
          'Bypassing the comparison model works only when keys have bounded integer range k or numeric structure suitable for bucketing.',
      },
      {
        id: 'rc-ch08-2',
        question:
          'In prefix-sum Counting Sort, why MUST the placement loop traverse the input array from right to left (`i = n - 1` down to `0`)?',
        answer:
          'Prefix counts store the ending index of each key group; scanning backward assigns later duplicates to higher indices and decrements the offset for earlier duplicates, preserving stability.',
        explanation:
          'Scanning left-to-right reverses original order among equal keys, which breaks LSD Radix Sort.',
      },
      {
        id: 'rc-ch08-3',
        question:
          'How do you adapt Counting Sort to handle negative integers like `[-4, 2, -1, 2]`?',
        answer:
          'Compute `minVal` and `maxVal`, allocate `counts` of length `maxVal - minVal + 1`, and map every value `x` to index `x - minVal`.',
        explanation:
          'Subtracting `minVal` shifts the minimum element cleanly to index `0`.',
      },
      {
        id: 'rc-ch08-4',
        question:
          'How does Bucket Sort solve Top K Frequent Elements in O(n) time instead of O(n log k)?',
        answer:
          'Because no value can appear more than n times, allocate `buckets[0..n]` indexed by frequency, append each unique number to `buckets[freq]`, and scan downward from `n` to `1`.',
        explanation:
          'All frequencies are guaranteed bounded by `[1..n]`, avoiding both full sorting and heap operations.',
      },
    ],
    revisionPoints: [
      'Comparison sorting is lower-bounded by Omega(n log n); Counting Sort runs in O(n + k) when integer span `k = max - min + 1` is small.',
      'For stability, compute prefix sums of `counts` and place input elements right-to-left (`n - 1` down to `0`).',
      'Always shift keys by `x - minVal` when negative values may appear, and verify `max - min` is not too large for memory.',
      'Frequency Bucket Sort over `[1..n]` solves Top-K Frequent problems in O(n) time without a priority queue.',
      'Guard Bucket Sort against `n <= 1` and `min == max` (division by zero on zero bucket width).',
    ],
    exerciseGroups: [],
  }),

  // ============================================================================
  // CHAPTER 08 (LESSON 2 - OPTIONAL): CLASSICAL & HYBRID SORTING
  // ============================================================================
  defineLesson({
    id: 'dsa-ch08-classical-and-hybrid-sorting',
    slug: 'classical-and-hybrid-sorting',
    chapterNumber: 8,
    phaseId: '1',
    orderInChapter: 2,
    title: 'Classical & Hybrid Sorting (Insertion, Radix, Timsort & External)',
    subtitle:
      'Compare Insertion, Bubble, Selection, Shell, Radix, Timsort, and External Merge Sort—understanding their invariants, stability, trade-offs, and production library roles.',
    type: 'concept',
    priority: 'optional',
    optional: true,
    officialRefUrl: officialAlgoMasterUrl('classical-and-hybrid-sorting'),
    videoIds: [],
    diagramIds: ['diagram-ch08-classical-sorts'],
    labId: 'sorting',
    sections: [
      {
        id: 'intuition-and-basics',
        numberLabel: '8.7',
        diagramId: 'diagram-ch08-classical-sorts',
        heading: 'Core Idea: From Elementary O(n^2) Sorts to Radix, Timsort & External Runs',
        paragraphs: [
          'Why learn Insertion, Bubble, Selection, and Shell Sort when standard libraries sort in O(n log n)? Because elementary algorithms illuminate fundamental trade-offs—adaptivity to pre-sorted data, swap budget minimization, stability, and cache friendliness—that modern hybrid sorters directly exploit under the hood.',
          'Insertion Sort grows a sorted left prefix one key at a time by shifting larger neighbors right; on nearly-sorted inputs or tiny slices (n <= 32), its O(n) best-case runtime and tiny constant factor outperform Quicksort and Merge Sort. Bubble Sort repeatedly swaps adjacent inversions with an early-exit `swapped` flag (O(n) best, O(n^2) worst, rarely used outside pedagogy). Selection Sort scans the unsorted suffix for the minimum and performs a single swap per pass—achieving at most n - 1 swaps total (valuable when memory writes are costly like EEPROM/flash), though standard array swaps break stability. Shell Sort improves Insertion Sort by first insertion-sorting elements separated by a shrinking gap sequence h (e.g., Knuth 1, 4, 13, 40...) so far-away inversions jump quickly before the final h = 1 pass.',
          'For fixed-width integer/string keys, Radix Sort applies a stable Counting Sort digit-by-digit from Least Significant Digit (LSD) to Most Significant Digit (MSD) in O(d * (n + B)) time. Meanwhile, real-world runtimes rely on Timsort (Python `sorted()`, Java `Arrays.sort(Object[])`), a hybrid Merge + Insertion Sort that detects natural ascending/descending runs, extends short runs via Binary Insertion Sort, and merges runs with galloping mode. Finally, when datasets exceed RAM (say 100 GB logs on an 8 GB host), External Merge Sort sorts RAM-sized chunks on disk and fuses them via a K-way min-heap merge.',
        ],
        bullets: [
          'Insertion Sort: adaptive (O(n + inversions)), stable, O(1) space; forms the base case inside Timsort and Introsort.',
          'Selection Sort: minimum possible writes (<= n - 1 swaps), NOT adaptive (always O(n^2) comparisons), NOT stable.',
          'Shell Sort: gapped insertion passes cut long-distance inversions; O(1) space, unstable, ~O(n^(4/3)) empirical.',
          'LSD Radix Sort: sorts d digits in base B (e.g., base 10 or base 256 bytes); MUST use a stable digit sort.',
          'Timsort: worst-case O(n log n), best-case O(n) on sorted runs, stable; combines Merge Sort + Insertion Sort.',
          'External Merge Sort: chunk -> in-memory sort -> flush sorted runs -> K-way min-heap merge streaming from disk buffers.',
        ],
        callouts: [
          {
            kind: 'intuition',
            title: 'Why Libraries Hybridize Instead of Picking One Pure Sort',
            body: 'Divide-and-conquer overhead slows down tiny arrays, while O(n^2) sorts collapse on large random data. Combining Merge/Quick Sort at large scales with Insertion Sort on runs/subarrays <= 32 gives the fastest real-world execution.',
          },
        ],
      },
      {
        id: 'when-to-recognize',
        numberLabel: '8.8',
        heading: 'When Each Classical, Radix, Hybrid, or External Sort Wins',
        paragraphs: [
          'In system design and coding interviews, knowing WHICH sort fits the physical constraint—tiny n, nearly-sorted stream, expensive disk/flash writes, fixed-width integer keys, or out-of-core storage—separates superficial memorization from engineering judgment.',
        ],
        table: {
          headers: ['Algorithm', 'Best', 'Average', 'Worst', 'Space', 'Stable?', 'When Used in Practice'],
          rows: [
            ['Insertion Sort', 'O(n)', 'O(n^2)', 'O(n^2)', 'O(1)', 'Yes', 'Tiny arrays (n <= 32), nearly-sorted data, online insertion'],
            ['Bubble Sort', 'O(n)', 'O(n^2)', 'O(n^2)', 'O(1)', 'Yes', 'Teaching adjacent inversions (rare in production)'],
            ['Selection Sort', 'O(n^2)', 'O(n^2)', 'O(n^2)', 'O(1)', 'No', 'When writes/swaps must be <= n - 1'],
            ['Shell Sort', 'O(n log n)', '~O(n^1.3)', 'O(n^2) / O(n log^2 n)', 'O(1)', 'No', 'Embedded C libraries needing O(1) space without recursion'],
            ['LSD Radix Sort (base B, d digits)', 'O(d(n+B))', 'O(d(n+B))', 'O(d(n+B))', 'O(n+B)', 'Yes', 'Fixed-width 32/64-bit ints, IPv4s, uniform-length keys'],
            ['Timsort (Merge + Insertion)', 'O(n)', 'O(n log n)', 'O(n log n)', 'O(n)', 'Yes', 'Python `list.sort`, Java `Arrays.sort(Object[])`'],
            ['External K-Way Merge Sort', 'O(N log N)', 'O(N log N)', 'O(N log N)', 'O(RAM)', 'Yes', 'Sorting datasets larger than RAM across SSD/disk I/O'],
          ],
        },
      },
      {
        id: 'worked-trace-and-lab',
        numberLabel: '8.9',
        heading: 'Worked Trace & Interactive Lab: Insertion Sort on [5, 2, 4, 6, 1, 3]',
        paragraphs: [
          'Open the attached Sorting lab and select the "Insertion Sort [5, 2, 4, 6, 1, 3]" preset to watch the sorted left prefix expand step-by-step while shifting displaced elements rightward.',
        ],
        workedTrace: {
          title: 'Insertion Sort Trace on [5, 2, 4, 6, 1, 3]',
          input: 'nums = [5, 2, 4, 6, 1, 3]',
          steps: [
            {
              step: 0,
              state: 'sorted [5] | unsorted [2, 4, 6, 1, 3], shifts = 0',
              note: 'Single element [5] at index 0 is trivially sorted.',
            },
            {
              step: 1,
              state: 'i = 1, key = 2 -> [2, 5, 4, 6, 1, 3], shifts = 1',
              note: 'Shift 5 right; insert key = 2 at index 0.',
            },
            {
              step: 2,
              state: 'i = 2, key = 4 -> [2, 4, 5, 6, 1, 3], shifts = 2',
              note: 'Shift 5 right; stop at 2 <= 4; insert key = 4 at index 1.',
            },
            {
              step: 3,
              state: 'i = 3, key = 6 -> [2, 4, 5, 6, 1, 3], shifts = 2',
              note: '6 >= 5 already, so 0 shifts occur—demonstrating O(n) adaptive speed on ordered parts.',
            },
            {
              step: 4,
              state: 'i = 4, key = 1 -> [1, 2, 4, 5, 6, 3], shifts = 6',
              note: '1 shifts past 6, 5, 4, and 2 (4 shifts) into index 0.',
            },
            {
              step: 5,
              state: 'i = 5, key = 3 -> [1, 2, 3, 4, 5, 6], totalShifts = 9',
              note: '3 shifts past 6, 5, and 4 (3 shifts) into index 2; array is completely sorted.',
            },
          ],
        },
        labPresetId: 'insertion-sort',
      },
      {
        id: 'why-it-works-and-complexity',
        numberLabel: '8.10',
        heading: 'Why It Works (Invariants & Radix Stability Proof)',
        paragraphs: [
          'Insertion Sort maintains a simple loop invariant: at the start of outer iteration i, the subarray `nums[0..i - 1]` contains the original first i elements in sorted order. Shifting elements strictly greater than `key = nums[i]` rightward (`nums[j] > key`, NOT `>=`) creates the exact gap where `key` preserves both sorted order and stability (equal keys stay to the right of earlier equals). Total inner loop shifts equal the exact number of inversions `I` in the input, giving O(n + I) runtime.',
          'LSD Radix Sort works by induction over digit index `d` from least significant to most significant. Suppose numbers are already sorted by their lower `d - 1` digits. Sorting them by digit `d` using a **stable** subroutine (Counting Sort) separates elements with differing digit `d` into the right order, while elements sharing the same digit `d` preserve their earlier relative order over the lower `d - 1` digits. Without stability, every new digit pass would scramble lower digits!',
        ],
        callouts: [
          {
            kind: 'invariant',
            title: 'External Merge Sort I/O Formula',
            body: 'With N total bytes and M bytes of RAM, create ceil(N / M) sorted runs on disk, then merge K runs simultaneously using a size-K min-heap and M / (K + 1)-sized input/output buffers to minimize disk seeks.',
          },
        ],
      },
      {
        id: 'common-mistakes-and-edge-cases',
        numberLabel: '8.11',
        heading: 'Common Mistakes & Edge Cases',
        paragraphs: [
          'Mixing up language library sorting guarantees or forgetting edge inputs causes subtle bugs in both interviews and production code.',
        ],
        bullets: [
          'Unstable inner sort in Radix Sort: using unstable Selection or Quicksort per digit destroys the ordering established by previous digit passes.',
          'Integer overflow in `exp *= 10` during base-10 LSD Radix Sort: when `maxVal` is near `2 * 10^9`, multiplying `exp = 1_000_000_000` by `10` overflows 32-bit `int` into a negative number and triggers an infinite loop! Use `long exp = 1` (or base-256 bit shifting).',
          'Negative numbers in standard Radix Sort: `(nums[i] / exp) % 10` gives negative remainders in Java/C++ and fails direct `[0..9]` bucket indexing. Shift non-negative vs negative values or flip the MSB (`val ^ Integer.MIN_VALUE`) in base-256 unsigned byte passes.',
          'Java `Arrays.sort(int[])` vs `Arrays.sort(Object[])`: `int[]` uses Dual-Pivot Quicksort (O(1) extra space, **unstable**), whereas `Object[]` / `List.sort()` uses Timsort (stable, worst-case O(n log n), O(n) buffer).',
          'Using `arr[j] >= key` instead of `arr[j] > key` in Insertion Sort: breaks stability by shifting equal elements past `key`.',
        ],
      },
      {
        id: 'reference-implementations',
        numberLabel: '8.12',
        heading: 'Runnable Reference Examples (Insertion Sort, Selection Sort & LSD Radix Sort)',
        paragraphs: [
          'Java (default), C++, and Python implementations below demonstrate adaptive Insertion Sort, minimal-write Selection Sort, and 64-bit-safe base-10 LSD Radix Sort (with explicit offset handling if negative values are present).',
        ],
        codeBlocks: {
          java: {
            filename: 'ClassicalAndHybridSorting.java',
            note: 'Reference Java implementation (default language; JDK 17+).',
            code: `import java.util.Arrays;

public class ClassicalAndHybridSorting {
    // 1. Adaptive, stable Insertion Sort: O(n + inversions)
    public static void insertionSort(int[] nums) {
        for (int i = 1; i < nums.length; i++) {
            int key = nums[i];
            int j = i - 1;
            while (j >= 0 && nums[j] > key) {
                nums[j + 1] = nums[j];
                j--;
            }
            nums[j + 1] = key;
        }
    }

    // 2. Selection Sort: at most (n - 1) writes, unstable
    public static void selectionSort(int[] nums) {
        for (int i = 0; i < nums.length - 1; i++) {
            int minIdx = i;
            for (int j = i + 1; j < nums.length; j++) {
                if (nums[j] < nums[minIdx]) minIdx = j;
            }
            if (minIdx != i) {
                int tmp = nums[i];
                nums[i] = nums[minIdx];
                nums[minIdx] = tmp;
            }
        }
    }

    // 3. Base-256 LSD Radix Sort supporting ALL signed 32-bit ints (including negatives!)
    public static void radixSortInt32(int[] nums) {
        int n = nums.length;
        if (n <= 1) return;
        int[] aux = new int[n];
        int[] count = new int[256];

        for (int shift = 0; shift < 32; shift += 8) {
            Arrays.fill(count, 0);
            for (int x : nums) {
                // Flip MSB on the final pass (shift == 24) so negative numbers sort before positives
                int key = (shift == 24) ? ((x >>> shift) & 0xFF) ^ 0x80 : ((x >>> shift) & 0xFF);
                count[key]++;
            }
            for (int b = 1; b < 256; b++) count[b] += count[b - 1];
            for (int i = n - 1; i >= 0; i--) {
                int x = nums[i];
                int key = (shift == 24) ? ((x >>> shift) & 0xFF) ^ 0x80 : ((x >>> shift) & 0xFF);
                aux[--count[key]] = x;
            }
            System.arraycopy(aux, 0, nums, 0, n);
        }
    }

    public static void main(String[] args) {
        int[] a = {5, 2, 4, 6, 1, 3};
        insertionSort(a);
        System.out.println("Insertion: " + Arrays.toString(a));

        int[] b = {170, -45, 75, -90, 802, 24, 2, 0};
        radixSortInt32(b);
        System.out.println("Radix Int32: " + Arrays.toString(b));
    }
}`,
          },
          cpp: {
            filename: 'classical_and_hybrid_sorting.cpp',
            note: 'Reference C++17 implementation.',
            code: `#include <algorithm>
#include <cstdint>
#include <iostream>
#include <vector>

void insertionSort(std::vector<int>& nums) {
    for (int i = 1; i < static_cast<int>(nums.size()); ++i) {
        int key = nums[i];
        int j = i - 1;
        while (j >= 0 && nums[j] > key) {
            nums[j + 1] = nums[j];
            --j;
        }
        nums[j + 1] = key;
    }
}

void radixSortInt32(std::vector<int>& nums) {
    int n = static_cast<int>(nums.size());
    if (n <= 1) return;
    std::vector<int> aux(n);
    int count[256];

    for (int shift = 0; shift < 32; shift += 8) {
        std::fill(std::begin(count), std::end(count), 0);
        for (int x : nums) {
            uint32_t ux = static_cast<uint32_t>(x) ^ (shift == 24 ? 0x80000000u : 0u);
            ++count[(ux >> shift) & 0xFFu];
        }
        for (int b = 1; b < 256; ++b) count[b] += count[b - 1];
        for (int i = n - 1; i >= 0; --i) {
            uint32_t ux = static_cast<uint32_t>(nums[i]) ^ (shift == 24 ? 0x80000000u : 0u);
            aux[--count[(ux >> shift) & 0xFFu]] = nums[i];
        }
        nums.swap(aux);
    }
}

int main() {
    std::vector<int> a = {5, 2, 4, 6, 1, 3};
    insertionSort(a);
    std::vector<int> b = {170, -45, 75, -90, 802, 24, 2, 0};
    radixSortInt32(b);
    for (int x : b) std::cout << x << ' ';
    std::cout << "\\n";
}`,
          },
          python: {
            filename: 'classical_and_hybrid_sorting.py',
            note: 'Concise Python 3 implementation.',
            code: `def insertion_sort(nums: list[int]) -> None:
    for i in range(1, len(nums)):
        key = nums[i]
        j = i - 1
        while j >= 0 and nums[j] > key:
            nums[j + 1] = nums[j]
            j -= 1
        nums[j + 1] = key


def radix_sort_non_negative(nums: list[int]) -> list[int]:
    if len(nums) <= 1:
        return list(nums)
    max_val = max(nums)
    exp = 1
    arr = list(nums)
    while max_val // exp > 0:
        buckets: list[list[int]] = [[] for _ in range(10)]
        for x in arr:
            buckets[(x // exp) % 10].append(x)
        arr = [x for b in buckets for x in b]
        exp *= 10
    return arr`,
          },
        },
      },
    ],
    recallQuestions: [
      {
        id: 'rc-ch08b-1',
        question:
          'Why do production libraries like Timsort and Introsort switch to Insertion Sort for tiny slices (n <= 32) or already-nearly-sorted runs?',
        answer:
          'Insertion Sort has minimal loop overhead, sequential memory writes, zero recursion cost, and runs in O(n + I) time where I is the number of inversions—making it O(n) on nearly-sorted inputs.',
        explanation:
          'Divide-and-conquer recursive overhead dominates when subarrays become small, whereas Insertion Sort shines on short contiguous runs.',
      },
      {
        id: 'rc-ch08b-2',
        question:
          'Why MUST the inner subroutine inside LSD Radix Sort be stable?',
        answer:
          'Each pass groups items by a higher-significance digit; stability preserves the relative order already established across all lower-significance digits whenever two keys share the same current digit.',
        explanation:
          'Without stability, ties on the tens or hundreds place scramble the ones-place ordering computed in prior passes.',
      },
      {
        id: 'rc-ch08b-3',
        question:
          'When is Selection Sort preferable to Insertion or Bubble Sort despite always taking O(n^2) comparisons?',
        answer:
          'When write/swap operations are orders of magnitude more expensive than reads (such as flash/EEPROM wear), because Selection Sort performs at most n - 1 swaps.',
        explanation:
          'Insertion and Bubble Sort may perform O(n^2) writes/swaps, whereas Selection Sort picks the minimum and swaps once per pass.',
      },
      {
        id: 'rc-ch08b-4',
        question:
          'Briefly outline the two phases of External Merge Sort when sorting a 100 GB file on a machine with 4 GB of RAM.',
        answer:
          'Phase 1 splits the file into ~25 RAM-sized 4 GB chunks, sorts each in memory, and writes sorted runs to disk. Phase 2 streams buffered heads of all runs through a K-way min-heap to emit one sorted output file.',
        explanation:
          'Buffered K-way merging keeps memory bounded by RAM while minimizing random disk I/O seeks.',
      },
    ],
    revisionPoints: [
      'Insertion Sort is adaptive (`O(n + inversions)`), stable, and `O(1)` space—powering small-slice base cases inside Timsort and Introsort.',
      'Selection Sort guarantees at most `n - 1` swaps (`O(n^2)` comparisons, unstable); Bubble Sort adds early exit for `O(n)` best case; Shell Sort shrinks inversion distances via gap sequences.',
      'LSD Radix Sort runs in `O(d * (n + B))` time and REQUIRES a stable digit pass (e.g., Counting Sort); flipping the sign bit on the MSB byte handles signed 32-bit ints cleanly.',
      'Timsort (Python `sort`, Java `Arrays.sort(Object[])`) detects natural monotonic runs and merges them with galloping mode in `O(n log n)` worst-case and `O(n)` best-case time.',
      'External Merge Sort sorts RAM-sized runs on disk and combines them via a buffered K-way min-heap.',
    ],
    exerciseGroups: [],
  }),

  // ============================================================================
  // CHAPTER 09: TWO POINTERS
  // ============================================================================
  defineLesson({
    id: 'dsa-ch09-two-pointers',
    slug: 'two-pointers',
    chapterNumber: 9,
    phaseId: '1',
    orderInChapter: 1,
    title: 'Two Pointers Pattern',
    subtitle:
      'Replace O(n^2) pair scans and O(n) extra arrays with converging endpoints, same-direction read/write compaction, 3-way Dutch National Flag partitioning, and fast/slow previews.',
    type: 'pattern',
    priority: 'core',
    optional: false,
    officialRefUrl: officialAlgoMasterUrl('two-pointers'),
    videoIds: ['vid-09-1'],
    diagramIds: ['diagram-ch09-two-pointers'],
    labId: 'two-pointers',
    sections: [
      {
        id: 'intuition-and-basics',
        numberLabel: '9.1',
        heading: 'Core Idea: Four Geometries of Two Pointers',
        paragraphs: [
          'Two Pointers keeps two (or three) integer cursors moving monotonically across an array or string so every step discards an impossible region or compacts elements in place—collapsing O(n^2) nested pair checks to O(n) time and O(n) auxiliary buffer copies to O(1) extra space.',
          'Mastering Phase 1 Two Pointers means recognizing four distinct pointer geometries rather than memorizing one trick: (1) Opposite-End Converging (`L = 0, R = n - 1`) for sorted pairs, palindromes, and Container With Most Water; (2) Same-Direction Read/Write Compaction (`slow` write cursor, `fast` read cursor) for removing duplicates or zeroes in place; (3) 3-Way Dutch National Flag Partitioning (`low, mid, high`) for sorting three categories `{0, 1, 2}` in a single pass; and (4) Fast vs. Slow Speeds (previewing cycle detection and middle-of-list checks, covered deeply for linked lists in Chapter 17).',
        ],
        bullets: [
          'Opposite-End Converging (`L -> <- R`): in a sorted array, if `nums[L] + nums[R] < target`, increasing `R` is impossible and every `L + j (j <= R)` is also `< target`, so `L++` safely discards an entire candidate row!',
          'Same-Direction Read/Write (`slow` & `fast`): `fast` inspects every item once; whenever `nums[fast]` should be kept, write it to `nums[slow++]`. Relative order of kept items is preserved in O(1) space.',
          '3-Way Dutch National Flag (`low, mid, high`): maintains four regions `[0..low-1]=0`, `[low..mid-1]=1`, `[mid..high]=unknown`, `[high+1..n-1]=2`. On `2`, swap `mid` with `high--` WITHOUT advancing `mid`, because the swapped-in element was unknown!',
          'Backward Tail Merge: merging two sorted arrays into `nums1` (with trailing buffer space) writes from `p1 = m - 1, p2 = n - 1` backward into `write = m + n - 1`, avoiding overwriting unread elements.',
        ],
        callouts: [
          {
            kind: 'intuition',
            title: 'Why Container With Most Water Moves the Shorter Wall',
            body: 'Area = (R - L) * min(h[L], h[R]). Moving inward always shrinks width (R - L). Moving the TALLER wall can never increase min(h[L], h[R]), guaranteeing strictly smaller area—so only moving the SHORTER wall has any chance of improving area.',
          },
        ],
        diagramId: 'diagram-ch09-two-pointers',
      },
      {
        id: 'when-to-recognize',
        numberLabel: '9.2',
        heading: 'When to Recognize Two Pointers (vs Sliding Window & Hashing)',
        paragraphs: [
          'Students frequently confuse Two Pointers (Chapter 9) with Sliding Window (Chapter 10). While both use two index variables, Two Pointers evaluates pairs, mirrors, or in-place compaction rules, whereas Sliding Window maintains an aggregate property (sum, distinct count) over the entire contiguous subarray `[L..R]`.',
        ],
        table: {
          headers: ['Problem Signal', 'Pointer Geometry', 'Movement Rule', 'Time / Space'],
          rows: [
            ['Pair / Triplet sum in SORTED array', 'Opposite-End `L=0, R=n-1`', 'Sum < target -> `L++`; > target -> `R--`', 'O(n) / O(1) (3Sum: O(n^2))'],
            ['Palindrome / reverse check / water height', 'Opposite-End `L=0, R=n-1`', 'Advance shorter wall or compare `s[L], s[R]`', 'O(n) / O(1)'],
            ['Remove duplicates / move zeroes in place', 'Same-Direction `slow, fast`', 'Keep condition -> `nums[slow++] = nums[fast]`', 'O(n) / O(1)'],
            ['Partition into 3 classes (`0, 1, 2`) in 1 pass', '3-Way `low, mid, high`', '0 -> swap `low++, mid++`; 1 -> `mid++`; 2 -> swap `high--`', 'O(n) / O(1)'],
            ['Contiguous subarray sum/length constraint', 'Sliding Window (Ch 10)', 'Add `nums[R]`, drop `nums[L]` incrementally', 'O(n) / O(1)..O(K)'],
          ],
        },
      },
      {
        id: 'worked-trace-and-lab',
        numberLabel: '9.3',
        heading: 'Worked Trace & Interactive Lab: Converging Pair Elimination',
        paragraphs: [
          'Open the attached Two Pointers lab and switch to the "Multi-step narrowing [1,2,4,6,8,9], target = 12" preset (or inspect the default target = 10 and Container With Most Water presets) to watch how each comparison eliminates an entire row or column of pairs in O(1).',
        ],
        workedTrace: {
          title: 'Converging Sorted Two Sum on [1, 2, 4, 6, 8, 9], target = 12',
          input: 'nums = [1, 2, 4, 6, 8, 9], target = 12',
          steps: [
            {
              step: 0,
              state: 'L = 0 (1), R = 5 (9), pairSum = 1 + 9 = 10 < 12',
              note: '10 is too small; every pair (0, j <= 5) is <= 10, so eliminate L = 0 -> L = 1.',
            },
            {
              step: 1,
              state: 'L = 1 (2), R = 5 (9), pairSum = 2 + 9 = 11 < 12',
              note: '11 is still too small; eliminate L = 1 -> L = 2.',
            },
            {
              step: 2,
              state: 'L = 2 (4), R = 5 (9), pairSum = 4 + 9 = 13 > 12',
              note: '13 exceeds 12; every pair (i >= 2, 5) is >= 13, so eliminate R = 5 -> R = 4.',
            },
            {
              step: 3,
              state: 'L = 2 (4), R = 4 (8), pairSum = 4 + 8 = 12 == 12 -> [2, 4]',
              note: 'Exact match found at indices [2, 4] after 4 comparisons instead of 15.',
            },
          ],
        },
        labPresetId: 'sorted-two-sum-10',
      },
      {
        id: 'why-it-works-and-complexity',
        numberLabel: '9.4',
        heading: 'Why It Works (Invariants & Complexity Analysis)',
        paragraphs: [
          'Think of all possible pairs `(i, j)` with `i < j` in a sorted array as an upper-triangular `n x n` matrix where rows increase top-to-bottom and columns increase left-to-right. Starting at the top-right corner `(0, n - 1)` places you at a saddle point: stepping down (`L++`) strictly increases the sum, while stepping left (`R--`) strictly decreases it. Because every step removes one complete row or column without skipping any candidate equal to `target`, the search terminates in at most `n - 1` steps.',
          'In 3-Way Dutch National Flag partitioning, the invariant `0..low-1 = 0`, `low..mid-1 = 1`, `mid..high = uninspected`, `high+1..n-1 = 2` holds initially (`low = 0, mid = 0, high = n - 1`). Every iteration strictly shrinks `high - mid + 1` by 1 (either `mid++` or `high--`), guaranteeing termination in `n` steps and O(1) space.',
        ],
        callouts: [
          {
            kind: 'invariant',
            title: 'Dutch National Flag Loop Condition',
            body: 'Use `while (mid <= high)`, NOT `mid < high`! When `mid == high`, one element remains uninspected—stopping early would leave a `0` or `2` stranded in the `1` region.',
          },
        ],
        table: {
          headers: ['Problem Pattern', 'Time Complexity', 'Extra Space', 'Sorting Required?'],
          rows: [
            ['Sorted Two Sum / Container With Most Water', 'O(n)', 'O(1)', 'Sorted input for Two Sum; unsorted OK for Water'],
            ['3Sum (Fix `i`, Two Pointers on `[i+1..n-1]`)', 'O(n^2)', 'O(1) / O(log n) sort stack', 'Yes (`O(n log n)` dominated by `O(n^2)`)'],
            ['Read/Write Compaction (Deduplicate / Zeroes)', 'O(n)', 'O(1)', 'Only for sorted duplicates; unsorted for zeroes'],
            ['Dutch National Flag (`sortColors`)', 'O(n)', 'O(1)', 'No—single-pass 3-way partition'],
          ],
        },
      },
      {
        id: 'common-mistakes-and-edge-cases',
        numberLabel: '9.5',
        heading: 'Common Mistakes & Edge Cases',
        paragraphs: [
          'Two-pointer code looks short, so off-by-one termination bounds and duplicate-skipping bugs are the most common interview mistakes.',
        ],
        bullets: [
          'Advancing `mid` after swapping `nums[mid]` with `nums[high]` in Dutch National Flag: `nums[high]` has NOT been inspected yet—it could be `0` or `2`! Leave `mid` stationary on `case 2`.',
          'Using `while (L <= R)` on pair problems: when `L == R`, both pointers refer to the same element rather than two distinct indices (`while (L < R)` is required for pairs, whereas `L <= R` is fine for palindromes).',
          'Duplicate triplets in 3Sum: skip `i > 0 && nums[i] == nums[i - 1]` AND skip duplicate `nums[L]` / `nums[R]` values ONLY after recording a valid triplet; also note early break `if (nums[i] > 0) break;` once sorted.',
          'Forgetting `long` cast on `nums[L] + nums[R]` when elements can reach `+-2 * 10^9`, and failing on `nums.length < 2` or empty inputs.',
        ],
        callouts: [
          {
            kind: 'warning',
            title: 'Two-Pointer Requires Monotonicity (Usually Sorted Order)',
            body: 'Never run converging `L++` / `R--` Two Sum on an unsorted array! If the caller needs original unsorted indices, either use a HashMap (Ch 7) or sort `(value, originalIndex)` pairs first.',
          },
        ],
      },
      {
        id: 'reference-implementations',
        numberLabel: '9.6',
        heading: 'Runnable Reference Examples (Converging, Compaction & 3-Way Partition)',
        paragraphs: [
          'Java (default), C++, and Python templates below cover all core Phase 1 two-pointer movements: converging sorted Two Sum, Container With Most Water, read/write deduplication, and 3-way Dutch National Flag sorting.',
        ],
        codeBlocks: {
          java: {
            filename: 'TwoPointersPatterns.java',
            note: 'Reference Java implementation (default language; JDK 17+).',
            code: `import java.util.Arrays;

public class TwoPointersPatterns {
    // 1. Converging Two Pointers (1-indexed or 0-indexed sorted pair search)
    public static int[] twoSumSorted(int[] nums, int target) {
        int l = 0, r = nums.length - 1;
        while (l < r) {
            long sum = (long) nums[l] + nums[r];
            if (sum == target) return new int[]{l, r};
            if (sum < target) l++;
            else r--;
        }
        return new int[0];
    }

    // 2. Same-direction Read/Write compaction (returns count of unique elements)
    public static int removeDuplicates(int[] nums) {
        if (nums.length == 0) return 0;
        int write = 1;
        for (int read = 1; read < nums.length; read++) {
            if (nums[read] != nums[read - 1]) {
                nums[write++] = nums[read];
            }
        }
        return write;
    }

    // 3. Dutch National Flag 3-way partition for {0, 1, 2}
    public static void sortColors(int[] nums) {
        int low = 0, mid = 0, high = nums.length - 1;
        while (mid <= high) {
            if (nums[mid] == 0) {
                swap(nums, low++, mid++);
            } else if (nums[mid] == 1) {
                mid++;
            } else {
                swap(nums, mid, high--); // do NOT increment mid!
            }
        }
    }

    // 4. Container With Most Water
    public static int maxArea(int[] height) {
        int l = 0, r = height.length - 1, best = 0;
        while (l < r) {
            int area = (r - l) * Math.min(height[l], height[r]);
            best = Math.max(best, area);
            if (height[l] <= height[r]) l++;
            else r--;
        }
        return best;
    }

    private static void swap(int[] a, int i, int j) {
        int tmp = a[i];
        a[i] = a[j];
        a[j] = tmp;
    }

    public static void main(String[] args) {
        System.out.println(Arrays.toString(twoSumSorted(new int[]{1, 2, 4, 6, 8, 9}, 12))); // [2, 4]
        int[] colors = {2, 0, 2, 1, 1, 0};
        sortColors(colors);
        System.out.println(Arrays.toString(colors)); // [0, 0, 1, 1, 2, 2]
        System.out.println("Max water: " + maxArea(new int[]{1, 8, 6, 2, 5, 4, 8, 3, 7})); // 49
    }
}`,
          },
          cpp: {
            filename: 'two_pointers_patterns.cpp',
            note: 'Reference C++17 implementation.',
            code: `#include <algorithm>
#include <iostream>
#include <utility>
#include <vector>

std::vector<int> twoSumSorted(const std::vector<int>& nums, long long target) {
    int l = 0, r = static_cast<int>(nums.size()) - 1;
    while (l < r) {
        long long sum = static_cast<long long>(nums[l]) + nums[r];
        if (sum == target) return {l, r};
        if (sum < target) ++l;
        else --r;
    }
    return {};
}

int removeDuplicates(std::vector<int>& nums) {
    if (nums.empty()) return 0;
    int write = 1;
    for (int read = 1; read < static_cast<int>(nums.size()); ++read) {
        if (nums[read] != nums[read - 1]) {
            nums[write++] = nums[read];
        }
    }
    return write;
}

void sortColors(std::vector<int>& nums) {
    int low = 0, mid = 0, high = static_cast<int>(nums.size()) - 1;
    while (mid <= high) {
        if (nums[mid] == 0) std::swap(nums[low++], nums[mid++]);
        else if (nums[mid] == 1) ++mid;
        else std::swap(nums[mid], nums[high--]);
    }
}

int maxArea(const std::vector<int>& height) {
    int l = 0, r = static_cast<int>(height.size()) - 1, best = 0;
    while (l < r) {
        best = std::max(best, (r - l) * std::min(height[l], height[r]));
        if (height[l] <= height[r]) ++l;
        else --r;
    }
    return best;
}

int main() {
    auto p = twoSumSorted({1, 2, 4, 6, 8, 9}, 12);
    std::cout << p[0] << "," << p[1] << "\\n"; // 2,4
    std::cout << maxArea({1, 8, 6, 2, 5, 4, 8, 3, 7}) << "\\n"; // 49
}`,
          },
          python: {
            filename: 'two_pointers_patterns.py',
            note: 'Concise Python 3 implementation.',
            code: `def two_sum_sorted(nums: list[int], target: int) -> list[int]:
    l, r = 0, len(nums) - 1
    while l < r:
        s = nums[l] + nums[r]
        if s == target:
            return [l, r]
        if s < target:
            l += 1
        else:
            r -= 1
    return []


def remove_duplicates(nums: list[int]) -> int:
    if not nums:
        return 0
    write = 1
    for read in range(1, len(nums)):
        if nums[read] != nums[read - 1]:
            nums[write] = nums[read]
            write += 1
    return write


def sort_colors(nums: list[int]) -> None:
    low, mid, high = 0, 0, len(nums) - 1
    while mid <= high:
        if nums[mid] == 0:
            nums[low], nums[mid] = nums[mid], nums[low]
            low += 1
            mid += 1
        elif nums[mid] == 1:
            mid += 1
        else:
            nums[mid], nums[high] = nums[high], nums[mid]
            high -= 1`,
          },
        },
      },
    ],
    recallQuestions: [
      {
        id: 'rc-ch09-1',
        question:
          'In the Dutch National Flag 3-way partition (`low, mid, high`), why do you increment `mid` when swapping `nums[mid] == 0` with `low`, yet leave `mid` stationary when swapping `nums[mid] == 2` with `high`?',
        hint: 'What do you already know about `nums[low]` vs `nums[high]`?',
        answer:
          'Every element in `[low..mid-1]` has already been inspected and equals `1` (or `low == mid`), so swapping with `low` brings back a `1` (safe to `mid++`). `nums[high]` is uninspected, so the incoming value at `mid` must be checked on the next iteration.',
        explanation:
          'Advancing `mid` after swapping with `high` risks leaving a `0` or `2` stranded inside the middle region.',
      },
      {
        id: 'rc-ch09-2',
        question:
          'Why is advancing the shorter vertical line optimal in Container With Most Water?',
        answer:
          'Moving either pointer reduces width `(R - L)` by 1. Since height is capped by `min(h[L], h[R])`, moving the taller wall can never raise the minimum height, guaranteeing a strictly smaller area.',
        explanation:
          'Only discarding the shorter bottleneck wall preserves the possibility of finding a taller replacement wall that offsets the width loss.',
      },
      {
        id: 'rc-ch09-3',
        question:
          'In 3Sum on a sorted array, how do you emit only unique triplets in O(1) extra space without putting results into a HashSet?',
        answer:
          'Skip duplicate anchor values (`if (i > 0 && nums[i] == nums[i - 1]) continue;`) and after finding a valid triplet `[i, l, r]`, advance `l++` past duplicate `nums[l]` and decrement `r--` past duplicate `nums[r]`.',
        explanation:
          'Sorted order groups equal values adjacently, allowing O(1)-space deduplication right inside the loops.',
      },
      {
        id: 'rc-ch09-4',
        question:
          'Why must sorted Two Sum loop with `while (l < r)` whereas Dutch National Flag MUST loop with `while (mid <= high)`?',
        answer:
          'Two Sum requires two distinct indices (`l != r`), so `l == r` cannot form a pair; Dutch National Flag must inspect every single uninspected element in `[mid..high]`, including when `mid == high`.',
        explanation:
          'Checking `mid < high` stops one element early and can leave the final element unsorted.',
      },
    ],
    revisionPoints: [
      'Opposite-end pointers (`L = 0, R = n - 1`) eliminate an entire row/column per step on sorted arrays and bottleneck envelopes.',
      'Same-direction read/write pointers (`slow`, `fast`) compact filtered or deduplicated items in O(n) time and O(1) space.',
      'Dutch National Flag (`low, mid, high`) uses `while (mid <= high)` and does NOT increment `mid` when swapping `2` to `high--`.',
      'Merge two sorted arrays into trailing buffer capacity from the back (`p1 = m - 1, p2 = n - 1, write = m + n - 1`) to avoid clobbering unread values.',
      'Distinguish Two Pointers (pairs/mirrors/in-place swaps) from Sliding Window (contiguous subarray aggregate invariants).',
    ],
    exerciseGroups: [],
  }),
];

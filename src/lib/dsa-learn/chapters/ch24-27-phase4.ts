import { defineLesson, officialAlgoMasterUrl } from '../curriculum-helpers';
import type { DsaLearnLesson } from '../manifest-schema';

/**
 * Phase 4: Heaps, Intervals, Greedy & Data Structure Design (Chapters 24–27)
 */
export const CH24_27_LESSONS: readonly DsaLearnLesson[] = [
  // ===========================================================================
  // CHAPTER 24 — LESSON 1: HEAPS & PRIORITY QUEUES
  // ===========================================================================
  defineLesson({
    id: 'dsa-ch24-heaps-and-priority-queues',
    slug: 'heaps-and-priority-queues',
    chapterNumber: 24,
    phaseId: '4',
    orderInChapter: 1,
    title: 'Heaps, Priority Queues & Top-K Patterns',
    subtitle:
      'Maintain partial heap order in O(log n), build heaps in O(n) with Floyd heapify, and solve Top-K, K-Way Merge, and Two-Heap Median problems.',
    type: 'pattern',
    priority: 'core',
    optional: false,
    officialRefUrl: officialAlgoMasterUrl('heaps-and-priority-queues'),
    videoIds: ['video-marker-24-1'],
    diagramIds: ['diagram-ch24-heap'],
    labId: 'heap',
    sections: [
      {
        id: 'heap-intuition',
        numberLabel: '24.1',
        heading: 'Core Idea: Partial Order in a Flat Complete-Tree Array',
        paragraphs: [
          'Sorting an entire array just to repeatedly pick the smallest or largest item wastes O(n log n) work when you only need the top few extremes or when items arrive dynamically in a stream. A **Binary Heap** maintains a weaker, cheaper rule: in a **Min-Heap**, every parent is `<=` both of its children (`heap[parent] <= heap[child]`), guaranteeing the global minimum always sits at `heap[0]` in O(1) peek time without sorting the remaining elements.',
          'Because a binary heap is a **complete binary tree** (filled top-to-bottom, left-to-right with zero gaps), it requires no node pointers at all: a flat 0-indexed array maps `parent(i) = (i - 1) / 2`, `left(i) = 2i + 1`, and `right(i) = 2i + 2`. Pushing bubbles up (`siftUp`), while popping the root swaps in the last element and sinks down (`siftDown`)—both strictly O(log n).',
        ],
        callouts: [
          {
            kind: 'intuition',
            title: 'Size-K Min-Heap for Top-K LARGEST',
            body: 'To find the Top-K **Largest** elements without storing all `n` items, keep a **Min-Heap** capped at size `K`! Why Min instead of Max? Because the root holds the *weakest* member of your top-K club—whenever a newcomer arrives and heap size exceeds `K`, polling the min instantly evicts the weakest and leaves the `K` largest intact.',
          },
        ],
        diagramId: 'diagram-ch24-heap',
      },
      {
        id: 'heap-recognize',
        numberLabel: '24.2',
        heading: 'When to Recognize Heap & Priority Queue Patterns',
        paragraphs: [
          'Reach for a Priority Queue whenever a stream or collection continuously asks for the next global min/max under insertions and deletions.',
        ],
        bullets: [
          'Top-K Largest / Kth Largest / Top-K Frequent / K Closest Points: cap a min-heap (or inverted comparator) at size `K` -> `O(n log K)` time, `O(K)` space (beats sorting `O(n log n)` when `K << n`).',
          'K-Way Merge (`Merge K Sorted Lists`, `Smallest Range Covering K Lists`): keep one frontier node from each of the `K` sorted streams inside a size-K min-heap -> `O(N log K)` total.',
          'Two-Heap Running Median (`MedianFinder`): split incoming values into a **Max-Heap** `low` (smaller half) and a **Min-Heap** `high` (larger half), keeping `low.size() == high.size()` or `low.size() == high.size() + 1`.',
          'Greedy Event Scheduling (`Meeting Rooms II`, `Task Scheduler`, `IPO`): pop the soonest-ending room, highest-frequency remaining task, or best affordable capital project dynamically.',
          'O(n) Bulk Build & Heap Sort: building a heap bottom-up from an existing array via Floyd’s `siftDown` from `(n / 2 - 1)` down to `0` runs in linear O(n) time; repeatedly polling gives in-place O(n log n) Heap Sort.',
        ],
        table: {
          headers: ['Pattern', 'Heap Type & Size', 'Time Complexity', 'Extra Space'],
          rows: [
            ['Floyd Bottom-Up Heapify', 'In-place `siftDown` from `n/2 - 1`', 'O(n)', 'O(1)'],
            ['Heap Sort (Max-Heap in-place)', 'Swap root to end + `siftDown`', 'O(n log n) worst', 'O(1) (unstable)'],
            ['Top-K Largest', 'Min-Heap capped at size `K`', 'O(n log K)', 'O(K)'],
            ['Merge K Sorted Lists (N total nodes)', 'Min-Heap of `K` list heads', 'O(N log K)', 'O(K)'],
            ['Two-Heap Streaming Median', 'Max-Heap (`low`) + Min-Heap (`high`)', 'O(log n) add, O(1) median', 'O(n)'],
          ],
        },
      },
      {
        id: 'heap-trace',
        numberLabel: '24.3',
        heading: 'Worked Trace & Interactive Lab: Min-Heap Push, Extract & Top-2',
        paragraphs: [
          'Trace inserting `[5, 2, 8, 1, 3]` into a binary min-heap and polling the smallest elements, then test both Min-Heap Build/Extract and Top-2 Largest presets in the interactive Heap Lab below.',
        ],
        workedTrace: {
          title: 'Binary Min-Heap Push & Extract on [5, 2, 8, 1, 3]',
          input: 'nums = [5, 2, 8, 1, 3]',
          steps: [
            {
              step: 1,
              state: 'push 5, push 2 -> siftUp swaps 2 with 5 -> heap = [2, 5]',
              note: '2 < parent 5: bubbles up to root.',
            },
            {
              step: 2,
              state: 'push 8 -> 8 >= parent 2 -> heap = [2, 5, 8]',
              note: 'Placed at index 2 (right child of 2); heap property holds.',
            },
            {
              step: 3,
              state: 'push 1 -> siftUp swaps 1 with 5, then 1 with 2 -> heap = [1, 2, 8, 5]',
              note: '1 climbs to root; previous root 2 shifts to index 1.',
            },
            {
              step: 4,
              state: 'push 3 -> 3 >= parent 2 -> heap = [1, 2, 8, 5, 3]',
              note: 'All 5 elements satisfy parent <= child.',
            },
            {
              step: 5,
              state: 'poll min -> return 1, move tail 3 to root, siftDown swaps 3 with smaller child 2 -> heap = [2, 3, 8, 5]',
              note: 'Swap root with smaller child (2) so parent <= both children restores smoothly.',
            },
          ],
        },
        labPresetId: 'min-heap-build-extract',
      },
      {
        id: 'heap-invariant',
        numberLabel: '24.4',
        heading: 'Why It Works (Floyd O(n) Heapify Proof & Two-Heap Rebalance)',
        paragraphs: [
          'Why is bottom-up `heapify` O(n) instead of O(n log n)? Over half of all nodes (`n / 2`) are leaves at height `0` needing **0** swaps; `n / 4` nodes sit at height `1` needing at most `1` swap; `n / 8` sit at height `2` needing at most `2` swaps. Summing `sum_{h=0}^{log n} (n / 2^{h+1}) * h = n * sum(h / 2^{h+1}) <= n * 1 = O(n)`! By contrast, inserting `n` elements top-down via `siftUp` makes the crowded bottom half pay `O(log n)` each, costing `O(n log n)`.',
          'In `MedianFinder`, maintaining two invariants keeps `findMedian()` O(1): (1) every element in `low` (Max-Heap) is `<=` every element in `high` (Min-Heap), and (2) `0 <= low.size() - high.size() <= 1`. On `addNum(x)`: push `x` into `low`, then move `low.poll()` into `high` (preserving value order!), and finally if `high.size() > low.size()`, move `high.poll()` back to `low` (preserving size balance!).',
        ],
        callouts: [
          {
            kind: 'invariant',
            title: 'Clean 3-Line Two-Heap Rebalance',
            body: 'Always route `num` through `low -> high` (`low.offer(num); high.offer(low.poll());`) and only restore size (`if (high.size() > low.size()) low.offer(high.poll());`). Zero messy branch comparisons needed!',
          },
        ],
        table: {
          headers: ['Heap Construction', 'Time Complexity', 'Why'],
          rows: [
            ['Bottom-up Floyd `siftDown`', 'O(n)', 'Majority of nodes sit near leaves with tiny height'],
            ['Top-down repeated `offer` (`siftUp`)', 'O(n log n)', 'Dense bottom levels sift upward up to `log n`'],
            ['Python `heapq.heapify(arr)`', 'O(n)', 'In-place bottom-up min-heap construction'],
          ],
        },
      },
      {
        id: 'heap-pitfalls',
        numberLabel: '24.5',
        heading: 'Common Mistakes & Edge Cases',
        paragraphs: [
          'Priority queue bugs frequently come from comparator integer overflow, Python’s min-heap-only API, and forgetting null checks in K-way merges.',
        ],
        bullets: [
          'Java comparator overflow: writing `(a, b) -> b - a` for a Max-Heap breaks on extreme values like `Integer.MAX_VALUE - Integer.MIN_VALUE`! Always write `Integer.compare(b, a)` or `Collections.reverseOrder()`.',
          'Python `heapq` only provides a **min-heap**: negate numbers (`-x`) when simulating a max-heap, and remember to negate back when popping!',
          'Comparing `heap[parent]` against only ONE child during `siftDown`: you must pick the smaller of `left` and `right` (if `right < size`) before swapping so the remaining child doesn’t violate heap order.',
          'In Merge K Sorted Lists, inserting `null` list heads into `PriorityQueue` throws a `NullPointerException` in Java (`for (ListNode head : lists) if (head != null) pq.offer(head);`).',
          'Confusing `heap` with a sorted array: `heap[1]` is NOT guaranteed smaller than `heap[2]`; only `heap[0]` is guaranteed minimal.',
        ],
        callouts: [
          {
            kind: 'warning',
            title: 'Never Write `(a, b) -> b - a` in Comparators',
            body: 'Subtracting two 32-bit ints overflows when signs differ across large magnitudes (e.g. `[-2147483648, 2147483647]`). Always use `Integer.compare(b, a)` in Java.',
          },
        ],
      },
      {
        id: 'heap-code',
        numberLabel: '24.6',
        heading: 'Runnable Reference Examples (Floyd Heapify, Top-K & Two-Heap Median)',
        paragraphs: [
          'Complete Java, C++, and Python implementations for an explicit array-backed `siftDown` / Floyd heapify, Top-K Largest via a size-K min-heap, and Two-Heap `MedianFinder`.',
        ],
        codeBlocks: {
          java: {
            filename: 'HeapPatterns.java',
            note: 'Reference Java implementation with Floyd O(n) heapify, Top-K min-heap, and MedianFinder.',
            code: `import java.util.Arrays;
import java.util.Collections;
import java.util.PriorityQueue;

public class HeapPatterns {
    // 1. Floyd O(n) In-Place Min-Heapify + SiftDown
    public static void heapifyMin(int[] arr) {
        int n = arr.length;
        for (int i = n / 2 - 1; i >= 0; i--) {
            siftDown(arr, n, i);
        }
    }

    private static void siftDown(int[] arr, int n, int i) {
        while (true) {
            int smallest = i, left = 2 * i + 1, right = 2 * i + 2;
            if (left < n && arr[left] < arr[smallest]) smallest = left;
            if (right < n && arr[right] < arr[smallest]) smallest = right;
            if (smallest == i) break;
            int tmp = arr[i]; arr[i] = arr[smallest]; arr[smallest] = tmp;
            i = smallest;
        }
    }

    // 2. Kth Largest via Size-K Min-Heap -> O(n log K) time, O(K) space
    public static int findKthLargest(int[] nums, int k) {
        PriorityQueue<Integer> minHeap = new PriorityQueue<>();
        for (int x : nums) {
            minHeap.offer(x);
            if (minHeap.size() > k) minHeap.poll();
        }
        return minHeap.peek();
    }

    // 3. Two-Heap Streaming Median -> O(log n) addNum, O(1) findMedian
    static class MedianFinder {
        private final PriorityQueue<Integer> low = new PriorityQueue<>(Collections.reverseOrder()); // max-heap
        private final PriorityQueue<Integer> high = new PriorityQueue<>(); // min-heap

        public void addNum(int num) {
            low.offer(num);
            high.offer(low.poll());
            if (high.size() > low.size()) {
                low.offer(high.poll());
            }
        }

        public double findMedian() {
            if (low.size() > high.size()) return low.peek();
            return ((double) low.peek() + high.peek()) / 2.0;
        }
    }

    public static void main(String[] args) {
        int[] data = {5, 2, 8, 1, 3};
        heapifyMin(data);
        System.out.println("Heapified min array: " + Arrays.toString(data)); // root is 1
        System.out.println("2nd largest: " + findKthLargest(new int[]{5, 2, 8, 1, 3}, 2)); // 5
        MedianFinder mf = new MedianFinder();
        mf.addNum(5); mf.addNum(2); mf.addNum(8);
        System.out.println("Median of [5,2,8]: " + mf.findMedian()); // 5.0
    }
}`,
          },
          cpp: {
            filename: 'heap_patterns.cpp',
            note: 'Reference C++20 implementation.',
            code: `#include <functional>
#include <queue>
#include <utility>
#include <vector>

void siftDown(std::vector<int>& a, int n, int i) {
    while (true) {
        int smallest = i, l = 2 * i + 1, r = 2 * i + 2;
        if (l < n && a[l] < a[smallest]) smallest = l;
        if (r < n && a[r] < a[smallest]) smallest = r;
        if (smallest == i) break;
        std::swap(a[i], a[smallest]);
        i = smallest;
    }
}

void heapifyMin(std::vector<int>& a) {
    int n = static_cast<int>(a.size());
    for (int i = n / 2 - 1; i >= 0; --i) siftDown(a, n, i);
}

int findKthLargest(const std::vector<int>& nums, int k) {
    std::priority_queue<int, std::vector<int>, std::greater<int>> minHeap;
    for (int x : nums) {
        minHeap.push(x);
        if (static_cast<int>(minHeap.size()) > k) minHeap.pop();
    }
    return minHeap.top();
}

class MedianFinder {
    std::priority_queue<int> low; // max-heap
    std::priority_queue<int, std::vector<int>, std::greater<int>> high; // min-heap
public:
    void addNum(int num) {
        low.push(num);
        high.push(low.top());
        low.pop();
        if (high.size() > low.size()) {
            low.push(high.top());
            high.pop();
        }
    }
    double findMedian() const {
        if (low.size() > high.size()) return low.top();
        return (static_cast<double>(low.top()) + high.top()) / 2.0;
    }
};`,
          },
          python: {
            filename: 'heap_patterns.py',
            note: 'Concise Python reference using heapq.',
            code: `import heapq

def kth_largest(nums: list[int], k: int) -> int:
    min_heap: list[int] = []
    for x in nums:
        if len(min_heap) < k:
            heapq.heappush(min_heap, x)
        elif x > min_heap[0]:
            heapq.heapreplace(min_heap, x)
    return min_heap[0]

class MedianFinder:
    def __init__(self) -> None:
        self.low: list[int] = []  # negated values -> max-heap
        self.high: list[int] = [] # min-heap

    def add_num(self, num: int) -> None:
        heapq.heappush(self.low, -num)
        heapq.heappush(self.high, -heapq.heappop(self.low))
        if len(self.high) > len(self.low):
            heapq.heappush(self.low, -heapq.heappop(self.high))

    def find_median(self) -> float:
        if len(self.low) > len(self.high):
            return float(-self.low[0])
        return (-self.low[0] + self.high[0]) / 2.0`,
          },
        },
      },
    ],
    recallQuestions: [
      {
        id: 'rc-ch24-1',
        question: 'Why does finding Top-K LARGEST elements use a MIN-Heap of size K instead of a MAX-Heap of size n?',
        hint: 'Compare both memory (`O(K)` vs `O(n)`) and heap depth (`log K` vs `log n`).',
        answer: 'A size-K Min-Heap keeps the K largest seen so far and exposes the Kth largest (smallest among them) at the root for O(1) comparison and O(log K) eviction—running in O(n log K) time and O(K) space.',
        explanation: 'A Max-Heap stores all `n` elements in O(n) space and pays `O(n + K log n)` or `O(n log n)`.',
      },
      {
        id: 'rc-ch24-2',
        question: 'Why is bottom-up `heapify` O(n) while pushing `n` items one by one via `siftUp` is O(n log n)?',
        hint: 'Count how many nodes sit at the bottom half of the binary tree.',
        answer: 'In bottom-up `siftDown`, the `n/2` leaves move 0 steps and `n/4` nodes move at most 1 step; the geometric series `sum(h / 2^{h+1})` converges to `<= 1`, yielding O(n) total swaps.',
        explanation: 'By contrast, `siftUp` forces the bottom `n/2` leaves to climb up to `log n` levels toward the root.',
      },
      {
        id: 'rc-ch24-3',
        question: 'In `MedianFinder`, why do we ALWAYS push `num` into `low`, move `low.poll()` to `high`, and only then rebalance back to `low` if `high.size() > low.size()`?',
        hint: 'What happens if a huge number arrives directly when `low.size() == high.size()`?',
        answer: 'Routing every newcomer through `low -> high` guarantees the new maximum among `low` gets shifted into `high`, maintaining `max(low) <= min(high)` without explicit boundary `if/else` comparisons.',
        explanation: 'Rebalancing size afterward restores `low.size() == high.size()` or `low.size() == high.size() + 1` in one line.',
      },
    ],
    revisionPoints: [
      'A complete-tree array maps `parent = (i - 1) / 2`, `left = 2i + 1`, `right = 2i + 2` with zero node pointers.',
      'Floyd bottom-up `siftDown` builds a heap in O(n); Top-K Largest uses a size-K Min-Heap in O(n log K).',
      'K-Way Merge processes `N` total items across `K` streams in O(N log K) time using a size-K Min-Heap.',
      'Two-Heap Median routes `low -> high` and rebalances `high -> low` whenever `high.size() > low.size()`.',
      'Use `Integer.compare(b, a)` in Java (never `b - a`) and negated values in Python `heapq` for max-heaps.',
    ],
    exerciseGroups: [],
  }),

  // ===========================================================================
  // CHAPTER 25 — LESSON 1: INTERVALS PATTERN
  // ===========================================================================
  defineLesson({
    id: 'dsa-ch25-intervals-pattern',
    slug: 'intervals-pattern',
    chapterNumber: 25,
    phaseId: '4',
    orderInChapter: 1,
    title: 'Intervals: Sorting, Merging, Intersection & Sweep',
    subtitle:
      'Know when to sort by start time vs end time, merge and intersect intervals cleanly in O(n), and count peak concurrency via min-heaps or sweep events.',
    type: 'pattern',
    priority: 'core',
    optional: false,
    officialRefUrl: officialAlgoMasterUrl('intervals-pattern'),
    videoIds: [],
    diagramIds: ['diagram-ch25-intervals'],
    labId: 'intervals',
    sections: [
      {
        id: 'int-intuition',
        numberLabel: '25.1',
        heading: 'Core Idea: One Sort Reduces 2D Ranges to a Linear Scan',
        paragraphs: [
          'Unsorted `[start, end]` intervals force O(n^2) pairwise overlap checks. Once you sort intervals by a single coordinate, overlapping intervals cluster together immediately, turning merging, insertion, intersection, and scheduling into clean O(n) single-pass sweeps.',
          'The single most important decision on every interval problem is **whether to sort by `start` or by `end`**. Merging, inserting, and scanning concurrency care about when intervals *begin*, so sort by `start`. Maximizing non-overlapping intervals (or minimizing removals/arrows) cares about freeing the timeline as early as possible, so sort by `end`!',
        ],
        callouts: [
          {
            kind: 'intuition',
            title: 'Two-Interval Overlap Formula',
            body: 'Two closed intervals `[a0, a1]` and `[b0, b1]` overlap if and only if `max(a0, b0) <= min(a1, b1)`. After sorting by start (`a0 <= b0`), that simplifies to `b0 <= a1`!',
          },
        ],
        diagramId: 'diagram-ch25-intervals',
      },
      {
        id: 'int-recognize',
        numberLabel: '25.2',
        heading: 'When to Recognize Interval Variants (Start Sort vs End Sort)',
        paragraphs: [
          'Match the prompt’s objective to the exact sorting order and data structure.',
        ],
        bullets: [
          'Merge Overlapping Intervals: sort by `start` ascending. If `cur[0] <= lastMerged[1]`, extend `lastMerged[1] = max(lastMerged[1], cur[1])`; else start a new interval.',
          'Insert Interval into already-sorted disjoint list: walk in O(n) without re-sorting across 3 clean phases—(1) copy intervals ending strictly before `newInterval[0]`, (2) merge all intervals with `cur[0] <= newInterval[1]`, (3) copy remaining intervals.',
          'Interval List Intersections (`A` and `B` already sorted & disjoint): emit `[max(A[i][0], B[j][0]), min(A[i][1], B[j][1])]` whenever `lo <= hi`, then advance whichever pointer ends earlier (`A[i][1] < B[j][1] ? i++ : j++`).',
          'Non-Overlapping Intervals / Minimum Arrows to Burst Balloons: sort by **`end`** ascending! Keep `prevEnd`; discard/count overlap whenever the next interval starts before `prevEnd`.',
          'Meeting Rooms II / Peak Simultaneous Concurrency: sort by `start` + keep a Min-Heap of active `end` times (`if (minHeap.peek() <= cur[0]) minHeap.poll()`), OR use a Sweep Line of `(time, +1/-1)` events!',
        ],
        table: {
          headers: ['Problem Goal', 'Sort Key', 'Overlap Test', 'Complexity'],
          rows: [
            ['Merge Intervals', '`start` ascending', '`cur[0] <= prev[1]`', 'O(n log n) / O(n)'],
            ['Insert Interval (already sorted)', 'None (already sorted)', '3-phase scan around `[newStart, newEnd]`', 'O(n) / O(n)'],
            ['Interval List Intersections', 'None (both sorted)', '`max(s1, s2) <= min(e1, e2)`', 'O(m + n) / O(1) aux'],
            ['Non-Overlapping Intervals (Max Keep)', '`end` ascending', '`cur[0] < prevEnd` (drop)', 'O(n log n) / O(1)'],
            ['Meeting Rooms II (Max Concurrent)', '`start` + Min-Heap of `end`s', '`heap.peek() <= cur[0]` frees room', 'O(n log n) / O(n)'],
          ],
        },
      },
      {
        id: 'int-trace',
        numberLabel: '25.3',
        heading: 'Worked Trace & Interactive Lab: Merging [[1,3], [2,6], [8,10], [15,18]]',
        paragraphs: [
          'Walk through Merge Intervals on `[[1,3], [2,6], [8,10], [15,18]]`, watching how `[2,6]` merges into `[1,3]` while `[8,10]` and `[15,18]` remain disjoint. Test both Classic and Unsorted Nested `[[6,8], [1,9], [2,4], [4,7]]` in the interactive Intervals Lab below.',
        ],
        workedTrace: {
          title: 'Merge Intervals on [[1,3], [2,6], [8,10], [15,18]]',
          input: 'intervals = [[1, 3], [2, 6], [8, 10], [15, 18]]',
          steps: [
            {
              step: 1,
              state: 'sorted by start; merged = [[1, 3]]',
              note: 'Seed output with the first interval [1, 3].',
            },
            {
              step: 2,
              state: 'cur = [2, 6]: 2 <= 3 (overlap!) -> merged = [[1, 6]]',
              note: 'Update end to max(3, 6) = 6; start stays 1.',
            },
            {
              step: 3,
              state: 'cur = [8, 10]: 8 > 6 (disjoint) -> merged = [[1, 6], [8, 10]]',
              note: 'No overlap; append [8, 10] as new active interval.',
            },
            {
              step: 4,
              state: 'cur = [15, 18]: 15 > 10 (disjoint) -> merged = [[1, 6], [8, 10], [15, 18]]',
              note: 'All 4 intervals processed in O(n) after O(n log n) sort.',
            },
          ],
        },
        labPresetId: 'intervals-classic',
      },
      {
        id: 'int-invariant',
        numberLabel: '25.4',
        heading: 'Why It Works (Start-Sort Merge vs End-Sort Greedy & Boundary Ties)',
        paragraphs: [
          'Why can Merge Intervals simply compare `cur[0] <= lastMerged[1]` without checking any earlier interval in `merged`? Because sorting by `start` ensures `cur[0] >= lastMerged[0] >= every earlier start`. If `cur[0] > lastMerged[1]`, then `cur` starts strictly after EVERY previous interval ended, making future overlap with earlier groups mathematically impossible!',
          'In Meeting Rooms II / Sweep Line, why must `-1` (end) events process **before** `+1` (start) events at identical timestamps? Because a meeting ending at `t = 10` (`[5, 10]`) vacates its room in time for a meeting starting at `t = 10` (`[10, 15]`). By contrast, closed point-overlap problems like Minimum Arrows to Burst Balloons consider `[1, 3]` and `[3, 5]` overlapping at point `3`, using `<=` instead of `<`.',
        ],
        callouts: [
          {
            kind: 'invariant',
            title: 'Contained Nested Intervals (`[1, 9]` and `[2, 4]`)',
            body: 'Always write `last[1] = Math.max(last[1], cur[1])` rather than blindly writing `last[1] = cur[1]`! Blind assignment shrinks `[1, 9]` down to `[1, 4]` when `[2, 4]` is completely contained inside `[1, 9]`.',
          },
        ],
        table: {
          headers: ['Boundary Comparison', 'Touching `[1, 3]` & `[3, 5]`', 'Problems Using This Rule'],
          rows: [
            ['Strict (`cur[0] < prevEnd` / heap `<=`)', 'Non-overlapping (no conflict)', 'Meeting Rooms I/II, Non-Overlapping Intervals'],
            ['Inclusive (`cur[0] <= prevEnd`)', 'Overlapping (merged or shared point)', 'Merge Intervals, Insert Interval, Min Arrows (`points[i][0] > arrowPos`)'],
          ],
        },
      },
      {
        id: 'int-pitfalls',
        numberLabel: '25.5',
        heading: 'Common Mistakes & Edge Cases',
        paragraphs: [
          'Interval solutions are short, so nearly all bugs come from wrong sort keys, shrinking ends on nested intervals, or boundary `<` vs `<=` mismatches.',
        ],
        bullets: [
          'Sorting by `start` on Non-Overlapping Intervals (`eraseOverlapIntervals`): a gigantic `[1, 100]` at the start fools a start-sorted scan unless you inspect ends; sorting by `end` solves it cleanly in one pass!',
          'Comparator overflow in Java (`(a, b) -> a[1] - b[1]`) on Minimum Number of Arrows to Burst Balloons where coordinates span `[-2^31, 2^31 - 1]`: ALWAYS use `Integer.compare(a[1], b[1])`.',
          'Forgetting `Math.max(last[1], cur[1])` on nested intervals like `[1, 9]` followed by `[2, 4]`.',
          'Advancing the wrong pointer in Interval List Intersections: advance whichever interval ends FIRST (`A[i][1] < B[j][1] ? i++ : j++`), because the later-ending interval could still intersect the next interval of the other list!',
          'Empty interval lists (`intervals.length == 0`) or single-interval inputs.',
        ],
        callouts: [
          {
            kind: 'warning',
            title: 'Balloons Coordinate Overflow Trap',
            body: 'In Minimum Arrows to Burst Balloons, inputs like `[[-2147483646, -2147483645], [2147483646, 2147483647]]` overflow `a[1] - b[1]` and invert sort order! Use `Integer.compare(a[1], b[1])`.',
          },
        ],
      },
      {
        id: 'int-code',
        numberLabel: '25.6',
        heading: 'Runnable Reference Examples (Merge, Insert, Intersection & Meeting Rooms)',
        paragraphs: [
          'Complete Java, C++, and Python templates covering Merge Intervals, O(n) 3-phase Insert Interval, Interval List Intersections, and Meeting Rooms II via Min-Heap.',
        ],
        codeBlocks: {
          java: {
            filename: 'IntervalsPatterns.java',
            note: 'Reference Java implementation using safe Integer.compare.',
            code: `import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.PriorityQueue;

public class IntervalsPatterns {
    // 1. Merge Overlapping Intervals -> O(n log n) time
    public static int[][] merge(int[][] intervals) {
        if (intervals.length <= 1) return intervals;
        Arrays.sort(intervals, (a, b) -> Integer.compare(a[0], b[0]));
        List<int[]> res = new ArrayList<>();
        res.add(intervals[0].clone());
        for (int i = 1; i < intervals.length; i++) {
            int[] last = res.get(res.size() - 1);
            if (intervals[i][0] <= last[1]) {
                last[1] = Math.max(last[1], intervals[i][1]);
            } else {
                res.add(intervals[i].clone());
            }
        }
        return res.toArray(new int[0][]);
    }

    // 2. Insert Interval into sorted disjoint list -> O(n) time
    public static int[][] insert(int[][] intervals, int[] newIv) {
        List<int[]> res = new ArrayList<>();
        int i = 0, n = intervals.length;
        while (i < n && intervals[i][1] < newIv[0]) res.add(intervals[i++]);
        int[] merged = newIv.clone();
        while (i < n && intervals[i][0] <= merged[1]) {
            merged[0] = Math.min(merged[0], intervals[i][0]);
            merged[1] = Math.max(merged[1], intervals[i][1]);
            i++;
        }
        res.add(merged);
        while (i < n) res.add(intervals[i++]);
        return res.toArray(new int[0][]);
    }

    // 3. Interval List Intersections -> O(m + n) time
    public static int[][] intervalIntersection(int[][] first, int[][] second) {
        List<int[]> res = new ArrayList<>();
        int i = 0, j = 0;
        while (i < first.length && j < second.length) {
            int lo = Math.max(first[i][0], second[j][0]);
            int hi = Math.min(first[i][1], second[j][1]);
            if (lo <= hi) res.add(new int[]{lo, hi});
            if (first[i][1] < second[j][1]) i++;
            else j++;
        }
        return res.toArray(new int[0][]);
    }

    // 4. Meeting Rooms II (Min Rooms Required) -> O(n log n) time
    public static int minMeetingRooms(int[][] intervals) {
        if (intervals.length == 0) return 0;
        Arrays.sort(intervals, (a, b) -> Integer.compare(a[0], b[0]));
        PriorityQueue<Integer> minEnds = new PriorityQueue<>();
        for (int[] iv : intervals) {
            if (!minEnds.isEmpty() && minEnds.peek() <= iv[0]) {
                minEnds.poll(); // Reuse earliest freed room
            }
            minEnds.offer(iv[1]);
        }
        return minEnds.size();
    }

    public static void main(String[] args) {
        int[][] merged = merge(new int[][]{{1, 3}, {2, 6}, {8, 10}, {15, 18}});
        System.out.println("Merged: " + Arrays.deepToString(merged));
        System.out.println("Rooms needed: " + minMeetingRooms(new int[][]{{0, 30}, {5, 10}, {15, 20}})); // 2
    }
}`,
          },
          cpp: {
            filename: 'intervals_patterns.cpp',
            note: 'Reference C++20 implementation.',
            code: `#include <algorithm>
#include <functional>
#include <queue>
#include <vector>

std::vector<std::vector<int>> mergeIntervals(std::vector<std::vector<int>> intervals) {
    if (intervals.size() <= 1) return intervals;
    std::sort(intervals.begin(), intervals.end());
    std::vector<std::vector<int>> res{intervals[0]};
    for (size_t i = 1; i < intervals.size(); ++i) {
        if (intervals[i][0] <= res.back()[1]) {
            res.back()[1] = std::max(res.back()[1], intervals[i][1]);
        } else {
            res.push_back(intervals[i]);
        }
    }
    return res;
}

int minMeetingRooms(std::vector<std::vector<int>> intervals) {
    if (intervals.empty()) return 0;
    std::sort(intervals.begin(), intervals.end());
    std::priority_queue<int, std::vector<int>, std::greater<int>> ends;
    for (const auto& iv : intervals) {
        if (!ends.empty() && ends.top() <= iv[0]) ends.pop();
        ends.push(iv[1]);
    }
    return static_cast<int>(ends.size());
}`,
          },
          python: {
            filename: 'intervals_patterns.py',
            note: 'Concise Python reference.',
            code: `import heapq

def merge_intervals(intervals: list[list[int]]) -> list[list[int]]:
    if not intervals:
        return []
    intervals.sort(key=lambda iv: iv[0])
    res = [intervals[0][:]]
    for s, e in intervals[1:]:
        if s <= res[-1][1]:
            res[-1][1] = max(res[-1][1], e)
        else:
            res.append([s, e])
    return res

def insert_interval(intervals: list[list[int]], new_iv: list[int]) -> list[list[int]]:
    res: list[list[int]] = []
    i, n = 0, len(intervals)
    while i < n and intervals[i][1] < new_iv[0]:
        res.append(intervals[i]); i += 1
    s, e = new_iv
    while i < n and intervals[i][0] <= e:
        s = min(s, intervals[i][0])
        e = max(e, intervals[i][1])
        i += 1
    res.append([s, e])
    res.extend(intervals[i:])
    return res

def min_meeting_rooms(intervals: list[list[int]]) -> int:
    intervals.sort(key=lambda iv: iv[0])
    ends: list[int] = []
    for s, e in intervals:
        if ends and ends[0] <= s:
            heapq.heapreplace(ends, e)
        else:
            heapq.heappush(ends, e)
    return len(ends)`,
          },
        },
      },
    ],
    recallQuestions: [
      {
        id: 'rc-ch25-1',
        question: 'When should you sort intervals by START time vs by END time?',
        hint: 'Contrast merging overlapping spans vs greedily packing maximum non-overlapping meetings.',
        answer: 'Sort by START when merging overlaps, inserting intervals, or counting concurrent rooms (`Meeting Rooms II`). Sort by END when greedily picking the maximum count of disjoint intervals (`Non-Overlapping Intervals`, `Min Arrows`).',
        explanation: 'Ending earlier leaves the widest possible future timeline, whereas starting earlier ensures all earlier ranges are already open.',
      },
      {
        id: 'rc-ch25-2',
        question: 'In `intervalIntersection(A, B)`, why do you increment the pointer of the interval with the SMALLER `end` coordinate?',
        hint: 'Can the earlier-ending interval intersect any later interval in the opposite list?',
        answer: 'Because the other list’s intervals are disjoint and strictly increasing, an interval ending earlier cannot overlap anything after the current opponent, whereas the later-ending interval CAN still overlap the next interval.',
        explanation: 'Advancing the earlier-ending pointer loses zero valid intersections and drives `i + j` linearly in O(m + n).',
      },
      {
        id: 'rc-ch25-3',
        question: 'In a Sweep Line event list for Meeting Rooms II, what happens if `[1, 5]` and `[5, 8]` tie at timestamp `5` and you sort `+1` (start) BEFORE `-1` (end)?',
        hint: 'Track the running room count at `t = 5`.',
        answer: 'Processing `+1` first spikes the active room count to `2` at `t = 5` before decrementing back to `1`, falsely reporting 2 rooms needed when 1 room suffices!',
        explanation: 'Sort end events (`-1`) before start events (`+1`) on timestamp ties whenever `[a, b]` and `[b, c]` do not conflict.',
      },
    ],
    revisionPoints: [
      'Sort by `start` to merge, insert, or sweep rooms; sort by `end` to maximize disjoint selections or minimize removals.',
      'When merging overlapping intervals, always update `last[1] = max(last[1], cur[1])` to handle nested intervals safely.',
      'In `Insert Interval`, run 3 clean linear phases in O(n) without re-sorting the whole array.',
      'Use `Integer.compare(a[k], b[k])` in Java comparators to prevent 32-bit subtraction overflow.',
    ],
    exerciseGroups: [],
  }),

  // ===========================================================================
  // CHAPTER 26 — LESSON 1: GREEDY ALGORITHMS
  // ===========================================================================
  defineLesson({
    id: 'dsa-ch26-greedy-algorithms',
    slug: 'greedy-algorithms',
    chapterNumber: 26,
    phaseId: '4',
    orderInChapter: 1,
    title: 'Greedy Algorithms & Proof Techniques',
    subtitle:
      'Learn when local optimal choices stay globally optimal using Exchange Arguments and Stays-Ahead proofs—and spot DP traps before writing a greedy heuristic.',
    type: 'pattern',
    priority: 'core',
    optional: false,
    officialRefUrl: officialAlgoMasterUrl('greedy-algorithms'),
    videoIds: [],
    diagramIds: ['diagram-ch26-greedy-choice'],
    labId: 'greedy',
    sections: [
      {
        id: 'greedy-intuition',
        numberLabel: '26.1',
        diagramId: 'diagram-ch26-greedy-choice',
        heading: 'Core Idea: Committing Locally Without Backtracking',
        paragraphs: [
          'A **Greedy Algorithm** constructs a global solution step by step, always committing to the choice that looks best *right now* without ever revising past decisions or exploring alternative branches. When valid, greedy solutions beat Dynamic Programming dramatically—often running in O(n) or O(n log n) time and O(1) space.',
          'However, greedy is dangerous without proof: guessing a locally tempting heuristic on the wrong problem (like picking the largest coin on `[1, 3, 4]` to make `6`) silently yields wrong answers! Two crisp proof templates protect you in interviews: **Stays Ahead** (show greedy’s reach/value at step `k` beats or ties any optimal solution at step `k`) and **Exchange Argument** (show any optimal solution differing from greedy can be transformed step-by-step into greedy without worsening its objective).',
        ],
        callouts: [
          {
            kind: 'intuition',
            title: 'Two Proof Tests Before You Trust a Greedy Idea',
            body: 'Always ask: (1) Can I swap an optimal choice for my greedy choice without breaking feasibility or hurting the score (**Exchange Argument**)? (2) Can I construct a tiny 3- or 4-element counterexample where greedy gets trapped?',
          },
        ],
      },
      {
        id: 'greedy-recognize',
        numberLabel: '26.2',
        heading: 'When to Recognize Greedy vs Dynamic Programming Traps',
        paragraphs: [
          'Knowing classic greedy families—and immediately testing counterexamples on borderline problems—separates fast optimal solutions from silent heuristic bugs.',
        ],
        bullets: [
          'Horizon / Reachability (`Jump Game I & II`): track `farthest = max(farthest, i + nums[i])`. In Jump Game II, treat each jump as a BFS layer `[0..curEnd]` and increment `jumps++` when `i == curEnd`.',
          'Circular Prefix Reset (`Gas Station`): if `totalGas >= totalCost`, a solution is guaranteed! Whenever running `tank < 0` at station `i`, EVERY start in `[start..i]` fails too—so reset `start = i + 1` and `tank = 0` in one pass.',
          'Frequency Frame / Cooldown (`Task Scheduler`): either construct idle slots around the most frequent task `(maxFreq - 1) * (n + 1) + countMaxFreq` (capped below by `tasks.length`), or simulate highest-frequency remaining tasks with a Max-Heap + cooldown queue.',
          'Two-Pass Neighbor Constraints (`Candy`): satisfy left-neighbor growth left-to-right, then take `max(candies[i], candies[i + 1] + 1)` right-to-left.',
          'Greedy vs DP Traps: **Fractional Knapsack** is greedy (sort by `value/weight`), whereas **0/1 Knapsack** requires DP (cannot split items). **Canonical Coin Change** (`[1, 5, 10, 25]`) is greedy, whereas arbitrary coins (`[1, 3, 4]`, target `6` -> greedy picks `4+1+1=3` vs optimal `3+3=2`) require DP!',
        ],
        table: {
          headers: ['Problem', 'Proof Style', 'Greedy Choice', 'Greedy vs DP Status'],
          rows: [
            ['Jump Game I / II', 'Stays Ahead', 'Maximize `farthest = max(farthest, i + nums[i])`', 'Greedy O(n), O(1) space (beats O(n^2) DP)'],
            ['Gas Station', 'Contradiction / Reset', 'Reset `start = i + 1` whenever `tank < 0`', 'Greedy O(n), O(1) space'],
            ['Activity Selection (Non-Overlapping)', 'Exchange Argument', 'Pick earliest finish time (`end` ascending)', 'Greedy O(n log n)'],
            ['Fractional vs 0/1 Knapsack', 'Ratio / Counterexample', 'Highest `val/wt` only works when divisible', 'Fractional = Greedy; 0/1 = DP'],
            ['Coin Change (`[1, 3, 4]`, `T = 6`)', 'Counterexample fails greedy', '4+1+1 (3 coins) loses to 3+3 (2 coins)', 'General Coin Change = DP'],
          ],
        },
      },
      {
        id: 'greedy-trace',
        numberLabel: '26.3',
        heading: 'Worked Trace & Interactive Lab: Jump Game Reachability',
        paragraphs: [
          'Trace the single-pass `farthest` reach invariant on `[2, 3, 1, 1, 4]` (reachable) and see where `[3, 2, 1, 0, 4]` stalls at index 4. Explore both presets interactively in the Greedy Lab below.',
        ],
        workedTrace: {
          title: 'Jump Game I Stays-Ahead Trace on [2, 3, 1, 1, 4]',
          input: 'nums = [2, 3, 1, 1, 4]',
          steps: [
            {
              step: 0,
              state: 'i=0 (jump=2): i <= farthest(0) -> farthest = max(0, 0+2) = 2',
              note: 'Index 0 reaches up to index 2.',
            },
            {
              step: 1,
              state: 'i=1 (jump=3): i <= farthest(2) -> farthest = max(2, 1+3) = 4',
              note: 'Reaching index 1 extends horizon to index 4 (the target end >= 4 -> true!).',
            },
            {
              step: 2,
              state: 'Contrast [3, 2, 1, 0, 4]: i=0..3 maintain farthest=3, then at i=4 -> 4 > farthest(3) -> false',
              note: 'At i=3, nums[3]=0 cannot expand beyond 3; i=4 exceeds farthest so return false immediately.',
            },
          ],
        },
        labPresetId: 'jump-reachable',
      },
      {
        id: 'greedy-invariant',
        numberLabel: '26.4',
        heading: 'Why It Works (Exchange Argument & Stays-Ahead Proofs)',
        paragraphs: [
          '**Stays-Ahead Proof (Jump Game II)**: Define `reach[k]` as the maximum array index reachable using `k` jumps. At `k = 0`, `reach[0] = 0`. Suppose by induction that greedy achieves the true maximum `reach[k]` after `k` jumps; then scanning all indices in `(reach[k-1], reach[k]]` and taking `max(i + nums[i])` defines the exact furthest possible index `reach[k+1]` achievable in `k + 1` jumps. Thus greedy stays ahead of (or tied with) EVERY possible jump sequence at every jump count!',
          '**Exchange Argument (Gas Station & Earliest-Finish Scheduling)**: In Activity Selection, take any optimal schedule `OPT` sorted by end time and compare its first interval `opt_1` with greedy’s earliest-ending interval `g_1`. Since `g_1.end <= opt_1.end`, replacing `opt_1` with `g_1` leaves the exact same total count AND cannot conflict with `opt_2`, because `g_1.end <= opt_1.end <= opt_2.start`. Repeating this swap transforms `OPT` into `Greedy` without losing a single interval!',
        ],
        callouts: [
          {
            kind: 'invariant',
            title: 'Why Gas Station Never Needs to Re-Check `[start + 1 .. i]`',
            body: 'If starting at `start` keeps `tank >= 0` through `i - 1` and finally dips `< 0` at `i`, then arriving at ANY intermediate station `m` in `(start, i]` from `start` carried `tank >= 0`. Starting fresh at `m` with `tank = 0` starts with EVEN LESS gas, so it MUST also fail at or before `i`!',
          },
        ],
        table: {
          headers: ['Proof Technique', 'How It Works', 'Best Suited For'],
          rows: [
            ['Stays Ahead', 'Show greedy’s progress metric after step `k` >= any valid solution’s step `k`', 'Jump Game I/II, Candy, Furthest Building'],
            ['Exchange Argument', 'Show swapping `OPT`’s discordant pick for greedy’s keeps feasibility and score', 'Activity Selection, Task Scheduler, Huffman Coding'],
            ['Contradiction / Prefix Cut', 'Show any intermediate start fails whenever `prefix < 0`', 'Gas Station, Partition Labels'],
          ],
        },
      },
      {
        id: 'greedy-pitfalls',
        numberLabel: '26.5',
        heading: 'Common Mistakes & Edge Cases',
        paragraphs: [
          'The biggest greedy bug is applying greedy where it is false—the second biggest is mishandling zero-length jumps, negative totals, or task-scheduler lower bounds.',
        ],
        bullets: [
          'Assuming greedy works without checking a 4-element counterexample (e.g., Coin Change `[1, 3, 4]` for `6`, House Robber `[2, 7, 9, 3, 1]` or `[10, 11, 10]`!).',
          'In Jump Game II, looping up to `nums.length - 1` (`i < nums.length`) triggers an extra jump on the final index if `curEnd == nums.length - 1`! Stop the loop at `i < nums.length - 1`.',
          'In Task Scheduler, returning `(maxFreq - 1) * (n + 1) + countMax` directly without `Math.max(tasks.length, ...)`: when many distinct tasks fill every idle slot, total time equals `tasks.length`!',
          'In Gas Station, returning `start` without verifying `totalTank >= 0` across the entire array.',
          'Single-element inputs in Jump Game (`[0]` requires `0` jumps and IS already at the end -> `true` / `0` jumps!).',
        ],
        callouts: [
          {
            kind: 'warning',
            title: 'Stop Jump Game II at `nums.length - 1`',
            body: 'Once `i` reaches `nums.length - 1`, you have ALREADY arrived at the last index—you do not jump from the destination! Loop `for (int i = 0; i < nums.length - 1; i++)`.',
          },
        ],
      },
      {
        id: 'greedy-code',
        numberLabel: '26.6',
        heading: 'Runnable Reference Examples (Jump Game I/II, Gas Station & Task Scheduler)',
        paragraphs: [
          'Complete Java, C++, and Python templates for Jump Game I, Jump Game II (BFS-horizon), Gas Station, and Task Scheduler.',
        ],
        codeBlocks: {
          java: {
            filename: 'GreedyPatterns.java',
            note: 'Reference Java implementation.',
            code: `public class GreedyPatterns {
    // 1. Jump Game I -> O(n) time, O(1) space
    public static boolean canJump(int[] nums) {
        int farthest = 0;
        for (int i = 0; i < nums.length; i++) {
            if (i > farthest) return false;
            farthest = Math.max(farthest, i + nums[i]);
            if (farthest >= nums.length - 1) return true;
        }
        return true;
    }

    // 2. Jump Game II (minimum jumps to reach last index) -> O(n) time, O(1) space
    public static int minJumps(int[] nums) {
        int jumps = 0, curEnd = 0, farthest = 0;
        for (int i = 0; i < nums.length - 1; i++) {
            farthest = Math.max(farthest, i + nums[i]);
            if (i == curEnd) {
                jumps++;
                curEnd = farthest;
            }
        }
        return jumps;
    }

    // 3. Gas Station -> O(n) time, O(1) space
    public static int canCompleteCircuit(int[] gas, int[] cost) {
        int totalTank = 0, curTank = 0, start = 0;
        for (int i = 0; i < gas.length; i++) {
            int diff = gas[i] - cost[i];
            totalTank += diff;
            curTank += diff;
            if (curTank < 0) {
                start = i + 1;
                curTank = 0;
            }
        }
        return totalTank >= 0 ? start : -1;
    }

    // 4. Task Scheduler -> O(N) time, O(1) space (26 letters)
    public static int leastInterval(char[] tasks, int n) {
        int[] freq = new int[26];
        int maxFreq = 0, maxCount = 0;
        for (char t : tasks) maxFreq = Math.max(maxFreq, ++freq[t - 'A']);
        for (int f : freq) if (f == maxFreq) maxCount++;
        int frameMin = (maxFreq - 1) * (n + 1) + maxCount;
        return Math.max(tasks.length, frameMin);
    }

    public static void main(String[] args) {
        System.out.println("canJump [2,3,1,1,4]: " + canJump(new int[]{2, 3, 1, 1, 4})); // true
        System.out.println("minJumps [2,3,1,1,4]: " + minJumps(new int[]{2, 3, 1, 1, 4})); // 2
        System.out.println("canJump [3,2,1,0,4]: " + canJump(new int[]{3, 2, 1, 0, 4})); // false
    }
}`,
          },
          cpp: {
            filename: 'greedy_patterns.cpp',
            note: 'Reference C++20 implementation.',
            code: `#include <algorithm>
#include <array>
#include <vector>

bool canJump(const std::vector<int>& nums) {
    int farthest = 0;
    for (int i = 0; i < static_cast<int>(nums.size()); ++i) {
        if (i > farthest) return false;
        farthest = std::max(farthest, i + nums[i]);
    }
    return true;
}

int minJumps(const std::vector<int>& nums) {
    int jumps = 0, curEnd = 0, farthest = 0;
    for (int i = 0; i + 1 < static_cast<int>(nums.size()); ++i) {
        farthest = std::max(farthest, i + nums[i]);
        if (i == curEnd) {
            ++jumps;
            curEnd = farthest;
        }
    }
    return jumps;
}

int canCompleteCircuit(const std::vector<int>& gas, const std::vector<int>& cost) {
    int total = 0, cur = 0, start = 0;
    for (int i = 0; i < static_cast<int>(gas.size()); ++i) {
        int diff = gas[i] - cost[i];
        total += diff;
        cur += diff;
        if (cur < 0) { start = i + 1; cur = 0; }
    }
    return total >= 0 ? start : -1;
}`,
          },
          python: {
            filename: 'greedy_patterns.py',
            note: 'Concise Python reference.',
            code: `from collections import Counter

def can_jump(nums: list[int]) -> bool:
    farthest = 0
    for i, jump in enumerate(nums):
        if i > farthest:
            return False
        farthest = max(farthest, i + jump)
    return True

def min_jumps(nums: list[int]) -> int:
    jumps = cur_end = farthest = 0
    for i in range(len(nums) - 1):
        farthest = max(farthest, i + nums[i])
        if i == cur_end:
            jumps += 1
            cur_end = farthest
    return jumps

def can_complete_circuit(gas: list[int], cost: list[int]) -> int:
    total = cur = start = 0
    for i, (g, c) in enumerate(zip(gas, cost)):
        diff = g - c
        total += diff
        cur += diff
        if cur < 0:
            start = i + 1
            cur = 0
    return start if total >= 0 else -1

def least_interval(tasks: list[str], n: int) -> int:
    counts = Counter(tasks)
    max_freq = max(counts.values())
    max_count = sum(1 for v in counts.values() if v == max_freq)
    return max(len(tasks), (max_freq - 1) * (n + 1) + max_count)`,
          },
        },
      },
    ],
    recallQuestions: [
      {
        id: 'rc-ch26-1',
        question: 'In Gas Station, if running `curTank` goes negative at index `i` starting from `start`, why is it safe to jump `start = i + 1` instead of trying `start + 1`?',
        hint: 'Consider how much fuel you had when entering any station `m` strictly between `start` and `i`.',
        answer: 'Because starting at `start` had `tank >= 0` upon arriving at `m`, starting fresh at `m` with `tank = 0` starts with no more fuel than before—so it must also drop negative at or before `i`.',
        explanation: 'Combining that elimination argument with `totalTank >= 0` proves a single pass identifies the unique valid start.',
      },
      {
        id: 'rc-ch26-2',
        question: 'Give a minimal counterexample proving greedy fails for general Coin Change.',
        hint: 'Try coins `[1, 3, 4]` and target `6`.',
        answer: 'With coins `[1, 3, 4]` and target `6`, greedy picks `4 + 1 + 1` (3 coins), whereas optimal Dynamic Programming picks `3 + 3` (2 coins).',
        explanation: 'Non-canonical coin systems lack the greedy choice property, requiring DP over subproblem targets `0..amount`.',
      },
      {
        id: 'rc-ch26-3',
        question: 'Why does `leastInterval` in Task Scheduler take `Math.max(tasks.length, (maxFreq - 1) * (n + 1) + maxCount)`?',
        hint: 'What happens when there are more distinct tasks than `n + 1` slots per row?',
        answer: 'When enough varied tasks exist to fill all cooldown gaps (and spill extra tasks into wider frames), zero idle slots remain and total execution time equals `tasks.length`.',
        explanation: 'The formula `(maxFreq - 1) * (n + 1) + maxCount` assumes idle gaps exist, so capping below by `tasks.length` handles overflow seamlessly.',
      },
    ],
    revisionPoints: [
      'Prove greedy picks before coding using either Stays-Ahead (Jump Game) or Exchange Arguments (Earliest Finish Time).',
      'Test a small 3–4 element counterexample early to catch DP traps (0/1 Knapsack, non-canonical Coin Change, House Robber).',
      'Jump Game II updates `farthest` through `[0..n-2]` and increments `jumps` when `i == curEnd`.',
      'Gas Station checks `totalTank >= 0` globally while resetting `start = i + 1` whenever `curTank < 0`.',
    ],
    exerciseGroups: [],
  }),

  // ===========================================================================
  // CHAPTER 27 — LESSON 1: DATA STRUCTURE DESIGN
  // ===========================================================================
  defineLesson({
    id: 'dsa-ch27-data-structure-design',
    slug: 'data-structure-design',
    chapterNumber: 27,
    phaseId: '4',
    orderInChapter: 1,
    title: 'Custom Data Structure Design (LRU, LFU, RandomizedSet, TimeMap)',
    subtitle:
      'Compose hash maps, sentinel doubly-linked lists, frequency buckets, swap-with-last arrays, and binary-searched histories to achieve O(1) or O(log n) operations.',
    type: 'pattern',
    priority: 'core',
    optional: false,
    officialRefUrl: officialAlgoMasterUrl('data-structure-design'),
    videoIds: [],
    diagramIds: ['diagram-ch27-lru-cache'],
    labId: 'lru-design',
    sections: [
      {
        id: 'dsd-intuition',
        numberLabel: '27.1',
        heading: 'Core Idea: Compose Complementary Structures Where One Alone Falls Short',
        paragraphs: [
          'Data structure design questions rarely invent exotic trees from scratch—instead they ask for **simultaneous speed guarantees** that no single built-in container satisfies alone. A `HashMap` finds keys in O(1) but tracks zero recency or frequency order; a doubly linked list splices and evicts in O(1) given a node pointer but needs O(n) scanning to find a key; an `ArrayList` picks a uniformly random index in O(1) but takes O(n) to remove from the middle.',
          'The secret is **pointer/index coupling**: let a `HashMap` store the exact memory handle (`Node` reference or array index) into a second order-maintaining container so BOTH lookup and structural update happen in O(1).',
        ],
        callouts: [
          {
            kind: 'intuition',
            title: 'Match Each Requirement to Its Primitive',
            body: 'O(1) key lookup -> `HashMap`. O(1) reorder / eviction of a known item -> Doubly Linked List with dummy `HEAD`/`TAIL`. O(1) frequency tracking -> `HashMap<freq, DoublyLinkedList>` + `minFreq`. O(1) uniform `getRandom` -> `ArrayList` + swap-with-last removal.',
          },
        ],
        diagramId: 'diagram-ch27-lru-cache',
      },
      {
        id: 'dsd-recognize',
        numberLabel: '27.2',
        heading: 'When to Recognize Classic Design Blueprints',
        paragraphs: [
          'Every design prompt spells out its required method signatures and latency target—map each method to the composite data structure invariant.',
        ],
        bullets: [
          'LRU Cache (`get`, `put` in O(1)): `HashMap<Integer, Node>` + Doubly Linked List with dummy `HEAD` (MRU) and dummy `TAIL` (LRU). Write two private helpers: `remove(node)` and `insertAfterHead(node)`.',
          'LFU Cache (`get`, `put` in O(1)): `HashMap<Integer, Node>` + `HashMap<Integer, DLList>` + `minFreq`. Promoting a node moves it from `freq` list to `freq + 1` list; if the emptied list had `freq == minFreq`, increment `minFreq++`. Insertions always set `minFreq = 1`!',
          'Insert Delete GetRandom O(1) (`RandomizedSet`): `List<Integer> vals` + `HashMap<Integer, Integer> valToIdx`. On `remove(val)`, overwrite `vals[idx]` with `lastVal`, update `valToIdx.put(lastVal, idx)`, then pop the tail in O(1)!',
          'Time-Based Key-Value Store (`TimeMap`): `HashMap<String, List<Pair<Integer, String>>>`. Because timestamps for `set()` arrive strictly increasing, the list is automatically sorted—making `get(key, timestamp)` a pure upper-bound binary search in O(log n)!',
        ],
        table: {
          headers: ['Data Structure', 'Composition', 'Operation Complexities', 'Critical Invariant'],
          rows: [
            ['LRU Cache', 'HashMap + Dummy-Sentinel DLL', 'get: O(1), put: O(1)', 'Always store `key` inside `Node` so tail eviction can delete `map.remove(lru.key)`'],
            ['LFU Cache', 'Node Map + `freq -> DLL` Map + `minFreq`', 'get: O(1), put: O(1)', 'Evict from `freqMap[minFreq]` tail; set `minFreq = 1` ONLY on brand-new key'],
            ['RandomizedSet', 'Dynamic Array + `val -> idx` Map', 'insert/remove/getRandom: O(1)', 'Check `idx != lastIdx` (or update map BEFORE removing) when swapping with last'],
            ['TimeMap', 'HashMap + Sorted Version List', 'set: O(1), get: O(log V)', 'Binary search largest `ts <= queryTimestamp`'],
          ],
        },
      },
      {
        id: 'dsd-trace',
        numberLabel: '27.3',
        heading: 'Worked Trace & Interactive Lab: LRU Cache (Capacity = 2)',
        paragraphs: [
          'Trace `put(1,1)`, `put(2,2)`, `get(1)`, and `put(3,3)` on an LRU Cache of capacity 2, tracking both the HashMap entries and the Doubly Linked List ordered from MRU (`HEAD.next`) to LRU (`TAIL.prev`). Experiment live with both standard eviction and update-miss presets in the interactive LRU Design Lab below.',
        ],
        workedTrace: {
          title: 'LRU Cache (capacity = 2) Operations',
          input: 'capacity = 2, ops = [put(1,1), put(2,2), get(1), put(3,3)]',
          steps: [
            {
              step: 1,
              state: 'put(1, 1): DLL = [1:1], map = {1 -> Node(1)}',
              note: 'Insert new node at HEAD.next; size = 1 <= 2.',
            },
            {
              step: 2,
              state: 'put(2, 2): DLL = [2:2 <-> 1:1], map = {1 -> Node(1), 2 -> Node(2)}',
              note: '2 becomes MRU at front; 1 shifts toward LRU tail.',
            },
            {
              step: 3,
              state: 'get(1) -> 1: remove Node(1), insert at front -> DLL = [1:1 <-> 2:2]',
              note: 'Accessing 1 promotes it back to MRU, pushing 2 into the LRU slot!',
            },
            {
              step: 4,
              state: 'put(3, 3): cap exceeded -> evict TAIL.prev (key 2), remove 2 from map, insert 3 at front -> DLL = [3:3 <-> 1:1]',
              note: 'Node(2) is unlinked and removed from map in O(1); cache retains {3, 1}.',
            },
          ],
        },
        labPresetId: 'lru-eviction',
      },
      {
        id: 'dsd-invariant',
        numberLabel: '27.4',
        heading: 'Why It Works (Sentinel Boundary Elimination & Coupled State Proofs)',
        paragraphs: [
          'Why do dummy `HEAD` and `TAIL` sentinels make LRU Cache doubly-linked-list manipulation 100% bug-free? Without sentinels, `remove(node)` and `addFirst(node)` must branch across 4 special cases (`empty list`, `single node`, `removing head`, `removing tail`). With dummy sentinels permanently flanking every real node, every real node ALWAYS has non-null `node.prev` and `node.next`—turning `remove(node)` into two unconditional assignments (`node.prev.next = node.next; node.next.prev = node.prev;`)!',
          'In `RandomizedSet`, swapping the element to remove (`idx`) with the final element (`lastVal`) works in O(1) because `ArrayList` only shifts items when deleting from the middle; deleting from the tail (`remove(size - 1)`) is O(1). Updating `valToIdx.put(lastVal, idx)` BEFORE `valToIdx.remove(val)` handles the `idx == lastIdx` edge case cleanly with zero extra `if` branches!',
        ],
        callouts: [
          {
            kind: 'invariant',
            title: 'Store Both `key` and `val` in Every Cache Node',
            body: 'A `HashMap` maps `key -> Node`, NOT `Node -> key`. When capacity overflows and you pick `lru = tail.prev` in O(1), you NEED `lru.key` stored inside the node itself so you can call `map.remove(lru.key)`!',
          },
        ],
        table: {
          headers: ['Design Detail', 'Fragile Approach', 'Clean Production Invariant'],
          rows: [
            ['LRU List Boundaries', 'Nullable `head`/`tail` with 4 edge branches', 'Permanent dummy `HEAD <-> ... <-> TAIL` sentinels'],
            ['LRU Capacity Eviction Order', 'Inserting new node BEFORE evicting when `size == cap`', 'Evict `tail.prev` when `size > cap` (or before insert if `size == cap`), never evict on key UPDATE'],
            ['RandomizedSet Single-Element Remove', '`swap` then `map.remove(val)` blindly in wrong order', 'Write `vals[idx] = last; map.put(last, idx); vals.pop(); map.remove(val)`'],
          ],
        },
      },
      {
        id: 'dsd-pitfalls',
        numberLabel: '27.5',
        heading: 'Common Mistakes & Edge Cases',
        paragraphs: [
          'Design problems fail most often on update-vs-insert capacity accounting, stale map keys, or removing the single remaining item.',
        ],
        bullets: [
          'Evicting when UPDATING an existing key in `LRUCache.put(key, val)`: if `key` already exists in the map, update `node.val`, move to head, and return—do NOT increase size or evict!',
          'In `LFUCache`, forgetting to check `capacity == 0` on `put` (must immediately return without inserting) or forgetting to update `minFreq = 1` ONLY when inserting a brand-new key (not on `get` or update!).',
          'In `RandomizedSet.remove`, updating `map.put(lastVal, idx)` AFTER `map.remove(val)` fails if `val == lastVal`: removing `val` after `put` deletes it properly, whereas doing `remove` first followed by `put(lastVal, idx)` leaves a ghost deleted key in the map!',
          'In `TimeMap`, handling queries whose `timestamp` is strictly smaller than ALL recorded timestamps (must return `""`).',
          'Forgetting to decrement `list.size` or clean empty frequency buckets in LFU when moving a node out.',
        ],
        callouts: [
          {
            kind: 'warning',
            title: 'Order Matters When Removing the Last Element in RandomizedSet',
            body: 'If `vals = [42]` and you call `remove(42)`, `lastVal` equals `42`. Always write `map.put(lastVal, idx)` FIRST, then `map.remove(val)` and `vals.remove(vals.size() - 1)` LAST so `42` never lingers in `map`!',
          },
        ],
      },
      {
        id: 'dsd-code',
        numberLabel: '27.6',
        heading: 'Runnable Reference Examples (LRU Cache, RandomizedSet & TimeMap)',
        paragraphs: [
          'Complete Java, C++, and Python implementations for an explicit sentinel-DLL LRU Cache (without relying on `LinkedHashMap`), an O(1) `RandomizedSet`, and an O(log V) binary-searched `TimeMap`.',
        ],
        codeBlocks: {
          java: {
            filename: 'DataStructureDesignPatterns.java',
            note: 'Reference Java implementation for LRUCache, RandomizedSet, and TimeMap.',
            code: `import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Random;

public class DataStructureDesignPatterns {
    // 1. LRU Cache (HashMap + Sentinel Doubly Linked List) -> O(1) get & put
    static class LRUCache {
        private static class Node {
            int key, val;
            Node prev, next;
            Node(int key, int val) { this.key = key; this.val = val; }
        }

        private final int capacity;
        private final Map<Integer, Node> map = new HashMap<>();
        private final Node head = new Node(0, 0), tail = new Node(0, 0);

        public LRUCache(int capacity) {
            this.capacity = capacity;
            head.next = tail;
            tail.prev = head;
        }

        public int get(int key) {
            Node node = map.get(key);
            if (node == null) return -1;
            remove(node);
            insertFront(node);
            return node.val;
        }

        public void put(int key, int value) {
            Node existing = map.get(key);
            if (existing != null) {
                existing.val = value;
                remove(existing);
                insertFront(existing);
                return;
            }
            if (capacity <= 0) return;
            if (map.size() == capacity) {
                Node lru = tail.prev;
                remove(lru);
                map.remove(lru.key);
            }
            Node fresh = new Node(key, value);
            map.put(key, fresh);
            insertFront(fresh);
        }

        private void remove(Node node) {
            node.prev.next = node.next;
            node.next.prev = node.prev;
        }

        private void insertFront(Node node) {
            node.next = head.next;
            node.prev = head;
            head.next.prev = node;
            head.next = node;
        }
    }

    // 2. RandomizedSet -> O(1) insert, remove, getRandom
    static class RandomizedSet {
        private final List<Integer> vals = new ArrayList<>();
        private final Map<Integer, Integer> idxMap = new HashMap<>();
        private final Random rng = new Random();

        public boolean insert(int val) {
            if (idxMap.containsKey(val)) return false;
            idxMap.put(val, vals.size());
            vals.add(val);
            return true;
        }

        public boolean remove(int val) {
            Integer idx = idxMap.get(val);
            if (idx == null) return false;
            int lastIdx = vals.size() - 1;
            int lastVal = vals.get(lastIdx);
            vals.set(idx, lastVal);
            idxMap.put(lastVal, idx);
            vals.remove(lastIdx);
            idxMap.remove(val);
            return true;
        }

        public int getRandom() {
            return vals.get(rng.nextInt(vals.size()));
        }
    }

    // 3. Time-Based Key-Value Store -> O(1) set, O(log V) get
    static class TimeMap {
        private record Entry(int ts, String val) {}
        private final Map<String, List<Entry>> store = new HashMap<>();

        public void set(String key, String value, int timestamp) {
            store.computeIfAbsent(key, k -> new ArrayList<>()).add(new Entry(timestamp, value));
        }

        public String get(String key, int timestamp) {
            List<Entry> list = store.get(key);
            if (list == null) return "";
            int lo = 0, hi = list.size() - 1, ans = -1;
            while (lo <= hi) {
                int mid = lo + (hi - lo) / 2;
                if (list.get(mid).ts() <= timestamp) {
                    ans = mid;
                    lo = mid + 1;
                } else {
                    hi = mid - 1;
                }
            }
            return ans == -1 ? "" : list.get(ans).val();
        }
    }

    public static void main(String[] args) {
        LRUCache lru = new LRUCache(2);
        lru.put(1, 1);
        lru.put(2, 2);
        System.out.println("get(1): " + lru.get(1)); // 1
        lru.put(3, 3); // evicts key 2
        System.out.println("get(2): " + lru.get(2)); // -1
    }
}`,
          },
          cpp: {
            filename: 'data_structure_design.cpp',
            note: 'Reference C++20 implementation using std::list splice for clean O(1) LRU.',
            code: `#include <list>
#include <string>
#include <unordered_map>
#include <utility>
#include <vector>

class LRUCache {
    int cap;
    std::list<std::pair<int, int>> dll;
    std::unordered_map<int, std::list<std::pair<int, int>>::iterator> map;
public:
    explicit LRUCache(int capacity) : cap(capacity) {}

    int get(int key) {
        auto it = map.find(key);
        if (it == map.end()) return -1;
        dll.splice(dll.begin(), dll, it->second);
        return it->second->second;
    }

    void put(int key, int value) {
        auto it = map.find(key);
        if (it != map.end()) {
            it->second->second = value;
            dll.splice(dll.begin(), dll, it->second);
            return;
        }
        if (cap <= 0) return;
        if (static_cast<int>(map.size()) == cap) {
            map.erase(dll.back().first);
            dll.pop_back();
        }
        dll.emplace_front(key, value);
        map[key] = dll.begin();
    }
};

class RandomizedSet {
    std::vector<int> vals;
    std::unordered_map<int, int> idxMap;
public:
    bool insert(int val) {
        if (idxMap.count(val)) return false;
        idxMap[val] = static_cast<int>(vals.size());
        vals.push_back(val);
        return true;
    }
    bool remove(int val) {
        auto it = idxMap.find(val);
        if (it == idxMap.end()) return false;
        int idx = it->second;
        int lastVal = vals.back();
        vals[idx] = lastVal;
        idxMap[lastVal] = idx;
        vals.pop_back();
        idxMap.erase(it);
        return true;
    }
};`,
          },
          python: {
            filename: 'data_structure_design.py',
            note: 'Concise Python reference with explicit DLL (or OrderedDict) and bisect_right.',
            code: `from bisect import bisect_right
import random

class _Node:
    def __init__(self, key: int = 0, val: int = 0) -> None:
        self.key = key
        self.val = val
        self.prev: _Node | None = None
        self.next: _Node | None = None

class LRUCache:
    def __init__(self, capacity: int) -> None:
        self.cap = capacity
        self.map: dict[int, _Node] = {}
        self.head = _Node()
        self.tail = _Node()
        self.head.next = self.tail
        self.tail.prev = self.head

    def _remove(self, node: _Node) -> None:
        assert node.prev and node.next
        node.prev.next = node.next
        node.next.prev = node.prev

    def _insert_front(self, node: _Node) -> None:
        assert self.head.next
        node.next = self.head.next
        node.prev = self.head
        self.head.next.prev = node
        self.head.next = node

    def get(self, key: int) -> int:
        if key not in self.map:
            return -1
        node = self.map[key]
        self._remove(node)
        self._insert_front(node)
        return node.val

    def put(self, key: int, value: int) -> None:
        if key in self.map:
            node = self.map[key]
            node.val = value
            self._remove(node)
            self._insert_front(node)
            return
        if self.cap <= 0:
            return
        if len(self.map) == self.cap:
            assert self.tail.prev
            lru = self.tail.prev
            self._remove(lru)
            del self.map[lru.key]
        fresh = _Node(key, value)
        self.map[key] = fresh
        self._insert_front(fresh)

class RandomizedSet:
    def __init__(self) -> None:
        self.vals: list[int] = []
        self.idx_map: dict[int, int] = {}

    def insert(self, val: int) -> bool:
        if val in self.idx_map:
            return False
        self.idx_map[val] = len(self.vals)
        self.vals.append(val)
        return True

    def remove(self, val: int) -> bool:
        if val not in self.idx_map:
            return False
        idx = self.idx_map[val]
        last_val = self.vals[-1]
        self.vals[idx] = last_val
        self.idx_map[last_val] = idx
        self.vals.pop()
        del self.idx_map[val]
        return True

    def get_random(self) -> int:
        return random.choice(self.vals)

class TimeMap:
    def __init__(self) -> None:
        self.store: dict[str, list[tuple[int, str]]] = {}

    def set(self, key: str, value: str, timestamp: int) -> None:
        self.store.setdefault(key, []).append((timestamp, value))

    def get(self, key: str, timestamp: int) -> str:
        arr = self.store.get(key)
        if not arr:
            return ""
        idx = bisect_right(arr, (timestamp, chr(127))) - 1
        return arr[idx][1] if idx >= 0 else ""`,
          },
        },
      },
    ],
    recallQuestions: [
      {
        id: 'rc-ch27-1',
        question: 'In `LRUCache`, why must every doubly-linked-list node store its `key` in addition to `val`?',
        hint: 'What happens during capacity eviction when removing `tail.prev`?',
        answer: 'Because when capacity overflows, you locate the LRU node via `tail.prev` in O(1) and need `lru.key` to delete the corresponding entry from `HashMap` in O(1).',
        explanation: 'Without `node.key`, finding which HashMap key pointed to `tail.prev` would require an O(n) map scan.',
      },
      {
        id: 'rc-ch27-2',
        question: 'In `LFUCache`, when a node at `freq` is accessed and moved to `freq + 1`, when does `minFreq` increase?',
        hint: 'Think about the list that the node just LEFT.',
        answer: 'Increment `minFreq++` if and only if `freq == minFreq` AND the doubly linked list for `freq` just became empty after removing the node.',
        explanation: 'Otherwise another node still exists at `minFreq`, so `minFreq` stays unchanged.',
      },
      {
        id: 'rc-ch27-3',
        question: 'Why does `RandomizedSet.remove(val)` swap `val` with `vals[lastIdx]` instead of deleting `vals[idx]` directly?',
        hint: 'What is the time complexity of `ArrayList.remove(idx)` / `list.pop(idx)` in the middle of a dynamic array?',
        answer: 'Removing from the middle of a dynamic array shifts all trailing elements left in O(n), whereas overwriting `vals[idx]` with `vals[lastIdx]` and popping the tail runs in O(1).',
        explanation: 'Updating `idxMap` for `lastVal` before removing `val` preserves O(1) swap-and-pop even on single-element removals.',
      },
    ],
    revisionPoints: [
      'Combine `HashMap` (O(1) key lookup) with an auxiliary ordering container when one structure alone cannot meet all constraints.',
      'Use dummy `HEAD` and `TAIL` sentinels in doubly linked lists so `remove(node)` and `insertFront(node)` need zero null-checks.',
      'In LFU Cache, maintain `freq -> DoublyLinkedList` buckets plus `minFreq` (`minFreq++` when `minFreq` empties, `minFreq = 1` on new keys).',
      'Use swap-with-last in `RandomizedSet` (`map.put(last, idx)` BEFORE `map.remove(val)`) and binary search in `TimeMap`.',
    ],
    exerciseGroups: [],
  }),
];

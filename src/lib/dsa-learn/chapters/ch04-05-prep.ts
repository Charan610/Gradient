import { defineLesson, officialAlgoMasterUrl } from '../curriculum-helpers';
import type { DsaLearnLesson } from '../manifest-schema';

/**
 * Phase 0.5 (Optional): Chapter 04 Single-Language Refresher Hub &
 * Chapter 05 Beginner Practice Path (65 warmups across 3 lessons).
 */
export const CH04_05_LESSONS: readonly DsaLearnLesson[] = [
  // ===========================================================================
  // CHAPTER 04: Language Refresher (Pick One Language — 7 Language Hub)
  // ===========================================================================
  defineLesson({
    id: 'dsa-ch04-language-refresher',
    slug: 'language-refresher',
    chapterNumber: 4,
    phaseId: '0.5',
    orderInChapter: 1,
    title: 'Language Refresher (Pick One Primary Language)',
    subtitle:
      'Optional single-language refresher across Java (default), Python, C++, C#, Go, JavaScript, and TypeScript—highlighting syntax traps, collection mappings, and interview idioms.',
    type: 'language_hub',
    priority: 'optional',
    optional: true,
    officialRefUrl: officialAlgoMasterUrl('language-refresher'),
    videoIds: [],
    diagramIds: ['diagram-ch04-language-map'],
    languageOptions: [
      {
        id: 'java',
        label: 'Java',
        summary:
          'Gradient’s default reference language: strongly typed, predictable performance, rich standard collections (`HashMap`, `ArrayDeque`, `PriorityQueue`), and ubiquitous in industry backend interviews.',
        syntaxNotes: [
          'Compare strings and boxed objects (`Integer`, `String`) with `.equals()`, never `==` (small `Integer` values `-128..127` are cached, silently hiding bugs until numbers exceed `127`).',
          'Use `StringBuilder` inside loops; `s += ch` allocates a brand new `String` on every iteration and turns `O(n)` string building into `O(n^2)`.',
          'Cast sums or multiplications to `(long)` BEFORE operating when `n <= 10^5` and element magnitudes reach `10^9` (`long sum = (long) a + b;`).',
          'Prefer `ArrayDeque<T>` over legacy `Stack<T>` (which extends synchronized `Vector`) and `LinkedList<T>` (high object-pointer overhead).',
          'Pass `(a, b) -> Integer.compare(a, b)` in custom comparators instead of `a - b` to prevent integer subtraction overflow on `Integer.MIN_VALUE` vs positive integers.',
        ],
        collectionsCheatSheet: [
          'Map: `Map<K, V> map = new HashMap<>()` (`TreeMap` for sorted keys; `getOrDefault`, `computeIfAbsent`)',
          'Set: `Set<K> set = new HashSet<>()` (`TreeSet` for ordered predecessor/successor `floor`/`ceiling`)',
          'Deque (Stack & Queue): `Deque<T> dq = new ArrayDeque<>()` (`push`/`pop` or `offerLast`/`pollFirst`)',
          'PriorityQueue (Min-Heap): `PriorityQueue<Integer> pq = new PriorityQueue<>()` (pass `Collections.reverseOrder()` for max-heap)',
          'Dynamic Array & Sort: `List<Integer> list = new ArrayList<>()`, `Collections.sort(list)` / `Arrays.sort(arr)`',
        ],
        code: `import java.util.*;

public class WordFrequencySorter {
    public static List<Map.Entry<String, Integer>> topWords(String[] words) {
        Map<String, Integer> freq = new HashMap<>();
        for (String w : words) {
            freq.put(w, freq.getOrDefault(w, 0) + 1);
        }
        List<Map.Entry<String, Integer>> entries = new ArrayList<>(freq.entrySet());
        entries.sort((a, b) -> {
            int cmp = Integer.compare(b.getValue(), a.getValue());
            return cmp != 0 ? cmp : a.getKey().compareTo(b.getKey());
        });
        return entries;
    }

    public static void main(String[] args) {
        String[] sample = {"tree", "heap", "tree", "graph", "heap", "array"};
        System.out.println(topWords(sample)); // [heap=2, tree=2, array=1, graph=1]
    }
}`,
        complexityNote:
          'Counting takes O(n) expected time; sorting `u` unique keys takes O(u log u) time and O(u) auxiliary space.',
      },
      {
        id: 'python',
        label: 'Python',
        summary:
          'Concise, expressive syntax with arbitrary-precision integers (no signed overflow!) and batteries-included `collections`, ideal when maximizing logic speed in 45-minute interviews.',
        syntaxNotes: [
          'Never build 2D grids with `[[0] * cols] * rows`—every row shares the exact same list reference! Always write `[[0] * cols for _ in range(rows)]`.',
          'Use `collections.deque` for O(1) `popleft()` queues; calling `list.pop(0)` shifts every element in O(n) and silently degrades BFS.',
          'Remember `heapq` only implements a MIN-heap: push negated values `(-priority, item)` (or custom wrapper) when you need a max-heap.',
          'Python’s default recursion limit is ~1,000 frames (`sys.getrecursionlimit()`). Convert deep linear recursion to iterative loops or call `sys.setrecursionlimit` cautiously.',
          'Avoid slicing `arr[lo:hi]` inside tight recursion, because slices allocate fresh `O(k)` copies; pass `(lo, hi)` integer indices instead.',
        ],
        collectionsCheatSheet: [
          'Map: `dict` / `collections.defaultdict(int)` / `collections.Counter` (preserves insertion order in Python 3.7+)',
          'Set: `set()` (`add`, `discard`, `x in seen` in O(1) expected time)',
          'Deque (Stack & Queue): `from collections import deque` (`append`, `pop`, `appendleft`, `popleft`)',
          'PriorityQueue (Min-Heap): `import heapq` (`heappush`, `heappop`, `heapify` in O(n))',
          'Dynamic Array & Sort: `list` (`append`, `pop()`), `sorted(items, key=lambda x: (-x[1], x[0]))` (Timsort O(n log n))',
        ],
        code: `from collections import Counter


def top_words(words: list[str]) -> list[tuple[str, int]]:
    freq = Counter(words)
    return sorted(freq.items(), key=lambda pair: (-pair[1], pair[0]))


if __name__ == "__main__":
    sample = ["tree", "heap", "tree", "graph", "heap", "array"]
    print(top_words(sample))  # [('heap', 2), ('tree', 2), ('array', 1), ('graph', 1)]`,
        complexityNote:
          'Counting via `Counter` is O(n) expected time; Timsort over `u` unique keys is O(u log u) time and O(u) space.',
      },
      {
        id: 'cpp',
        label: 'C++',
        summary:
          'High-speed systems language giving explicit value vs. reference control, deterministic memory layout, and STL algorithms (`std::sort`, `lower_bound`, `priority_queue`).',
        syntaxNotes: [
          'Always pass large containers as `const std::vector<int>&` (or `std::vector<int>&` when mutating); passing by value copies O(n) memory on every call.',
          'Guard unsigned `.size()` subtraction! On an empty vector, `nums.size() - 1` underflows `size_t` to `SIZE_MAX`; cast via `static_cast<int>(nums.size()) - 1`.',
          'Use `1LL * a * b` or `long long` casts when multiplying `int` values near `10^5` or summing large elements to avoid undefined signed 32-bit overflow.',
          'Note that `std::priority_queue<int>` is a MAX-heap by default (opposite of Java and Python). Pass `std::greater<int>` for a min-heap.',
          'Check `mp.find(key) != mp.end()` (or `.contains(key)` in C++20) rather than `mp[key]`, because `operator[]` inserts a default zero value on miss!',
        ],
        collectionsCheatSheet: [
          'Map: `std::unordered_map<K, V>` (O(1) expected) or `std::map<K, V>` (O(log n) sorted)',
          'Set: `std::unordered_set<K>` or `std::set<K>` (`lower_bound`, `upper_bound`)',
          'Deque (Stack & Queue): `std::deque<T>`, `std::stack<T>`, `std::queue<T>`',
          'PriorityQueue (Max-Heap default): `std::priority_queue<T>`; Min-Heap: `std::priority_queue<T, std::vector<T>, std::greater<T>>`',
          'Dynamic Array & Sort: `std::vector<T>` (`push_back`, `pop_back`), `std::sort(v.begin(), v.end(), cmp)`',
        ],
        code: `#include <algorithm>
#include <iostream>
#include <string>
#include <unordered_map>
#include <utility>
#include <vector>

std::vector<std::pair<std::string, int>> topWords(const std::vector<std::string>& words) {
    std::unordered_map<std::string, int> freq;
    for (const std::string& w : words) {
        freq[w]++;
    }
    std::vector<std::pair<std::string, int>> entries(freq.begin(), freq.end());
    std::sort(entries.begin(), entries.end(), [](const auto& a, const auto& b) {
        if (a.second != b.second) return a.second > b.second;
        return a.first < b.first;
    });
    return entries;
}

int main() {
    for (const auto& [word, count] : topWords({"tree", "heap", "tree", "graph", "heap", "array"})) {
        std::cout << word << ":" << count << " ";
    }
}`,
        complexityNote:
          'Hash-map counting runs in O(n) expected time (each string moved once); `std::sort` runs in O(u log u) time and O(u) auxiliary space.',
      },
      {
        id: 'csharp',
        label: 'C#',
        summary:
          'Clean modern .NET syntax with LINQ, strong generics, O(1) `Dictionary<K, V>`, and built-in `PriorityQueue<TElement, TPriority>` (since .NET 6).',
        syntaxNotes: [
          'Use `freq.TryGetValue(key, out int count)` instead of `freq.ContainsKey(key)` + `freq[key]` to perform one hash lookup instead of two.',
          'Strings are immutable: accumulate character sequences with `System.Text.StringBuilder`, not `+=` inside loops.',
          'C# `int` overflows silently by default unless inside a `checked` block; cast to `long` before summing or multiplying large bounds.',
          'Remember `PriorityQueue<TElement, TPriority>` is a MIN-heap ordered by `TPriority`; negate priority or pass `Comparer<int>.Create((a, b) => b.CompareTo(a))` for a max-heap.',
          'Use `string.CompareOrdinal(a, b)` for ASCII lexicographical comparisons rather than culture-sensitive `CompareTo` when matching standard DSA ordering.',
        ],
        collectionsCheatSheet: [
          'Map: `Dictionary<K, V>` (`SortedDictionary<K, V>` for sorted O(log n) keys)',
          'Set: `HashSet<K>` (`SortedSet<K>` for `GetViewBetween` and `Min`/`Max`)',
          'Deque / Stack / Queue: `Stack<T>`, `Queue<T>`, `LinkedList<T>` (`AddFirst`/`AddLast`/`RemoveFirst` for O(1) deque ops)',
          'PriorityQueue (Min-Heap): `PriorityQueue<TElement, TPriority>` (`Enqueue`, `Dequeue`, `TryPeek`)',
          'Dynamic Array & Sort: `List<T>` (`Add`, `Sort((a, b) => ...)`), `Array.Sort(arr)`',
        ],
        code: `using System;
using System.Collections.Generic;

public class WordFrequencySorter {
    public static List<KeyValuePair<string, int>> TopWords(string[] words) {
        var freq = new Dictionary<string, int>();
        foreach (var w in words) {
            freq.TryGetValue(w, out int count);
            freq[w] = count + 1;
        }
        var entries = new List<KeyValuePair<string, int>>(freq);
        entries.Sort((a, b) => {
            int cmp = b.Value.CompareTo(a.Value);
            return cmp != 0 ? cmp : string.CompareOrdinal(a.Key, b.Key);
        });
        return entries;
    }

    public static void Main() {
        foreach (var kv in TopWords(new[] { "tree", "heap", "tree", "graph", "heap", "array" })) {
            Console.Write($"{kv.Key}:{kv.Value} ");
        }
    }
}`,
        complexityNote:
          'Dictionary accumulation takes O(n) expected time; sorting `u` entries takes O(u log u) time and O(u) space.',
      },
      {
        id: 'go',
        label: 'Go',
        summary:
          'Minimalist compiled language favored in cloud/infrastructure interviews—explicit error checks, fast slice operations, and interface-based heaps.',
        syntaxNotes: [
          'Go map iteration order is intentionally randomized on every execution; always collect keys into a slice and sort with `sort.Slice` when deterministic output is required.',
          'Indexing a Go string `s[i]` yields a `byte` (UTF-8 octet), whereas `for _, r := range s` decodes Unicode `rune`s (`int32`); convert `[]byte(s)` or `[]rune(s)` for in-place character edits.',
          'Slices share underlying backing arrays when sub-sliced (`sub := arr[1:3]`). Calling `append(sub, x)` can overwrite `arr[3]` unless you use a full slice expression `arr[1:3:3]` or `copy`.',
          'Go has no built-in priority queue shortcut without implementing `container/heap` (`Len`, `Less`, `Swap`, `Push`, `Pop`)—practice writing that 15-line wrapper cleanly if picking Go.',
          'Use `strings.Builder` instead of `s += part` in loops to maintain O(n) string assembly.',
        ],
        collectionsCheatSheet: [
          'Map: `freq := make(map[string]int)` (reading missing key safely returns zero value `0`; check `val, ok := freq[k]`)',
          'Set: `seen := make(map[int]struct{})` (empty struct `struct{}{}` consumes 0 bytes per value)',
          'Stack / Queue: slice stack `st = append(st, x)`, `top := st[len(st)-1]`, `st = st[:len(st)-1]`; queue `container/list` or ring slice',
          'PriorityQueue: implement `container/heap.Interface` on a typed slice',
          'Dynamic Array & Sort: `[]T` slices + `sort.Slice(entries, func(i, j int) bool { ... })` or `slices.SortFunc` (Go 1.21+)',
        ],
        code: `package main

import (
	"fmt"
	"sort"
)

type wordCount struct {
	word  string
	count int
}

func topWords(words []string) []wordCount {
	freq := make(map[string]int, len(words))
	for _, w := range words {
		freq[w]++
	}
	entries := make([]wordCount, 0, len(freq))
	for w, c := range freq {
		entries = append(entries, wordCount{word: w, count: c})
	}
	sort.Slice(entries, func(i, j int) bool {
		if entries[i].count != entries[j].count {
			return entries[i].count > entries[j].count
		}
		return entries[i].word < entries[j].word
	})
	return entries
}

func main() {
	fmt.Println(topWords([]string{"tree", "heap", "tree", "graph", "heap", "array"}))
}`,
        complexityNote:
          'Map accumulation runs in O(n) expected time; `sort.Slice` on `u` unique words runs in O(u log u) time and O(u) space.',
      },
      {
        id: 'javascript',
        label: 'JavaScript',
        summary:
          'Ubiquitous full-stack scripting language with crisp `Map`/`Set` primitives—watch out for lexicographic default `.sort()`, missing built-in heaps, and O(n) `Array.shift()`.',
        syntaxNotes: [
          'CRITICAL TRAP: `[10, 2, 1].sort()` converts elements to strings and returns `[1, 10, 2]`! Always pass a numeric comparator `nums.sort((a, b) => a - b)`.',
          '`Array.prototype.shift()` removes index 0 in O(n) time. For BFS or sliding window deques, maintain a head-index pointer `let head = 0` or write a ring buffer.',
          'JavaScript lacks a standard-library Heap/PriorityQueue. Be prepared to write a clean 25-line binary min-heap class during Top-K or Dijkstra rounds.',
          'Use `new Map()` and `new Set()` rather than plain `{}` objects for dynamic hash keys—plain objects coerce keys to strings and inherit `Object.prototype` properties.',
          'JavaScript `number` is IEEE-754 double precision: integers are exact only up to `Number.MAX_SAFE_INTEGER` (`2^53 - 1`); use `BigInt` (`0n`) if bitmasks or products exceed 53 bits.',
        ],
        collectionsCheatSheet: [
          'Map: `const freq = new Map()` (`get`, `set`, `has`, `delete`, preserves insertion order)',
          'Set: `const seen = new Set()` (`add`, `has`, `delete`, `size`)',
          'Stack / Queue: Stack via `arr.push(x)` / `arr.pop()`; Queue via `arr.push(x)` + `head++` index cursor (avoid `shift()`)',
          'PriorityQueue: custom array-backed binary heap (`parent = (i - 1) >> 1`, `left = i * 2 + 1`)',
          'Dynamic Array & Sort: `Array` + `arr.sort((a, b) => a - b)`',
        ],
        code: `export function topWords(words) {
  const freq = new Map();
  for (const w of words) {
    freq.set(w, (freq.get(w) ?? 0) + 1);
  }
  return Array.from(freq.entries()).sort((a, b) => {
    if (b[1] !== a[1]) return b[1] - a[1];
    return a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0;
  });
}

console.log(topWords(['tree', 'heap', 'tree', 'graph', 'heap', 'array']));`,
        complexityNote:
          'Map updates take O(n) expected time; `.sort()` over `u` unique entries takes O(u log u) time and O(u) auxiliary space.',
      },
      {
        id: 'typescript',
        label: 'TypeScript',
        summary:
          'JavaScript runtime semantics paired with compile-time static types—prevents structural and null-index bugs while retaining fast prototyping ergonomics.',
        syntaxNotes: [
          'Same runtime trap as JavaScript: `.sort()` without a comparator sorts lexicographically! Always write `.sort((a, b) => a - b)` on numbers.',
          'Remember TypeScript erases all types at runtime—an array typed as `number[]` still suffers O(n) `shift()` costs and `2^53 - 1` `Number.MAX_SAFE_INTEGER` limits.',
          'When `noUncheckedIndexedAccess` is enabled, `arr[i]` types as `T | undefined`; narrow explicitly or guard loop bounds cleanly.',
          'Prefer `Map<K, V>` and `Set<K>` over `Record<string, number>` for arbitrary untrusted keys (avoids `__proto__` collisions and simplifies `.size` checks).',
          'Type recursive helpers and tuples (`[number, number]`) explicitly so mismatched return shapes fail immediately before dry-run.',
        ],
        collectionsCheatSheet: [
          'Map: `const freq = new Map<string, number>()`',
          'Set: `const seen = new Set<number>()`',
          'Stack / Queue: `const stack: number[] = []`; Queue using `head` cursor over `T[]` (`O(1)` amortized without `shift()`)',
          'PriorityQueue: typed generic `MinHeap<T>` class backed by `T[]`',
          'Dynamic Array & Sort: `T[]` / `readonly T[]` with `[...arr].sort((a, b) => a - b)` to avoid mutating readonly inputs',
        ],
        code: `export function topWords(words: readonly string[]): Array<[string, number]> {
  const freq = new Map<string, number>();
  for (const w of words) {
    freq.set(w, (freq.get(w) ?? 0) + 1);
  }
  return Array.from(freq.entries()).sort(([wA, cA], [wB, cB]) => {
    if (cB !== cA) return cB - cA;
    return wA < wB ? -1 : wA > wB ? 1 : 0;
  });
}`,
        complexityNote:
          'Compile-time types add zero runtime cost; Map counting is O(n) expected and sorting `u` unique entries is O(u log u).',
      },
    ],
    sections: [
      {
        id: 'pick-one-language-guidance',
        numberLabel: '04.1',
        diagramId: 'diagram-ch04-language-map',
        heading: 'Pick One Primary Interview Language and Stick With It',
        paragraphs: [
          'The biggest rookie mistake in coding interview preparation is switching languages every week—solving arrays in Python, linked lists in C++, and graphs in Java. In a 45-minute interview, muscle memory for your chosen language’s hash map, sorting comparator, deque, and heap frees your working memory to focus entirely on algorithmic invariants.',
          'Select one language in the switcher above (Java is Gradient’s default across all chapters, with C++ and Python side-by-side in core lessons). Master its five essential containers—Dynamic Array, Map, Set, Deque, and PriorityQueue—and learn its subtle overflow or mutability traps before diving into Chapter 05 or Phase 1.',
        ],
        table: {
          headers: ['Concept', 'Java (Default)', 'Python', 'C++'],
          rows: [
            ['Dynamic Array', '`ArrayList<T>`', '`list`', '`std::vector<T>`'],
            ['Hash Map', '`HashMap<K, V>`', '`dict` / `Counter`', '`std::unordered_map<K, V>`'],
            ['Hash Set', '`HashSet<K>`', '`set`', '`std::unordered_set<K>`'],
            ['Stack / FIFO Queue', '`ArrayDeque<T>`', '`collections.deque`', '`std::deque<T>` / `stack` / `queue`'],
            ['Min-Heap', '`PriorityQueue<T>`', '`heapq`', '`priority_queue<T, vector<T>, greater<T>>`'],
            ['Integer Overflow Safe?', 'Use `long` (`64-bit`)', 'Arbitrary precision built-in', 'Use `long long` (`64-bit`)'],
          ],
        },
        callouts: [
          {
            kind: 'tip',
            title: 'Switch Languages Freely Only After Mastering One',
            body: 'Once you know how Two Pointers or Dijkstra work conceptually in one language, translating into any other language takes days instead of months.',
          },
        ],
      },
      {
        id: 'cross-language-worked-trace',
        numberLabel: '04.2',
        heading: 'Worked Walkthrough: Frequency Count + Custom Tie-Break Sort',
        paragraphs: [
          'Every language refresher track above implements the exact same micro-benchmark: count word frequencies across `["tree", "heap", "tree", "graph", "heap", "array"]`, then sort entries by highest frequency first, breaking ties alphabetically.',
        ],
        workedTrace: {
          title: 'Frequency + Tie-Break Sort on 6 Words',
          input: 'words = ["tree", "heap", "tree", "graph", "heap", "array"]',
          steps: [
            { step: 1, state: 'Count pass -> freq = {"tree": 2, "heap": 2, "graph": 1, "array": 1}', note: 'Single O(n) pass over all 6 strings.' },
            { step: 2, state: 'Extract 4 unique entries -> sort by (-count, word)', note: 'Primary key descending count; secondary key ascending word.' },
            { step: 3, state: 'Output -> [("heap", 2), ("tree", 2), ("array", 1), ("graph", 1)]', note: '"heap" precedes "tree" at count 2; "array" precedes "graph" at count 1.' },
          ],
        },
      },
    ],
    recallQuestions: [
      {
        id: 'rc-ch04-lang-1',
        question: 'Which standard data structures represent an O(1) FIFO queue in Java, Python, and JavaScript?',
        answer: 'Java: `ArrayDeque` (`offerLast`/`pollFirst`), Python: `collections.deque` (`append`/`popleft`), JavaScript: array with a manual `head` pointer (not `.shift()`).',
        explanation: 'Avoiding O(n) front shifts prevents linear BFS from silently turning quadratic.',
      },
      {
        id: 'rc-ch04-lang-2',
        question: 'Why does `new int[]{...}` / JavaScript `[10, 2, 1].sort()` behave differently from C++ `std::sort`?',
        answer: 'JavaScript `.sort()` without a comparator coerces values to UTF-16 strings (`"10"` < `"2"`), whereas C++ `std::sort` compares numbers directly.',
        explanation: 'Always pass `(a, b) => a - b` when sorting numbers in JS/TS.',
      },
      {
        id: 'rc-ch04-lang-3',
        question: 'Which heap direction is the default in Java `PriorityQueue`, Python `heapq`, and C++ `std::priority_queue`?',
        answer: 'Java and Python default to MIN-heaps; C++ `std::priority_queue` defaults to a MAX-heap.',
        explanation: 'To turn C++ into a min-heap, pass `std::greater<T>` as the third template parameter.',
      },
    ],
    revisionPoints: [
      'Pick ONE language for the duration of your prep and drill its 5 core containers until automatic.',
      'Java traps: use `.equals()`, `StringBuilder`, `ArrayDeque`, `(long)` casts, and `Integer.compare`.',
      'C++ traps: pass `const &`, cast `.size()` before subtracting, watch `unordered_map[]` inserting misses, and remember max-heap default.',
      'Python/JS traps: avoid `[[0]*m]*n`, avoid `pop(0)` / `shift()`, pass `(a, b) => a - b` in JS `.sort()`.',
    ],
    exerciseGroups: [],
  }),

  // ===========================================================================
  // CHAPTER 05: Beginner Practice Path (65 Exercises Across 3 Lessons)
  // ===========================================================================
  defineLesson({
    id: 'dsa-ch05-beginner-warmups-io-and-loops',
    slug: 'beginner-warmups-io-and-loops',
    chapterNumber: 5,
    phaseId: '0.5',
    orderInChapter: 1,
    title: 'Beginner Warmups: Control Flow, Modulo Math & Loops',
    subtitle:
      'Build rock-solid muscle memory on guard clauses, integer division and digit peeling, overflow-safe arithmetic, square-root primality, and helper extraction.',
    type: 'practice_path',
    priority: 'optional',
    optional: true,
    officialRefUrl: officialAlgoMasterUrl('beginner-warmups-io-and-loops'),
    videoIds: [],
    diagramIds: ['diagram-ch05-beginner-warmup'],
    sections: [
      {
        id: 'guard-clauses-and-overflow-safe-math',
        numberLabel: '05.1',
        diagramId: 'diagram-ch05-beginner-warmup',
        heading: 'Core Idea: Early Guards, Conditionals & Overflow-Safe Arithmetic',
        paragraphs: [
          'Before tackling sliding windows or graph traversals, every coder needs effortless command of control flow and integer edge cases. Clean conditionals use **early guard returns** at the top of a function—checking invalid bounds, negative inputs, or threshold disqualifiers first—so the main logic reads flatly instead of nesting four `if` statements deep.',
          'Just as vital is guarding 32-bit integer arithmetic (`int` holds roughly `-2.14 * 10^9` to `+2.14 * 10^9`). Subtracting two distant coordinates in Manhattan distance, multiplying `a * b` before dividing in `LCM(a, b)`, or reversing an integer near `Integer.MAX_VALUE` can silently wrap negative unless you cast up to 64-bit (`long` / `long long`) or divide BEFORE multiplying: `lcm = (a / gcd(a, b)) * b`.',
        ],
        callouts: [
          {
            kind: 'warning',
            title: 'Divide Before Multiplying in LCM',
            body: 'Computing `(a * b) / gcd(a, b)` overflows 32-bit integers even when the final LCM easily fits. Always write `(a / gcd(a, b)) * b` in 64-bit arithmetic.',
          },
        ],
      },
      {
        id: 'digit-peeling-and-loop-bounds',
        numberLabel: '05.2',
        heading: 'Modulo Digit Extraction & Square-Root Loop Bounds',
        paragraphs: [
          'Two integer patterns power nearly a third of beginner exercises: **base-10 digit peeling** and **square-root factor scanning**. To read an integer from least-significant digit to most-significant digit, extract `digit = n % 10` and drop it via `n /= 10` in a `while (n > 0)` loop. Remember to preserve a backup copy of `n` when comparing against the original (as in Armstrong or palindrome checks)!',
          'To test whether `n` is prime or collect its proper divisors, factors occur in symmetric pairs `(d, n / d)` around `sqrt(n)`. Scanning `d` only while `d * d <= n` (using `long` so `d * d` never overflows!) drops runtime from `O(n)` to `O(sqrt(n))`. Extracting clean helpers like `gcd(a, b)` or `isPrime(x)` makes outer loops like "Count Primes Below N" trivial to read and test.',
        ],
        workedTrace: {
          title: 'Half-Reversal Integer Palindrome Check on x = 1221 (Zero Overflow)',
          input: 'x = 1221',
          steps: [
            { step: 1, state: 'Guard: x >= 0 and !(x % 10 == 0 && x != 0) -> passes', note: 'Negative integers or non-zero multiples of 10 (e.g. 120) can never be palindromes.' },
            { step: 2, state: 'Iter 1: x = 1221, revHalf = 0 -> revHalf = 0*10 + 1 = 1, x = 122', note: 'Continue while x > revHalf.' },
            { step: 3, state: 'Iter 2: x = 122, revHalf = 1 -> revHalf = 1*10 + 2 = 12, x = 12', note: 'Loop stops because x == revHalf (12 == 12).' },
            { step: 4, state: 'Return (x == revHalf || x == revHalf / 10) -> 12 == 12 -> true!', note: 'For odd-length 12321, loop stops at x=12, revHalf=123; x == revHalf / 10 checks 12 == 12.' },
          ],
        },
      },
      {
        id: 'complexity-and-common-mistakes',
        numberLabel: '05.3',
        heading: 'Complexity Rules & Common Beginner Mistakes',
        paragraphs: [
          'Match the loop structure cleanly to the arithmetic pattern so simple drills never hit time-limit or off-by-one failures.',
        ],
        table: {
          headers: ['Pattern', 'Time Complexity', 'Space Complexity', 'Key Guard'],
          rows: [
            ['Arithmetic formula (Leap Year, AP Sum, Median of 3)', '`O(1)`', '`O(1)`', 'Cast `(long) n * (first + last) / 2` before multiplying'],
            ['Digit peeling (`n % 10`, `n /= 10`, Base-2 conversion)', '`O(log_10 n)` / `O(log_2 n)`', '`O(1)` or `O(log n)`', 'Handle `n == 0` explicitly before `while (n > 0)`'],
            ['Euclidean `gcd(a, b)`', '`O(log(min(a, b)))`', '`O(1)` iterative', 'Handle `a == 0` or `b == 0` cleanly; take `abs`'],
            ['Square-root primality / divisor sum', '`O(sqrt(n))`', '`O(1)`', 'Reject `n <= 1`, check `d * d <= n` in `long`, guard `d == n / d`'],
          ],
        },
        bullets: [
          'Off-by-one range errors: Double-check inclusive (`<= n`) vs exclusive (`< n`) limits in FizzBuzz, Pascal rows, and prime counts strictly below `N`.',
          'Using floating-point `Math.sqrt(n)` in tight integer loops: Prefer `for (long d = 2; d * d <= n; d++)` to avoid rounding drift.',
          'Forgetting `0` in digit loops: `while (n > 0)` skips `n = 0`; return `"0"` or `1` digit immediately as an early guard.',
        ],
      },
      {
        id: 'warmup-reference-code',
        numberLabel: '05.4',
        heading: 'Reference Warmup Helpers (Java, C++ & Python)',
        paragraphs: [
          'Review clean implementations of overflow-safe GCD/LCM, half-reversal palindrome check, and `O(sqrt(n))` primality before tackling Exercises 1–22.',
        ],
        codeBlocks: {
          java: {
            filename: 'BeginnerWarmupsIO.java',
            note: 'Reference Java warmup helpers covering digit, GCD/LCM, and O(sqrt(n)) prime logic.',
            code: `public class BeginnerWarmupsIO {
    public static long gcd(long a, long b) {
        a = Math.abs(a);
        b = Math.abs(b);
        while (b != 0) {
            long rem = a % b;
            a = b;
            b = rem;
        }
        return a;
    }

    public static long lcm(long a, long b) {
        if (a == 0 || b == 0) return 0L;
        return (a / gcd(a, b)) * b;
    }

    public static boolean isPalindromeInt(int x) {
        if (x < 0 || (x % 10 == 0 && x != 0)) return false;
        int revHalf = 0;
        while (x > revHalf) {
            revHalf = revHalf * 10 + (x % 10);
            x /= 10;
        }
        return x == revHalf || x == revHalf / 10;
    }

    public static boolean isPrime(int n) {
        if (n <= 1) return false;
        for (long d = 2; d * d <= n; d++) {
            if (n % d == 0) return false;
        }
        return true;
    }

    public static void main(String[] args) {
        System.out.println("LCM(12, 18)=" + lcm(12, 18) + ", pal(1221)=" + isPalindromeInt(1221) + ", prime(29)=" + isPrime(29));
    }
}`,
          },
          cpp: {
            filename: 'beginner_warmups_io.cpp',
            note: 'Reference C++20 warmup helpers.',
            code: `#include <cstdlib>
#include <iostream>

long long gcd64(long long a, long long b) {
    a = std::abs(a);
    b = std::abs(b);
    while (b != 0) {
        long long rem = a % b;
        a = b;
        b = rem;
    }
    return a;
}

bool isPrime(int n) {
    if (n <= 1) return false;
    for (long long d = 2; d * d <= n; ++d) {
        if (n % d == 0) return false;
    }
    return true;
}

int main() {
    std::cout << gcd64(12, 18) << " " << std::boolalpha << isPrime(29) << "\\n";
}`,
          },
          python: {
            filename: 'beginner_warmups_io.py',
            note: 'Reference Python warmup helpers.',
            code: `def is_prime(n: int) -> bool:
    if n <= 1:
        return False
    d = 2
    while d * d <= n:
        if n % d == 0:
            return False
        d += 1
    return True`,
          },
        },
      },
    ],
    recallQuestions: [
      {
        id: 'rc-ch05-io-1',
        question: 'Why does the half-reversal integer palindrome check stop at `while (x > revHalf)` instead of reversing all digits?',
        answer: 'Stopping halfway prevents 32-bit integer overflow when reversing inputs like `2147483647` and cuts digit steps in half.',
        explanation: 'At the midpoint, `x == revHalf` matches even lengths and `x == revHalf / 10` matches odd lengths.',
      },
      {
        id: 'rc-ch05-io-2',
        question: 'Why should `isPrime(n)` test `d * d <= n` using a 64-bit counter `d`?',
        answer: 'Factors above `sqrt(n)` always pair with a partner `<= sqrt(n)`, reducing checks to `O(sqrt(n))`, while a 64-bit `d` avoids `d * d` overflow near `INT_MAX`.',
        explanation: 'Using integer squaring also avoids floating-point precision rounding edge cases.',
      },
      {
        id: 'rc-ch05-io-3',
        question: 'How do you guard against overflow when computing `LCM(a, b)`?',
        answer: 'Compute `(a / gcd(a, b)) * b` in 64-bit integers after checking for zero.',
        explanation: 'Dividing by `gcd` first keeps the intermediate value small before multiplying by `b`.',
      },
    ],
    revisionPoints: [
      'Place edge-case and invalid-input guard clauses at the top of every helper for shallow, readable control flow.',
      'Use `n % 10` and `n /= 10` for digit logic; check `n == 0` and negative inputs explicitly.',
      'Use `(long) d * d <= n` in prime/divisor loops for `O(sqrt(n))` runtime without float inaccuracy or overflow.',
      'Compute LCM as `(a / gcd(a, b)) * b` and cast differences/sums to `long`/`long long` before overflow occurs.',
    ],
    exerciseGroups: [],
  }),

  defineLesson({
    id: 'dsa-ch05-beginner-arrays-and-strings',
    slug: 'beginner-arrays-and-strings',
    chapterNumber: 5,
    phaseId: '0.5',
    orderInChapter: 2,
    title: 'Beginner Arrays & Strings',
    subtitle:
      'Single-pass array scans, in-place reversals and rotations, write-cursor compaction, string immutability vs. StringBuilder/std::string, and ASCII tricks.',
    type: 'practice_path',
    priority: 'optional',
    optional: true,
    officialRefUrl: officialAlgoMasterUrl('beginner-arrays-and-strings'),
    videoIds: [],
    diagramIds: ['diagram-ch06-arrays'],
    sections: [
      {
        id: 'linear-scans-and-in-place-compaction',
        numberLabel: '05.1',
        diagramId: 'diagram-ch06-arrays',
        heading: 'Core Idea: Single-Pass State & In-Place Array Pointers',
        paragraphs: [
          'Most introductory array problems ask you to avoid sorting (`O(n log n)`) or extra copies (`O(n)`) by keeping lightweight state across one pass. Tracking `firstIndex` vs `lastIndex`, promoting `top1 -> top2` strictly when `x != top1`, scanning right-to-left with a running `suffixMax` for leaders, or maintaining `leftSum` alongside `totalSum` all execute in `O(n)` time and `O(1)` auxiliary space.',
          'When mutating an array in place—reversing a slice, removing targets, or separating even before odd integers—use either converging opposite-end swaps (`while (left < right)`) or a slow `write` index chasing a fast `read` cursor. Even tricky rotations (`leftRotate(nums, k)`) become effortless via three consecutive reversals after normalizing `k %= n`.',
        ],
        workedTrace: {
          title: 'Three-Reversal Left Rotation: [1, 2, 3, 4, 5], k = 2',
          input: 'nums = [1, 2, 3, 4, 5], n = 5, k = 2 (k % 5 = 2)',
          steps: [
            { step: 1, state: 'Reverse [0..1] ([1, 2]) -> [2, 1, 3, 4, 5]', note: 'Reverse prefix of length k.' },
            { step: 2, state: 'Reverse [2..4] ([3, 4, 5]) -> [2, 1, 5, 4, 3]', note: 'Reverse remaining suffix.' },
            { step: 3, state: 'Reverse [0..4] -> [3, 4, 5, 1, 2]', note: 'Reversing the whole array restores internal order in O(n) time, O(1) space!' },
          ],
        },
      },
      {
        id: 'string-immutability-and-ascii-indexing',
        numberLabel: '05.2',
        heading: 'String Immutability vs. Mutable Buffers & ASCII Arrays',
        paragraphs: [
          'In Java, Python, C#, and JavaScript, strings are **immutable**: writing `ans += ch` inside a loop allocates and copies a growing string on every step, causing `O(n^2)` time and memory churn. Build new strings cleanly with `StringBuilder` (Java/C#), `list.append` + `"".join()` (Python), `std::string::push_back` (C++), or `strings.Builder` (Go).',
          'For lowercase English alphabet problems (anagrams, pangrams, first unique character), map characters directly onto a fixed `int[26]` array via `ch - \'a\'`. Because `26` is a constant unrelated to string length `n`, frequency lookup takes `O(1)` time and `O(1)` space without hash-table overhead. Similarly, checking whether `t` is a cyclic rotation of `s` only requires equal lengths and testing if `t` is a substring of `s + s`.',
        ],
        callouts: [
          {
            kind: 'intuition',
            title: 'String Rotation Identity',
            body: 'Concatenating `s + s` places every possible cyclic shift of `s` as a contiguous substring inside `s + s`—just check `s.length() == t.length() && (s + s).contains(t)` first!',
          },
        ],
      },
      {
        id: 'common-array-string-mistakes',
        numberLabel: '05.3',
        heading: 'Common Mistakes & Edge Cases',
        paragraphs: [
          'Check these five edge failures before running any array or string warmup.',
        ],
        table: {
          headers: ['Bug Trap', 'Why It Breaks', 'Safe Fix'],
          rows: [
            ['`k > nums.length` in array rotation', '`reverseRange(0, k - 1)` hits out-of-bounds', 'Guard `n == 0`, then normalize `k %= n`'],
            ['Duplicates in "Second Largest"', 'Setting `top2 = x` when `x == top1` returns `top1` twice', 'Require `x < top1 && x > top2` before updating `top2`'],
            ['Empty or all-whitespace strings', '`words[0]` crashes on `""` or `"   "`', 'Guard `s.isEmpty()` and skip spaces cleanly with pointers'],
            ['Equal length missed in anagram/rotation', '`"a"` inside `"aa"` gives false positive', 'Always check `s.length() == t.length()` first'],
          ],
        },
      },
      {
        id: 'arrays-strings-reference-code',
        numberLabel: '05.4',
        heading: 'Reference Code: Three-Reversal Rotate & StringBuilder Clean Word Reverse',
        paragraphs: [
          'Notice how `StringBuilder`, `std::string`, and Python list joins keep both routines strictly `O(n)`.',
        ],
        codeBlocks: {
          java: {
            filename: 'BeginnerArraysStrings.java',
            note: 'Reference Java implementations for O(1)-space rotation, StringBuilder word reversal, and int[26] anagram.',
            code: `public class BeginnerArraysStrings {
    private static void reverse(int[] nums, int l, int r) {
        while (l < r) {
            int tmp = nums[l];
            nums[l++] = nums[r];
            nums[r--] = tmp;
        }
    }

    public static void leftRotate(int[] nums, int k) {
        int n = nums.length;
        if (n <= 1) return;
        k = ((k % n) + n) % n;
        if (k == 0) return;
        reverse(nums, 0, k - 1);
        reverse(nums, k, n - 1);
        reverse(nums, 0, n - 1);
    }

    public static String reverseWordsClean(String s) {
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

    public static boolean isAnagramLower(String s, String t) {
        if (s.length() != t.length()) return false;
        int[] balance = new int[26];
        for (int i = 0; i < s.length(); i++) {
            balance[s.charAt(i) - 'a']++;
            balance[t.charAt(i) - 'a']--;
        }
        for (int c : balance) if (c != 0) return false;
        return true;
    }
}`,
          },
          cpp: {
            filename: 'beginner_arrays_strings.cpp',
            note: 'Reference C++20 equivalents.',
            code: `#include <algorithm>
#include <array>
#include <string>
#include <vector>

void leftRotate(std::vector<int>& nums, int k) {
    int n = static_cast<int>(nums.size());
    if (n <= 1) return;
    k = ((k % n) + n) % n;
    std::reverse(nums.begin(), nums.begin() + k);
    std::reverse(nums.begin() + k, nums.end());
    std::reverse(nums.begin(), nums.end());
}

bool isAnagramLower(const std::string& s, const std::string& t) {
    if (s.size() != t.size()) return false;
    std::array<int, 26> balance{};
    for (std::size_t i = 0; i < s.size(); ++i) {
        balance[s[i] - 'a']++;
        balance[t[i] - 'a']--;
    }
    for (int c : balance) if (c != 0) return false;
    return true;
}`,
          },
          python: {
            filename: 'beginner_arrays_strings.py',
            note: 'Reference Python implementations.',
            code: `def reverse_words_clean(s: str) -> str:
    return " ".join(reversed(s.split()))


def is_anagram_lower(s: str, t: str) -> bool:
    if len(s) != len(t):
        return False
    balance = [0] * 26
    for a, b in zip(s, t):
        balance[ord(a) - ord("a")] += 1
        balance[ord(b) - ord("a")] -= 1
    return all(c == 0 for c in balance)`,
          },
        },
      },
    ],
    recallQuestions: [
      {
        id: 'rc-ch05-arr-1',
        question: 'Why does building a string via `res += ch` inside an `n`-step loop run in `O(n^2)` time in Java and Python?',
        answer: 'Strings are immutable, so each `+=` allocates and copies all `1, 2, ..., n` characters accumulated so far (`O(n^2)`).',
        explanation: 'Use `StringBuilder` (Java) or collect parts into a `list` and call `"".join(parts)` (Python) for `O(n)` total work.',
      },
      {
        id: 'rc-ch05-arr-2',
        question: 'How do three in-place slice reversals left-rotate an array by `k` in `O(1)` extra space?',
        answer: 'Normalize `k %= n`, reverse `[0..k-1]`, reverse `[k..n-1]`, and reverse the entire array `[0..n-1]`.',
        explanation: 'Reversing twice restores internal relative order within both halves while swapping their prefix/suffix positions.',
      },
      {
        id: 'rc-ch05-arr-3',
        question: 'Why is an `int[26]` count array considered `O(1)` space for lowercase English anagrams?',
        answer: 'Its capacity (`26`) is fixed regardless of input string length `n`.',
        explanation: 'Remember to reject unequal lengths (`s.length != t.length`) before looping.',
      },
    ],
    revisionPoints: [
      'Normalize `k = ((k % n) + n) % n` before rotating arrays; three reversals keep space `O(1)`.',
      'Use a slow `write` pointer and fast `read` cursor to filter or partition arrays in place.',
      'Never concatenate immutable strings in a loop; use `StringBuilder`, `list + join`, or `std::string`.',
      'Fixed `int[26]` buckets handle lowercase frequency counts in `O(n)` time and `O(1)` space.',
    ],
    exerciseGroups: [],
  }),

  defineLesson({
    id: 'dsa-ch05-beginner-hashing-and-recursion',
    slug: 'beginner-hashing-and-recursion',
    chapterNumber: 5,
    phaseId: '0.5',
    orderInChapter: 3,
    title: 'Beginner Hashing & Introductory Recursion',
    subtitle:
      'Bridge beginner loops to Phase 1–3 patterns: HashMap frequency tables, HashSet membership lookups, and clean base-case recursion warmups.',
    type: 'practice_path',
    priority: 'optional',
    optional: true,
    officialRefUrl: officialAlgoMasterUrl('beginner-hashing-and-recursion'),
    videoIds: [],
    diagramIds: ['diagram-ch07-hashmap'],
    sections: [
      {
        id: 'hashmap-counting-and-hashset-membership',
        numberLabel: '05.1',
        diagramId: 'diagram-ch07-hashmap',
        heading: 'Core Idea: Replacing Nested Scans with O(1) Sets & Maps',
        paragraphs: [
          'HashSets and HashMaps solve the single largest performance bottleneck in beginner loops: repeatedly checking "have I seen this value?" or "how many times did it appear?". Putting values into a `HashSet` drops membership tests (`distinct count`, `missing 0..n`, `array intersection/union`) from `O(n^2)` nested scans to `O(n)` expected time.',
          'When frequencies or original indices matter (`mode`, `first unique in stream`, `target complement pair`, `symmetric pairs`), a `HashMap` links each key directly to its count or earliest index. Remember an important ordering nuance: standard `HashMap` (Java) and `unordered_map` (C++) do NOT iterate keys in insertion order! For "first unique element in stream order," populate the frequency map in Pass 1, then iterate the **original array** in Pass 2 checking `freq.get(x) == 1`.',
        ],
        callouts: [
          {
            kind: 'warning',
            title: 'Never Assume HashMap Preserves Stream Order',
            body: 'In Java (`HashMap`) and C++ (`unordered_map`), iterating over map entries scrambles input order. Always do Pass 2 over the original array when returning the "first" matching item.',
          },
        ],
      },
      {
        id: 'introductory-recursion-warmups',
        numberLabel: '05.2',
        heading: 'Writing Clean Recursive Warmups Without Confusion',
        paragraphs: [
          'Introductory recursion problems train you to write clean base cases and choose where work happens relative to the recursive call. Printing or collecting `1..n` vs `n..1` demonstrates **post-recursion vs pre-recursion**: performing work *before* `recurse(n - 1)` runs top-down (`n -> 1`), whereas performing work *after* `recurse(n - 1)` runs bottom-up during unwinding (`1 -> n`).',
          'For array recursion (`sum`, `min`, `frequency`, `binary search`), never copy slices—pass an index `idx` or window `(lo, hi)` and stop when `idx == nums.length` or `lo > hi`. And when branching recursion overlaps (such as climbing stairs / step-count ways or generating binary strings without adjacent `1`s), caching already-computed states in a `memo` array immediately prevents exponential blowup.',
        ],
        workedTrace: {
          title: 'Pre-Order vs. Post-Order Unwinding: Sequence(3)',
          input: 'n = 3',
          steps: [
            { step: 1, state: 'Call seq(3) -> pushes pre-work 3, calls seq(2)', note: 'Descending output appends 3 before recursing.' },
            { step: 2, state: 'Call seq(2) -> pushes 2, calls seq(1) -> pushes 1, hits base case seq(0)', note: 'Base case stops recursion cleanly at 0.' },
            { step: 3, state: 'Unwind seq(1) -> appends 1, seq(2) -> appends 2, seq(3) -> appends 3', note: 'Post-call work executes in ascending order 1, 2, 3!' },
          ],
        },
      },
      {
        id: 'common-hashing-recursion-mistakes',
        numberLabel: '05.3',
        heading: 'Common Mistakes & Edge Cases',
        paragraphs: [
          'Master these edge traps now so Phase 1 Hashing and Phase 3 Trees feel natural.',
        ],
        table: {
          headers: ['Problem Class', 'Common Pitfall', 'Clean Guard'],
          rows: [
            ['Target Complement Pair', 'Using an element with itself when `target == 2 * nums[i]`', 'Check `seen.containsKey(target - x)` BEFORE `seen.put(x, i)`'],
            ['Sorted Unique Intersection', 'Inserting duplicates into output when `b` repeats a shared item', 'Remove matched key from `setA` (or collect into `resultSet`) before sorting'],
            ['Recursive Palindrome / Binary Search', 'Infinite loop on `lo < hi` or missing `lo > hi` base case', 'Stop at `lo >= hi` (palindrome -> `true`) or `lo > hi` (binary search -> `-1`)'],
            ['Climbing Stairs / Step Ways', 'Calling `ways(n - 1) + ways(n - 2)` unmemoized for `n = 45`', 'Memoize in `long[] memo` (`O(n)`) or convert to two rolling variables'],
          ],
        },
      },
      {
        id: 'hashing-recursion-reference-code',
        numberLabel: '05.4',
        heading: 'Reference Code: First Unique Stream Element & Recursive Binary Search',
        paragraphs: [
          'Compare two-pass `HashMap` stream lookup alongside zero-slice recursive array/binary helpers in Java, C++, and Python.',
        ],
        codeBlocks: {
          java: {
            filename: 'BeginnerHashingRecursion.java',
            note: 'Reference Java solutions for HashMap stream uniqueness and index-based recursion.',
            code: `import java.util.HashMap;
import java.util.Map;

public class BeginnerHashingRecursion {
    public static int firstUniqueInStream(int[] nums) {
        Map<Integer, Integer> freq = new HashMap<>();
        for (int x : nums) {
            freq.put(x, freq.getOrDefault(x, 0) + 1);
        }
        for (int x : nums) {
            if (freq.get(x) == 1) return x;
        }
        return -1;
    }

    public static long recursiveArraySum(int[] nums, int idx) {
        if (idx >= nums.length) return 0L;
        return nums[idx] + recursiveArraySum(nums, idx + 1);
    }

    public static int recursiveBinarySearch(int[] nums, int lo, int hi, int target) {
        if (lo > hi) return -1;
        int mid = lo + (hi - lo) / 2;
        if (nums[mid] == target) return mid;
        if (nums[mid] < target) return recursiveBinarySearch(nums, mid + 1, hi, target);
        return recursiveBinarySearch(nums, lo, mid - 1, target);
    }
}`,
          },
          cpp: {
            filename: 'beginner_hashing_recursion.cpp',
            note: 'Reference C++20 equivalents.',
            code: `#include <unordered_map>
#include <vector>

int firstUniqueInStream(const std::vector<int>& nums) {
    std::unordered_map<int, int> freq;
    freq.reserve(nums.size());
    for (int x : nums) freq[x]++;
    for (int x : nums) {
        if (freq[x] == 1) return x;
    }
    return -1;
}

int recursiveBinarySearch(const std::vector<int>& nums, int lo, int hi, int target) {
    if (lo > hi) return -1;
    int mid = lo + (hi - lo) / 2;
    if (nums[mid] == target) return mid;
    if (nums[mid] < target) return recursiveBinarySearch(nums, mid + 1, hi, target);
    return recursiveBinarySearch(nums, lo, mid - 1, target);
}`,
          },
          python: {
            filename: 'beginner_hashing_recursion.py',
            note: 'Reference Python equivalents.',
            code: `from collections import Counter


def first_unique_in_stream(nums: list[int]) -> int:
    freq = Counter(nums)
    for x in nums:
        if freq[x] == 1:
            return x
    return -1


def recursive_binary_search(nums: list[int], lo: int, hi: int, target: int) -> int:
    if lo > hi:
        return -1
    mid = lo + (hi - lo) // 2
    if nums[mid] == target:
        return mid
    if nums[mid] < target:
        return recursive_binary_search(nums, mid + 1, hi, target)
    return recursive_binary_search(nums, lo, mid - 1, target)`,
          },
        },
      },
    ],
    recallQuestions: [
      {
        id: 'rc-ch05-hr-1',
        question: 'Why must you iterate the original array (not `HashMap.keySet()`) in Pass 2 when finding the first unique element?',
        answer: 'Standard `HashMap` / `unordered_map` iterates in hash-bucket order, losing stream arrival order.',
        explanation: 'Passing over `nums` again guarantees the first element with `freq[x] == 1` is genuinely earliest in the input.',
      },
      {
        id: 'rc-ch05-hr-2',
        question: 'How does checking `seen.contains(target - x)` BEFORE inserting `x` prevent self-pairing in Two-Sum?',
        answer: 'Because `x` is not yet in `seen`, `seen` only contains strictly earlier indices `j < i`.',
        explanation: 'Even if `target = 6` and `x = 3`, a single `3` will not match itself.',
      },
      {
        id: 'rc-ch05-hr-3',
        question: 'What difference does placing work BEFORE vs AFTER `recurse(n - 1)` make?',
        answer: 'Work before the call runs top-down (`n .. 1`); work after the call runs bottom-up during stack unwinding (`1 .. n`).',
        explanation: 'This exact distinction underlies Preorder vs Postorder tree traversals in Phase 3.',
      },
    ],
    revisionPoints: [
      'Use `HashSet` for `O(1)` expected membership/dedup and `HashMap` for frequency counts and index mapping.',
      'Query `target - x` BEFORE inserting `x` into a lookup map to forbid matching an element against itself.',
      'Pass array indices `(idx)` or `(lo, hi)` into recursive helpers rather than cloning subarrays.',
      'Memoize overlapping branching warmups (like step-count ways) to collapse `O(2^n)` down to `O(n)`.',
    ],
    exerciseGroups: [],
  }),
];

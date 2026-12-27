import { defineLesson, officialAlgoMasterUrl } from '../curriculum-helpers';
import type { DsaLearnLesson } from '../manifest-schema';

/**
 * Phase Welcome (Chapter 00) & Phase 0 Foundations (Chapters 01–03)
 * Orientation, UPCEC problem solving, Big O complexity, complexity drills,
 * recursion call stacks, core data structures, and pattern recognition.
 */
export const CH00_03_LESSONS: readonly DsaLearnLesson[] = [
  // ===========================================================================
  // CHAPTER 00: Orientation & Interactive Roadmap
  // ===========================================================================
  defineLesson({
    id: 'dsa-ch00-course-introduction',
    slug: 'course-introduction',
    chapterNumber: 0,
    phaseId: 'welcome',
    orderInChapter: 1,
    title: 'Welcome to the DSA Course',
    subtitle:
      'Master data structures and algorithms systematically across 44 pattern-focused chapters with video walkthroughs, visual diagrams, interactive trace labs, and 668 curated problems.',
    type: 'concept',
    priority: 'core',
    optional: false,
    officialRefUrl: officialAlgoMasterUrl('course-introduction'),
    videoIds: [],
    diagramIds: ['diagram-ch00-roadmap'],
    sections: [
      {
        id: 'three-column-reader-workflow',
        numberLabel: '00.1',
        heading: 'How to Master Coding Interviews with Pattern Thinking',
        paragraphs: [
          'Most programmers struggle with LeetCode-style interviews not because they lack syntax knowledge, but because solving random problems from memory breaks down the moment an interviewer tweaks a constraint. This course follows a structured 11-phase progression—from complexity intuition and linear patterns through trees, graphs, greedy algorithms, dynamic programming, and interview execution.',
          'Use the course sidebar on the left to move through Chapters 00–43 in sequence, track your progress and starred chapters, watch AlgoMaster video walkthroughs, inspect interactive visualizations and diagrams, compare multi-language solutions (Java, C++, Python), and solve exercises directly inline with personal notes and spaced recall.',
        ],
        callouts: [
          {
            kind: 'intuition',
            title: 'Master Patterns, Not Trivia',
            body: 'Interview problems change their stories, variable names, and constraints—but almost every coding question resolves to a small family of reusable invariants taught across Phases 1 through 7.',
          },
        ],
        diagramId: 'diagram-ch00-roadmap',
      },
      {
        id: 'notes-recall-and-labs',
        numberLabel: '00.2',
        heading: 'Notes, Spaced Recall, and Interactive Visual Labs',
        paragraphs: [
          'Reading passively creates an illusion of mastery. Every technical lesson closes with sharp active-recall prompts and concise revision points designed to test whether you can reconstruct the core invariant without scrolling back up.',
          'When you star a lesson or capture notes describing where a dry run broke—such as forgetting `left <= right` in binary search or using `if` instead of `while` in a shrinking window—those reflections stay attached to your Review queue so spaced reattempts target your actual blind spots instead of random easy problems.',
          'Core mechanics such as asymptotic scaling, recursion call stacks, sliding windows, pointers, trees, graphs, and dynamic programming tables also connect to step-by-step Visual Labs where you can step forward, step backward, switch presets, and inspect live auxiliary stacks, maps, or matrices.',
        ],
        table: {
          headers: ['Workspace Tool', 'Primary Job', 'Best Time to Use It', 'Where It Saves'],
          rows: [
            ['Three-Column Reader', 'Learn intuition, invariants, complexity, and edge cases', 'First pass on a chapter or targeted refresh', 'Progress & read status on device'],
            ['Visual State Labs', 'Scrub step-by-step pointers, stacks, heaps, and DP tables', 'Whenever a state transition feels abstract', 'Runs deterministically in-browser'],
            ['Notes & Spaced Recall', 'Write own-word summaries and answer memory checks blind', 'Immediately after reading and on days 1, 3, 7, 14, 30', 'Local workspace & exportable backup'],
            ['Reference Code Tabs', 'Compare Java, C++, and Python idioms side-by-side', 'After designing your plan in plain English', 'Static reference (run in local IDE)'],
          ],
        },
      },
      {
        id: 'reference-code-and-honest-offline',
        numberLabel: '00.3',
        heading: 'Static Reference Code vs. Honest Offline Downloads',
        paragraphs: [
          'Code snippets inside lessons are carefully verified static reference templates—prioritizing Java first alongside C++ and Python—so you can read idiomatic boundary handling and copy them into your local editor or terminal compiler (`javac`, `g++`, `python3`). Gradient deliberately labels these as static reference implementations rather than pretending an in-page text box is a live sandboxed online judge.',
          'Offline study follows the same honesty rule. Downloading a lesson or phase caches full lesson text, worked traces, recall cards, exercises, and bundled local SVG diagrams inside browser IndexedDB so you can study on flights or commutes. External reference links and embedded YouTube walkthroughs are explicitly marked as online-only (`offlineEligible: false`) rather than silently breaking without internet access.',
        ],
        callouts: [
          {
            kind: 'warning',
            title: 'Verify Your Own Code Before Peeking',
            body: 'Treat multi-language reference implementations as a verification check after you have written and hand-traced your own solution—never as a copy-paste shortcut.',
          },
        ],
      },
    ],
    recallQuestions: [
      {
        id: 'rc-ch00-intro-1',
        question: 'What are the four parts of a Gradient lesson study loop inside the three-column reader?',
        hint: 'Think from first reading to long-term retention.',
        answer: 'Read the concept & worked trace, test the transition in a Visual Lab or by hand, answer active-recall prompts blind while logging notes, and solve/schedule spaced exercise review.',
        explanation: 'Combining explanation, visualization, retrieval, and spaced practice prevents passive familiarity from masquerading as coding fluency.',
      },
      {
        id: 'rc-ch00-intro-2',
        question: 'Which assets are included in an offline lesson download, and which remain online-only?',
        answer: 'Lesson prose, worked traces, code templates, recall prompts, exercises, and local SVG diagrams cache offline; YouTube video embeds and external links require internet connectivity.',
        explanation: 'Gradient tracks explicit media availability metadata so offline downloads never misrepresent external streams as locally cached.',
      },
      {
        id: 'rc-ch00-intro-3',
        question: 'How should you use the Java, C++, and Python reference blocks in technical lessons?',
        answer: 'Design the invariant and dry-run your own solution first, then compare boundary checks, overflow guards, and data-structure choices against the static reference code.',
        explanation: 'Struggling through the boundary conditions independently builds the muscle memory needed in blank-editor interviews.',
      },
    ],
    revisionPoints: [
      'Gradient pairs structured chapters (00–43) with notes, active recall, spaced review, and interactive state labs.',
      'Code blocks are static multi-language reference implementations (Java default, plus C++ and Python), not a fake online judge.',
      'Offline caches store lesson text, traces, exercises, and local SVG diagrams while clearly excluding online-only video embeds.',
      'Write concise mistake notes after each session so future reviews target real failure modes.',
    ],
    exerciseGroups: [],
  }),

  defineLesson({
    id: 'dsa-ch00-course-roadmap',
    slug: 'course-roadmap',
    chapterNumber: 0,
    phaseId: 'welcome',
    orderInChapter: 2,
    title: 'Curriculum Roadmap & Study Plans',
    subtitle:
      'A complete phase-by-phase tour from Welcome through Phase 8, distinguishing mandatory core tracks from optional warmups and deep-dive specialties.',
    type: 'roadmap',
    priority: 'core',
    optional: false,
    officialRefUrl: officialAlgoMasterUrl('course-roadmap'),
    videoIds: [],
    diagramIds: ['diagram-ch00-roadmap'],
    sections: [
      {
        id: 'eleven-phase-progression',
        numberLabel: '00.1',
        heading: 'The 11-Phase Progression Architecture (Chapters 00–43)',
        paragraphs: [
          'Algorithms feel overwhelming when studied as a flat list of 300 disconnected tricks. Gradient organizes Chapters 00 through 43 into 11 deliberate phases where every layer unlocks the next: complexity analysis and recursion feed linear array patterns, linear patterns prepare linked structures and trees, trees and heaps enable graph traversal, and graph/recurrence intuition unlocks dynamic programming.',
          'Two blocks in the curriculum are intentionally marked Optional so experienced engineers do not waste weeks repeating basics, while beginners and competitive-leaning candidates have complete support when needed.',
        ],
        diagramId: 'diagram-ch00-roadmap',
      },
      {
        id: 'mandatory-vs-optional-map',
        numberLabel: '00.2',
        heading: 'Phase-by-Phase Tour: Core vs. Optional Tracks',
        paragraphs: [
          'Phase 0.5 (Chapters 04 and 05) offers a single-language syntax refresher across seven languages plus 65 foundational warmup drills; skip it freely if you already write loops, strings, hash maps, and basic recursion comfortably in your primary interview language.',
          'Similarly, inside Phase 7, Chapter 39 (Math & Geometry) is recommended for general interviews, whereas Chapters 40–42 (KMP/Rabin-Karp/Z string matching, Fenwick/Segment trees, and Sweep Line) are marked optional specialty depth for harder loops or competitive-style rounds.',
        ],
        table: {
          headers: ['Phase', 'Chapters', 'Status', 'Core Patterns & Outcomes'],
          rows: [
            ['Welcome', 'Ch 00', 'Mandatory', 'Orientation, roadmap planning, notes/review workflow'],
            ['Phase 0', 'Ch 01–03', 'Mandatory Core', 'UPCEC workflow, Big O runtime/space, 3 complexity drills, recursion stack, DS overview, pattern cues'],
            ['Phase 0.5', 'Ch 04–05', 'Optional', '7-language syntax refresher hub + 65 beginner coding warmups'],
            ['Phase 1', 'Ch 06–16', 'Mandatory Core / Rec.', 'Arrays, hashing, sorting, two pointers, sliding window, prefix sums, Kadane, binary search, cyclic sort, bits, matrices'],
            ['Phase 2', 'Ch 17–19', 'Mandatory Core', 'Linked lists, fast/slow & in-place reversal, stacks, monotonic stacks, queues, monotonic deques'],
            ['Phase 3', 'Ch 20–23', 'Mandatory Core', 'Backtracking trees, divide & conquer, binary trees, BSTs, prefix tries'],
            ['Phase 4', 'Ch 24–27', 'Mandatory Core', 'Heaps & Top-K, intervals, greedy proofs, custom data structure design (LRU/LFU)'],
            ['Phase 5', 'Ch 28–30', 'Mandatory Core / Rec.', 'Graph DFS/BFS, topological sort, Union-Find, Dijkstra/Bellman-Ford, MSTs, advanced graphs'],
            ['Phase 6', 'Ch 31–38', 'Mandatory Core / Rec.', '1D DP, 0/1 & unbounded knapsack, state machines, LIS, string DP, grid DP, interval & advanced DP'],
            ['Phase 7', 'Ch 39–42', 'Rec. + Optional (40–42)', 'Modular math & primes (Ch 39); optional string matching, BIT/segment trees, sweep line (Ch 40–42)'],
            ['Phase 8', 'Ch 43', 'Mandatory Core', 'Think-aloud communication, 45-min pacing, dry-run verification, timed rehearsal prompts'],
          ],
        },
      },
      {
        id: 'pacing-plans-8-to-16-weeks',
        numberLabel: '00.3',
        heading: 'Choosing an 8-, 12-, or 16-Week Preparation Plan',
        paragraphs: [
          'Pick a timeline that fits your weekly hours rather than rushing through chapters at the cost of retention. A strong interview score comes from clean execution on Phases 0–6 plus Phase 8, not from skimming Chapter 42 while still making off-by-one bugs in binary search.',
        ],
        table: {
          headers: ['Track', 'Audience', 'Weekly Commitment', 'Recommended Path'],
          rows: [
            ['8-Week Accelerated', 'Active engineers refreshing patterns', '10–12 hrs/week', 'Skip Phase 0.5; 2–3 core chapters/week across Phases 0–6 + Ch 39 + Phase 8'],
            ['12-Week Standard', 'Most candidates targeting SWE loops', '8–10 hrs/week', 'Optional Ch 04 skim; steady 1–2 chapters/week with spaced Review on days 1/3/7 + 2 weeks Phase 8 mocks'],
            ['16-Week Foundations', 'Returning after long break or new to DSA', '8–10 hrs/week', 'Complete Ch 04 + Ch 05 (65 warmups) in Weeks 1–3, then Phases 1–6 + Ch 39 + Phase 8'],
          ],
        },
        callouts: [
          {
            kind: 'tip',
            title: 'Gate Advancement on Explanation, Not Just Green Checks',
            body: 'Before moving past a core chapter, verify you can state the invariant, write the main loop from scratch, and defend time/space complexity aloud in under 2 minutes.',
          },
        ],
      },
    ],
    recallQuestions: [
      {
        id: 'rc-ch00-road-1',
        question: 'Which parts of the Gradient DSA Learn curriculum are explicitly optional?',
        answer: 'Phase 0.5 (Chapters 04–05: Language Refresher and Beginner Practice Path) and Chapters 40–42 in Phase 7 (String Matching, Advanced Trees, and Sweep Line).',
        explanation: 'Core interview readiness centers on Phase 0, Phases 1–6, Chapter 39, and Phase 8; optional modules support foundational ramp-up or specialized upper-tier rounds.',
      },
      {
        id: 'rc-ch00-road-2',
        question: 'When should a learner complete Phase 0.5 instead of jumping straight to Phase 1?',
        answer: 'Complete Phase 0.5 when syntax fluency, collection APIs (Map, Set, Deque, PriorityQueue), digit arithmetic, or basic loops still cause friction.',
        explanation: 'Separating language syntax friction from algorithmic pattern reasoning keeps Phase 1 focused on invariants rather than compiler errors.',
      },
      {
        id: 'rc-ch00-road-3',
        question: 'Why does Phase 8 (Coding Interview Playbook) sit at the end of the roadmap rather than only in Chapter 01?',
        answer: 'Chapter 01 establishes basic problem-solving habits early, while Phase 8 stress-tests those habits under realistic 45-minute pacing and dry-run rubrics once you command all core patterns.',
        explanation: 'Communication and time management fail differently when juggling graphs or DP under clock pressure.',
      },
    ],
    revisionPoints: [
      'Gradient organizes 44 chapters (00–43) across 11 dependency-ordered phases.',
      'Phase 0.5 (Ch 04–05) and Phase 7 Ch 40–42 are optional; Phases 0, 1–6, Ch 39, and Phase 8 form the core interview path.',
      'Match pacing to your background: 8 weeks (refresh), 12 weeks (standard), or 16 weeks (with Phase 0.5 warmups).',
      'Never sacrifice Phase 8 dry-runs and time budgeting to cram rare advanced structures.',
    ],
    exerciseGroups: [],
  }),

  defineLesson({
    id: 'dsa-ch00-community-and-workflow',
    slug: 'community-and-workflow',
    chapterNumber: 0,
    phaseId: 'welcome',
    orderInChapter: 3,
    title: 'Notes, Review Sync & Workspace Privacy',
    subtitle:
      'Turn daily mistakes into durable review cards, keep study records safe with backups, and understand how local workspace data stays separate from external links.',
    type: 'concept',
    priority: 'core',
    optional: false,
    officialRefUrl: officialAlgoMasterUrl('community-and-workflow'),
    videoIds: [],
    diagramIds: ['diagram-ch00-roadmap'],
    sections: [
      {
        id: 'notes-stars-and-review-sync',
        numberLabel: '00.1',
        diagramId: 'diagram-ch00-roadmap',
        heading: 'Syncing Lesson Notes & Stars into Your Review Loop',
        paragraphs: [
          'Every bug you hit during practice is valuable diagnostic data—if you record why it happened while it is still fresh. Inside Gradient, lesson notes save automatically on your device and surface alongside your Review workflow so you do not have to re-read an entire 2,000-word chapter before an interview.',
          'Star lessons where your mental model still feels brittle (for instance, monotonic deques or 0/1 knapsack loop direction), and keep notes concise and actionable: write the exact invariant, the edge case that tripped you, and a one-line fix rule.',
        ],
        bullets: [
          'Good note: "Shrink sliding window with WHILE, not IF; record shortest length INSIDE while loop before moving left++."',
          'Weak note: "Sliding window is tricky, review again." (Too vague to guide your future self under time pressure.)',
          'Star policy: star only lessons that needed hints or failed a dry run so your starred filter stays high-signal.',
        ],
      },
      {
        id: 'backup-safety-and-privacy',
        numberLabel: '00.2',
        heading: 'Local-First Storage, Draft Recovery & Backup Safety',
        paragraphs: [
          'Your notes, starred items, completion state, video bookmarks, and offline caches live locally inside your browser workspace storage. That local-first design keeps your reflections private and responsive—no third-party community site sees your scratch notes or weak-topic ratings.',
          'Because browser site data can be cleared if you switch machines, change browsers, or reset browser storage, export a study backup regularly from Settings/Backup. Note also that active tab drafts recover automatically if you refresh mid-edit, while only saved notes are bundled into exported study backups.',
        ],
        callouts: [
          {
            kind: 'warning',
            title: 'Protect Your Study History Before Clearing Browser Data',
            body: 'Export a JSON backup whenever you finish a major phase or before switching devices. Browser private/incognito windows discard IndexedDB and local storage when closed.',
          },
        ],
      },
      {
        id: 'external-community-boundaries',
        numberLabel: '00.3',
        heading: 'External Community Links vs. Focused Local Execution',
        paragraphs: [
          'Each lesson links to official reference materials (`officialRefUrl`) and, where authorized, playable public walkthrough videos or external AlgoMaster lessons. Clicking external links opens them outside your local study database without transmitting your notes, stars, or progress history.',
          'Use external discussions carefully: read peer solutions only after running UPCEC and writing your own attempt, and focus on comparing invariants rather than chasing micro-golfed one-liners that are unreadable in an interview.',
        ],
        table: {
          headers: ['Data / Action', 'Stored Where', 'Private to Your Workspace?', 'Included in Backup Export?'],
          rows: [
            ['Lesson notes & stars', 'Local workspace DB', 'Yes', 'Yes (once saved)'],
            ['Spaced review schedule & bookmarks', 'Local workspace DB', 'Yes', 'Yes'],
            ['Offline lesson & SVG cache', 'Browser IndexedDB cache', 'Yes', 'Re-downloadable per phase'],
            ['External reference / YouTube embeds', 'Remote origin on demand', 'No local notes sent', 'No (online-only links)'],
          ],
        },
      },
    ],
    recallQuestions: [
      {
        id: 'rc-ch00-comm-1',
        question: 'What makes a lesson note actually useful during a 5-minute pre-interview review?',
        answer: 'Recording the specific invariant, boundary condition, or failure mode you hit rather than generic summaries.',
        explanation: 'Actionable bug rules trigger instant pattern recall without forcing a full reread.',
      },
      {
        id: 'rc-ch00-comm-2',
        question: 'Why should you periodically export a study backup even though Gradient saves notes automatically?',
        answer: 'Notes and progress are stored locally in browser storage, which can be wiped when clearing browser data, using private sessions, or changing machines.',
        explanation: 'Periodic backup exports guarantee portability and protect months of study notes.',
      },
      {
        id: 'rc-ch00-comm-3',
        question: 'Does opening an external AlgoMaster or LeetCode link share your local Gradient notes or review ratings?',
        answer: 'No. External links open independently outside your local database; your private notes and mastery history stay in your workspace.',
        explanation: 'Gradient maintains a clean separation between local-first study state and outbound reference links.',
      },
    ],
    revisionPoints: [
      'Write concise bug-rule notes and star only genuinely tricky lessons so Review stays high-signal.',
      'Study notes, stars, and progress are private and local-first on your device.',
      'Export study backups regularly because browser storage resets or incognito sessions wipe local state.',
      'Compare external community solutions only after attempting your own UPCEC plan and dry run.',
    ],
    exerciseGroups: [],
  }),

  // ===========================================================================
  // CHAPTER 01: DSA & Structured Problem Solving
  // ===========================================================================
  defineLesson({
    id: 'dsa-ch01-dsa-overview',
    slug: 'dsa-overview',
    chapterNumber: 1,
    phaseId: '0',
    orderInChapter: 1,
    title: 'DSA Overview & Why Algorithmic Thinking Matters',
    subtitle:
      'What data structures and algorithms actually represent in production engineering, why interviewers test them, and how structural choices eliminate wasted work.',
    type: 'concept',
    priority: 'core',
    optional: false,
    officialRefUrl: officialAlgoMasterUrl('dsa-overview'),
    videoIds: ['vid-01-overview'],
    diagramIds: ['diagram-ch01-dsa-pillars'],
    sections: [
      {
        id: 'data-structures-and-algorithms-defined',
        numberLabel: '01.1',
        diagramId: 'diagram-ch01-dsa-pillars',
        heading: 'Core Idea: Organization Plus Transformation',
        paragraphs: [
          'A data structure is a physical memory arrangement paired with an operation contract—for example, placing integers side-by-side in an array for O(1) index arithmetic, or hashing keys into buckets for O(1) expected membership checks. An algorithm is a finite, deterministic sequence of transformations over that structure that preserves correctness invariants on every valid input.',
          'You cannot optimize an algorithm in isolation from its data structure. Switching from scanning a list to probing a hash set, maintaining a min-heap, or indexing a prefix array is often the entire difference between a solution that times out at 100,000 items and one that finishes in milliseconds.',
        ],
        callouts: [
          {
            kind: 'intuition',
            title: 'Data Structure = Cost Model',
            body: 'Every structure makes some operations cheap and others expensive. Pick the structure whose cheapest operations match what your inner loop runs most often.',
          },
        ],
      },
      {
        id: 'engineering-and-interview-signal',
        numberLabel: '01.2',
        heading: 'Why Algorithmic Reasoning Matters in Production & Interviews',
        paragraphs: [
          'In production systems, algorithmic choices govern latency, cloud compute bills, and tail outages: database engines rely on B-trees and hash indexes, build runners use topological sort, caches pair hash maps with doubly linked lists, and rate limiters depend on sliding windows or token buckets.',
          'In coding interviews, companies do not ask graph or tree questions expecting you to reimplement Dijkstra in production every week. They use bounded 45-minute problems as a standardized laboratory to measure four habits: clarifying ambiguity, spotting scaling bottlenecks, writing clean modular code without silent bugs, and reasoning accurately about edge cases.',
        ],
        table: {
          headers: ['Real Engineering System', 'Underlying DSA Concept', 'What Breaks Without It'],
          rows: [
            ['Database range & key lookup', 'B-Trees / Hash Indexing', 'Full table scans stall queries at O(n) per request'],
            ['Package manager & task DAGs', 'Topological Sort & Cycle Detection', 'Circular dependency deadlocks or out-of-order builds'],
            ['In-memory page / API caching', 'HashMap + Doubly Linked List (LRU)', 'Either slow O(n) eviction or unbounded RAM exhaustion'],
            ['Search bar autocomplete', 'Prefix Trie + Frequency Heap', 'Re-scanning entire dictionaries on every keystroke'],
            ['Log anomaly & rate limiting', 'Sliding Window / Monotonic Deque', 'Double-counting bursts or O(n*k) CPU spikes'],
          ],
        },
      },
      {
        id: 'worked-bottleneck-trace',
        numberLabel: '01.3',
        heading: 'Worked Example: Eliminating Repeated Work on Duplicate Detection',
        paragraphs: [
          'Consider checking whether any value appears twice in `nums = [4, 7, 1, 7, 9]`. A naive nested loop compares each element `nums[i]` against every later element `nums[j]` (`O(n^2)`), repeating work on elements we have already inspected. Storing previously visited numbers in a HashSet trades `O(n)` memory for `O(1)` lookup per step.',
        ],
        workedTrace: {
          title: 'Has Duplicate Scan via HashSet on [4, 7, 1, 7, 9]',
          input: 'nums = [4, 7, 1, 7, 9]',
          steps: [
            { step: 1, state: 'i = 0, x = 4, seen = {} -> insert 4 -> seen = {4}', note: '4 not in seen; record it.' },
            { step: 2, state: 'i = 1, x = 7, seen = {4} -> insert 7 -> seen = {4, 7}', note: '7 not in seen; record it.' },
            { step: 3, state: 'i = 2, x = 1, seen = {4, 7} -> insert 1 -> seen = {4, 7, 1}', note: '1 not in seen; record it.' },
            { step: 4, state: 'i = 3, x = 7, seen = {4, 7, 1} -> hit! return true', note: 'Immediate early exit at index 3 without touching index 4.' },
          ],
        },
      },
      {
        id: 'common-misconceptions',
        numberLabel: '01.4',
        heading: 'Common Misconceptions to Drop Early',
        paragraphs: [
          'Beginners often equate algorithmic skill with memorizing clever code snippets. When a problem changes slightly, memorized snippets collapse.',
        ],
        bullets: [
          'Trap 1 — Skipping brute force: Never feel embarrassed to state the simple brute-force baseline first. Naming what is slow in brute force tells you what structure fixes it.',
          'Trap 2 — Optimizing before correctness: Clever bit tricks or premature micro-optimizations on an unproven idea waste 15 interview minutes.',
          'Trap 3 — Ignoring space costs: Turning O(n^2) time into O(n) time by allocating O(n) space is usually great—unless the prompt explicitly states O(1) auxiliary space.',
        ],
      },
      {
        id: 'reference-implementations',
        numberLabel: '01.5',
        heading: 'Reference Code: Brute Force vs. HashSet Duplicate Detection',
        paragraphs: [
          'Compare the nested-loop baseline against the single-pass HashSet implementation in Java (default), C++, and Python.',
        ],
        codeBlocks: {
          java: {
            filename: 'DuplicateDetectionOverview.java',
            note: 'Static reference Java example comparing O(n^2) vs O(n) expected runtime.',
            code: `import java.util.HashSet;
import java.util.Set;

public class DuplicateDetectionOverview {
    // Baseline: O(n^2) time, O(1) space
    public static boolean containsDuplicateBrute(int[] nums) {
        for (int i = 0; i < nums.length; i++) {
            for (int j = i + 1; j < nums.length; j++) {
                if (nums[i] == nums[j]) return true;
            }
        }
        return false;
    }

    // Optimal space-time tradeoff: O(n) expected time, O(n) space
    public static boolean containsDuplicateFast(int[] nums) {
        Set<Integer> seen = new HashSet<>();
        for (int x : nums) {
            if (!seen.add(x)) {
                return true;
            }
        }
        return false;
    }

    public static void main(String[] args) {
        int[] sample = {4, 7, 1, 7, 9};
        System.out.println(containsDuplicateFast(sample)); // true
    }
}`,
          },
          cpp: {
            filename: 'duplicate_detection_overview.cpp',
            note: 'Static reference C++20 implementation using unordered_set.',
            code: `#include <iostream>
#include <unordered_set>
#include <vector>

bool containsDuplicateFast(const std::vector<int>& nums) {
    std::unordered_set<int> seen;
    seen.reserve(nums.size());
    for (int x : nums) {
        if (!seen.insert(x).second) {
            return true;
        }
    }
    return false;
}

int main() {
    std::vector<int> sample = {4, 7, 1, 7, 9};
    std::cout << std::boolalpha << containsDuplicateFast(sample) << "\\n"; // true
}`,
          },
          python: {
            filename: 'duplicate_detection_overview.py',
            note: 'Static reference Python example.',
            code: `def contains_duplicate_fast(nums: list[int]) -> bool:
    seen: set[int] = set()
    for x in nums:
        if x in seen:
            return True
        seen.add(x)
    return False`,
          },
        },
      },
    ],
    recallQuestions: [
      {
        id: 'rc-ch01-over-1',
        question: 'Why does changing the underlying data structure often matter more than tuning loop instructions?',
        answer: 'Because a data structure sets the asymptotic cost of repeated lookups, inserts, and deletions (for example, O(n) linear scan vs O(1) expected hash lookup).',
        explanation: 'At n = 10^5, improving O(n^2) to O(n) cuts work by ~100,000x, whereas micro-optimizing constants yields ~2x.',
      },
      {
        id: 'rc-ch01-over-2',
        question: 'Name three production engineering components powered directly by core DSA patterns.',
        answer: 'Database B-tree/hash indexes, task scheduler topological sorting, and LRU cache eviction (HashMap + doubly linked list).',
        explanation: 'Algorithmic structures protect production services against latency spikes and resource exhaustion at scale.',
      },
      {
        id: 'rc-ch01-over-3',
        question: 'Why should you articulate a brute-force approach first in an interview even if you know it is too slow?',
        answer: 'It establishes a verified correctness baseline and exposes the exact repeated work or bottleneck that motivates an optimal data structure.',
        explanation: 'Interviewers want to watch structured diagnosis, not lucky guessing.',
      },
    ],
    revisionPoints: [
      'A data structure defines memory layout + operation costs; an algorithm transforms state while maintaining invariants.',
      'Stating a brute-force baseline first surfaces the bottleneck you need to eliminate.',
      'Trading O(n) auxiliary space (HashSet/HashMap) frequently eliminates an entire O(n) inner loop.',
      'Production reliability depends on choosing the right cost model for reads, writes, and memory.',
    ],
    exerciseGroups: [],
  }),

  defineLesson({
    id: 'dsa-ch01-coding-interview-workflow',
    slug: 'coding-interview-workflow',
    chapterNumber: 1,
    phaseId: '0',
    orderInChapter: 2,
    title: 'The Coding Interview Workflow End-to-End',
    subtitle:
      'How a 45-minute coding round unfolds from initial problem clarification and tradeoff alignment through clean implementation and manual verification.',
    type: 'concept',
    priority: 'core',
    optional: false,
    officialRefUrl: officialAlgoMasterUrl('coding-interview-workflow'),
    videoIds: ['vid-01-workflow'],
    diagramIds: ['diagram-ch01-upcec'],
    sections: [
      {
        id: 'anatomy-of-45-minute-round',
        numberLabel: '01.1',
        diagramId: 'diagram-ch01-upcec',
        heading: 'The Five Stages of a 45-Minute Coding Loop',
        paragraphs: [
          'Strong candidates rarely rush to the keyboard in the first two minutes. Interviewers evaluate the entire problem-solving lifecycle: how you narrow an underspecified prompt, compare competing designs before committing, translate a chosen invariant into readable code, and catch your own bugs before hitting run.',
          'Think of the interview as a collaborative design review compressed into 45 minutes. Keeping your interviewer aligned at each gate ensures that if a subtle assumption is wrong, you catch it at minute 4 instead of rewriting 50 lines at minute 34.',
        ],
        table: {
          headers: ['Window', 'Phase', 'Concrete Goal', 'Alignment Check with Interviewer'],
          rows: [
            ['00–05 min', 'Clarify & Example', 'Lock input types, scale, edge cases, and trace 1–2 concrete examples', '"Does this example capture the rules, and can inputs be empty or negative?"'],
            ['05–13 min', 'Tradeoffs & Plan', 'Compare brute force vs optimal structure; confirm time/space fits constraints', '"HashMap gives O(n) time / O(n) space vs sorting O(n log n) / O(1) space—prefer O(n)?"'],
            ['13–32 min', 'Implement Cleanly', 'Write modular helpers, clear variable names, and explicit boundary guards', 'Narrate invariants briefly as you write key loops rather than coding silently'],
            ['32–40 min', 'Dry Run & Edge Check', 'Trace written code line-by-line on empty, tiny, duplicate, and skewed cases', 'Update a state table directly from your code, not from memory'],
            ['40–45 min', 'Complexity & Follow-ups', 'State tight time/space bounds and adapt to scale or streaming twists', 'Explain why amortized bounds hold and what changes under new constraints'],
          ],
        },
      },
      {
        id: 'clarification-checklist',
        numberLabel: '01.2',
        heading: 'High-Leverage Questions to Ask Before Designing',
        paragraphs: [
          'Two lines of clarifying questions can completely change the optimal algorithm. For instance, finding two elements summing to target requires sorting or a HashMap on an unsorted array, whereas an already-sorted array admits O(1)-space Two Pointers.',
        ],
        bullets: [
          'Input bounds & size: How large can n be (10^2 vs 10^5 vs 10^9)? Do element sums exceed 32-bit signed integers?',
          'Value domain: Are negative numbers, zeros, duplicates, or Unicode characters allowed?',
          'Order & mutability: Is the input sorted? May I mutate the input array in place, or must it stay untouched?',
          'Invalid / empty behavior: What should be returned for empty inputs, null roots, disconnected graphs, or when no answer exists?',
        ],
      },
      {
        id: 'worked-tradeoff-negotiation',
        numberLabel: '01.3',
        heading: 'Worked Walkthrough: Negotiating Brute Force to Optimal Tradeoff',
        paragraphs: [
          'Suppose the prompt asks: "Return any two indices whose values sum to `target`, or `[-1, -1]` if none exist." Even if you recognize HashMap Two-Sum immediately, walking cleanly through the progression demonstrates mastery of tradeoffs rather than pattern recall.',
        ],
        workedTrace: {
          title: 'Design Alignment Trace Before Coding',
          input: 'Prompt: Return pair of indices summing to target; n <= 10^5, unsorted, negatives allowed',
          steps: [
            { step: 1, state: 'Clarify: unsorted, n <= 10^5, negative values allowed, return indices not values', note: 'Eliminates sorting in place without tracking original indices.' },
            { step: 2, state: 'Baseline: double loop checks every (i, j) -> O(n^2) time, O(1) space', note: 'Too slow for n = 10^5 (~5 * 10^9 checks).' },
            { step: 3, state: 'Alternative: sort (val, idx) pairs + Two Pointers -> O(n log n) time, O(n) space', note: 'Valid, avoids hash collisions, useful if memory locality matters.' },
            { step: 4, state: 'Optimal: single-pass HashMap value -> index -> O(n) expected time, O(n) space', note: 'Interviewer agrees; proceed to code with confidence.' },
          ],
        },
        callouts: [
          {
            kind: 'invariant',
            title: 'Never Write Code Without a Named Invariant',
            body: 'Before typing loop headers, state one sentence describing what your variables guarantee at the start of every iteration (for example: "map stores every value strictly before index i").',
          },
        ],
      },
      {
        id: 'common-workflow-traps',
        numberLabel: '01.4',
        heading: 'Common Workflow Mistakes',
        paragraphs: [
          'Even strong problem-solvers lose offers when poor workflow habits obscure their reasoning.',
        ],
        bullets: [
          'Coding in silence for 15 minutes: If you drift onto the wrong requirement, the interviewer cannot help you early.',
          'Fighting interviewer hints: A hint is rarely a trap—it is a calibration signal. Pause, repeat what they suggested, and integrate it.',
          'Writing messy one-letter variables (`a`, `b`, `tmp2`) and giant 60-line monoliths: Extracting a small helper like `isValid(mid)` keeps bugs visible and speeds up dry runs.',
        ],
      },
      {
        id: 'clean-modular-template',
        numberLabel: '01.5',
        heading: 'Reference Example: Modular Interview-Grade Code',
        paragraphs: [
          'Notice how clean helper separation, guard checks at the top, and explicit types make dry runs effortless in Java and C++.',
        ],
        codeBlocks: {
          java: {
            filename: 'InterviewWorkflowExample.java',
            note: 'Clean modular Java solution with boundary guard and explicit 64-bit safety note.',
            code: `import java.util.HashMap;
import java.util.Map;

public class InterviewWorkflowExample {
    public static int[] findPairIndices(int[] nums, int target) {
        if (nums == null || nums.length < 2) {
            return new int[]{-1, -1};
        }
        // Invariant: seenIndex stores nums[0..i-1] -> earliest index
        Map<Long, Integer> seenIndex = new HashMap<>();
        for (int i = 0; i < nums.length; i++) {
            long needed = (long) target - nums[i];
            Integer matchIdx = seenIndex.get(needed);
            if (matchIdx != null) {
                return new int[]{matchIdx, i};
            }
            seenIndex.putIfAbsent((long) nums[i], i);
        }
        return new int[]{-1, -1};
    }

    public static void main(String[] args) {
        int[] ans = findPairIndices(new int[]{3, 8, -2, 5, 11}, 9);
        System.out.println("[" + ans[0] + ", " + ans[1] + "]"); // [2, 4] -> -2 + 11 = 9
    }
}`,
          },
          cpp: {
            filename: 'interview_workflow_example.cpp',
            note: 'Clean C++20 solution casting subtraction to long long to prevent signed overflow.',
            code: `#include <iostream>
#include <unordered_map>
#include <vector>

std::vector<int> findPairIndices(const std::vector<int>& nums, int target) {
    if (nums.size() < 2) {
        return {-1, -1};
    }
    std::unordered_map<long long, int> seenIndex;
    seenIndex.reserve(nums.size());
    for (int i = 0; i < static_cast<int>(nums.size()); ++i) {
        long long needed = static_cast<long long>(target) - nums[i];
        auto it = seenIndex.find(needed);
        if (it != seenIndex.end()) {
            return {it->second, i};
        }
        seenIndex.emplace(static_cast<long long>(nums[i]), i);
    }
    return {-1, -1};
}

int main() {
    auto ans = findPairIndices({3, 8, -2, 5, 11}, 9);
    std::cout << "[" << ans[0] << ", " << ans[1] << "]\\n"; // [2, 4]
}`,
          },
        },
      },
    ],
    recallQuestions: [
      {
        id: 'rc-ch01-wf-1',
        question: 'In a 45-minute coding interview, roughly how long should you spend clarifying and planning before writing code?',
        answer: 'About 10 to 13 minutes total (first ~5 min clarifying constraints & examples, next ~5–8 min agreeing on brute force -> optimal tradeoffs).',
        explanation: 'Investing ~12 minutes upfront prevents rewriting an entire wrong approach 25 minutes into the round.',
      },
      {
        id: 'rc-ch01-wf-2',
        question: 'List four clarifying dimensions you should resolve before committing to a data structure.',
        answer: 'Input scale (n), value domain (negatives/overflow/duplicates), order/mutability rules, and empty/no-answer return contracts.',
        explanation: 'Each constraint directly alters whether sorting, hashing, two pointers, or 64-bit types are valid.',
      },
      {
        id: 'rc-ch01-wf-3',
        question: 'Why does casting `target - nums[i]` to 64-bit integer matter when `nums[i]` can be negative?',
        answer: 'In 32-bit signed arithmetic, subtracting a large negative `nums[i]` from a large positive `target` overflows `INT_MAX`.',
        explanation: 'Catching signed overflow unprompted signals strong production-coding awareness.',
      },
    ],
    revisionPoints: [
      'Follow the 5-stage 45-minute cadence: Clarify (0–5) -> Plan (5–13) -> Code (13–32) -> Dry Run (32–40) -> Follow-ups (40–45).',
      'Always lock input bounds, negatives, duplicates, sortedness, mutability, and empty behavior before designing.',
      'State your loop invariant and confirm time/space tradeoffs aloud before writing implementation code.',
      'Cast arithmetic to `long`/`long long` when differences or sums can breach 32-bit limits.',
    ],
    exerciseGroups: [],
  }),

  defineLesson({
    id: 'dsa-ch01-upcec-problem-solving-method',
    slug: 'upcec-problem-solving-method',
    chapterNumber: 1,
    phaseId: '0',
    orderInChapter: 3,
    title: 'The UPCEC Problem-Solving Method',
    subtitle:
      'A disciplined five-step execution checklist—Understand, Plan, Code, Edge-cases, Complexity—applied end-to-end on a concrete worked mini-example.',
    type: 'concept',
    priority: 'core',
    optional: false,
    officialRefUrl: officialAlgoMasterUrl('upcec-problem-solving-method'),
    videoIds: ['vid-01-upcec'],
    diagramIds: ['diagram-ch01-upcec'],
    sections: [
      {
        id: 'upcec-five-steps',
        numberLabel: '01.1',
        heading: 'Core Idea: Why Structured Checklists Beat Improvisation',
        paragraphs: [
          'Under interview pressure, working memory shrinks. Without a repeatable checklist, candidates routinely misread a rule, code before proving the loop condition, forget single-element edge cases, or guess complexity wrong at the end.',
          'UPCEC gives you five sequential gates so your brain handles one responsibility at a time: Understand the problem and constraints, Plan from baseline to optimal invariant, Code cleanly, verify Edge-cases via literal dry runs, and defend Complexity.',
        ],
        diagramId: 'diagram-ch01-upcec',
        table: {
          headers: ['Step', 'Core Question Answered', 'Exit Gate Before Moving On'],
          rows: [
            ['U — Understand', 'What are the exact inputs, outputs, invariants, and constraints?', 'Walk through 1 normal example and 1 tricky edge example by hand'],
            ['P — Plan', 'What is brute force, what is the bottleneck, and what invariant fixes it?', 'Confirm optimal approach fits constraint budget `n`'],
            ['C — Code', 'How do I express the plan cleanly with helpers and guards?', 'Readable variables, clear base/loop bounds, zero hidden mutation surprises'],
            ['E — Edge-cases', 'Where could empty, 1-element, duplicate, negative, or max inputs fail?', 'Trace written lines against at least 2 boundary inputs'],
            ['C — Complexity', 'What are the exact time and auxiliary space bounds?', 'Account for loops, recursion stack depth, sorting, and copies'],
          ],
        },
      },
      {
        id: 'worked-mini-example-upcec',
        numberLabel: '01.2',
        heading: 'Worked Mini-Example: Applying UPCEC to Pair-Sum Existence',
        paragraphs: [
          'Let us apply every UPCEC gate to a classic problem: "Given a SORTED non-decreasing integer array `nums` and an integer `target`, return `true` if two distinct indices sum to `target`, otherwise `false`."',
          'Watch how Step U ("already sorted!") changes Step P completely: unlike unsorted Two-Sum where we spent O(n) memory for a HashMap, sorted order unlocks O(1) space via converging Two Pointers (`left = 0`, `right = n - 1`).',
        ],
        workedTrace: {
          title: 'UPCEC End-to-End Trace on Sorted Pair Sum ([1, 2, 4, 6, 8, 11], target = 10)',
          input: 'nums = [1, 2, 4, 6, 8, 11], target = 10',
          steps: [
            { step: 1, state: '[U] Sorted array, two distinct indices i < j, n <= 10^5, negatives possible', note: 'Confirm returning boolean; array length < 2 returns false.' },
            { step: 2, state: '[P] Brute force O(n^2) vs HashSet O(n) space vs Two Pointers O(n) time, O(1) space', note: 'Pick Two Pointers: if nums[l]+nums[r] < target increment l; if > target decrement r.' },
            { step: 3, state: '[C] l = 0 (1), r = 5 (11) -> sum 12 > 10 -> r-- to 4 (8)', note: 'Sum too big, discard largest partner 11 safely because nums[l] is already minimum.' },
            { step: 4, state: '[C] l = 0 (1), r = 4 (8) -> sum 9 < 10 -> l++ to 1 (2)', note: 'Sum too small, discard smallest partner 1 safely because nums[r] is maximum remaining.' },
            { step: 5, state: '[C] l = 1 (2), r = 4 (8) -> sum 10 == target -> return true', note: 'Found indices (1, 4) with distinct pointers l < r.' },
            { step: 6, state: '[E/C] Check nums = [] and nums = [5] (loop l < r never runs -> false), check overflow via long', note: 'Time O(n) as l + (n - 1 - r) increases each step; extra space O(1).' },
          ],
        },
        callouts: [
          {
            kind: 'invariant',
            title: 'Why Plan (P) Must Precede Code (C)',
            body: 'Because the array is sorted, any pair outside `[left..right]` has already been proven incapable of summing to `target`. Once you know that invariant, the `while (left < right)` code writes itself in six lines.',
          },
        ],
      },
      {
        id: 'common-upcec-mistakes',
        numberLabel: '01.3',
        heading: 'Common Mistakes When Skipping UPCEC Gates',
        paragraphs: [
          'Skipping a single UPCEC stage produces predictable bugs across every chapter ahead.',
        ],
        bullets: [
          'Skipping U: Missing "already sorted" leads to an unnecessary O(n) HashMap; missing "distinct indices" allows `left <= right` to pair an element with itself.',
          'Skipping P: Writing loops before proving why advancing `left` or `right` never skips a valid answer.',
          'Skipping E: Returning `true` on `[5], target = 10` because `left <= right` checked `5 + 5 = 10`, or overflowing `int` when adding `nums[left] + nums[right]`.',
          'Skipping C: Forgetting hidden space inside recursive calls or string concatenation inside loops.',
        ],
      },
      {
        id: 'upcec-reference-code',
        numberLabel: '01.4',
        heading: 'Reference Implementations of the Mini-Example',
        paragraphs: [
          'Notice how both Java and C++ guard `nums.length < 2`, preserve strict `left < right` distinctness, and cast to 64-bit sums.',
        ],
        codeBlocks: {
          java: {
            filename: 'UpcecSortedPairSum.java',
            note: 'Reference Java implementation following UPCEC edge & overflow guards.',
            code: `public class UpcecSortedPairSum {
    public static boolean hasPairWithSum(int[] nums, int target) {
        if (nums == null || nums.length < 2) {
            return false;
        }
        int left = 0;
        int right = nums.length - 1;
        while (left < right) {
            long sum = (long) nums[left] + nums[right];
            if (sum == target) {
                return true;
            } else if (sum < target) {
                left++;
            } else {
                right--;
            }
        }
        return false;
    }

    public static void main(String[] args) {
        int[] nums = {1, 2, 4, 6, 8, 11};
        System.out.println(hasPairWithSum(nums, 10)); // true (2 + 8)
        System.out.println(hasPairWithSum(new int[]{5}, 10)); // false
    }
}`,
          },
          cpp: {
            filename: 'upcec_sorted_pair_sum.cpp',
            note: 'Reference C++20 implementation.',
            code: `#include <iostream>
#include <vector>

bool hasPairWithSum(const std::vector<int>& nums, int target) {
    if (nums.size() < 2) return false;
    int left = 0;
    int right = static_cast<int>(nums.size()) - 1;
    while (left < right) {
        long long sum = static_cast<long long>(nums[left]) + nums[right];
        if (sum == target) return true;
        if (sum < target) {
            ++left;
        } else {
            --right;
        }
    }
    return false;
}

int main() {
    std::cout << std::boolalpha << hasPairWithSum({1, 2, 4, 6, 8, 11}, 10) << "\\n"; // true
}`,
          },
          python: {
            filename: 'upcec_sorted_pair_sum.py',
            note: 'Reference Python implementation.',
            code: `def has_pair_with_sum(nums: list[int], target: int) -> bool:
    left, right = 0, len(nums) - 1
    while left < right:
        pair_sum = nums[left] + nums[right]
        if pair_sum == target:
            return True
        if pair_sum < target:
            left += 1
        else:
            right -= 1
    return False`,
          },
        },
      },
    ],
    recallQuestions: [
      {
        id: 'rc-ch01-upcec-1',
        question: 'What do the five letters of UPCEC stand for, in order?',
        answer: 'Understand, Plan, Code, Edge-cases, Complexity.',
        explanation: 'Each stage separates comprehension, algorithm design, coding, verification, and scaling proof.',
      },
      {
        id: 'rc-ch01-upcec-2',
        question: 'In the sorted pair-sum mini-example, what breaks if you write `while (left <= right)` instead of `while (left < right)`?',
        answer: 'When `left == right`, the loop tests `nums[left] + nums[left]`—illegally pairing a single element with itself.',
        explanation: 'Checking distinct-index edge cases on a single-element array `[5]` with `target = 10` catches this immediately.',
      },
      {
        id: 'rc-ch01-upcec-3',
        question: 'Why did noticing "sorted input" during Understand (U) improve the Plan (P) space bound?',
        answer: 'Sorted order provides monotonicity so converging Two Pointers find a pair in O(n) time and O(1) space instead of an O(n) HashMap.',
        explanation: 'Checking preconditions before choosing a data structure saves auxiliary memory.',
      },
    ],
    revisionPoints: [
      'UPCEC: Understand -> Plan -> Code -> Edge-cases -> Complexity.',
      'Exit Understand only after testing 1 normal and 1 tricky edge example by hand.',
      'Exit Plan only when your invariant justifies why discarding states cannot lose the answer.',
      'Test empty, single-element, duplicate, negative, and overflow cases in Edge-cases before declaring done.',
    ],
    exerciseGroups: [],
  }),

  // ===========================================================================
  // CHAPTER 02: Big O Time, Space & Complexity Drills
  // ===========================================================================
  defineLesson({
    id: 'dsa-ch02-big-o-notation',
    slug: 'big-o-notation',
    chapterNumber: 2,
    phaseId: '0',
    orderInChapter: 1,
    title: 'Big O Notation & Constraint Budgets',
    subtitle:
      'Asymptotic growth rates, dropping constants and lower terms, and translating input size constraints (10^4 vs 10^5 vs 10^9) into target complexity classes.',
    type: 'concept',
    priority: 'core',
    optional: false,
    officialRefUrl: officialAlgoMasterUrl('big-o-notation'),
    videoIds: ['vid-02-bigo'],
    diagramIds: ['diagram-ch02-bigo'],
    labId: 'big-o-growth',
    sections: [
      {
        id: 'asymptotic-intuition',
        numberLabel: '02.1',
        heading: 'Core Idea: Measuring Growth Rate Instead of Wall-Clock Seconds',
        paragraphs: [
          'Timing a program in milliseconds depends on your laptop CPU, language compiler, and background processes. Big O notation removes machine noise by asking a cleaner question: as input size `n` grows very large, how does the number of elementary operations scale?',
          'Formally, `f(n) = O(g(n))` means there exist positive constants `c` and `n0` such that `f(n) <= c * g(n)` for all `n >= n0`. Practically, this gives two simplification rules: drop leading constant multipliers (`3n` -> `O(n)`) and drop dominated lower-order terms (`n^2 + 50n + 100` -> `O(n^2)`), because as `n` reaches `100,000`, `n^2` (`10^10`) completely dwarfs `50n` (`5 * 10^6`).',
        ],
        diagramId: 'diagram-ch02-bigo',
      },
      {
        id: 'constraint-to-complexity-table',
        numberLabel: '02.2',
        heading: 'Predicting Target Complexity from Input Constraints',
        paragraphs: [
          'In coding interviews and algorithmic challenges, a typical 1-second execution budget handles roughly `10^7` to `10^8` simple operations. Reading `n` in the problem statement immediately narrows which Big O classes can pass.',
        ],
        table: {
          headers: ['Input Constraint n', 'Max Safe Complexity', 'Typical Pattern Family', 'Rough Ops at Upper Bound'],
          rows: [
            ['n <= 10 – 12', 'O(n!)', 'Permutations, TSP brute force', '11! ≈ 4.0 * 10^7'],
            ['n <= 20 – 24', 'O(2^n) or O(n * 2^n)', 'Subsets, backtracking, bitmask DP', '2^20 ≈ 1.0 * 10^6'],
            ['n <= 400 – 500', 'O(n^3)', 'Floyd-Warshall, interval/partition DP', '400^3 ≈ 6.4 * 10^7'],
            ['n <= 2,000 – 10^4', 'O(n^2)', 'Pairwise comparison, 2D string/grid DP', '10^4^2 = 10^8 (tight in C++/Java)'],
            ['n <= 10^5 – 2*10^5', 'O(n log n) or O(n)', 'Sorting, heaps, binary search, two pointers, sliding window, prefix sum', '10^5 log2(10^5) ≈ 1.7 * 10^6'],
            ['n <= 10^7', 'O(n) tight pass', 'Linear sieve, counting sort, primitive array scan', '10^7 simple ops'],
            ['n >= 10^9', 'O(log n) or O(1)', 'Binary search on answer, modular power, math formula', 'log2(10^9) ≈ 30 ops'],
          ],
        },
        callouts: [
          {
            kind: 'tip',
            title: 'Read Constraints Before Brainstorming',
            body: 'If `n <= 10^5`, an `O(n^2)` nested loop performs `10^10` checks and fails instantly. Knowing that at second 10 saves you from pursuing quadratic ideas.',
          },
        ],
      },
      {
        id: 'worked-growth-trace-and-lab',
        numberLabel: '02.3',
        heading: 'Worked Scaling Trace & Interactive Big O Lab',
        paragraphs: [
          'Compare exact operation counts as `n` doubles from `1` through `16`—and step through the Big O Growth Lab below to watch `O(n^2)` diverge sharply from `O(n log n)` and `O(log n)` even on tiny inputs.',
        ],
        workedTrace: {
          title: 'Scaling Divergence as n Doubles: 1 -> 2 -> 4 -> 8 -> 16',
          input: 'nValues = [1, 2, 4, 8, 16]',
          steps: [
            { step: 1, state: 'n = 1: O(1)=1, O(log n)=0, O(n)=1, O(n log n)=0, O(n^2)=1', note: 'At tiny n, quadratic looks harmless.' },
            { step: 2, state: 'n = 4: O(1)=1, O(log n)=2, O(n)=4, O(n log n)=8, O(n^2)=16', note: 'Quadratic already performs 4x linear work.' },
            { step: 3, state: 'n = 8: O(1)=1, O(log n)=3, O(n)=8, O(n log n)=24, O(n^2)=64', note: 'O(log n) barely grew by 1 step while O(n^2) jumped 4x.' },
            { step: 4, state: 'n = 16: O(1)=1, O(log n)=4, O(n)=16, O(n log n)=64, O(n^2)=256', note: 'At n = 100,000, O(n^2) hits 10 billion while O(n log n) stays ~1.66 million.' },
          ],
        },
        labPresetId: 'big-o-powers-of-2',
      },
      {
        id: 'common-bigo-traps',
        numberLabel: '02.4',
        heading: 'Common Mistakes & Edge Nuances',
        paragraphs: [
          'Dropping constants does not mean constants never matter, nor does `n` always refer to the array length.',
        ],
        bullets: [
          'Confusing multiple independent variables: Two arrays of sizes `n` and `m` yield `O(n + m)` or `O(n * m)`—never lazily collapse both to `n`.',
          'String concatenation inside a loop: Appending to an immutable `String` in Java or Python creates `1 + 2 + ... + n = O(n^2)` work even inside a single `for` loop.',
          'Value magnitude vs. count: Checking primes up to `n` by loop `i * i <= value` scales with `sqrt(value)`, while loop over `k` elements scales with `k * sqrt(maxVal)`.',
        ],
      },
      {
        id: 'bigo-java-cpp-examples',
        numberLabel: '02.5',
        heading: 'Reference Examples: Four Asymptotic Classes in Java & C++',
        paragraphs: [
          'Inspect how loop structure directly dictates `O(1)`, `O(log n)`, `O(n)`, and `O(n^2)` operation counts in Java and C++.',
        ],
        codeBlocks: {
          java: {
            filename: 'BigOClassesDemo.java',
            note: 'Reference Java demonstration of O(1), O(log n), O(n), and O(n^2) operation counts.',
            code: `public class BigOClassesDemo {
    // O(1): constant arithmetic regardless of n
    public static long constantSum(long n) {
        return n * (n + 1) / 2;
    }

    // O(log n): halves search value every iteration
    public static int countHalvings(int n) {
        int steps = 0;
        for (int cur = n; cur > 1; cur /= 2) {
            steps++;
        }
        return steps;
    }

    // O(n): single linear pass
    public static long linearSum(int[] arr) {
        long total = 0;
        for (int x : arr) total += x;
        return total;
    }

    // O(n^2): all unordered pairs
    public static long countPairs(int n) {
        long pairs = 0;
        for (int i = 0; i < n; i++) {
            for (int j = i + 1; j < n; j++) {
                pairs++;
            }
        }
        return pairs;
    }

    public static void main(String[] args) {
        System.out.println("O(1) sum(100): " + constantSum(100));
        System.out.println("O(log n) halvings(1024): " + countHalvings(1024));
        System.out.println("O(n^2) pairs(100): " + countPairs(100));
    }
}`,
          },
          cpp: {
            filename: 'big_o_classes_demo.cpp',
            note: 'Reference C++20 equivalents across O(1), O(log n), O(n), and O(n^2).',
            code: `#include <iostream>
#include <vector>

long long constantSum(long long n) {
    return n * (n + 1) / 2;
}

int countHalvings(int n) {
    int steps = 0;
    for (int cur = n; cur > 1; cur /= 2) {
        ++steps;
    }
    return steps;
}

long long linearSum(const std::vector<int>& arr) {
    long long total = 0;
    for (int x : arr) total += x;
    return total;
}

long long countPairs(int n) {
    long long pairs = 0;
    for (int i = 0; i < n; ++i) {
        for (int j = i + 1; j < n; ++j) {
            ++pairs;
        }
    }
    return pairs;
}

int main() {
    std::cout << constantSum(100) << " " << countHalvings(1024) << " " << countPairs(100) << "\\n";
}`,
          },
        },
      },
    ],
    recallQuestions: [
      {
        id: 'rc-ch02-bigo-1',
        question: 'If a problem specifies `n <= 10^5` with a 1-second limit, which Big O classes pass safely and which will time out?',
        answer: 'O(n log n), O(n), O(log n), and O(1) pass safely (~1.7M ops or less); O(n^2) reaches 10^10 operations and times out.',
        explanation: 'A 1-second budget supports roughly 10^7–10^8 elementary operations.',
      },
      {
        id: 'rc-ch02-bigo-2',
        question: 'Why does `5n^2 + 400n + 9000` simplify to `O(n^2)`?',
        answer: 'As n grows large, the highest-degree term `n^2` dominates linear and constant terms, and Big O absorbs constant factors like `5`.',
        explanation: 'When n = 100,000, `5n^2 = 5 * 10^10` whereas `400n = 4 * 10^7` (less than 0.1% of the total).',
      },
      {
        id: 'rc-ch02-bigo-3',
        question: 'What complexity does `n <= 20` typically signal in an interview prompt?',
        answer: 'Exponential O(2^n) or O(n * 2^n) algorithms such as subset backtracking or bitmask DP.',
        explanation: '2^20 ≈ 1,048,576, which comfortably fits within a single second.',
      },
      {
        id: 'rc-ch02-bigo-4',
        question: 'Why is `O(n + m)` different from `O(n * m)` when processing two separate arrays of lengths `n` and `m`?',
        answer: 'Sequential scans add (`O(n + m)`), whereas nested loops pairing every item of A with every item of B multiply (`O(n * m)`).',
        explanation: 'Keeping distinct input dimensions `n` and `m` prevents falsely assuming `n == m`.',
      },
    ],
    revisionPoints: [
      'Big O measures operation scaling as `n -> infinity`, dropping constants and dominated terms.',
      'Check constraints immediately: `n <= 20` -> `2^n`, `n <= 10^4` -> `n^2`, `n <= 10^5` -> `n log n` / `n`, `n >= 10^9` -> `log n`.',
      'Keep distinct variables `n` and `m` when analyzing multi-input algorithms (`O(n + m)` vs `O(n * m)`).',
      'Beware hidden costs inside single loops such as repeated immutable string concatenation (`O(n^2)`).',
    ],
    exerciseGroups: [],
  }),

  defineLesson({
    id: 'dsa-ch02-runtime-complexity-patterns',
    slug: 'runtime-complexity-patterns',
    chapterNumber: 2,
    phaseId: '0',
    orderInChapter: 2,
    title: 'Common Runtime Complexity Patterns',
    subtitle:
      'Analyze sequential passes, triangular and geometric nested loops, O(n log n) divide-and-conquer merges, and branching exponential recursion.',
    type: 'concept',
    priority: 'core',
    optional: false,
    officialRefUrl: officialAlgoMasterUrl('runtime-complexity-patterns'),
    videoIds: ['vid-02-runtime'],
    diagramIds: ['diagram-ch02-complexity-cheat'],
    sections: [
      {
        id: 'addition-vs-multiplication-rules',
        numberLabel: '02.1',
        diagramId: 'diagram-ch02-complexity-cheat',
        heading: 'Sequential Passes vs. Nested Loops',
        paragraphs: [
          'Two sequential blocks—such as building a frequency map in `O(n)` and then scanning an array of size `m` in `O(m)`—add their costs: `O(n + m)`. Only when one block executes *inside every iteration* of another block do their bounds multiply.',
          'Never guess Big O solely by counting nested braces! A `while` loop nested inside a `for` loop can still be `O(n)` total if the inner pointer moves monotonically forward across all iterations (like Sliding Window), whereas a single `for` loop calling an `O(n)` sort or `contains` check inside its body is secretly `O(n^2)` or `O(n^2 log n)`.',
        ],
        table: {
          headers: ['Loop / Recursion Shape', 'Exact Iteration Sum', 'Tight Bound', 'Classic Trap'],
          rows: [
            ['Two back-to-back loops over `n` and `m`', '`n + m`', '`O(n + m)`', 'Multiplying sequential loops into `O(n * m)`'],
            ['Triangular nested (`j = i..n-1`)', '`n + (n-1) + ... + 1 = n(n+1)/2`', '`O(n^2)`', 'Thinking `j = i` makes it `O(n log n)`'],
            ['Geometric doubling (`i=1,2,4..<=n`, inner `0..i`)', '`1 + 2 + 4 + ... + n < 2n`', '`Theta(n)`', 'Multiplying outer `log n` by max inner `n`'],
            ['Harmonic inner (`i=1..n`, step `j += i`)', '`n/1 + n/2 + ... + n/n`', '`O(n log n)`', 'Assuming nested `1..n` is always `O(n^2)`'],
            ['Binary split with linear work (`2T(n/2) + n`)', '`log2(n)` levels * `n` per level', '`O(n log n)`', 'Missing work per level across tree depth'],
            ['Two-branch `n - 1` recursion (`T(n-1) + T(n-2)`)', '`~1.618^n` to `2^n` nodes', '`O(2^n)`', 'Forgetting repeated subproblems blow up exponentially'],
          ],
        },
      },
      {
        id: 'worked-triangular-vs-geometric-trace',
        numberLabel: '02.2',
        heading: 'Worked Trace: Triangular O(n^2) vs. Geometric Theta(n) at n = 8',
        paragraphs: [
          'Two loops can both look "nested" and differ dramatically in runtime. Compare `j` starting at `i` (triangular) against an outer loop doubling `i` (`1, 2, 4, 8`) with an inner loop running `i` times (geometric).',
        ],
        workedTrace: {
          title: 'Exact Operation Counts at n = 8: Triangular vs. Geometric',
          input: 'n = 8',
          steps: [
            { step: 1, state: 'Triangular (i = 0..7, j = i..7): counts = 8 + 7 + 6 + 5 + 4 + 3 + 2 + 1', note: 'Total = 36 = n(n+1)/2 -> scales quadratically O(n^2).' },
            { step: 2, state: 'Geometric (i = 1, 2, 4, 8): inner steps = 1 + 2 + 4 + 8', note: 'Total = 15 < 2 * 8 = 16 -> bounded strictly by 2n = Theta(n)!' },
            { step: 3, state: 'Compare at n = 1024: Triangular = 524,800 vs Geometric = 2,047', note: 'Doubling outer variable shrinks inner work geometrically from the end backward.' },
          ],
        },
        callouts: [
          {
            kind: 'invariant',
            title: 'Amortized Counting Principle',
            body: 'Instead of multiplying `outer_max * inner_max`, sum the actual inner iterations across the entire run. If the sum is a geometric series bounded by `2n`, or if a pointer advances monotonically at most `n` times total, runtime is `O(n)`.',
          },
        ],
      },
      {
        id: 'common-runtime-analysis-mistakes',
        numberLabel: '02.3',
        heading: 'Common Mistakes & Library Traps',
        paragraphs: [
          'Many interview bugs in complexity analysis come from hidden costs inside built-in helpers.',
        ],
        bullets: [
          'Hidden linear work in library calls: `list.remove(0)` (Java `ArrayList` / Python `list`), `vec.insert(vec.begin(), x)` (C++), `str.contains`, or `Arrays.copyOfRange` inside a loop quietly adds an extra `O(n)` factor.',
          'Ambiguous `O(n log n)`: Sorting strings of length `L` costs `O(n * L log n)` because comparing two strings takes `O(L)`, not `O(1)`!',
          'Memoization transforms exponential trees: Adding a cache to `fib(n)` drops `O(2^n)` down to `O(n)` because each unique state computes only once.',
        ],
      },
      {
        id: 'runtime-patterns-code',
        numberLabel: '02.4',
        heading: 'Reference Examples: Geometric Theta(n) vs. Harmonic O(n log n)',
        paragraphs: [
          'Inspect both patterns in Java and C++ to build visual intuition for nested-loop recurrences.',
        ],
        codeBlocks: {
          java: {
            filename: 'RuntimePatternsDemo.java',
            note: 'Reference Java demonstration showing Theta(n) geometric loop vs O(n log n) harmonic sieve loop.',
            code: `public class RuntimePatternsDemo {
    // Theta(n): sum_{k=0}^{log2(n)} 2^k < 2n
    public static long geometricNestedCount(int n) {
        long ops = 0;
        for (int i = 1; i <= n; i *= 2) {
            for (int j = 0; j < i; j++) {
                ops++;
            }
        }
        return ops;
    }

    // O(n log n): harmonic series n/1 + n/2 + ... + n/n = n * H_n
    public static long harmonicNestedCount(int n) {
        long ops = 0;
        for (int step = 1; step <= n; step++) {
            for (int mult = step; mult <= n; mult += step) {
                ops++;
            }
        }
        return ops;
    }

    public static void main(String[] args) {
        System.out.println("Geometric(16): " + geometricNestedCount(16)); // 31 (< 2*16)
        System.out.println("Harmonic(16): " + harmonicNestedCount(16));   // 50 (~ 16 * ln(16))
    }
}`,
          },
          cpp: {
            filename: 'runtime_patterns_demo.cpp',
            note: 'Reference C++20 implementation.',
            code: `#include <iostream>

long long geometricNestedCount(int n) {
    long long ops = 0;
    for (int i = 1; i <= n; i *= 2) {
        for (int j = 0; j < i; ++j) {
            ++ops;
        }
    }
    return ops;
}

long long harmonicNestedCount(int n) {
    long long ops = 0;
    for (int step = 1; step <= n; ++step) {
        for (int mult = step; mult <= n; mult += step) {
            ++ops;
        }
    }
    return ops;
}

int main() {
    std::cout << geometricNestedCount(16) << " " << harmonicNestedCount(16) << "\\n"; // 31 50
}`,
          },
        },
      },
    ],
    recallQuestions: [
      {
        id: 'rc-ch02-run-1',
        question: 'Why is an outer loop `for (i = 1; i <= n; i *= 2)` with inner loop `for (j = 0; j < i; j++)` Theta(n) rather than O(n log n)?',
        answer: 'Because the inner loop runs `1 + 2 + 4 + ... + 2^k` times, which sums to `2^(k+1) - 1 < 2n = Theta(n)`.',
        explanation: 'Every step doubles the work up to at most `n`, so the final iteration equals roughly half the entire cumulative cost.',
      },
      {
        id: 'rc-ch02-run-2',
        question: 'Why does sorting `n` strings of maximum length `L` cost `O(n * L log n)` rather than `O(n log n)`?',
        answer: 'Sorting performs `O(n log n)` comparisons, and each string comparison can inspect up to `O(L)` characters.',
        explanation: 'Always check whether primitive comparisons take `O(1)` or scale with element size `L`.',
      },
      {
        id: 'rc-ch02-run-3',
        question: 'What is the tight runtime of the harmonic loop `for (d = 1..n) for (m = d; m <= n; m += d)`?',
        answer: 'O(n log n), because `n/1 + n/2 + ... + n/n = n * H_n`, and the harmonic sum `H_n ≈ ln(n)`.',
        explanation: 'This exact pattern governs divisor counting and forms the foundation of the Sieve of Eratosthenes (`O(n log log n)` when restricted to primes).',
      },
    ],
    revisionPoints: [
      'Sequential stages add (`O(n + m)`); genuinely independent nested loops multiply (`O(n * m)`).',
      'Sum total inner iterations rather than blindly multiplying loop headers: sliding window and geometric doubling stay `O(n)`.',
      'Watch hidden `O(n)` or `O(L)` work inside built-in helpers: string comparisons, slices, and front removals.',
      'Memoizing overlapping subproblems collapses `O(2^n)` trees down to unique-state count times transition work.',
    ],
    exerciseGroups: [],
  }),

  defineLesson({
    id: 'dsa-ch02-memory-and-space-patterns',
    slug: 'memory-and-space-patterns',
    chapterNumber: 2,
    phaseId: '0',
    orderInChapter: 3,
    title: 'Memory & Space Complexity Patterns',
    subtitle:
      'Distinguish auxiliary heap allocations from implicit recursion call-stack frames, evaluate DFS vs. BFS peak memory, and weigh in-place mutation tradeoffs.',
    type: 'concept',
    priority: 'core',
    optional: false,
    officialRefUrl: officialAlgoMasterUrl('memory-and-space-patterns'),
    videoIds: ['vid-02-memory'],
    diagramIds: ['diagram-ch02-bigo'],
    sections: [
      {
        id: 'auxiliary-heap-vs-call-stack',
        numberLabel: '02.1',
        diagramId: 'diagram-ch02-bigo',
        heading: 'Core Idea: Heap Structures vs. Call-Stack Depth',
        paragraphs: [
          'Space complexity measures the peak extra memory required at any instant during execution—not the cumulative bytes allocated and freed over time, and usually excluding the read-only input itself (called auxiliary space). Two distinct sources consume auxiliary memory: explicit heap structures (arrays, hash maps, DP matrices, BFS queues) and implicit call-stack frames pushed by recursive functions.',
          'Candidates frequently overlook recursion stack frames and wrongly claim `O(1)` space on a recursive function with zero heap arrays. Every active recursive frame occupies stack space until it hits a base case and unwinds; therefore, recursive space equals **maximum simultaneous stack depth** (`O(h)` for binary tree height `h`), NOT the total number of recursive calls made over time.',
        ],
        table: {
          headers: ['Pattern / Structure', 'Peak Auxiliary Space', 'Memory Bottleneck Source', 'Best Mitigation When Tight'],
          rows: [
            ['Iterative Two Pointers', '`O(1)`', 'Fixed scalar index variables', 'Already optimal'],
            ['HashMap / Frequency Array', '`O(min(n, U))`', 'Unique keys `U` stored concurrently', 'Use `int[26]` (`O(1)`) when domain is lowercase ASCII'],
            ['Recursive Tree DFS', '`O(h)` (`O(log n)` balanced, `O(n)` skewed)', 'Active call-stack frames along deepest root-to-leaf path', 'Iterative Morris traversal (`O(1)`) when mutating temporarily is allowed'],
            ['Level-Order Tree BFS', '`O(w)` (`<= (n+1)/2` on complete tree)', 'Queue storing widest tree level simultaneously', 'Use DFS (`O(log n)`) on very wide shallow balanced trees'],
            ['2D DP Matrix `dp[m][n]`', '`O(m * n)`', 'Full grid retained in RAM', 'Compress to 1D rolling row `O(min(m, n))` when only `i-1` row is needed'],
          ],
        },
      },
      {
        id: 'worked-dfs-vs-bfs-space-trace',
        numberLabel: '02.2',
        heading: 'Worked Comparison: DFS Stack Depth vs. BFS Queue Width',
        paragraphs: [
          'Choosing between recursive DFS and BFS often flips on tree geometry. On a complete binary tree of `n = 15` nodes, height `h = 4`, whereas the bottom level holds `w = 8` nodes (`(n + 1)/2`). On a skewed linked chain of `n = 15` nodes, height `h = 15`, whereas BFS queue width `w = 1`!',
        ],
        workedTrace: {
          title: 'Peak Memory Comparison on 15-Node Complete Tree vs. Skewed Chain',
          input: 'n = 15 nodes; frameBytes = 64 B, queueEntryBytes = 16 B',
          steps: [
            { step: 1, state: 'Complete tree: DFS depth h = 4 (4 * 64 = 256 B) vs BFS max level w = 8 (8 * 16 = 128 B)', note: 'As n grows to 10^6, h = 20 frames (O(log n)) while w = 500,000 entries (O(n))!' },
            { step: 2, state: 'Skewed chain: DFS depth h = 15 (15 * 64 = 960 B) vs BFS max level w = 1 (16 B)', note: 'At n = 10^6 skewed nodes, recursive DFS overflows the call stack while BFS needs only O(1) queue memory!' },
          ],
        },
      },
      {
        id: 'in-place-mutation-and-hidden-copies',
        numberLabel: '02.3',
        heading: 'In-Place Mutation Tradeoffs & Hidden Copy Traps',
        paragraphs: [
          'Achieving `O(1)` auxiliary space often requires mutating the input array or linked list directly (for instance, in-place array reversal, cyclic sort, or setting row/column markers in matrix index `0`). Always ask the interviewer whether mutating the input is acceptable: in concurrent or shared-state production code, mutating caller-owned buffers can corrupt downstream readers.',
        ],
        bullets: [
          'Hidden C++ copy trap: Writing `int solve(vector<int> nums)` copies the entire `O(n)` vector on EVERY call—turning recursive binary search into `O(n log n)` time and memory! Always pass `const std::vector<int>& nums`.',
          'Hidden Python slice trap: Passing `nums[mid:]` into recursion allocates a new `O(n)` slice at every call; pass index bounds `(left, right)` instead.',
          'Hidden output vs. auxiliary distinction: Clarify whether an output array of size `O(n)` counts toward auxiliary space (`O(1)` auxiliary excluding output vs `O(n)` total).',
        ],
        callouts: [
          {
            kind: 'warning',
            title: 'Call-Stack Overflow on Deep Inputs',
            body: 'Standard thread stacks hold roughly 1,000 to 10,000 frames depending on runtime (Python defaults to recursion limit 1,000; Java/C++ typically crash around 10^4–10^5 frames). If a skewed graph or list reaches `n = 10^5`, convert recursion to an explicit iterative stack.',
          },
        ],
      },
      {
        id: 'space-reference-code',
        numberLabel: '02.4',
        heading: 'Reference Examples: Recursive O(n) Stack vs. Iterative O(1) Space',
        paragraphs: [
          'Compare how an apparently simple recursive linear scan allocates `O(n)` stack frames while its iterative loop runs in strict `O(1)` auxiliary space in Java, C++, and Python.',
        ],
        codeBlocks: {
          java: {
            filename: 'SpacePatternsDemo.java',
            note: 'Reference Java comparison: O(n) call stack vs O(1) iterative scan, plus StringBuilder O(n) vs String += O(n^2) avoidance.',
            code: `public class SpacePatternsDemo {
    // O(n) auxiliary space due to n active call-stack frames
    public static int sumRecursive(int[] nums, int idx) {
        if (idx == nums.length) return 0;
        return nums[idx] + sumRecursive(nums, idx + 1);
    }

    // O(1) auxiliary space: single accumulator register
    public static int sumIterative(int[] nums) {
        int total = 0;
        for (int x : nums) total += x;
        return total;
    }

    // O(n) space via StringBuilder (avoiding repeated immutable String allocations)
    public static String joinChars(char[] chars) {
        StringBuilder sb = new StringBuilder(chars.length);
        for (char c : chars) sb.append(c);
        return sb.toString();
    }
}`,
          },
          cpp: {
            filename: 'space_patterns_demo.cpp',
            note: 'Reference C++20 example demonstrating const-reference zero-copy passing and O(1) iterative scan.',
            code: `#include <vector>

// Pass by const reference: O(1) auxiliary space, zero vector copies
long long sumIterative(const std::vector<int>& nums) {
    long long total = 0;
    for (int x : nums) total += x;
    return total;
}

// Recursive binary search passing indices (no subvector copying): O(log n) stack depth
int binarySearchRec(const std::vector<int>& nums, int lo, int hi, int target) {
    if (lo > hi) return -1;
    int mid = lo + (hi - lo) / 2;
    if (nums[mid] == target) return mid;
    return nums[mid] < target
        ? binarySearchRec(nums, mid + 1, hi, target)
        : binarySearchRec(nums, lo, mid - 1, target);
}`,
          },
          python: {
            filename: 'space_patterns_demo.py',
            note: 'Reference Python pattern passing index bounds instead of O(n) array slices.',
            code: `def binary_search_rec(nums: list[int], lo: int, hi: int, target: int) -> int:
    if lo > hi:
        return -1
    mid = lo + (hi - lo) // 2
    if nums[mid] == target:
        return mid
    if nums[mid] < target:
        return binary_search_rec(nums, mid + 1, hi, target)
    return binary_search_rec(nums, lo, mid - 1, target)`,
          },
        },
      },
    ],
    recallQuestions: [
      {
        id: 'rc-ch02-mem-1',
        question: 'Does a recursive function with no arrays or maps have O(1) auxiliary space?',
        answer: 'No. Its auxiliary space is proportional to the maximum simultaneous depth of its call stack (e.g., O(h) on a tree or O(n) on a linear chain).',
        explanation: 'Wait frames stay live on the thread stack until deeper calls return.',
      },
      {
        id: 'rc-ch02-mem-2',
        question: 'When does BFS use less memory than recursive DFS on a binary tree, and when does DFS use less?',
        answer: 'DFS uses O(log n) vs BFS O(n) on wide balanced trees; BFS uses O(1) vs DFS O(n) on deep skewed chains.',
        explanation: 'DFS memory scales with tree height `h`, while BFS queue memory scales with max level width `w`.',
      },
      {
        id: 'rc-ch02-mem-3',
        question: 'What hidden space bug happens in C++ if a recursive helper takes `std::vector<int> nums` by value instead of `const std::vector<int>&`?',
        answer: 'Every recursive frame clones the entire vector, exploding memory from O(depth) to O(n * depth) and time accordingly.',
        explanation: 'Always pass large containers by `const &` unless a distinct mutation copy is genuinely required.',
      },
    ],
    revisionPoints: [
      'Peak space = max live heap structures + max active call-stack depth at any single point in execution.',
      'Recursive DFS space is O(tree height); BFS space is O(max level width).',
      'Always ask before mutating input structures in place for O(1) space.',
      'Never clone arrays via pass-by-value (C++) or list slicing (Python) inside recursive helpers.',
    ],
    exerciseGroups: [],
  }),

  defineLesson({
    id: 'dsa-ch02-logarithmic-growth',
    slug: 'logarithmic-growth',
    chapterNumber: 2,
    phaseId: '0',
    orderInChapter: 4,
    title: 'Logarithmic Growth & Halving Intuition',
    subtitle:
      'Why dividing or doubling problem scale turns billion-element search spaces into ~30 steps, and where O(log n) appears beyond binary search.',
    type: 'concept',
    priority: 'core',
    optional: false,
    officialRefUrl: officialAlgoMasterUrl('logarithmic-growth'),
    videoIds: ['vid-02-log'],
    diagramIds: ['diagram-ch02-bigo'],
    sections: [
      {
        id: 'halving-and-doubling-intuition',
        numberLabel: '02.1',
        diagramId: 'diagram-ch02-bigo',
        heading: 'Core Idea: Counting How Many Halvings Reach One',
        paragraphs: [
          'If `2^k = n`, then `log_2(n) = k`. Intuitively, `log_2(n)` answers: "Starting from `n`, how many times can I cut the remaining problem in half before reaching size `1`?" Conversely, starting from `1`, how many doublings reach `n`?',
          'That scaling power is staggering: `log_2(1,000) ≈ 10`, `log_2(1,000,000) ≈ 20`, and `log_2(1,000,000,000) ≈ 30`. Doubling an array from 1 billion to 2 billion elements adds just **one** extra comparison! Even `10^18` (the full range of 64-bit signed integers) takes only ~60 halvings.',
        ],
        callouts: [
          {
            kind: 'intuition',
            title: 'Why Log Base Disappears in Big O',
            body: 'By change of base, `log_2(n) = log_10(n) / log_10(2) ≈ 3.32 * log_10(n)`. Because `3.32` is a constant multiplier, `O(log_2 n)`, `O(log_3 n)`, and `O(log_10 n)` all belong to the same asymptotic class `O(log n)`.',
          },
        ],
      },
      {
        id: 'five-sources-of-logarithms',
        numberLabel: '02.2',
        heading: 'Where Logarithmic Complexity Appears in DSA',
        paragraphs: [
          'Logarithmic factors show up whenever each `O(1)` step discards a constant fraction (such as 50% or 90%) of the remaining search space or number magnitude.',
        ],
        table: {
          headers: ['Algorithm / Structure', 'What Shrinks Each Step', 'Exact Step Bound', 'Examples'],
          rows: [
            ['Binary Search / Search on Answer', 'Monotonic sorted interval `[lo..hi]` halves', '`<= floor(log_2(n)) + 1`', 'Target lookup, Koko eating bananas'],
            ['Exponentiation by Squaring (`x^n`)', 'Exponent `n` halves (`n >>= 1`)', '`O(log n)` multiplications', 'Modular power `pow(base, exp, mod)`'],
            ['Balanced Trees & Binary Heaps', 'Tree height `h` from root to leaf', '`O(log n)` per insert/pop', 'Heap push/pop, balanced BST lookup'],
            ['Base-b Digit / Bit Processing', 'Integer divided by `10` or `2` (`n /= b`)', '`floor(log_b(n)) + 1` steps', 'Digit sum, palindrome check, bit count'],
            ['Euclidean `gcd(a, b)`', '`a % b` drops `(a, b)` by `>= 2x` every 2 steps', '`O(log(min(a, b)))`', 'Fraction reduction, LCM calculation'],
          ],
        },
      },
      {
        id: 'worked-halving-and-power-trace',
        numberLabel: '02.3',
        heading: 'Worked Trace: Fast Power `3^13` in 4 Steps Instead of 13',
        paragraphs: [
          'Multiplying `3` by itself `13` times takes `13` steps (which fails at `n = 10^9`). Binary exponentiation squares the base (`3 -> 9 -> 81 -> 6561`) while halving the exponent `13 -> 6 -> 3 -> 1 -> 0` in only 4 iterations.',
        ],
        workedTrace: {
          title: 'Binary Exponentiation: compute 3^13',
          input: 'base = 3, exp = 13 (binary 1101), res = 1',
          steps: [
            { step: 1, state: 'exp = 13 (odd) -> res = 1 * 3 = 3; base = 3*3 = 9; exp = 6', note: 'Lowest bit of 13 is 1 -> multiply res by current base 3.' },
            { step: 2, state: 'exp = 6 (even) -> res stays 3; base = 9*9 = 81; exp = 3', note: 'Even exponent skips multiplying res, only squares base.' },
            { step: 3, state: 'exp = 3 (odd) -> res = 3 * 81 = 243; base = 81*81 = 6561; exp = 1', note: 'Multiply res by 3^4 = 81 -> res holds 3^5 = 243.' },
            { step: 4, state: 'exp = 1 (odd) -> res = 243 * 6561 = 1,594,323; exp = 0 -> stop', note: 'Multiply res by 3^8 -> final 3^13 = 1,594,323 in 4 steps!' },
          ],
        },
      },
      {
        id: 'common-log-mistakes',
        numberLabel: '02.4',
        heading: 'Common Mistakes & Edge Cases',
        paragraphs: [
          'Logarithmic loops are short—which makes infinite loops and subtle precision errors dangerous.',
        ],
        bullets: [
          'Stalling binary search bounds: Writing `lo = mid` when `mid = (lo + hi) / 2` loops forever once `hi == lo + 1` (because `mid == lo`). Always either move past `mid` (`lo = mid + 1`) or round `mid` up (`(lo + hi + 1) / 2`) when preserving `lo = mid`.',
          'Overflow in `mid`: `(lo + hi) / 2` overflows 32-bit `int` when `lo + hi > 2^31 - 1`. Use `lo + (hi - lo) / 2`.',
          'Recursive vs iterative log space: Iterative binary search and fast power use `O(1)` extra space; recursive versions push `O(log n)` stack frames.',
          'Zero edge cases: `log(0)` is undefined; for digit counting on `n = 0`, handle `0` explicitly as 1 digit.',
        ],
      },
      {
        id: 'log-reference-code',
        numberLabel: '02.5',
        heading: 'Reference Code: Fast Modular Power & Safe Bit/Digit Halving',
        paragraphs: [
          'Both fast power by squaring and base-10 digit counting run in strict `O(log n)` time and `O(1)` space.',
        ],
        codeBlocks: {
          java: {
            filename: 'LogarithmicPatterns.java',
            note: 'Reference Java implementation of binary exponentiation and digit counting.',
            code: `public class LogarithmicPatterns {
    // O(log exp) time, O(1) space
    public static long modPow(long base, long exp, long mod) {
        long res = 1 % mod;
        base %= mod;
        while (exp > 0) {
            if ((exp & 1L) == 1L) {
                res = (res * base) % mod;
            }
            base = (base * base) % mod;
            exp >>= 1;
        }
        return res;
    }

    // O(log_10 n) time, O(1) space
    public static int countDigits(long n) {
        if (n == 0) return 1;
        long cur = Math.abs(n);
        int digits = 0;
        while (cur > 0) {
            digits++;
            cur /= 10;
        }
        return digits;
    }

    public static void main(String[] args) {
        System.out.println("3^13 = " + modPow(3, 13, 1_000_000_007L)); // 1594323
        System.out.println("digits(100000) = " + countDigits(100000));   // 6
    }
}`,
          },
          cpp: {
            filename: 'logarithmic_patterns.cpp',
            note: 'Reference C++20 binary exponentiation and digit counter.',
            code: `#include <cstdlib>
#include <iostream>

long long modPow(long long base, long long exp, long long mod) {
    long long res = 1 % mod;
    base %= mod;
    while (exp > 0) {
        if (exp & 1LL) res = (res * base) % mod;
        base = (base * base) % mod;
        exp >>= 1;
    }
    return res;
}

int countDigits(long long n) {
    if (n == 0) return 1;
    unsigned long long cur = n < 0 ? -static_cast<unsigned long long>(n) : static_cast<unsigned long long>(n);
    int digits = 0;
    while (cur > 0) {
        ++digits;
        cur /= 10;
    }
    return digits;
}

int main() {
    std::cout << modPow(3, 13, 1000000007LL) << " " << countDigits(100000) << "\\n";
}`,
          },
          python: {
            filename: 'logarithmic_patterns.py',
            note: 'Reference Python iterative fast power.',
            code: `def mod_pow(base: int, exp: int, mod: int) -> int:
    res = 1 % mod
    base %= mod
    while exp > 0:
        if exp & 1:
            res = (res * base) % mod
        base = (base * base) % mod
        exp >>= 1
    return res`,
          },
        },
      },
    ],
    recallQuestions: [
      {
        id: 'rc-ch02-log-1',
        question: 'Approximately how many halvings does binary search require on 1,000,000 vs. 1,000,000,000 sorted elements?',
        answer: 'About 20 steps for 10^6 (2^20 = 1,048,576) and about 30 steps for 10^9 (2^30 ≈ 1.07 * 10^9).',
        explanation: 'Every factor of 1,000 adds roughly 10 halvings because 2^10 = 1,024.',
      },
      {
        id: 'rc-ch02-log-2',
        question: 'Why do O(log_2 n) and O(log_10 n) simplify to the same Big O class O(log n)?',
        answer: 'They differ only by a constant factor (`log_2(10) ≈ 3.32`), which Big O drops.',
        explanation: 'When estimating concrete step budgets for digits vs bits, however, remember base-10 steps are ~3.32x fewer.',
      },
      {
        id: 'rc-ch02-log-3',
        question: 'How does Euclidean `gcd(a, b)` achieve `O(log(min(a, b)))` time?',
        answer: 'Every two modulo steps `a % b` reduce the larger argument by at least half.',
        explanation: 'Even worst-case consecutive Fibonacci inputs drop exponentially rather than linearly.',
      },
    ],
    revisionPoints: [
      '`log_2(10^6) ≈ 20`, `log_2(10^9) ≈ 30`, `log_2(10^18) ≈ 60`.',
      'Halving/doubling search intervals, balanced tree heights, exponentiation by squaring, digits, and GCD all run in `O(log n)`.',
      'Use `lo + (hi - lo) / 2` to avoid 32-bit signed midpoint overflow and verify `lo < hi` shrinks on every branch.',
      'Prefer iterative loops over recursion for binary search and fast power to keep space `O(1)`.',
    ],
    exerciseGroups: [],
  }),

  defineLesson({
    id: 'dsa-ch02-complexity-drills',
    slug: 'complexity-drills',
    chapterNumber: 2,
    phaseId: '0',
    orderInChapter: 5,
    title: 'Worked Complexity Drills (Loops, Recurrences & Space)',
    subtitle:
      'Three complete analytical walkthroughs preparing you for Chapter 02’s loop counter, recurrence cost simulator, and DFS-vs-BFS memory estimator drills.',
    type: 'concept',
    priority: 'core',
    optional: false,
    officialRefUrl: officialAlgoMasterUrl('complexity-drills'),
    videoIds: [],
    diagramIds: ['diagram-ch02-complexity-cheat'],
    sections: [
      {
        id: 'drill-1-geometric-loop',
        numberLabel: '02.1',
        diagramId: 'diagram-ch02-complexity-cheat',
        heading: 'Drill 1: Geometric Inner-Loop Operation Counter (Theta(n))',
        paragraphs: [
          'Suppose an outer loop doubles `i = 1, 2, 4, ... <= n`, and for each `i` an inner loop executes `i` constant-time operations. On first glance, candidates spot `log_2(n)` outer iterations and a maximum inner length of `n`, and falsely shout `O(n log n)`.',
          'Exact summation proves otherwise: if `2^k` is the largest power of two `<= n`, total operations equal `1 + 2 + 4 + ... + 2^k = 2^(k+1) - 1`. Since `2^k <= n < 2^(k+1)`, that total sits tightly between `n` and `2n - 1`—which is strictly `Theta(n)`!',
        ],
        workedTrace: {
          title: 'Drill 1 Trace for n = 10',
          input: 'n = 10 (outer i doubles while i <= 10)',
          steps: [
            { step: 1, state: 'i = 1: inner runs 1 time -> cumulative = 1', note: '2^0 = 1 <= 10.' },
            { step: 2, state: 'i = 2: inner runs 2 times -> cumulative = 3', note: '1 + 2 = 3.' },
            { step: 3, state: 'i = 4: inner runs 4 times -> cumulative = 7', note: '1 + 2 + 4 = 7.' },
            { step: 4, state: 'i = 8: inner runs 8 times -> cumulative = 15 (next i = 16 > 10, stop)', note: '15 = 2*8 - 1 < 2*10: strictly linear in n!' },
          ],
        },
      },
      {
        id: 'drill-2-recurrence-regimes',
        numberLabel: '02.2',
        heading: 'Drill 2: Branching Recurrence Cost & Call-Stack Depth',
        paragraphs: [
          'Consider divide-and-conquer recurrences of the form `T(n) = a * T(floor(n / b)) + n` for `n > 1` (with `T(1) = 1`), where each level splits into `a >= 1` subproblems of size `floor(n / b)` (`b >= 2`) and spends `n` work combining results. Comparing `a` against `b` reveals the three Master Theorem regimes cleanly:',
        ],
        table: {
          headers: ['Regime', 'Concrete Example', 'Work Per Level Trend', 'Total Work T(n)', 'Max Call-Stack Depth'],
          rows: [
            ['Root-heavy (`a < b`)', '`T(n) = 1 * T(n / 2) + n`', '`n + n/2 + n/4 + ...` shrinks', '`O(n)`', '`floor(log_2 n) + 1`'],
            ['Balanced (`a = b`)', '`T(n) = 2 * T(n / 2) + n`', '`n` at every level across `log_2 n` levels', '`O(n log n)`', '`floor(log_2 n) + 1`'],
            ['Leaf-heavy (`a > b`)', '`T(n) = 4 * T(n / 2) + n`', '`n -> 2n -> 4n -> ...` grows toward leaves', '`O(n^(log_b a)) = O(n^2)`', '`floor(log_2 n) + 1`'],
          ],
        },
        workedTrace: {
          title: 'Drill 2 Trace: Balanced Regime T(8) = 2 * T(4) + 8',
          input: 'n = 8, a = 2, b = 2',
          steps: [
            { step: 1, state: 'Depth 1 (root): 1 node of size 8 -> level work = 8', note: 'Splits into 2 calls of size 4.' },
            { step: 2, state: 'Depth 2: 2 nodes of size 4 -> level work = 2 * 4 = 8', note: 'Each splits into 2 calls of size 2.' },
            { step: 3, state: 'Depth 3: 4 nodes of size 2 -> level work = 4 * 2 = 8', note: 'Each splits into 2 base calls of size 1.' },
            { step: 4, state: 'Depth 4 (leaves): 8 nodes of size 1 -> level work = 8 * 1 = 8', note: 'Total work = 32 (= 8 * 4); max call-stack depth = 4 = log2(8) + 1.' },
          ],
        },
        callouts: [
          {
            kind: 'intuition',
            title: 'Depth Stays Logarithmic Even When Leaves Explode',
            body: 'Because the call stack only executes one branch downward at a time before unwinding, `4T(n/2) + n` consumes `O(n^2)` time yet still only `O(log n)` call-stack space!',
          },
        ],
      },
      {
        id: 'drill-3-stack-vs-heap-memory',
        numberLabel: '02.3',
        heading: 'Drill 3: Stack-vs-Heap Space Estimator (DFS vs. BFS)',
        paragraphs: [
          'Suppose a binary tree has height `h`, max level width `w`, recursive frame cost `frameBytes`, and queue node cost `queueEntryBytes`. Recursive DFS peaks at `h * frameBytes` bytes on the call stack, whereas BFS peaks at `w * queueEntryBytes` bytes on the heap queue.',
          'Always compute both before picking a traversal under tight RAM constraints: on a balanced tree (`n = 1,048,575`), `h = 20` while `w = 524,288` (DFS wins hugely). On a skewed chain (`n = 100,000`), `h = 100,000` (stack overflow risk!) while `w = 1` (BFS wins effortlessly).',
        ],
        workedTrace: {
          title: 'Drill 3 Trace: DFS Stack vs. BFS Queue Peak Bytes (n = 1,048,575)',
          input: 'frameBytes = 64 B, queueEntryBytes = 16 B',
          steps: [
            { step: 1, state: 'Balanced tree (h = 20, w = 524,288): DFS = 1,280 B vs BFS = 8,388,608 B (~8 MB)', note: 'DFS uses ~6,500x less auxiliary memory on wide complete trees!' },
            { step: 2, state: 'Skewed chain (h = 100,000, w = 1): DFS = 6,400,000 B (stack overflow!) vs BFS = 16 B', note: 'BFS finishes in O(1) memory while recursive DFS overflows thread stack limits.' },
          ],
        },
        codeBlocks: {
          java: {
            filename: 'ComplexityDrillsReference.java',
            note: 'Educational reference walkthrough modeling Drill 1 (geometric sum) and Drill 2 (recurrence work/depth).',
            code: `public class ComplexityDrillsReference {
    // Drill 1: Exact operations for outer i = 1, 2, 4, ... <= n with inner i steps
    public static long geometricSumTrace(int n) {
        long total = 0;
        for (int i = 1; i <= n; i *= 2) {
            total += i; // inner loop executes i times
        }
        return total;
    }

    // Drill 2: Trace total work and max depth of T(n) = a * T(n / b) + n
    public static long[] traceRecurrence(int n, int a, int b) {
        if (n <= 1) {
            return new long[]{1L, 1L}; // {work, depth}
        }
        long[] child = traceRecurrence(n / b, a, b);
        long totalWork = (long) a * child[0] + n;
        long maxDepth = 1L + child[1];
        return new long[]{totalWork, maxDepth};
    }

    public static void main(String[] args) {
        System.out.println("Drill 1 (n=10): " + geometricSumTrace(10)); // 15
        long[] bal = traceRecurrence(8, 2, 2);
        System.out.println("Drill 2 (8,2,2): work=" + bal[0] + ", depth=" + bal[1]); // work=32, depth=4
    }
}`,
          },
          cpp: {
            filename: 'complexity_drills_reference.cpp',
            note: 'C++20 educational walkthrough for Drills 1 and 2.',
            code: `#include <iostream>
#include <utility>

long long geometricSumTrace(int n) {
    long long total = 0;
    for (int i = 1; i <= n; i *= 2) {
        total += i;
    }
    return total;
}

std::pair<long long, long long> traceRecurrence(int n, int a, int b) {
    if (n <= 1) return {1LL, 1LL};
    auto [childWork, childDepth] = traceRecurrence(n / b, a, b);
    return {static_cast<long long>(a) * childWork + n, 1LL + childDepth};
}

int main() {
    auto [w, d] = traceRecurrence(8, 2, 2);
    std::cout << geometricSumTrace(10) << " | work=" << w << " depth=" << d << "\\n";
}`,
          },
          python: {
            filename: 'complexity_drills_reference.py',
            note: 'Python educational walkthrough for Drills 1–3.',
            code: `def geometric_sum_trace(n: int) -> int:
    total = 0
    i = 1
    while i <= n:
        total += i
        i *= 2
    return total


def trace_recurrence(n: int, a: int, b: int) -> tuple[int, int]:
    if n <= 1:
        return (1, 1)
    child_work, child_depth = trace_recurrence(n // b, a, b)
    return (a * child_work + n, 1 + child_depth)`,
          },
        },
      },
    ],
    recallQuestions: [
      {
        id: 'rc-ch02-drill-1',
        question: 'For `n = 16`, what is the exact iteration sum of `i = 1, 2, 4, ... <= n` with inner loop running `i` times, and why does it stay Theta(n)?',
        answer: '1 + 2 + 4 + 8 + 16 = 31 (< 2 * 16). It stays Theta(n) because `sum_{k=0}^m 2^k = 2^(m+1) - 1 < 2n`.',
        explanation: 'Every earlier power adds up to strictly less than the final power alone.',
      },
      {
        id: 'rc-ch02-drill-2',
        question: 'In `T(n) = a * T(n / b) + n`, when does total work stay O(n) vs O(n log n) vs O(n^(log_b a))?',
        answer: 'O(n) when `a < b` (root-heavy), O(n log n) when `a == b` (balanced across levels), and O(n^(log_b a)) when `a > b` (leaf-heavy).',
        explanation: 'Comparing branching factor `a` against subproblem shrink `b` reveals whether work concentrates at the root, evenly across levels, or at the leaves.',
      },
      {
        id: 'rc-ch02-drill-3',
        question: 'Why does `T(n) = 4 * T(n / 2) + n` still use only `O(log n)` call-stack space despite running in `O(n^2)` time?',
        answer: 'Because the four child branches run sequentially on the same call stack; at most `log_2(n) + 1` frames coexist simultaneously.',
        explanation: 'Time accumulates across all tree nodes, whereas space depends only on maximum root-to-leaf path depth.',
      },
    ],
    revisionPoints: [
      'Geometric inner loops (`1 + 2 + 4 + ... + n`) bound tightly to `< 2n = Theta(n)`, not `O(n log n)`.',
      'For `T(n) = a*T(n/b) + n`, compare `a` vs `b`: `<` gives `O(n)`, `=` gives `O(n log n)`, `>` gives `O(n^(log_b a))`.',
      'Recursion stack space depends on maximum path depth (`O(log n)` for halving trees), never total recursive calls.',
      'Compare `h * frameBytes` (DFS) against `w * queueEntryBytes` (BFS) when memory is constrained.',
    ],
    exerciseGroups: [],
  }),

  // ===========================================================================
  // CHAPTER 03: Recursion, Structures & Pattern Recognition
  // ===========================================================================
  defineLesson({
    id: 'dsa-ch03-recursion-fundamentals',
    slug: 'recursion-fundamentals',
    chapterNumber: 3,
    phaseId: '0',
    orderInChapter: 1,
    title: 'Recursion Fundamentals & Call-Stack Unwinding',
    subtitle:
      'Trace push-and-pop stack frames, design rock-solid base cases and recurrence relations, and step through Factorial and Tower of Hanoi.',
    type: 'concept',
    priority: 'core',
    optional: false,
    officialRefUrl: officialAlgoMasterUrl('recursion-fundamentals'),
    videoIds: ['vid-03-recursion'],
    diagramIds: ['diagram-ch03-recursion-stack'],
    labId: 'recursion-stack',
    sections: [
      {
        id: 'call-stack-frames-and-leap-of-faith',
        numberLabel: '03.1',
        heading: 'Core Idea: Stack Frames, Base Cases & the Leap of Faith',
        paragraphs: [
          'Recursion solves a problem by reducing it to one or more strictly smaller instances of the exact same problem until reaching a trivial base case. Every time a function invokes itself, the runtime pauses the current call and pushes a new **stack frame** onto the call stack holding its parameters, local variables, and return address.',
          'Nothing computes until a frame reaches the base case and returns a concrete value. Only then do paused parent frames pop off the stack in Last-In-First-Out (LIFO) order, combining returned child answers upward. Instead of mentally unrolling 10 levels deep while writing code, adopt the **recursive leap of faith**: verify (1) the base case returns the exact right answer, (2) every recursive call moves strictly closer to the base case, and (3) assuming smaller subproblems return the right values, your combination step produces the right parent answer.',
        ],
        diagramId: 'diagram-ch03-recursion-stack',
      },
      {
        id: 'worked-trace-factorial-and-hanoi',
        numberLabel: '03.2',
        heading: 'Worked Traces & Lab: Factorial Unwinding and Tower of Hanoi',
        paragraphs: [
          'Single-branch recursion (`factorial(n)`) pushes `n` frames straight down and unwinds them multiplying `1 -> 2 -> 6 -> 24`. Multi-branch recursion (`hanoi(n, A, C, B)`) branches twice per level: first shift `n - 1` top disks from `A` to `B`, move bottom disk `n` directly from `A` to `C`, then shift the `n - 1` disks from `B` onto `C`.',
          'Launch the Recursion Call Stack Lab below to switch between Tower of Hanoi (`n = 3` disks, `2^3 - 1 = 7` moves) and Factorial (`n = 4`), stepping through stack pushes and pops one frame at a time.',
        ],
        workedTrace: {
          title: 'Tower of Hanoi (n = 3 disks: A -> C via B) Recurrence T(n) = 2T(n-1) + 1',
          input: 'n = 3, source = A, target = C, aux = B',
          steps: [
            { step: 1, state: 'Call hanoi(3, A->C, aux B) -> splits into hanoi(2, A->B, aux C)', note: 'Suspend disk 3 move until top 2 disks clear peg A onto B.' },
            { step: 2, state: 'Moves 1..3: D1:A->C, D2:A->B, D1:C->B', note: 'Subproblem hanoi(2, A->B) completes; pegs A:[3], B:[2,1], C:[].' },
            { step: 3, state: 'Move 4: D3:A->C (base move for largest disk 3)', note: 'Pegs A:[], B:[2,1], C:[3].' },
            { step: 4, state: 'Moves 5..7: hanoi(2, B->C, aux A) -> D1:B->A, D2:B->C, D1:A->C', note: 'All 3 disks stacked on C in 2^3 - 1 = 7 moves; max stack depth was 3!' },
          ],
        },
        labPresetId: 'hanoi-3',
      },
      {
        id: 'complexity-and-common-mistakes',
        numberLabel: '03.3',
        heading: 'Complexity Rules & Common Recursion Bugs',
        paragraphs: [
          'Estimate recursive time by counting `number_of_calls * work_per_call`, and estimate recursive space using **maximum depth of the recursion tree** (`O(n)` for both `factorial(n)` and `hanoi(n)`, even though Hanoi executes `O(2^n)` total calls!).',
        ],
        bullets: [
          'Missing or unreachable base case: e.g., calling `fact(n - 1)` when caller passes `n = -1` skips `if (n == 0)` and crashes with `StackOverflowError`. Guard `if (n <= 1)` defensively.',
          'Forgetting to return the recursive result: Writing `binarySearch(nums, mid + 1, hi)` without `return` discards the found index while unwinding.',
          'Shared mutable state without undo: In multi-branch backtracking, mutating a list without popping/undoing after the recursive call corrupts sibling branches.',
        ],
        callouts: [
          {
            kind: 'invariant',
            title: 'Separate Time Calls from Stack Depth',
            body: 'Tower of Hanoi makes `2^n - 1` total moves (`O(2^n)` time), yet at any instant the call stack holds at most `n` frames (`O(n)` auxiliary space) because the first subproblem finishes and pops before the second starts.',
          },
        ],
      },
      {
        id: 'recursion-reference-code',
        numberLabel: '03.4',
        heading: 'Reference Code: Factorial & Tower of Hanoi',
        paragraphs: [
          'Study both single-branch and multi-branch recursive templates in Java, C++, and Python.',
        ],
        codeBlocks: {
          java: {
            filename: 'RecursionFundamentals.java',
            note: 'Reference Java implementations of Factorial and Tower of Hanoi.',
            code: `import java.util.ArrayList;
import java.util.List;

public class RecursionFundamentals {
    // O(n) time, O(n) call-stack space
    public static long factorial(int n) {
        if (n <= 1) return 1L;
        return n * factorial(n - 1);
    }

    // O(2^n) time, O(n) call-stack space
    public static void hanoi(int n, char from, char to, char aux, List<String> moves) {
        if (n == 0) return;
        hanoi(n - 1, from, aux, to, moves);
        moves.add("D" + n + ":" + from + "->" + to);
        hanoi(n - 1, aux, to, from, moves);
    }

    public static void main(String[] args) {
        System.out.println("4! = " + factorial(4)); // 24
        List<String> moves = new ArrayList<>();
        hanoi(3, 'A', 'C', 'B', moves);
        System.out.println("Hanoi(3) moves (" + moves.size() + "): " + moves);
    }
}`,
          },
          cpp: {
            filename: 'recursion_fundamentals.cpp',
            note: 'Reference C++20 implementation passing move log by reference.',
            code: `#include <iostream>
#include <string>
#include <vector>

long long factorial(int n) {
    if (n <= 1) return 1LL;
    return static_cast<long long>(n) * factorial(n - 1);
}

void hanoi(int n, char from, char to, char aux, std::vector<std::string>& moves) {
    if (n == 0) return;
    hanoi(n - 1, from, aux, to, moves);
    moves.push_back("D" + std::to_string(n) + ":" + from + "->" + to);
    hanoi(n - 1, aux, to, from, moves);
}

int main() {
    std::vector<std::string> moves;
    hanoi(3, 'A', 'C', 'B', moves);
    std::cout << factorial(4) << " | moves=" << moves.size() << "\\n"; // 24 | moves=7
}`,
          },
          python: {
            filename: 'recursion_fundamentals.py',
            note: 'Reference Python implementation.',
            code: `def factorial(n: int) -> int:
    if n <= 1:
        return 1
    return n * factorial(n - 1)

def hanoi(n: int, src: str, dst: str, aux: str, moves: list[str]) -> None:
    if n == 0:
        return
    hanoi(n - 1, src, aux, dst, moves)
    moves.append(f"D{n}:{src}->{dst}")
    hanoi(n - 1, aux, dst, src, moves)`,
          },
        },
      },
    ],
    recallQuestions: [
      {
        id: 'rc-ch03-rec-1',
        question: 'What are the two mandatory requirements of every bug-free recursive function?',
        answer: 'A reachable base case that stops recursion, and a recursive step that strictly shrinks inputs toward that base case.',
        explanation: 'Violating either causes infinite recursion and call-stack overflow.',
      },
      {
        id: 'rc-ch03-rec-2',
        question: 'What are the time and auxiliary space complexities of Tower of Hanoi on `n` disks?',
        answer: 'O(2^n) time (`2^n - 1` moves) and O(n) call-stack space.',
        explanation: 'Each call branches twice (`T(n) = 2T(n-1) + 1`), yet at most `n` frames live on the stack concurrently.',
      },
      {
        id: 'rc-ch03-rec-3',
        question: 'In `hanoi(3, A -> C, aux B)`, what happens immediately BEFORE moving disk 3 from A to C?',
        answer: 'We recursively move the top 2 disks from A to B using C as auxiliary (`hanoi(2, A -> B, aux C)`).',
        explanation: 'By the leap of faith, clearing `n - 1` disks lets disk `n` move legally onto an empty/larger destination peg.',
      },
    ],
    revisionPoints: [
      'Every call allocates a stack frame holding local args and return pointer; frames unwind in LIFO order.',
      'Prove recursion using base case + strict progress + leap of faith.',
      'Time = total nodes in the call tree * work per node; Space = maximum call-stack depth.',
      'Guard base cases defensively (`n <= 1` rather than `n == 1`) and never forget `return` on recursive calls.',
    ],
    exerciseGroups: [],
  }),

  defineLesson({
    id: 'dsa-ch03-overview-of-data-structures',
    slug: 'overview-of-data-structures',
    chapterNumber: 3,
    phaseId: '0',
    orderInChapter: 2,
    title: 'Overview of Core Data Structures',
    subtitle:
      'Compare lookup, insertion, deletion, and memory tradeoffs across arrays, hash maps, linked lists, stacks, queues, trees, heaps, and graphs.',
    type: 'concept',
    priority: 'core',
    optional: false,
    officialRefUrl: officialAlgoMasterUrl('overview-of-data-structures'),
    videoIds: ['vid-03-ds-overview'],
    diagramIds: ['diagram-ch03-pattern-map'],
    sections: [
      {
        id: 'choosing-the-right-container',
        numberLabel: '03.1',
        diagramId: 'diagram-ch03-pattern-map',
        heading: 'Core Idea: Every Container Optimizes a Specific Access Pattern',
        paragraphs: [
          'No single data structure wins across every operation. Contiguous arrays support instantaneous `O(1)` random index access (`base + i * stride`) and superior CPU cache locality, yet inserting in the middle forces `O(n)` element shifting. Linked lists splice pointers in `O(1)` once you hold a node reference, yet locating index `i` requires `O(n)` pointer chasing.',
          'Before writing code, identify the single most frequent operation in your algorithm—index lookup, key membership, recent-history LIFO, FIFO scheduling, continuous min/max extraction, prefix lookup, or arbitrary relationships—and choose the container built for that workload.',
        ],
      },
      {
        id: 'data-structure-complexity-table',
        numberLabel: '03.2',
        heading: 'Big O Operation Comparison Across Core Data Structures',
        paragraphs: [
          'Use the comparison matrix below to sanity-check operation costs before locking in your plan (Step P of UPCEC).',
        ],
        table: {
          headers: ['Data Structure', 'Random / Key Lookup', 'Insert', 'Delete', 'Primary Interview Strength'],
          rows: [
            ['Dynamic Array (`ArrayList` / `vector` / `list`)', '`O(1)` by index; `O(n)` by value', '`O(1)` amort. end; `O(n)` front/mid', '`O(1)` end; `O(n)` front/mid', 'Cache-friendly scans, binary search, two pointers'],
            ['Hash Map / Hash Set', '`O(1)` expected (`O(n)` worst)', '`O(1)` expected', '`O(1)` expected', 'Frequencies, complements, deduplication, memoization'],
            ['Linked List (Singly / Doubly)', '`O(n)` by index', '`O(1)` at head (or tail w/ ref)', '`O(1)` given node ref (Doubly)', 'O(1) LRU eviction splicing, pointer manipulation'],
            ['Stack (`ArrayDeque`)', '`O(1)` top only', '`O(1)` push', '`O(1)` pop', 'Parentheses/ASTs, DFS, monotonic next-greater'],
            ['Queue / Deque', '`O(1)` front/back only', '`O(1)` enqueue', '`O(1)` dequeue', 'BFS shortest hops, sliding window extrema'],
            ['Balanced BST (`TreeMap` / `std::map`)', '`O(log n)` worst-case', '`O(log n)`', '`O(log n)`', 'Ordered keys, predecessor/successor, range floor/ceil'],
            ['Binary Heap (`PriorityQueue`)', '`O(1)` min/max peek; `O(n)` search', '`O(log n)`', '`O(log n)` pop top', 'Top-K elements, k-way merge, Dijkstra'],
            ['Prefix Trie', '`O(L)` for key length `L`', '`O(L)`', '`O(L)`', 'Prefix autocomplete, wildcard dictionary, XOR max'],
            ['Graph (Adjacency List, `V`, `E`)', '`O(deg(u))` neighbor check', '`O(1)` add edge', '`O(deg(u))` remove edge', 'Sparse networks, BFS/DFS, DAGs, shortest paths'],
          ],
        },
        callouts: [
          {
            kind: 'tip',
            title: 'Amortized O(1) Dynamic Resizing',
            body: 'Dynamic arrays double capacity when full (`1, 2, 4, 8, ...`). An occasional `O(n)` resize copies elements already paid for over `n` cheap pushes, keeping average append cost `O(1)`.',
          },
        ],
      },
      {
        id: 'worked-structure-selection-trace',
        numberLabel: '03.3',
        heading: 'Worked Selection Trace: Why Container Choice Dictates Runtime',
        paragraphs: [
          'Suppose a streaming monitor receives product IDs `[105, 42, 105, 88, 42]` and needs (a) instant "seen before?" detection and (b) rolling top-3 highest IDs. Notice how pairing the right containers solves both cleanly without repeated sorting.',
        ],
        workedTrace: {
          title: 'Container Selection Trace on Stream [105, 42, 105, 88, 42]',
          input: 'stream = [105, 42, 105, 88, 42], need unique detection + top-2 max',
          steps: [
            { step: 1, state: '105 -> HashSet {105}, MinHeap [105]', note: 'Unseen -> O(1) set insert + O(log 2) heap push.' },
            { step: 2, state: '42 -> HashSet {105, 42}, MinHeap [42, 105]', note: 'Unseen -> heap size hits k = 2.' },
            { step: 3, state: '105 -> HashSet hit! skip heap update', note: 'HashSet prevents duplicate 105 from corrupting top-2 unique IDs.' },
            { step: 4, state: '88 -> HashSet {105, 42, 88}; 88 > heap.peek(42) -> pop 42, push 88 -> MinHeap [88, 105]', note: 'Maintains running top-2 unique IDs in O(log k) per element!' },
          ],
        },
      },
      {
        id: 'common-container-mistakes',
        numberLabel: '03.4',
        heading: 'Common Mistakes When Picking Data Structures',
        paragraphs: [
          'Watch out for subtle language library pitfalls that quietly degrade clean designs.',
        ],
        bullets: [
          'Using a dynamic array as a FIFO queue (`queue.remove(0)` / `list.pop(0)`): Shifting `n - 1` elements turns `O(n)` BFS into `O(n^2)`! Use `ArrayDeque` (Java), `std::queue`/`deque` (C++), or `collections.deque` (Python).',
          'Using an ordered tree map (`TreeMap` / `std::map`) when you only need membership: You pay `O(log n)` per operation instead of `O(1)` expected.',
          'Forgetting hash-map non-determinism: Neither Java `HashMap` nor C++ `unordered_map` iterates in sorted order (use `TreeMap` / `std::map` or sort keys afterward when order matters).',
        ],
      },
      {
        id: 'ds-overview-code',
        numberLabel: '03.5',
        heading: 'Reference Snippets: Idiomatic Core Containers in Java, C++ & Python',
        paragraphs: [
          'Verify the standard interview-grade declarations for Dynamic Array, HashMap, Deque, and Min-Heap across your language.',
        ],
        codeBlocks: {
          java: {
            filename: 'CoreStructuresJava.java',
            note: 'Idiomatic Java collections avoiding legacy Vector/Stack.',
            code: `import java.util.*;

public class CoreStructuresJava {
    public static void main(String[] args) {
        List<Integer> list = new ArrayList<>();          // Dynamic array
        Map<String, Integer> freq = new HashMap<>();     // O(1) expected map
        Deque<Integer> stackOrQueue = new ArrayDeque<>(); // Preferred Stack & Queue
        PriorityQueue<Integer> minHeap = new PriorityQueue<>(); // Min-heap by default

        list.add(10);
        freq.put("api", freq.getOrDefault("api", 0) + 1);
        stackOrQueue.addLast(1);  // queue enqueue; stackOrQueue.pollFirst() -> 1
        minHeap.offer(5);
        minHeap.offer(2);
        System.out.println("Heap min: " + minHeap.peek()); // 2
    }
}`,
          },
          cpp: {
            filename: 'core_structures.cpp',
            note: 'Idiomatic C++20 STL containers.',
            code: `#include <functional>
#include <iostream>
#include <queue>
#include <unordered_map>
#include <vector>

int main() {
    std::vector<int> list = {10};
    std::unordered_map<std::string, int> freq;
    freq["api"]++;
    std::queue<int> q;
    q.push(1);
    // Note: std::priority_queue is MAX-heap by default; pass std::greater<> for MIN-heap!
    std::priority_queue<int, std::vector<int>, std::greater<int>> minHeap;
    minHeap.push(5);
    minHeap.push(2);
    std::cout << "Heap min: " << minHeap.top() << "\\n"; // 2
}`,
          },
          python: {
            filename: 'core_structures.py',
            note: 'Idiomatic Python collections.',
            code: `from collections import Counter, deque
import heapq

arr = [10]
freq = Counter(["api", "api"])
q = deque([1])
q.popleft()  # O(1) front pop (unlike list.pop(0))
min_heap: list[int] = []
heapq.heappush(min_heap, 5)
heapq.heappush(min_heap, 2)
print("Heap min:", min_heap[0])  # 2`,
          },
        },
      },
    ],
    recallQuestions: [
      {
        id: 'rc-ch03-ds-1',
        question: 'Why does `ArrayList.remove(0)` or Python `list.pop(0)` turn a linear BFS into `O(V^2)`?',
        answer: 'Removing index 0 shifts every remaining element left in `O(n)` time per dequeue, turning `n` pops into `O(n^2)`.',
        explanation: 'Use `ArrayDeque` in Java, `collections.deque` in Python, or `std::queue` in C++ for O(1) front removal.',
      },
      {
        id: 'rc-ch03-ds-2',
        question: 'Compare `HashMap` vs `TreeMap` (`std::unordered_map` vs `std::map`) in one sentence.',
        answer: 'Hash tables give O(1) expected lookups without key order; balanced BST maps give O(log n) worst-case lookups with sorted keys and predecessor/range queries.',
        explanation: 'Choose ordered maps only when sorted order, floor/ceiling queries, or adversarial hash-collision guarantees matter.',
      },
      {
        id: 'rc-ch03-ds-3',
        question: 'Which two data structures combine to maintain running Top-K unique items from a stream?',
        answer: 'A HashSet to reject duplicates in O(1) expected time, and a size-K Min-Heap to track the K largest values in O(log K) per item.',
        explanation: 'Keeping the heap capped at size K beats sorting all `n` items in `O(n log n)`.',
      },
    ],
    revisionPoints: [
      'Dynamic arrays excel at O(1) index access and O(1) amortized end appends; avoid O(n) front shifts.',
      'Use `ArrayDeque` / `deque` for O(1) FIFO queues and LIFO stacks.',
      'Pick HashMap/HashSet for O(1) expected membership/counts; pick TreeMap/map for O(log n) sorted range queries.',
      'Remember C++ `priority_queue` is a max-heap by default whereas Java `PriorityQueue` and Python `heapq` are min-heaps.',
    ],
    exerciseGroups: [],
  }),

  defineLesson({
    id: 'dsa-ch03-pattern-recognition',
    slug: 'pattern-recognition',
    chapterNumber: 3,
    phaseId: '0',
    orderInChapter: 3,
    title: 'Pattern Recognition Decision Guide',
    subtitle:
      'Translate prompt phrasing, input constraints, and brute-force bottlenecks into the exact Phase 1–7 algorithmic family within the first two minutes.',
    type: 'concept',
    priority: 'core',
    optional: false,
    officialRefUrl: officialAlgoMasterUrl('pattern-recognition'),
    videoIds: [],
    diagramIds: ['diagram-ch03-pattern-map'],
    sections: [
      {
        id: 'three-signal-classifier',
        numberLabel: '03.1',
        diagramId: 'diagram-ch03-pattern-map',
        heading: 'Core Idea: Three Signals That Unmask Any Problem',
        paragraphs: [
          'Interviews deliberately wrap algorithmic patterns inside domain stories—server logs, mountain hikers, shipping containers, meeting rooms, or dependency packages. Experienced engineers do not scan for memorized problem titles; they classify prompts using three concrete signals: **(1) Input Shape**, **(2) Goal / Monotonicity**, and **(3) Constraint Scale `n`**.',
          'When you combine those three filters, the candidate space collapses from 35 patterns down to one or two strong contenders before you write a single helper.',
        ],
        callouts: [
          {
            kind: 'intuition',
            title: 'Ask "What Work Is Being Repeated?"',
            body: 'If brute force repeats neighbor scans -> Sliding Window / Two Pointers. If it repeats range sums -> Prefix Sum. If it repeats shortest steps -> BFS. If it repeats identical recursive subproblems -> DP.',
          },
        ],
      },
      {
        id: 'master-pattern-decision-matrix',
        numberLabel: '03.2',
        heading: 'Phase 1–7 Pattern Recognition Matrix',
        paragraphs: [
          'Bookmark this decision guide mentally as you progress through Phases 1 through 7; each row links prompt cues directly to the chapters where you will master the template.',
        ],
        table: {
          headers: ['Input & Problem Signal', 'Likely Pattern', 'Target Phase & Chapter', 'Watch-Out / Disqualifier'],
          rows: [
            ['Unsorted lookup, complement pairs, anagrams, grouping', 'Hashing & Frequencies', 'Phase 1 (Ch 07)', 'Watch memory if `O(1)` space is strictly required'],
            ['Sorted array pairs, palindrome, in-place deduplication', 'Two Pointers', 'Phase 1 (Ch 09)', 'Array must be sorted or partitionable by two ends'],
            ['Contiguous subarray/substring longest/shortest/fixed `k`', 'Sliding Window', 'Phase 1 (Ch 10)', 'Breaks on negative sums with exact `== target`'],
            ['Repeated range sums or subarray sum `== k` w/ negatives', 'Prefix Sum + HashMap', 'Phase 1 (Ch 11)', 'Prefer dynamic prefix+map over sliding window when negatives exist'],
            ['Maximum contiguous subarray sum/product', 'Kadane’s Algorithm', 'Phase 1 (Ch 12)', 'All-negative array: initialize `best = nums[0]`, not `0`'],
            ['Sorted array OR monotonic feasibility `F..F T..T` (`n <= 10^9`)', 'Binary Search / Search on Answer', 'Phase 1 (Ch 13)', 'Verify predicate is strictly monotonic first'],
            ['Values strictly in `[1..n]` or `[0..n]`, `O(1)` extra space', 'Cyclic Sort', 'Phase 1 (Ch 14)', 'Only valid when values map directly to array indices'],
            ['Next greater/smaller element, span, histogram area', 'Monotonic Stack / Deque', 'Phase 2 (Ch 18–19)', 'Store indices (not raw values) so widths/expirations work'],
            ['In-place cycle detection, middle node, list reversal', 'Fast/Slow & Linked List Rewiring', 'Phase 2 (Ch 17)', 'Save `next` pointer before rewiring `cur.next`'],
            ['All subsets/permutations/combinations (`n <= 20`)', 'Backtracking Decision Tree', 'Phase 3 (Ch 20)', 'Always undo state after branch returns'],
            ['Hierarchical structure, path aggregates, prefix words', 'Binary Tree DFS/BFS or Trie', 'Phase 3 (Ch 22–23)', 'Pass `(min, max)` bounds down for BST validation'],
            ['Top-K, k-way sorted merge, running median, overlapping spans', 'Heap / Intervals / Greedy', 'Phase 4 (Ch 24–26)', 'Prove greedy exchange; if counterexample exists, switch to DP'],
            ['Network relationships, shortest hops, prerequisites, components', 'BFS / DFS / Topo / Union-Find / Dijkstra', 'Phase 5 (Ch 28–30)', 'Unweighted shortest path -> BFS; weighted (`>=0`) -> Dijkstra'],
            ['Optimal count/min/max over choices & overlapping subproblems', 'Dynamic Programming (1D/2D/Knapsack/LIS)', 'Phase 6 (Ch 31–38)', 'Check state transition order (reverse vs forward capacity)'],
            ['Modular arithmetic, primes, ranges (`O(log n)` updates), events', 'Math / Optional String/SegTree/Sweep', 'Phase 7 (Ch 39–42)', 'Reserve Ch 40–42 for specialized performance constraints'],
          ],
        },
      },
      {
        id: 'worked-disguised-prompts-trace',
        numberLabel: '03.3',
        heading: 'Worked Walkthrough: Decoding Three Disguised Prompts',
        paragraphs: [
          'Practice translating surface stories directly into structural cues.',
        ],
        workedTrace: {
          title: 'Signal-to-Pattern Diagnostic Walkthrough',
          input: 'Three disguised prompts without topic tags',
          steps: [
            { step: 1, state: '"Count subarrays of sensor readings (can be negative) summing to K" -> Contiguous + negative values', note: 'Disqualifies Sliding Window; select Prefix Sum + HashMap (Ch 11).' },
            { step: 2, state: '"Find minimum boat weight capacity to ship all packages in D days" -> Monotonic predicate', note: 'If capacity C works, C+1 works! Binary Search on Answer `[max(w)..sum(w)]` (Ch 13).' },
            { step: 3, state: '"Minimum single-character mutations from startWord to endWord in dictionary" -> Unweighted shortest steps', note: 'Model words differing by 1 char as edges; run Graph BFS (Ch 28), NOT DFS!' },
          ],
        },
      },
      {
        id: 'common-misclassification-traps',
        numberLabel: '03.4',
        heading: 'Common Misclassification Traps',
        paragraphs: [
          'Catching these four look-alike confusions saves entire interviews.',
        ],
        bullets: [
          'Greedy vs. DP: Both look for optimal choices, but Greedy never reconsiders past decisions. Always test a small counterexample (for example, coin denominations `[1, 3, 4]` for target `6`: greedy picks `4+1+1 = 3` coins, DP finds `3+3 = 2` coins).',
          'DFS vs. BFS on grids/graphs: DFS finds *a* path or counts islands; BFS guarantees the *minimum number of unweighted steps* (such as multi-source rotting oranges or word ladder).',
          'Two Pointers / Sliding Window vs. Prefix Sum: Whenever negative values break shrink monotonicity on a target sum, switch immediately to Prefix Sum + HashMap.',
          'Subarray vs. Subsequence: Contiguous subarrays point to Sliding Window / Prefix Sum / Kadane; non-contiguous subsequences point to DP / Hashing / Sorting.',
        ],
      },
      {
        id: 'pattern-classifier-helper-snippet',
        numberLabel: '03.5',
        heading: 'Reference Template: Pre-Code Classification Stub',
        paragraphs: [
          'Before writing real logic in an unfamiliar problem, scribble a compact 5-line structural diagnostic comment at the top of your Java or C++ buffer to lock your plan cleanly.',
        ],
        codeBlocks: {
          java: {
            filename: 'PatternDiagnosticTemplate.java',
            note: 'Pre-code UPCEC classification habit demonstrating how constraints lock the pattern.',
            code: `import java.util.HashMap;
import java.util.Map;

public class PatternDiagnosticTemplate {
    /*
     * Signal Check:
     * 1. Contiguous subarray sum == k, n <= 10^5 -> O(n) or O(n log n) needed
     * 2. Negative integers allowed -> Sliding Window monotonic shrink BREAKS
     * 3. Selected Pattern -> Prefix Sum + Frequency HashMap (O(n) time, O(n) space)
     */
    public static int countSubarraysWithSum(int[] nums, int k) {
        Map<Long, Integer> prefixCount = new HashMap<>();
        prefixCount.put(0L, 1);
        long prefix = 0L;
        int total = 0;
        for (int x : nums) {
            prefix += x;
            total += prefixCount.getOrDefault(prefix - k, 0);
            prefixCount.put(prefix, prefixCount.getOrDefault(prefix, 0) + 1);
        }
        return total;
    }

    public static void main(String[] args) {
        System.out.println(countSubarraysWithSum(new int[]{1, -1, 2, 3, -2}, 3)); // 3
    }
}`,
          },
          cpp: {
            filename: 'pattern_diagnostic_template.cpp',
            note: 'C++20 reference matching the same negative-safe prefix-hash decision.',
            code: `#include <iostream>
#include <unordered_map>
#include <vector>

int countSubarraysWithSum(const std::vector<int>& nums, int k) {
    std::unordered_map<long long, int> prefixCount;
    prefixCount[0] = 1;
    long long prefix = 0;
    int total = 0;
    for (int x : nums) {
        prefix += x;
        auto it = prefixCount.find(prefix - k);
        if (it != prefixCount.end()) total += it->second;
        prefixCount[prefix]++;
    }
    return total;
}

int main() {
    std::cout << countSubarraysWithSum({1, -1, 2, 3, -2}, 3) << "\\n"; // 3
}`,
          },
        },
      },
    ],
    recallQuestions: [
      {
        id: 'rc-ch03-pat-1',
        question: 'What distinguishes a Binary Search on Answer problem even when no sorted array is explicitly given?',
        answer: 'A monotonic feasibility predicate: if candidate value `x` succeeds, every value `>= x` (or `<= x`) also succeeds.',
        explanation: 'Monotonic boolean domains `F..F T..T` allow halving the candidate range `[lo..hi]` in `O(log R)` checks.',
      },
      {
        id: 'rc-ch03-pat-2',
        question: 'How do you quickly test whether a Greedy optimization choice might actually need Dynamic Programming?',
        answer: 'Construct a small 3- or 4-element counterexample (like coin denominations `[1, 3, 4]` for target `6`) to see whether the locally best greedy step blocks the globally optimal solution.',
        explanation: 'One counterexample rules out Greedy immediately before you waste coding time.',
      },
      {
        id: 'rc-ch03-pat-3',
        question: 'When should you pick BFS over DFS for a graph or grid traversal?',
        answer: 'Whenever you need the shortest path in unweighted graphs/grids or simultaneous multi-source expansion.',
        explanation: 'BFS explores in exact hop layers `d = 0, 1, 2...`, guaranteeing the first visit to a node has minimum edge distance.',
      },
      {
        id: 'rc-ch03-pat-4',
        question: 'Why does "values in `[1..n]` and `O(1)` extra space" immediately point to Cyclic Sort?',
        answer: 'Every value `v` has a known deterministic home index `v - 1`, allowing in-place swaps without allocating a HashSet.',
        explanation: 'After at most `n - 1` swaps, any index `i` where `nums[i] != i + 1` reveals missing or duplicate entries.',
      },
    ],
    revisionPoints: [
      'Classify unfamiliar prompts by Input Shape + Goal/Monotonicity + Constraint Scale `n`.',
      'Contiguous + non-negative -> Sliding Window; Contiguous + negative exact sum -> Prefix Sum + HashMap.',
      'Always test a tiny counterexample before committing to Greedy instead of Dynamic Programming.',
      'Unweighted shortest path -> BFS; weighted non-negative -> Dijkstra; dependency order -> Topological Sort.',
    ],
    exerciseGroups: [],
  }),
];

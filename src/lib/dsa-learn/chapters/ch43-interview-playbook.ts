import { defineLesson, officialAlgoMasterUrl } from '../curriculum-helpers';
import type { DsaLearnLesson } from '../manifest-schema';

/**
 * Phase 8: Coding Interview Playbook & Timed Rehearsal (Chapter 43)
 * Structured think-aloud communication, 45-minute time budgeting, systematic
 * dry-run verification, and timed interview rehearsal scenarios.
 */
export const CH43_LESSONS: readonly DsaLearnLesson[] = [
  // ===========================================================================
  // CHAPTER 43: Coding Interview Playbook & Timed Rehearsal
  // ===========================================================================
  defineLesson({
    id: 'dsa-ch43-communicating-your-approach',
    slug: 'communicating-your-approach',
    chapterNumber: 43,
    phaseId: '8',
    orderInChapter: 1,
    title: 'Communicating Your Approach Under Pressure',
    subtitle:
      'Turn silent mental work into crisp engineering signal with a clarifying-questions checklist, a realistic think-aloud script, and graceful twist handling.',
    type: 'interview',
    priority: 'core',
    optional: false,
    officialRefUrl: officialAlgoMasterUrl('communicating-your-approach'),
    videoIds: ['vid-43-communicate'],
    diagramIds: ['diagram-ch43-interview-timeline'],
    sections: [
      {
        id: 'communication-as-collaboration-signal',
        numberLabel: '43.1',
        diagramId: 'diagram-ch43-interview-timeline',
        heading: 'Core Idea: Narrate Decisions and Invariants, Not Keystrokes',
        paragraphs: [
          'Interviewers do not want a play-by-play reading of every semicolon (`"now I type int i equals zero"`). High-signal communication explains **why** a constraint shapes your choice, **what invariant** a loop or structure maintains, and **when** you want interviewer confirmation before committing 15 minutes to coding.',
          'Think of your interviewer as a senior teammate reviewing a quick design doc before implementation. Every short check-in ("Does O(n log n) time with O(1) space work, or should I aim for O(n) with a HashMap?") gives them an easy moment to steer you away from hidden traps before any code is written.',
        ],
        callouts: [
          {
            kind: 'intuition',
            title: 'The 20-Second Alignment Rule',
            body: 'Never talk uninterrupted for 3 minutes straight, and never code silently for 5 minutes straight. Summarize your milestone every few minutes and invite a quick thumbs-up.',
          },
        ],
      },
      {
        id: 'clarifying-questions-checklist',
        numberLabel: '43.2',
        heading: 'Pre-Design Clarifying Questions Checklist',
        paragraphs: [
          'Ask only targeted, purposeful questions—each question should change an algorithm, data type, or edge guard.',
        ],
        table: {
          headers: ['Checklist Dimension', 'Exact Question to Ask', 'How the Answer Changes Your Code'],
          rows: [
            ['Scale & Latency', '"What are upper bounds on `n` and element magnitudes?"', 'Separates `O(n^2)` vs `O(n log n)` vs `O(n)` and `int` vs `long` sums'],
            ['Ordering & Uniqueness', '"Is input sorted, and can duplicate values or multiple answers exist?"', 'Unlocks Two Pointers / Binary Search or dictates tie-break / deduplication rules'],
            ['Value Domain', '"Can numbers be negative or zero? Is text strictly lowercase ASCII?"', 'Determines Sliding Window vs Prefix+HashMap and `int[26]` vs `HashMap<Character, Integer>`'],
            ['Mutability & Output', '"May I mutate the input in place, and what returns on empty/miss?"', 'Decides `O(1)` in-place swaps vs fresh allocation and sentinel `-1` vs empty list'],
          ],
        },
      },
      {
        id: 'realistic-think-aloud-script',
        numberLabel: '43.3',
        heading: 'Realistic Think-Aloud Script (Clarify -> Optimal -> Code)',
        paragraphs: [
          'Read through a concrete model dialogue for a Medium problem (*Group Anagrams / Longest Valid Window* style) to see how succinct, confident narration sounds without rambling:',
        ],
        workedTrace: {
          title: 'Model Candidate Narration Across Early Interview Gates',
          input: 'Prompt: "Find the length of the longest substring with at most K distinct characters."',
          steps: [
            {
              step: 1,
              state: 'Clarify (0:45): "Confirming: can `s` be empty, `k == 0`, or include uppercase/punctuation? And `n` up to `10^5`?"',
              note: 'Interviewer confirms ASCII chars, `0 <= k <= 10^5`, `n <= 10^5` -> rules out `O(n^2)` and forces `O(n)`.' },
            {
              step: 2,
              state: 'Baseline (2:30): "Brute force checks all `O(n^2)` substrings with a Set. The bottleneck is re-scanning overlapping characters."',
              note: 'Names the exact wasted work instead of dwelling on brute force.' },
            {
              step: 3,
              state: 'Plan (4:30): "Because adding a char only increases distinct count and shrinking left decreases it, Sliding Window maintains invariant `freq.size() <= k` in `O(n)` time and `O(k)` space. Sound reasonable to implement?"',
              note: 'Clean invariant + complexity + explicit alignment check before writing code!' },
            {
              step: 4,
              state: 'Coding Note (14:00): "Notice when `freq[out] == 0`, I remove the key so `freq.size()` stays the true distinct count."',
              note: 'Highlights a non-obvious invariant guard instead of reading syntax.' },
          ],
        },
      },
      {
        id: 'common-communication-traps',
        numberLabel: '43.4',
        heading: 'Common Communication Mistakes & How to Recover',
        paragraphs: [
          'Avoid defensive habits that turn minor stumbles into poor collaboration feedback.',
        ],
        bullets: [
          'Bluffing complexity: Never guess `"maybe O(n)?"` when you are unsure. Say `"I see `n` outer steps and `log k` heap work inside, so O(n log k)—let me verify whether the inner loop shrinks monotonically."`',
          'Ignoring interviewer nudges: If the interviewer asks `"What happens on negative weights?"`, treat that as an immediate priority check—never brush past with `"we can handle that later."`',
          'Jumping directly to micro-optimizations: Agree on clean readable correctness first, then note optional constant-factor wins (`int[128]` instead of `HashMap`) at the end.',
        ],
      },
    ],
    interviewPrompts: [
      {
        id: 'ip-ch43-comm-1',
        title: 'Clarify & Align: Online Transaction Anomaly Window',
        prompt:
          'Interviewer says: "Given an array of transaction amounts and a target threshold `T`, find the shortest contiguous burst whose sum reaches at least `T`." Deliver your opening 3-minute clarification, baseline, and approach proposal.',
        timeMinutes: 5,
        rubric: [
          'Asks whether amounts can be negative or zero (decisive for Sliding Window vs Prefix Sum + Monotonic Deque).',
          'Clarifies return value when no subarray reaches `T` (0 vs -1) and whether sums can overflow 32-bit int.',
          'Briefly states O(n^2) brute force bottleneck before proposing O(n) variable sliding window (if positive) or O(n) prefix + monotonic deque (if negatives exist).',
          'Explicitly checks alignment with interviewer before coding.',
        ],
        sampleStrongResponse:
          '"Before jumping into code, three quick constraints: (1) Can transaction amounts be zero or negative (refunds), or strictly positive? (2) What is the max length `n` and amount range, so I know if running sums need 64-bit `long`? (3) If no burst reaches `T`, should I return `0`? If amounts are strictly positive, brute force scans all O(n^2) starts, wasting repeated prefix work; a variable sliding window shrinking inside `while (sum >= T)` runs in O(n) time and O(1) space. If negative amounts exist, shrinking left no longer guarantees sum drops, so I would switch to prefix sums with a monotonic increasing deque in O(n). Which domain applies here?"',
        commonPitfalls: [
          'Assuming all amounts are positive without asking and locking into a sliding window that fails on negatives.',
          'Spending 4 minutes coding brute force without verifying bounds or return conventions.',
        ],
      },
      {
        id: 'ip-ch43-comm-2',
        title: 'Mid-Interview Pivot: Scaling Twist on Top-K Frequent Items',
        prompt:
          'You just implemented an O(n log K) heap solution for Top-K Frequent Elements. Interviewer asks: "What if the event stream is unbounded (does not fit in RAM) and `n` is huge while unique keys stay moderate, or vice versa?" Explain your tradeoff aloud.',
        timeMinutes: 5,
        rubric: [
          'Distinguishes streaming key counts from one-shot offline sorting/bucket sort.',
          'Mentions exact memory constraint (`HashMap` size `O(U)` for `U` unique keys) and heap retention `O(K)`.',
          'Proposes realistic engineering extensions (Count-Min Sketch approximate heavy hitters or partitioned/sharded aggregation) without bluffing.',
        ],
        sampleStrongResponse:
          '"In an unbounded stream, keeping exact frequencies still costs `O(U)` memory for `U` distinct keys, though our min-heap only holds `O(K)` items. If `U` fits on one machine, we update the HashMap incrementally and query Top-K via the size-K min-heap—or maintain an indexed heap/bucket map when continuous real-time queries happen. If `U` itself exceeds single-machine RAM, exact Top-K needs hash-partitioned sharding across workers (aggregate local Top-K or merge per-shard counts) or an approximate Count-Min Sketch paired with a size-K min-heap for bounded memory."',
        commonPitfalls: [
          'Claiming `O(n)` bucket sort works unchanged on an infinite stream without acknowledging total count bounds.',
          'Going silent or guessing unrelated buzzwords instead of isolating the `O(U)` map bottleneck.',
        ],
      },
    ],
    recallQuestions: [
      {
        id: 'rc-ch43-comm-1',
        question: 'Why should your opening clarifying questions always be tied to concrete design branches?',
        answer: 'Each question should decide an algorithm, data type, or edge contract—such as negative inputs switching Sliding Window to Prefix Sum + HashMap/Deque.',
        explanation: 'Purposeful clarification signals engineering judgment rather than stalling with generic questions.',
      },
      {
        id: 'rc-ch43-comm-2',
        question: 'What should you narrate while coding instead of reading syntax aloud?',
        answer: 'Key invariants, helper boundaries, and subtle guards (e.g., deleting zero-frequency map keys or using 64-bit sums).',
        explanation: 'High-level intent lets the interviewer verify correctness effortlessly alongside you.',
      },
      {
        id: 'rc-ch43-comm-3',
        question: 'How should you respond when an interviewer hints at an unhandled condition like negative edges or empty input?',
        answer: 'Pause immediately, acknowledge the constraint, test how it affects your current invariant, and adapt cleanly.',
        explanation: 'Collaborative responsiveness is weighted just as heavily as raw coding speed.',
      },
    ],
    revisionPoints: [
      'Clarify scale `n`, value domain (negatives/overflow), duplicates/order, mutability, and empty outputs in under 5 minutes.',
      'Propose brute force -> bottleneck -> optimal invariant -> complexity agreement before typing implementation code.',
      'Narrate invariants and subtle edge guards rather than dictating syntax characters.',
      'Treat interviewer questions and hints as live design reviews, never adversarial traps.',
    ],
    exerciseGroups: [],
  }),

  defineLesson({
    id: 'dsa-ch43-budgeting-interview-time',
    slug: 'budgeting-interview-time',
    chapterNumber: 43,
    phaseId: '8',
    orderInChapter: 2,
    title: 'Budgeting Your 45-Minute Interview Time',
    subtitle:
      'Enforce strict minute-by-minute gates from clarification through dry-run testing, plus an exact recovery script if you hit a wall at minute 18.',
    type: 'interview',
    priority: 'core',
    optional: false,
    officialRefUrl: officialAlgoMasterUrl('budgeting-interview-time'),
    videoIds: ['vid-43-time-budget'],
    diagramIds: ['diagram-ch43-interview-timeline'],
    sections: [
      {
        id: 'forty-five-minute-budget-gates',
        numberLabel: '43.1',
        heading: 'Core Idea: Time-Boxed Gates Protect Your Verification Buffer',
        paragraphs: [
          'A remarkably common failure mode in coding interviews is spending 38 minutes polishing code on a tricky problem and finishing with zero minutes left to dry-run. One overlooked `<` vs `<=` bug or null check then looks like an untested submission.',
          'Respecting the five time gates shown in the timeline diagram ensures you never enter coding blind before minute 12 and always protect minutes 32–40 for structured dry-run testing.',
        ],
        diagramId: 'diagram-ch43-interview-timeline',
        table: {
          headers: ['Time Gate', 'Target Milestone', 'Green Light Signal', 'Recovery Action If Behind'],
          rows: [
            ['00–05 min', 'Clarify & Hand Trace', 'Constraints & return contract locked on 1 concrete example', 'Stop inventing extra examples; ask remaining edge question and move to Plan'],
            ['05–12 min', 'Plan & Complexity Sign-Off', 'Interviewer agrees on optimal invariant & Big O', 'If stuck at min 12, declare brute force working baseline + inspect bottleneck aloud'],
            ['12–32 min', 'Clean Implementation', 'Working modular code with guards complete by min 32', 'If falling short at min 26, extract helper stubs (`canShip(...)`) or implement clean baseline first'],
            ['32–40 min', 'Edge-Case Dry Run', 'Hand-executed trace table across empty/min/tricky inputs', 'Fix bugs surgically without rewriting architecture unless critical invariant failed'],
            ['40–45 min', 'Complexity & Follow-ups', 'Final time/space defense + scaling twists answered crisply', 'State exact bottlenecks clearly even if follow-up code is only sketched'],
          ],
        },
      },
      {
        id: 'minute-18-unstuck-protocol',
        numberLabel: '43.2',
        heading: 'The Minute-18 Unstuck Protocol (What to Say When Blank)',
        paragraphs: [
          'Every engineer hits a problem where the optimal trick does not click immediately. What separates passing candidates from failing ones is how they behave between minutes 12 and 20 when the path feels foggy. Silence kills momentum; structured hypothesis testing restores it.',
        ],
        workedTrace: {
          title: 'Minute-18 Recovery Sequence When Optimal Idea Stalls',
          input: 'Clock = 18:00, optimal O(n) / O(n log n) insight has not surfaced yet',
          steps: [
            { step: 1, state: 'Anchor on Truth: "I know brute force takes O(n^2) by testing every split—here is why it is redundant..."', note: 'Replaces panic with an explicit working baseline.' },
            { step: 2, state: 'Trace Tiny Input: Work a 3- or 4-element case by hand and watch which values you look up repeatedly.', note: 'Repeated lookup -> HashMap/Set; repeated range sum -> Prefix; monotonic threshold -> Binary Search.' },
            { step: 3, state: 'Test Candidate Structure Aloud: "Could sorting first help, or does relative order matter?"', note: 'Checking 3–4 structural levers (Hash, Sort, Heap, Monotonic Stack, DP state) systematically unblocks recall.' },
            { step: 4, state: 'Time-Box Decision at Min 20: Code clean working baseline or verified helper if optimal still resists.', note: 'A working, well-tested `O(n^2)` or `O(n log n)` solution beats 0 working lines of an unfinished `O(n)` idea.' },
          ],
        },
        callouts: [
          {
            kind: 'warning',
            title: 'Never Leave Half-Written Optimal Code at Minute 40',
            body: 'If an optimal optimization is taking too long to debug, having a clean, working baseline + articulating the exact optimal upgrade beats crashing on incomplete pointer gymnastics.',
          },
        ],
      },
      {
        id: 'pacing-anti-patterns',
        numberLabel: '43.3',
        heading: 'Common Pacing Anti-Patterns',
        paragraphs: [
          'Audit your mock interviews against these three frequent clock traps.',
        ],
        bullets: [
          'Premature coding before minute 12: Writing code while the plan still has hand-wavy steps (`"we’ll sort of track the window somehow"`) causes huge mid-round rewrites.',
          'Over-engineering helpers too early: Writing 25 lines of custom wrapper classes when a 2-element tuple or array suffices steals minutes from dry-running.',
          'Skipping the 8-minute dry run: Announcing `"I think that works!"` at minute 34 leaves trivial off-by-one bugs on the board for the interviewer to point out.',
        ],
      },
    ],
    interviewPrompts: [
      {
        id: 'ip-ch43-time-1',
        title: 'Minute-18 Recovery Drill: Stuck on Subarray Optimization',
        prompt:
          'You are at minute 18 of a 45-minute round on "Longest Subarray with Absolute Difference <= Limit". You already stated the O(n^2) brute force, and you know Sliding Window applies, but maintaining both min and max as `left` shrinks feels messy. Show exactly what you say and how you unblock within 3 minutes.',
        timeMinutes: 4,
        rubric: [
          'States the exact missing operation cleanly: "I need fast window max and window min as elements enter/leave."',
          'Evaluates concrete containers aloud: TreeMap/sorted multiset (`O(n log n)`) vs two monotonic deques (`O(n)`).',
          'Selects a confident path that finishes cleanly inside the remaining 22 minutes (either TreeMap `O(n log n)` if short on time or clean 2-deque invariant).',
        ],
        sampleStrongResponse:
          '"Right now my bottleneck inside the sliding window is answering two queries after every move: current max and current min. While `left` advances, a single scalar variable breaks because removing the old max leaves me needing the second-largest. I have two clean options: (1) a balanced `TreeMap<Integer, Integer>` storing window frequencies, giving `firstKey()` / `lastKey()` in `O(log n)` per step (`O(n log n)` total) with minimal code risk, or (2) two monotonic deques—a decreasing deque for max and increasing deque for min—for `O(n)` optimal time. Both preserve the shrink condition `max - min > limit`. Given we have 25 minutes left, I can implement the two monotonic deques cleanly; sound good?"',
        commonPitfalls: [
          'Sitting quietly staring at the screen for 5 minutes trying to memorize deque code.',
          'Claiming a single `max` and `min` variable can just be updated without re-scanning when `nums[left]` leaves.',
        ],
      },
      {
        id: 'ip-ch43-time-2',
        title: 'Triage at Minute 31: Two-Part Coding Prompt',
        prompt:
          'You are at minute 31 implementing a 2-phase graph + DP problem. Your graph-building helper is done, and you still have the DP recurrence and dry-run left. How do you budget minutes 31–45?',
        timeMinutes: 4,
        rubric: [
          'Protects at least 5–7 minutes for dry-run verification rather than coding straight to minute 44.',
          'Keeps the DP implementation minimal and direct without refactoring already-working graph setup.',
          'Prepares clear complexity summary and edge checks (disconnected nodes, cycles, single node).',
        ],
        sampleStrongResponse:
          '"I have 14 minutes left, so I’ll spend minutes 31–37 writing the topological DP loop directly over the adjacency list we built, keeping variables terse but clear (`dist[v] = max(dist[v], dist[u] + 1)`). At minute 37 I will freeze implementation and reserve minutes 37–42 strictly to dry-run a 3-node DAG plus a disconnected single-node case, leaving minutes 42–45 for complexity (`O(V + E)`) and follow-ups."',
        commonPitfalls: [
          'Refactoring earlier variable names at minute 33 while core logic remains unfinished.',
          'Running out of time before testing a single example through the completed DP loop.',
        ],
      },
    ],
    recallQuestions: [
      {
        id: 'rc-ch43-time-1',
        question: 'What are the five target windows of a 45-minute coding interview budget?',
        answer: '0–5 min Clarify & Example, 5–12 min Plan & Complexity, 12–32 min Implementation, 32–40 min Edge-Case Dry Run, 40–45 min Follow-ups.',
        explanation: 'Guard the 8-minute dry-run buffer fiercely so bugs are caught by you, not the interviewer.',
      },
      {
        id: 'rc-ch43-time-2',
        question: 'What are the first three steps of the Minute-18 Unstuck Protocol?',
        answer: '1) Anchor aloud on the working brute-force baseline and name its repeated work, 2) hand-trace a tiny 3–4 element example, and 3) systematically test candidate structures (Hash, Sort, Heap, Monotonic Stack/Deque, Binary Search, DP).',
        explanation: 'Breaking silence with structured bottleneck diagnosis engages the interviewer as a collaborator.',
      },
      {
        id: 'rc-ch43-time-3',
        question: 'Why is coding before minute 12 risky even on familiar Medium problems?',
        answer: 'Without an agreed invariant and constraint check, a missed precondition (like negative numbers or duplicate ties) can invalidate 20 minutes of code.',
        explanation: 'Two extra minutes confirming your plan prevents costly mid-interview rewrites.',
      },
    ],
    revisionPoints: [
      'Never start implementing before minute 12 without an aligned plan and complexity target.',
      'Reserve minutes 32–40 strictly for edge-case dry runs using a real state table.',
      'When stuck at minute 18: state brute force -> name repeated bottleneck -> trace 3 elements -> test structural levers.',
      'Complete, tested clean code beats unfinished clever tricks every time.',
    ],
    exerciseGroups: [],
  }),

  defineLesson({
    id: 'dsa-ch43-edge-case-testing-and-dry-runs',
    slug: 'edge-case-testing-and-dry-runs',
    chapterNumber: 43,
    phaseId: '8',
    orderInChapter: 3,
    title: 'Edge-Case Testing & Systematic Dry Runs',
    subtitle:
      'Replace optimistic "eyeballing" with a structured trace table method that catches off-by-one loops, null pointers, overflow, and stale state before the interviewer does.',
    type: 'interview',
    priority: 'core',
    optional: false,
    officialRefUrl: officialAlgoMasterUrl('edge-case-testing-and-dry-runs'),
    videoIds: ['vid-43-edge-cases'],
    diagramIds: ['diagram-ch43-interview-timeline'],
    sections: [
      {
        id: 'structured-dry-run-table-method',
        numberLabel: '43.1',
        diagramId: 'diagram-ch43-interview-timeline',
        heading: 'Core Idea: Trace What You Wrote, Not What You Meant',
        paragraphs: [
          'The fastest way to miss a bug during a dry run is to skim your code nodding `"yeah, that adds nums[right] and moves left."` Your brain automatically fills in what you *intended* to write instead of executing the exact characters on screen.',
          'Use the **Dry-Run State Table Method**: draw variable columns (for example, `step | lo | hi | mid | nums[mid] | action`) and update every cell literally line-by-line from the exact operators (`<` vs `<=`, `mid` vs `mid + 1`, `++i` vs `i++`) written in your editor. Testing one tiny happy path and two adversarial edge cases takes just 4–5 minutes and catches ~90% of off-by-one and null-pointer errors.',
        ],
        callouts: [
          {
            kind: 'invariant',
            title: 'Golden Dry-Run Rule',
            body: 'Always include at least one input that forces your `while` loop to shrink, backtrack, or hit a boundary (`[5]`, `[2, 2]`, `target` missing, or empty).',
          },
        ],
      },
      {
        id: 'five-high-yield-bug-categories',
        numberLabel: '43.2',
        heading: 'Five High-Yield Bug Categories to Hunt Explicitly',
        paragraphs: [
          'Scan every finished function against these five recurring failure modes before announcing you are ready.',
        ],
        table: {
          headers: ['Bug Category', 'Classic Example', 'Test Input That Exposes It', 'One-Line Prevention'],
          rows: [
            ['Off-by-One Loop / Bounds', '`lo < hi` exits early without checking singleton `[x]`', '1-element array `nums = [7], target = 7`', 'Align inclusive `[lo..hi]` (`<=`) vs half-open `[lo..hi)` (`<`)'],
            ['Empty / Null / Degenerate', '`nums[0]` or `head.next` dereferenced on empty/1-node input', '`[]`, `""`, `null` tree root, 1-node list', 'Write guard clauses at lines 1–3 of every function'],
            ['Duplicate & Tie-Break Skew', 'Binary search returns *any* duplicate instead of *first*; sliding window `>` drops equal items', '`[2, 2, 2, 2]` or all identical characters', 'Verify `<` vs `<=` tie semantics explicitly'],
            ['Integer Overflow & Negatives', '`(lo + hi) / 2` overflows; `a % b` negative in C++/Java; `sum` overflows 32-bit `int`', '`lo = 2*10^9, hi = 2*10^9` or `nums[i] = 10^9`', 'Use `lo + (hi - lo) / 2`, `((x % m) + m) % m`, and `long`/`long long`'],
            ['Stale State / Reference Mutation', 'Backtracking forgets `path.removeLast()`; BFS marks visited on pop instead of push', 'Diamond graph `0->1, 0->2, 1->3, 2->3`', 'Mark `visited` immediately on enqueue; pair every `add` with `remove`'],
          ],
        },
      },
      {
        id: 'worked-dry-run-catching-bug',
        numberLabel: '43.3',
        heading: 'Worked Dry-Run Trace: Catching an Infinite Binary Search Bug',
        paragraphs: [
          'Watch how a literal state table instantly exposes why writing `lo = mid` with `mid = lo + (hi - lo) / 2` stalls forever when searching for the **last** occurrence in `[2, 2]`.',
        ],
        workedTrace: {
          title: 'Bug-Catching State Table on Last Occurrence in [2, 2], target = 2',
          input: 'Buggy code: mid = lo + (hi - lo) / 2; if (nums[mid] <= target) lo = mid; else hi = mid - 1;',
          steps: [
            { step: 1, state: 'Init: lo = 0, hi = 1 -> while (lo < hi) true -> mid = 0 + (1 - 0)/2 = 0', note: 'nums[0] = 2 <= 2 -> executes lo = mid = 0.' },
            { step: 2, state: 'Next iter: lo = 0, hi = 1 -> mid = 0 -> lo = 0 (NO PROGRESS!)', note: 'INFINITE LOOP caught on a 2-element trace! Fix: bias mid upward `lo + (hi - lo + 1) / 2` OR track `ans = mid; lo = mid + 1`.' },
          ],
        },
      },
      {
        id: 'dry-run-reference-harness',
        numberLabel: '43.4',
        heading: 'Reference Verification Checklist in Code (Boundary Test Suite)',
        paragraphs: [
          'Notice how compact boundary assertions in Java, C++, and Python validate empty, single-element, duplicate, missing, and extreme values in seconds.',
        ],
        codeBlocks: {
          java: {
            filename: 'DryRunBoundaryVerification.java',
            note: 'Reference Java implementation showing overflow-safe lower/upper binary search with boundary sanity tests.',
            code: `public class DryRunBoundaryVerification {
    // First index >= target (returns nums.length if all elements < target)
    public static int lowerBound(int[] nums, int target) {
        int lo = 0;
        int hi = nums.length; // half-open [lo, hi)
        while (lo < hi) {
            int mid = lo + (hi - lo) / 2;
            if (nums[mid] >= target) {
                hi = mid;
            } else {
                lo = mid + 1;
            }
        }
        return lo;
    }

    public static void main(String[] args) {
        assert lowerBound(new int[]{}, 5) == 0 : "empty array";
        assert lowerBound(new int[]{5}, 5) == 0 : "single hit";
        assert lowerBound(new int[]{2, 2, 2}, 2) == 0 : "all duplicates -> first";
        assert lowerBound(new int[]{1, 3, 5}, 10) == 3 : "target beyond max";
        System.out.println("All boundary checks passed.");
    }
}`,
          },
          cpp: {
            filename: 'dry_run_boundary_verification.cpp',
            note: 'Reference C++20 half-open lowerBound with boundary checks.',
            code: `#include <cassert>
#include <iostream>
#include <vector>

int lowerBound(const std::vector<int>& nums, int target) {
    int lo = 0;
    int hi = static_cast<int>(nums.size());
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (nums[mid] >= target) {
            hi = mid;
        } else {
            lo = mid + 1;
        }
    }
    return lo;
}

int main() {
    assert(lowerBound({}, 5) == 0);
    assert(lowerBound({5}, 5) == 0);
    assert(lowerBound({2, 2, 2}, 2) == 0);
    assert(lowerBound({1, 3, 5}, 10) == 3);
    std::cout << "All boundary checks passed.\\n";
}`,
          },
          python: {
            filename: 'dry_run_boundary_verification.py',
            note: 'Reference Python half-open lower_bound with assertions.',
            code: `def lower_bound(nums: list[int], target: int) -> int:
    lo, hi = 0, len(nums)
    while lo < hi:
        mid = lo + (hi - lo) // 2
        if nums[mid] >= target:
            hi = mid
        else:
            lo = mid + 1
    return lo


assert lower_bound([], 5) == 0
assert lower_bound([5], 5) == 0
assert lower_bound([2, 2, 2], 2) == 0
assert lower_bound([1, 3, 5], 10) == 3`,
          },
        },
      },
    ],
    interviewPrompts: [
      {
        id: 'ip-ch43-edge-1',
        title: 'Live Bug Hunt: Broken Sliding Window & BFS',
        prompt:
          'Suppose a candidate wrote: (A) `if (windowSum > k) { windowSum -= nums[left]; left++; }` inside a longest-valid-subarray loop, and (B) a graph BFS that marks `visited.add(node)` only AFTER popping `node` from the queue. Identify both exact bugs and provide minimal concrete failing inputs.',
        timeMinutes: 6,
        rubric: [
          'Identifies `if` vs `while` failure when removing one element leaves `windowSum > k`, e.g. `[1, 1, 10], k = 5`.',
          'Identifies duplicate queue insertion explosion in BFS on diamond/dense graphs when `visited` is delayed until pop.',
          'Proposes the exact one-line fix for each bug and states corrected complexity.',
        ],
        sampleStrongResponse:
          '"For (A), using `if` instead of `while` leaves an invalid window whenever a single step adds a large element. On `nums = [1, 1, 10], k = 5`, when `right = 2` (`10`), `sum = 12 > 5` drops only `nums[0] = 1`, leaving `[1, 10]` with sum `11 > 5` and falsely recording length `2`! Fix: replace `if` with `while (windowSum > k)`. For (B), marking `visited` on pop allows multiple paths in a diamond `0->1, 0->2, 1->3, 2->3` to push `3` twice (exponentially multiplying on grids/dense DAGs). Fix: mark `visited.add(nei)` immediately right before `queue.offer(nei)`."',
        commonPitfalls: [
          'Saying `"it might be slightly slower"` without spotting that (A) produces a wrong answer and (B) explodes queue size.',
          'Failing to supply a small concrete counterexample.',
        ],
      },
      {
        id: 'ip-ch43-edge-2',
        title: 'Dry-Run Table Audit: Rotated Sorted Array Search',
        prompt:
          'Explain the exact four test cases you would run manually through your binary search on a rotated sorted array with unique values (`nums`), and why each test case tests a distinct branch.',
        timeMinutes: 5,
        rubric: [
          'Covers 1-element array (`[1]`) hitting `lo == hi` termination.',
          'Covers unrotated sorted array (`[1, 2, 3, 4]`) checking the `nums[lo] <= nums[mid]` branch.',
          'Covers 2-element rotated array (`[3, 1]`, searching `1`) verifying `<=` vs `<` on `nums[lo] <= nums[mid]` when `lo == mid`!',
          'Covers missing target (`[4, 5, 6, 1, 2], target = 3`) verifying termination returns `-1`.',
        ],
        sampleStrongResponse:
          '"I would test: (1) `[1], target = 1` and `target = 0` to verify `while (lo <= hi)` checks the singleton cleanly; (2) `[3, 1], target = 1`, which is crucial because `mid = 0 == lo`, exposing whether `nums[lo] < nums[mid]` accidentally thinks the left half isn’t sorted (`<=` is mandatory!); (3) `[4, 5, 6, 1, 2], target = 5` vs `target = 2` to exercise both left-sorted and right-sorted halving branches; and (4) `[4, 5, 6, 1, 2], target = 3` to confirm clean `-1` termination."',
        commonPitfalls: [
          'Testing only a 7-element happy path like `[4, 5, 6, 7, 0, 1, 2], target = 0` while missing the `[3, 1]` `lo == mid` trap.',
          'Skimming variable values mentally instead of tracking `lo`, `hi`, and `mid` step by step.',
        ],
      },
    ],
    recallQuestions: [
      {
        id: 'rc-ch43-edge-1',
        question: 'Why does `[3, 1]` catch a classic bug in rotated-array binary search?',
        answer: 'At `lo = 0, hi = 1`, `mid = 0 == lo`; writing `nums[lo] < nums[mid]` instead of `nums[lo] <= nums[mid]` misclassifies the left half as unsorted.',
        explanation: 'Two-element boundary arrays catch `<` vs `<=` bugs instantly.',
      },
      {
        id: 'rc-ch43-edge-2',
        question: 'In graph BFS, why must `visited` be marked when pushing to the queue rather than when popping?',
        answer: 'Waiting until pop lets multiple neighbors enqueue the same node repeatedly before it reaches the front of the queue.',
        explanation: 'Marking on push guarantees each vertex enters the queue at most once (`O(V + E)`).',
      },
      {
        id: 'rc-ch43-edge-3',
        question: 'How do you prevent signed 32-bit midpoint overflow and negative modulo results in Java/C++?',
        answer: 'Compute `mid = lo + (hi - lo) / 2`, and normalize modulo via `((x % m) + m) % m`.',
        explanation: 'Both idioms stay exact across extreme positive and negative integer bounds.',
      },
    ],
    revisionPoints: [
      'Trace literal code variables in a state table—never rely on optimistic mental skimming.',
      'Always test 5 categories: off-by-one (`<=` vs `<`), empty/1-element, duplicates/ties, overflow/negatives, and stale mutation.',
      'Test a 2-element rotated/duplicate slice `[a, b]` to expose `mid == lo` infinite loops or wrong branches.',
      'Mark graph `visited` on push (BFS) and pair every backtracking mutation with an undo.',
    ],
    exerciseGroups: [],
  }),

  defineLesson({
    id: 'dsa-ch43-timed-interview-rehearsal',
    slug: 'timed-interview-rehearsal',
    chapterNumber: 43,
    phaseId: '8',
    orderInChapter: 4,
    title: 'Timed Interview Rehearsal Playbook',
    subtitle:
      'Practice under real clock pressure across five graded Easy, Medium, Hard, and system-twist interview scenarios—no training wheels or forced code boilerplate.',
    type: 'interview',
    priority: 'core',
    optional: false,
    officialRefUrl: officialAlgoMasterUrl('timed-interview-rehearsal'),
    videoIds: [],
    diagramIds: ['diagram-ch43-interview-timeline'],
    sections: [
      {
        id: 'how-to-run-solo-mock-rehearsal',
        numberLabel: '43.1',
        diagramId: 'diagram-ch43-interview-timeline',
        heading: 'Running a Realistic Timed Rehearsal Without Boilerplate',
        paragraphs: [
          'Reading explanations builds recognition; timed rehearsal builds **retrieval under stress**. Pick one scenario prompt below, start a strict countdown timer matching its `timeMinutes`, and solve it from a completely blank scratchpad or plain text editor—with autocomplete, web search, and chapter notes closed.',
          'Speak every UPCEC transition aloud as if an interviewer is sitting across from you: ask clarifying constraints first, verify your invariant on a small trace before coding, keep helpers modular, execute a literal dry-run table on edge cases, and finish with tight time/space complexity defense. Only after the timer stops should you expand the rubric and sample strong response to score yourself honestly.',
        ],
        table: {
          headers: ['Self-Score Criterion', 'Pass Bar (Ready)', 'Needs Another Drill'],
          rows: [
            ['Clarification & Scope', 'Locked scale, edge inputs, and return contract in <= 5 min', 'Assumed constraints silently or skipped edge behavior'],
            ['Pattern & Complexity', 'Diagnosed bottleneck cleanly and defended exact time/space', 'Guessed pattern or missed stack/copy/log factor'],
            ['Code Execution & Clarity', 'Modular helpers, clear variable names, zero unfinished blocks', 'Spaghetti monolith or stuck mid-loop without helper split'],
            ['Dry-Run Rigor', 'Caught edge bugs via literal state table before declaring done', 'Eyeballed code or skipped empty/duplicate/overflow check'],
          ],
        },
        callouts: [
          {
            kind: 'tip',
            title: 'Zero Forced Boilerplate by Design',
            body: 'Real interviews start with a blank prompt, not pre-populated class skeletons. Decide your function signature, return types, and helper boundaries yourself before writing line 1.',
          },
        ],
      },
      {
        id: 'post-rehearsal-retrospective-loop',
        numberLabel: '43.2',
        heading: 'Post-Rehearsal Retrospective & Spaced Re-Drill',
        paragraphs: [
          'Whenever a rehearsal reveals a recurring stall—such as taking 25 minutes to recall monotonic deque expiration or missing a base case in postorder tree DP—capture a two-sentence diagnostic note inside that underlying chapter and star it for Review in 3 days.',
          'Target two clean Medium rehearsals back-to-back within 45 minutes total (or one Hard-leaning rehearsal in 40 minutes) with zero structural hints before scheduling live interview loops.',
        ],
      },
    ],
    interviewPrompts: [
      {
        id: 'ip-ch43-rehearsal-1-easy',
        title: 'Scenario 1 (Easy · 15 min): Deduplicate & Summarize Session Actions',
        prompt:
          'You receive a chronological log array of `(userId, action)` events from an authentication service. Return the first action performed by each distinct user, preserving the order in which users first appeared. If a user performs only invalid/empty actions, skip empty action strings unless no valid action exists. Design, narrate tradeoffs, write clean code from scratch, and dry-run.',
        timeMinutes: 15,
        rubric: [
          'Clarifies empty/null logs, whitespace vs empty action strings, max log length `n`, and expected output shape.',
          'Selects `LinkedHashMap` (Java) / insertion-ordered `dict` (Python) or `HashMap + List` (language-agnostic O(n)) for O(n) time and O(U) space.',
          'Handles edge cases cleanly: empty log, repeated user with earlier empty action followed by valid action, single user.',
          'Defends O(n) expected time and O(U) space (where U = unique users) cleanly.',
        ],
        sampleStrongResponse:
          'Clarification locks: if a user logs `""` first and `"login"` second, we record `"login"` when valid actions exist; order follows the first valid event (or clarified exact rule). Using a `HashSet<String> recordedUsers` plus a `List<Pair>` (or `LinkedHashMap`) skips duplicate users in O(1) expected time while preserving exact first-seen order without relying on unordered `HashMap` iteration. Dry run on `[(u1, ""), (u2, "view"), (u1, "click"), (u2, "buy")]` produces `[(u2, "view"), (u1, "click")]`. Time: O(n), Space: O(U).',
        commonPitfalls: [
          'Iterating a Java `HashMap` or C++ `unordered_map` directly and losing chronological user arrival order.',
          'Inserting `userId` into `seen` on the empty action `""`, blocking their later valid action.',
        ],
      },
      {
        id: 'ip-ch43-rehearsal-2-medium',
        title: 'Scenario 2 (Medium · 30 min): Minimum Fleet Capacity Within D Days',
        prompt:
          'A warehouse must ship `weights[0..n-1]` packages strictly IN ORDER across `days` consecutive days. Each day loads consecutive packages up to ship capacity `C`. Find the minimum `C` needed to ship everything within `days`. Run full UPCEC from scratch under a 30-minute timer.',
        timeMinutes: 30,
        rubric: [
          'Clarifies bounds (`n <= 5*10^4`, `weights[i] >= 1`, `days >= 1`) and confirms packages cannot be reordered.',
          'Identifies monotonic feasibility predicate `canShip(C) <= days` and bounds `[max(weights), sum(weights)]`.',
          'Implements clean `canShip(weights, days, cap)` helper using 64-bit sums and tight `lo < hi` binary search (`hi = mid` vs `lo = mid + 1`).',
          'Dry-runs `[1, 2, 3, 1, 1], days = 4 -> 3` and single-day `[10, 20], days = 1 -> 30`, stating `O(n log(sum - max))` time and `O(1)` space.',
        ],
        sampleStrongResponse:
          'Because packages stay in order and capacity `C` is monotonic (if `C` ships within `days`, `C + 1` also succeeds), we binary search `C` over `[max(weights), sum(weights)]`. Setting `lo = max(weights)` guarantees every individual package fits; setting `hi = sum(weights)` covers `days = 1`. In `canShip(cap)`, track `daysUsed = 1`, `curLoad = 0`; when `curLoad + w > cap`, increment `daysUsed` and reset `curLoad = w`. Using `long` bounds prevents overflow when `sum(weights)` exceeds `2^31 - 1`. Time: `O(n log(sum(weights)))`, auxiliary space: `O(1)`.',
        commonPitfalls: [
          'Initializing `lo = 1` instead of `max(weights)` so `canShip` enters or accepts an impossible partial package.',
          'Initializing `daysUsed = 0` instead of `1`, off-by-one failing when all packages fit on day 1.',
          'Sorting `weights` when order must be preserved.',
        ],
      },
      {
        id: 'ip-ch43-rehearsal-3-medium-hard',
        title: 'Scenario 3 (Medium-Hard · 35 min): Service Dependency Build Order & Cycle Report',
        prompt:
          'Given `n` microservices labeled `0..n-1` and directed dependency pairs `[service, dependency]` meaning `dependency` must deploy before `service`, return a valid deployment order—or an empty list if cyclic dependencies block deployment. Design, implement, and test edge cases.',
        timeMinutes: 35,
        rubric: [
          'Clarifies edge direction (`dep -> service`), duplicate dependency edges, self-loops `[a, a]`, and disconnected components.',
          'Chooses Kahn’s BFS topological sort (`inDegree` array + adjacency list + `ArrayDeque`/`queue`) or 3-color DFS cleanly.',
          'Verifies cycle handling via `order.size() == n` (Kahn) and handles isolated nodes (`inDegree == 0` at start).',
          'Dry-runs a diamond DAG plus a 2-node cycle (`0->1, 1->0`) and defends `O(V + E)` time and `O(V + E)` space.',
        ],
        sampleStrongResponse:
          'Model directed edges `dep -> service` and compute `inDegree[service]++` for each edge. Seed a FIFO queue with all nodes having `inDegree[i] == 0` (handling isolated services automatically). Pop `u`, append to `order`, decrement `inDegree[v]` for each neighbor `v`, and push `v` once `inDegree[v] == 0`. If `order.size() < n`, at least one cycle (including self-loops `[a, a]`) blocked remaining nodes, so return `[]`. Time and space are both `O(V + E)` where `V = n` and `E` is dependency edges.',
        commonPitfalls: [
          'Reversing edge direction (`service -> dep`), producing reverse invalid deploy order.',
          'Forgetting to check `order.size() == n` at the end and returning a partial list when a cycle exists.',
          'Crashing on `n = 1, deps = []` (must return `[0]`).',
        ],
      },
      {
        id: 'ip-ch43-rehearsal-4-hard',
        title: 'Scenario 4 (Hard · 45 min): Sliding Window Maximum with Dynamic Window Bounds',
        prompt:
          'You are monitoring latency spikes across a live stream `latencies[0..n-1]`. Given window size `k`, return the maximum latency inside every contiguous window of length `k`, and explain how your solution adapts if asked in a follow-up for the longest subarray where `max - min <= limit`.',
        timeMinutes: 45,
        rubric: [
          'Rejects naive O(n * k) scan and O(n log k) heap lazy-deletion tradeoff cleanly before proposing O(n) monotonic decreasing deque.',
          'Stores INDICES (not raw values!) in the deque so front expiration `dq.peekFirst() <= i - k` works in O(1) even with duplicate max values.',
          'Explains why each index enters and leaves the deque at most once -> strictly O(n) amortized time, O(k) space.',
          'Cleanly extends to follow-up (`max - min <= limit`): pairs two monotonic deques (decreasing for max, increasing for min) with a shrinking `left` pointer in O(n).',
        ],
        sampleStrongResponse:
          'Maintain a monotonic decreasing deque of array indices. At index `i`: (1) expire `dq.peekFirst()` if `<= i - k`; (2) pop from the back while `latencies[dq.peekLast()] <= latencies[i]` because older smaller-or-equal elements can never become the future maximum; (3) push `i` to the back; (4) once `i >= k - 1`, record `latencies[dq.peekFirst()]`. Storing indices handles duplicate values cleanly and keeps expiration O(1). Total pushes = `n`, total pops <= `n`, giving `O(n)` time and `O(k)` space. For the follow-up (`max - min <= limit`), keep two monotonic deques (max-deque & min-deque) and advance `left` whenever `nums[maxDq.front] - nums[minDq.front] > limit`, expiring whichever deque front equals `left`.',
        commonPitfalls: [
          'Storing values instead of indices in the deque, causing duplicate maxima to expire early when an equal value leaves the left edge.',
          'Forgetting `i >= k - 1` guard before writing to the output array.',
          'Failing to articulate the `<=` vs `<` pop rule clearly during dry run.',
        ],
      },
      {
        id: 'ip-ch43-rehearsal-5-design-twist',
        title: 'Scenario 5 (System Design Twist · 15 min): Hardening an LRU Cache for Production',
        prompt:
          'After writing a clean O(1) `LRUCache(capacity)` using a HashMap + Doubly Linked List with dummy `HEAD` and `TAIL` sentinels, your interviewer asks: "How do we bound memory by bytes rather than item count, prevent thread races, and avoid lock contention under 100k QPS?" Walk through your architecture verbally.',
        timeMinutes: 15,
        rubric: [
          'Accurately explains how dummy `HEAD`/`TAIL` sentinels keep `get` and `put` O(1) without null branches.',
          'Tracks `currentBytes` alongside `maxBytes`, evicting from `TAIL.prev` in a `while` loop until sufficient capacity frees (plus rejecting items larger than `maxBytes`).',
          'Addresses concurrency honestly: coarse mutex breaks scalability; sharding into `N` independent striped LRU buckets by `hash(key) % N` cuts contention while keeping per-shard O(1) operations.',
        ],
        sampleStrongResponse:
          '"Dummy HEAD and TAIL sentinels ensure `removeNode(node)` and `insertFront(node)` never check null neighbors, keeping `get` and `put` strictly O(1). To bound by byte weight rather than entry count: first reject or bypass entries whose `size > maxBytes`, update `currentBytes` on overwrite/insert, and run `while (currentBytes > maxBytes)` evicting `tail.prev`. Under 100k QPS concurrency, a single mutex serializes every `get` because even reads mutate linked-list recency order! Sharding keys across `S` independent striped LRU instances (`hash(key) % S`, each with its own small lock and `maxBytes / S` budget) scales lock throughput linearly by `S` with minimal complexity."',
        commonPitfalls: [
          'Claiming `ConcurrentHashMap` alone makes an LRU cache thread-safe (the HashMap + Doubly Linked List update must still be atomic together).',
          'Using `if` instead of `while` when evicting variable-byte-size items.',
        ],
      },
    ],
    recallQuestions: [
      {
        id: 'rc-ch43-reh-1',
        question: 'In Scenario 2 (Minimum Fleet Capacity), why must `lo` initialize to `max(weights)` rather than `1`?',
        answer: 'No package can be split across days; any capacity `< max(weights)` is automatically invalid and could otherwise break greedy loop assumptions.',
        explanation: 'Tight bounds `[max(weights), sum(weights)]` both ensure validity and shrink binary search steps.',
      },
      {
        id: 'rc-ch43-reh-2',
        question: 'In Scenario 3 (Kahn Topological Sort), how does `order.size() < n` detect both multi-node cycles and self-loops?',
        answer: 'Any node inside or reachable from a cycle never drops to `inDegree == 0`, so it never enters the queue.',
        explanation: 'Even a self-loop `[a, a]` starts with `inDegree[a] >= 1` and remains locked out of `order`.',
      },
      {
        id: 'rc-ch43-reh-3',
        question: 'Why must a Monotonic Deque for Sliding Window Maximum store array INDICES rather than raw values?',
        answer: 'Indices let you detect exact window expiration (`dq[0] <= i - k`) in O(1) without confusing duplicate equal values.',
        explanation: 'Checking values directly breaks when two copies of the same maximum exist inside/outside the window.',
      },
      {
        id: 'rc-ch43-reh-4',
        question: 'In an LRU cache under heavy read traffic, why does a read (`get`) still require synchronization or sharding?',
        answer: 'Every `get` promotes the accessed node to the front of the doubly linked list, mutating pointer order.',
        explanation: 'Striped sharding across `S` independent buckets keeps HashMap + DLL mutations atomic per shard without global lock contention.',
      },
    ],
    revisionPoints: [
      'Practice timed scenarios from a blank buffer without autocomplete or pre-written boilerplate.',
      'Score every rehearsal against four axes: Clarification, Complexity/Pattern, Modular Execution, and Literal Dry-Run.',
      'When binary searching on answers, verify exact `[lo..hi]` physical bounds (`max(w)..sum(w)`) and 64-bit accumulators.',
      'Log every rehearsal stumble directly into the underlying pattern chapter for spaced review in 3 days.',
    ],
    exerciseGroups: [],
  }),
];

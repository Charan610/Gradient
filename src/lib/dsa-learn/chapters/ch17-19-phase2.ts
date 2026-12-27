import { defineLesson, officialAlgoMasterUrl } from '../curriculum-helpers';
import type { DsaLearnLesson } from '../manifest-schema';

/**
 * Phase 2: Linked Lists, Stacks & Queues (Chapters 17–19)
 * Matches §6 of Gradient DSA Learn specification with worked traces, invariants,
 * pitfalls, runnable Java / C++ / Python implementations, recall checks, and
 * revision points.
 */
export const CH17_19_LESSONS: readonly DsaLearnLesson[] = [
  // ===========================================================================
  // CHAPTER 17 — LESSON 1: LINKED LIST FUNDAMENTALS
  // ===========================================================================
  defineLesson({
    id: 'dsa-ch17-linked-list-fundamentals',
    slug: 'linked-list-fundamentals',
    chapterNumber: 17,
    phaseId: '2',
    orderInChapter: 1,
    title: 'Linked List Fundamentals & Pointer Manipulation',
    subtitle:
      'Eliminate head-mutation special cases with dummy sentinel nodes while mastering singly/doubly pointer rewiring, merging, partitioning, and intersection.',
    type: 'concept',
    priority: 'core',
    optional: false,
    officialRefUrl: officialAlgoMasterUrl('linked-list-fundamentals'),
    videoIds: ['video-marker-17-1'],
    diagramIds: ['diagram-ch17-linked-list-ops'],
    labId: 'linked-list',
    sections: [
      {
        id: 'll-fund-intuition',
        numberLabel: '17.1',
        diagramId: 'diagram-ch17-linked-list-ops',
        heading: 'Core Idea: Nodes, References, and Dummy Sentinel Heads',
        paragraphs: [
          'Unlike arrays, which pack elements into contiguous memory slots for O(1) index arithmetic, a linked list stores each value inside a heap-allocated node alongside explicit memory references (next in a singly linked list; prev and next in a doubly linked list). Inserting or deleting a node at a known cursor takes O(1) pointer rewiring with zero element shifting, at the cost of O(n) sequential traversal to reach index k.',
          'Nearly every bug in linked-list code happens at the head boundary: deleting the first node, inserting into an empty list, or choosing which head comes first when building a brand-new chain. Placing a temporary dummy sentinel node before the real head turns every boundary case into a standard interior operation—you always attach to tail.next and return dummy.next at the end.',
        ],
        callouts: [
          {
            kind: 'intuition',
            title: 'Sentinel Node Principle',
            body: 'Whenever the head of your output list might change (deleting the first node, merging sorted lists, partitioning around a pivot), create `dummy = new ListNode(0)` with `tail = dummy`. Every node gets appended via `tail.next`, and `dummy.next` automatically returns the true head—even if the result is empty (`null`).',
          },
        ],
      },
      {
        id: 'll-fund-recognize',
        numberLabel: '17.2',
        heading: 'When to Recognize Structural Linked List Patterns',
        paragraphs: [
          'Reach for structural pointer rewiring when the input is a node chain and the problem asks for O(1) extra space rather than dumping values into an auxiliary array.',
        ],
        bullets: [
          'Head can be deleted or replaced: attach `dummy.next = head` so `prev` always exists before every real node (removing duplicates, deleting kth node, swapping adjacent pairs).',
          'Building or splitting lists: maintain separate `dummyBefore`/`dummyAfter` chains for partitioning, or a `tail` cursor for merging sorted lists and adding digit lists.',
          'Finding a shared Y-junction (Intersection of Two Linked Lists): swap exhausted pointers to the opposite list head (`pA = pA == null ? headB : pA.next`) so both traverse `lenA + lenB` steps and align.',
          'Doubly linked lists (`prev` + `next`): used whenever O(1) removal of an arbitrary node reference is required without scanning from the head (LRU Cache, multilevel flattening).',
        ],
        table: {
          headers: ['Problem Signal', 'Pattern / Technique', 'Extra Space', 'Key Pointer Rule'],
          rows: [
            ['Head might be removed or swapped', 'Dummy Sentinel Head', 'O(1)', 'Return `dummy.next`; never special-case `head == null`'],
            ['Merge 2 sorted chains', 'Dummy Tail Splice', 'O(1)', 'Compare `l1.val <= l2.val`, advance winner, attach leftover'],
            ['Preserve `< x` before `>= x`', 'Two-Chain Partition', 'O(1)', 'Set `afterTail.next = null` before splicing `beforeTail.next = afterDummy.next`'],
            ['Shared suffix of two lists', 'Head-Swap Alignment', 'O(1)', 'Redirect `null` pointer once to the other head; compare references `pA == pB`'],
          ],
        },
      },
      {
        id: 'll-fund-trace',
        numberLabel: '17.3',
        heading: 'Worked Trace & Interactive Lab: Merging Sorted Lists with a Dummy Sentinel',
        paragraphs: [
          'Follow the step-by-step dummy-head merge on l1 = [1, 2, 4] and l2 = [1, 3, 4], where equal nodes break ties deterministically to l1 and the remaining suffix attaches in O(1). Below the trace, use the interactive Linked List Lab to inspect node references and pointer transitions across list states.',
        ],
        workedTrace: {
          title: 'Dummy-Head Merge of l1 = [1, 2, 4] and l2 = [1, 3, 4]',
          input: 'l1 = 1 -> 2 -> 4 -> null, l2 = 1 -> 3 -> 4 -> null',
          steps: [
            {
              step: 0,
              state: 'dummy -> null, tail = dummy, l1 = 1(a), l2 = 1(b)',
              note: 'Initialize sentinel node so tail is non-null before any comparisons.',
            },
            {
              step: 1,
              state: 'dummy -> 1(a), tail = 1(a), l1 = 2, l2 = 1(b)',
              note: 'l1.val (1) <= l2.val (1): link tail.next = l1 and advance l1 and tail.',
            },
            {
              step: 2,
              state: 'dummy -> 1(a) -> 1(b), tail = 1(b), l1 = 2, l2 = 3',
              note: 'l2.val (1) < l1.val (2): link tail.next = l2 and advance l2 and tail.',
            },
            {
              step: 3,
              state: 'dummy -> 1(a) -> 1(b) -> 2 -> 3 -> 4(a), tail = 4(a), l1 = null, l2 = 4(b)',
              note: 'Continue splicing smaller heads until l1 becomes null.',
            },
            {
              step: 4,
              state: 'tail.next = 4(b); return dummy.next => [1, 1, 2, 3, 4, 4]',
              note: 'Attach remaining non-null list in O(1) without looping through its tail.',
            },
          ],
        },
        labPresetId: 'll-reverse',
      },
      {
        id: 'll-fund-invariant',
        numberLabel: '17.4',
        heading: 'Why It Works (Invariants & Complexity)',
        paragraphs: [
          'In dummy-tail construction, the loop maintains two invariants: (1) `dummy.next` through `tail` already forms a valid, cycle-free chain in final order, and (2) `l1` and `l2` point to the unconsumed suffixes. Because every step advances at least one input pointer without allocating new list nodes, total time is O(n + m) and extra heap space is strictly O(1).',
          'For two-list intersection, suppose list A has unique prefix length `a`, list B has unique prefix length `b`, and they share a suffix of length `c` (where `c = 0` if disjoint). Pointer `pA` walks `a + c + b` steps before reaching the junction, and `pB` walks `b + c + a` steps. Because `a + c + b == b + c + a`, both pointers arrive at the exact same shared node reference simultaneously—or both hit `null` simultaneously after `a + b` steps if disjoint.',
        ],
        callouts: [
          {
            kind: 'invariant',
            title: 'Reference Equality vs Value Equality',
            body: 'Two linked lists intersect only when they share the exact same node object in memory (`pA == pB` in Java/C++, `pA is pB` in Python), never merely because two distinct nodes hold the same integer value.',
          },
        ],
        table: {
          headers: ['Operation / Strategy', 'Time Complexity', 'Extra Space', 'Notes'],
          rows: [
            ['Singly/Doubly access at index k', 'O(min(k, n-k)) DLL / O(k) SLL', 'O(1)', 'Arrays are O(1); linked lists lack random indexing'],
            ['Insert / Delete given predecessor node', 'O(1)', 'O(1)', 'Only pointer reassignments; DLL needs no predecessor scan'],
            ['Merge Two Sorted Lists (Iterative)', 'O(n + m)', 'O(1)', 'Preferred over recursion (which uses O(n + m) call stack)'],
            ['Partition List around pivot x', 'O(n)', 'O(1)', 'Single pass with two sentinel heads'],
            ['Intersection of Two Lists (2-ptr)', 'O(n + m)', 'O(1)', 'Beats O(n) HashSet space while guaranteeing termination'],
          ],
        },
      },
      {
        id: 'll-fund-pitfalls',
        numberLabel: '17.5',
        heading: 'Common Mistakes & Edge Cases',
        paragraphs: [
          'Pointer bugs rarely crash loudly at the line that caused them; instead they silently drop half the list or create accidental cycles that time out.',
        ],
        bullets: [
          'Forgetting `afterTail.next = null` when partitioning a list: if the original tail node belonged to the `< x` partition, leaving `afterTail.next` pointing into `before` creates an instant cycle and infinite loop.',
          'Infinite loop on disjoint intersection checks: write `pA = (pA == null) ? headB : pA.next` rather than `pA.next == null ? headB : pA.next`. Stepping onto `null` ensures both pointers meet at `null` on pass 2 when no intersection exists.',
          'Comparing `node.val` instead of node identity (`==` / `is`) on intersection or cycle problems.',
          'Overwriting `curr.next` before saving the next target when swapping adjacent pairs (`first` and `second`) or splicing a doubly linked list (`prev` and `next` must stay symmetrical).',
          'Boundary cases to verify on paper: `head == null`, single-node list (`head.next == null`), all nodes duplicated or filtered out, and `k >= length` in rotation (`k %= n` first!).',
        ],
        callouts: [
          {
            kind: 'warning',
            title: 'Never Leave Dangling Tail Links in Splits',
            body: 'Whenever you partition, filter, or re-stitch existing nodes into multiple subchains, explicitly terminate the last node of the trailing subchain with `.next = null` before returning.',
          },
        ],
      },
      {
        id: 'll-fund-code',
        numberLabel: '17.6',
        heading: 'Runnable Reference Examples (Dummy Merge, Partition & Intersection)',
        paragraphs: [
          'Below are complete Java (default), C++, and Python implementations demonstrating the three foundational pointer idioms: dummy-head sorted merge, cycle-safe list partitioning, and O(1)-space head-swap intersection.',
        ],
        codeBlocks: {
          java: {
            filename: 'LinkedListFundamentals.java',
            note: 'Reference Java implementation with ListNode helper and runnable main.',
            code: `public class LinkedListFundamentals {
    static class ListNode {
        int val;
        ListNode next;
        ListNode(int val) { this.val = val; }
        ListNode(int val, ListNode next) { this.val = val; this.next = next; }
    }

    // 1. Merge two sorted lists using a dummy sentinel head -> O(n + m) time, O(1) space
    public static ListNode mergeTwoLists(ListNode l1, ListNode l2) {
        ListNode dummy = new ListNode(0);
        ListNode tail = dummy;
        while (l1 != null && l2 != null) {
            if (l1.val <= l2.val) {
                tail.next = l1;
                l1 = l1.next;
            } else {
                tail.next = l2;
                l2 = l2.next;
            }
            tail = tail.next;
        }
        tail.next = (l1 != null) ? l1 : l2;
        return dummy.next;
    }

    // 2. Partition list so nodes < x precede nodes >= x while preserving relative order
    public static ListNode partition(ListNode head, int x) {
        ListNode beforeDummy = new ListNode(0), afterDummy = new ListNode(0);
        ListNode before = beforeDummy, after = afterDummy;
        while (head != null) {
            if (head.val < x) {
                before.next = head;
                before = before.next;
            } else {
                after.next = head;
                after = after.next;
            }
            head = head.next;
        }
        after.next = null; // Critical: sever old link to avoid creating a cycle
        before.next = afterDummy.next;
        return beforeDummy.next;
    }

    // 3. Find intersection node by reference in O(m + n) time and O(1) space
    public static ListNode getIntersectionNode(ListNode headA, ListNode headB) {
        ListNode pA = headA, pB = headB;
        while (pA != pB) {
            pA = (pA == null) ? headB : pA.next;
            pB = (pB == null) ? headA : pB.next;
        }
        return pA;
    }

    public static void main(String[] args) {
        ListNode l1 = new ListNode(1, new ListNode(2, new ListNode(4)));
        ListNode l2 = new ListNode(1, new ListNode(3, new ListNode(4)));
        ListNode merged = mergeTwoLists(l1, l2);
        for (ListNode cur = merged; cur != null; cur = cur.next) {
            System.out.print(cur.val + (cur.next != null ? " -> " : "\\n"));
        }
    }
}`,
          },
          cpp: {
            filename: 'linked_list_fundamentals.cpp',
            note: 'Reference C++20 implementation using stack-allocated dummy sentinels.',
            code: `#include <iostream>

struct ListNode {
    int val;
    ListNode* next;
    explicit ListNode(int v, ListNode* n = nullptr) : val(v), next(n) {}
};

ListNode* mergeTwoLists(ListNode* l1, ListNode* l2) {
    ListNode dummy(0);
    ListNode* tail = &dummy;
    while (l1 && l2) {
        if (l1->val <= l2->val) {
            tail->next = l1;
            l1 = l1->next;
        } else {
            tail->next = l2;
            l2 = l2->next;
        }
        tail = tail->next;
    }
    tail->next = l1 ? l1 : l2;
    return dummy.next;
}

ListNode* partition(ListNode* head, int x) {
    ListNode beforeDummy(0), afterDummy(0);
    ListNode* before = &beforeDummy;
    ListNode* after = &afterDummy;
    while (head) {
        if (head->val < x) {
            before->next = head;
            before = before->next;
        } else {
            after->next = head;
            after = after->next;
        }
        head = head->next;
    }
    after->next = nullptr;
    before->next = afterDummy.next;
    return beforeDummy.next;
}

ListNode* getIntersectionNode(ListNode* headA, ListNode* headB) {
    ListNode* pA = headA;
    ListNode* pB = headB;
    while (pA != pB) {
        pA = pA ? pA->next : headB;
        pB = pB ? pB->next : headA;
    }
    return pA;
}`,
          },
          python: {
            filename: 'linked_list_fundamentals.py',
            note: 'Concise Python reference.',
            code: `from typing import Optional

class ListNode:
    def __init__(self, val: int = 0, next: Optional["ListNode"] = None) -> None:
        self.val = val
        self.next = next

def merge_two_lists(l1: Optional[ListNode], l2: Optional[ListNode]) -> Optional[ListNode]:
    dummy = tail = ListNode()
    while l1 and l2:
        if l1.val <= l2.val:
            tail.next = l1
            l1 = l1.next
        else:
            tail.next = l2
            l2 = l2.next
        tail = tail.next
    tail.next = l1 or l2
    return dummy.next

def partition(head: Optional[ListNode], x: int) -> Optional[ListNode]:
    before_dummy = before = ListNode()
    after_dummy = after = ListNode()
    while head:
        if head.val < x:
            before.next = head
            before = before.next
        else:
            after.next = head
            after = after.next
        head = head.next
    after.next = None
    before.next = after_dummy.next
    return before_dummy.next

def get_intersection_node(headA: Optional[ListNode], headB: Optional[ListNode]) -> Optional[ListNode]:
    pA, pB = headA, headB
    while pA is not pB:
        pA = pA.next if pA else headB
        pB = pB.next if pB else headA
    return pA`,
          },
        },
      },
    ],
    recallQuestions: [
      {
        id: 'rc-ch17-1-1',
        question: 'In `partition(head, x)`, why must you explicitly execute `after.next = null` before joining `before.next = afterDummy.next`?',
        hint: 'Consider what the original last node of the input list might still be pointing to.',
        answer: 'If the final node of the original list had value `>= x`, its `next` was already `null`, but if the final node had value `< x`, then `after` still points to a node whose `.next` points to that final `< x` node—creating a cycle!',
        explanation: 'Reusing existing ListNode objects preserves their old `.next` pointers until overwritten. Explicitly null-terminating `after.next` breaks any backward edge into the `before` chain.',
      },
      {
        id: 'rc-ch17-1-2',
        question: 'In `getIntersectionNode`, why do we switch `pA` to `headB` only AFTER `pA` becomes `null` rather than when `pA.next == null`?',
        hint: 'Trace what happens if the two lists have DIFFERENT lengths and DO NOT intersect.',
        answer: 'Stepping onto `null` guarantees that on disjoint lists both `pA` and `pB` arrive at `null` simultaneously after `lenA + lenB` steps and terminate the `while (pA != pB)` loop.',
        explanation: 'If you skipped `null` by testing `pA.next == null`, disjoint lists of lengths 2 and 3 would loop forever chasing each other without ever agreeing on `null`.',
      },
      {
        id: 'rc-ch17-1-3',
        question: 'Why does an iterative dummy-head merge beat a recursive merge for large linked lists (`n = 10^5`)?',
        hint: 'Think about memory beyond the nodes themselves.',
        answer: 'Iterative merging uses O(1) extra space, whereas recursive merging pushes up to `n + m` stack frames and can trigger a StackOverflowError when `n = 10^5`.',
        explanation: 'Both run in O(n + m) time, but iterative pointer splicing avoids linear call-stack allocation.',
      },
    ],
    revisionPoints: [
      'Always attach a dummy sentinel node whenever the head can change, then return `dummy.next`.',
      'Always null-terminate the trailing subchain (`after.next = null`) after partitioning or filtering existing nodes.',
      'Intersection and cycle problems compare node identity (`==` / `is`), never integer values.',
      'Two-pointer head-swapping synchronizes unequal prefixes in `lenA + lenB` steps using O(1) space.',
    ],
    exerciseGroups: [],
  }),

  // ===========================================================================
  // CHAPTER 17 — LESSON 2: FAST & SLOW POINTERS AND IN-PLACE REVERSAL
  // ===========================================================================
  defineLesson({
    id: 'dsa-ch17-fast-and-slow-pointers-and-reversal',
    slug: 'fast-and-slow-pointers-and-reversal',
    chapterNumber: 17,
    phaseId: '2',
    orderInChapter: 2,
    title: 'Fast & Slow Pointers and In-Place Reversal',
    subtitle:
      'Find midpoints, prove Floyd cycle entry points, and reverse whole lists, sublists, and k-groups in-place in O(1) extra memory.',
    type: 'pattern',
    priority: 'core',
    optional: false,
    officialRefUrl: officialAlgoMasterUrl('fast-and-slow-pointers-and-reversal'),
    videoIds: ['video-supp-reverse-linked-list', 'video-supp-fast-slow-pointers'],
    diagramIds: ['diagram-ch17-linked-list-reversal'],
    labId: 'linked-list',
    sections: [
      {
        id: 'll-rev-intuition',
        numberLabel: '17.7',
        heading: 'Core Idea: Relative Speed Pointers & 3-Pointer Link Reversal',
        paragraphs: [
          'Without knowing a linked list’s length upfront, two pointers moving at a 1:2 speed ratio—slow advancing 1 step while fast advances 2 steps—give instant O(1)-space geometric control. When fast reaches the end, slow sits at the midpoint; if a cycle exists, fast’s relative speed of 1 node per step inside the loop guarantees it catches slow instead of leaping over forever.',
          'In-place linked list reversal flips every arrow backward without allocating new nodes. Because overwriting `curr.next = prev` immediately destroys your only handle to the rest of the list, you follow an unbreakable three-step choreography per node: save `next = curr.next`, flip `curr.next = prev`, then advance `(prev, curr) = (curr, next)`.',
        ],
        callouts: [
          {
            kind: 'intuition',
            title: 'Save Before You Rewire',
            body: 'Before overwriting `curr.next = prev`, ALWAYS store `next = curr.next`. Once `curr.next` points backward, `next` is your sole bridge to the unreversed suffix.',
          },
        ],
        diagramId: 'diagram-ch17-linked-list-reversal',
      },
      {
        id: 'll-rev-recognize',
        numberLabel: '17.8',
        heading: 'When to Recognize Fast/Slow & Reversal Variants',
        paragraphs: [
          'Many medium and hard linked-list questions compose two or three of these primitives sequentially (for example, Palindrome Linked List finds the middle, reverses the second half, and compares both halves in O(1) space).',
        ],
        bullets: [
          'Middle node or split-in-half: `fast = head` lands on the second middle on even length (`[1,2,3,4]` -> `3`); starting `fast = head.next` stops `slow` at the first middle (`2`), which is ideal before cutting `slow.next = null` for Merge Sort.',
          'Cycle detection & cycle entry (or implicit sequence loops like Happy Number / Find the Duplicate Number): run Floyd’s two-phase meet-then-reset algorithm.',
          'Kth node from end / remove Nth from end: maintain a fixed `k`-step lead (`fast` moves `k` steps ahead, then both step by `1`).',
          'Sublist `[left..right]` or `k`-group reversal: anchor a `groupPrev` node immediately before the reversed block, reverse `k` links, and stitch the old head (now tail) to `groupNext`.',
        ],
        table: {
          headers: ['Goal', 'Pointer Initialization', 'Loop Condition', 'Return / Next Step'],
          rows: [
            ['Second middle (even length)', 'slow = head, fast = head', 'fast != null && fast.next != null', 'slow sits at index floor(n/2)'],
            ['First middle (for splitting)', 'slow = head, fast = head.next', 'fast != null && fast.next != null', 'Cut `second = slow.next; slow.next = null`'],
            ['Cycle entry point', 'slow = head, fast = head', 'Meet inside cycle, then reset slow = head', 'Advance both by 1 until `slow == fast`'],
            ['Full in-place reversal', 'prev = null, cur = head', 'cur != null', 'Save `next`, rewire `cur.next = prev`, shift; return `prev`'],
            ['Reverse k-group', 'groupPrev = dummy', 'Check k nodes exist from `groupPrev`', 'Reverse k links, reconnect `groupPrev.next` and advance `groupPrev`'],
          ],
        },
      },
      {
        id: 'll-rev-trace',
        numberLabel: '17.9',
        heading: 'Worked Trace & Interactive Lab: In-Place Reversal of [1, 2, 3, 4, 5]',
        paragraphs: [
          'Step through the iterative 3-pointer reversal trace on [1, 2, 3, 4, 5], then use the interactive Linked List Lab below to switch between In-Place Reversal and Fast/Slow Cycle Detection presets.',
        ],
        workedTrace: {
          title: 'Iterative 3-Pointer Reversal on [1, 2, 3, 4, 5]',
          input: 'head = 1 -> 2 -> 3 -> 4 -> 5 -> null',
          steps: [
            {
              step: 0,
              state: 'prev = null, cur = 1 -> 2 -> 3 -> 4 -> 5 -> null',
              note: 'Initialize prev before head so the original head becomes the new tail.',
            },
            {
              step: 1,
              state: 'reversed: [1 -> null], prev = 1, cur = 2 -> 3 -> 4 -> 5',
              note: 'Save next = 2, set 1.next = null, shift prev = 1, cur = 2.',
            },
            {
              step: 2,
              state: 'reversed: [2 -> 1 -> null], prev = 2, cur = 3 -> 4 -> 5',
              note: 'Save next = 3, set 2.next = 1, shift prev = 2, cur = 3.',
            },
            {
              step: 3,
              state: 'reversed: [3 -> 2 -> 1 -> null], prev = 3, cur = 4 -> 5',
              note: 'Save next = 4, set 3.next = 2, shift prev = 3, cur = 4.',
            },
            {
              step: 4,
              state: 'reversed: [4 -> 3 -> 2 -> 1 -> null], prev = 4, cur = 5',
              note: 'Save next = 5, set 4.next = 3, shift prev = 4, cur = 5.',
            },
            {
              step: 5,
              state: 'reversed: [5 -> 4 -> 3 -> 2 -> 1 -> null], prev = 5, cur = null',
              note: 'Loop terminates when cur == null; return prev (node 5) as the new head.',
            },
          ],
        },
        labPresetId: 'll-reverse',
      },
      {
        id: 'll-rev-invariant',
        numberLabel: '17.10',
        heading: 'Why It Works: Floyd Cycle Entry Proof & Reversal Invariant',
        paragraphs: [
          'Why does resetting `slow = head` and moving both pointers at speed 1 locate the exact cycle entry node? Let `L` be the distance from `head` to the cycle entry, `C` be the cycle length, and `d` be the distance from the cycle entry to the first meeting point. At collision, `slow` has traveled `L + d` steps, and `fast` has traveled `2(L + d)` steps. Their difference `(L + d)` must be an integer multiple `k * C` of the cycle length: `L + d = kC`, which rearranges to `L = (C - d) + (k - 1)C`.',
          'Notice what `(C - d) + (k - 1)C` means: starting from the meeting point at offset `d` inside the cycle, walking `C - d` steps brings a pointer back to the cycle entry, and any extra `(k - 1)C` steps just complete full loops back to that exact entry! Meanwhile, `slow` starting at `head` walks `L` steps to reach the cycle entry at the exact same moment.',
        ],
        callouts: [
          {
            kind: 'invariant',
            title: 'Two-Halves Reversal Invariant',
            body: 'At every iteration of iterative reversal, `prev` heads a completely reversed prefix (`prev -> ... -> null`) and `cur` heads the untouched suffix, with `prev` and `cur` disjoint until `cur == null`.',
          },
        ],
        table: {
          headers: ['Algorithm', 'Time Complexity', 'Extra Space', 'Key Advantage'],
          rows: [
            ['Iterative Reversal (3 pointers)', 'O(n)', 'O(1)', 'No recursion stack; safe for n >= 10^5'],
            ['Recursive Reversal', 'O(n)', 'O(n) stack', 'Compact, good to explain `head.next.next = head`'],
            ['Reverse Nodes in k-Group (Iterative)', 'O(n)', 'O(1)', 'Each node touched at most twice (k-check + flip)'],
            ['Floyd Cycle + Entry Detection', 'O(n)', 'O(1)', 'Replaces O(n) visited HashSet'],
          ],
        },
      },
      {
        id: 'll-rev-pitfalls',
        numberLabel: '17.11',
        heading: 'Common Mistakes & Edge Cases',
        paragraphs: [
          'Most fast/slow and reversal bugs stem from off-by-one loop guards or failing to detach/reconnect boundary pointers.',
        ],
        bullets: [
          'Checking `fast.next != null` before `fast != null` in the while condition throws a NullPointerException / segfault as soon as `fast` lands on `null` in an even-length list.',
          'Leaving a cycle in recursive reversal: forgetting `head.next = null` after `head.next.next = head` turns the first two nodes into a 2-node cycle.',
          'Reversing a partial `k`-group at the tail when fewer than `k` nodes remain: always probe `k` steps ahead with `kth = getKth(groupPrev, k)` BEFORE reversing any link.',
          'Forgetting to restore or handle even-vs-odd lengths in Palindrome Linked List when checking middle elements.',
          'In Floyd’s cycle entry check, resetting `slow = head` BEFORE verifying `fast != null && fast.next != null` causes a crash on acyclic lists.',
        ],
        callouts: [
          {
            kind: 'warning',
            title: 'Check `fast != null && fast.next != null` in Exact Order',
            body: 'Because `fast` jumps two hops (`fast = fast.next.next`), it can land directly on `null` (even length) or on the last node (`fast.next == null`, odd length). Short-circuit `fast != null` must always come first.',
          },
        ],
      },
      {
        id: 'll-rev-code',
        numberLabel: '17.12',
        heading: 'Runnable Reference Examples (Floyd Entry, Iterative/Recursive & k-Group)',
        paragraphs: [
          'Complete Java, C++, and Python implementations covering Floyd cycle entry detection, iterative and recursive reversal, and iterative O(1)-space `k`-group reversal.',
        ],
        codeBlocks: {
          java: {
            filename: 'FastSlowAndReversal.java',
            note: 'Reference Java implementation with Floyd cycle entry, reverseList, and reverseKGroup.',
            code: `public class FastSlowAndReversal {
    static class ListNode {
        int val;
        ListNode next;
        ListNode(int val) { this.val = val; }
        ListNode(int val, ListNode next) { this.val = val; this.next = next; }
    }

    // 1. Iterative in-place reversal -> O(n) time, O(1) space
    public static ListNode reverseList(ListNode head) {
        ListNode prev = null, cur = head;
        while (cur != null) {
            ListNode next = cur.next;
            cur.next = prev;
            prev = cur;
            cur = next;
        }
        return prev;
    }

    // 2. Recursive reversal -> O(n) time, O(n) stack space
    public static ListNode reverseRecursive(ListNode head) {
        if (head == null || head.next == null) return head;
        ListNode newHead = reverseRecursive(head.next);
        head.next.next = head;
        head.next = null;
        return newHead;
    }

    // 3. Floyd's Cycle Entry Detection -> O(n) time, O(1) space
    public static ListNode detectCycleEntry(ListNode head) {
        ListNode slow = head, fast = head;
        while (fast != null && fast.next != null) {
            slow = slow.next;
            fast = fast.next.next;
            if (slow == fast) {
                slow = head;
                while (slow != fast) {
                    slow = slow.next;
                    fast = fast.next;
                }
                return slow;
            }
        }
        return null;
    }

    // 4. Reverse nodes in k-group -> O(n) time, O(1) space
    public static ListNode reverseKGroup(ListNode head, int k) {
        if (k <= 1 || head == null) return head;
        ListNode dummy = new ListNode(0, head);
        ListNode groupPrev = dummy;
        while (true) {
            ListNode kth = groupPrev;
            for (int i = 0; i < k && kth != null; i++) kth = kth.next;
            if (kth == null) break;

            ListNode groupNext = kth.next;
            ListNode prev = groupNext, cur = groupPrev.next;
            while (cur != groupNext) {
                ListNode next = cur.next;
                cur.next = prev;
                prev = cur;
                cur = next;
            }
            ListNode oldGroupHead = groupPrev.next;
            groupPrev.next = kth;
            groupPrev = oldGroupHead;
        }
        return dummy.next;
    }

    public static void main(String[] args) {
        ListNode head = new ListNode(1, new ListNode(2, new ListNode(3, new ListNode(4, new ListNode(5)))));
        ListNode rev = reverseList(head);
        for (ListNode p = rev; p != null; p = p.next) {
            System.out.print(p.val + (p.next != null ? " -> " : "\\n"));
        }
    }
}`,
          },
          cpp: {
            filename: 'fast_slow_and_reversal.cpp',
            note: 'Reference C++20 implementation.',
            code: `struct ListNode {
    int val;
    ListNode* next;
    explicit ListNode(int v, ListNode* n = nullptr) : val(v), next(n) {}
};

ListNode* reverseList(ListNode* head) {
    ListNode* prev = nullptr;
    ListNode* cur = head;
    while (cur) {
        ListNode* next = cur->next;
        cur->next = prev;
        prev = cur;
        cur = next;
    }
    return prev;
}

ListNode* detectCycleEntry(ListNode* head) {
    ListNode* slow = head;
    ListNode* fast = head;
    while (fast && fast->next) {
        slow = slow->next;
        fast = fast->next->next;
        if (slow == fast) {
            slow = head;
            while (slow != fast) {
                slow = slow->next;
                fast = fast->next;
            }
            return slow;
        }
    }
    return nullptr;
}

ListNode* reverseKGroup(ListNode* head, int k) {
    if (k <= 1 || !head) return head;
    ListNode dummy(0, head);
    ListNode* groupPrev = &dummy;
    while (true) {
        ListNode* kth = groupPrev;
        for (int i = 0; i < k && kth; ++i) kth = kth->next;
        if (!kth) break;

        ListNode* groupNext = kth->next;
        ListNode* prev = groupNext;
        ListNode* cur = groupPrev->next;
        while (cur != groupNext) {
            ListNode* next = cur->next;
            cur->next = prev;
            prev = cur;
            cur = next;
        }
        ListNode* oldHead = groupPrev->next;
        groupPrev->next = kth;
        groupPrev = oldHead;
    }
    return dummy.next;
}`,
          },
          python: {
            filename: 'fast_slow_and_reversal.py',
            note: 'Concise Python reference.',
            code: `from typing import Optional

class ListNode:
    def __init__(self, val: int = 0, next: Optional["ListNode"] = None) -> None:
        self.val = val
        self.next = next

def reverse_list(head: Optional[ListNode]) -> Optional[ListNode]:
    prev, cur = None, head
    while cur:
        nxt = cur.next
        cur.next = prev
        prev = cur
        cur = nxt
    return prev

def detect_cycle_entry(head: Optional[ListNode]) -> Optional[ListNode]:
    slow = fast = head
    while fast and fast.next:
        slow = slow.next
        fast = fast.next.next
        if slow is fast:
            slow = head
            while slow is not fast:
                slow = slow.next
                fast = fast.next
            return slow
    return None

def reverse_k_group(head: Optional[ListNode], k: int) -> Optional[ListNode]:
    if k <= 1 or not head:
        return head
    dummy = group_prev = ListNode(0, head)
    while True:
        kth = group_prev
        for _ in range(k):
            kth = kth.next
            if not kth:
                return dummy.next
        group_next = kth.next
        prev, cur = group_next, group_prev.next
        while cur is not group_next:
            nxt = cur.next
            cur.next = prev
            prev = cur
            cur = nxt
        old_head = group_prev.next
        group_prev.next = kth
        group_prev = old_head`,
          },
        },
      },
    ],
    recallQuestions: [
      {
        id: 'rc-ch17-2-1',
        question: 'When `slow` and `fast` first collide inside a cycle, why does resetting `slow = head` and moving both at speed 1 guarantee they meet at the cycle entry node?',
        hint: 'Write out the distance equation `2(L + d) - (L + d) = k * C`.',
        answer: 'Because `L + d = kC`, the remaining distance `L` from `head` to the cycle entry equals `(C - d) + (k - 1)C`, which is the exact number of steps needed from the collision offset `d` to land back on the cycle entry.',
        explanation: 'Both pointers walk `L` steps at speed 1: `slow` reaches the entry from `head`, while `fast` completes `C - d` plus `k - 1` full revolutions to arrive at the exact same entry node.',
      },
      {
        id: 'rc-ch17-2-2',
        question: 'In `reverseKGroup`, why do we initialize `prev = groupNext` before flipping the `k` pointers inside the block?',
        hint: 'Where should the old head of the `k`-group point after the block is reversed?',
        answer: 'Because the first node of the group (`groupPrev.next`) becomes the tail of the reversed block, initializing `prev = groupNext` automatically links the new tail to the start of the next group.',
        explanation: 'That eliminates a separate post-loop tail-stitching assignment, leaving only `groupPrev.next = kth` and advancing `groupPrev = oldGroupHead`.',
      },
      {
        id: 'rc-ch17-2-3',
        question: 'If you are writing Merge Sort on a linked list with `[1, 2]`, why should you initialize `fast = head.next` instead of `fast = head` when finding the split midpoint?',
        hint: 'Trace what `slow` lands on when `n = 2` under both initializations.',
        answer: 'With `fast = head`, `slow` advances to node `2`, so `second = slow.next` is `null` and the left half stays `[1, 2]`—causing infinite recursion! Starting `fast = head.next` stops `slow` at node `1`, splitting `[1]` and `[2]`.',
        explanation: 'Stopping at the first middle guarantees strictly smaller halves whenever `n >= 2`.',
      },
    ],
    revisionPoints: [
      'Save `next = cur.next` before flipping `cur.next = prev` during any in-place reversal.',
      'Check `fast != null && fast.next != null` in exact order so even-length lists never dereference null.',
      'Start `fast = head.next` when splitting a list into two strictly smaller halves for Merge Sort.',
      'Floyd cycle entry works because `L = (C - d) + (k - 1)C` after the first `1:2` collision.',
      'In `reverseKGroup`, verify `k` nodes remain before flipping links, and initialize `prev = groupNext`.',
    ],
    exerciseGroups: [],
  }),

  // ===========================================================================
  // CHAPTER 18 — LESSON 1: STACK FUNDAMENTALS
  // ===========================================================================
  defineLesson({
    id: 'dsa-ch18-stack-fundamentals',
    slug: 'stack-fundamentals',
    chapterNumber: 18,
    phaseId: '2',
    orderInChapter: 1,
    title: 'Stacks: LIFO Parsing, Min-State & Expression Evaluation',
    subtitle:
      'Use Last-In, First-Out stacks to match nested delimiters, track O(1) running extrema with state pairs, and evaluate expressions.',
    type: 'concept',
    priority: 'core',
    optional: false,
    officialRefUrl: officialAlgoMasterUrl('stack-fundamentals'),
    videoIds: ['video-marker-18-1'],
    diagramIds: ['diagram-ch18-stack-lifo'],
    labId: 'monotonic-stack',
    sections: [
      {
        id: 'stack-fund-intuition',
        numberLabel: '18.1',
        diagramId: 'diagram-ch18-stack-lifo',
        heading: 'Core Idea: Why LIFO Matches Nesting & Undo Semantics',
        paragraphs: [
          'A stack enforces Last-In, First-Out (LIFO) discipline: both push and pop operate solely on the top element in O(1) time. Whenever a task requires resolving the most recently opened context before returning to an enclosing context—matching parentheses, navigating `cd ..` directories, unwinding function calls, or evaluating inner sub-expressions—a stack models the nesting directly without recursion overhead.',
          'Crucially, stacks do not have to store raw primitive values alone. Storing compound state tuples—such as `(value, minSoFar)` in a MinStack or `(prevString, repeatCount)` in string decoding—lets a single pop restore an entire snapshot of enclosing state in O(1).',
        ],
        callouts: [
          {
            kind: 'intuition',
            title: 'LIFO = Nearest Unresolved Context',
            body: 'If closing symbol `)` or `]` always pairs with the MOST RECENT unclosed opening symbol—or if adjacent duplicates cancel each other as they meet—a stack tracks the exact active frontier in a single linear pass.',
          },
        ],
      },
      {
        id: 'stack-fund-recognize',
        numberLabel: '18.2',
        heading: 'When to Recognize Stack Fundamentals',
        paragraphs: [
          'Look for nested scope boundaries, operator precedence/postfix evaluation, adjacent cancellation, or augmenting a LIFO container with O(1) aggregate queries.',
        ],
        bullets: [
          'Delimiter matching & path normalization: valid brackets `()[]{}`, Unix simplify path (`..` pops, `.` / empty skips), HTML/XML tag validation.',
          'Nested multiplier or state-frame decoding: `3[a2[c]]` pushes `(currentString, multiplier)` before entering `[` and combines them on `]`.',
          'Adjacent elimination: removing adjacent duplicates, asteroid collisions (`right` moving meets `left` moving), backspace string compare.',
          'Expression evaluation: Reverse Polish Notation (RPN / postfix) applies each operator to the top two operands; infix calculators (`+`, `-`, `*`, `/`, `(...)`) either track `lastSign` or push running `(result, sign)` frames at `(`.',
          'O(1) Min/Max Stack: pair each pushed element with `min(val, currentMin)` (or keep an auxiliary monotonic min-stack pushing only when `val <= minStack.peek()`).',
        ],
        table: {
          headers: ['Problem Pattern', 'What Gets Pushed', 'Pop Trigger', 'Time / Space'],
          rows: [
            ['Balanced Brackets / Tags', 'Expected closing char (or opener)', 'Matching closer (else invalid)', 'O(n) / O(n)'],
            ['Decode Nested String `k[s]`', '(outerBuilder, repeatCount)', 'Closing `]` pops and multiplies', 'O(output) / O(depth + output)'],
            ['Reverse Polish Notation (RPN)', 'Parsed integer operands', 'Operator pops `b`, then `a`, pushes `a op b`', 'O(n) / O(n)'],
            ['MinStack (O(1) getMin)', '(value, minUpToHere) state pair', 'Standard pop restores prior min', 'O(1) per op / O(n)'],
          ],
        },
      },
      {
        id: 'stack-fund-trace',
        numberLabel: '18.3',
        heading: 'Worked Trace & Interactive Lab: Reverse Polish Notation Evaluation',
        paragraphs: [
          'Trace Reverse Polish Notation evaluation on tokens = ["4", "13", "5", "/", "+"]. Notice the critical operand pop order: the first popped value is the RIGHT operand (`b`), and the second popped value is the LEFT operand (`a`). Below, open the Stack Lab to experiment with stack push/pop traces visually.',
        ],
        workedTrace: {
          title: 'Evaluate RPN ["4", "13", "5", "/", "+"]',
          input: 'tokens = ["4", "13", "5", "/", "+"]',
          steps: [
            {
              step: 1,
              state: 'token = "4", stack = [4]',
              note: 'Numeric token -> push 4 onto operand stack.',
            },
            {
              step: 2,
              state: 'token = "13", stack = [4, 13]',
              note: 'Numeric token -> push 13.',
            },
            {
              step: 3,
              state: 'token = "5", stack = [4, 13, 5]',
              note: 'Numeric token -> push 5.',
            },
            {
              step: 4,
              state: 'token = "/", pop b = 5, pop a = 13 -> push trunc(13 / 5) = 2; stack = [4, 2]',
              note: 'Non-commutative `/` requires left = second pop (13), right = first pop (5).',
            },
            {
              step: 5,
              state: 'token = "+", pop b = 2, pop a = 4 -> push 4 + 2 = 6; stack = [6]',
              note: 'Final answer is stack.pop() = 6.',
            },
          ],
        },
        labPresetId: 'daily-temps',
      },
      {
        id: 'stack-fund-invariant',
        numberLabel: '18.4',
        heading: 'Why It Works (LIFO Invariant & Implementation Choices)',
        paragraphs: [
          'In delimiter validation, the stack always holds the exact sequence of unclosed openers whose inner contents have all balanced out. Because every valid bracket pair `( ... )` contains a balanced sub-expression, its opener sits at the stack top the instant its closer is read; any mismatch or non-empty stack at EOF proves imbalance.',
          'In Java, avoid legacy `java.util.Stack` (which extends `Vector` and synchronizes every operation, hurting performance and allowing vector indexing). Prefer `ArrayDeque<T>` via `Deque<T>` (`push`, `pop`, `peek`). In Python, a standard `list` (`append` / `pop`) gives amortized O(1) push and pop from the right end.',
        ],
        callouts: [
          {
            kind: 'invariant',
            title: 'MinStack State-Pair Guarantee',
            body: 'Each stack entry stores the minimum over all elements at or below its depth. Removing the top entry automatically reveals the previous depth’s exact minimum in O(1)—even when duplicate minimums are pushed and popped.',
          },
        ],
        table: {
          headers: ['Container Choice', 'Language', 'Push / Pop Cost', 'Note'],
          rows: [
            ['ArrayDeque<T>', 'Java', 'O(1) amortized', 'Never use legacy synchronized `Stack` or allow `null` elements'],
            ['std::stack / std::vector', 'C++', 'O(1) amortized', '`std::vector` also allows inspection/iteration if needed'],
            ['list (append / pop)', 'Python', 'O(1) amortized', 'Check `if stack:` before indexing `stack[-1]` or `pop()`'],
          ],
        },
      },
      {
        id: 'stack-fund-pitfalls',
        numberLabel: '18.5',
        heading: 'Common Mistakes & Edge Cases',
        paragraphs: [
          'Stack logic is short, so mistakes concentrate in empty-stack checks, non-commutative operator order, and integer truncation rules.',
        ],
        bullets: [
          'Popping from an empty stack on malformed input like `")("` or `"]"`: always check `stack.isEmpty()` before `pop()` or `peek()`.',
          'Reversed subtraction/division in RPN: `b = stack.pop(); a = stack.pop(); push(a - b)`. Writing `stack.pop() - stack.pop()` reverses operand order!',
          'Python floor division `//` on negative numbers: `-13 // 5 == -3`, whereas RPN problems usually require truncation toward zero (`int(a / b)` gives `-2`).',
          'MinStack duplicate minima bug: if using an auxiliary min-stack, push onto `minStack` when `val <= minStack.peek()` (not `<`), otherwise popping one copy of the minimum leaves `minStack` missing the second copy.',
          'Forgetting `stack.isEmpty()` at the very end of Valid Parentheses—inputs like `"((("` pass the loop without mismatching!',
        ],
        callouts: [
          {
            kind: 'warning',
            title: 'Java `Stack` vs `ArrayDeque` & Autoboxing Equality',
            body: 'Always prefer `Deque<Integer> st = new ArrayDeque<>()`. And if comparing `Integer` objects returned by two stacks (e.g., `st.peek().equals(minSt.peek())`), never use `==` for values outside `-128..127`!',
          },
        ],
      },
      {
        id: 'stack-fund-code',
        numberLabel: '18.6',
        heading: 'Runnable Reference Examples (Valid Delimiters, MinStack & RPN)',
        paragraphs: [
          'Clean Java, C++, and Python implementations for bracket validation, O(1) MinStack with state pairs, and RPN evaluation.',
        ],
        codeBlocks: {
          java: {
            filename: 'StackFundamentals.java',
            note: 'Reference Java implementation using ArrayDeque.',
            code: `import java.util.ArrayDeque;
import java.util.Deque;

public class StackFundamentals {
    // 1. Valid Parentheses -> O(n) time, O(n) space
    public static boolean isValidBrackets(String s) {
        Deque<Character> stack = new ArrayDeque<>();
        for (int i = 0; i < s.length(); i++) {
            char ch = s.charAt(i);
            if (ch == '(') stack.push(')');
            else if (ch == '[') stack.push(']');
            else if (ch == '{') stack.push('}');
            else if (stack.isEmpty() || stack.pop() != ch) return false;
        }
        return stack.isEmpty();
    }

    // 2. MinStack storing (val, runningMin) pairs -> O(1) all operations
    static class MinStack {
        private final Deque<int[]> stack = new ArrayDeque<>();

        public void push(int val) {
            int minSoFar = stack.isEmpty() ? val : Math.min(val, stack.peek()[1]);
            stack.push(new int[]{val, minSoFar});
        }

        public void pop() { stack.pop(); }
        public int top() { return stack.peek()[0]; }
        public int getMin() { return stack.peek()[1]; }
    }

    // 3. Evaluate Reverse Polish Notation -> O(n) time, O(n) space
    public static int evalRPN(String[] tokens) {
        Deque<Integer> stack = new ArrayDeque<>();
        for (String tok : tokens) {
            switch (tok) {
                case "+" -> stack.push(stack.pop() + stack.pop());
                case "*" -> stack.push(stack.pop() * stack.pop());
                case "-" -> { int b = stack.pop(); stack.push(stack.pop() - b); }
                case "/" -> { int b = stack.pop(); stack.push(stack.pop() / b); }
                default -> stack.push(Integer.parseInt(tok));
            }
        }
        return stack.pop();
    }

    public static void main(String[] args) {
        System.out.println(isValidBrackets("([{}])")); // true
        System.out.println(evalRPN(new String[]{"4", "13", "5", "/", "+"})); // 6
    }
}`,
          },
          cpp: {
            filename: 'stack_fundamentals.cpp',
            note: 'Reference C++20 implementation.',
            code: `#include <algorithm>
#include <stack>
#include <string>
#include <utility>
#include <vector>

bool isValidBrackets(const std::string& s) {
    std::stack<char> st;
    for (char ch : s) {
        if (ch == '(') st.push(')');
        else if (ch == '[') st.push(']');
        else if (ch == '{') st.push('}');
        else {
            if (st.empty() || st.top() != ch) return false;
            st.pop();
        }
    }
    return st.empty();
}

class MinStack {
    std::stack<std::pair<int, int>> st;
public:
    void push(int val) {
        int mn = st.empty() ? val : std::min(val, st.top().second);
        st.emplace(val, mn);
    }
    void pop() { st.pop(); }
    int top() const { return st.top().first; }
    int getMin() const { return st.top().second; }
};

int evalRPN(const std::vector<std::string>& tokens) {
    std::stack<int> st;
    for (const auto& tok : tokens) {
        if (tok == "+" || tok == "-" || tok == "*" || tok == "/") {
            int b = st.top(); st.pop();
            int a = st.top(); st.pop();
            if (tok == "+") st.push(a + b);
            else if (tok == "-") st.push(a - b);
            else if (tok == "*") st.push(a * b);
            else st.push(a / b);
        } else {
            st.push(std::stoi(tok));
        }
    }
    return st.top();
}`,
          },
          python: {
            filename: 'stack_fundamentals.py',
            note: 'Concise Python reference using int(a / b) for zero-truncation.',
            code: `def is_valid_brackets(s: str) -> bool:
    pairs = {"(": ")", "[": "]", "{": "}"}
    stack: list[str] = []
    for ch in s:
        if ch in pairs:
            stack.append(pairs[ch])
        elif not stack or stack.pop() != ch:
            return False
    return not stack

class MinStack:
    def __init__(self) -> None:
        self.stack: list[tuple[int, int]] = []

    def push(self, val: int) -> None:
        mn = val if not self.stack else min(val, self.stack[-1][1])
        self.stack.append((val, mn))

    def pop(self) -> None:
        self.stack.pop()

    def top(self) -> int:
        return self.stack[-1][0]

    def get_min(self) -> int:
        return self.stack[-1][1]

def eval_rpn(tokens: list[str]) -> int:
    stack: list[int] = []
    for tok in tokens:
        if tok in {"+", "-", "*", "/"}:
            b, a = stack.pop(), stack.pop()
            if tok == "+": stack.append(a + b)
            elif tok == "-": stack.append(a - b)
            elif tok == "*": stack.append(a * b)
            else: stack.append(int(a / b)) # truncate toward zero
        else:
            stack.append(int(tok))
    return stack.pop()`,
          },
        },
      },
    ],
    recallQuestions: [
      {
        id: 'rc-ch18-1-1',
        question: 'In `isValidBrackets`, why is pushing the EXPECTED closing bracket onto the stack cleaner than pushing the opening bracket?',
        hint: 'Think about how many map lookups or branch cases are needed on closing characters.',
        answer: 'When encountering a closing bracket, you only need a single equality check `stack.pop() != ch` instead of looking up or branching on opener-to-closer pairs.',
        explanation: 'It also keeps the mismatch check to one line: `if (stack.isEmpty() || stack.pop() != ch) return false;`.',
      },
      {
        id: 'rc-ch18-1-2',
        question: 'Why does `int(a / b)` differ from `a // b` in Python RPN evaluation?',
        hint: 'Evaluate `-6 // 4` vs `int(-6 / 4)`.',
        answer: 'Python’s `//` floors toward negative infinity (`-6 // 4 == -2`), whereas RPN specifies truncation toward zero (`int(-6 / 4) == -1`), matching Java/C++ integer division.',
        explanation: 'Always use `int(a / b)` in Python when integer division must truncate toward zero.',
      },
      {
        id: 'rc-ch18-1-3',
        question: 'If you implement MinStack with a second auxiliary `minStack` instead of pairs, what happens if you push `[2, 2]` and pop once using strict `<` (`val < minStack.peek()`)?',
        hint: 'Track what remains in `minStack` after the single pop.',
        answer: 'The second `2` wouldn’t be pushed to `minStack`, so popping one `2` from the main stack would also pop `2` from `minStack`—leaving the wrong minimum for the remaining `2`!',
        explanation: 'Use `<=` on the auxiliary `minStack` or store `(val, runningMin)` pairs so duplicate minimums remain accurate.',
      },
    ],
    revisionPoints: [
      'A stack models LIFO nesting: brackets, paths, decode frames, adjacent cancellations, and postfix/infix evaluation.',
      'In RPN evaluation, pop `b` (right) before `a` (left) for `-` and `/`, and truncate toward zero in Python (`int(a / b)`).',
      'Use `ArrayDeque` instead of `java.util.Stack` in Java, and always verify `!stack.isEmpty()` before peeking or popping.',
      'Store `(value, runningMin)` pairs in MinStack (or push `<=` duplicates on an auxiliary stack) to guarantee O(1) `getMin()`.',
    ],
    exerciseGroups: [],
  }),

  // ===========================================================================
  // CHAPTER 18 — LESSON 2: MONOTONIC STACK
  // ===========================================================================
  defineLesson({
    id: 'dsa-ch18-monotonic-stack',
    slug: 'monotonic-stack',
    chapterNumber: 18,
    phaseId: '2',
    orderInChapter: 2,
    title: 'Monotonic Stack Pattern',
    subtitle:
      'Maintain a strictly increasing or decreasing stack of unresolved indices to solve Next Greater/Smaller, Span, and Histogram problems in O(n).',
    type: 'pattern',
    priority: 'core',
    optional: false,
    officialRefUrl: officialAlgoMasterUrl('monotonic-stack'),
    videoIds: ['video-supp-monotonic-stack'],
    diagramIds: ['diagram-ch18-monotonic-stack'],
    labId: 'monotonic-stack',
    sections: [
      {
        id: 'mono-stack-intuition',
        numberLabel: '18.7',
        heading: 'Core Idea: Waiting Room for Unresolved Elements',
        paragraphs: [
          'Suppose you scan daily temperatures `[73, 74, 75, 71, 69, 72, 76, 73]` and want to know how many days each day waits for a warmer temperature. A naive nested loop looks forward from every day and takes O(n^2) time. Look closely at `[75, 71, 69]` while waiting: as long as temperatures keep dropping, none of them have found their warmer day yet—they sit in a decreasing stack.',
          'The moment `72` arrives, it is warmer than `69` AND `71`. Both `69` and `71` immediately resolve their answers (`72`) and are popped off forever! Why can we discard them? Because any later day looking left will hit `72` first anyway, or if seeking warmer than `75`, `72` already beat `69` and `71`. Maintaining monotonic order turns every pop into a finalized O(1) resolution.',
        ],
        callouts: [
          {
            kind: 'intuition',
            title: 'Store Indices, Never Raw Values',
            body: 'Always push array indices `i` onto a monotonic stack, NOT raw values `nums[i]`. From an index `idx`, you get BOTH its value `nums[idx]` and its distance/width `i - idx` in O(1).',
          },
        ],
        diagramId: 'diagram-ch18-monotonic-stack',
      },
      {
        id: 'mono-stack-recognize',
        numberLabel: '18.8',
        heading: 'When to Recognize Monotonic Stack (Increasing vs Decreasing)',
        paragraphs: [
          'Reach for a monotonic stack whenever an element needs its **nearest** larger or smaller neighbor to the left or right, or when you must find the maximal contiguous span over which a bar acts as the minimum (or maximum).',
        ],
        bullets: [
          'Next Greater Element / Daily Temperatures: maintain a **monotonically decreasing** stack (from bottom to top). When `nums[i] > nums[stack.peek()]`, pop and resolve `ans[popped] = i - popped` (or `nums[i]`).',
          'Next Smaller Element / Largest Rectangle in Histogram: maintain a **monotonically increasing** stack. When `heights[i] < heights[stack.peek()]`, the popped bar `h` cannot extend right past `i`, and its left boundary is the new `stack.peek()` after popping!',
          'Circular arrays (Next Greater Element II): iterate `i` from `0` to `2 * n - 1` using `i % n`, only pushing indices during the first pass (`i < n`).',
          'Subarray Min/Max Sum Contributions: compute `(i - prevSmaller) * (nextSmaller - i) * nums[i]` using strict `<` on one side and `<=` on the other so duplicate elements are never double-counted!',
        ],
        table: {
          headers: ['Target Query', 'Stack Order (Bottom -> Top)', 'Pop While Condition', 'What Pop Reveals'],
          rows: [
            ['Next Greater Element', 'Decreasing (`>=`)', 'nums[i] > nums[top]', '`i` is the first strictly greater index to the right of `top`'],
            ['Next Greater or Equal', 'Strictly Decreasing (`>`)', 'nums[i] >= nums[top]', '`i` is the first greater-or-equal index to the right of `top`'],
            ['Next Smaller / Histogram', 'Increasing (`<=`)', 'heights[i] < heights[top]', '`i` is right smaller boundary; new `stack.peek()` is left smaller boundary'],
            ['Previous Greater / Smaller', 'Check top BEFORE pushing `i`', 'Pop violated elements first', 'Surviving `stack.peek()` IS the nearest left neighbor'],
          ],
        },
      },
      {
        id: 'mono-stack-trace',
        numberLabel: '18.9',
        heading: 'Worked Trace & Interactive Lab: Daily Temperatures',
        paragraphs: [
          'Trace Daily Temperatures on [73, 74, 75, 71, 69, 72, 76, 73] using a monotonically decreasing stack of indices. Notice how days 3 (`71`) and 4 (`69`) accumulate in the stack until day 5 (`72`) resolves both, and day 6 (`76`) clears `72` and `75`. Explore the same array and Mixed Peaks `[2, 1, 5, 6, 2, 3]` in the interactive Monotonic Stack Lab below.',
        ],
        workedTrace: {
          title: 'Daily Temperatures on [73, 74, 75, 71, 69, 72, 76, 73]',
          input: 'temps = [73, 74, 75, 71, 69, 72, 76, 73]',
          steps: [
            {
              step: 1,
              state: 'i=0 (73): stack=[0(73)], ans=[0,0,0,0,0,0,0,0]',
              note: 'Stack empty; push index 0.',
            },
            {
              step: 2,
              state: 'i=1 (74): pop 0 -> ans[0]=1; stack=[1(74)]',
              note: '74 > 73 resolves day 0 wait = 1 - 0 = 1 day; push index 1.',
            },
            {
              step: 3,
              state: 'i=2 (75): pop 1 -> ans[1]=1; stack=[2(75)]',
              note: '75 > 74 resolves day 1 wait = 2 - 1 = 1 day; push index 2.',
            },
            {
              step: 4,
              state: 'i=3..4 (71, 69): stack=[2(75), 3(71), 4(69)]',
              note: 'Both 71 <= 75 and 69 <= 71 preserve monotonic decreasing order.',
            },
            {
              step: 5,
              state: 'i=5 (72): pop 4 -> ans[4]=1, pop 3 -> ans[3]=2; stack=[2(75), 5(72)]',
              note: '72 beats 69 (5-4=1) and 71 (5-3=2), stops before 75.',
            },
            {
              step: 6,
              state: 'i=6 (76): pop 5 -> ans[5]=1, pop 2 -> ans[2]=4; stack=[6(76)]',
              note: '76 resolves 72 (6-5=1) and 75 (6-2=4).',
            },
            {
              step: 7,
              state: 'i=7 (73): stack=[6(76), 7(73)], final ans=[1, 1, 4, 2, 1, 1, 0, 0]',
              note: 'Indices 6 and 7 never find a warmer day, keeping default 0.',
            },
          ],
        },
        labPresetId: 'daily-temps',
      },
      {
        id: 'mono-stack-invariant',
        numberLabel: '18.10',
        heading: 'Why It Works (Amortized O(n) Proof & Histogram Boundaries)',
        paragraphs: [
          'Although a `while` loop sits inside a `for` loop, the total runtime across the entire array is strictly O(n), NOT O(n^2). Why? Every index `i` is pushed onto the stack AT MOST once and popped AT MOST once. Therefore the inner `while` loop performs at most `n` total pops across all `n` iterations combined.',
          'In Largest Rectangle in Histogram, keeping an increasing stack of heights ensures that whenever bar `mid` is popped because `heights[i] < heights[mid]`, `i` is the first bar strictly shorter than `heights[mid]` on the right, and the new `stack.peek()` (after popping `mid`, or `-1` if empty) is the last bar shorter than or equal to `heights[mid]` on the left. Thus the rectangle of height `heights[mid]` spans width `i - leftBound - 1` cleanly.',
        ],
        callouts: [
          {
            kind: 'invariant',
            title: 'Virtual Sentinel `0` Bar for Histograms',
            body: 'Running the histogram loop up to `i == n` with virtual height `curHeight = (i == n) ? 0 : heights[i]` forces every remaining ascending bar off the stack at the end without writing a second cleanup loop.',
          },
        ],
        table: {
          headers: ['Approach', 'Time Complexity', 'Extra Space', 'Amortized Push/Pop Budget'],
          rows: [
            ['Brute Force Nearest Scan', 'O(n^2)', 'O(1)', 'Re-scans suffixes on every index'],
            ['Monotonic Decreasing Stack (Next Greater)', 'O(n)', 'O(n)', 'At most n pushes + n pops total'],
            ['Monotonic Increasing Stack (Histogram)', 'O(n)', 'O(n)', 'Computes left + right bounds in single pass'],
          ],
        },
      },
      {
        id: 'mono-stack-pitfalls',
        numberLabel: '18.11',
        heading: 'Common Mistakes & Edge Cases',
        paragraphs: [
          'Most monotonic stack bugs come from flushing leftover elements at the end of the array, miscalculating widths, or double-counting duplicate values.',
        ],
        bullets: [
          'Forgetting remaining elements on the stack after the loop ends: in Next Greater problems, remaining elements stay `-1` or `0`; in Histogram problems, you MUST flush them using a sentinel `0` at `i = n`!',
          'Wrong width formula in Histogram when the stack becomes empty after popping `mid`: if `stack.isEmpty()`, the bar extends all the way to index `0`, so `width = i` (equivalent to `leftBound = -1`, giving `i - (-1) - 1 = i`).',
          'Double-counting equal elements in Sum of Subarray Minimums: use `<` for previous smaller and `<=` for next smaller (or vice versa) so two equal values partition ownership cleanly.',
          'Forgetting to check `!stack.isEmpty()` inside the `while` pop condition.',
          'Pushing values instead of indices, then failing when duplicate values share no unique index.',
        ],
        callouts: [
          {
            kind: 'warning',
            title: 'Duplicate Ownership in Contribution Problems',
            body: 'In array `[2, 2]`, if both left and right bounds used strict `<`, both `2`s would claim the entire `[2, 2]` subarray. Make one side strict (`<`) and the other inclusive (`<=`) to assign `[2, 2]` to exactly one element.',
          },
        ],
      },
      {
        id: 'mono-stack-code',
        numberLabel: '18.12',
        heading: 'Runnable Reference Examples (Daily Temperatures & Largest Rectangle)',
        paragraphs: [
          'Complete Java, C++, and Python templates for Daily Temperatures (decreasing stack) and Largest Rectangle in Histogram (increasing stack with `i == n` sentinel flush).',
        ],
        codeBlocks: {
          java: {
            filename: 'MonotonicStackPatterns.java',
            note: 'Reference Java implementation using ArrayDeque of indices.',
            code: `import java.util.ArrayDeque;
import java.util.Arrays;
import java.util.Deque;

public class MonotonicStackPatterns {
    // 1. Daily Temperatures (Decreasing stack of indices) -> O(n) time, O(n) space
    public static int[] dailyTemperatures(int[] temps) {
        int n = temps.length;
        int[] ans = new int[n];
        Deque<Integer> stack = new ArrayDeque<>();
        for (int i = 0; i < n; i++) {
            while (!stack.isEmpty() && temps[i] > temps[stack.peek()]) {
                int prevIdx = stack.pop();
                ans[prevIdx] = i - prevIdx;
            }
            stack.push(i);
        }
        return ans;
    }

    // 2. Largest Rectangle in Histogram (Increasing stack + sentinel 0) -> O(n) time, O(n) space
    public static int largestRectangleArea(int[] heights) {
        int n = heights.length;
        int maxArea = 0;
        Deque<Integer> stack = new ArrayDeque<>();
        for (int i = 0; i <= n; i++) {
            int curH = (i == n) ? 0 : heights[i];
            while (!stack.isEmpty() && curH < heights[stack.peek()]) {
                int h = heights[stack.pop()];
                int leftBound = stack.isEmpty() ? -1 : stack.peek();
                int width = i - leftBound - 1;
                maxArea = Math.max(maxArea, h * width);
            }
            stack.push(i);
        }
        return maxArea;
    }

    public static void main(String[] args) {
        int[] temps = {73, 74, 75, 71, 69, 72, 76, 73};
        System.out.println(Arrays.toString(dailyTemperatures(temps))); // [1, 1, 4, 2, 1, 1, 0, 0]
        System.out.println(largestRectangleArea(new int[]{2, 1, 5, 6, 2, 3})); // 10
    }
}`,
          },
          cpp: {
            filename: 'monotonic_stack_patterns.cpp',
            note: 'Reference C++20 implementation.',
            code: `#include <algorithm>
#include <stack>
#include <vector>

std::vector<int> dailyTemperatures(const std::vector<int>& temps) {
    int n = static_cast<int>(temps.size());
    std::vector<int> ans(n, 0);
    std::stack<int> st;
    for (int i = 0; i < n; ++i) {
        while (!st.empty() && temps[i] > temps[st.top()]) {
            int prev = st.top();
            st.pop();
            ans[prev] = i - prev;
        }
        st.push(i);
    }
    return ans;
}

int largestRectangleArea(const std::vector<int>& heights) {
    int n = static_cast<int>(heights.size());
    int maxArea = 0;
    std::stack<int> st;
    for (int i = 0; i <= n; ++i) {
        int curH = (i == n) ? 0 : heights[i];
        while (!st.empty() && curH < heights[st.top()]) {
            int h = heights[st.top()];
            st.pop();
            int leftBound = st.empty() ? -1 : st.top();
            maxArea = std::max(maxArea, h * (i - leftBound - 1));
        }
        st.push(i);
    }
    return maxArea;
}`,
          },
          python: {
            filename: 'monotonic_stack.py',
            note: 'Concise Python reference.',
            code: `def daily_temperatures(temps: list[int]) -> list[int]:
    ans = [0] * len(temps)
    stack: list[int] = []
    for i, t in enumerate(temps):
        while stack and t > temps[stack[-1]]:
            prev = stack.pop()
            ans[prev] = i - prev
        stack.append(i)
    return ans

def largest_rectangle_area(heights: list[int]) -> int:
    max_area = 0
    stack: list[int] = []
    n = len(heights)
    for i in range(n + 1):
        cur_h = 0 if i == n else heights[i]
        while stack and cur_h < heights[stack[-1]]:
            h = heights[stack.pop()]
            left_bound = -1 if not stack else stack[-1]
            max_area = max(max_area, h * (i - left_bound - 1))
        stack.append(i)
    return max_area`,
          },
        },
      },
    ],
    recallQuestions: [
      {
        id: 'rc-ch18-2-1',
        question: 'Why does a nested `while` inside a `for` loop in Monotonic Stack still run in strictly O(n) total time?',
        hint: 'Count the lifetime push/pop operations of any single index.',
        answer: 'Every array index is pushed at most once and popped at most once over the entire run, capping total stack operations at 2n.',
        explanation: 'Amortized cost per element is O(1), even if a single large incoming element pops `k` stacked elements at once.',
      },
      {
        id: 'rc-ch18-2-2',
        question: 'In Largest Rectangle in Histogram, why must you check `leftBound` AFTER popping `mid` from the stack?',
        hint: 'What sits right underneath `mid` in an increasing stack?',
        answer: 'Because the element directly below `mid` in the increasing stack is the nearest bar to the left strictly/weakly shorter than `heights[mid]` (or `-1` if the stack is now empty), defining the exact left wall of the maximal rectangle at height `heights[mid]`.',
        explanation: 'All bars between `leftBound` and `i` were at least as tall as `heights[mid]`, giving width `i - leftBound - 1`.',
      },
      {
        id: 'rc-ch18-2-3',
        question: 'How do you extend a Next Greater Element stack to handle a circular array where elements wrap past index `n - 1` back to `0`?',
        hint: 'Think about walking two passes without duplicating the input array.',
        answer: 'Loop `i` from `0` to `2 * n - 1`, read `nums[i % n]`, and only `push(i)` when `i < n`.',
        explanation: 'Indices from the first pass remain in the stack into the wraparound pass until a larger circular neighbor pops them.',
      },
    ],
    revisionPoints: [
      'Push array indices (not values) onto a monotonic stack so distances and widths remain O(1) to compute.',
      'Use a decreasing stack for Next Greater Element, and an increasing stack for Next Smaller / Histogram rectangles.',
      'Append a virtual sentinel `0` at `i = n` in Histogram problems to flush remaining ascending bars cleanly.',
      'Each index enters and leaves the stack at most once, guaranteeing O(n) total time.',
    ],
    exerciseGroups: [],
  }),

  // ===========================================================================
  // CHAPTER 19 — LESSON 1: QUEUES & MONOTONIC DEQUE
  // ===========================================================================
  defineLesson({
    id: 'dsa-ch19-queues-and-monotonic-deque',
    slug: 'queues-and-monotonic-deque',
    chapterNumber: 19,
    phaseId: '2',
    orderInChapter: 1,
    title: 'Queues, Ring Buffers & Monotonic Deques',
    subtitle:
      'Master FIFO ring buffers, amortized two-stack queues, BFS level queues, and monotonic deques for O(n) sliding-window extrema.',
    type: 'pattern',
    priority: 'core',
    optional: false,
    officialRefUrl: officialAlgoMasterUrl('queues-and-monotonic-deque'),
    videoIds: ['video-marker-19-1'],
    diagramIds: ['diagram-ch19-monotonic-deque'],
    labId: 'monotonic-deque',
    sections: [
      {
        id: 'queue-deque-intuition',
        numberLabel: '19.1',
        heading: 'Core Idea: FIFO Queues & Double-Ended Monotonic Window Extrema',
        paragraphs: [
          'A queue enforces First-In, First-Out (FIFO) ordering: oldest arrivals exit first, making queues the natural engine for Breadth-First Search (level-by-level waves), task schedulers, and streaming ring buffers. Fixed-capacity circular buffers avoid O(n) array shifting by wrapping `head` and `tail` pointers modulo capacity (`(idx + 1) % cap`), while two stacks emulate a queue in O(1) amortized time by reversing an input stack lazily only when the output stack empties.',
          'When you need the maximum or minimum inside a sliding window of width `k`, a standard FIFO queue cannot discard dominated values, and a heap leaves expired elements trapped inside for O(n log n) lazy cleanup. A monotonic deque (`ArrayDeque` / `std::deque` / `collections.deque`) operates at BOTH ends: it drops expired indices from the **front** and pops useless smaller (or larger) candidates from the **back**, maintaining the current window winner at `deque.peekFirst()` in strictly O(n) time.',
        ],
        callouts: [
          {
            kind: 'intuition',
            title: 'Why Younger Larger Elements Make Older Smaller Ones Obsolete',
            body: 'If `j > i` and `nums[j] >= nums[i]` in a Sliding Window Maximum problem, `nums[i]` will BOTH expire earlier AND lose every comparison while both are in the window. We can pop `i` from the back immediately and never miss it.',
          },
        ],
        diagramId: 'diagram-ch19-monotonic-deque',
      },
      {
        id: 'queue-deque-recognize',
        numberLabel: '19.2',
        heading: 'When to Recognize Queue & Monotonic Deque Patterns',
        paragraphs: [
          'Separate pure FIFO scheduling/design problems from sliding-window optimization problems.',
        ],
        bullets: [
          'Circular Ring Buffer (`MyCircularQueue`): fixed memory limit `k`, track `head`, `count` (or `(tail + 1) % cap`), and wrap indices with modulo arithmetic.',
          'Queue using Two Stacks: push onto `inStack`; on `pop()`/`peek()`, if `outStack` is empty, dump all elements from `inStack` into `outStack`.',
          'BFS / Level-Order Traversal: snapshot `int levelSize = queue.size()` before looping that level so newly enqueued neighbors belong strictly to the next wave.',
          'Monotonic Deque: Sliding Window Maximum/Minimum, Longest Subarray with `max - min <= limit` (pair one decreasing max-deque + one increasing min-deque!), and Shortest Subarray with Sum at Least K (over prefix sums with negative numbers!).',
        ],
        table: {
          headers: ['Problem Signal', 'Structure', 'Front Action', 'Back Action'],
          rows: [
            ['Fixed-size ring buffer', 'Circular array `buf[cap]`', 'Dequeue advances `(head + 1) % cap`', 'Enqueue writes `(head + count) % cap`'],
            ['Queue via 2 stacks', '`inStack` + `outStack`', 'Pop/peek `outStack` (refill if empty)', 'Always push to `inStack`'],
            ['Sliding Window Maximum', 'Decreasing Deque of indices', 'Pop while `dq.front <= i - k`', 'Pop while `nums[dq.back] <= nums[i]`, then push `i`'],
            ['Sliding Window Minimum', 'Increasing Deque of indices', 'Pop while `dq.front <= i - k`', 'Pop while `nums[dq.back] >= nums[i]`, then push `i`'],
          ],
        },
      },
      {
        id: 'queue-deque-trace',
        numberLabel: '19.3',
        heading: 'Worked Trace & Interactive Lab: Sliding Window Maximum',
        paragraphs: [
          'Walk through Sliding Window Maximum on nums = [1, 3, -1, -3, 5, 3, 6, 7], k = 3. Pay attention to step 4 (where index 1 (`3`) expires at the front right as `5` clears the back) and verify the output `[3, 3, 5, 5, 6, 7]`. Launch the interactive Monotonic Deque Lab below to test both this preset and wide windows (`k = 5`).',
        ],
        workedTrace: {
          title: 'Monotonic Deque Sliding Window Maximum (k = 3)',
          input: 'nums = [1, 3, -1, -3, 5, 3, 6, 7], k = 3',
          steps: [
            {
              step: 1,
              state: 'i=0..2 ([1, 3, -1]): dq indices = [1(3), 2(-1)], out = [3]',
              note: '3 popped 1 from back; -1 sits behind 3; first window k=3 emits nums[1] = 3.',
            },
            {
              step: 2,
              state: 'i=3 (-3): window [3, -1, -3], dq = [1(3), 2(-1), 3(-3)], out = [3, 3]',
              note: 'Front index 1 > 3 - 3 (not expired); -3 is smaller than -1; emits nums[1] = 3.',
            },
            {
              step: 3,
              state: 'i=4 (5): expire front 1 (1 <= 4-3); pop 3(-3), 2(-1); dq = [4(5)], out = [3, 3, 5]',
              note: 'Old winner 3 expires at front; 5 clears remaining smaller candidates from back.',
            },
            {
              step: 4,
              state: 'i=5 (3): window [5, 3, ...] -> dq = [4(5), 5(3)], out = [3, 3, 5, 5]',
              note: '3 enters behind 5; front remains index 4 (5).',
            },
            {
              step: 5,
              state: 'i=6 (6): pop 5(3), 4(5); dq = [6(6)], out = [3, 3, 5, 5, 6]',
              note: '6 dominates 3 and 5.',
            },
            {
              step: 6,
              state: 'i=7 (7): pop 6(6); dq = [7(7)], out = [3, 3, 5, 5, 6, 7]',
              note: '7 dominates 6; all 6 windows resolved in O(n).',
            },
          ],
        },
        labPresetId: 'swm-classic',
      },
      {
        id: 'queue-deque-invariant',
        numberLabel: '19.4',
        heading: 'Why It Works (Invariants & Amortized O(n) Time)',
        paragraphs: [
          'Why does a monotonic deque guarantee O(n) total runtime rather than O(n * k)? Because each index `i` enters the back of the deque **once** and can be removed **at most once**—either expired from the front when `dq.peekFirst() <= i - k` or evicted from the back by a dominating candidate. Total pushes and pops across the entire array cannot exceed `2n`.',
          'For a circular buffer, storing `head` and `count` (rather than `head` and `tail` with an empty-vs-full ambiguity slot) simplifies empty (`count == 0`) and full (`count == capacity`) checks, computing `rear = (head + count - 1) % capacity` cleanly in O(1). For a two-stack queue, each element moves `inStack -> outStack` at most once, giving amortized O(1) per `push`/`pop`/`peek`.',
        ],
        callouts: [
          {
            kind: 'invariant',
            title: 'Window Bounds + Monotonicity Invariant',
            body: 'At the end of iteration `i`, every index `idx` inside `dq` satisfies `i - k < idx <= i` (still inside the active window) AND values `nums[idx]` are strictly decreasing from front to back.',
          },
        ],
        table: {
          headers: ['Strategy for Sliding Window Max', 'Time Complexity', 'Extra Space', 'Trade-off'],
          rows: [
            ['Brute Force per window', 'O(n * k)', 'O(1)', 'Re-scans k elements every step'],
            ['Max-Heap with lazy deletion', 'O(n log n)', 'O(n)', 'Simpler if dynamic deletes occur, slower by log n'],
            ['Monotonic Deque', 'O(n)', 'O(k)', 'Optimal O(1) amortized per step; deque size <= k'],
            ['Circular Ring Buffer', 'O(1) per op', 'O(capacity)', 'Zero GC churn / fixed bounded memory'],
          ],
        },
      },
      {
        id: 'queue-deque-pitfalls',
        numberLabel: '19.5',
        heading: 'Common Mistakes & Edge Cases',
        paragraphs: [
          'Using the wrong end of a deque or mishandling array wraparound causes subtle off-by-one failures.',
        ],
        bullets: [
          'Using `list.pop(0)` in Python instead of `collections.deque.popleft()`: removing index 0 on a Python list shifts all remaining items in O(n), silently degrading an O(n) algorithm to O(n^2)!',
          'Storing values instead of indices in a monotonic deque: without indices, you cannot check `dq.peekFirst() <= i - k` to evict stale elements that slid out of the window.',
          'Emitting results before the first full window forms: wait until `i >= k - 1` before recording `nums[dq.peekFirst()]`.',
          'Refilling `outStack` prematurely in a two-stack queue: ONLY move elements from `inStack` to `outStack` when `outStack` is completely empty, otherwise FIFO order breaks!',
          'Negative modulo wraparound in C++/Java circular buffers when stepping backward (`(idx - 1 + cap) % cap`, never `(idx - 1) % cap`).',
        ],
        callouts: [
          {
            kind: 'warning',
            title: 'Never Refill `outStack` While Non-Empty',
            body: 'In a two-stack queue, dumping `inStack` onto a non-empty `outStack` buries older items underneath newer ones and corrupts FIFO order. Guard the transfer with `if (outStack.isEmpty())`.',
          },
        ],
      },
      {
        id: 'queue-deque-code',
        numberLabel: '19.6',
        heading: 'Runnable Reference Examples (Circular Queue, 2-Stack Queue & Sliding Window Max)',
        paragraphs: [
          'Below are complete Java, C++, and Python implementations for a bounded Circular Ring Buffer, an amortized Two-Stack Queue, and Monotonic Deque Sliding Window Maximum.',
        ],
        codeBlocks: {
          java: {
            filename: 'QueuesAndMonotonicDeque.java',
            note: 'Reference Java implementation using ArrayDeque for deque and circular buffer.',
            code: `import java.util.ArrayDeque;
import java.util.Arrays;
import java.util.Deque;

public class QueuesAndMonotonicDeque {
    // 1. Fixed-capacity Circular Ring Buffer -> O(1) all operations
    static class CircularQueue {
        private final int[] data;
        private int head = 0, count = 0;

        public CircularQueue(int capacity) { this.data = new int[capacity]; }
        public boolean isEmpty() { return count == 0; }
        public boolean isFull() { return count == data.length; }

        public boolean enQueue(int val) {
            if (isFull()) return false;
            data[(head + count) % data.length] = val;
            count++;
            return true;
        }

        public boolean deQueue() {
            if (isEmpty()) return false;
            head = (head + 1) % data.length;
            count--;
            return true;
        }

        public int front() { return isEmpty() ? -1 : data[head]; }
        public int rear() { return isEmpty() ? -1 : data[(head + count - 1) % data.length]; }
    }

    // 2. Queue via Two Stacks -> Amortized O(1) push, pop, peek
    static class MyQueue {
        private final Deque<Integer> in = new ArrayDeque<>();
        private final Deque<Integer> out = new ArrayDeque<>();

        public void push(int x) { in.push(x); }
        public int pop() { shift(); return out.pop(); }
        public int peek() { shift(); return out.peek(); }
        public boolean empty() { return in.isEmpty() && out.isEmpty(); }

        private void shift() {
            if (out.isEmpty()) {
                while (!in.isEmpty()) out.push(in.pop());
            }
        }
    }

    // 3. Sliding Window Maximum with Decreasing Monotonic Deque -> O(n) time, O(k) space
    public static int[] maxSlidingWindow(int[] nums, int k) {
        if (k <= 0 || nums.length == 0) return new int[0];
        int n = nums.length;
        int[] ans = new int[n - k + 1];
        Deque<Integer> dq = new ArrayDeque<>();

        for (int i = 0; i < n; i++) {
            while (!dq.isEmpty() && dq.peekFirst() <= i - k) {
                dq.pollFirst();
            }
            while (!dq.isEmpty() && nums[dq.peekLast()] <= nums[i]) {
                dq.pollLast();
            }
            dq.offerLast(i);
            if (i >= k - 1) {
                ans[i - k + 1] = nums[dq.peekFirst()];
            }
        }
        return ans;
    }

    public static void main(String[] args) {
        int[] nums = {1, 3, -1, -3, 5, 3, 6, 7};
        System.out.println(Arrays.toString(maxSlidingWindow(nums, 3))); // [3, 3, 5, 5, 6, 7]
    }
}`,
          },
          cpp: {
            filename: 'queues_and_monotonic_deque.cpp',
            note: 'Reference C++20 implementation.',
            code: `#include <deque>
#include <stack>
#include <vector>

class CircularQueue {
    std::vector<int> data;
    int head = 0, count = 0;
public:
    explicit CircularQueue(int k) : data(k) {}
    bool isEmpty() const { return count == 0; }
    bool isFull() const { return count == static_cast<int>(data.size()); }
    bool enQueue(int val) {
        if (isFull()) return false;
        data[(head + count) % data.size()] = val;
        ++count;
        return true;
    }
    bool deQueue() {
        if (isEmpty()) return false;
        head = (head + 1) % data.size();
        --count;
        return true;
    }
    int front() const { return isEmpty() ? -1 : data[head]; }
    int rear() const { return isEmpty() ? -1 : data[(head + count - 1) % data.size()]; }
};

std::vector<int> maxSlidingWindow(const std::vector<int>& nums, int k) {
    int n = static_cast<int>(nums.size());
    if (k <= 0 || n == 0) return {};
    std::vector<int> ans;
    ans.reserve(n - k + 1);
    std::deque<int> dq;
    for (int i = 0; i < n; ++i) {
        if (!dq.empty() && dq.front() <= i - k) dq.pop_front();
        while (!dq.empty() && nums[dq.back()] <= nums[i]) dq.pop_back();
        dq.push_back(i);
        if (i >= k - 1) ans.push_back(nums[dq.front()]);
    }
    return ans;
}`,
          },
          python: {
            filename: 'queues_and_monotonic_deque.py',
            note: 'Concise Python reference using collections.deque.',
            code: `from collections import deque

class CircularQueue:
    def __init__(self, k: int) -> None:
        self.data = [0] * k
        self.head = 0
        self.count = 0

    def enQueue(self, val: int) -> bool:
        if self.count == len(self.data):
            return False
        self.data[(self.head + self.count) % len(self.data)] = val
        self.count += 1
        return True

    def deQueue(self) -> bool:
        if self.count == 0:
            return False
        self.head = (self.head + 1) % len(self.data)
        self.count -= 1
        return True

def max_sliding_window(nums: list[int], k: int) -> list[int]:
    if k <= 0 or not nums:
        return []
    dq: deque[int] = deque()
    ans: list[int] = []
    for i, val in enumerate(nums):
        if dq and dq[0] <= i - k:
            dq.popleft()
        while dq and nums[dq[-1]] <= val:
            dq.pop()
        dq.append(i)
        if i >= k - 1:
            ans.append(nums[dq[0]])
    return ans`,
          },
        },
      },
    ],
    recallQuestions: [
      {
        id: 'rc-ch19-1',
        question: 'Why does Sliding Window Maximum pop `nums[dq.peekLast()] <= nums[i]` using `<=` instead of strict `<`?',
        hint: 'When two indices inside the window share the same value, which one stays valid longer as the window slides right?',
        answer: 'The newer index `i` stays inside the window strictly longer than the older equal index, so keeping the older equal index adds zero future benefit and wastes deque space.',
        explanation: 'Using `<=` keeps only the rightmost occurrence of equal maxima; strict `<` also works if you need duplicate positions, though `<=` is tighter.',
      },
      {
        id: 'rc-ch19-2',
        question: 'In a two-stack queue, why is `pop()` still O(1) amortized even though moving `N` items from `in` to `out` takes O(N) time on one call?',
        hint: 'How many times can a single pushed element move from `in` to `out` across its entire lifetime?',
        answer: 'Each element is pushed to `in`, transferred once to `out`, and popped once from `out`—3 O(1) operations total per element, or O(1) amortized cost per operation.',
        explanation: 'This is an aggregate/accounting amortization proof: the expensive transfer pays for all previously accumulated cheap pushes.',
      },
      {
        id: 'rc-ch19-3',
        question: 'How would you maintain both window max and window min in O(n) for Longest Continuous Subarray With Absolute Diff <= Limit?',
        hint: 'Combine one decreasing deque, one increasing deque, and a shrinking `left` pointer.',
        answer: 'Push `right` onto a decreasing `maxDeque` and an increasing `minDeque`; while `nums[maxDeque[0]] - nums[minDeque[0]] > limit`, increment `left` and pop `left - 1` (or `== left` before incrementing) from the front of whichever deque holds it.',
        explanation: 'Pairing a sliding window `left` pointer with two monotonic deques keeps window extrema queries O(1) as the window shrinks dynamically.',
      },
    ],
    revisionPoints: [
      'Circular buffers track `(head + count) % cap` and `count` to cleanly separate full from empty without wasting a slot.',
      'Two-stack queues achieve amortized O(1) by transferring `inStack -> outStack` ONLY when `outStack` is empty.',
      'Use `collections.deque` (`popleft()`) in Python—never `list.pop(0)`, which is O(n).',
      'Monotonic deques store indices: expire stale front indices (`<= i - k`), pop dominated back candidates, and read the winner at `dq.front`.',
    ],
    exerciseGroups: [],
  }),
];

// Each row is a snapshot. Moving backwards never mutates a previous step.
export const traces: Record<string, [string, string][]> = {
  arrays: [
    ['10  20  30  40', 'Delete 10 at index 0.'],
    ['20  20  30  40', 'Move 20 into the gap.'],
    ['20  30  30  40', 'Move 30 one slot left.'],
    ['20  30  40', 'Move 40 and decrease the length. Three moves in total.'],
  ],
  'binary-search': [
    ['2  4  6  8  10  12  14', 'Find 10. The middle value is 8.'],
    ['10  12  14', 'Discard values through 8. Compare 10 with 12.'],
    ['10', 'Discard 12 and 14. Found 10 at original index 4.'],
  ],
  'linked-list': [
    [
      '∅  |  A → B → C',
      'The reversed prefix is empty. Save B before changing A.next.',
    ],
    ['A  |  B → C', 'Point A to null. Save C before changing B.next.'],
    ['B → A  |  C', 'Point B to A. Save the null link at C.'],
    ['C → B → A  |  ∅', 'Point C to B. Return C as the new head.'],
  ],
  sorting: [
    ['3  2a  2b  1', 'Bubble sort. The two equal keys are tagged a and b.'],
    ['2a  2b  1  3', 'Swap 3 with each smaller neighbor.'],
    ['2a  1  2b  3', 'Skip the equal keys. Swap 2b and 1.'],
    [
      '1  2a  2b  3',
      'Swap 2a and 1. The equal keys kept their original order.',
    ],
  ],
  'stacks-queues': [
    [
      'In [4, 7]   Out []',
      'Enqueue 4 then 7. The top of each stack is on the right.',
    ],
    [
      'In [4]   Out [7]',
      'To dequeue when Out is empty, transfer the input stack.',
    ],
    ['In []   Out [7, 4]', 'Moving 4 completes the reversal.'],
    ['In []   Out [7]', 'Pop 4 from Out. The oldest value leaves first.'],
  ],
};

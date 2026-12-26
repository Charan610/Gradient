export default {
  'merge-append': `nums1 = [1, 2, 3, 0, 0, 0]\nnums2 = [2, 5, 6]\nm, n = 3, 3\nfor i in range(n):\n    nums1[m + i] = nums2[i]\nnums1.sort()\nprint(nums1)`,
  'merge-pointers': `nums1 = [1, 2, 3, 0, 0, 0]\nnums2 = [2, 5, 6]\nm, n = 3, 3\ni, j, k = m - 1, n - 1, m + n - 1\nwhile j >= 0:\n    if i >= 0 and nums1[i] > nums2[j]:\n        nums1[k] = nums1[i]\n        i -= 1\n    else:\n        nums1[k] = nums2[j]\n        j -= 1\n    k -= 1\nprint(nums1)`,
  binary: `a = [1, 2, 2, 5, 8]\ntarget = 2\nlo, hi = 0, len(a)\nwhile lo < hi:\n    mid = lo + (hi - lo) // 2\n    if a[mid] < target:\n        lo = mid + 1\n    else:\n        hi = mid\nresult = lo if lo < len(a) and a[lo] == target else -1\nprint(result)`,
  sorting: `a = [7, 3, 5, 1]\nfor i in range(1, len(a)):\n    j = i\n    while j > 0 and a[j - 1] > a[j]:\n        a[j - 1], a[j] = a[j], a[j - 1]\n        j -= 1\nprint(a)`,
  bfs: `from collections import deque\ngraph = {0: [1, 2], 1: [3], 2: [3], 3: []}\nqueue = [0]\nseen = {0}\norder = []\nwhile queue:\n    node = queue.pop(0)\n    order.append(node)\n    for neighbor in graph[node]:\n        if neighbor not in seen:\n            seen.add(neighbor)\n            queue.append(neighbor)\nprint(order)`,
  recursion: `def fib(n):\n    if n <= 1:\n        return n\n    left = fib(n - 1)\n    right = fib(n - 2)\n    return left + right\nanswer = fib(4)\nprint(answer)`,
  linked: `class Node:\n    def __init__(self, value, next=None):\n        self.value = value\n        self.next = next\nhead = Node(1, Node(2, Node(3)))\nprevious = None\ncurrent = head\nwhile current is not None:\n    following = current.next\n    current.next = previous\n    previous = current\n    current = following\nhead = previous\nprint(head.value)`,
  blank: `# Write your Python algorithm here.\n# Every recorded step comes from this code.\nvalues = [3, 1, 4, 2]\nprint(values)`,
};

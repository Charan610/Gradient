import { defineLesson, officialAlgoMasterUrl } from '../curriculum-helpers';
import { getChapterByNumber } from '../course-structure';

interface Topic {
  chapter: number;
  goal: string;
  idea: string;
  alternatives: string[];
  input: string;
  steps: [string,string][];
  invariant: string;
  cost: string;
  trap: string;
  java: string;
  cpp: string;
  python?: string;
  question: string;
  answer: string;
  why: string;
  diagramId?: string;
  labId?: string;
}

function topic(t: Topic) {
  const chapter = getChapterByNumber(t.chapter)!;
  const slug = chapter.lessonSlugs[0];
  const id = 'dsa-ch' + t.chapter;
  return defineLesson({
    id, slug, chapterNumber: t.chapter, phaseId: '7', orderInChapter: 1,
    title: chapter.title, subtitle: t.goal, type: 'pattern', priority: chapter.priority,
    optional: chapter.optional, officialRefUrl: officialAlgoMasterUrl(slug),
    videoIds: [], diagramIds: t.diagramId ? [t.diagramId] : [], labId: t.labId,
    sections: [
      { id: id+'-idea', numberLabel: t.chapter+'.1', heading: 'Recognize the problem',
        paragraphs: [t.idea], bullets: t.alternatives },
      { id: id+'-trace', numberLabel: t.chapter+'.2', heading: 'Trace the state',
        paragraphs: [t.invariant], diagramId: t.diagramId,
        workedTrace: { title: t.goal, input: t.input, steps: t.steps.map(([state,note],step)=>({step,state,note})) } },
      { id: id+'-code', numberLabel: t.chapter+'.3', heading: 'Run the example',
        paragraphs: [t.cost], callouts: [{kind:'warning',title:'Boundary check',body:t.trap}],
        codeBlocks: {
          java: {filename:'Main.java',code:'import java.util.*;\nclass Main {\n  public static void main(String[] args) {\n'+t.java+'\n  }\n}'},
          cpp: {filename:'main.cpp',code:'#include <iostream>\n#include <vector>\n#include <algorithm>\n#include <utility>\nusing namespace std;\nint main() {\n'+t.cpp+'\n}'},
          ...(t.python ? { python: { filename: 'main.py', code: t.python } } : {})
        } }
    ],
    recallQuestions: [
      {id:id+'-q1',question:t.question,answer:t.answer,explanation:t.why},
      {id:id+'-q2',question:'Which property must hold after each update?',answer:t.invariant,explanation:t.trap}
    ],
    revisionPoints: [t.goal,t.cost,t.trap], exerciseGroups: []
  });
}

export const CH39_42_LESSONS = [
  topic({
    chapter:39, diagramId:'diagram-ch39-math-sieve', goal:'Count lattice points on a closed line segment.',
    idea:'A lattice point has integer coordinates. From (1,2) to (13,10) the displacement is (12,8). To take equal integer steps, the number of steps must divide both changes. Euclid’s algorithm finds the largest such divisor by replacing a pair with the divisor and remainder.',
    alternatives:[
      'For repeated cycles use lcm(a,b) = |a / gcd(a,b) × b| for positive periods. Divide first to reduce overflow risk.',
      'For many prime queries up to N, sieve multiples from p². Smaller multiples already have a smaller prime factor.',
      'Count unordered selections with C(n,k) = C(n−1,k−1) + C(n−1,k), splitting on whether the last item is chosen.',
      'For large powers square the base and halve the exponent, multiplying the answer on odd bits. Reduce after each product for modular powers. The same rule applies to transition matrices for linear recurrences.'
    ],
    input:'(1,2) → (13,10)', steps:[['12, 8','12 = 1 × 8 + 4'],['8, 4','8 = 2 × 4 + 0, so gcd = 4.'],['(3,2) per step','Visit (1,2), (4,4), (7,6), (10,8), (13,10).']],
    invariant:'The common divisors of a and b also divide a − qb, and the reverse follows by adding qb. The final nonzero divisor gives the step count. Dividing both changes by it leaves a primitive direction with no interior lattice point.',
    cost:'Euclid takes O(log(max(|dx|, |dy|) + 2)) time and O(1) extra space for fixed-width integers.',
    trap:'A zero displacement gives one point. Count both endpoints, and widen coordinates before subtracting.',
    java:`    long a = Math.abs(13L-1), b = Math.abs(10L-2);
    while (b != 0) { long r = a % b; a = b; b = r; }
    System.out.println(a + 1);`,
    cpp:`  long long a = 12, b = 8;
  while (b) { auto r = a % b; a = b; b = r; }
  cout << a + 1;`,
    python:`a, b = abs(13 - 1), abs(10 - 2)
while b:
    a, b = b, a % b
print(a + 1)`,
    question:'How many points lie between (2,7) and (2,3), inclusive?',answer:'Five.',why:'gcd(0,4) is 4. Four unit steps visit five points.'
  }),
  topic({
    chapter:40, goal:'Find the longest proper prefix that is also a suffix at each position.',
    diagramId:'diagram-ch40-kmp-lps',labId:'string-matching',
    idea:'When a nearly complete match fails, KMP reuses the matched suffix. Build a table LPS where entry i is the longest border length of the prefix ending at i. A border cannot be the entire prefix.',
    alternatives:[
      'To search, scan the text with the same fallback rule. After a full match report its start and fall back to LPS[m−1] to keep overlaps.',
      'Rabin–Karp updates a rolling fingerprint for each window. Verify matching windows character by character to exclude collisions.',
      'The Z algorithm measures prefix matches starting at each position. Join pattern and text with a separator absent from both.',
      'For repeated queries on fixed text, sort suffix indices once. Binary search the contiguous block starting with the query.'
    ],
    input:'aabaaab',steps:[['0, 1','The second a extends the empty border.'],['0, 1, 0','b fails at length 1 and again at 0.'],['0, 1, 0, 1, 2','Two a characters match.'],['0, 1, 0, 1, 2, 2','At i=5, fall back from 2 to 1 and retry a.'],['0, 1, 0, 1, 2, 2, 3','b completes the border aab.']],
    invariant:'The next shorter candidate is itself a border of the previous border. Following LPS[j−1] visits every viable shorter length without rereading the text.',
    cost:'For pattern length m, preprocessing takes O(m) time and space. Each fallback reduces j and there are at most m increments. Searching n characters adds O(n) time.',
    trap:'Retry the same character after a fallback. Decide how an empty pattern should match before indexing it.',
    java:`    String s = "aabaaab";
    int[] p = new int[s.length()];
    for (int i=1,j=0; i<s.length(); i++) {
      while (j>0 && s.charAt(i)!=s.charAt(j)) j=p[j-1];
      if (s.charAt(i)==s.charAt(j)) j++;
      p[i]=j;
    }
    System.out.println(Arrays.toString(p));`,
    cpp:`  string s = "aabaaab";
  vector<int> p(s.size());
  for (int i=1,j=0; i<(int)s.size(); ++i) {
    while (j && s[i]!=s[j]) j=p[j-1];
    if (s[i]==s[j]) ++j;
    p[i]=j;
  }
  for (int x:p) cout << x << " ";`,
    python:`s = "aabaaab"
p = [0] * len(s)
j = 0
for i in range(1, len(s)):
    while j > 0 and s[i] != s[j]:
        j = p[j - 1]
    if s[i] == s[j]:
        j += 1
    p[i] = j
print(p)`,
    question:'Where does aaa occur in aaaa?',answer:'At indices 0 and 1.',why:'The border aa survives the first match, so one more a completes the next match.'
  }),
  topic({
    chapter:41, goal:'Maintain prefix sums while values change.',
    diagramId:'diagram-ch41-segment-tree',labId:'segment-tree',
    idea:'A flat prefix array gives quick sums but a change near the beginning rewrites almost every prefix. A Fenwick tree stores selected blocks. At one-based index i, the block ends at i and has length lowbit(i) = i & −i.',
    alternatives:[
      'For arbitrary ordered keys, AVL trees maintain a height difference of at most one between sibling subtrees. Red-black trees enforce equal black height and prohibit adjacent red nodes. Rotations preserve in-order traversal.',
      'A segment tree combines child answers with an associative operation. Split a query at the midpoint, using a stored answer whenever its whole interval fits. Use this for range minimum where subtracting prefixes fails.',
      'For lazy range addition, raise each covered node sum by delta × length and accumulate a pending tag. Push the tag to both children before descending into a partial overlap.'
    ],
    input:'[3,1,4,1,5], add 2 at position 3, query prefix 5',steps:[['tree[3] = 6','Update the singleton block.'],['tree[4] = 11','Add the same delta to the parent spanning 1 through 4.'],['5 → 4 → 0','Read tree[5] + tree[4] = 5 + 11 = 16.']],
    invariant:'Removing the lowest set bit skips exactly the block just counted. Those disjoint blocks cover the prefix. An update climbs through exactly the blocks containing the changed position.',
    cost:'Queries and point additions take O(log n) time. Storage is O(n). Building by n additions takes O(n log n).',
    trap:'Never start a Fenwick update at zero. Its low bit is zero, so the loop cannot advance. For range [l,r] subtract prefix(l−1) from prefix(r).',
    java:`    int[] a = {3,1,4,1,5}, bit = new int[6];
    for (int i=1; i<=5; i++)
      for (int j=i; j<=5; j+=j&-j) bit[j]+=a[i-1];
    for (int j=3; j<=5; j+=j&-j) bit[j]+=2;
    int sum=0;
    for (int j=5; j>0; j-=j&-j) sum+=bit[j];
    System.out.println(sum);`,
    cpp:`  vector<int> a{3,1,4,1,5}, bit(6);
  for (int i=1; i<=5; ++i)
    for (int j=i; j<=5; j+=j&-j) bit[j]+=a[i-1];
  for (int j=3; j<=5; j+=j&-j) bit[j]+=2;
  int sum=0;
  for (int j=5; j>0; j-=j&-j) sum+=bit[j];
  cout << sum;`,
    python:`a = [3, 1, 4, 1, 5]
bit = [0] * 6
for i in range(1, 6):
    j = i
    while j <= 5:
        bit[j] += a[i - 1]
        j += j & -j
j = 3
while j <= 5:
    bit[j] += 2
    j += j & -j
total = 0
j = 5
while j > 0:
    total += bit[j]
    j -= j & -j
print(total)`,
    question:'Which blocks form prefix 7?',answer:'[7,7], [5,6] and [1,4].',why:'Clearing one low bit at a time gives 7 → 6 → 4 → 0.'
  }),
  topic({
    chapter:42, diagramId:'diagram-ch42-sweep-line', goal:'Measure the union of overlapping time intervals.',
    idea:'A sweep visits only coordinates where coverage changes. Convert a start to +1 and an end to −1. Between consecutive event coordinates, the count of active intervals stays constant.',
    alternatives:[
      'For a skyline, maintain a multiset of heights and report a change of maximum after processing all events at a coordinate. Duplicate heights need separate counts.',
      'Coordinate compression assigns ranks to sorted distinct endpoints. Retain the original coordinates for lengths because adjacent ranks can be far apart.',
      'For a sliding maximum, a decreasing deque discards dominated values. Each index enters and leaves at most once, giving amortized constant work per index.'
    ],
    input:'[1,4), [2,5), [5,7)',steps:[['x=1, active=1','Start the first interval.'],['x=2, active=2','Add 1 for [1,2).'],['x=4, active=1','Add 2 once for [2,4).'],['x=5, active=1','Add 1. One end and one start cancel.'],['x=7, active=0','Add 2 for a total of 6.']],
    invariant:'Before processing coordinate x, active describes the span from the previous coordinate to x. Charge its width once whenever active is positive.',
    cost:'Sorting 2n events takes O(n log n) time. The sweep takes O(n) time and the event list uses O(n) space.',
    trap:'Normalize reversed endpoints first. Equal coordinates contribute zero width. Group ties before sampling the peak count.',
    java:`    TreeMap<Integer,Integer> events = new TreeMap<>();
    for (int[] r : new int[][]{{1,4},{2,5},{5,7}}) {
      events.merge(r[0],1,Integer::sum);
      events.merge(r[1],-1,Integer::sum);
    }
    long total=0, prev=0;
    int active=0;
    for (var e : events.entrySet()) {
      if (active>0) total+=e.getKey()-prev;
      active+=e.getValue();
      prev=e.getKey();
    }
    System.out.println(total);`,
    cpp:`  vector<pair<int,int>> events{{1,1},{4,-1},{2,1},{5,-1},{5,1},{7,-1}};
  sort(events.begin(),events.end());
  long long total=0, prev=0;
  int active=0;
  for (auto [x,d]:events) {
    if (active>0) total+=x-prev;
    active+=d;
    prev=x;
  }
  cout << total;`,
    python:`events = []
for s, e in [(1, 4), (2, 5), (5, 7)]:
    events.append((s, 1))
    events.append((e, -1))
events.sort()
total = prev = active = 0
for x, d in events:
    if active > 0:
        total += x - prev
    active += d
    prev = x
print(total)`,
    question:'How much time has at least two active intervals?',answer:'Two units.',why:'Only [2,4) has active ≥ 2. Change the width test to active ≥ 2.'
  })
];

import { getChapterByNumber } from './course-structure';
import { DSA_LEARN_DIAGRAMS } from './diagrams';
import type { DsaLearnMediaRecord, MediaRightsStatus } from './manifest-schema';

// ==============================================================================
// VERIFIED DSA LEARN MEDIA MANIFEST
// Accounts for all 32 required video markers ('01.1'..'43.3'), 8 supplemental
// verified @algomaster-io / @ashishps_1 YouTube embeds (6 supplemental unique
// + 19 marker unique), and 53 original local SVG diagrams. Never fabricates
// YouTube IDs or offline eligibility for embeds.
// ==============================================================================

const VERIFICATION_DATE = '2026-12-26' as const;
const CREATOR_ALGOMASTER = 'AlgoMasterIO (@algomaster-io)' as const;
const CREATOR_GRADIENT = 'Gradient Original Diagram' as const;

function resolveChapterPriority(chapterNumber: number): {
  optional: boolean;
  priority: 'core' | 'recommended' | 'optional';
} {
  const ch = getChapterByNumber(chapterNumber);
  return {
    optional: ch?.optional ?? false,
    priority: ch?.priority ?? 'core',
  };
}

function youtubeVideoRecord(input: {
  id: string;
  chapterNumber: number;
  lessonSlug: string;
  markerSlot: string | null;
  position: number;
  title: string;
  youtubeId: string;
  creator?: string;
  rightsStatus?: Extract<MediaRightsStatus, 'verified_public_youtube_embed' | 'verified_related_youtube_embed'>;
  durationSeconds?: number;
  notes?: string;
}): DsaLearnMediaRecord {
  const { optional, priority } = resolveChapterPriority(input.chapterNumber);
  return {
    id: input.id,
    chapterNumber: input.chapterNumber,
    lessonSlug: input.lessonSlug,
    markerSlot: input.markerSlot,
    parentId: `lesson-${input.lessonSlug}`,
    position: input.position,
    type: 'video',
    title: input.title,
    optional,
    priority,
    creator: input.creator ?? CREATOR_ALGOMASTER,
    ...(input.durationSeconds ? { durationSeconds: input.durationSeconds } : {}),
    sourceUrl: `https://www.youtube.com/watch?v=${input.youtubeId}`,
    embedUrl: `https://www.youtube-nocookie.com/embed/${input.youtubeId}?enablejsapi=1&rel=0`,
    youtubeId: input.youtubeId,
    rightsStatus: input.rightsStatus ?? 'verified_public_youtube_embed',
    storageLocation: 'youtube_embed',
    verificationDate: VERIFICATION_DATE,
    availability: 'playable_embed',
    offlineEligible: false,
    ...(input.notes ? { notes: input.notes } : {}),
  };
}

function externalOnlyVideoMarker(input: {
  markerSlot: string;
  chapterNumber: number;
  lessonSlug: string;
  position: number;
  title: string;
  sourceSlug?: string;
  notes?: string;
}): DsaLearnMediaRecord {
  const { optional, priority } = resolveChapterPriority(input.chapterNumber);
  const slug = input.sourceSlug ?? input.lessonSlug;
  return {
    id: `video-marker-${input.markerSlot.replace('.', '-')}`,
    chapterNumber: input.chapterNumber,
    lessonSlug: input.lessonSlug,
    markerSlot: input.markerSlot,
    parentId: `lesson-${input.lessonSlug}`,
    position: input.position,
    type: 'video',
    title: input.title,
    optional,
    priority,
    creator: CREATOR_ALGOMASTER,
    sourceUrl: `https://algomaster.io/learn/dsa/${encodeURIComponent(slug)}`,
    rightsStatus: 'external_only_no_permission',
    storageLocation: 'external_origin',
    verificationDate: VERIFICATION_DATE,
    availability: 'external_link_only',
    offlineEligible: false,
    notes:
      input.notes ??
      'We could not find a dedicated public video for this topic on AlgoMasterIO. Continue with the written lesson below.',
  };
}

const REQUIRED_MARKER_VIDEO_RECORDS: readonly DsaLearnMediaRecord[] = [
  // Chapter 01 (3 markers)
  externalOnlyVideoMarker({
    markerSlot: '01.1',
    chapterNumber: 1,
    lessonSlug: 'dsa-overview',
    position: 0,
    title: 'DSA Overview & Why Algorithmic Thinking Matters',
  }),
  externalOnlyVideoMarker({
    markerSlot: '01.2',
    chapterNumber: 1,
    lessonSlug: 'coding-interview-workflow',
    position: 0,
    title: 'The Coding Interview Process End-to-End',
  }),
  externalOnlyVideoMarker({
    markerSlot: '01.3',
    chapterNumber: 1,
    lessonSlug: 'upcec-problem-solving-method',
    position: 0,
    title: 'The UPCEC Problem-Solving Method',
  }),

  // Chapter 02 (4 markers: 02.1–02.3 embedded, 02.4 external_link_only)
  youtubeVideoRecord({
    id: 'video-marker-02-1',
    chapterNumber: 2,
    lessonSlug: 'big-o-notation',
    markerSlot: '02.1',
    position: 0,
    title: 'Big-O Notation in 8 Minutes',
    youtubeId: 'g1nAxNKcP0M',
    durationSeconds: 493,
  }),
  youtubeVideoRecord({
    id: 'video-marker-02-2',
    markerSlot: '02.2',
    chapterNumber: 2,
    lessonSlug: 'runtime-complexity-patterns',
    position: 0,
    title: 'Big-O Notation in 8 Minutes',
    youtubeId: 'g1nAxNKcP0M',
    durationSeconds: 493,
    rightsStatus: 'verified_related_youtube_embed',
    notes: 'This overview includes common runtime complexities. The lesson below covers the topic in detail.',
  }),
  youtubeVideoRecord({
    id: 'video-marker-02-3',
    markerSlot: '02.3',
    chapterNumber: 2,
    lessonSlug: 'memory-and-space-patterns',
    position: 0,
    title: 'Big-O Notation in 8 Minutes',
    youtubeId: 'g1nAxNKcP0M',
    durationSeconds: 493,
    rightsStatus: 'verified_related_youtube_embed',
    notes: 'This overview includes space complexity. The lesson below covers the topic in detail.',
  }),
  externalOnlyVideoMarker({
    markerSlot: '02.4',
    chapterNumber: 2,
    lessonSlug: 'logarithmic-growth',
    sourceSlug: 'logarithms',
    position: 0,
    title: 'Logarithmic Growth & Halving Intuition',
  }),

  // Chapter 03 (2 markers: 03.1 playable, 03.2 external_link_only)
  youtubeVideoRecord({
    id: 'video-marker-03-1',
    chapterNumber: 3,
    lessonSlug: 'recursion-fundamentals',
    markerSlot: '03.1',
    position: 0,
    title: 'Tower of Hanoi - Recursion Visualization',
    youtubeId: 'T2A1lBViMg0',
    durationSeconds: 20,
    notes: 'Official @algomaster-io recursion animation short.',
  }),
  externalOnlyVideoMarker({
    markerSlot: '03.2',
    chapterNumber: 3,
    lessonSlug: 'overview-of-data-structures',
    position: 0,
    title: 'Overview of Core Data Structures',
  }),

  // Chapter 06 (1 marker)
  youtubeVideoRecord({
    id: 'video-marker-06-1',
    chapterNumber: 6,
    lessonSlug: 'arrays-and-strings',
    markerSlot: '06.1',
    position: 0,
    title: 'Arrays in 5 minutes | Data Structure',
    youtubeId: 'SlNq09scdWE',
  }),

  // Chapter 07 (1 marker)
  externalOnlyVideoMarker({
    markerSlot: '07.1',
    chapterNumber: 7,
    lessonSlug: 'hashing-and-frequencies',
    sourceSlug: 'hash-tables-introduction',
    position: 0,
    title: 'Hashing & Frequency Counting Walkthrough',
  }),

  // Chapter 09 (1 marker)
  youtubeVideoRecord({
    id: 'video-marker-09-1',
    chapterNumber: 9,
    lessonSlug: 'two-pointers',
    markerSlot: '09.1',
    position: 0,
    title: 'Two Pointers in 7 minutes | LeetCode Pattern',
    youtubeId: 'QzZ7nmouLTI',
  }),

  // Chapter 10 (1 marker)
  youtubeVideoRecord({
    id: 'video-marker-10-1',
    chapterNumber: 10,
    lessonSlug: 'sliding-window',
    markerSlot: '10.1',
    position: 0,
    title: 'Sliding Window in 7 minutes | LeetCode Pattern',
    youtubeId: 'y2d0VHdvfdc',
  }),

  // Chapter 11 (1 marker)
  youtubeVideoRecord({
    id: 'video-marker-11-1',
    chapterNumber: 11,
    lessonSlug: 'prefix-sums',
    markerSlot: '11.1',
    position: 0,
    title: 'Prefix Sum in 4 minutes | LeetCode Pattern',
    youtubeId: 'yuws7YK0Yng',
  }),

  // Chapter 12 (1 marker)
  youtubeVideoRecord({
    id: 'video-marker-12-1',
    chapterNumber: 12,
    lessonSlug: 'kadanes-algorithm',
    markerSlot: '12.1',
    position: 0,
    title: "Kadane's Algorithm in 2 minutes | LeetCode Pattern",
    youtubeId: 'NUWAXbSlsws',
  }),

  // Chapter 13 (1 marker)
  externalOnlyVideoMarker({
    markerSlot: '13.1',
    chapterNumber: 13,
    lessonSlug: 'binary-search',
    sourceSlug: 'binary-search-introduction',
    position: 0,
    title: 'Binary Search & Search on Answer',
  }),

  // Chapter 15 (1 marker)
  externalOnlyVideoMarker({
    markerSlot: '15.1',
    chapterNumber: 15,
    lessonSlug: 'bit-manipulation',
    sourceSlug: 'bit-manipulation-introduction',
    position: 0,
    title: 'Bit Manipulation Essentials',
  }),

  // Chapter 16 (1 marker)
  externalOnlyVideoMarker({
    markerSlot: '16.1',
    chapterNumber: 16,
    lessonSlug: 'matrix-operations',
    sourceSlug: 'matrix-introduction',
    position: 0,
    title: 'Matrix Traversal & Transformations',
  }),

  // Chapter 17 (1 marker)
  youtubeVideoRecord({
    id: 'video-marker-17-1',
    chapterNumber: 17,
    lessonSlug: 'linked-list-fundamentals',
    markerSlot: '17.1',
    position: 0,
    title: 'Linked List in 4 minutes | Data Structure',
    youtubeId: 'FbHf0ii0WDg',
  }),

  // Chapter 18 (1 marker)
  youtubeVideoRecord({
    id: 'video-marker-18-1',
    chapterNumber: 18,
    lessonSlug: 'stack-fundamentals',
    markerSlot: '18.1',
    position: 0,
    title: 'Stack in 7 minutes | Data Structure',
    youtubeId: 'XcaAZ6wNkYM',
  }),

  // Chapter 19 (1 marker)
  youtubeVideoRecord({
    id: 'video-marker-19-1',
    chapterNumber: 19,
    lessonSlug: 'queues-and-monotonic-deque',
    markerSlot: '19.1',
    position: 0,
    title: 'Queue in 8 minutes | Data Structure',
    youtubeId: 'bhWxd9GK0MU',
  }),

  // Chapter 22 (2 markers)
  youtubeVideoRecord({
    id: 'video-marker-22-1',
    chapterNumber: 22,
    lessonSlug: 'binary-tree-traversals',
    markerSlot: '22.1',
    position: 0,
    title: 'Binary Tree in 9 minutes | Data Structure',
    youtubeId: 'p85ohoV6Z4E',
  }),
  youtubeVideoRecord({
    id: 'video-marker-22-2',
    chapterNumber: 22,
    lessonSlug: 'binary-search-trees',
    markerSlot: '22.2',
    position: 0,
    title: 'Binary Search Tree in 6 minutes | Data Structure',
    youtubeId: 'PoJYBTSM0IU',
  }),

  // Chapter 23 (1 marker)
  externalOnlyVideoMarker({
    markerSlot: '23.1',
    chapterNumber: 23,
    lessonSlug: 'tries-prefix-trees',
    sourceSlug: 'tries-introduction',
    position: 0,
    title: 'Tries (Prefix Trees) Walkthrough',
  }),

  // Chapter 24 (1 marker)
  youtubeVideoRecord({
    id: 'video-marker-24-1',
    chapterNumber: 24,
    lessonSlug: 'heaps-and-priority-queues',
    markerSlot: '24.1',
    position: 0,
    title: 'Top K Elements in 6 minutes | LeetCode Pattern',
    youtubeId: '6_v6OoxvMOE',
    rightsStatus: 'verified_related_youtube_embed',
    notes: "AlgoMasterIO's public YouTube heap/priority-queue pattern video.",
  }),

  // Chapter 28 (3 markers: 28.2 and 28.3 share one related player)
  youtubeVideoRecord({
    id: 'video-marker-28-1',
    chapterNumber: 28,
    lessonSlug: 'graph-representations',
    markerSlot: '28.1',
    position: 0,
    title: 'A Gentle Introduction to Graph Data Structure',
    youtubeId: 'xN5VGzK9_FQ',
    durationSeconds: 258,
  }),
  youtubeVideoRecord({
    id: 'video-marker-28-2',
    markerSlot: '28.2',
    chapterNumber: 28,
    lessonSlug: 'graph-dfs-and-bfs',
    position: 0,
    title: 'A Gentle Introduction to Graph Data Structure',
    youtubeId: 'xN5VGzK9_FQ',
    durationSeconds: 258,
    rightsStatus: 'verified_related_youtube_embed',
    notes: 'This overview includes DFS and BFS. The lesson below covers the topic in detail.',
  }),
  youtubeVideoRecord({
    id: 'video-marker-28-3',
    markerSlot: '28.3',
    chapterNumber: 28,
    lessonSlug: 'graph-dfs-and-bfs',
    position: 1,
    title: 'A Gentle Introduction to Graph Data Structure',
    youtubeId: 'xN5VGzK9_FQ',
    durationSeconds: 258,
    rightsStatus: 'verified_related_youtube_embed',
    notes: 'This overview includes DFS and BFS. The lesson below covers the topic in detail.',
  }),

  // Chapter 29 (1 marker)
  youtubeVideoRecord({
    id: 'video-marker-29-1',
    chapterNumber: 29,
    lessonSlug: 'union-find',
    markerSlot: '29.1',
    position: 0,
    title: 'Union Find in 7 Minutes | Data Structure',
    youtubeId: 'K1pAB9_l2bM',
  }),

  // Chapter 43 (3 markers)
  externalOnlyVideoMarker({
    markerSlot: '43.1',
    chapterNumber: 43,
    lessonSlug: 'communicating-your-approach',
    position: 0,
    title: 'Communicating Your Approach in Coding Interviews',
  }),
  externalOnlyVideoMarker({
    markerSlot: '43.2',
    chapterNumber: 43,
    lessonSlug: 'budgeting-interview-time',
    position: 0,
    title: 'Budgeting Your 45-Minute Interview Time',
  }),
  externalOnlyVideoMarker({
    markerSlot: '43.3',
    chapterNumber: 43,
    lessonSlug: 'edge-case-testing-and-dry-runs',
    position: 0,
    title: 'Edge-Case Testing & Systematic Dry Runs',
  }),
];

const SUPPLEMENTAL_VIDEO_RECORDS: readonly DsaLearnMediaRecord[] = [
  youtubeVideoRecord({
    id: 'video-supp-reverse-linked-list',
    chapterNumber: 17,
    lessonSlug: 'fast-and-slow-pointers-and-reversal',
    markerSlot: null,
    position: 0,
    title: 'How to Reverse a Linked List In-Place',
    youtubeId: 'auoTGovuo9A',
    notes: 'Supplemental verified @algomaster-io public YouTube walkthrough.',
  }),
  youtubeVideoRecord({
    id: 'video-supp-fast-slow-pointers',
    chapterNumber: 17,
    lessonSlug: 'fast-and-slow-pointers-and-reversal',
    markerSlot: null,
    position: 1,
    title: 'Fast and Slow Pointers in 6 Minutes | LeetCode Pattern',
    youtubeId: 'b139yf7Ik-E',
    notes: 'Supplemental verified @algomaster-io public YouTube walkthrough.',
  }),
  youtubeVideoRecord({
    id: 'video-supp-monotonic-stack',
    chapterNumber: 18,
    lessonSlug: 'monotonic-stack',
    markerSlot: null,
    position: 0,
    title: 'Monotonic Stack in 6 minutes | LeetCode Pattern',
    youtubeId: 'DtJVwbbicjQ',
    notes: 'Supplemental verified @algomaster-io public YouTube walkthrough.',
  }),
  youtubeVideoRecord({
    id: 'video-supp-level-order-traversal',
    chapterNumber: 22,
    lessonSlug: 'binary-tree-traversals',
    markerSlot: null,
    position: 1,
    title: 'Level Order Traversal of Binary Tree (in 2 minutes)',
    youtubeId: 'rpPWkRijTh0',
    notes: 'Supplemental verified @algomaster-io public YouTube walkthrough.',
  }),
  youtubeVideoRecord({
    id: 'video-supp-15-patterns-welcome',
    chapterNumber: 0,
    lessonSlug: 'course-introduction',
    markerSlot: null,
    position: 0,
    title: 'LeetCode was HARD until I Learned these 15 Patterns',
    youtubeId: 'DjYZk8nrXVY',
    creator: 'Ashish Pratap Singh · AlgoMaster (@ashishps_1)',
    rightsStatus: 'verified_related_youtube_embed',
    notes: 'Course creator walkthrough explaining pattern-based DSA mastery.',
  }),
  youtubeVideoRecord({
    id: 'video-supp-how-to-start-workflow',
    chapterNumber: 1,
    lessonSlug: 'coding-interview-workflow',
    markerSlot: null,
    position: 1,
    title: 'How to Start Leetcode (as a beginner)',
    youtubeId: 'Nx4bvwU0DqE',
    creator: 'Ashish Pratap Singh · AlgoMaster (@ashishps_1)',
    rightsStatus: 'verified_related_youtube_embed',
    notes: 'Course creator guide on structuring interview preparation step by step.',
  }),
  youtubeVideoRecord({
    id: 'video-supp-15-patterns-recognition',
    chapterNumber: 3,
    lessonSlug: 'pattern-recognition',
    markerSlot: null,
    position: 0,
    title: 'LeetCode was HARD until I Learned these 15 Patterns',
    youtubeId: 'DjYZk8nrXVY',
    creator: 'Ashish Pratap Singh · AlgoMaster (@ashishps_1)',
    rightsStatus: 'verified_related_youtube_embed',
    notes: 'Overview of the 15 recurring coding interview patterns covered in Phases 1–7.',
  }),
  youtubeVideoRecord({
    id: 'video-supp-how-to-start-beginner',
    chapterNumber: 5,
    lessonSlug: 'beginner-warmups-io-and-loops',
    markerSlot: null,
    position: 0,
    title: 'How to Start Leetcode (as a beginner)',
    youtubeId: 'Nx4bvwU0DqE',
    creator: 'Ashish Pratap Singh · AlgoMaster (@ashishps_1)',
    rightsStatus: 'verified_related_youtube_embed',
    notes: 'Starter roadmap on sequencing loops, strings, hashing, and recursion.',
  }),
];

const LOCAL_DIAGRAM_RECORDS: readonly DsaLearnMediaRecord[] = DSA_LEARN_DIAGRAMS.map(
  (diagram, index) => {
    const { optional, priority } = resolveChapterPriority(diagram.chapterNumber);
    return {
      id: diagram.id,
      chapterNumber: diagram.chapterNumber,
      lessonSlug: diagram.lessonSlug,
      markerSlot: null,
      parentId: `lesson-${diagram.lessonSlug}`,
      position: index,
      type: 'diagram',
      title: diagram.title,
      optional,
      priority,
      creator: CREATOR_GRADIENT,
      sha256: diagram.sha256,
      bytes: diagram.bytes,
      mimeType: diagram.mimeType,
      rightsStatus: 'original_local_asset',
      storageLocation: 'local_bundle',
      verificationDate: VERIFICATION_DATE,
      availability: 'local_offline_asset',
      offlineEligible: true,
      notes: `${diagram.svgPath} — ${diagram.caption}`,
    };
  }
);

export const DSA_LEARN_MEDIA_MANIFEST: readonly DsaLearnMediaRecord[] = Object.freeze([
  ...REQUIRED_MARKER_VIDEO_RECORDS,
  ...SUPPLEMENTAL_VIDEO_RECORDS,
  ...LOCAL_DIAGRAM_RECORDS,
]);

export function getVideosForLesson(lessonSlug: string): readonly DsaLearnMediaRecord[] {
  return DSA_LEARN_MEDIA_MANIFEST.filter(
    record => record.type === 'video' && record.lessonSlug === lessonSlug
  ).sort((a, b) => a.position - b.position);
}

// Keep both curriculum markers while mounting one player for a shared video.
export function getLessonMediaCards(slug: string) {
  const cards = new Map<string, { media: DsaLearnMediaRecord; slots: string[] }>();
  for (const media of getVideosForLesson(slug)) {
    const key = media.youtubeId ?? media.id;
    const card = cards.get(key) ?? { media, slots: [] };
    if (media.markerSlot) card.slots.push(media.markerSlot);
    cards.set(key, card);
  }
  return [...cards.values()];
}

export function getVideosForChapter(chapterNumber: number): readonly DsaLearnMediaRecord[] {
  return DSA_LEARN_MEDIA_MANIFEST.filter(
    record => record.type === 'video' && record.chapterNumber === chapterNumber
  ).sort((a, b) => {
    if (a.availability === 'playable_embed' && b.availability !== 'playable_embed') return -1;
    if (b.availability === 'playable_embed' && a.availability !== 'playable_embed') return 1;
    return a.position - b.position;
  });
}

export function getVideoForChapter(chapterNumber: number): DsaLearnMediaRecord | undefined {
  return getVideosForChapter(chapterNumber)[0];
}

export function getDiagramsForLesson(lessonSlug: string): readonly DsaLearnMediaRecord[] {
  return DSA_LEARN_MEDIA_MANIFEST.filter(
    record => record.type === 'diagram' && record.lessonSlug === lessonSlug
  ).sort((a, b) => a.position - b.position);
}

export function getMediaForLesson(lessonSlug: string): readonly DsaLearnMediaRecord[] {
  return DSA_LEARN_MEDIA_MANIFEST.filter(record => record.lessonSlug === lessonSlug).sort(
    (a, b) => a.position - b.position
  );
}

export function getAllRequiredVideoMarkers(): readonly DsaLearnMediaRecord[] {
  return DSA_LEARN_MEDIA_MANIFEST.filter(record => record.markerSlot !== null);
}

export interface DsaLearnMediaSummaryCounts {
  totalRecords: number;
  totalVideos: number;
  requiredMarkers: number;
  playableEmbedVideos: number;
  playableMarkerVideos: number;
  supplementalVideos: number;
  externalOnlyVideos: number;
  localDiagrams: number;
  offlineEligibleAssets: number;
  missingGaps: number;
}

export function getMediaSummaryCounts(): DsaLearnMediaSummaryCounts {
  const videos = DSA_LEARN_MEDIA_MANIFEST.filter(r => r.type === 'video');
  const markers = videos.filter(r => r.markerSlot !== null);
  const diagrams = DSA_LEARN_MEDIA_MANIFEST.filter(r => r.type === 'diagram');
  return {
    totalRecords: DSA_LEARN_MEDIA_MANIFEST.length,
    totalVideos: videos.length,
    requiredMarkers: markers.length,
    playableEmbedVideos: videos.filter(r => r.availability === 'playable_embed').length,
    playableMarkerVideos: markers.filter(r => r.availability === 'playable_embed').length,
    supplementalVideos: videos.filter(r => r.markerSlot === null).length,
    externalOnlyVideos: videos.filter(r => r.availability === 'external_link_only').length,
    localDiagrams: diagrams.filter(r => r.availability === 'local_offline_asset').length,
    offlineEligibleAssets: DSA_LEARN_MEDIA_MANIFEST.filter(r => r.offlineEligible).length,
    missingGaps: DSA_LEARN_MEDIA_MANIFEST.filter(r => r.availability === 'missing_gap').length,
  };
}

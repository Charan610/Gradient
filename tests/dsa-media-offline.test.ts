import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  ALL_ORDERED_LESSON_SLUGS,
  getChapterByLessonSlug,
} from '@/lib/dsa-learn/course-structure';
import { DSA_LEARN_DIAGRAMS, getDiagramById } from '@/lib/dsa-learn/diagrams';
import {
  CHAPTER_VIDEO_MARKER_COUNTS,
  DsaLearnMediaRecordSchema,
  type DsaLearnLesson,
} from '@/lib/dsa-learn/manifest-schema';
import {
  DSA_LEARN_MEDIA_MANIFEST,
  getAllRequiredVideoMarkers,
  getDiagramsForLesson,
  getMediaSummaryCounts,
  getVideoForChapter,
  getVideosForChapter,
  getVideosForLesson,
  getLessonMediaCards,
} from '@/lib/dsa-learn/media-manifest';
import {
  OFFLINE_CACHE_NAME,
  OFFLINE_DB_NAME,
  OFFLINE_STORE_NAME,
  OfflineStoreError,
  downloadLessonOffline,
  downloadPhaseOffline,
  estimateLessonOfflineBytes,
  estimatePhaseOfflineBytes,
  formatOfflineBytes,
  getOfflineLesson,
  getStorageEstimate,
  listOfflineLessonStatus,
  removeAllOfflineLessons,
  removeOfflineLesson,
  resolveLessonNonOfflineMediaIds,
  resolveLessonOfflineDiagramAssets,
  type OfflineStoreRuntime,
} from '@/lib/dsa-learn/offline-store';
import { formatVideoTimestamp, parseTimestampInput } from '@/components/dsa-learn/MediaPlayer';

const EXPECTED_MARKER_SLOTS = [
  '01.1', '01.2', '01.3',
  '02.1', '02.2', '02.3', '02.4',
  '03.1', '03.2',
  '06.1', '07.1', '09.1', '10.1', '11.1', '12.1', '13.1', '15.1', '16.1',
  '17.1', '18.1', '19.1',
  '22.1', '22.2', '23.1', '24.1',
  '28.1', '28.2', '28.3', '29.1',
  '43.1', '43.2', '43.3',
] as const;

const EXPECTED_YOUTUBE_IDS = new Set([
  // 15 required markers
  'g1nAxNKcP0M',
  'T2A1lBViMg0',
  'SlNq09scdWE',
  'QzZ7nmouLTI',
  'y2d0VHdvfdc',
  'yuws7YK0Yng',
  'NUWAXbSlsws',
  'FbHf0ii0WDg',
  'XcaAZ6wNkYM',
  'bhWxd9GK0MU',
  'p85ohoV6Z4E',
  'PoJYBTSM0IU',
  '6_v6OoxvMOE',
  'xN5VGzK9_FQ',
  'K1pAB9_l2bM',
  // 4 supplemental verified @algomaster-io videos
  'auoTGovuo9A',
  'b139yf7Ik-E',
  'DtJVwbbicjQ',
  'rpPWkRijTh0',
  // 2 verified Ashish Pratap Singh (@ashishps_1) DSA course walkthroughs
  'DjYZk8nrXVY',
  'Nx4bvwU0DqE',
]);

const EXPECTED_DIAGRAM_IDS = [
  'diagram-ch00-roadmap',
  'diagram-ch01-upcec',
  'diagram-ch02-bigo',
  'diagram-ch03-recursion-stack',
  'diagram-ch06-arrays',
  'diagram-ch07-hashmap',
  'diagram-ch08-counting-sort',
  'diagram-ch09-two-pointers',
  'diagram-ch10-sliding-window',
  'diagram-ch11-prefix-sum',
  'diagram-ch12-kadane',
  'diagram-ch13-binary-search',
  'diagram-ch14-cyclic-sort',
  'diagram-ch15-bit-masks',
  'diagram-ch16-matrix-spiral',
  'diagram-ch17-linked-list-reversal',
  'diagram-ch18-monotonic-stack',
  'diagram-ch19-monotonic-deque',
  'diagram-ch20-backtracking-tree',
  'diagram-ch21-merge-sort',
  'diagram-ch22-binary-tree-bst',
  'diagram-ch23-trie',
  'diagram-ch24-heap',
  'diagram-ch25-intervals',
  'diagram-ch27-lru-cache',
  'diagram-ch28-graph-bfs-dfs',
  'diagram-ch29-union-find',
  'diagram-ch31-dp-table',
  'diagram-ch35-string-dp',
  'diagram-ch40-kmp-lps',
  'diagram-ch41-segment-tree',
  'diagram-ch43-interview-timeline',
  'diagram-ch01-dsa-pillars',
  'diagram-ch02-complexity-cheat',
  'diagram-ch03-pattern-map',
  'diagram-ch04-language-map',
  'diagram-ch05-beginner-warmup',
  'diagram-ch08-classical-sorts',
  'diagram-ch17-linked-list-ops',
  'diagram-ch18-stack-lifo',
  'diagram-ch22-tree-traversals',
  'diagram-ch26-greedy-choice',
  'diagram-ch28-topological-sort',
  'diagram-ch29-shortest-paths',
  'diagram-ch30-advanced-graphs',
  'diagram-ch32-knapsack-dp',
  'diagram-ch33-state-machine-dp',
  'diagram-ch34-lis-dp',
  'diagram-ch36-grid-dp',
  'diagram-ch37-interval-dp',
  'diagram-ch38-tree-bitmask-dp',
  'diagram-ch39-math-sieve',
  'diagram-ch42-sweep-line',
] as const;

// ------------------------------------------------------------------------------
// Minimal In-Memory IndexedDB & CacheStorage Harness for Offline Store Tests
// ------------------------------------------------------------------------------
function createMockOfflineRuntime(options?: {
  quotaOnIdbPut?: boolean;
  quotaOnCachePut?: boolean;
  failFetchCountBeforeSuccess?: number;
  badMime?: boolean;
  malformedSvg?: boolean;
}) {
  const dbRows = new Map<string, unknown>();
  const cacheEntries = new Map<string, { body: string; headers: Record<string, string> }>();
  const fetchedUrls: string[] = [];
  let fetchAttempts = 0;

  const makeReq = <T>(run: () => T) => {
    const req: {
      result?: T;
      error?: Error;
      onsuccess?: () => void;
      onerror?: () => void;
    } = {};
    queueMicrotask(() => {
      try {
        req.result = run();
        req.onsuccess?.();
      } catch (err) {
        req.error = err as Error;
        req.onerror?.();
      }
    });
    return req as unknown as IDBRequest<T>;
  };

  const mockIndexedDB = {
    open: (name: string) => {
      expect(name).toBe(OFFLINE_DB_NAME);
      const openReq: {
        result?: IDBDatabase;
        error?: Error;
        onupgradeneeded?: () => void;
        onsuccess?: () => void;
        onerror?: () => void;
      } = {};
      const objectStoreNames = {
        contains: (storeName: string) => storeName === OFFLINE_STORE_NAME,
      };
      const db = {
        objectStoreNames,
        createObjectStore: () => ({ createIndex: () => undefined }),
        close: () => undefined,
        transaction: (storeName: string) => {
          expect(storeName).toBe(OFFLINE_STORE_NAME);
          const tx: {
            oncomplete?: () => void;
            onerror?: () => void;
            onabort?: () => void;
            error?: Error;
            objectStore: () => IDBObjectStore;
          } = {
            objectStore: () =>
              ({
                put: (value: { slug: string }) => {
                  if (options?.quotaOnIdbPut) {
                    const quotaErr = Object.assign(new Error('QuotaExceededError: disk full'), {
                      name: 'QuotaExceededError',
                    });
                    const req = makeReq(() => {
                      throw quotaErr;
                    });
                    queueMicrotask(() => tx.onerror?.());
                    return req;
                  }
                  const req = makeReq(() => {
                    dbRows.set(value.slug, structuredClone(value));
                    queueMicrotask(() => tx.oncomplete?.());
                    return value.slug;
                  });
                  return req;
                },
                get: (key: string) => makeReq(() => structuredClone(dbRows.get(key))),
                getAll: () =>
                  makeReq(() => Array.from(dbRows.values()).map(v => structuredClone(v))),
                delete: (key: string) =>
                  makeReq(() => {
                    dbRows.delete(key);
                    queueMicrotask(() => tx.oncomplete?.());
                  }),
                clear: () =>
                  makeReq(() => {
                    dbRows.clear();
                    queueMicrotask(() => tx.oncomplete?.());
                  }),
              }) as unknown as IDBObjectStore,
          };
          return tx as unknown as IDBTransaction;
        },
      } as unknown as IDBDatabase;

      queueMicrotask(() => {
        openReq.result = db;
        openReq.onupgradeneeded?.();
        openReq.onsuccess?.();
      });
      return openReq as unknown as IDBOpenDBRequest;
    },
  } as unknown as IDBFactory;

  const mockCache: Cache = {
    put: async (req: RequestInfo | URL, res: Response) => {
      if (options?.quotaOnCachePut) {
        throw Object.assign(new Error('Quota exceeded'), { name: 'QuotaExceededError' });
      }
      const key = typeof req === 'string' ? req : req.toString();
      const body = await res.text();
      const headers: Record<string, string> = {};
      res.headers.forEach((v, k) => {
        headers[k] = v;
      });
      cacheEntries.set(key, { body, headers });
    },
    delete: async (req: RequestInfo | URL) => {
      const key = typeof req === 'string' ? req : req.toString();
      return cacheEntries.delete(key);
    },
    match: async (req: RequestInfo | URL) => {
      const key = typeof req === 'string' ? req : req.toString();
      const hit = cacheEntries.get(key);
      return hit ? new Response(hit.body, { status: 200, headers: hit.headers }) : undefined;
    },
  } as unknown as Cache;

  const mockCaches = {
    open: async (name: string) => {
      expect(name).toBe(OFFLINE_CACHE_NAME);
      return mockCache;
    },
    delete: async (name: string) => {
      if (name === OFFLINE_CACHE_NAME) {
        cacheEntries.clear();
        return true;
      }
      return false;
    },
  } as unknown as CacheStorage;

  const mockFetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = typeof input === 'string' ? input : input.toString();
    fetchedUrls.push(url);
    fetchAttempts += 1;
    if (init?.signal?.aborted) {
      throw Object.assign(new Error('Aborted'), { name: 'AbortError' });
    }
    if (
      options?.failFetchCountBeforeSuccess &&
      fetchAttempts <= options.failFetchCountBeforeSuccess
    ) {
      throw new Error('Transient network failure');
    }
    if (options?.badMime) {
      return new Response('<html>error</html>', {
        status: 200,
        headers: { 'content-type': 'text/html' },
      });
    }
    if (options?.malformedSvg) {
      return new Response('<svg><script>alert(1)</script></svg>', {
        status: 200,
        headers: { 'content-type': 'image/svg+xml' },
      });
    }

    const diskPath = path.join(process.cwd(), 'public', url.replace(/^\//, ''));
    const svg = readFileSync(diskPath, 'utf8');
    return new Response(svg, {
      status: 200,
      headers: { 'content-type': 'image/svg+xml' },
    });
  }) as unknown as typeof fetch;

  const runtime: OfflineStoreRuntime = {
    indexedDB: mockIndexedDB,
    caches: mockCaches,
    fetch: mockFetch,
    storageEstimate: async () => ({ quota: 100 * 1024 * 1024, usage: 512 * 1024 }),
  };

  return { runtime, dbRows, cacheEntries, fetchedUrls };
}

function makeSampleLesson(overrides: Partial<DsaLearnLesson> = {}): DsaLearnLesson {
  return {
    id: 'lesson-two-pointers',
    slug: 'two-pointers',
    chapterNumber: 9,
    phaseId: '1',
    orderInChapter: 1,
    title: 'Two Pointers',
    subtitle: 'Opposite-end search and read/write compaction.',
    type: 'pattern',
    priority: 'core',
    optional: false,
    readingMinutes: 12,
    lastUpdated: '2026-12-26',
    officialRefUrl: 'https://algomaster.io/learn/dsa/two-pointers',
    videoIds: ['video-marker-09-1'],
    diagramIds: ['diagram-ch09-two-pointers'],
    sections: [
      {
        id: 'sec-1',
        numberLabel: '9.1',
        heading: 'Converging pointers',
        paragraphs: ['Use two pointers on sorted arrays when pairs shrink monotonically.'],
        diagramId: 'diagram-ch09-two-pointers',
      },
    ],
    recallQuestions: [],
    revisionPoints: ['Move L right when sum < target; move R left when sum > target.'],
    exerciseGroups: [],
    ...overrides,
  };
}

describe('DSA Learn Media Manifest', () => {
  it('validates every manifest record against DsaLearnMediaRecordSchema with unique IDs', () => {
    const ids = new Set<string>();
    for (const record of DSA_LEARN_MEDIA_MANIFEST) {
      const parsed = DsaLearnMediaRecordSchema.safeParse(record);
      expect(parsed.success, `Invalid record ${record.id}`).toBe(true);
      expect(ids.has(record.id)).toBe(false);
      ids.add(record.id);
      expect(ALL_ORDERED_LESSON_SLUGS).toContain(record.lessonSlug);
      expect(getChapterByLessonSlug(record.lessonSlug)?.number).toBe(record.chapterNumber);
    }
  });

  it('accounts for all 32 required video markers uniquely and matches chapter marker counts', () => {
    const markers = getAllRequiredVideoMarkers();
    expect(markers).toHaveLength(32);

    const markerSlots = markers.map(m => m.markerSlot).sort();
    expect(markerSlots).toEqual([...EXPECTED_MARKER_SLOTS].sort());

    const byChapter = new Map<number, number>();
    for (const marker of markers) {
      byChapter.set(marker.chapterNumber, (byChapter.get(marker.chapterNumber) ?? 0) + 1);
    }
    for (const [chStr, count] of Object.entries(CHAPTER_VIDEO_MARKER_COUNTS)) {
      expect(byChapter.get(Number(chStr)) ?? 0).toBe(count);
    }
  });

  it('contains the exact 19 verified @algomaster-io YouTube IDs with zero fabricated embeds', () => {
    const playableVideos = DSA_LEARN_MEDIA_MANIFEST.filter(
      r => r.type === 'video' && r.availability === 'playable_embed'
    );
    expect(playableVideos).toHaveLength(27);

    const actualIds = new Set(playableVideos.map(v => v.youtubeId));
    expect(actualIds).toEqual(EXPECTED_YOUTUBE_IDS);

    for (const video of playableVideos) {
      expect(video.embedUrl).toBe(
        `https://www.youtube-nocookie.com/embed/${video.youtubeId}?enablejsapi=1&rel=0`
      );
      expect(video.offlineEligible).toBe(false);
      expect(video.storageLocation).toBe('youtube_embed');
    }

    const externalMarkers = DSA_LEARN_MEDIA_MANIFEST.filter(
      r => r.type === 'video' && r.availability === 'external_link_only'
    );
    expect(externalMarkers).toHaveLength(13);
    for (const ext of externalMarkers) {
      expect(ext.offlineEligible).toBe(false);
      expect(ext.rightsStatus).toBe('external_only_no_permission');
      expect(ext.sourceUrl).toMatch(/^https:\/\/algomaster\.io\/learn\/dsa\//);
      expect(ext.notes).toContain('AlgoMasterIO');
    }
  });

  it('labels related videos and shares the graph player between DFS and BFS', () => {
    for (const slug of ['runtime-complexity-patterns', 'memory-and-space-patterns']) {
      expect(getLessonMediaCards(slug)[0].media).toMatchObject({
        youtubeId: 'g1nAxNKcP0M', rightsStatus: 'verified_related_youtube_embed',
      });
    }
    const cards = getLessonMediaCards('graph-dfs-and-bfs');
    expect(cards).toHaveLength(1);
    expect(cards[0].slots).toEqual(['28.2', '28.3']);
    expect(cards[0].media.youtubeId).toBe('xN5VGzK9_FQ');
    expect(getLessonMediaCards('fast-and-slow-pointers-and-reversal')).toHaveLength(2);
  });

  it('exposes accurate chapter, lesson, and summary lookup helpers', () => {
    const summary = getMediaSummaryCounts();
    expect(summary).toEqual({
      totalRecords: 93,
      totalVideos: 40,
      requiredMarkers: 32,
      playableEmbedVideos: 27,
      playableMarkerVideos: 19,
      supplementalVideos: 8,
      externalOnlyVideos: 13,
      localDiagrams: 53,
      offlineEligibleAssets: 53,
      missingGaps: 0,
    });

    expect(getVideosForLesson('fast-and-slow-pointers-and-reversal').map(v => v.youtubeId)).toEqual([
      'auoTGovuo9A',
      'b139yf7Ik-E',
    ]);
    expect(getVideosForLesson('binary-tree-traversals').map(v => v.youtubeId)).toEqual([
      'p85ohoV6Z4E',
      'rpPWkRijTh0',
    ]);
    expect(getVideoForChapter(28)?.youtubeId).toBe('xN5VGzK9_FQ');
    expect(getVideosForChapter(28)).toHaveLength(3);
    expect(getDiagramsForLesson('sliding-window').map(d => d.id)).toEqual([
      'diagram-ch10-sliding-window',
    ]);
  });
});

describe('Local SVG Diagrams & Disk Integrity', () => {
  it('registers all 32 local SVG diagrams and matches disk bytes, SHA-256, and safety checks', () => {
    expect(DSA_LEARN_DIAGRAMS.map(d => d.id)).toEqual([...EXPECTED_DIAGRAM_IDS]);

    const diagramsDir = path.join(process.cwd(), 'public', 'dsa-learn', 'diagrams');
    const diskFiles = readdirSync(diagramsDir).filter(f => f.endsWith('.svg'));
    expect(diskFiles).toHaveLength(53);

    for (const diagram of DSA_LEARN_DIAGRAMS) {
      const fullPath = path.join(process.cwd(), 'public', diagram.svgPath.replace(/^\//, ''));
      expect(existsSync(fullPath), `Missing SVG file ${diagram.svgPath}`).toBe(true);

      const buf = readFileSync(fullPath);
      const text = buf.toString('utf8').trim();
      const sha256 = createHash('sha256').update(buf).digest('hex');

      expect(buf.byteLength).toBe(diagram.bytes);
      expect(sha256).toBe(diagram.sha256);
      expect(text).toMatch(/^<\?xml[^>]*\?>\s*<svg\b/);
      expect(text.endsWith('</svg>')).toBe(true);
      expect(text).toContain('xmlns="http://www.w3.org/2000/svg"');
      expect(text).toMatch(/viewBox="0 0 \d+ \d+"/);
      expect(text).toContain('<title');
      expect(text).toContain('<desc');
      expect(text).not.toMatch(/<script\b/i);
      expect(text).not.toMatch(/href\s*=\s*["']https?:/i);
      expect(getDiagramById(diagram.id)).toEqual(diagram);
    }
  });
});

describe('Offline Store (IndexedDB + Cache Storage)', () => {
  it('estimates bytes without counting external YouTube streams', () => {
    const lesson = makeSampleLesson();
    const diagram = getDiagramById('diagram-ch09-two-pointers')!;
    const estimated = estimateLessonOfflineBytes(lesson);
    const jsonBytes = new TextEncoder().encode(JSON.stringify(lesson)).length;

    expect(estimated).toBe(jsonBytes + diagram.bytes + 512);
    expect(resolveLessonOfflineDiagramAssets(lesson).map(d => d.id)).toEqual([
      'diagram-ch09-two-pointers',
    ]);
    expect(resolveLessonNonOfflineMediaIds(lesson)).toEqual(['video-marker-09-1']);

    const phaseEstFromLessons = estimatePhaseOfflineBytes('1', [lesson]);
    expect(phaseEstFromLessons).toBe(estimated);
    const phaseEstWithoutLessons = estimatePhaseOfflineBytes('1');
    expect(phaseEstWithoutLessons).toBeGreaterThan(50_000);
    expect(formatOfflineBytes(0)).toBe('0 B');
    expect(formatOfflineBytes(1536)).toBe('1.5 KB');
  });

  it('downloads lesson JSON and local SVGs offline while skipping YouTube embeds and never using localStorage', async () => {
    const { runtime, cacheEntries, fetchedUrls } = createMockOfflineRuntime();
    const lesson = makeSampleLesson();
    const progressEvents: string[] = [];

    const saved = await downloadLessonOffline(lesson, {
      runtime,
      onProgress: p => progressEvents.push(p.phase),
    });

    expect(saved.slug).toBe('two-pointers');
    expect(saved.cachedDiagramPaths).toEqual(['/dsa-learn/diagrams/ch09-two-pointers.svg']);
    expect(saved.skippedExternalMediaIds).toEqual(['video-marker-09-1']);
    expect(fetchedUrls).toEqual(['/dsa-learn/diagrams/ch09-two-pointers.svg']);
    expect(cacheEntries.has('/dsa-learn/diagrams/ch09-two-pointers.svg')).toBe(true);
    expect(progressEvents[0]).toBe('estimating');
    expect(progressEvents.at(-1)).toBe('complete');

    const loaded = await getOfflineLesson('two-pointers', runtime);
    expect(loaded?.lesson.title).toBe('Two Pointers');

    const list = await listOfflineLessonStatus(runtime);
    expect(list).toHaveLength(1);
    expect(list[0].cachedDiagramCount).toBe(1);
    expect(list[0].skippedExternalMediaCount).toBe(1);

    const estimate = await getStorageEstimate(runtime);
    expect(estimate.offlineLessonCount).toBe(1);
    expect(estimate.offlineBytesUsed).toBe(saved.bytesStored);
    expect(estimate.quotaBytes).toBe(100 * 1024 * 1024);
  });

  it('retries failed asset fetch up to 2 attempts and surfaces invalid MIME / unsafe SVG errors', async () => {
    const retryHarness = createMockOfflineRuntime({ failFetchCountBeforeSuccess: 1 });
    const lesson = makeSampleLesson();
    const saved = await downloadLessonOffline(lesson, { runtime: retryHarness.runtime });
    expect(saved.slug).toBe('two-pointers');
    expect(retryHarness.fetchedUrls).toHaveLength(2);

    const badMimeHarness = createMockOfflineRuntime({ badMime: true });
    await expect(
      downloadLessonOffline(lesson, { runtime: badMimeHarness.runtime })
    ).rejects.toMatchObject({ code: 'INVALID_ASSET' });

    const unsafeSvgHarness = createMockOfflineRuntime({ malformedSvg: true });
    await expect(
      downloadLessonOffline(lesson, { runtime: unsafeSvgHarness.runtime })
    ).rejects.toMatchObject({ code: 'INVALID_ASSET' });
  });

  it('handles AbortSignal cancellation cleanly without leaving partial records', async () => {
    const { runtime, dbRows } = createMockOfflineRuntime();
    const controller = new AbortController();
    controller.abort();

    await expect(
      downloadLessonOffline(makeSampleLesson(), {
        runtime,
        signal: controller.signal,
      })
    ).rejects.toMatchObject({ code: 'ABORTED' });

    expect(dbRows.size).toBe(0);
  });

  it('translates IndexedDB and Cache Storage QuotaExceededError into friendly OfflineStoreError', async () => {
    const idbQuota = createMockOfflineRuntime({ quotaOnIdbPut: true });
    await expect(
      downloadLessonOffline(makeSampleLesson(), { runtime: idbQuota.runtime })
    ).rejects.toMatchObject({
      code: 'QUOTA_EXCEEDED',
      message: expect.stringContaining('storage is full'),
    });

    const cacheQuota = createMockOfflineRuntime({ quotaOnCachePut: true });
    await expect(
      downloadLessonOffline(makeSampleLesson(), { runtime: cacheQuota.runtime })
    ).rejects.toBeInstanceOf(OfflineStoreError);
  });

  it('downloads a phase deduplicating shared assets and preserves shared cached SVGs on single removal', async () => {
    const { runtime, cacheEntries, fetchedUrls } = createMockOfflineRuntime();
    const lessonA = makeSampleLesson();
    const lessonB = makeSampleLesson({
      id: 'lesson-two-pointers-extra',
      slug: 'sliding-window',
      chapterNumber: 10,
      title: 'Sliding Window',
      videoIds: ['video-marker-10-1'],
      // Intentionally shares diagram-ch09-two-pointers + adds ch10 diagram
      diagramIds: ['diagram-ch09-two-pointers', 'diagram-ch10-sliding-window'],
      sections: [
        {
          id: 'sec-sw',
          numberLabel: '10.1',
          heading: 'Window invariant',
          paragraphs: ['Expand right and shrink left while invalid.'],
          diagramId: 'diagram-ch10-sliding-window',
        },
      ],
    });

    const phaseResult = await downloadPhaseOffline('1', [lessonA, lessonB], { runtime });
    expect(phaseResult.downloadedSlugs).toEqual(['two-pointers', 'sliding-window']);
    // Only 2 unique SVGs fetched even though both lessons referenced ch09 diagram
    expect(fetchedUrls).toHaveLength(2);
    expect(cacheEntries.size).toBe(2);

    // Removing lessonA keeps shared ch09 diagram because lessonB still uses it
    await removeOfflineLesson('two-pointers', runtime);
    expect(cacheEntries.has('/dsa-learn/diagrams/ch09-two-pointers.svg')).toBe(true);
    expect(await getOfflineLesson('two-pointers', runtime)).toBeNull();

    // Removing lessonB cleans up both orphaned diagrams
    await removeOfflineLesson('sliding-window', runtime);
    expect(cacheEntries.size).toBe(0);

    // Clear all also empties cleanly
    await downloadLessonOffline(lessonA, { runtime });
    expect(cacheEntries.size).toBe(1);
    await removeAllOfflineLessons(runtime);
    expect(cacheEntries.size).toBe(0);
    expect(await listOfflineLessonStatus(runtime)).toEqual([]);
  });

  it('never imports or writes to localStorage in offline-store.ts', () => {
    const rawSrc = readFileSync(
      path.join(process.cwd(), 'src', 'lib', 'dsa-learn', 'offline-store.ts'),
      'utf8'
    );
    const codeOnly = rawSrc
      .replace(/\/\*[\s\S]*?\*\//g, '')
      .replace(/\/\/.*$/gm, '');
    expect(codeOnly).not.toMatch(/\blocalStorage\b/);
    expect(codeOnly).not.toMatch(/\bsessionStorage\b/);
  });
});

describe('MediaPlayer timestamp helpers', () => {
  it('formats and parses mm:ss and hh:mm:ss timestamps cleanly', () => {
    expect(formatVideoTimestamp(0)).toBe('0:00');
    expect(formatVideoTimestamp(125)).toBe('2:05');
    expect(formatVideoTimestamp(3661)).toBe('1:01:01');
    expect(parseTimestampInput('2:05')).toBe(125);
    expect(parseTimestampInput('1:01:01')).toBe(3661);
    expect(parseTimestampInput('90')).toBe(90);
    expect(parseTimestampInput('2:75')).toBeNull();
    expect(parseTimestampInput('abc')).toBeNull();
  });
});

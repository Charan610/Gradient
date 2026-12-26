import { getChapterByNumber, getPhaseById } from './course-structure';
import { DSA_LEARN_DIAGRAMS, getDiagramById, getDiagramsForLesson, type DsaLearnDiagramMeta } from './diagrams';
import {
  DSA_LEARN_MANIFEST_VERSION,
  type DsaLearnLesson,
  type DsaPhaseId,
} from './manifest-schema';
import { DSA_LEARN_MEDIA_MANIFEST } from './media-manifest';

// ==============================================================================
// GRADIENT DSA LEARN — EXPLICIT OFFLINE STORAGE MANAGER
// Strictly isolated from `localStorage` and portable study backups.
// Caches ONLY normalized lesson JSON in IndexedDB (`gradient_dsa_offline_v1`)
// and verified local SVG diagrams in Cache Storage (`gradient-dsa-offline-lessons-v1`).
// Never caches YouTube streams, external links, or credentials.
// ==============================================================================

export const OFFLINE_DB_NAME = 'gradient_dsa_offline_v1' as const;
export const OFFLINE_DB_VERSION = 1 as const;
export const OFFLINE_STORE_NAME = 'lessons' as const;
export const OFFLINE_CACHE_NAME = 'gradient-dsa-offline-lessons-v1' as const;

const METADATA_OVERHEAD_BYTES = 512;
const DEFAULT_LESSON_ESTIMATE_BYTES = 12_500;
const MAX_ASSET_FETCH_ATTEMPTS = 2;

export type OfflineStoreErrorCode =
  | 'ABORTED'
  | 'QUOTA_EXCEEDED'
  | 'NETWORK_ERROR'
  | 'INVALID_ASSET'
  | 'STORAGE_UNAVAILABLE';

export class OfflineStoreError extends Error {
  readonly code: OfflineStoreErrorCode;

  constructor(code: OfflineStoreErrorCode, message: string, options?: { cause?: unknown }) {
    super(message, options);
    this.name = 'OfflineStoreError';
    this.code = code;
  }
}

export interface OfflineLessonRecord {
  slug: string;
  chapterNumber: number;
  phaseId: DsaPhaseId;
  title: string;
  lesson: DsaLearnLesson;
  cachedDiagramPaths: string[];
  skippedExternalMediaIds: string[];
  bytesStored: number;
  downloadedAt: string;
  manifestVersion: string;
}

export interface OfflineLessonStatusSummary {
  slug: string;
  chapterNumber: number;
  phaseId: DsaPhaseId;
  title: string;
  bytesStored: number;
  cachedDiagramCount: number;
  skippedExternalMediaCount: number;
  downloadedAt: string;
}

export interface OfflineDownloadProgress {
  phase: 'estimating' | 'fetching_assets' | 'storing' | 'complete';
  completedLessons: number;
  totalLessons: number;
  completedAssets: number;
  totalAssets: number;
  bytesDownloaded: number;
  totalEstimatedBytes: number;
  currentItem: string;
}

export interface OfflinePhaseDownloadResult {
  phaseId: DsaPhaseId;
  downloadedSlugs: string[];
  totalBytesStored: number;
  skippedExternalCount: number;
}

export interface OfflineStorageEstimate {
  supported: boolean;
  quotaBytes: number | null;
  usageBytes: number | null;
  offlineBytesUsed: number;
  offlineLessonCount: number;
  usagePercent: number | null;
}

export interface OfflineStoreRuntime {
  indexedDB?: IDBFactory | null;
  caches?: CacheStorage | null;
  fetch?: typeof fetch;
  storageEstimate?: () => Promise<{ quota?: number; usage?: number }>;
}

export interface OfflineDownloadOptions {
  signal?: AbortSignal;
  onProgress?: (progress: OfflineDownloadProgress) => void;
  runtime?: OfflineStoreRuntime;
}

function getUtf8ByteLength(value: string): number {
  return new TextEncoder().encode(value).length;
}

export function formatOfflineBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  if (bytes < 1024) return `${Math.round(bytes)} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb < 10 ? kb.toFixed(1) : Math.round(kb)} KB`;
  const mb = kb / 1024;
  return `${mb.toFixed(2)} MB`;
}

function isAbortError(error: unknown, signal?: AbortSignal): boolean {
  if (signal?.aborted) return true;
  if (!error || typeof error !== 'object') return false;
  const err = error as { name?: string; code?: string };
  return err.name === 'AbortError' || err.code === 'ABORTED';
}

function isQuotaError(error: unknown): boolean {
  if (!error || typeof error !== 'object') return false;
  const err = error as { name?: string; code?: number; message?: string };
  return (
    err.name === 'QuotaExceededError' ||
    err.name === 'NS_ERROR_DOM_QUOTA_REACHED' ||
    err.code === 22 ||
    err.code === 1014 ||
    (typeof err.message === 'string' && err.message.toLowerCase().includes('quota'))
  );
}

function assertNotAborted(signal?: AbortSignal): void {
  if (signal?.aborted) {
    throw new OfflineStoreError('ABORTED', 'Offline download was cancelled.');
  }
}

function resolveRuntime(runtime?: OfflineStoreRuntime) {
  const idb =
    runtime?.indexedDB !== undefined
      ? runtime.indexedDB
      : typeof globalThis !== 'undefined' && 'indexedDB' in globalThis
        ? globalThis.indexedDB
        : null;
  const cacheStorage =
    runtime?.caches !== undefined
      ? runtime.caches
      : typeof globalThis !== 'undefined' && 'caches' in globalThis
        ? globalThis.caches
        : null;
  const fetchFn =
    runtime?.fetch ??
    (typeof globalThis !== 'undefined' && typeof globalThis.fetch === 'function'
      ? globalThis.fetch.bind(globalThis)
      : undefined);
  const storageEstimateFn =
    runtime?.storageEstimate ??
    (typeof navigator !== 'undefined' && navigator.storage?.estimate
      ? navigator.storage.estimate.bind(navigator.storage)
      : undefined);

  return { idb, cacheStorage, fetchFn, storageEstimateFn };
}

function openOfflineDatabase(idb: IDBFactory | null | undefined): Promise<IDBDatabase> {
  if (!idb) {
    return Promise.reject(
      new OfflineStoreError(
        'STORAGE_UNAVAILABLE',
        'IndexedDB offline storage is unavailable in this browser context.'
      )
    );
  }
  return new Promise((resolve, reject) => {
    let settled = false;
    const req = idb.open(OFFLINE_DB_NAME, OFFLINE_DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(OFFLINE_STORE_NAME)) {
        const store = db.createObjectStore(OFFLINE_STORE_NAME, { keyPath: 'slug' });
        store.createIndex?.('phaseId', 'phaseId', { unique: false });
        store.createIndex?.('chapterNumber', 'chapterNumber', { unique: false });
      }
    };
    req.onsuccess = () => {
      if (settled) return;
      settled = true;
      resolve(req.result);
    };
    req.onerror = () => {
      if (settled) return;
      settled = true;
      const err = req.error;
      if (isQuotaError(err)) {
        reject(
          new OfflineStoreError(
            'QUOTA_EXCEEDED',
            'Device storage quota exceeded while opening offline database.',
            { cause: err }
          )
        );
      } else {
        reject(
          new OfflineStoreError(
            'STORAGE_UNAVAILABLE',
            'Could not open offline lesson storage.',
            { cause: err }
          )
        );
      }
    };
  });
}

function runIdbRequest<T>(
  db: IDBDatabase,
  mode: IDBTransactionMode,
  executor: (store: IDBObjectStore) => IDBRequest<T>
): Promise<T> {
  return new Promise((resolve, reject) => {
    let settled = false;
    const tx = db.transaction(OFFLINE_STORE_NAME, mode);
    const store = tx.objectStore(OFFLINE_STORE_NAME);
    const req = executor(store);
    let resultValue: T;
    let hasResult = false;

    req.onsuccess = () => {
      resultValue = req.result;
      hasResult = true;
      if (mode === 'readonly' && !settled) {
        settled = true;
        resolve(resultValue);
      }
    };
    req.onerror = () => {
      if (settled) return;
      settled = true;
      const err = req.error;
      if (isQuotaError(err)) {
        reject(
          new OfflineStoreError(
            'QUOTA_EXCEEDED',
            'Browser storage is full. Remove older offline lessons or clear browser cache, then try again.',
            { cause: err }
          )
        );
      } else {
        reject(
          new OfflineStoreError(
            'STORAGE_UNAVAILABLE',
            'Offline storage operation failed.',
            { cause: err }
          )
        );
      }
    };
    tx.oncomplete = () => {
      if (!settled && hasResult) {
        settled = true;
        resolve(resultValue);
      } else if (!settled) {
        settled = true;
        resolve(undefined as T);
      }
    };
    tx.onerror = () => {
      if (settled) return;
      settled = true;
      const err = tx.error;
      if (isQuotaError(err)) {
        reject(
          new OfflineStoreError(
            'QUOTA_EXCEEDED',
            'Browser storage is full. Remove older offline lessons or clear browser cache, then try again.',
            { cause: err }
          )
        );
      } else {
        reject(
          new OfflineStoreError(
            'STORAGE_UNAVAILABLE',
            'Offline storage transaction was aborted.',
            { cause: err }
          )
        );
      }
    };
    tx.onabort = () => {
      if (settled) return;
      settled = true;
      const err = tx.error;
      if (isQuotaError(err)) {
        reject(
          new OfflineStoreError(
            'QUOTA_EXCEEDED',
            'Browser storage is full. Remove older offline lessons or clear browser cache, then try again.',
            { cause: err }
          )
        );
      } else {
        reject(
          new OfflineStoreError(
            'STORAGE_UNAVAILABLE',
            'Offline storage transaction aborted.',
            { cause: err }
          )
        );
      }
    };
  });
}

function summarizeRecord(record: OfflineLessonRecord): OfflineLessonStatusSummary {
  return {
    slug: record.slug,
    chapterNumber: record.chapterNumber,
    phaseId: record.phaseId,
    title: record.title,
    bytesStored: record.bytesStored,
    cachedDiagramCount: record.cachedDiagramPaths.length,
    skippedExternalMediaCount: record.skippedExternalMediaIds.length,
    downloadedAt: record.downloadedAt,
  };
}

/**
 * Resolves only offline-eligible (`local_offline_asset`) SVG diagrams linked to a lesson.
 * Never returns YouTube embeds or external origin videos.
 */
export function resolveLessonOfflineDiagramAssets(
  lesson: DsaLearnLesson
): readonly DsaLearnDiagramMeta[] {
  const candidateIds = new Set<string>(lesson.diagramIds);
  for (const section of lesson.sections) {
    if (section.diagramId) candidateIds.add(section.diagramId);
  }
  for (const d of getDiagramsForLesson(lesson.slug)) {
    candidateIds.add(d.id);
  }

  const diagrams: DsaLearnDiagramMeta[] = [];
  for (const id of candidateIds) {
    const diagram = getDiagramById(id);
    if (!diagram) continue;
    const manifestRec = DSA_LEARN_MEDIA_MANIFEST.find(r => r.id === id);
    if (
      manifestRec &&
      manifestRec.offlineEligible &&
      manifestRec.availability === 'local_offline_asset' &&
      manifestRec.storageLocation === 'local_bundle'
    ) {
      diagrams.push(diagram);
    }
  }
  return diagrams;
}

/**
 * Lists non-offline media IDs (YouTube embeds & external links) associated with a lesson
 * so UI & offline manifests accurately report what requires internet access.
 */
export function resolveLessonNonOfflineMediaIds(lesson: DsaLearnLesson): readonly string[] {
  const ids = new Set<string>(lesson.videoIds);
  for (const rec of DSA_LEARN_MEDIA_MANIFEST) {
    if (rec.lessonSlug === lesson.slug && !rec.offlineEligible) {
      ids.add(rec.id);
    }
  }
  // Filter out any accidental diagram IDs, keeping only non-offline records
  return Array.from(ids).filter(id => {
    const rec = DSA_LEARN_MEDIA_MANIFEST.find(r => r.id === id);
    return rec ? !rec.offlineEligible : true;
  });
}

export function estimateLessonOfflineBytes(lesson: DsaLearnLesson): number {
  const lessonJsonBytes = getUtf8ByteLength(JSON.stringify(lesson));
  const diagramBytes = resolveLessonOfflineDiagramAssets(lesson).reduce(
    (sum, diagram) => sum + diagram.bytes,
    0
  );
  return lessonJsonBytes + diagramBytes + METADATA_OVERHEAD_BYTES;
}

export function estimatePhaseOfflineBytes(
  phaseId: DsaPhaseId,
  lessons?: readonly DsaLearnLesson[]
): number {
  if (lessons && lessons.length > 0) {
    const phaseLessons = lessons.filter(l => l.phaseId === phaseId);
    if (phaseLessons.length === 0) return 0;

    let totalLessonBytes = 0;
    const uniqueDiagrams = new Map<string, DsaLearnDiagramMeta>();
    for (const lesson of phaseLessons) {
      totalLessonBytes += getUtf8ByteLength(JSON.stringify(lesson)) + METADATA_OVERHEAD_BYTES;
      for (const diagram of resolveLessonOfflineDiagramAssets(lesson)) {
        uniqueDiagrams.set(diagram.id, diagram);
      }
    }
    const diagramBytes = Array.from(uniqueDiagrams.values()).reduce((sum, d) => sum + d.bytes, 0);
    return totalLessonBytes + diagramBytes;
  }

  const phaseMeta = getPhaseById(phaseId);
  if (!phaseMeta) return 0;
  let lessonCount = 0;
  let diagramBytes = 0;
  const chapterSet = new Set(phaseMeta.chapterNumbers);
  for (const chNum of phaseMeta.chapterNumbers) {
    const chapter = getChapterByNumber(chNum);
    if (chapter) lessonCount += chapter.lessonSlugs.length;
  }
  for (const diagram of DSA_LEARN_DIAGRAMS) {
    if (chapterSet.has(diagram.chapterNumber)) {
      diagramBytes += diagram.bytes;
    }
  }
  return lessonCount * (DEFAULT_LESSON_ESTIMATE_BYTES + METADATA_OVERHEAD_BYTES) + diagramBytes;
}

function isAllowedSvgMime(contentType: string | null): boolean {
  if (!contentType) return true;
  const lower = contentType.toLowerCase();
  return (
    lower.includes('image/svg+xml') ||
    lower.includes('application/xml') ||
    lower.includes('text/xml')
  );
}

function validateSvgText(svgText: string, svgPath: string): void {
  const trimmed = svgText.trim();
  if (!trimmed || (!trimmed.startsWith('<?xml') && !trimmed.startsWith('<svg'))) {
    throw new OfflineStoreError(
      'INVALID_ASSET',
      `Diagram '${svgPath}' did not return valid SVG markup.`
    );
  }
  if (!/<svg\b/i.test(trimmed) || !trimmed.endsWith('</svg>')) {
    throw new OfflineStoreError(
      'INVALID_ASSET',
      `Diagram '${svgPath}' appears truncated or malformed.`
    );
  }
  if (/<script\b/i.test(trimmed) || /javascript:/i.test(trimmed)) {
    throw new OfflineStoreError(
      'INVALID_ASSET',
      `Diagram '${svgPath}' failed safety validation.`
    );
  }
}

async function fetchAndCacheDiagramAsset(
  diagram: DsaLearnDiagramMeta,
  fetchFn: typeof fetch,
  cache: Cache | null,
  signal?: AbortSignal
): Promise<number> {
  if (!diagram.svgPath.startsWith('/dsa-learn/diagrams/') || !diagram.svgPath.endsWith('.svg')) {
    throw new OfflineStoreError(
      'INVALID_ASSET',
      `Refusing to cache non-local asset path '${diagram.svgPath}'.`
    );
  }

  let lastError: unknown;
  for (let attempt = 1; attempt <= MAX_ASSET_FETCH_ATTEMPTS; attempt++) {
    assertNotAborted(signal);
    try {
      const response = await fetchFn(diagram.svgPath, { signal, cache: 'no-cache' });
      assertNotAborted(signal);

      if (!response.ok) {
        throw new OfflineStoreError(
          'NETWORK_ERROR',
          `Failed to download diagram '${diagram.svgPath}' (HTTP ${response.status}).`
        );
      }

      const contentType = response.headers.get('content-type');
      if (!isAllowedSvgMime(contentType)) {
        throw new OfflineStoreError(
          'INVALID_ASSET',
          `Unexpected content-type '${contentType}' for SVG diagram '${diagram.svgPath}'.`
        );
      }

      const svgText = await response.text();
      assertNotAborted(signal);
      validateSvgText(svgText, diagram.svgPath);
      const byteLength = getUtf8ByteLength(svgText);

      if (cache) {
        const cachedResponse = new Response(svgText, {
          status: 200,
          headers: {
            'Content-Type': 'image/svg+xml; charset=utf-8',
            'X-Gradient-Sha256': diagram.sha256,
          },
        });
        try {
          await cache.put(diagram.svgPath, cachedResponse);
        } catch (err) {
          if (isQuotaError(err)) {
            throw new OfflineStoreError(
              'QUOTA_EXCEEDED',
              'Device storage quota exceeded while saving offline diagrams. Remove older lessons and retry.',
              { cause: err }
            );
          }
          throw err;
        }
      }

      return byteLength;
    } catch (error) {
      if (isAbortError(error, signal)) {
        throw new OfflineStoreError('ABORTED', 'Offline download was cancelled.', { cause: error });
      }
      if (error instanceof OfflineStoreError && (error.code === 'QUOTA_EXCEEDED' || error.code === 'INVALID_ASSET')) {
        throw error;
      }
      lastError = error;
    }
  }

  throw new OfflineStoreError(
    'NETWORK_ERROR',
    `Could not download local diagram '${diagram.svgPath}' after ${MAX_ASSET_FETCH_ATTEMPTS} attempts. Check your connection and retry.`,
    { cause: lastError }
  );
}

export async function downloadLessonOffline(
  lesson: DsaLearnLesson,
  options: OfflineDownloadOptions = {}
): Promise<OfflineLessonRecord> {
  const { signal, onProgress, runtime } = options;
  assertNotAborted(signal);

  const { idb, cacheStorage, fetchFn } = resolveRuntime(runtime);
  const diagrams = resolveLessonOfflineDiagramAssets(lesson);
  const skippedExternalMediaIds = Array.from(resolveLessonNonOfflineMediaIds(lesson));
  const totalEstimatedBytes = estimateLessonOfflineBytes(lesson);

  onProgress?.({
    phase: 'estimating',
    completedLessons: 0,
    totalLessons: 1,
    completedAssets: 0,
    totalAssets: diagrams.length,
    bytesDownloaded: 0,
    totalEstimatedBytes,
    currentItem: lesson.title,
  });

  if (diagrams.length > 0 && !fetchFn) {
    throw new OfflineStoreError(
      'NETWORK_ERROR',
      'Fetch API is unavailable to download offline diagram assets.'
    );
  }

  let cache: Cache | null = null;
  if (diagrams.length > 0 && cacheStorage) {
    try {
      cache = await cacheStorage.open(OFFLINE_CACHE_NAME);
    } catch (err) {
      if (isQuotaError(err)) {
        throw new OfflineStoreError(
          'QUOTA_EXCEEDED',
          'Browser storage quota exceeded while opening offline asset cache.',
          { cause: err }
        );
      }
      throw new OfflineStoreError('STORAGE_UNAVAILABLE', 'Could not open offline asset cache.', {
        cause: err,
      });
    }
  }

  let assetBytesTotal = 0;
  const cachedDiagramPaths: string[] = [];

  for (let idx = 0; idx < diagrams.length; idx++) {
    const diagram = diagrams[idx];
    assertNotAborted(signal);
    const bytes = await fetchAndCacheDiagramAsset(diagram, fetchFn!, cache, signal);
    assetBytesTotal += bytes;
    cachedDiagramPaths.push(diagram.svgPath);
    onProgress?.({
      phase: 'fetching_assets',
      completedLessons: 0,
      totalLessons: 1,
      completedAssets: idx + 1,
      totalAssets: diagrams.length,
      bytesDownloaded: assetBytesTotal,
      totalEstimatedBytes,
      currentItem: diagram.title,
    });
  }

  assertNotAborted(signal);
  onProgress?.({
    phase: 'storing',
    completedLessons: 0,
    totalLessons: 1,
    completedAssets: diagrams.length,
    totalAssets: diagrams.length,
    bytesDownloaded: assetBytesTotal,
    totalEstimatedBytes,
    currentItem: lesson.title,
  });

  const lessonJsonBytes = getUtf8ByteLength(JSON.stringify(lesson));
  const record: OfflineLessonRecord = {
    slug: lesson.slug,
    chapterNumber: lesson.chapterNumber,
    phaseId: lesson.phaseId,
    title: lesson.title,
    lesson,
    cachedDiagramPaths,
    skippedExternalMediaIds,
    bytesStored: lessonJsonBytes + assetBytesTotal + METADATA_OVERHEAD_BYTES,
    downloadedAt: new Date().toISOString(),
    manifestVersion: DSA_LEARN_MANIFEST_VERSION,
  };

  const db = await openOfflineDatabase(idb);
  try {
    assertNotAborted(signal);
    await runIdbRequest(db, 'readwrite', store => store.put(record));
  } finally {
    db.close();
  }

  onProgress?.({
    phase: 'complete',
    completedLessons: 1,
    totalLessons: 1,
    completedAssets: diagrams.length,
    totalAssets: diagrams.length,
    bytesDownloaded: record.bytesStored,
    totalEstimatedBytes: record.bytesStored,
    currentItem: lesson.title,
  });

  return record;
}

export async function downloadPhaseOffline(
  phaseId: DsaPhaseId,
  lessons: readonly DsaLearnLesson[],
  options: OfflineDownloadOptions = {}
): Promise<OfflinePhaseDownloadResult> {
  const { signal, onProgress, runtime } = options;
  assertNotAborted(signal);

  const phaseLessons = lessons.filter(lesson => lesson.phaseId === phaseId);
  if (phaseLessons.length === 0) {
    return {
      phaseId,
      downloadedSlugs: [],
      totalBytesStored: 0,
      skippedExternalCount: 0,
    };
  }

  const { idb, cacheStorage, fetchFn } = resolveRuntime(runtime);
  const totalEstimatedBytes = estimatePhaseOfflineBytes(phaseId, phaseLessons);

  // Deduplicate diagrams across the entire phase so shared diagrams are fetched once
  const uniqueDiagrams = new Map<string, DsaLearnDiagramMeta>();
  for (const lesson of phaseLessons) {
    for (const d of resolveLessonOfflineDiagramAssets(lesson)) {
      uniqueDiagrams.set(d.id, d);
    }
  }
  const totalAssets = uniqueDiagrams.size;

  onProgress?.({
    phase: 'estimating',
    completedLessons: 0,
    totalLessons: phaseLessons.length,
    completedAssets: 0,
    totalAssets,
    bytesDownloaded: 0,
    totalEstimatedBytes,
    currentItem: `Phase ${phaseId}`,
  });

  if (totalAssets > 0 && !fetchFn) {
    throw new OfflineStoreError(
      'NETWORK_ERROR',
      'Fetch API is unavailable to download offline diagram assets.'
    );
  }

  let cache: Cache | null = null;
  if (totalAssets > 0 && cacheStorage) {
    try {
      cache = await cacheStorage.open(OFFLINE_CACHE_NAME);
    } catch (err) {
      if (isQuotaError(err)) {
        throw new OfflineStoreError(
          'QUOTA_EXCEEDED',
          'Browser storage quota exceeded while opening offline asset cache.',
          { cause: err }
        );
      }
      throw new OfflineStoreError('STORAGE_UNAVAILABLE', 'Could not open offline asset cache.', {
        cause: err,
      });
    }
  }

  const assetBytesByPath = new Map<string, number>();
  let completedAssets = 0;
  let bytesDownloaded = 0;

  for (const diagram of uniqueDiagrams.values()) {
    assertNotAborted(signal);
    const bytes = await fetchAndCacheDiagramAsset(diagram, fetchFn!, cache, signal);
    assetBytesByPath.set(diagram.svgPath, bytes);
    completedAssets += 1;
    bytesDownloaded += bytes;
    onProgress?.({
      phase: 'fetching_assets',
      completedLessons: 0,
      totalLessons: phaseLessons.length,
      completedAssets,
      totalAssets,
      bytesDownloaded,
      totalEstimatedBytes,
      currentItem: diagram.title,
    });
  }

  assertNotAborted(signal);
  const db = await openOfflineDatabase(idb);
  const downloadedSlugs: string[] = [];
  let totalBytesStored = 0;
  let skippedExternalCount = 0;

  try {
    for (let i = 0; i < phaseLessons.length; i++) {
      assertNotAborted(signal);
      const lesson = phaseLessons[i];
      const lessonDiagrams = resolveLessonOfflineDiagramAssets(lesson);
      const cachedDiagramPaths = lessonDiagrams.map(d => d.svgPath);
      const skippedIds = Array.from(resolveLessonNonOfflineMediaIds(lesson));
      const diagramBytes = lessonDiagrams.reduce(
        (sum, d) => sum + (assetBytesByPath.get(d.svgPath) ?? d.bytes),
        0
      );
      const lessonJsonBytes = getUtf8ByteLength(JSON.stringify(lesson));
      const bytesStored = lessonJsonBytes + diagramBytes + METADATA_OVERHEAD_BYTES;

      const record: OfflineLessonRecord = {
        slug: lesson.slug,
        chapterNumber: lesson.chapterNumber,
        phaseId: lesson.phaseId,
        title: lesson.title,
        lesson,
        cachedDiagramPaths,
        skippedExternalMediaIds: skippedIds,
        bytesStored,
        downloadedAt: new Date().toISOString(),
        manifestVersion: DSA_LEARN_MANIFEST_VERSION,
      };

      await runIdbRequest(db, 'readwrite', store => store.put(record));
      downloadedSlugs.push(lesson.slug);
      totalBytesStored += lessonJsonBytes + METADATA_OVERHEAD_BYTES;
      skippedExternalCount += skippedIds.length;

      onProgress?.({
        phase: 'storing',
        completedLessons: i + 1,
        totalLessons: phaseLessons.length,
        completedAssets,
        totalAssets,
        bytesDownloaded: bytesDownloaded + totalBytesStored,
        totalEstimatedBytes,
        currentItem: lesson.title,
      });
    }
  } finally {
    db.close();
  }

  const finalBytes = bytesDownloaded + totalBytesStored;
  onProgress?.({
    phase: 'complete',
    completedLessons: phaseLessons.length,
    totalLessons: phaseLessons.length,
    completedAssets,
    totalAssets,
    bytesDownloaded: finalBytes,
    totalEstimatedBytes: finalBytes,
    currentItem: `Phase ${phaseId}`,
  });

  return {
    phaseId,
    downloadedSlugs,
    totalBytesStored: finalBytes,
    skippedExternalCount,
  };
}

export async function getOfflineLesson(
  slug: string,
  runtime?: OfflineStoreRuntime
): Promise<OfflineLessonRecord | null> {
  const { idb } = resolveRuntime(runtime);
  if (!idb) return null;
  const db = await openOfflineDatabase(idb);
  try {
    const rec = await runIdbRequest<OfflineLessonRecord | undefined>(db, 'readonly', store =>
      store.get(slug)
    );
    return rec ?? null;
  } finally {
    db.close();
  }
}

export async function listOfflineLessonStatus(
  runtime?: OfflineStoreRuntime
): Promise<OfflineLessonStatusSummary[]> {
  const { idb } = resolveRuntime(runtime);
  if (!idb) return [];
  const db = await openOfflineDatabase(idb);
  try {
    const records = await runIdbRequest<OfflineLessonRecord[]>(db, 'readonly', store =>
      store.getAll()
    );
    return (records ?? [])
      .map(summarizeRecord)
      .sort((a, b) => a.chapterNumber - b.chapterNumber || a.slug.localeCompare(b.slug));
  } finally {
    db.close();
  }
}

export async function removeOfflineLesson(
  slug: string,
  runtime?: OfflineStoreRuntime
): Promise<void> {
  const { idb, cacheStorage } = resolveRuntime(runtime);
  if (!idb) return;
  const db = await openOfflineDatabase(idb);
  let orphanedPaths: string[] = [];
  try {
    const allRecords = await runIdbRequest<OfflineLessonRecord[]>(db, 'readonly', store =>
      store.getAll()
    );
    const target = (allRecords ?? []).find(r => r.slug === slug);
    await runIdbRequest(db, 'readwrite', store => store.delete(slug));

    if (target) {
      const stillReferenced = new Set<string>();
      for (const rec of allRecords ?? []) {
        if (rec.slug === slug) continue;
        for (const p of rec.cachedDiagramPaths) stillReferenced.add(p);
      }
      orphanedPaths = target.cachedDiagramPaths.filter(p => !stillReferenced.has(p));
    }
  } finally {
    db.close();
  }

  if (orphanedPaths.length > 0 && cacheStorage) {
    try {
      const cache = await cacheStorage.open(OFFLINE_CACHE_NAME);
      await Promise.all(orphanedPaths.map(p => cache.delete(p)));
    } catch {
      // Non-fatal cleanup
    }
  }
}

export async function removeAllOfflineLessons(runtime?: OfflineStoreRuntime): Promise<void> {
  const { idb, cacheStorage } = resolveRuntime(runtime);
  if (idb) {
    const db = await openOfflineDatabase(idb);
    try {
      await runIdbRequest(db, 'readwrite', store => store.clear());
    } finally {
      db.close();
    }
  }
  if (cacheStorage) {
    try {
      await cacheStorage.delete(OFFLINE_CACHE_NAME);
    } catch {
      // Ignore if cache does not exist
    }
  }
}

export async function getStorageEstimate(
  runtime?: OfflineStoreRuntime
): Promise<OfflineStorageEstimate> {
  const { idb, storageEstimateFn } = resolveRuntime(runtime);
  let offlineBytesUsed = 0;
  let offlineLessonCount = 0;

  if (idb) {
    try {
      const summaries = await listOfflineLessonStatus(runtime);
      offlineLessonCount = summaries.length;
      offlineBytesUsed = summaries.reduce((sum, item) => sum + item.bytesStored, 0);
    } catch {
      // Keep zeroed offline metrics if DB cannot be opened
    }
  }

  if (!storageEstimateFn) {
    return {
      supported: Boolean(idb),
      quotaBytes: null,
      usageBytes: null,
      offlineBytesUsed,
      offlineLessonCount,
      usagePercent: null,
    };
  }

  try {
    const estimate = await storageEstimateFn();
    const quotaBytes = typeof estimate.quota === 'number' ? estimate.quota : null;
    const usageBytes = typeof estimate.usage === 'number' ? estimate.usage : null;
    const usagePercent =
      quotaBytes && quotaBytes > 0 && usageBytes !== null
        ? Math.min(100, Math.round((usageBytes / quotaBytes) * 1000) / 10)
        : null;
    return {
      supported: true,
      quotaBytes,
      usageBytes,
      offlineBytesUsed,
      offlineLessonCount,
      usagePercent,
    };
  } catch {
    return {
      supported: Boolean(idb),
      quotaBytes: null,
      usageBytes: null,
      offlineBytesUsed,
      offlineLessonCount,
      usagePercent: null,
    };
  }
}

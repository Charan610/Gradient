'use client';

import { lessonIndex, loadLesson } from '@/lib/dsa-learn/load-lesson';
import { getDiagramById } from '@/lib/dsa-learn/diagrams';
import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Download,
  HardDrive,
  RefreshCw,
  Trash2,
  WifiOff,
  XCircle,
} from 'lucide-react';
import { getPhaseById } from '@/lib/dsa-learn/course-structure';
import type { DsaLearnLesson } from '@/lib/dsa-learn/manifest-schema';
import {
  OfflineStoreError,
  downloadLessonOffline,
  downloadPhaseOffline,
  estimateLessonOfflineBytes,
  formatOfflineBytes,
  getStorageEstimate,
  listOfflineLessonStatus,
  removeAllOfflineLessons,
  removeOfflineLesson,
  type OfflineDownloadProgress,
  type OfflineLessonStatusSummary,
  type OfflineStorageEstimate,
} from '@/lib/dsa-learn/offline-store';
import styles from './OfflineControls.module.scss';

async function prepareOfflineReader() {
  if (!('serviceWorker' in navigator)) throw new Error('Offline reload requires a secure browser context.');
  await navigator.serviceWorker.register('/app/subjects/dsa/offline.js', { scope: '/app/subjects/dsa/learn' });
  await navigator.serviceWorker.ready;
}

export interface OfflineControlsProps {
  currentLesson: DsaLearnLesson;
  phaseLessons?: readonly DsaLearnLesson[];
  onOfflineStatusChange?: () => void;
  defaultOpen?: boolean;
}

export function OfflineControls({
  currentLesson,
  phaseLessons,
  onOfflineStatusChange,
  defaultOpen = false,
}: OfflineControlsProps) {
  const panelId = useId();
  const abortControllerRef = useRef<AbortController | null>(null);
  const lastActionRef = useRef<'lesson' | 'phase' | null>(null);

  const [isOpen, setIsOpen] = useState(defaultOpen);
  const [isOnline, setIsOnline] = useState(true);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState<OfflineDownloadProgress | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [cachedLessons, setCachedLessons] = useState<OfflineLessonStatusSummary[]>([]);
  const [storageEstimate, setStorageEstimate] = useState<OfflineStorageEstimate | null>(null);
  const [confirmClearAll, setConfirmClearAll] = useState(false);

  const refreshStatus = useCallback(async () => {
    try {
      const [list, estimate] = await Promise.all([
        listOfflineLessonStatus(),
        getStorageEstimate(),
      ]);
      setCachedLessons(list);
      setStorageEstimate(estimate);
    } catch {
      // Ignore storage probe failures in restricted environments
    }
  }, []);

  useEffect(() => {
    void refreshStatus();
  }, [refreshStatus]);

  useEffect(() => {
    if (typeof navigator !== 'undefined') {
      setIsOnline(navigator.onLine);
    }
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      abortControllerRef.current?.abort();
    };
  }, []);

  const currentPhaseMeta = useMemo(
    () => getPhaseById(currentLesson.phaseId),
    [currentLesson.phaseId]
  );

  const currentLessonCached = useMemo(
    () => cachedLessons.find(item => item.slug === currentLesson.slug) ?? null,
    [cachedLessons, currentLesson.slug]
  );

  const lessonEstimateBytes = useMemo(
    () => estimateLessonOfflineBytes(currentLesson),
    [currentLesson]
  );

  const phaseEntries = useMemo(() => lessonIndex.filter(l => l.phaseId === currentLesson.phaseId), [currentLesson.phaseId]);
  const phaseEstimateBytes = useMemo(() => {
    const diagrams = new Set(phaseEntries.flatMap(l => l.diagramIds));
    return phaseEntries.reduce((sum,l) => sum + l.bytes, 0) +
      [...diagrams].reduce((sum,id) => sum + (getDiagramById(id)?.bytes ?? 0), 0);
  }, [phaseEntries]);

  const handleDownloadLesson = useCallback(async () => {
    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;
    lastActionRef.current = 'lesson';
    setBusy(true);
    setErrorMessage(null);
    setStatusMessage(null);
    setConfirmClearAll(false);

    try {
      await prepareOfflineReader();
      const saved = await downloadLessonOffline(currentLesson, {
        signal: controller.signal,
        onProgress: p => setProgress(p),
      });
      await refreshStatus();
      onOfflineStatusChange?.();
      setStatusMessage(
        `Saved "${saved.title}" offline (${formatOfflineBytes(saved.bytesStored)}).`
      );
    } catch (error) {
      if (controller.signal.aborted || (error instanceof OfflineStoreError && error.code === 'ABORTED')) {
        setStatusMessage('Offline download cancelled.');
      } else {
        setErrorMessage(
          error instanceof Error
            ? error.message
            : 'Could not save lesson offline. Please check network and storage space.'
        );
      }
    } finally {
      setBusy(false);
      abortControllerRef.current = null;
    }
  }, [currentLesson, onOfflineStatusChange, refreshStatus]);

  const handleDownloadPhase = useCallback(async () => {
    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;
    lastActionRef.current = 'phase';
    setBusy(true);
    setErrorMessage(null);
    setStatusMessage(null);
    setConfirmClearAll(false);

    try {
      await prepareOfflineReader();
      const effectivePhaseLessons = phaseLessons ?? await Promise.all(
        phaseEntries.map(entry => loadLesson(entry.slug, controller.signal))
      );
      const result = await downloadPhaseOffline(currentLesson.phaseId, effectivePhaseLessons, {
        signal: controller.signal,
        onProgress: p => setProgress(p),
      });
      await refreshStatus();
      onOfflineStatusChange?.();
      setStatusMessage(
        `Saved ${result.downloadedSlugs.length} lessons in ${currentPhaseMeta?.label ?? `Phase ${currentLesson.phaseId}`} (${formatOfflineBytes(result.totalBytesStored)}).`
      );
    } catch (error) {
      if (controller.signal.aborted || (error instanceof OfflineStoreError && error.code === 'ABORTED')) {
        setStatusMessage('Phase offline download cancelled.');
      } else {
        setErrorMessage(
          error instanceof Error
            ? error.message
            : 'Could not cache phase offline. Please retry.'
        );
      }
    } finally {
      setBusy(false);
      abortControllerRef.current = null;
    }
  }, [
    currentLesson.phaseId,
    currentPhaseMeta?.label,
    phaseEntries, phaseLessons,
    onOfflineStatusChange,
    refreshStatus,
  ]);

  const handleCancel = useCallback(() => {
    abortControllerRef.current?.abort();
  }, []);

  const handleRetry = useCallback(() => {
    if (lastActionRef.current === 'phase') {
      void handleDownloadPhase();
    } else {
      void handleDownloadLesson();
    }
  }, [handleDownloadLesson, handleDownloadPhase]);

  const handleRemoveLesson = useCallback(
    async (slug: string) => {
      setErrorMessage(null);
      await removeOfflineLesson(slug);
      await refreshStatus();
      onOfflineStatusChange?.();
      setStatusMessage(`Removed "${slug}" from offline storage.`);
    },
    [onOfflineStatusChange, refreshStatus]
  );

  const handleRemoveAll = useCallback(async () => {
    setErrorMessage(null);
    await removeAllOfflineLessons();
    setConfirmClearAll(false);
    await refreshStatus();
    onOfflineStatusChange?.();
    setStatusMessage('Cleared all cached offline DSA lessons.');
  }, [onOfflineStatusChange, refreshStatus]);

  const progressPct = useMemo(() => {
    if (!progress || progress.totalEstimatedBytes <= 0) return 0;
    return Math.min(
      100,
      Math.round((progress.bytesDownloaded / progress.totalEstimatedBytes) * 100)
    );
  }, [progress]);

  return (
    <aside className={styles.panel} aria-label="Offline reading controls">
      {!isOnline && (
        <div className={styles.offlineBanner} role="status">
          <WifiOff size={16} aria-hidden="true" />
          <span>
            You are offline. Cached lesson text, code, worked traces, and local SVG diagrams remain
            available; embedded YouTube videos require internet.
          </span>
        </div>
      )}

      <div className={styles.summaryBar}>
        <div className={styles.summaryInfo}>
          <HardDrive size={17} aria-hidden="true" />
          <div>
            <div className={styles.summaryTitle}>
              {currentLessonCached
                ? `Cached offline (${formatOfflineBytes(currentLessonCached.bytesStored)})`
                : 'Available for offline download'}
            </div>
            <div className={styles.honestyBadge}>
              Text, code, traces &amp; local SVG diagrams cached offline · Embedded YouTube videos
              require internet
            </div>
          </div>
        </div>

        <button
          type="button"
          className={styles.drawerToggle}
          aria-expanded={isOpen}
          aria-controls={panelId}
          onClick={() => setIsOpen(prev => !prev)}
        >
          <span>Offline storage ({cachedLessons.length})</span>
          {isOpen ? <ChevronUp size={16} aria-hidden="true" /> : <ChevronDown size={16} aria-hidden="true" />}
        </button>
      </div>

      {isOpen && (
        <div id={panelId} className={styles.drawerBody}>
          <div className={styles.storageMeter}>
            <span>
              <strong>Offline cache used:</strong>{' '}
              {formatOfflineBytes(storageEstimate?.offlineBytesUsed ?? 0)} across{' '}
              {cachedLessons.length} {cachedLessons.length === 1 ? 'lesson' : 'lessons'}
            </span>
            {storageEstimate?.quotaBytes !== null && storageEstimate?.quotaBytes !== undefined && (
              <span className={styles.quotaDetail}>
                Device quota: {formatOfflineBytes(storageEstimate.usageBytes ?? 0)} /{' '}
                {formatOfflineBytes(storageEstimate.quotaBytes)} (
                {storageEstimate.usagePercent ?? 0}%)
              </span>
            )}
          </div>

          <div className={styles.actionsGrid}>
            <div className={styles.actionCard}>
              <div>
                <h4>This Lesson</h4>
                <p>
                  {currentLesson.title} · ~{formatOfflineBytes(lessonEstimateBytes)}
                </p>
              </div>
              <div className={styles.btnGroup}>
                {currentLessonCached ? (
                  <>
                    <span className={styles.cachedPill}>
                      <CheckCircle2 size={14} aria-hidden="true" />
                      Cached
                    </span>
                    <button
                      type="button"
                      className="buttonSecondary"
                      disabled={busy}
                      onClick={() => void handleRemoveLesson(currentLesson.slug)}
                    >
                      <Trash2 size={15} aria-hidden="true" />
                      Remove
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    className="buttonPrimary"
                    disabled={busy}
                    onClick={() => void handleDownloadLesson()}
                  >
                    <Download size={15} aria-hidden="true" />
                    Save lesson offline
                  </button>
                )}
              </div>
            </div>

            <div className={styles.actionCard}>
              <div>
                <h4>{currentPhaseMeta?.label ?? `Phase ${currentLesson.phaseId}`}</h4>
                <p>
                  {phaseEntries.length}{' '}
                  {phaseEntries.length === 1 ? 'lesson' : 'lessons'} · ~
                  {formatOfflineBytes(phaseEstimateBytes)}
                </p>
              </div>
              <div className={styles.btnGroup}>
                <button
                  type="button"
                  className="buttonSecondary"
                  disabled={busy}
                  onClick={() => void handleDownloadPhase()}
                >
                  <Download size={15} aria-hidden="true" />
                  Download phase
                </button>
              </div>
            </div>
          </div>

          {busy && progress && (
            <div className={styles.progressBox} aria-live="polite">
              <div className={styles.progressRow}>
                <span>
                  Caching {progress.currentItem} ({progress.completedAssets}/{progress.totalAssets}{' '}
                  diagrams)
                </span>
                <span>{progressPct}%</span>
              </div>
              <progress max={100} value={progressPct} />
              <button type="button" className="buttonTertiary" onClick={handleCancel}>
                <XCircle size={15} aria-hidden="true" />
                Cancel download
              </button>
            </div>
          )}

          {errorMessage && (
            <div className={styles.errorBox} role="alert">
              <AlertCircle size={16} aria-hidden="true" />
              <span>{errorMessage}</span>
              <button type="button" className="buttonSecondary" onClick={handleRetry}>
                <RefreshCw size={14} aria-hidden="true" />
                Retry
              </button>
            </div>
          )}

          {statusMessage && !errorMessage && (
            <p className={styles.statusNote} role="status" aria-live="polite">
              {statusMessage}
            </p>
          )}

          {cachedLessons.length > 0 && (
            <div className={styles.cachedListSection}>
              <div className={styles.cachedListHeader}>
                <span>Cached offline lessons ({cachedLessons.length})</span>
                {!confirmClearAll ? (
                  <button
                    type="button"
                    className="buttonTertiary"
                    disabled={busy}
                    onClick={() => setConfirmClearAll(true)}
                  >
                    Clear all
                  </button>
                ) : (
                  <div className={styles.confirmRow}>
                    <span>Remove all {cachedLessons.length} lessons?</span>
                    <button
                      type="button"
                      className="buttonSecondary"
                      onClick={() => setConfirmClearAll(false)}
                    >
                      Keep
                    </button>
                    <button
                      type="button"
                      className="buttonPrimary"
                      onClick={() => void handleRemoveAll()}
                    >
                      Confirm clear
                    </button>
                  </div>
                )}
              </div>

              <ul className={styles.cachedList}>
                {cachedLessons.map(item => (
                  <li key={item.slug} className={styles.cachedItem}>
                    <div>
                      <strong>{item.title}</strong>
                      <span>
                        Ch {String(item.chapterNumber).padStart(2, '0')} ·{' '}
                        {formatOfflineBytes(item.bytesStored)} · {item.cachedDiagramCount} SVG
                        {item.cachedDiagramCount === 1 ? '' : 's'}
                      </span>
                    </div>
                    <button
                      type="button"
                      className={styles.removeItemBtn}
                      aria-label={`Remove offline copy of ${item.title}`}
                      disabled={busy}
                      onClick={() => void handleRemoveLesson(item.slug)}
                    >
                      <Trash2 size={15} aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </aside>
  );
}

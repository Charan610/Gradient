'use client';

import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Bookmark,
  BookmarkPlus,
  Captions,
  ExternalLink,
  Play,
  RotateCcw,
  Trash2,
  WifiOff,
} from 'lucide-react';
import type { DsaLearnVideoBookmarkV2 } from '@/lib/db/types';
import type { DsaLearnMediaRecord } from '@/lib/dsa-learn/manifest-schema';
import styles from './MediaPlayer.module.scss';

export interface MediaPlayerProps {
  media: DsaLearnMediaRecord;
  markerSlots?: string[];
  initialSeconds?: number;
  bookmarks?: readonly DsaLearnVideoBookmarkV2[];
  onSavePosition?: (videoId: string, seconds: number) => void;
  onAddBookmark?: (bookmark: DsaLearnVideoBookmarkV2) => void;
  onRemoveBookmark?: (bookmarkId: string) => void;
  fallbackAnchorId?: string;
}

const SPEED_OPTIONS = [0.75, 1, 1.25, 1.5, 2] as const;

export function formatVideoTimestamp(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  if (hrs > 0) {
    return `${hrs}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

export function parseTimestampInput(raw: string): number | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const clampSec = (val: number) =>
    Number.isSafeInteger(val) && val >= 0 && val <= 86400 ? val : null;
  if (/^\d+$/.test(trimmed)) {
    return clampSec(Number(trimmed));
  }
  const parts = trimmed.split(':').map(p => p.trim());
  if (parts.length === 2 && parts.every(p => /^\d+$/.test(p))) {
    const mins = Number(parts[0]);
    const secs = Number(parts[1]);
    if (secs < 60) return clampSec(mins * 60 + secs);
  }
  if (parts.length === 3 && parts.every(p => /^\d+$/.test(p))) {
    const hrs = Number(parts[0]);
    const mins = Number(parts[1]);
    const secs = Number(parts[2]);
    if (mins < 60 && secs < 60) return clampSec(hrs * 3600 + mins * 60 + secs);
  }
  return null;
}

export function MediaPlayer({
  media,
  markerSlots,
  initialSeconds = 0,
  bookmarks: controlledBookmarks,
  onSavePosition,
  onAddBookmark,
  onRemoveBookmark,
  fallbackAnchorId = 'lesson-content',
}: MediaPlayerProps) {
  const headingId = useId();
  const timestampInputId = useId();
  const bookmarkLabelId = useId();
  const iframeRef = useRef<HTMLIFrameElement>(null);

  const lastSaved = useRef(initialSeconds);
  const [isOnline, setIsOnline] = useState(true);
  const [fallbackActive, setFallbackActive] = useState(false);
  const [playbackRate, setPlaybackRate] = useState<number>(1);
  const [currentSeconds, setCurrentSeconds] = useState<number>(Math.max(0, Math.floor(initialSeconds)));
  const [mountStartSeconds, setMountStartSeconds] = useState<number>(Math.max(0, Math.floor(initialSeconds)));
  const [timestampDraft, setTimestampDraft] = useState<string>(() =>
    formatVideoTimestamp(Math.max(0, Math.floor(initialSeconds)))
  );
  const [bookmarkLabel, setBookmarkLabel] = useState('');
  const [bookmarkError, setBookmarkError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [localBookmarks, setLocalBookmarks] = useState<DsaLearnVideoBookmarkV2[]>([]);

  const visibleBookmarks = useMemo(() => {
    const source = controlledBookmarks ?? localBookmarks;
    return source
      .filter(b => b.videoId === media.id)
      .slice()
      .sort((a, b) => a.seconds - b.seconds);
  }, [controlledBookmarks, localBookmarks, media.id]);

  useEffect(() => {
    const nextSec = Math.max(0, Math.floor(initialSeconds));
    setCurrentSeconds(nextSec);
    setMountStartSeconds(nextSec);
    setTimestampDraft(formatVideoTimestamp(nextSec));
  }, [initialSeconds, media.id]);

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
    };
  }, []);

  useEffect(() => {
    if (media.availability !== 'playable_embed' || !media.youtubeId) return;
    const handleMessage = (event: MessageEvent) => {
      if (
        event.origin !== 'https://www.youtube-nocookie.com' &&
        event.origin !== 'https://www.youtube.com'
      ) {
        return;
      }
      if (event.source !== iframeRef.current?.contentWindow || typeof event.data !== 'string') return;
      try {
        const parsed = JSON.parse(event.data) as {
          event?: string;
          info?: { currentTime?: number; playbackRate?: number };
        };
        if (parsed.event === 'onError') setFallbackActive(true);
        if (parsed.event === 'infoDelivery' && parsed.info) {
          if (typeof parsed.info.currentTime === 'number' && Number.isFinite(parsed.info.currentTime)) {
            const sec = Math.floor(parsed.info.currentTime);
            if (Math.abs(sec - lastSaved.current) >= 10 && sec > 0) {
              lastSaved.current = sec;
              onSavePosition?.(media.id, sec);
            }
            setCurrentSeconds(sec);
            setTimestampDraft(formatVideoTimestamp(sec));
          }
          if (typeof parsed.info.playbackRate === 'number' && Number.isFinite(parsed.info.playbackRate)) {
            setPlaybackRate(parsed.info.playbackRate);
          }
        }
      } catch {
        // Ignore unrelated postMessage frames
      }
    };
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [media.availability, media.youtubeId, media.id, onSavePosition]);

  const sendYouTubeCommand = useCallback((func: string, args: unknown[] = []) => {
    const win = iframeRef.current?.contentWindow;
    if (!win) return;
    win.postMessage(JSON.stringify({ event: 'command', func, args }), 'https://www.youtube-nocookie.com');
  }, []);

  const handleIframeLoad = useCallback(() => {
    const win = iframeRef.current?.contentWindow;
    if (!win) return;
    // YouTube can play without sending API events. Silence must never unmount the player.
    win.postMessage(JSON.stringify({ event: 'listening', id: media.id }), 'https://www.youtube-nocookie.com');
  }, [media.id]);

  const handleRateChange = useCallback(
    (rate: number) => {
      setPlaybackRate(rate);
      sendYouTubeCommand('setPlaybackRate', [rate]);
      setStatusMessage(`Playback speed set to ${rate}x.`);
    },
    [sendYouTubeCommand]
  );

  const handleSeekTo = useCallback(
    (seconds: number) => {
      const clamped = Math.max(0, Math.floor(seconds));
      setCurrentSeconds(clamped);
      setTimestampDraft(formatVideoTimestamp(clamped));
      sendYouTubeCommand('seekTo', [clamped, true]);
      sendYouTubeCommand('playVideo', []);
      onSavePosition?.(media.id, clamped);
      setStatusMessage(`Jumped to ${formatVideoTimestamp(clamped)}.`);
    },
    [media.id, onSavePosition, sendYouTubeCommand]
  );

  const handleSaveResume = useCallback(() => {
    const parsed = parseTimestampInput(timestampDraft);
    const sec = parsed ?? currentSeconds;
    setCurrentSeconds(sec);
    onSavePosition?.(media.id, sec);
    setStatusMessage(`Saved resume position at ${formatVideoTimestamp(sec)}.`);
  }, [currentSeconds, media.id, onSavePosition, timestampDraft]);

  const handleCreateBookmark = useCallback(
    (event: React.FormEvent) => {
      event.preventDefault();
      setBookmarkError(null);
      const seconds = parseTimestampInput(timestampDraft);
      if (seconds === null) {
        setBookmarkError('Enter a valid timestamp such as 1:30 or 90.');
        return;
      }
      const label = bookmarkLabel.trim() || `Checkpoint at ${formatVideoTimestamp(seconds)}`;
      const bookmark: DsaLearnVideoBookmarkV2 = {
        id: `vb_${media.id}_${seconds}_${Date.now()}`,
        lessonSlug: media.lessonSlug,
        videoId: media.id,
        seconds,
        label,
        createdAt: new Date().toISOString(),
      };
      if (onAddBookmark) {
        onAddBookmark(bookmark);
      } else {
        setLocalBookmarks(prev => [...prev, bookmark]);
      }
      setBookmarkLabel('');
      setStatusMessage(`Bookmarked "${label}" at ${formatVideoTimestamp(seconds)}.`);
    },
    [bookmarkLabel, media.id, media.lessonSlug, onAddBookmark, timestampDraft]
  );

  const handleDeleteBookmark = useCallback(
    (bookmarkId: string) => {
      if (onRemoveBookmark) {
        onRemoveBookmark(bookmarkId);
      } else {
        setLocalBookmarks(prev => prev.filter(item => item.id !== bookmarkId));
      }
    },
    [onRemoveBookmark]
  );

  const embedUrl = useMemo(() => {
    if (media.availability !== 'playable_embed' || !media.youtubeId) return null;
    const base = `https://www.youtube-nocookie.com/embed/${media.youtubeId}?enablejsapi=1&rel=0&modestbranding=1`;
    return mountStartSeconds > 0 ? `${base}&start=${mountStartSeconds}` : base;
  }, [media.availability, media.youtubeId, mountStartSeconds]);

  const safeSourceUrl =
    media.sourceUrl && /^https:\/\//i.test(media.sourceUrl) ? media.sourceUrl : null;

  // --------------------------------------------------------------------------
  // EXTERNAL-ONLY RESOURCE CARD (Honest attribution; clean theater companion)
  // --------------------------------------------------------------------------
  if (media.availability === 'external_link_only') {
    return (
      <section className={styles.card} aria-labelledby={headingId}>
        <div className={styles.headerRow}>
          <div className={styles.badges}>
            {media.markerSlot && <span className={styles.markerBadge}>{markerSlots && markerSlots.length > 1
              ? 'Markers ' + markerSlots.join(' & ')
              : 'Marker ' + media.markerSlot}</span>}
            <span className={styles.externalBadge}>AlgoMaster Official Lesson</span>
            {media.optional && <span className={styles.optionalBadge}>Optional</span>}
          </div>
          <span className={styles.creator}>{media.creator}</span>
        </div>

        <h3 id={headingId} className={styles.title}>
          {media.title}
        </h3>

        <div className={styles.companionStage}>
          <div className={styles.companionIcon} aria-hidden="true">
            <Play size={22} />
          </div>
          <p className={styles.companionHeadline}>
            Official module on AlgoMaster.io
          </p>
          <p className={styles.companionSub}>
            {media.notes ??
              'Open the official AlgoMaster.io module in a new tab, or continue right below with our illustrated diagrams, worked trace, interactive lab, and exercises.'}
          </p>
          <div className={styles.actionRow}>
            {safeSourceUrl && (
              <a
                className="buttonPrimary"
                href={safeSourceUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                Open lesson on AlgoMaster.io
                <ExternalLink size={15} aria-hidden="true" />
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            )}
            <a className="buttonSecondary" href={`#${fallbackAnchorId}`}>
              Read lesson &amp; diagrams ↓
            </a>
          </div>
        </div>
      </section>
    );
  }

  // --------------------------------------------------------------------------
  // PLAYABLE PRIVACY-ENHANCED YOUTUBE EMBED + OFFLINE RESILIENCE
  // --------------------------------------------------------------------------
  return (
    <section className={styles.card} aria-labelledby={headingId}>
      <div className={styles.headerRow}>
        <div className={styles.badges}>
          {media.markerSlot ? (
            <span className={styles.markerBadge}>{markerSlots && markerSlots.length > 1
              ? 'Markers ' + markerSlots.join(' & ')
              : 'Marker ' + media.markerSlot}</span>
          ) : (
            <span className={styles.supplementalBadge}>Supplemental Walkthrough</span>
          )}
          {media.rightsStatus === 'verified_related_youtube_embed' && (
            <span className={styles.supplementalBadge}>Related video</span>
          )}
          <span className={styles.networkBadge}>Requires internet · Not cached offline</span>
          {media.durationSeconds && (
            <span className={styles.durationBadge}>
              {formatVideoTimestamp(media.durationSeconds)}
            </span>
          )}
        </div>
        <span className={styles.creator}>{media.creator}</span>
      </div>

      <h3 id={headingId} className={styles.title}>
        {media.title}
      </h3>

      {media.rightsStatus === 'verified_related_youtube_embed' && media.notes && (
        <p className={styles.externalCopy}>{media.notes}</p>
      )}
      {!isOnline || fallbackActive || !embedUrl ? (
        <div className={styles.resilienceBox} role="region" aria-label="Video stream fallback">
          <div className={styles.resilienceTitle}>
            {!isOnline ? <WifiOff size={18} aria-hidden="true" /> : <AlertTriangle size={18} aria-hidden="true" />}
            <strong>
              {!isOnline
                ? 'Offline — embedded YouTube video requires internet'
                : 'Embedded player paused — reading remains unblocked'}
            </strong>
          </div>
          <p className={styles.resilienceText}>
            YouTube video streams are never saved offline. Your lesson explanations, worked traces,
            code examples, and local SVG diagrams below work normally offline.
          </p>
          <div className={styles.actionRow}>
            {safeSourceUrl && (
              <a
                className="buttonSecondary"
                href={safeSourceUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                Watch on YouTube
                <ExternalLink size={15} aria-hidden="true" />
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            )}
            <a className="buttonTertiary" href={`#${fallbackAnchorId}`}>
              Jump to lesson content ↓
            </a>
            {isOnline && embedUrl && (
              <button
                type="button"
                className="buttonSecondary"
                onClick={() => setFallbackActive(false)}
              >
                <RotateCcw size={15} aria-hidden="true" />
                Reload embedded player
              </button>
            )}
          </div>
        </div>
      ) : (
        <>
          <div className={styles.playerFrame}>
            <iframe
              ref={iframeRef}
              src={embedUrl}
              title={media.title}
              loading="lazy"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              referrerPolicy="strict-origin-when-cross-origin"
              onLoad={handleIframeLoad}
              onError={() => setFallbackActive(true)}
            />
          </div>

          <div className={styles.controlsBar}>
            <div className={styles.speedGroup} role="group" aria-label="Playback speed">
              <span className={styles.controlLabel}>Speed</span>
              {SPEED_OPTIONS.map(rate => (
                <button
                  key={rate}
                  type="button"
                  className={styles.speedBtn}
                  aria-pressed={playbackRate === rate}
                  onClick={() => handleRateChange(rate)}
                >
                  {rate}x
                </button>
              ))}
            </div>

            <div className={styles.resumeGroup}>
              {currentSeconds > 0 && (
                <button
                  type="button"
                  className={styles.resumeBtn}
                  onClick={() => handleSeekTo(currentSeconds)}
                >
                  <Play size={14} aria-hidden="true" />
                  Resume at {formatVideoTimestamp(currentSeconds)}
                </button>
              )}
              <button
                type="button"
                className={styles.fallbackToggle}
                onClick={() => setFallbackActive(true)}
              >
                Offline / player blocked?
              </button>
            </div>
          </div>
        </>
      )}

      <div className={styles.captionsDisclosure}>
        <Captions size={15} aria-hidden="true" />
        <span>
          Captions &amp; transcript fallback: toggle CC inside the YouTube player, or follow the
          complete written walkthrough and local diagrams below.
        </span>
      </div>

      <div className={styles.bookmarksPanel}>
        <form className={styles.bookmarkForm} onSubmit={handleCreateBookmark}>
          <div className={styles.inputField}>
            <label htmlFor={timestampInputId}>Timestamp (mm:ss)</label>
            <input
              id={timestampInputId}
              type="text"
              inputMode="numeric"
              value={timestampDraft}
              onChange={e => setTimestampDraft(e.target.value)}
              placeholder="1:30"
            />
          </div>
          <div className={`${styles.inputField} ${styles.labelField}`}>
            <label htmlFor={bookmarkLabelId}>Bookmark note</label>
            <input
              id={bookmarkLabelId}
              type="text"
              value={bookmarkLabel}
              onChange={e => setBookmarkLabel(e.target.value)}
              placeholder="e.g. Invariant proof or dry-run trace"
            />
          </div>
          <div className={styles.bookmarkActions}>
            <button type="submit" className="buttonSecondary">
              <BookmarkPlus size={15} aria-hidden="true" />
              Add bookmark
            </button>
            <button type="button" className="buttonTertiary" onClick={handleSaveResume}>
              Save position
            </button>
          </div>
        </form>

        {bookmarkError && (
          <p className={styles.errorText} role="alert">
            {bookmarkError}
          </p>
        )}
        {statusMessage && (
          <p className={styles.statusText} role="status" aria-live="polite">
            {statusMessage}
          </p>
        )}

        {visibleBookmarks.length > 0 && (
          <ul className={styles.bookmarkList} aria-label="Saved video timestamps">
            {visibleBookmarks.map(bm => (
              <li key={bm.id} className={styles.bookmarkItem}>
                <button
                  type="button"
                  className={styles.bookmarkJump}
                  onClick={() => handleSeekTo(bm.seconds)}
                >
                  <Bookmark size={14} aria-hidden="true" />
                  <span className={styles.bookmarkTime}>{formatVideoTimestamp(bm.seconds)}</span>
                  <span className={styles.bookmarkText}>{bm.label}</span>
                </button>
                <button
                  type="button"
                  className={styles.bookmarkRemove}
                  aria-label={`Remove bookmark ${bm.label}`}
                  onClick={() => handleDeleteBookmark(bm.id)}
                >
                  <Trash2 size={14} aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

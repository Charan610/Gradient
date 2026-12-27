'use client';

import { useEffect, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import type { DsaCodeLanguage, DsaLanguageRefresherTrack } from '@/lib/dsa-learn/manifest-schema';
import { renderInlineRichText } from './inlineRichText';
import styles from './LanguageRefresherPanel.module.scss';

export interface LanguageRefresherPanelProps {
  tracks: readonly DsaLanguageRefresherTrack[];
  activeLanguage: DsaCodeLanguage;
  onSelectLanguage: (lang: DsaCodeLanguage) => void | Promise<void>;
}

export function LanguageRefresherPanel({
  tracks,
  activeLanguage,
  onSelectLanguage,
}: LanguageRefresherPanelProps) {
  const initial = tracks.find(t => t.id === activeLanguage)?.id ?? tracks[0]?.id ?? 'java';
  const [viewedLang, setViewedLang] = useState<DsaCodeLanguage>(initial);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (tracks.some(t => t.id === activeLanguage)) {
      setViewedLang(activeLanguage);
    }
  }, [activeLanguage, tracks]);

  const activeTrack = tracks.find(t => t.id === viewedLang) ?? tracks[0];
  if (!activeTrack) return null;

  const isSavedPrimary = activeTrack.id === activeLanguage;

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(activeTrack.code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard unavailable in restricted contexts
    }
  };

  return (
    <section className={styles.panel} aria-label="Language Refresher Track Selector">
      <div className={styles.topRow}>
        <div>
          <h3>Choose Your Single Interview Language Track</h3>
          <p className="muted" style={{ fontSize: 13.5 }}>
            Pick the ONE language you will interview in. New learners default to Java; C++ and prior preferences stay preserved.
          </p>
        </div>
      </div>

      <div className={styles.tabs} role="tablist" aria-label="Programming language refresher options">
        {tracks.map(track => (
          <button
            key={track.id}
            type="button"
            role="tab"
            className={styles.tabBtn}
            aria-selected={viewedLang === track.id}
            onClick={() => setViewedLang(track.id)}
          >
            {track.label}
            {track.id === activeLanguage ? ' (Active)' : ''}
          </button>
        ))}
      </div>

      <p style={{ fontSize: 14.5, lineHeight: 1.55, color: 'var(--ink-secondary)' }}>
        {renderInlineRichText(activeTrack.summary)}
      </p>

      <div className={styles.grid}>
        <div className={styles.card}>
          <h4>Key Collections &amp; Standard Library Idioms</h4>
          <ul>
            {activeTrack.collectionsCheatSheet.map((item, idx) => (
              <li key={idx}>{renderInlineRichText(item)}</li>
            ))}
          </ul>
        </div>
        <div className={styles.card}>
          <h4>Common Interview Pitfalls in {activeTrack.label}</h4>
          <ul>
            {activeTrack.syntaxNotes.map((item, idx) => (
              <li key={idx}>{renderInlineRichText(item)}</li>
            ))}
          </ul>
        </div>
      </div>

      <div className={styles.codeWrap}>
        <div className={styles.codeHead}>
          <span>{activeTrack.label} Interview Starter &amp; Collections Example · {renderInlineRichText(activeTrack.complexityNote)}</span>
          <button type="button" className="buttonSecondary" onClick={() => void copyCode()}>
            {copied ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
            {copied ? 'Copied' : 'Copy snippet'}
          </button>
        </div>
        <pre className={styles.pre}>
          <code>{activeTrack.code}</code>
        </pre>
      </div>

      <div className={styles.saveRow}>
        <button
          type="button"
          className="buttonPrimary"
          disabled={isSavedPrimary}
          onClick={() => void onSelectLanguage(activeTrack.id)}
        >
          {isSavedPrimary
            ? `${activeTrack.label} is your active DSA Learn language`
            : `Set ${activeTrack.label} as my DSA Learn language`}
        </button>
        {isSavedPrimary && (
          <span className={styles.savedNote}>Saved to workspace profile &amp; default code tabs.</span>
        )}
      </div>
    </section>
  );
}

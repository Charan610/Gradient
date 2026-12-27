'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { getDiagramById } from '@/lib/dsa-learn/diagrams';
import {
  formatOfflineBytes,
  getOfflineLesson,
  listOfflineLessonStatus,
  OFFLINE_CACHE_NAME,
  type OfflineLessonRecord,
  type OfflineLessonStatusSummary,
} from '@/lib/dsa-learn/offline-store';

export function DsaOfflineFallbackReader({ pathname }: { pathname: string }) {
  const prefix = '/app/subjects/dsa/learn/';
  const initialSlug = pathname.startsWith(prefix)
    ? pathname.slice(prefix.length).replace(/\/+$/, '')
    : '';

  const [savedList, setSavedList] = useState<OfflineLessonStatusSummary[]>([]);
  const [selectedSlug, setSelectedSlug] = useState(initialSlug);
  const [record, setRecord] = useState<OfflineLessonRecord | null>(null);
  const [diagramUrls, setDiagramUrls] = useState<Record<string, string>>({});
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let active = true;
    const revocations: string[] = [];

    async function loadOfflineData() {
      try {
        const list = await listOfflineLessonStatus();
        if (!active) return;
        setSavedList(list);

        const targetSlug =
          selectedSlug ||
          (list.length > 0 ? list[0].slug : '');
        const rec = targetSlug ? await getOfflineLesson(targetSlug) : null;
        if (!active) return;
        setRecord(rec);

        if (rec && rec.cachedDiagramPaths.length > 0 && typeof caches !== 'undefined') {
          const cache = await caches.open(OFFLINE_CACHE_NAME);
          const nextUrls: Record<string, string> = {};
          for (const path of rec.cachedDiagramPaths) {
            const match = await cache.match(path);
            if (match) {
              const svgText = await match.text();
              const blobUrl = URL.createObjectURL(
                new Blob([svgText], { type: 'image/svg+xml;charset=utf-8' })
              );
              revocations.push(blobUrl);
              nextUrls[path] = blobUrl;
            }
          }
          if (active) setDiagramUrls(nextUrls);
        }
      } catch {
        // IndexedDB/Cache unavailable
      } finally {
        if (active) setLoaded(true);
      }
    }

    void loadOfflineData();
    return () => {
      active = false;
      for (const u of revocations) URL.revokeObjectURL(u);
    };
  }, [selectedSlug]);

  if (!loaded || (savedList.length === 0 && !record)) {
    return null;
  }

  const lesson = record?.lesson;

  return (
    <section
      aria-label="Offline downloaded DSA library (read-only)"
      style={{
        marginTop: 24,
        paddingTop: 20,
        borderTop: '1px solid var(--hairline)',
        textAlign: 'left',
        display: 'flex',
        flexDirection: 'column',
        gap: 14,
      }}
    >
      <div
        style={{
          padding: '10px 14px',
          borderRadius: 10,
          background: 'var(--surface-soft)',
          fontSize: 13.5,
          lineHeight: 1.5,
        }}
      >
        <strong>Offline Read-Only Library</strong> — Workspace sign-in verification requires an
        internet connection, so personal notes, stars, and progress updates wait until you reconnect.
        Downloaded lesson text, code, traces, and local SVG diagrams remain readable below.
      </div>

      {savedList.length > 0 && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {savedList.map(item => (
            <button
              key={item.slug}
              type="button"
              className={item.slug === lesson?.slug ? 'buttonPrimary' : 'buttonSecondary'}
              onClick={() => setSelectedSlug(item.slug)}
            >
              {item.title} ({formatOfflineBytes(item.bytesStored)})
            </button>
          ))}
        </div>
      )}

      {lesson ? (
        <article style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <header>
            <h2 style={{ fontSize: 21, fontWeight: 800 }}>{lesson.title}</h2>
            <p style={{ color: 'var(--ink-secondary)', marginTop: 4 }}>{lesson.subtitle}</p>
          </header>

          {lesson.sections.map(sec => {
            const diagMeta = sec.diagramId ? getDiagramById(sec.diagramId) : undefined;
            const blobSrc = diagMeta ? diagramUrls[diagMeta.svgPath] : undefined;
            return (
              <section
                key={sec.id}
                style={{
                  padding: 14,
                  borderRadius: 12,
                  border: '1px solid var(--hairline-subtle)',
                  background: 'var(--canvas)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 8,
                }}
              >
                <h3 style={{ fontSize: 16.5, fontWeight: 700 }}>
                  {sec.numberLabel} {sec.heading}
                </h3>
                {sec.paragraphs.map((p, idx) => (
                  <p key={idx} style={{ fontSize: 14.5, lineHeight: 1.6 }}>
                    {p}
                  </p>
                ))}
                {sec.bullets && sec.bullets.length > 0 && (
                  <ul style={{ paddingLeft: 18, fontSize: 14, lineHeight: 1.55 }}>
                    {sec.bullets.map((b, i) => (
                      <li key={i}>{b}</li>
                    ))}
                  </ul>
                )}
                {diagMeta && (
                  <figure>
                    {blobSrc ? (
                      <img
                        src={blobSrc}
                        alt={diagMeta.alt}
                        style={{ maxWidth: '100%', height: 'auto', borderRadius: 10 }}
                      />
                    ) : null}
                    <figcaption style={{ fontSize: 12.5, color: 'var(--muted)', marginTop: 4 }}>
                      {diagMeta.caption}
                    </figcaption>
                  </figure>
                )}
                {sec.workedTrace && (
                  <div style={{ fontSize: 13.5 }}>
                    <strong>{sec.workedTrace.title}</strong> ({sec.workedTrace.input})
                    <ol style={{ paddingLeft: 18, marginTop: 4 }}>
                      {sec.workedTrace.steps.map(st => (
                        <li key={st.step}>
                          <code>{st.state}</code> — {st.note}
                        </li>
                      ))}
                    </ol>
                  </div>
                )}
                {sec.codeBlocks &&
                  Object.entries(sec.codeBlocks).map(([lang, block]) =>
                    block ? (
                      <details key={lang}>
                        <summary style={{ cursor: 'pointer', fontWeight: 600, fontSize: 13.5 }}>
                          {lang.toUpperCase()} reference code
                        </summary>
                        <pre style={{ overflowX: 'auto', fontSize: 12.5, padding: 10 }}>
                          <code>{block.code}</code>
                        </pre>
                      </details>
                    ) : null
                  )}
              </section>
            );
          })}

          {lesson.revisionPoints.length > 0 && (
            <section>
              <h3 style={{ fontSize: 16, fontWeight: 700 }}>Revision Points</h3>
              <ul style={{ paddingLeft: 18, fontSize: 14 }}>
                {lesson.revisionPoints.map((pt, i) => (
                  <li key={i}>{pt}</li>
                ))}
              </ul>
            </section>
          )}
        </article>
      ) : (
        <p style={{ fontSize: 14, color: 'var(--ink-secondary)' }}>
          The lesson at <code>{initialSlug || pathname}</code> has not been saved for offline reading.
          Select a downloaded lesson above or reconnect to open it.{' '}
          <Link href="/app/subjects/dsa/learn" style={{ textDecoration: 'underline' }}>
            Return to DSA Learn
          </Link>
        </p>
      )}
    </section>
  );
}

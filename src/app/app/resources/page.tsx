'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, ExternalLink, Flag, Search } from 'lucide-react';
import libraryStyles from '@/components/courses/Courses.module.scss';
import { useStudyLibrary } from '@/components/courses/useStudyLibrary';
import { AppShell } from '@/components/layout/AppShell';
import { ReactiveSurface } from '@/components/ui/ReactiveSurface';
import {
  getAllModulesEnriched,
  getAllResourcesEnriched,
  getEnrichedResourceById,
  type EnrichedModule,
  type EnrichedResource,
} from '@/lib/curriculum/catalog-enriched';
import { LEARNING_DAYS } from '@/lib/db/curriculum-data';
import styles from './Resources.module.scss';

type TrackFilterId =
  | 'all'
  | 'java'
  | 'cpp'
  | 'dsa'
  | 'sql-dbms'
  | 'git-tooling'
  | 'cs-core'
  | 'backend'
  | 'career';

const TRACK_FILTERS: ReadonlyArray<{ id: TrackFilterId; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'java', label: 'Java' },
  { id: 'cpp', label: 'C++' },
  { id: 'dsa', label: 'DSA' },
  { id: 'sql-dbms', label: 'SQL & DBMS' },
  { id: 'git-tooling', label: 'Git & Tooling' },
  { id: 'cs-core', label: 'CS Core' },
  { id: 'backend', label: 'Backend' },
  { id: 'career', label: 'Interview & Career' },
];

function matchesTrackFilter(res: EnrichedResource, track: TrackFilterId): boolean {
  if (track === 'all') return true;
  const hay = `${res.id} ${res.title} ${res.provider}`.toLowerCase();
  switch (track) {
    case 'java':
      return (
        (res.track === 'programming' || res.track === 'backend') &&
        (hay.includes('java') || hay.includes('spring') || hay.includes('oracle') || hay.includes('dev.java'))
      );
    case 'cpp':
      return (
        res.track === 'programming' &&
        (hay.includes('cpp') || hay.includes('c++') || hay.includes('learncpp') || hay.includes('usaco') || hay.includes('cs50'))
      );
    case 'dsa':
      return res.track === 'dsa';
    case 'sql-dbms':
      return res.track === 'sql-dbms';
    case 'git-tooling':
      return res.track === 'developer-tools';
    case 'cs-core':
      return res.track === 'os' || res.track === 'networks' || res.track === 'design';
    case 'backend':
      return (
        res.track === 'backend' ||
        res.track === 'frontend' ||
        res.track === 'testing' ||
        res.track === 'deployment' ||
        res.track === 'projects' ||
        res.track === 'advanced-ai'
      );
    case 'career':
      return res.track === 'career';
  }
}

function getAccessBadge(res: EnrichedResource): { label: string; isFallback: boolean } {
  if (res.isMixedOrUnconfirmed || res.fallbackResourceIds.length > 0 || res.isFreeFallback) {
    if (res.isFreeFallback) {
      return { label: 'Free official', isFallback: false };
    }
    return { label: 'Free fallback provided', isFallback: true };
  }
  if (res.access === 'free_sheet_paid_extras') {
    return { label: 'Free sheet', isFallback: false };
  }
  if (res.access === 'free_text_paid_extras') {
    return { label: 'Free reference', isFallback: false };
  }
  return { label: 'Free official', isFallback: false };
}

export default function ResourcesPage() {
  const [query, setQuery] = useState('');
  const [trackFilter, setTrackFilter] = useState<TrackFilterId>('all');
  const [kindFilter, setKindFilter] = useState('all');
  const [showFallbacks, setShowFallbacks] = useState(false);
  const [reportedIds, setReportedIds] = useState<Record<string, boolean>>({});

  const { activeSequence, loading, error } = useStudyLibrary();
  const active =
    !loading && !error
      ? LEARNING_DAYS.find(day => day.sequence_index === activeSequence)
      : undefined;

  const allEnrichedResources = useMemo(() => getAllResourcesEnriched(), []);
  const catalogResources = useMemo(
    () =>
      showFallbacks
        ? allEnrichedResources
        : allEnrichedResources.filter(r => !r.isFreeFallback),
    [allEnrichedResources, showFallbacks]
  );

  const resourceToModules = useMemo(() => {
    const map = new Map<string, EnrichedModule[]>();
    for (const mod of getAllModulesEnriched()) {
      const ids = new Set([
        ...mod.primaryResourceIds,
        ...mod.alternativeResourceIds,
        ...mod.fallbackResourceIds,
      ]);
      for (const rid of ids) {
        const list = map.get(rid) ?? [];
        list.push(mod);
        map.set(rid, list);
      }
    }
    return map;
  }, []);

  const kinds = useMemo(
    () => [...new Set(catalogResources.map(r => r.kind))].sort(),
    [catalogResources]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return catalogResources.filter(r => {
      if (!matchesTrackFilter(r, trackFilter)) return false;
      if (kindFilter !== 'all' && r.kind !== kindFilter) return false;
      if (!q) return true;
      return `${r.title} ${r.provider} ${r.track} ${r.kind} ${r.id} ${r.accessNote}`
        .toLowerCase()
        .includes(q);
    });
  }, [catalogResources, trackFilter, kindFilter, query]);

  const resetFilters = () => {
    setQuery('');
    setTrackFilter('all');
    setKindFilter('all');
  };

  return (
    <AppShell>
      <header className={libraryStyles.heading}>
        <div>
          <span className={libraryStyles.eyebrow}>VERIFIED REFERENCE SHELF · 238 RESOURCES</span>
          <h1>Good sources. Less searching.</h1>
          <p className={styles.subtitle}>
            Every link is audited for free access or paired with verified zero-login official
            fallbacks (Dev.java, LearnCpp, PostgreSQL, OSTEP, MIT CAPD, SQLBolt, PGExercises).
          </p>
        </div>
        <Link href="/app/subjects" className="buttonSecondary">
          Browse modules & tracks
          <ArrowRight size={15} aria-hidden="true" />
        </Link>
      </header>

      <ReactiveSurface className={styles.orientation} label="How to use your resources">
        <div>
          <span className={libraryStyles.eyebrow}>A REFERENCE, NOT ANOTHER TO-DO LIST</span>
          <h2>
            Read with a question.
            <br />
            Leave with something you can build.
          </h2>
          <p>
            Start from your active module’s primary resource. Read the assigned section, close the
            tab, and implement or recall independently.
          </p>
          {active && (
            <Link
              className="buttonSecondary"
              href={`/app/learn/${active.phase_id}/${active.id}`}
            >
              Return to Day {String(active.sequence_index).padStart(2, '0')} ↗
            </Link>
          )}
        </div>
        <ol>
          <li>
            <span>01</span>
            <div>
              <strong>Use verified free sources</strong>
              <p>Every mixed or login-gated link has a free official fallback attached.</p>
            </div>
          </li>
          <li>
            <span>02</span>
            <div>
              <strong>Turn reading into practice</strong>
              <p>Write a minimal implementation from memory before checking hints.</p>
            </div>
          </li>
          <li>
            <span>03</span>
            <div>
              <strong>Log progress explicitly</strong>
              <p>Opening an external link never marks a module or problem complete.</p>
            </div>
          </li>
        </ol>
      </ReactiveSurface>

      <div className={styles.honestNotice}>
        <strong>Honest progress tracking:</strong> Opening external resources opens a reference tab
        only — it never marks modules, lessons, or problems completed. Log completion explicitly
        inside the module or practice view.
      </div>

      <div className={styles.filterBar} role="group" aria-label="Filter resources by track">
        {TRACK_FILTERS.map(tf => (
          <button
            key={tf.id}
            type="button"
            className={styles.filterPill}
            aria-pressed={trackFilter === tf.id}
            onClick={() => setTrackFilter(tf.id)}
          >
            {tf.label}
          </button>
        ))}
      </div>

      <div className={styles.controls}>
        <label className={styles.providerFilter}>
          Kind
          <select
            aria-label="Filter by resource kind"
            value={kindFilter}
            onChange={event => setKindFilter(event.target.value)}
          >
            <option value="all">All kinds</option>
            {kinds.map(kind => (
              <option key={kind} value={kind}>
                {kind.replace(/_/g, ' ')}
              </option>
            ))}
          </select>
        </label>

        <label className={libraryStyles.trackToggle}>
          <input
            type="checkbox"
            checked={showFallbacks}
            onChange={e => setShowFallbacks(e.target.checked)}
          />
          <span>
            Include standalone verified fallback entries ({allEnrichedResources.length} total)
          </span>
        </label>
      </div>

      {error && (
        <p role="status">
          Your saved lesson could not be loaded. You can still browse every resource.
        </p>
      )}

      <div className={styles.searchBar}>
        <Search size={16} color="var(--muted)" aria-hidden="true" />
        <input
          type="text"
          aria-label="Search learning resources"
          placeholder="Search 238 resources by title, provider, track, or topic…"
          value={query}
          onChange={e => setQuery(e.target.value)}
          className={styles.input}
        />
        <span aria-live="polite" className={styles.countMono}>
          {filtered.length} of {catalogResources.length}
        </span>
      </div>

      {filtered.length === 0 && (
        <div className={libraryStyles.empty}>
          <h2>No matching resources</h2>
          <p>Try another track, kind, or search query, or clear all filters.</p>
          <button type="button" className="buttonSecondary" onClick={resetFilters}>
            Clear filters
          </button>
        </div>
      )}

      <div className={styles.resourceGrid}>
        {filtered.map(r => {
          const badge = getAccessBadge(r);
          const connectedModules = resourceToModules.get(r.id) ?? [];
          const fallbacks = r.fallbackResourceIds
            .map(id => getEnrichedResourceById(id))
            .filter((item): item is EnrichedResource => Boolean(item));

          return (
            <article key={r.id} className={styles.card} aria-labelledby={`res-title-${r.id}`}>
              <div className={styles.cardHeader}>
                <span className={styles.codeBadge}>{r.track}</span>
                <span className={styles.provider}>
                  {r.provider} · {r.kind.replace(/_/g, ' ')}
                </span>
              </div>

              <h2 id={`res-title-${r.id}`} className={styles.resourceTitle}>
                {r.title}
              </h2>

              <div className={styles.tags}>
                <span
                  className={`${styles.accessBadge} ${
                    badge.isFallback ? styles.accessFallback : ''
                  }`}
                >
                  {badge.label}
                </span>
                {r.estimatedMinutes && <span>~{r.estimatedMinutes}m</span>}
                <span>{r.difficulty}</span>
              </div>

              <p className={styles.notes}>{r.accessNote}</p>

              {fallbacks.length > 0 && (
                <div className={styles.fallbackBox}>
                  <strong>Verified free fallback{fallbacks.length > 1 ? 's' : ''}:</strong>
                  {fallbacks.map(fb => (
                    <a key={fb.id} href={fb.url} target="_blank" rel="noopener noreferrer">
                      <span>{fb.title}</span>
                      <ExternalLink size={12} aria-hidden="true" />
                    </a>
                  ))}
                </div>
              )}

              {connectedModules.length > 0 && (
                <div className={styles.connectsBox}>
                  <span>Connects to:</span>
                  {connectedModules.slice(0, 3).map(mod => (
                    <Link
                      key={mod.id}
                      href={`/app/learn/module/${mod.id}`}
                      className={styles.moduleLink}
                    >
                      {mod.title}
                    </Link>
                  ))}
                  {connectedModules.length > 3 && (
                    <span>+{connectedModules.length - 3} more</span>
                  )}
                </div>
              )}

              <div className={styles.cardFooter}>
                <a
                  href={r.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.openLink}
                >
                  <span>
                    Open resource
                    <span className="sr-only">: {r.title} (opens in a new tab)</span>
                  </span>
                  <ExternalLink size={13} aria-hidden="true" />
                </a>

                <button
                  type="button"
                  className="buttonTertiary"
                  onClick={() =>
                    setReportedIds(previous => ({ ...previous, [r.id]: !previous[r.id] }))
                  }
                  aria-pressed={!!reportedIds[r.id]}
                  title="Flag this resource for this visit; no report is sent"
                >
                  <Flag size={11} aria-hidden="true" />
                  <span>{reportedIds[r.id] ? 'Flagged for visit' : 'Flag link'}</span>
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </AppShell>
  );
}

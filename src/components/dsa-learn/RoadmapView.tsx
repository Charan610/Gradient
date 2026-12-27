'use client';
import { courseResume } from '@/lib/dsa-learn/course-resume';

import Link from 'next/link';
import curated from '@/lib/generated/dsa-curated.json';
import { useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Circle,
  ExternalLink,
  FileText,
  FlaskConical,
  PlayCircle,
  RotateCcw,
  Star,
} from 'lucide-react';
import type { DsaLearnStateV2 } from '@/lib/db/types';
import {
  DSA_LEARN_CHAPTERS,
  DSA_LEARN_PHASES,
} from '@/lib/dsa-learn/course-structure';
import {
  CHAPTER_TARGET_EXERCISE_COUNTS,
  type DsaLearnChapterMeta,
  type DsaPhaseId,
} from '@/lib/dsa-learn/manifest-schema';
import { getVideosForChapter, getVideosForLesson } from '@/lib/dsa-learn/media-manifest';
import styles from './RoadmapView.module.scss';

export interface LessonNavSummary {
  slug: string;
  title: string;
  type: 'roadmap' | 'concept' | 'pattern' | 'language_hub' | 'practice_path' | 'interview';
  priority: 'core' | 'recommended' | 'optional';
  optional: boolean;
  readingMinutes: number;
  hasLab: boolean;
}

export interface RoadmapViewProps {
  lessonMetaBySlug: Readonly<Record<string, LessonNavSummary>>;
  dsaLearnState: DsaLearnStateV2;
  solvedCurated300Count: number;
  onSelectLesson?: (slug: string) => void;
}

type StatusFilter = 'all' | 'not_started' | 'in_progress' | 'completed' | 'starred' | 'noted';
type FeatureFilter = 'all' | 'mandatory' | 'optional' | 'has_video' | 'has_lab' | 'has_exercises';

function chapterCompletionStats(
  chapter: DsaLearnChapterMeta,
  lessonMetaBySlug: Readonly<Record<string, LessonNavSummary>>,
  dsaLearnState: DsaLearnStateV2
) {
  let done = 0;
  let inProg = 0;
  let starred = 0;
  let noted = 0;
  const starredSet = new Set(dsaLearnState.starredSlugs);

  for (const slug of chapter.lessonSlugs) {
    const status = dsaLearnState.lessonStatusBySlug[slug]?.state ?? 'not_started';
    if (status === 'completed') done += 1;
    else if (status === 'in_progress') inProg += 1;
    if (starredSet.has(slug)) starred += 1;
    if (dsaLearnState.notesBySlug[slug]?.text?.trim()) noted += 1;
  }

  return {
    done,
    total: chapter.lessonSlugs.length,
    inProg,
    starred,
    noted,
    hasLab:
      chapter.lessonSlugs.some(s => lessonMetaBySlug[s]?.hasLab),
  };
}

function PhaseProgress({ id, state }: { id: DsaPhaseId; state: DsaLearnStateV2 }) {
  const lessons = DSA_LEARN_CHAPTERS.filter(ch => ch.phaseId === id).flatMap(ch => ch.lessonSlugs);
  const done = lessons.filter(slug => state.lessonStatusBySlug[slug]?.state === 'completed').length;
  return (
    <div className={styles.phaseProgress}>
      <span>{done} / {lessons.length} lessons</span>
      <progress aria-label="Phase completion" value={done} max={lessons.length} />
    </div>
  );
}

export function RoadmapView({
  lessonMetaBySlug,
  dsaLearnState,
  solvedCurated300Count,
  onSelectLesson,
}: RoadmapViewProps) {
  const resume = courseResume(dsaLearnState);
  const [search, setSearch] = useState('');
  const [phaseFilter, setPhaseFilter] = useState<'all' | DsaPhaseId>('all');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [featureFilter, setFeatureFilter] = useState<FeatureFilter>('all');

  const overallStats = useMemo(() => {
    const mandatorySlugs = Object.values(lessonMetaBySlug).filter(m => !m.optional);
    const optionalSlugs = Object.values(lessonMetaBySlug).filter(m => m.optional);
    const mandatoryDone = mandatorySlugs.filter(
      m => dsaLearnState.lessonStatusBySlug[m.slug]?.state === 'completed'
    ).length;
    const optionalDone = optionalSlugs.filter(
      m => dsaLearnState.lessonStatusBySlug[m.slug]?.state === 'completed'
    ).length;
    const drillsDone = Object.values(dsaLearnState.completedExerciseIds).filter(
      e => e.status === 'completed'
    ).length;

    return {
      mandatoryDone,
      mandatoryTotal: mandatorySlugs.length,
      optionalDone,
      optionalTotal: optionalSlugs.length,
      drillsDone,
    };
  }, [lessonMetaBySlug, dsaLearnState]);

  const filteredPhases = useMemo(() => {
    const term = search.trim().toLowerCase();

    return DSA_LEARN_PHASES.map(phase => {
      if (phaseFilter !== 'all' && phase.id !== phaseFilter) return null;

      const chapters = phase.chapterNumbers
        .map(num => DSA_LEARN_CHAPTERS.find(c => c.number === num))
        .filter((ch): ch is DsaLearnChapterMeta => Boolean(ch))
        .filter(ch => {
          const stats = chapterCompletionStats(ch, lessonMetaBySlug, dsaLearnState);
          const videos = getVideosForChapter(ch.number);
          const exCount = CHAPTER_TARGET_EXERCISE_COUNTS[ch.number] ?? 0;

          if (featureFilter === 'mandatory' && ch.optional) return false;
          if (featureFilter === 'optional' && !ch.optional && !ch.lessonSlugs.some(s => lessonMetaBySlug[s]?.optional)) return false;
          if (featureFilter === 'has_video' && !videos.some(v => v.availability === 'playable_embed')) return false;
          if (featureFilter === 'has_lab' && !stats.hasLab) return false;
          if (featureFilter === 'has_exercises' && exCount === 0) return false;

          if (statusFilter === 'completed' && stats.done < stats.total) return false;
          if (statusFilter === 'in_progress' && stats.inProg === 0 && (stats.done === 0 || stats.done === stats.total)) return false;
          if (statusFilter === 'not_started' && (stats.done > 0 || stats.inProg > 0)) return false;
          if (statusFilter === 'starred' && stats.starred === 0) return false;
          if (statusFilter === 'noted' && stats.noted === 0) return false;

          if (term) {
            const lessonTitles = ch.lessonSlugs
              .map(s => lessonMetaBySlug[s]?.title ?? s)
              .join(' ')
              .toLowerCase();
            const haystack = `ch ${ch.code} ${ch.title} ${ch.summary} ${phase.label} ${phase.title} ${ch.lessonSlugs.join(' ')} ${lessonTitles}`.toLowerCase();
            if (!haystack.includes(term)) return false;
          }
          return true;
        });

      if (chapters.length === 0) return null;
      return { phase, chapters };
    }).filter((entry): entry is NonNullable<typeof entry> => entry !== null);
  }, [search, phaseFilter, statusFilter, featureFilter, lessonMetaBySlug, dsaLearnState]);

  const totalMatchingChapters = filteredPhases.reduce((s, p) => s + p.chapters.length, 0);
  const hasFilters =
    search.trim().length > 0 ||
    phaseFilter !== 'all' ||
    statusFilter !== 'all' ||
    featureFilter !== 'all';

  const clearFilters = () => {
    setSearch('');
    setPhaseFilter('all');
    setStatusFilter('all');
    setFeatureFilter('all');
  };

  return (
    <div className={styles.roadmap}>
      <section className={styles.hero}>
        <div className={styles.heroTitle}>
          <h1>DSA Learn Roadmap</h1>
          <p>
            {DSA_LEARN_PHASES.length} phases · {DSA_LEARN_CHAPTERS.length} chapters · {Object.keys(lessonMetaBySlug).length} lessons
          </p>
          <div className={styles.actions}>
            <Link href={resume.href} className="buttonPrimary" onClick={() => onSelectLesson?.(resume.slug)}>
              {resume.action}
              <ArrowRight size={15} aria-hidden="true" />
            </Link>
            <Link href="/app/subjects/dsa" className="buttonSecondary">
              DSA practice
            </Link>
          </div>
        </div>

        <Link className={styles.resume} href={resume.href} data-phase={resume.phase.id}
          onClick={() => onSelectLesson?.(resume.slug)}>
          <span>{resume.phase.label} · Chapter {resume.chapter.code} · {resume.readingMinutes} min</span>
          <strong>{resume.title} <ArrowRight size={17} aria-hidden /></strong>
          <small>{resume.phase.title}</small>
        </Link>
        <div className={styles.statsRow}>
          <div className={styles.statCard}>
            <strong>
              {overallStats.mandatoryDone} / {overallStats.mandatoryTotal}
            </strong>
            <span>Required lessons</span>
          </div>
          <div className={styles.statCard}>
            <strong>
              {overallStats.optionalDone} / {overallStats.optionalTotal}
            </strong>
            <span>Optional lessons</span>
          </div>
          <div className={styles.statCard}>
            <strong>{solvedCurated300Count} / {curated.length}</strong>
            <span>Curated 300 solved</span>
          </div>
          <div className={styles.statCard}>
            <strong>{overallStats.drillsDone}</strong>
            <span>Chapter drills done</span>
          </div>
        </div>
      </section>

      <section className={styles.filterPanel} aria-label="Filter DSA Learn roadmap">
        <div className={styles.filterControls}>
          <label>
            Search Roadmap
            <input
              type="search"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Sliding Window, DP, Ch 10, BFS..."
            />
          </label>

          <label>
            Phase
            <select
              value={phaseFilter}
              onChange={e => setPhaseFilter(e.target.value as 'all' | DsaPhaseId)}
            >
              <option value="all">All phases</option>
              {DSA_LEARN_PHASES.map(p => (
                <option key={p.id} value={p.id}>
                  {p.label} · {p.title}
                </option>
              ))}
            </select>
          </label>

          <label>
            Completion &amp; Notes
            <select
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value as StatusFilter)}
            >
              <option value="all">Any status</option>
              <option value="not_started">Not started</option>
              <option value="in_progress">In progress</option>
              <option value="completed">Completed</option>
              <option value="starred">Starred</option>
              <option value="noted">Has notes</option>
            </select>
          </label>

          <label>
            Type &amp; Features
            <select
              value={featureFilter}
              onChange={e => setFeatureFilter(e.target.value as FeatureFilter)}
            >
              <option value="all">All types</option>
              <option value="mandatory">Mandatory chapters</option>
              <option value="optional">Optional chapters/tracks</option>
              <option value="has_video">Has embedded video</option>
              <option value="has_lab">Includes interactive lab</option>
              <option value="has_exercises">Includes exercises</option>
            </select>
          </label>

          <button
            type="button"
            className="buttonSecondary"
            disabled={!hasFilters}
            onClick={clearFilters}
            style={{ minHeight: 42 }}
          >
            <RotateCcw size={14} aria-hidden="true" />
            Clear
          </button>
        </div>

        <div className={styles.resultsMeta}>
          <span>
            Showing <strong>{totalMatchingChapters}</strong> of {DSA_LEARN_CHAPTERS.length} chapters
          </span>
        </div>
      </section>

      {filteredPhases.length === 0 ? (
        <div className={styles.emptyState}>
          <p style={{ fontWeight: 700, fontSize: 16 }}>No chapters match those combined filters.</p>
          <p className="muted" style={{ fontSize: 14 }}>
            Try clearing search text or switching back to All phases.
          </p>
          <button type="button" className="buttonPrimary" onClick={clearFilters}>
            Reset all filters
          </button>
        </div>
      ) : (
        filteredPhases.map(({ phase, chapters }) => (
          <section key={phase.id} data-phase={phase.id} className={styles.phaseSection} aria-labelledby={`phase-hd-${phase.id}`}>
            <div className={styles.phaseHeader}>
              <PhaseProgress id={phase.id} state={dsaLearnState} />
              <div>
                <h2 id={`phase-hd-${phase.id}`}>
                  <span className={styles.phaseLabel}>{phase.label}</span>
                  {phase.title}
                </h2>
                <p>{phase.description}</p>
              </div>
            </div>

            <div className={styles.chapterGrid}>
              {chapters.map(ch => {
                const stats = chapterCompletionStats(ch, lessonMetaBySlug, dsaLearnState);
                const videos = getVideosForChapter(ch.number);
                const playableVideos = new Set(videos.map(v => v.youtubeId).filter(Boolean)).size;
                const external = videos.filter(v => v.availability === 'external_link_only').length;
                const exCount = CHAPTER_TARGET_EXERCISE_COUNTS[ch.number] ?? 0;

                return (
                  <article key={ch.code} className={styles.chapterCard}>
                    <div className={styles.chapterTop}>
                      <span className={styles.chapterCode}>Chapter {ch.code}</span>
                      <div className={styles.badgeRow}>
                        {!ch.optional && <span className={styles.pill}>{ch.priority}</span>}
                        {ch.optional && <span className={`${styles.pill} ${styles.pillOpt}`}>Optional</span>}
                        {stats.done === stats.total && stats.total > 0 && (
                          <span className={`${styles.pill} ${styles.pillDone}`}>
                            <CheckCircle2 size={12} aria-hidden="true" /> Done
                          </span>
                        )}
                      </div>
                    </div>

                    <div>
                      <h3>{ch.title}</h3>
                      <p className={styles.chapterSummary} style={{ marginTop: 4 }}>
                        {ch.summary}
                      </p>
                    </div>

                    <div className={styles.badgeRow}>
                      <span className={styles.pill}>
                        {stats.done}/{stats.total} {stats.total === 1 ? 'lesson' : 'lessons'}
                      </span>
                      {exCount > 0 && (
                        <span className={styles.pill}>{exCount} exercises</span>
                      )}
                      {videos.length > 0 && (
                        <span className={styles.pill} title="Distinct videos and external resources">
                          {playableVideos ? <PlayCircle size={12} aria-hidden="true" /> : <ExternalLink size={12} aria-hidden="true" />}
                          {[
                            playableVideos && (playableVideos + (playableVideos === 1 ? ' video' : ' videos')),
                            external && (external + ' external')
                          ].filter(Boolean).join(' · ')}
                        </span>
                      )}
                      {stats.hasLab && (
                        <span className={styles.pill}>
                          <FlaskConical size={12} aria-hidden="true" /> Lab
                        </span>
                      )}
                    </div>

                    <ul className={styles.lessonList}>
                      {ch.lessonSlugs.map(slug => {
                        const meta = lessonMetaBySlug[slug];
                        const status = dsaLearnState.lessonStatusBySlug[slug]?.state ?? 'not_started';
                        const isStarred = dsaLearnState.starredSlugs.includes(slug);
                        const hasNote = Boolean(dsaLearnState.notesBySlug[slug]?.text?.trim());
                        const lessonVideos = getVideosForLesson(slug);

                        return (
                          <li key={slug}>
                            <Link
                              href={`/app/subjects/dsa/learn/${slug}`}
                              className={styles.lessonLink}
                              data-resume={resume.slug === slug}
                              onClick={() => onSelectLesson?.(slug)}
                            >
                              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7, minWidth: 0 }}>
                                {status === 'completed' ? (
                                  <CheckCircle2 size={15} color="var(--sage)" aria-hidden="true" />
                                ) : (
                                  <Circle size={15} color="var(--muted)" aria-hidden="true" />
                                )}
                                <span className={styles.lessonName}>
                                  {meta?.title ?? slug}
                                </span>
                                {meta?.optional && !ch.optional && (
                                  <span className={`${styles.pill} ${styles.pillOpt}`}>Opt</span>
                                )}
                              </span>
                              <span className={styles.lessonMeta}>
                                {lessonVideos.some(v => v.availability === 'playable_embed') && (
                                  <PlayCircle size={13} aria-label="Embedded video" />
                                )}
                                {lessonVideos.some(v => v.availability === 'external_link_only') &&
                                  !lessonVideos.some(v => v.availability === 'playable_embed') && (
                                    <ExternalLink size={13} aria-label="External video link" />
                                  )}
                                {isStarred && <Star size={13} aria-label="Starred" />}
                                {hasNote && <FileText size={13} aria-label="Has note" />}
                                <span>{meta?.readingMinutes ?? 6}m</span>
                              </span>
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                  </article>
                );
              })}
            </div>
          </section>
        ))
      )}
    </div>
  );
}

'use client';

import Link from 'next/link';
import curated from '@/lib/generated/dsa-curated.json';
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type TouchEvent,
} from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Circle,
  Copy,
  ExternalLink,
  FileText,
  Hash,
  ListTree,
  Map as MapIcon,
  Maximize,
  Minimize,
  PanelLeftClose,
  PanelLeftOpen,
  PlayCircle,
  SlidersHorizontal,
  Star,
  Volume2,
  X,
} from 'lucide-react';
import { workspaceStorageKey } from '@/lib/account/workspace';
import { saveV2DsaLearnState } from '@/lib/db/progress-repository';
import type {
  DsaLearnLanguage,
  DsaLearnReaderSettingsV2,
  DsaLearnStateV2,
  DsaLearnVideoBookmarkV2,
  UnifiedProblemStatus,
} from '@/lib/db/types';
import {
  ALL_ORDERED_LESSON_SLUGS,
  DSA_LEARN_CHAPTERS,
  DSA_LEARN_PHASES,
} from '@/lib/dsa-learn/course-structure';
import {
  CHAPTER_TARGET_EXERCISE_COUNTS,
  DSA_CODE_LANGUAGE_LABELS,
  type DsaCodeLanguage,
  type DsaLearnLesson,
} from '@/lib/dsa-learn/manifest-schema';
import { getLessonMediaCards, getVideosForLesson } from '@/lib/dsa-learn/media-manifest';
import { DiagramModal } from './DiagramModal';
import { DsaLearnNotesPanel } from './DsaLearnNotesPanel';
import { ExerciseGroupPanel } from './ExerciseGroupPanel';
import { InterviewRehearsalPanel } from './InterviewRehearsalPanel';
import { LanguageRefresherPanel } from './LanguageRefresherPanel';
import { MediaPlayer } from './MediaPlayer';
import { OfflineControls } from './OfflineControls';
import type { LessonNavSummary } from './RoadmapView';
import { getLabEngine } from '@/lib/labs';
import { VisualLab } from './VisualLab';
import { renderInlineRichText } from './inlineRichText';
import styles from './ReaderShell.module.scss';

export interface ReaderShellProps {
  lesson: DsaLearnLesson;
  lessonMetaBySlug: Readonly<Record<string, LessonNavSummary>>;
  phaseLessonsForOffline?: readonly DsaLearnLesson[];
  dsaLearnState: DsaLearnStateV2;
  effectiveLanguage: DsaLearnLanguage;
  problemStates: Readonly<Record<string, UnifiedProblemStatus>>;
  solvedCurated300Count: number;
  onStateChange: (next: DsaLearnStateV2) => void;
  onProgressUpdated?: () => void | Promise<void>;
}

type SidebarFilter = 'all' | 'incomplete' | 'video' | 'starred' | 'optional';

interface OutlineItem {
  number?: string;
  id: string;
  label: string;
}

function inlineCode(text: string) {
  return renderInlineRichText(text, styles.inlineCode);
}

export function ReaderShell({
  lesson,
  lessonMetaBySlug,
  phaseLessonsForOffline,
  dsaLearnState,
  effectiveLanguage,
  problemStates,
  solvedCurated300Count,
  onStateChange,
  onProgressUpdated,
}: ReaderShellProps) {
  const [sidebarSearch, setSidebarSearch] = useState('');
  const [sidebarFilter, setSidebarFilter] = useState<SidebarFilter>('all');
  const [expandedChapters, setExpandedChapters] = useState<Record<number, boolean>>(() => ({
    [lesson.chapterNumber]: true,
  }));
  const [activeSectionId, setActiveSectionId] = useState<string>(
    () =>
      dsaLearnState.lastSectionByLesson[lesson.slug] ??
      lesson.sections[0]?.id ??
      'lesson-overview'
  );
  const [copiedAnchorId, setCopiedAnchorId] = useState<string | null>(null);
  const [copiedCodeKey, setCopiedCodeKey] = useState<string | null>(null);
  const [codeLangBySection, setCodeLangBySection] = useState<Record<string, DsaCodeLanguage>>({});
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [saveFailed, setSaveFailed] = useState(false);
  const [speechPlaying, setSpeechPlaying] = useState(false);

  const mobileDrawerRef = useRef<HTMLDialogElement>(null);
  const settingsDialogRef = useRef<HTMLDialogElement>(null);
  const sidebarRef = useRef<HTMLElement>(null);
  const touchStartXRef = useRef<number | null>(null);
  const restoredLessonRef = useRef<string | null>(null);

  const readerSettings: DsaLearnReaderSettingsV2 = dsaLearnState.readerSettings;
  const currentChapter = DSA_LEARN_CHAPTERS.find(c => c.number === lesson.chapterNumber);
  const currentPhase = DSA_LEARN_PHASES.find(p => p.id === lesson.phaseId);
  const videos = useMemo(() => getLessonMediaCards(lesson.slug), [lesson.slug]);

  const labHeading = lesson.labId && (
    getLabEngine(lesson.labId)?.chapterNumber !== lesson.chapterNumber ||
    lesson.slug === 'minimum-spanning-trees'
  ) ? 'Related practice lab' : 'Interactive trace';

  const outlineItems = useMemo<OutlineItem[]>(() => {
    const items: OutlineItem[] = [];
    if (lesson.languageOptions?.length) {
      items.push({ id: 'language-hub', label: 'Language Refresher' });
    }
    for (const s of lesson.sections) {
      items.push({ id: s.id, number: s.numberLabel, label: s.heading });
    }
    if (lesson.labId) {
      items.push({ id: 'interactive-lab', label: labHeading });
    }
    if (lesson.interviewPrompts?.length) {
      items.push({ id: 'interview-rehearsal', label: 'Timed Rehearsal' });
    }
    if (lesson.recallQuestions.length > 0) {
      items.push({ id: 'recall-questions', label: 'Active Recall' });
    }
    if (lesson.exerciseGroups.length > 0) {
      items.push({ id: 'practice-exercises', label: 'Chapter Exercises' });
    }
    if (lesson.revisionPoints.length > 0) {
      items.push({ id: 'revision-points', label: 'Revision Points' });
    }
    items.push({ id: 'lesson-notes', label: 'Personal Notes' });
    return items;
  }, [lesson, labHeading]);

  const remainingMinutes = useMemo(() => {
    const idx = Math.max(
      0,
      outlineItems.findIndex(item => item.id === activeSectionId)
    );
    const ratioLeft = outlineItems.length > 1 ? 1 - idx / outlineItems.length : 1;
    return Math.max(1, Math.round(lesson.readingMinutes * ratioLeft));
  }, [activeSectionId, lesson.readingMinutes, outlineItems]);

  const requiredSummary = useMemo(() => {
    const requiredSlugs = Object.values(lessonMetaBySlug).filter(m => !m.optional);
    const done = requiredSlugs.filter(
      m => dsaLearnState.lessonStatusBySlug[m.slug]?.state === 'completed'
    ).length;
    return { done, total: requiredSlugs.length || ALL_ORDERED_LESSON_SLUGS.length };
  }, [lessonMetaBySlug, dsaLearnState.lessonStatusBySlug]);

  const currentIdx = ALL_ORDERED_LESSON_SLUGS.indexOf(lesson.slug);
  const prevSlug = currentIdx > 0 ? ALL_ORDERED_LESSON_SLUGS[currentIdx - 1] : null;
  const nextSlug =
    currentIdx >= 0 && currentIdx < ALL_ORDERED_LESSON_SLUGS.length - 1
      ? ALL_ORDERED_LESSON_SLUGS[currentIdx + 1]
      : null;

  const currentStatus = dsaLearnState.lessonStatusBySlug[lesson.slug]?.state ?? 'not_started';
  const isCompleted = currentStatus === 'completed';
  const isSkippedOptional = currentStatus === 'skipped_optional';
  const isStarred = dsaLearnState.starredSlugs.includes(lesson.slug);

  const persistPatch = useCallback(
    async (patch: Partial<DsaLearnStateV2>) => {
      try {
        const next = await saveV2DsaLearnState(patch);
        setSaveFailed(false);
        onStateChange(next);
      } catch {
        setSaveFailed(true);
      }
    },
    [onStateChange]
  );

  // Record current lesson & expand its chapter
  useEffect(() => {
    try {
      const stored = sessionStorage.getItem(workspaceStorageKey('dsa-expanded'));
      if (stored) setExpandedChapters({ ...JSON.parse(stored), [lesson.chapterNumber]: true });
    } catch { /* Session storage is optional. */ }
    if (dsaLearnState.lastLessonSlug !== lesson.slug || !dsaLearnState.lessonStatusBySlug[lesson.slug]) {
      const existing = dsaLearnState.lessonStatusBySlug[lesson.slug];
      void persistPatch({
        lastLessonSlug: lesson.slug,
        lessonStatusBySlug: existing
          ? dsaLearnState.lessonStatusBySlug
          : {
              ...dsaLearnState.lessonStatusBySlug,
              [lesson.slug]: { state: 'in_progress', updatedAt: new Date().toISOString() },
            },
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lesson.slug, lesson.chapterNumber]);

  // Keep active lesson scrolled gently into view in desktop left sidebar
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const panel = mobileDrawerOpen ? mobileDrawerRef.current : sidebarRef.current;
      const tree = panel?.querySelector<HTMLElement>('[data-course-tree]');
      const active = tree?.querySelector<HTMLElement>('[aria-current="page"]');
      if (tree && active) {
        const phase = active.closest('[data-phase]');
        const phaseTop = phase?.getBoundingClientRect().top ?? 0;
        const activeTop = active.getBoundingClientRect().top;
        // Start at the phase heading when possible, keeping long phases centered on the lesson.
        const desiredTop = Math.max(phaseTop, activeTop - tree.clientHeight / 2);
        tree.scrollTop += desiredTop - tree.getBoundingClientRect().top;
      }
    });
    return () => cancelAnimationFrame(frame);
  }, [lesson.slug, mobileDrawerOpen, readerSettings.sidebarOpen, readerSettings.bookView]);

  // Restore hash anchor OR saved scroll position on lesson mount
  useEffect(() => {
    if (restoredLessonRef.current === lesson.slug) return;
    restoredLessonRef.current = lesson.slug;

    const hash = typeof window !== 'undefined' ? window.location.hash.slice(1) : '';
    if (hash) {
      const el = document.getElementById(hash);
      if (el) {
        setActiveSectionId(hash);
        el.scrollIntoView({ behavior: 'auto' });
        return;
      }
    }
    const savedRatio = dsaLearnState.scrollRatioByLesson[lesson.slug] ?? 0;
    if (savedRatio > 0.04) {
      window.setTimeout(() => {
        const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
        window.scrollTo({ top: Math.round(maxScroll * savedRatio), behavior: 'auto' });
      }, 60);
    }
  }, [lesson.slug, dsaLearnState.scrollRatioByLesson]);

  // Match the outline to the section at the reading edge, including after
  // smooth jumps where several sections can cross the viewport in one frame.
  useEffect(() => {
    const elements = outlineItems
      .map(item => document.getElementById(item.id))
      .filter((el): el is HTMLElement => el !== null);
    if (!elements.length) return;

    let activeId = elements[0].id;
    let timeoutId: number | null = null;
    let frame = 0;
    const updateOutline = () => {
      frame = 0;
      const root = document.documentElement;
      const edge = (parseFloat(getComputedStyle(root).scrollPaddingTop) || 0) + 2;
      const atEnd = window.scrollY > 0 && window.scrollY + window.innerHeight >= root.scrollHeight - 1;
      let index = elements.length - 1;
      while (!atEnd && index > 0 && elements[index].getBoundingClientRect().top > edge) index--;
      activeId = elements[index].id;
      setActiveSectionId(activeId);
    };
    const scheduleUpdate = () => {
      if (!frame) frame = requestAnimationFrame(updateOutline);
    };
    const onScroll = () => {
      scheduleUpdate();
      if (timeoutId !== null) window.clearTimeout(timeoutId);
      timeoutId = window.setTimeout(() => {
        const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        const ratio = Math.min(1, Math.max(0, Number((window.scrollY / maxScroll).toFixed(3))));
        void persistPatch({
          lastSectionByLesson: {
            ...dsaLearnState.lastSectionByLesson,
            [lesson.slug]: activeId,
          },
          scrollRatioByLesson: {
            ...dsaLearnState.scrollRatioByLesson,
            [lesson.slug]: ratio,
          },
        });
      }, 700);
    };
    scheduleUpdate();
    window.addEventListener('resize', scheduleUpdate);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', scheduleUpdate);
      window.removeEventListener('scroll', onScroll);
      if (timeoutId !== null) window.clearTimeout(timeoutId);
    };
  }, [outlineItems, dsaLearnState.lastSectionByLesson, dsaLearnState.scrollRatioByLesson, lesson.slug, persistPatch]);

  // Browser Back hash listener
  useEffect(() => {
    const onHashOrPop = () => {
      const targetId = window.location.hash.slice(1);
      if (!targetId) return;
      const el = document.getElementById(targetId);
      if (el) {
        setActiveSectionId(targetId);
        el.focus({ preventScroll: true });
      }
    };
    window.addEventListener('hashchange', onHashOrPop);
    window.addEventListener('popstate', onHashOrPop);
    return () => {
      window.removeEventListener('hashchange', onHashOrPop);
      window.removeEventListener('popstate', onHashOrPop);
    };
  }, []);

  // Native <dialog> sync for mobile drawer & reading settings modal
  useEffect(() => {
    const d = mobileDrawerRef.current;
    if (!d) return;
    if (mobileDrawerOpen && !d.open) d.showModal();
    else if (!mobileDrawerOpen && d.open) d.close();
  }, [mobileDrawerOpen]);

  useEffect(() => {
    const d = settingsDialogRef.current;
    if (!d) return;
    if (settingsOpen && !d.open) d.showModal();
    else if (!settingsOpen && d.open) d.close();
  }, [settingsOpen]);

  useEffect(() => {
    const onFs = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFs);
    return () => document.removeEventListener('fullscreenchange', onFs);
  }, []);

  const jumpToSection = (id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    setActiveSectionId(id);
    window.history.pushState(window.history.state, '', `#${id}`);
    el.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth', block: 'start' });
    el.focus({ preventScroll: true });
  };

  const copySectionAnchor = async (id: string) => {
    const url = `${window.location.origin}${window.location.pathname}#${id}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedAnchorId(id);
      window.setTimeout(() => setCopiedAnchorId(null), 1600);
    } catch {
      // ignore
    }
  };

  const copyCodeSnippet = async (key: string, code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCodeKey(key);
      window.setTimeout(() => setCopiedCodeKey(null), 1600);
    } catch {
      // ignore
    }
  };

  const toggleStar = () => {
    const exists = dsaLearnState.starredSlugs.includes(lesson.slug);
    const nextStarred = exists
      ? dsaLearnState.starredSlugs.filter(s => s !== lesson.slug)
      : [...dsaLearnState.starredSlugs, lesson.slug];
    void persistPatch({ starredSlugs: nextStarred });
  };

  const toggleComplete = () => {
    const nowIso = new Date().toISOString();
    const nextStatus = isCompleted
      ? { state: 'in_progress' as const, updatedAt: nowIso }
      : { state: 'completed' as const, completedAt: nowIso, updatedAt: nowIso };
    void persistPatch({
      lessonStatusBySlug: {
        ...dsaLearnState.lessonStatusBySlug,
        [lesson.slug]: nextStatus,
      },
    });
  };

  const toggleSkipOptional = () => {
    const nowIso = new Date().toISOString();
    const nextStatus = isSkippedOptional
      ? { state: 'not_started' as const, updatedAt: nowIso }
      : { state: 'skipped_optional' as const, updatedAt: nowIso };
    void persistPatch({
      lessonStatusBySlug: {
        ...dsaLearnState.lessonStatusBySlug,
        [lesson.slug]: nextStatus,
      },
    });
  };

  const updateReaderSettings = (patch: Partial<DsaLearnReaderSettingsV2>) => {
    void persistPatch({
      readerSettings: {
        ...readerSettings,
        ...patch,
      },
    });
  };

  const handleVideoPosition = useCallback(
    (videoId: string, seconds: number) => {
      void persistPatch({
        playbackSecondsByVideo: {
          ...dsaLearnState.playbackSecondsByVideo,
          [videoId]: Math.max(0, Math.floor(seconds)),
        },
      });
    },
    [dsaLearnState.playbackSecondsByVideo, persistPatch]
  );

  const handleAddBookmark = useCallback(
    (bm: DsaLearnVideoBookmarkV2) => {
      void persistPatch({
        videoBookmarks: [...dsaLearnState.videoBookmarks, bm],
      });
    },
    [dsaLearnState.videoBookmarks, persistPatch]
  );

  const handleRemoveBookmark = useCallback(
    (bookmarkId: string) => {
      void persistPatch({
        videoBookmarks: dsaLearnState.videoBookmarks.filter(b => b.id !== bookmarkId),
      });
    },
    [dsaLearnState.videoBookmarks, persistPatch]
  );

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // Fallback: book view acts as full-focus mode when fullscreen API blocked
      updateReaderSettings({ bookView: !readerSettings.bookView });
    }
  };

  const toggleSpeechReadAloud = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    if (speechPlaying) {
      window.speechSynthesis.cancel();
      setSpeechPlaying(false);
      return;
    }
    window.speechSynthesis.cancel();
    const summaryText = `${lesson.title}. ${lesson.subtitle}. ${lesson.sections
      .slice(0, 2)
      .map(s => `${s.heading}. ${s.paragraphs.join(' ')}`)
      .join(' ')}`;
    const utt = new SpeechSynthesisUtterance(summaryText);
    utt.onend = () => setSpeechPlaying(false);
    utt.onerror = () => setSpeechPlaying(false);
    setSpeechPlaying(true);
    window.speechSynthesis.speak(utt);
  };

  const renderSidebarTree = (closeOnNavigate: boolean) => {
    const term = sidebarSearch.trim().toLowerCase();
    const starredSet = new Set(dsaLearnState.starredSlugs);

    return (
      <>
        <div className={styles.sidebarProgress}>
          <div className={styles.progressHeader}>
            <span>Required lessons</span>
            <span>
              {requiredSummary.done} / {requiredSummary.total}
            </span>
          </div>
          <progress
            className={styles.progressBar}
            max={Math.max(1, requiredSummary.total)}
            value={requiredSummary.done}
            aria-label="Required DSA Learn lessons completed"
          />
          <div className={styles.progressHeader} style={{ fontWeight: 500, color: 'var(--muted)' }}>
            <span>Curated problems solved</span>
            <span>{solvedCurated300Count} / {curated.length}</span>
          </div>
        </div>

        <input
          type="search"
          className={styles.sidebarSearch}
          value={sidebarSearch}
          onChange={e => setSidebarSearch(e.target.value)}
          placeholder="Find a phase, chapter or lesson…"
          aria-label="Filter curriculum tree"
        />

        <div className={styles.sidebarFilters} role="group" aria-label="Curriculum filter pills">
          {(
            [
              ['all', 'All'],
              ['incomplete', 'To do'],
              ['video', 'Video'],
              ['starred', 'Starred'],
              ['optional', 'Opt'],
            ] as Array<[SidebarFilter, string]>
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              className={styles.miniChip}
              aria-pressed={sidebarFilter === id}
              onClick={() => setSidebarFilter(id)}
            >
              {label}
            </button>
          ))}
        </div>

        <div data-course-tree className={styles.courseTree}>
          {DSA_LEARN_PHASES.map(phase => {
            const phaseChapters = phase.chapterNumbers
              .map(num => DSA_LEARN_CHAPTERS.find(c => c.number === num))
              .filter((c): c is NonNullable<typeof c> => Boolean(c))
              .filter(ch => {
                const matchingSlugs = ch.lessonSlugs.filter(slug => {
                  const meta = lessonMetaBySlug[slug];
                  const st = dsaLearnState.lessonStatusBySlug[slug]?.state ?? 'not_started';
                  const hasVid = getVideosForLesson(slug).some(v => v.availability === 'playable_embed');
                  if (sidebarFilter === 'incomplete' && st === 'completed') return false;
                  if (sidebarFilter === 'video' && !hasVid) return false;
                  if (sidebarFilter === 'starred' && !starredSet.has(slug)) return false;
                  if (sidebarFilter === 'optional' && !ch.optional && !meta?.optional) return false;
                  if (term) {
                    const text = `${phase.label} ${phase.title} ch ${ch.code} ${ch.title} ${slug} ${meta?.title ?? ''}`.toLowerCase();
                    if (!text.includes(term)) return false;
                  }
                  return true;
                });
                return matchingSlugs.length > 0;
              });

            if (phaseChapters.length === 0) return null;

            return (
              <div key={phase.id} className={styles.phaseGroup} data-phase={phase.id}>
                <h2 className={styles.phaseDivider}>
                  <span>{phase.label}</span>
                  {phase.title}
                </h2>
                {phaseChapters.map(ch => {
                  const isExpanded =
                    Boolean(expandedChapters[ch.number]) || term.length > 0 || sidebarFilter !== 'all';
                  const completedInCh = ch.lessonSlugs.filter(
                    s => dsaLearnState.lessonStatusBySlug[s]?.state === 'completed'
                  ).length;
                  const exCount = CHAPTER_TARGET_EXERCISE_COUNTS[ch.number] ?? 0;

                  return (
                    <div key={ch.code} className={styles.chapterAccordion} data-current={ch.number === lesson.chapterNumber}>
                      <button
                        type="button"
                        className={styles.chapterToggle}
                        aria-expanded={isExpanded}
                        onClick={() => {
                          const next = { ...expandedChapters, [ch.number]: !isExpanded };
                          setExpandedChapters(next);
                          try { sessionStorage.setItem(workspaceStorageKey('dsa-expanded'), JSON.stringify(next)); }
                          catch { /* Keep the in-memory selection. */ }
                        }}
                      >
                        <span className={styles.chapterIndex}>{ch.code}</span>
                        <span className={styles.chapterInfo}>
                          {ch.title}
                          <span className={styles.chapterStats}>
                            {completedInCh}/{ch.lessonSlugs.length} done
                            {exCount > 0 && <span>{exCount} exercises</span>}
                            {ch.optional && <span>Optional</span>}
                          </span>
                        </span>
                        {isExpanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                      </button>

                      {isExpanded && (
                        <ul className={styles.chapterLessons}>
                          {ch.lessonSlugs.map(slug => {
                            const meta = lessonMetaBySlug[slug];
                            const st = dsaLearnState.lessonStatusBySlug[slug]?.state ?? 'not_started';
                            const vids = getVideosForLesson(slug);
                            const isCurrent = slug === lesson.slug;

                            if (sidebarFilter === 'incomplete' && st === 'completed') return null;
                            if (sidebarFilter === 'video' && !vids.some(v => v.availability === 'playable_embed')) return null;
                            if (sidebarFilter === 'starred' && !starredSet.has(slug)) return null;
                            if (sidebarFilter === 'optional' && !ch.optional && !meta?.optional) return null;
                            if (
                              term &&
                              !`${phase.label} ${phase.title} ch ${ch.code} ${ch.title} ${slug} ${meta?.title ?? ''}`
                                .toLowerCase()
                                .includes(term)
                            ) {
                              return null;
                            }

                            return (
                              <li key={slug}>
                                <Link
                                  href={`/app/subjects/dsa/learn/${slug}`}
                                  aria-current={isCurrent ? 'page' : undefined}
                                  className={styles.navLessonLink}
                                  onClick={() => {
                                    if (closeOnNavigate) setMobileDrawerOpen(false);
                                  }}
                                >
                                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, minWidth: 0 }}>
                                    {st === 'completed' ? (
                                      <CheckCircle2 size={14} color="var(--sage)" aria-hidden="true" />
                                    ) : (
                                      <Circle size={14} color="var(--muted)" aria-hidden="true" />
                                    )}
                                    <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                      {meta?.title ?? slug}
                                    </span>
                                  </span>
                                  <span className={styles.navBadge}>
                                    {vids.some(v => v.availability === 'playable_embed') && (
                                      <PlayCircle size={12} aria-hidden="true" />
                                    )}
                                    {starredSet.has(slug) && <Star size={12} aria-hidden="true" />}
                                  </span>
                                </Link>
                                {isCurrent && lesson.exerciseGroups.map(group => (
                                  <a key={group.id} href={'#ex-group-' + group.id} className={styles.groupLink}
                                    onClick={() => setMobileDrawerOpen(false)}>
                                    {group.title} ({group.exercises.length})
                                  </a>
                                ))}
                              </li>
                            );
                          })}
                        </ul>
                      )}
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>
      </>
    );
  };

  const centerWidthClass =
    readerSettings.width === 'narrow'
      ? styles.widthNarrow
      : readerSettings.width === 'wide'
        ? styles.widthWide
        : styles.widthStandard;

  const fontSizeClass =
    readerSettings.fontSize === 'sm'
      ? styles.fontSm
      : readerSettings.fontSize === 'lg'
        ? styles.fontLg
        : styles.fontMd;

  const lineHeightClass =
    readerSettings.lineHeight === 'compact'
      ? styles.lineCompact
      : readerSettings.lineHeight === 'relaxed'
        ? styles.lineRelaxed
        : styles.lineComfortable;

  const workspaceClass = [
    styles.workspace,
    readerSettings.bookView
      ? styles.workspaceBook
      : !readerSettings.sidebarOpen
        ? styles.workspaceNoLeft
        : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div data-phase={lesson.phaseId} className={`${styles.shell} ${readerSettings.bookView ? styles.bookMode : ''}`}>
      {saveFailed && <p role="alert">Progress could not be saved. Check device storage and try again.</p>}
      <header className={styles.topStrip} aria-label="DSA Learn reader navigation">
        <div className={styles.topLeft}>
          <button
            type="button"
            className={`${styles.iconBtn} ${styles.mobileContentsBtn}`}
            onClick={() => setMobileDrawerOpen(true)}
            aria-label="Open curriculum contents drawer"
          >
            <ListTree size={16} aria-hidden="true" />
            Contents
          </button>

          <button
            type="button"
            className={`${styles.iconBtn} ${styles.desktopSidebarBtn}`}
            onClick={() => updateReaderSettings({ sidebarOpen: !readerSettings.sidebarOpen })}
            aria-pressed={!readerSettings.sidebarOpen}
          >
            {readerSettings.sidebarOpen ? (
              <PanelLeftClose size={16} aria-hidden="true" />
            ) : (
              <PanelLeftOpen size={16} aria-hidden="true" />
            )}
            {readerSettings.sidebarOpen ? 'Hide Sidebar' : 'Show Sidebar'}
          </button>

          <Link href="/app/subjects/dsa" className={styles.iconBtn}>
            <ArrowLeft size={15} aria-hidden="true" />
            DSA Practice
          </Link>

          <Link href="/app/subjects/dsa/learn?view=roadmap" className={styles.iconBtn}>
            <MapIcon size={15} aria-hidden="true" />
            Roadmap
          </Link>


        </div>

        <div className={styles.topRight}>
          <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12.5, fontWeight: 700, color: 'var(--muted)' }}>
            Language
            <select
              value={effectiveLanguage}
              onChange={e =>
                void persistPatch({
                  preferredLanguage: e.target.value as DsaLearnLanguage,
                })
              }
              aria-label="Default DSA Learn code language"
              style={{
                minHeight: 34,
                padding: '4px 8px',
                borderRadius: 8,
                border: '1px solid var(--hairline)',
                background: 'var(--canvas)',
                color: 'var(--ink)',
                fontSize: 13,
              }}
            >
              {(Object.keys(DSA_CODE_LANGUAGE_LABELS) as DsaCodeLanguage[]).map(lang => (
                <option key={lang} value={lang}>
                  {DSA_CODE_LANGUAGE_LABELS[lang]}
                </option>
              ))}
            </select>
          </label>
        </div>
      </header>

      <div className={workspaceClass}>
        {/* Left Navigation Panel */}
        {readerSettings.sidebarOpen && !readerSettings.bookView && (
          <aside ref={sidebarRef} className={styles.leftSidebar} aria-label="DSA Learn curriculum navigation">
            {renderSidebarTree(false)}
          </aside>
        )}

        {/* Center Reading Area */}
        <article
          id="lesson-content"
          className={`${styles.centerColumn} ${centerWidthClass} ${fontSizeClass} ${lineHeightClass}`}
        >
          <header className={styles.articleHeader}>
            <div className={styles.crumb}>
              <strong>{currentPhase?.label}</strong>
              <span>{currentPhase?.title}</span>
            </div>
            <h1>{lesson.title}</h1>
            <div className={styles.metaPills}>
              <span className={styles.pillAccent}>Chapter {currentChapter?.code}</span>
              <span>Lesson {lesson.orderInChapter} of {currentChapter?.lessonSlugs.length}</span>
              <span className={styles.priority}>{lesson.optional ? 'Optional' : lesson.priority}</span>
              {isCompleted && (
                <span className={`${styles.pill} ${styles.pillDone}`}>
                  <CheckCircle2 size={13} aria-hidden="true" /> Completed
                </span>
              )}
              {isSkippedOptional && <span className={styles.pill}>Skipped (Optional)</span>}
              <span>{lesson.readingMinutes} min read</span>
              <span>Updated {lesson.lastUpdated}</span>
            </div>

            <p style={{ color: 'var(--ink-secondary)' }}>{inlineCode(lesson.subtitle)}</p>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
              <a
                href={lesson.officialRefUrl}
                target="_blank"
                rel="noreferrer noopener"
                className={styles.iconBtn}
              >
                Official AlgoMaster Reference
                <ExternalLink size={14} aria-hidden="true" />
              </a>

              <button
                type="button"
                className={styles.iconBtn}
                onClick={toggleSpeechReadAloud}
                aria-pressed={speechPlaying}
              >
                <Volume2 size={15} aria-hidden="true" />
                {speechPlaying ? 'Stop Read-Aloud' : 'Browser Read-Aloud'}
              </button>

              {lesson.optional && (
                <button
                  type="button"
                  className={styles.iconBtn}
                  onClick={toggleSkipOptional}
                  aria-pressed={isSkippedOptional}
                >
                  {isSkippedOptional ? 'Unskip Optional' : 'Skip Optional'}
                </button>
              )}
            </div>
          </header>

          {/* Explicit Offline Controls */}
          <OfflineControls
            currentLesson={lesson}
            phaseLessons={phaseLessonsForOffline}
          />

          {/* Compact Outline Disclosure on Tablet/Phone */}
          <details className={styles.mobileOutline}>
            <summary>On this page ({outlineItems.length} sections · ~{remainingMinutes} min left)</summary>
            <ul className={styles.outlineList} style={{ marginTop: 8 }}>
              {outlineItems.map(item => (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    className={styles.outlineLink}
                    aria-current={activeSectionId === item.id ? 'location' : undefined}
                    onClick={e => {
                      e.preventDefault();
                      jumpToSection(item.id);
                    }}
                  >
                    {item.number && <span className={styles.outlineNumber}>{item.number}</span>}
                    <span>{inlineCode(item.label)}</span>
                  </a>
                </li>
              ))}
            </ul>
          </details>

          {/* Media Players above written sections */}
          {videos.length > 0 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {videos.map(({ media, slots }) => (
                <MediaPlayer
                  key={media.id}
                  media={media}
                  markerSlots={slots}
                  initialSeconds={dsaLearnState.playbackSecondsByVideo[media.id] ?? 0}
                  bookmarks={dsaLearnState.videoBookmarks.filter(b => b.videoId === media.id)}
                  onSavePosition={handleVideoPosition}
                  onAddBookmark={handleAddBookmark}
                  onRemoveBookmark={handleRemoveBookmark}
                  fallbackAnchorId={lesson.sections[0]?.id ?? 'lesson-content'}
                />
              ))}
            </div>
          )}

          {/* Optional Language Hub Panel (Chapter 04) */}
          {lesson.languageOptions && lesson.languageOptions.length > 0 && (
            <div id="language-hub" tabIndex={-1}>
              <LanguageRefresherPanel
                tracks={lesson.languageOptions}
                activeLanguage={effectiveLanguage}
                onSelectLanguage={lang => void persistPatch({ preferredLanguage: lang })}
              />
            </div>
          )}

          {/* Numbered Sections */}
          {lesson.sections.map(section => {
            const availableLangs = section.codeBlocks
              ? (Object.keys(section.codeBlocks) as DsaCodeLanguage[])
              : [];
            const selectedLang: DsaCodeLanguage =
              codeLangBySection[section.id] && availableLangs.includes(codeLangBySection[section.id])
                ? codeLangBySection[section.id]
                : availableLangs.includes(effectiveLanguage)
                  ? effectiveLanguage
                  : availableLangs.includes('java')
                    ? 'java'
                    : availableLangs[0] ?? 'java';
            const activeCode = section.codeBlocks?.[selectedLang];

            return (
              <section
                key={section.id}
                id={section.id}
                tabIndex={-1}
                className={`${styles.sectionCard} ${styles.prose}`}
                aria-labelledby={`heading-${section.id}`}
              >
                <div className={styles.sectionHead}>
                  <h2 id={`heading-${section.id}`}>
                    <span className={styles.sectionNumber}>{section.numberLabel}</span>
                    <span>{inlineCode(section.heading)}</span>
                  </h2>
                  <button
                    type="button"
                    className={styles.anchorCopyBtn}
                    onClick={() => void copySectionAnchor(section.id)}
                    aria-label={`Copy link to section ${section.heading}`}
                  >
                    {copiedAnchorId === section.id ? (
                      <>
                        <Check size={13} aria-hidden="true" /> Copied
                      </>
                    ) : (
                      <>
                        <Hash size={13} aria-hidden="true" /> Copy link
                      </>
                    )}
                  </button>
                </div>

                {section.paragraphs.map((p, idx) => (
                  <p key={idx}>{inlineCode(p)}</p>
                ))}

                {section.bullets && section.bullets.length > 0 && (
                  <ul className={styles.bulletList}>
                    {section.bullets.map((b, idx) => (
                      <li key={idx}>{inlineCode(b)}</li>
                    ))}
                  </ul>
                )}

                {section.callouts?.map((c, idx) => (
                  <div
                    key={idx}
                    className={`${styles.callout} ${
                      c.kind === 'invariant'
                        ? styles.calloutInvariant
                        : c.kind === 'warning'
                          ? styles.calloutWarning
                          : ''
                    }`}
                  >
                    <strong>{inlineCode(c.title)}</strong>
                    <p>{inlineCode(c.body)}</p>
                  </div>
                ))}

                {section.table && (
                  <div className={styles.tableWrap}>
                    <table>
                      <thead>
                        <tr>
                          {section.table.headers.map((h, i) => (
                            <th key={i} scope="col">
                              {h}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {section.table.rows.map((row, rIdx) => (
                          <tr key={rIdx}>
                            {row.map((cell, cIdx) => (
                              <td key={cIdx}>{inlineCode(cell)}</td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {section.diagramId && <DiagramModal diagramId={section.diagramId} />}

                {section.workedTrace && (
                  <div className={styles.traceCard}>
                    <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 6 }}>
                      <strong>{section.workedTrace.title}</strong>
                      <code style={{ fontSize: 13 }}>{section.workedTrace.input}</code>
                    </div>
                    <ol className={styles.traceSteps}>
                      {section.workedTrace.steps.map(st => (
                        <li key={st.step}>
                          <code>
                            Step {st.step}: {st.state}
                          </code>
                          <span style={{ color: 'var(--muted)' }}>{inlineCode(st.note)}</span>
                        </li>
                      ))}
                    </ol>
                  </div>
                )}

                {section.labPresetId && !lesson.labId && <VisualLab labId={section.labPresetId} />}

                {availableLangs.length > 0 && activeCode && (
                  <div className={styles.codeTabsWrap}>
                    <div className={styles.codeHeader}>
                      <div className={styles.codeTabBar} role="tablist" aria-label="Reference code languages">
                        {availableLangs.map(lang => (
                          <button
                            key={lang}
                            type="button"
                            role="tab"
                            className={styles.codeTabBtn}
                            aria-selected={selectedLang === lang}
                            onClick={() =>
                              setCodeLangBySection(prev => ({
                                ...prev,
                                [section.id]: lang,
                              }))
                            }
                          >
                            {DSA_CODE_LANGUAGE_LABELS[lang]}
                          </button>
                        ))}
                      </div>
                      <button
                        type="button"
                        className={styles.anchorCopyBtn}
                        onClick={() => void copyCodeSnippet(section.id, activeCode.code)}
                      >
                        {copiedCodeKey === section.id ? (
                          <>
                            <Check size={13} aria-hidden="true" /> Copied
                          </>
                        ) : (
                          <>
                            <Copy size={13} aria-hidden="true" /> Copy code
                          </>
                        )}
                      </button>
                    </div>
                    {activeCode.note && (
                      <div style={{ padding: '6px 12px', fontSize: 12.5, color: 'var(--muted)', borderBottom: '1px solid var(--hairline-subtle)' }}>
                        {activeCode.filename ? <code>{activeCode.filename} · </code> : null}
                        {inlineCode(activeCode.note)}
                      </div>
                    )}
                    <pre className={styles.codePre}>
                      <code>{activeCode.code}</code>
                    </pre>
                  </div>
                )}
              </section>
            );
          })}

          {/* Primary Interactive Trace Lab */}
          {lesson.labId && (
            <section id="interactive-lab" tabIndex={-1} className={styles.sectionCard}>
              <h2>{labHeading}</h2>
              {lesson.slug === 'minimum-spanning-trees' && (
                <p>Compare the keys in this Dijkstra example with Prim’s algorithm. Dijkstra ranks the whole path from the source. Prim ranks the single edge that joins a new vertex to the tree.</p>
              )}
              <VisualLab labId={lesson.labId} initialPresetIndex={getLabEngine(lesson.labId)?.presets.findIndex(
                preset => lesson.sections.some(s => s.labPresetId === preset.id)
              )} />
            </section>
          )}

          {/* Timed Interview Rehearsal (Chapter 43) */}
          {lesson.interviewPrompts && lesson.interviewPrompts.length > 0 && (
            <div id="interview-rehearsal" tabIndex={-1}>
              <InterviewRehearsalPanel prompts={lesson.interviewPrompts} />
            </div>
          )}

          {/* Active Recall Questions */}
          {lesson.recallQuestions.length > 0 && (
            <section id="recall-questions" tabIndex={-1} className={styles.sectionCard}>
              <h2 style={{ fontSize: 20, fontWeight: 800 }}>Quick Active Recall Checks</h2>
              <p className="muted" style={{ fontSize: 14 }}>
                Formulate your own answer aloud or in notes before expanding the explanation.
              </p>
              {lesson.recallQuestions.map((rq, idx) => (
                <details key={rq.id} className={styles.recallCard}>
                  <summary>
                    Q{idx + 1}. {inlineCode(rq.question)}
                  </summary>
                  <div style={{ marginTop: 10, display: 'flex', flexDirection: 'column', gap: 6, fontSize: 14 }}>
                    {rq.hint && (
                      <p>
                        <strong>Hint:</strong> {inlineCode(rq.hint)}
                      </p>
                    )}
                    <p>
                      <strong>Answer:</strong> {inlineCode(rq.answer)}
                    </p>
                    <p style={{ color: 'var(--ink-secondary)' }}>
                      <strong>Why:</strong> {inlineCode(rq.explanation)}
                    </p>
                  </div>
                </details>
              ))}
            </section>
          )}

          {/* Linked Chapter Exercises */}
          {lesson.exerciseGroups.length > 0 && (
            <section id="practice-exercises" tabIndex={-1} className={styles.sectionCard}>
              <h2 style={{ fontSize: 20, fontWeight: 800 }}>
                Practice Exercises (Ch {currentChapter?.code})
              </h2>
              <ExerciseGroupPanel
                lessonSlug={lesson.slug}
                groups={lesson.exerciseGroups}
                preferredLanguage={effectiveLanguage}
                problemStates={problemStates}
                dsaLearnState={dsaLearnState}
                onProgressUpdated={onProgressUpdated}
              />
            </section>
          )}

          {/* Concise Revision Points */}
          {lesson.revisionPoints.length > 0 && (
            <section id="revision-points" tabIndex={-1} className={styles.sectionCard}>
              <h2 style={{ fontSize: 20, fontWeight: 800 }}>Concise Revision Checklist</h2>
              <ul className={styles.bulletList}>
                {lesson.revisionPoints.map((pt, idx) => (
                  <li key={idx}>{inlineCode(pt)}</li>
                ))}
              </ul>
            </section>
          )}

          {/* Notes Section */}
          <div id="lesson-notes" tabIndex={-1}>
            <DsaLearnNotesPanel
              key={lesson.slug}
              lessonSlug={lesson.slug}
              lessonTitle={lesson.title}
              dsaLearnState={dsaLearnState}
              onSaved={next => onStateChange(next)}
            />
          </div>

          {/* Next Lesson Navigation Card */}
          <footer className={styles.nextLessonCard}>
            <div>
              <span className="muted" style={{ fontSize: 12.5, fontWeight: 700, textTransform: 'uppercase' }}>
                {nextSlug ? 'Up Next' : 'Curriculum End'}
              </span>
              <h3 style={{ fontSize: 18, fontWeight: 800, marginTop: 2 }}>
                {nextSlug ? lessonMetaBySlug[nextSlug]?.title ?? nextSlug : 'Complete! Review & Practice Roadmap'}
              </h3>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
              {prevSlug && (
                <Link href={`/app/subjects/dsa/learn/${prevSlug}`} className="buttonSecondary">
                  <ChevronLeft size={16} aria-hidden="true" /> Previous
                </Link>
              )}
              {nextSlug ? (
                <Link href={`/app/subjects/dsa/learn/${nextSlug}`} className="buttonPrimary">
                  Next Lesson <ArrowRight size={16} aria-hidden="true" />
                </Link>
              ) : (
                <Link href="/app/subjects/dsa/learn?view=roadmap" className="buttonPrimary">
                  Open Roadmap <ArrowRight size={16} aria-hidden="true" />
                </Link>
              )}
            </div>
          </footer>
        </article>

        {/* Right Sticky Outline Panel */}
        {!readerSettings.bookView && (
          <aside className={styles.rightOutline} aria-label="On this page outline">
            <div className={styles.outlineTitle}>
              <span>On This Page</span>
              <span>~{remainingMinutes}m left</span>
            </div>
            <nav aria-label="Section outline">
              <ul className={styles.outlineList}>
                {outlineItems.map(item => (
                  <li key={item.id}>
                    <a
                      href={`#${item.id}`}
                      className={styles.outlineLink}
                      aria-current={activeSectionId === item.id ? 'location' : undefined}
                      onClick={e => {
                        e.preventDefault();
                        jumpToSection(item.id);
                      }}
                    >
                      {item.number && <span className={styles.outlineNumber}>{item.number}</span>}
                      <span>{inlineCode(item.label)}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </aside>
        )}
      </div>

      {/* Persistent Bottom Reader Toolbar (no dead assistant controls!) */}
      <div className={styles.bottomToolbar} role="region" aria-label="Lesson reader actions">
        <div className={styles.toolbarInner}>
          <div className={styles.toolbarGroup}>
            {prevSlug ? (
              <Link href={`/app/subjects/dsa/learn/${prevSlug}`} aria-label="Previous lesson" className={styles.toolbarBtn}>
                <ChevronLeft size={16} aria-hidden="true" />
                <span className={styles.toolbarLabel}>Prev</span>
              </Link>
            ) : (
              <button type="button" className={styles.toolbarBtn} disabled>
                <ChevronLeft size={16} aria-hidden="true" />
                <span className={styles.toolbarLabel}>Prev</span>
              </button>
            )}

            <button
              type="button"
              className={styles.toolbarBtn}
              aria-label="Notes" onClick={() => jumpToSection('lesson-notes')}
            >
              <FileText size={16} aria-hidden="true" />
              <span className={styles.toolbarLabel}>Notes</span>
            </button>

            <button
              type="button"
              className={styles.toolbarBtn}
              aria-pressed={isStarred}
              aria-label="Star lesson" onClick={toggleStar}
            >
              <Star size={16} aria-hidden="true" />
              <span className={styles.toolbarLabel}>{isStarred ? 'Starred' : 'Star'}</span>
            </button>
          </div>

          <div className={styles.toolbarGroup}>
            <button
              type="button"
              className={`${styles.toolbarBtn} ${isCompleted ? '' : styles.toolbarPrimary}`}
              aria-pressed={isCompleted}
              aria-label={isCompleted ? 'Undo Complete' : 'Mark Complete'} onClick={toggleComplete}
            >
              <CheckCircle2 size={16} aria-hidden="true" />
              <span className={styles.toolbarLabel}>{isCompleted ? 'Undo Complete' : 'Mark Complete'}</span>
            </button>

            {nextSlug && (
              <Link href={`/app/subjects/dsa/learn/${nextSlug}`} aria-label="Next lesson" className={styles.toolbarBtn}>
                <span className={styles.toolbarLabel}>Next</span>
                <ChevronRight size={16} aria-hidden="true" />
              </Link>
            )}
          </div>

          <div className={styles.toolbarGroup}>
            <button
              type="button"
              className={styles.toolbarBtn}
              onClick={() => setSettingsOpen(true)}
              aria-label="Reading settings"
            >
              <SlidersHorizontal size={16} aria-hidden="true" />
              <span className={styles.toolbarLabel}>Settings</span>
            </button>

            <button
              type="button"
              className={styles.toolbarBtn}
              aria-pressed={readerSettings.bookView}
              onClick={() => updateReaderSettings({ bookView: !readerSettings.bookView })}
              aria-label="Toggle Book View focus mode"
            >
              <BookOpen size={16} aria-hidden="true" />
              <span className={styles.toolbarLabel}>Book View</span>
            </button>

            <button
              type="button"
              className={styles.toolbarBtn}
              aria-pressed={isFullscreen}
              onClick={() => void toggleFullscreen()}
              aria-label="Toggle fullscreen"
            >
              {isFullscreen ? (
                <Minimize size={16} aria-hidden="true" />
              ) : (
                <Maximize size={16} aria-hidden="true" />
              )}
              <span className={styles.toolbarLabel}>Fullscreen</span>
            </button>
          </div>
        </div>
      </div>

      {/* Responsive Mobile/Tablet Curriculum Drawer (<dialog>) */}
      <dialog
        ref={mobileDrawerRef}
        className={styles.drawerDialog}
        aria-label="DSA Learn course navigation drawer"
        onClose={() => setMobileDrawerOpen(false)}
        onClick={e => {
          if (e.target === mobileDrawerRef.current) setMobileDrawerOpen(false);
        }}
        onTouchStart={(e: TouchEvent<HTMLDialogElement>) => {
          touchStartXRef.current = e.touches[0]?.clientX ?? null;
        }}
        onTouchEnd={(e: TouchEvent<HTMLDialogElement>) => {
          const startX = touchStartXRef.current;
          const endX = e.changedTouches[0]?.clientX ?? startX;
          if (startX !== null && endX !== null && startX - endX > 64) {
            setMobileDrawerOpen(false);
          }
          touchStartXRef.current = null;
        }}
      >
        <div className={styles.drawerBody}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <strong style={{ fontSize: 16 }}>DSA Learn Contents</strong>
            <button
              type="button"
              className={styles.iconBtn}
              onClick={() => setMobileDrawerOpen(false)}
              aria-label="Close contents drawer"
            >
              <X size={16} aria-hidden="true" /> Close
            </button>
          </div>
          {renderSidebarTree(true)}
        </div>
      </dialog>

      {/* Reading Settings Dialog */}
      <dialog
        ref={settingsDialogRef}
        className={styles.settingsDialog}
        aria-label="Reading typography and layout settings"
        onClose={() => setSettingsOpen(false)}
        onClick={e => {
          if (e.target === settingsDialogRef.current) setSettingsOpen(false);
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 style={{ fontSize: 18, fontWeight: 800 }}>Reading Settings</h2>
          <button
            type="button"
            className={styles.iconBtn}
            onClick={() => setSettingsOpen(false)}
            aria-label="Close reading settings"
          >
            <X size={16} aria-hidden="true" /> Done
          </button>
        </div>

        <div className={styles.settingsGrid}>
          <div className={styles.settingRow}>
            <span>Text Size</span>
            <div className={styles.settingOptions}>
              {(
                [
                  ['sm', 'Small'],
                  ['md', 'Default'],
                  ['lg', 'Large'],
                ] as const
              ).map(([val, label]) => (
                <button
                  key={val}
                  type="button"
                  className={styles.miniChip}
                  aria-pressed={readerSettings.fontSize === val}
                  onClick={() => updateReaderSettings({ fontSize: val })}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className={styles.settingRow}>
            <span>Line Spacing</span>
            <div className={styles.settingOptions}>
              {(
                [
                  ['compact', 'Compact'],
                  ['comfortable', 'Comfortable'],
                  ['relaxed', 'Relaxed'],
                ] as const
              ).map(([val, label]) => (
                <button
                  key={val}
                  type="button"
                  className={styles.miniChip}
                  aria-pressed={readerSettings.lineHeight === val}
                  onClick={() => updateReaderSettings({ lineHeight: val })}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className={styles.settingRow}>
            <span>Column Width</span>
            <div className={styles.settingOptions}>
              {(
                [
                  ['narrow', 'Focused (620px)'],
                  ['standard', 'Standard (720px)'],
                  ['wide', 'Wide (860px)'],
                ] as const
              ).map(([val, label]) => (
                <button
                  key={val}
                  type="button"
                  className={styles.miniChip}
                  aria-pressed={readerSettings.width === val}
                  onClick={() => updateReaderSettings({ width: val })}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </dialog>
    </div>
  );
}

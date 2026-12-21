'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  MessageSquare,
  Pencil,
  Plus,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { WorkspaceSkeleton } from '@/components/ui/WorkspaceSkeleton';
import { formatModuleStatus } from '@/lib/curriculum/display';
import { ProgressRepository } from '@/lib/db/progress-repository';
import type {
  CareerPrepWithEligibilityV2,
  MockInterviewV2,
  ModuleProgressMapV2,
  StarStoryV2,
} from '@/lib/db/types';
import styles from '../Career.module.scss';

const MOCK_PHASES = [
  { time: '0–5 min', title: 'Clarify & Constraints', desc: 'Restate problem, confirm inputs, outputs, edge cases (empty, negative, max size).' },
  { time: '5–12 min', title: 'Design & Complexity', desc: 'Discuss brute force, formulate optimal approach, state time & space complexity before coding.' },
  { time: '12–30 min', title: 'Clean Implementation', desc: 'Write readable, modular code with clean variable names; explain logic while typing.' },
  { time: '30–38 min', title: 'Edge Case Testing', desc: 'Dry-run with sample test cases, trace off-by-one boundaries, fix bugs calmly.' },
  { time: '38–45 min', title: 'Optimization & Trade-offs', desc: 'Discuss alternative data structures, concurrency, or scaling considerations.' },
];

const STAR_STARTER_PROMPTS = [
  { title: 'Difficult Bug Diagnosis', desc: 'Diagnosing an off-by-one error or database connection leak using logs and tests.' },
  { title: 'Technical Collaboration', desc: 'Working through a merge conflict or design disagreement on an API contract.' },
  { title: 'Rapid Tool Adoption', desc: 'Learning FastAPI or PostgreSQL migrations within days to deliver a functional project.' },
  { title: 'Accepting Constructive Critique', desc: 'Incorporating peer code review feedback to simplify a complex function.' },
  { title: 'Simplifying Overengineered Code', desc: 'Refactoring redundant logic into a clean, testable design.' },
  { title: 'Accountability After Failure', desc: 'Addressing a failed mock or broken test suite with disciplined root-cause analysis.' },
];

const PLACEMENT_MODULES = [
  { id: 'm-interview', title: 'Interview Execution & Coding Mocks', target: '45-min think-aloud + dry runs' },
  { id: 'm-lld', title: 'Low-Level Design (LLD)', target: 'SOLID, Strategy/Factory patterns, clean classes' },
  { id: 'm-hld', title: 'High-Level System Design (HLD)', target: 'Caching, queues, sharding, tradeoffs' },
  { id: 'm-oa', title: 'Aptitude & Online Assessments (OA)', target: 'Timed quant, logical, and SQL/DSA drills' },
];

const RUBRIC_CRITERIA = [
  { key: 'Problem framing & edge cases', label: 'Problem framing & edge cases' },
  { key: 'Approach & complexity', label: 'Approach & complexity' },
  { key: 'Code quality & debugging', label: 'Code quality & debugging' },
  { key: 'Communication & clarity', label: 'Communication & clarity' },
] as const;

const RUBRIC_SCORE_LABELS: Record<0 | 1 | 2, string> = {
  0: '0 · Needs re-study',
  1: '1 · Solved with hints',
  2: '2 · Hire-ready',
};

const PROJECT_OPTIONS = [
  { id: 'project-a', label: 'Project A · TaskFlow' },
  { id: 'project-b', label: 'Project B · CampusFlow' },
  { id: 'project-c', label: 'Project C · AI Codebase Assistant' },
] as const;

function todayIsoDate(): string {
  return new Date().toISOString().slice(0, 10);
}

export default function PlacementsPage() {
  const [careerPrep, setCareerPrep] = useState<CareerPrepWithEligibilityV2 | null>(null);
  const [modulesProgress, setModulesProgress] = useState<ModuleProgressMapV2>({});
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  // STAR Story Dialog state
  const storyDialogRef = useRef<HTMLDialogElement>(null);
  const [isStoryModalOpen, setIsStoryModalOpen] = useState(false);
  const [editingStoryId, setEditingStoryId] = useState<string | null>(null);
  const [storyTitle, setStoryTitle] = useState('');
  const [storySituation, setStorySituation] = useState('');
  const [storyTask, setStoryTask] = useState('');
  const [storyAction, setStoryAction] = useState('');
  const [storyResult, setStoryResult] = useState('');
  const [storyProjectIds, setStoryProjectIds] = useState<string[]>([]);

  // Mock Interview Dialog state
  const mockDialogRef = useRef<HTMLDialogElement>(null);
  const [isMockModalOpen, setIsMockModalOpen] = useState(false);
  const [mockDate, setMockDate] = useState(todayIsoDate);
  const [mockKind, setMockKind] = useState<MockInterviewV2['kind']>('dsa');
  const [mockInterviewer, setMockInterviewer] = useState<MockInterviewV2['interviewerType']>('self_timed');
  const [mockDuration, setMockDuration] = useState(45);
  const [mockRubric, setMockRubric] = useState<Record<string, 0 | 1 | 2>>({
    'Problem framing & edge cases': 1,
    'Approach & complexity': 1,
    'Code quality & debugging': 1,
    'Communication & clarity': 1,
  });
  const [mockNotes, setMockNotes] = useState('');
  const [mockActionItemsText, setMockActionItemsText] = useState('');

  // Confirm Delete Dialog state
  const confirmDialogRef = useRef<HTMLDialogElement>(null);
  const [pendingDelete, setPendingDelete] = useState<{
    kind: 'story' | 'mock';
    id: string;
    label: string;
  } | null>(null);

  const loadData = useCallback(async () => {
    try {
      const [prep, mods] = await Promise.all([
        ProgressRepository.getV2CareerPrep(),
        ProgressRepository.getV2ModulesProgress(),
      ]);
      setCareerPrep(prep);
      setModulesProgress(mods);
      setError('');
    } catch {
      setError('Placement preparation records could not be loaded.');
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  useEffect(() => {
    const dialog = storyDialogRef.current;
    if (!dialog) return;
    if (isStoryModalOpen && !dialog.open) dialog.showModal();
    if (!isStoryModalOpen && dialog.open) dialog.close();
  }, [isStoryModalOpen]);

  useEffect(() => {
    const dialog = mockDialogRef.current;
    if (!dialog) return;
    if (isMockModalOpen && !dialog.open) dialog.showModal();
    if (!isMockModalOpen && dialog.open) dialog.close();
  }, [isMockModalOpen]);

  useEffect(() => {
    const dialog = confirmDialogRef.current;
    if (!dialog) return;
    if (pendingDelete && !dialog.open) dialog.showModal();
    if (!pendingDelete && dialog.open) dialog.close();
  }, [pendingDelete]);

  const openNewStoryModal = (templateTitle?: string, templateDesc?: string) => {
    setEditingStoryId(null);
    setStoryTitle(templateTitle ?? '');
    setStorySituation(templateDesc ?? '');
    setStoryTask('');
    setStoryAction('');
    setStoryResult('');
    setStoryProjectIds([]);
    setIsStoryModalOpen(true);
  };

  const openEditStoryModal = (story: StarStoryV2) => {
    setEditingStoryId(story.id);
    setStoryTitle(story.title);
    setStorySituation(story.situation);
    setStoryTask(story.task);
    setStoryAction(story.action);
    setStoryResult(story.result);
    setStoryProjectIds([...story.linkedProjectIds]);
    setIsStoryModalOpen(true);
  };

  const toggleProjectLink = (projId: string) => {
    setStoryProjectIds(prev =>
      prev.includes(projId) ? prev.filter(p => p !== projId) : [...prev, projId]
    );
  };

  const handleSaveStory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!careerPrep || !storyTitle.trim() || saving) return;
    setSaving(true);
    try {
      const now = new Date().toISOString();
      const record: StarStoryV2 = {
        id: editingStoryId ?? `star_${Date.now()}`,
        title: storyTitle.trim(),
        situation: storySituation.trim(),
        task: storyTask.trim(),
        action: storyAction.trim(),
        result: storyResult.trim(),
        linkedObjectiveIds: [],
        linkedProjectIds: storyProjectIds,
        updatedAt: now,
      };
      const nextStories = editingStoryId
        ? careerPrep.starStories.map(s => (s.id === editingStoryId ? record : s))
        : [record, ...careerPrep.starStories];

      const saved = await ProgressRepository.saveV2CareerPrep({ starStories: nextStories });
      setCareerPrep(saved);
      setIsStoryModalOpen(false);
      setError('');
    } catch {
      setError('Could not save STAR story.');
    } finally {
      setSaving(false);
    }
  };

  const openNewMockModal = () => {
    setMockDate(todayIsoDate());
    setMockKind('dsa');
    setMockInterviewer('self_timed');
    setMockDuration(45);
    setMockRubric({
      'Problem framing & edge cases': 1,
      'Approach & complexity': 1,
      'Code quality & debugging': 1,
      'Communication & clarity': 1,
    });
    setMockNotes('');
    setMockActionItemsText('');
    setIsMockModalOpen(true);
  };

  const handleSaveMock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!careerPrep || saving) return;
    setSaving(true);
    try {
      const actionItems = mockActionItemsText
        .split('\n')
        .map(line => line.trim())
        .filter(Boolean);

      const newMock: MockInterviewV2 = {
        id: `mock_${Date.now()}`,
        date: mockDate,
        kind: mockKind,
        interviewerType: mockInterviewer,
        rubricScores: { ...mockRubric },
        notes: mockNotes.trim(),
        actionItems,
        durationMinutes: Math.max(5, Math.min(300, Math.round(Number(mockDuration) || 45))),
      };
      const saved = await ProgressRepository.saveV2CareerPrep({
        mockInterviews: [newMock, ...careerPrep.mockInterviews],
      });
      setCareerPrep(saved);
      setIsMockModalOpen(false);
      setError('');
    } catch {
      setError('Could not save mock interview.');
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!careerPrep || !pendingDelete || saving) return;
    setSaving(true);
    try {
      if (pendingDelete.kind === 'story') {
        const saved = await ProgressRepository.saveV2CareerPrep({
          starStories: careerPrep.starStories.filter(s => s.id !== pendingDelete.id),
        });
        setCareerPrep(saved);
      } else {
        const saved = await ProgressRepository.saveV2CareerPrep({
          mockInterviews: careerPrep.mockInterviews.filter(m => m.id !== pendingDelete.id),
        });
        setCareerPrep(saved);
      }
      setPendingDelete(null);
      setError('');
    } catch {
      setError('Could not remove item.');
    } finally {
      setSaving(false);
    }
  };

  const avgMockScore = (() => {
    const mocks = careerPrep?.mockInterviews ?? [];
    if (mocks.length === 0) return null;
    let sum = 0;
    let count = 0;
    for (const mock of mocks) {
      for (const score of Object.values(mock.rubricScores)) {
        sum += score;
        count += 1;
      }
    }
    return count > 0 ? (sum / count).toFixed(1) : null;
  })();

  return (
    <AppShell>
      <div className={styles.page}>
        <header className={styles.header}>
          <div className={styles.headerCopy}>
            <span className={styles.eyebrow}>PLACEMENT &amp; INTERVIEW WORKSPACE</span>
            <h1 className={styles.title}>Prepare to tell your story.</h1>
            <p className={styles.subtitle}>
              Build your behavioral STAR story bank linked to real projects, score timed mock interviews on an honest 0–2 rubric, and connect directly to LLD, HLD, and OA modules.
            </p>
          </div>
          <div className={styles.headerActions}>
            <button type="button" className="buttonSecondary" onClick={() => openNewStoryModal()}>
              <Plus size={15} aria-hidden="true" /> Add STAR Story
            </button>
            <button type="button" className="buttonPrimary" onClick={openNewMockModal}>
              <Plus size={15} aria-hidden="true" /> Log Mock Interview
            </button>
          </div>
        </header>

        {error && (
          <div className={styles.errorBanner} role="alert">
            <span>{error}</span>
            <button type="button" className="buttonSecondary" onClick={loadData}>
              Retry
            </button>
          </div>
        )}

        {!careerPrep ? (
          <WorkspaceSkeleton />
        ) : (
          <>
            <div className={styles.twoCol}>
              <section className={styles.section} aria-labelledby="star-bank-heading">
                <div className={styles.sectionHeader}>
                  <h2 id="star-bank-heading" className={styles.sectionTitle}>
                    <MessageSquare size={18} aria-hidden="true" />
                    <span>STAR Behavioral Story Bank</span>
                  </h2>
                  <span className={styles.sectionCount}>
                    {careerPrep.starStories.length} saved
                  </span>
                </div>

                {careerPrep.starStories.length === 0 ? (
                  <div className={styles.emptyState}>
                    <h3>No saved STAR stories yet</h3>
                    <p>
                      Draft concrete engineering stories from Project A/B or pick a starter prompt below to save your first behavioral answer.
                    </p>
                  </div>
                ) : (
                  <div className={styles.storyList}>
                    {careerPrep.starStories.map(story => (
                      <article key={story.id} className={styles.storyCard}>
                        <div className={styles.storyHeader}>
                          <h3>{story.title}</h3>
                          <div className={styles.pillRow}>
                            {story.linkedProjectIds.map(pid => (
                              <span key={pid} className={`${styles.badge} ${styles.badgeAccent}`}>
                                {pid}
                              </span>
                            ))}
                            <button
                              type="button"
                              className={styles.iconBtn}
                              aria-label={`Edit ${story.title}`}
                              onClick={() => openEditStoryModal(story)}
                            >
                              <Pencil size={15} aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              className={`${styles.iconBtn} ${styles.iconBtnDanger}`}
                              aria-label={`Delete ${story.title}`}
                              onClick={() =>
                                setPendingDelete({ kind: 'story', id: story.id, label: story.title })
                              }
                            >
                              <Trash2 size={15} aria-hidden="true" />
                            </button>
                          </div>
                        </div>
                        <div className={styles.starGrid}>
                          <div className={styles.starCell}>
                            <strong>Situation</strong>
                            <p>{story.situation || '—'}</p>
                          </div>
                          <div className={styles.starCell}>
                            <strong>Task</strong>
                            <p>{story.task || '—'}</p>
                          </div>
                          <div className={styles.starCell}>
                            <strong>Action</strong>
                            <p>{story.action || '—'}</p>
                          </div>
                          <div className={styles.starCell}>
                            <strong>Result</strong>
                            <p>{story.result || '—'}</p>
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                )}

                <div>
                  <div className={styles.sectionHeader} style={{ marginBottom: '10px' }}>
                    <span className={styles.statLabel}>6 Core Behavioral Prompts (1-click draft)</span>
                  </div>
                  <div className={styles.promptGrid}>
                    {STAR_STARTER_PROMPTS.map(prompt => (
                      <div key={prompt.title} className={styles.promptTemplate}>
                        <strong>{prompt.title}</strong>
                        <p>{prompt.desc}</p>
                        <button
                          type="button"
                          className="buttonSecondary"
                          onClick={() => openNewStoryModal(prompt.title, prompt.desc)}
                        >
                          Draft this story
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </section>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                <section className={styles.section} aria-labelledby="mock-log-heading">
                  <div className={styles.sectionHeader}>
                    <h2 id="mock-log-heading" className={styles.sectionTitle}>
                      <ShieldCheck size={18} aria-hidden="true" />
                      <span>Mock Interview Log (0–2 Rubric)</span>
                    </h2>
                    <span className={styles.sectionCount}>
                      {careerPrep.mockInterviews.length} logged
                      {avgMockScore !== null ? ` · avg ${avgMockScore}/2.0` : ''}
                    </span>
                  </div>

                  {careerPrep.mockInterviews.length === 0 ? (
                    <div className={styles.emptyState}>
                      <h3>No mock interviews logged yet</h3>
                      <p>
                        Score yourself honestly: 0 = Needs re-study, 1 = Solved with hints, 2 = Hire-ready.
                      </p>
                      <button type="button" className="buttonPrimary" onClick={openNewMockModal}>
                        <Plus size={15} aria-hidden="true" /> Log your first mock
                      </button>
                    </div>
                  ) : (
                    <div className={styles.mockList}>
                      {careerPrep.mockInterviews.map(mock => (
                        <article key={mock.id} className={styles.mockCard}>
                          <div className={styles.mockHeader}>
                            <div>
                              <h3>
                                {mock.kind.replace('_', ' ').toUpperCase()} · {mock.date}
                              </h3>
                              <p className={styles.proofMeta}>
                                {mock.interviewerType.replace('_', ' ')} · {mock.durationMinutes} min
                              </p>
                            </div>
                            <button
                              type="button"
                              className={`${styles.iconBtn} ${styles.iconBtnDanger}`}
                              aria-label={`Delete ${mock.kind} mock on ${mock.date}`}
                              onClick={() =>
                                setPendingDelete({
                                  kind: 'mock',
                                  id: mock.id,
                                  label: `${mock.kind.toUpperCase()} mock (${mock.date})`,
                                })
                              }
                            >
                              <Trash2 size={15} aria-hidden="true" />
                            </button>
                          </div>

                          <div className={styles.rubricGrid}>
                            {Object.entries(mock.rubricScores).map(([criterion, score]) => (
                              <div key={criterion} data-rating={score} className={styles.rubricPill}>
                                <span>{criterion}</span>
                                <span
                                  className={`${styles.badge} ${
                                    score === 2
                                      ? styles.badgeSuccess
                                      : score === 1
                                        ? styles.badgeWarning
                                        : styles.badgeDanger
                                  }`}
                                >
                                  {score}/2 · {score === 2 ? "Ready" : score === 1 ? "With hints" : "Review"}
                                </span>
                              </div>
                            ))}
                          </div>

                          {mock.notes && <p className={styles.appNotes}>{mock.notes}</p>}

                          {mock.actionItems.length > 0 && (
                            <ul className={styles.actionItemsList}>
                              {mock.actionItems.map((item, idx) => (
                                <li key={idx}>{item}</li>
                              ))}
                            </ul>
                          )}
                        </article>
                      ))}
                    </div>
                  )}
                </section>

                <section className={styles.section} aria-labelledby="mock-structure-heading">
                  <div className={styles.sectionHeader}>
                    <h2 id="mock-structure-heading" className={styles.sectionTitle}>
                      <Clock size={18} aria-hidden="true" />
                      <span>45-Minute Coding Mock Structure</span>
                    </h2>
                  </div>
                  <div className={styles.mockPhaseList}>
                    {MOCK_PHASES.map(phase => (
                      <div key={phase.title} className={styles.mockPhaseItem}>
                        <div className={styles.mockPhaseTop}>
                          <strong>{phase.title}</strong>
                          <span className={styles.mockTime}>{phase.time}</span>
                        </div>
                        <p className={styles.mockDesc}>{phase.desc}</p>
                      </div>
                    ))}
                  </div>
                </section>

                <section className={styles.section} aria-labelledby="placement-modules-heading">
                  <div className={styles.sectionHeader}>
                    <h2 id="placement-modules-heading" className={styles.sectionTitle}>
                      <BookOpen size={18} aria-hidden="true" />
                      <span>Aptitude, LLD, HLD &amp; Interview Modules</span>
                    </h2>
                  </div>
                  <div className={styles.proofList}>
                    {PLACEMENT_MODULES.map(mod => {
                      const status = modulesProgress[mod.id]?.status ?? 'not_started';
                      const done = status === 'evidence_logged' || status === 'mastered';
                      return (
                        <div key={mod.id} className={styles.proofRow}>
                          <div>
                            <div className={styles.proofTitle}>{mod.title}</div>
                            <div className={styles.proofMeta}>
                              {mod.target} ·{' '}
                              <span className={styles.mono}>
                                {formatModuleStatus(status)}
                              </span>
                            </div>
                          </div>
                          <Link href={`/app/learn/module/${mod.id}`} className="buttonSecondary">
                            {done ? (
                              <>
                                <CheckCircle2 size={14} aria-hidden="true" /> Review
                              </>
                            ) : (
                              <>
                                Open <ArrowRight size={14} aria-hidden="true" />
                              </>
                            )}
                          </Link>
                        </div>
                      );
                    })}
                  </div>
                </section>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Add / Edit STAR Story Native Dialog */}
      <dialog
        ref={storyDialogRef}
        className={styles.dialog}
        aria-labelledby="story-dialog-title"
        onCancel={e => {
          e.preventDefault();
          setIsStoryModalOpen(false);
        }}
        onClick={e => {
          if (e.target === e.currentTarget) setIsStoryModalOpen(false);
        }}
      >
        <div className={styles.dialogHeader}>
          <h2 id="story-dialog-title">{editingStoryId ? 'Edit STAR Story' : 'Add STAR Story'}</h2>
          <button
            type="button"
            className={styles.iconBtn}
            onClick={() => setIsStoryModalOpen(false)}
            aria-label="Close STAR story dialog"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <form className={styles.form} onSubmit={handleSaveStory}>
          <div className={styles.field}>
            <label className={styles.label} htmlFor="star-title">
              Story Title *
            </label>
            <input
              id="star-title"
              type="text"
              required
              className={styles.input}
              placeholder="e.g. Fixing N+1 query bottleneck in TaskFlow"
              value={storyTitle}
              onChange={e => setStoryTitle(e.target.value)}
            />
          </div>

          <div className={styles.field}>
            <label className={styles.label} htmlFor="star-situation">
              Situation
            </label>
            <textarea
              id="star-situation"
              className={styles.textarea}
              placeholder="Context and constraints…"
              value={storySituation}
              onChange={e => setStorySituation(e.target.value)}
            />
          </div>

          <div className={styles.field}>
            <label className={styles.label} htmlFor="star-task">
              Task
            </label>
            <textarea
              id="star-task"
              className={styles.textarea}
              placeholder="What you were responsible for…"
              value={storyTask}
              onChange={e => setStoryTask(e.target.value)}
            />
          </div>

          <div className={styles.field}>
            <label className={styles.label} htmlFor="star-action">
              Action
            </label>
            <textarea
              id="star-action"
              className={styles.textarea}
              placeholder="Specific engineering steps you took…"
              value={storyAction}
              onChange={e => setStoryAction(e.target.value)}
            />
          </div>

          <div className={styles.field}>
            <label className={styles.label} htmlFor="star-result">
              Result
            </label>
            <textarea
              id="star-result"
              className={styles.textarea}
              placeholder="Measurable outcome, tests added, or lesson learned…"
              value={storyResult}
              onChange={e => setStoryResult(e.target.value)}
            />
          </div>

          <div className={styles.field}>
            <span className={styles.label}>Linked Projects</span>
            <div className={styles.pillRow}>
              {PROJECT_OPTIONS.map(proj => {
                const selected = storyProjectIds.includes(proj.id);
                return (
                  <button
                    key={proj.id}
                    type="button"
                    aria-pressed={selected}
                    className={`${styles.filterChip} ${selected ? styles.filterActive : ''}`}
                    onClick={() => toggleProjectLink(proj.id)}
                  >
                    {proj.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className={styles.formActions}>
            <button type="button" className="buttonSecondary" onClick={() => setIsStoryModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="buttonPrimary" disabled={saving || !storyTitle.trim()}>
              {editingStoryId ? 'Update Story' : 'Save Story'}
            </button>
          </div>
        </form>
      </dialog>

      {/* Log Mock Interview Native Dialog */}
      <dialog
        ref={mockDialogRef}
        className={styles.dialog}
        aria-labelledby="mock-dialog-title"
        onCancel={e => {
          e.preventDefault();
          setIsMockModalOpen(false);
        }}
        onClick={e => {
          if (e.target === e.currentTarget) setIsMockModalOpen(false);
        }}
      >
        <div className={styles.dialogHeader}>
          <h2 id="mock-dialog-title">Log Mock Interview</h2>
          <button
            type="button"
            className={styles.iconBtn}
            onClick={() => setIsMockModalOpen(false)}
            aria-label="Close mock interview dialog"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <form className={styles.form} onSubmit={handleSaveMock}>
          <div className={styles.fieldRow}>
            <div className={styles.field}>
              <label className={styles.label} htmlFor="mock-date">
                Date
              </label>
              <input
                id="mock-date"
                type="date"
                required
                className={styles.input}
                value={mockDate}
                onChange={e => setMockDate(e.target.value)}
              />
            </div>

            <div className={styles.field}>
              <label className={styles.label} htmlFor="mock-duration">
                Duration (min)
              </label>
              <input
                id="mock-duration"
                type="number"
                min={5}
                max={300}
                required
                className={styles.input}
                value={mockDuration}
                onChange={e => setMockDuration(Number(e.target.value))}
              />
            </div>
          </div>

          <div className={styles.fieldRow}>
            <div className={styles.field}>
              <label className={styles.label} htmlFor="mock-kind">
                Round Type
              </label>
              <select
                id="mock-kind"
                className={styles.select}
                value={mockKind}
                onChange={e => setMockKind(e.target.value as MockInterviewV2['kind'])}
              >
                <option value="dsa">DSA Coding</option>
                <option value="lld">Low-Level Design (LLD)</option>
                <option value="system_design">System Design (HLD)</option>
                <option value="behavioral">Behavioral (STAR)</option>
                <option value="backend">Backend / API / SQL</option>
                <option value="mixed">Mixed Panel</option>
              </select>
            </div>

            <div className={styles.field}>
              <label className={styles.label} htmlFor="mock-interviewer">
                Interviewer
              </label>
              <select
                id="mock-interviewer"
                className={styles.select}
                value={mockInterviewer}
                onChange={e => setMockInterviewer(e.target.value as MockInterviewV2['interviewerType'])}
              >
                <option value="self_timed">Self-Timed</option>
                <option value="peer">Peer</option>
                <option value="mentor">Mentor</option>
                <option value="external">External Mock</option>
              </select>
            </div>
          </div>

          <div className={styles.field}>
            <span className={styles.label}>0–2 Rubric Scores</span>
            {RUBRIC_CRITERIA.map(crit => (
              <div key={crit.key} className={styles.proofRow}>
                <span style={{ fontSize: '13px', fontWeight: 500 }}>{crit.label}</span>
                <select
                  data-rating={mockRubric[crit.key] ?? 1} aria-label={crit.label}
                  className={styles.select}
                  style={{ width: 'auto' }}
                  value={mockRubric[crit.key] ?? 1}
                  onChange={e =>
                    setMockRubric(prev => ({
                      ...prev,
                      [crit.key]: Number(e.target.value) as 0 | 1 | 2,
                    }))
                  }
                >
                  <option value={0}>{RUBRIC_SCORE_LABELS[0]}</option>
                  <option value={1}>{RUBRIC_SCORE_LABELS[1]}</option>
                  <option value={2}>{RUBRIC_SCORE_LABELS[2]}</option>
                </select>
              </div>
            ))}
          </div>

          <div className={styles.field}>
            <label className={styles.label} htmlFor="mock-notes">
              Observations &amp; Missed Cases
            </label>
            <textarea
              id="mock-notes"
              className={styles.textarea}
              placeholder="Where did you stall? What complexity or edge case needed hints?"
              value={mockNotes}
              onChange={e => setMockNotes(e.target.value)}
            />
          </div>

          <div className={styles.field}>
            <label className={styles.label} htmlFor="mock-actions">
              Action Items (one per line)
            </label>
            <textarea
              id="mock-actions"
              className={styles.textarea}
              placeholder="Reattempt LeetCode 207 independently in 3 days&#10;Practice dry-running empty input first"
              value={mockActionItemsText}
              onChange={e => setMockActionItemsText(e.target.value)}
            />
          </div>

          <div className={styles.formActions}>
            <button type="button" className="buttonSecondary" onClick={() => setIsMockModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="buttonPrimary" disabled={saving}>
              Save Mock Log
            </button>
          </div>
        </form>
      </dialog>

      {/* Accessible Native Delete Confirmation Dialog */}
      <dialog
        ref={confirmDialogRef}
        className={`${styles.dialog} ${styles.confirmDialog}`}
        aria-labelledby="confirm-delete-title"
        onCancel={e => {
          e.preventDefault();
          setPendingDelete(null);
        }}
        onClick={e => {
          if (e.target === e.currentTarget) setPendingDelete(null);
        }}
      >
        <div className={styles.dialogHeader}>
          <h2 id="confirm-delete-title">Remove item?</h2>
          <button
            type="button"
            className={styles.iconBtn}
            onClick={() => setPendingDelete(null)}
            aria-label="Cancel removal"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>
        <p className={styles.dialogBody}>
          Remove <strong>{pendingDelete?.label}</strong> from your saved placement prep? This action cannot be undone.
        </p>
        <div className={styles.formActions}>
          <button type="button" className="buttonSecondary" onClick={() => setPendingDelete(null)}>
            Keep
          </button>
          <button type="button" className={styles.buttonDanger} onClick={confirmDelete} disabled={saving}>
            Delete
          </button>
        </div>
      </dialog>
    </AppShell>
  );
}

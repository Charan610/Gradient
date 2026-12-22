'use client';
import { milestoneDone, projectDescription } from '@/lib/curriculum/project-summary';

import React, { use, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Check, ExternalLink, HelpCircle, Plus, Trash2 } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { useV2Workspace } from '@/components/courses/useStudyLibrary';
import { findCourseModule } from '@/lib/curriculum/course-index';
import {
  getEnrichedProjectById,
} from '@/lib/curriculum/project-reader';
import { PROJECT_TEMPLATES } from '@/lib/db/curriculum-data';
import {
  getBridgedProjectState,
  saveProjectProgress,
  saveV2ProjectExtension,
} from '@/lib/db/progress-repository';
import styles from '../Projects.module.scss';

interface PageProps {
  params: Promise<{
    projectId: string;
  }>;
}

function isValidHttpsOrEmpty(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' && parsed.hostname.length > 0;
  } catch {
    return false;
  }
}

export default function ProjectDetailPage({ params }: PageProps) {
  const resolvedParams = use(params);
  const proj = getEnrichedProjectById(resolvedParams.projectId);
  const { preferences } = useV2Workspace();

  const template = useMemo(
    () => (proj ? PROJECT_TEMPLATES.find(t => t.id === proj.legacyProjectId) : undefined),
    [proj]
  );

  const [milestonesMap, setMilestonesMap] = useState<Record<string, boolean>>({});
  const [repoUrl, setRepoUrl] = useState('');
  const [notes, setNotes] = useState('');
  const [deployedDemoUrl, setDeployedDemoUrl] = useState('');
  const [diagramSummary, setDiagramSummary] = useState('');
  const [testSuiteSummary, setTestSuiteSummary] = useState('');
  const [resumeBullets, setResumeBullets] = useState<string[]>(['']);
  const [saving, setSaving] = useState(false);
  const [saveFeedback, setSaveFeedback] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);

  useEffect(() => {
    if (!proj) return;
    let active = true;
    void getBridgedProjectState('local_user', proj.id)
      .then(bridged => {
        if (!active) return;
        setMilestonesMap(bridged.legacy.milestones);
        setRepoUrl(bridged.legacy.repoUrl);
        setNotes(bridged.legacy.notes);
        setDeployedDemoUrl(bridged.extension.deployedDemoUrl ?? '');
        setDiagramSummary(bridged.extension.diagramSummary);
        setTestSuiteSummary(bridged.extension.testSuiteSummary);
        setResumeBullets(
          bridged.extension.resumeBullets.length > 0
            ? bridged.extension.resumeBullets
            : ['']
        );
      })
      .catch(() => {
        if (active) {
          setSaveError('Saved project records could not be parsed cleanly.');
        }
      });
    return () => {
      active = false;
    };
  }, [proj]);

  if (!proj) {
    return (
      <AppShell>
        <div className={styles.page}>
          <Link href="/app/projects" className={styles.backLink}>
            <ArrowLeft size={14} aria-hidden="true" />
            <span>Back to Projects</span>
          </Link>
          <div className={styles.panel}>
            <h1 className={styles.title}>Project not found</h1>
            <p className={styles.description}>
              Try TaskFlow (Project A), CampusFlow (Project B), or AI Search (Project C).
            </p>
            <Link href="/app/projects" className="buttonSecondary">
              View all projects
            </Link>
          </div>
        </div>
      </AppShell>
    );
  }

  const activeBackend = preferences?.backend ?? 'fastapi';
  const trackModuleIds =
    activeBackend === 'spring' ? proj.modulesSpring : proj.modulesFastapi;
  const linkedModuleIds = Array.from(
    new Set([...trackModuleIds, ...proj.sharedModules])
  );

  const toggleKey = async (key: string, legacyCode?: string) => {
    setSaveError(null);
    const nextVal = !milestoneDone(milestonesMap,key,legacyCode);
    try {
      const saved = await saveProjectProgress(proj.legacyProjectId, {
        milestones: { [key]: nextVal },
      });
      setMilestonesMap(saved.milestones);
    } catch {
      setSaveError('Project progress could not be saved.');
    }
  };

  const handleSaveAll = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaveFeedback(null);
    setSaveError(null);

    const trimmedDemo = deployedDemoUrl.trim();
    const trimmedRepo = repoUrl.trim();

    if (!isValidHttpsOrEmpty(trimmedDemo)) {
      setSaveError('Deployed demo URL must be empty or use a valid https:// URL.');
      return;
    }
    if (!isValidHttpsOrEmpty(trimmedRepo)) {
      setSaveError('Repository URL must be empty or use a valid https:// URL.');
      return;
    }

    const cleanedBullets = resumeBullets.map(b => b.trim()).filter(Boolean);

    setSaving(true);
    try {
      await saveProjectProgress(proj.legacyProjectId, {
        repoUrl: trimmedRepo,
        notes,
      });
      await saveV2ProjectExtension(proj.id, {
        deployedDemoUrl: trimmedDemo || null,
        diagramSummary: diagramSummary.trim(),
        testSuiteSummary: testSuiteSummary.trim(),
        resumeBullets: cleanedBullets,
      });
      setSaveFeedback(
        'Saved atomically to both legacy project progress and V2 project extension storage.'
      );
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'Project details could not be saved.');
    } finally {
      setSaving(false);
    }
  };

  const isOptionalPostInternship = proj.id === 'project-c';

  return (
    <AppShell>
      <div className={styles.page}>
        <header className={styles.headerArea}>
          <Link href="/app/projects" className={styles.backLink}>
            <ArrowLeft size={14} aria-hidden="true" />
            <span>Back to Projects</span>
          </Link>

          <div className={styles.badgeRow} style={{ marginBottom: '10px' }}>
            <span
              className={`${styles.badge} ${
                isOptionalPostInternship ? styles.badgeOptional : styles.badgeAccent
              }`}
            >
              {isOptionalPostInternship
                ? 'Optional · Post-internship AI exercise'
                : `Weeks ${proj.weekRange[0]}–${proj.weekRange[1]}`}
            </span>
            <span className={styles.badge}>
              {proj.id === 'project-a'
                ? 'Project A'
                : proj.id === 'project-b'
                  ? 'Project B'
                  : 'Project C'}
            </span>
          </div>

          <h1 className={styles.title}>{proj.title}</h1>
          <p className={styles.subtitle}>{projectDescription(proj)}</p>
        </header>

        <div className={styles.detailGrid}>
          <div className={styles.sectionColumn}>
            {proj.milestones.length > 0 && <section className={styles.panel} aria-labelledby="milestones-heading">
              <h2 id="milestones-heading" className={styles.sectionHeading}>
                Week-by-Week Milestones ({proj.milestones.length})
              </h2>

              <div className={styles.checklist}>
                {proj.milestones.map((m, idx) => {
                  const key = `ms-w${m.week}-${idx}`;
                  const legacyCode = template?.milestones[idx]?.code;
                  const isDone = milestoneDone(milestonesMap,key,legacyCode);
                  return (
                    <div key={key} className={styles.checkCard} data-done={isDone}>
                      <button
                        type="button"
                        role="checkbox"
                        aria-checked={isDone}
                        aria-label={`Milestone Week ${m.week}: ${m.task}`}
                        className={styles.checkBtn}
                        onClick={() => void toggleKey(key, legacyCode)}
                      >
                        {isDone && <Check size={14} strokeWidth={2.5} aria-hidden="true" />}
                      </button>
                      <div className={styles.checkContent} data-done={isDone}>
                        <span className={styles.monoMeta}>Week {m.week}</span>
                        <h3>{m.task}</h3>
                        {activeBackend !== 'spring' && template?.milestones[idx] && (
                          <p>
                            Deliverables: {template.milestones[idx].deliverables.join(' · ')}
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>}

            <section className={styles.panel} aria-labelledby="acceptance-heading">
              <h2 id="acceptance-heading" className={styles.sectionHeading}>
                Acceptance Criteria ({proj.acceptance.length})
              </h2>
              <div className={styles.checklist}>
                {proj.acceptance.map((criterion, idx) => {
                  const key = `acc-${idx}`;
                  const isDone = Boolean(milestonesMap[key]);
                  return (
                    <div key={key} className={styles.checkCard} data-done={isDone}>
                      <button
                        type="button"
                        role="checkbox"
                        aria-checked={isDone}
                        aria-label={`Acceptance criterion ${idx + 1}: ${criterion}`}
                        className={styles.checkBtn}
                        onClick={() => void toggleKey(key)}
                      >
                        {isDone && <Check size={14} strokeWidth={2.5} aria-hidden="true" />}
                      </button>
                      <div className={styles.checkContent} data-done={isDone}>
                        <h3>{criterion}</h3>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            <section className={styles.panel} aria-labelledby="linked-modules-heading">
              <h2 id="linked-modules-heading" className={styles.sectionHeading}>
                Related lessons
              </h2>
              <div className={styles.pillWrap}>
                {linkedModuleIds.map(mid => {
                  const mod = findCourseModule(mid);
                  return (
                    <Link
                      key={mid}
                      href={`/app/learn/module/${mid}`}
                      className={styles.moduleLink}
                    >
                      {mod?.title ?? mid}
                    </Link>
                  );
                })}
              </div>
            </section>
          </div>

          <aside className={styles.sectionColumn}>
            <form className={styles.panel} onSubmit={handleSaveAll}>
              <span className={styles.panelLabel}>PROJECT PROOF, ARCHITECTURE & RESUME EVIDENCE</span>

              <label className={styles.fieldLabel}>
                GitHub Repository URL (HTTPS)
                <input
                  type="url"
                  placeholder="https://github.com/username/repo"
                  value={repoUrl}
                  onChange={e => setRepoUrl(e.target.value)}
                />
              </label>

              <label className={styles.fieldLabel}>
                Deployed Demo URL (HTTPS)
                <input
                  type="url"
                  placeholder="https://taskflow-demo.example.com"
                  value={deployedDemoUrl}
                  onChange={e => setDeployedDemoUrl(e.target.value)}
                />
              </label>

              <label className={styles.fieldLabel}>
                Architecture & Diagram Summary
                <textarea
                  placeholder="Describe service boundaries, schema relations, auth flow, and request lifecycle..."
                  value={diagramSummary}
                  onChange={e => setDiagramSummary(e.target.value)}
                />
              </label>

              <label className={styles.fieldLabel}>
                Test Suite Summary
                <textarea
                  placeholder="e.g., 24 pytest integration tests covering auth, IDOR 403s, pagination, and rollback behavior"
                  value={testSuiteSummary}
                  onChange={e => setTestSuiteSummary(e.target.value)}
                />
              </label>

              <label className={styles.fieldLabel}>
                Diagnosis & Trade-off Notes
                <textarea
                  placeholder="Record one real bug diagnosed, EXPLAIN ANALYZE finding, or index decision..."
                  value={notes}
                  onChange={e => setNotes(e.target.value)}
                />
              </label>

              <div className={styles.checklist}>
                <span className={styles.panelLabel}>RESUME IMPACT BULLETS</span>
                {resumeBullets.map((bullet, idx) => (
                  <div key={idx} className={styles.bulletRow}>
                    <input
                      type="text"
                      aria-label={`Resume bullet ${idx + 1}`}
                      placeholder="Built X using Y, achieving Z measurable result..."
                      value={bullet}
                      onChange={e =>
                        setResumeBullets(prev =>
                          prev.map((item, i) => (i === idx ? e.target.value : item))
                        )
                      }
                    />
                    {resumeBullets.length > 1 && (
                      <button
                        type="button"
                        className="buttonTertiary"
                        aria-label={`Remove resume bullet ${idx + 1}`}
                        onClick={() =>
                          setResumeBullets(prev => prev.filter((_, i) => i !== idx))
                        }
                      >
                        <Trash2 size={15} aria-hidden="true" />
                      </button>
                    )}
                  </div>
                ))}
                <button
                  type="button"
                  className="buttonSecondary"
                  onClick={() => setResumeBullets(prev => [...prev, ''])}
                >
                  <Plus size={14} aria-hidden="true" />
                  Add resume bullet
                </button>
              </div>

              {saveError && (
                <p className={styles.statusError} role="alert">
                  {saveError}
                </p>
              )}
              {saveFeedback && (
                <p className={styles.statusSuccess} role="status">
                  {saveFeedback}
                </p>
              )}

              <div className={styles.cardFooter}>
                <div className={styles.badgeRow}>
                  {repoUrl.trim().startsWith('https://') && (
                    <a
                      href={repoUrl.trim()}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={styles.extLink}
                    >
                      <span>Open Repo</span>
                      <ExternalLink size={12} aria-hidden="true" />
                    </a>
                  )}
                  {deployedDemoUrl.trim().startsWith('https://') && (
                    <a
                      href={deployedDemoUrl.trim()}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={styles.extLink}
                    >
                      <span>Open Demo</span>
                      <ExternalLink size={12} aria-hidden="true" />
                    </a>
                  )}
                </div>
                <button type="submit" className="buttonPrimary" disabled={saving}>
                  {saving ? 'Saving…' : 'Save Project Proof'}
                </button>
              </div>
            </form>

            {template && (
              <section className={styles.panel} aria-label="Interview defense questions">
                <div className={styles.badgeRow}>
                  <HelpCircle size={16} color="var(--accent)" aria-hidden="true" />
                  <h3 className={styles.panelLabel} style={{ color: 'var(--ink)' }}>
                    Interview Defense Questions
                  </h3>
                </div>
                <ul className={styles.questionList}>
                  {template.interview_questions.map((q, idx) => (
                    <li key={idx}>{q}</li>
                  ))}
                </ul>
              </section>
            )}
          </aside>
        </div>
      </div>
    </AppShell>
  );
}

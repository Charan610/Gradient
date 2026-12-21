'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  Circle,
  ExternalLink,
  FolderGit2,
  Plus,
  ShieldCheck,
} from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { WorkspaceSkeleton } from '@/components/ui/WorkspaceSkeleton';
import { COMPANY_PORTALS } from '@/lib/db/curriculum-data';
import { ProgressRepository } from '@/lib/db/progress-repository';
import type { BridgedProjectState, CareerPrepWithEligibilityV2, ResumeChecklistItemV2 } from '@/lib/db/types';
import styles from '../Career.module.scss';

const DEFAULT_RESUME_CHECKLIST: Omit<ResumeChecklistItemV2, 'updatedAt'>[] = [
  {
    id: 'res_one_page',
    label: 'One-page truthful student resume (action verbs, zero fabricated metrics)',
    completed: false,
    evidenceRef: 'PDF exported & peer-reviewed against MIT resume guidance',
  },
  {
    id: 'res_dsa_foundations',
    label: 'Month 1–5 DSA pattern fluency (Arrays, Two Pointers, Sliding Window, Trees, Graphs)',
    completed: false,
    evidenceRef: 'Target 80–120 independent solves with complexity notes',
  },
  {
    id: 'res_project_a',
    label: 'Project A (TaskFlow) deployed with automated test suite and clear README',
    completed: false,
    evidenceRef: '20+ pytest/JUnit tests passing + architecture notes',
  },
  {
    id: 'res_project_b',
    label: 'Project B (CampusFlow / Domain Backend) with PostgreSQL indexing & auth',
    completed: false,
    evidenceRef: 'Migrations, pagination, and IDOR checks verified',
  },
  {
    id: 'res_cs_core',
    label: 'Can explain processes vs threads, ACID isolation, and HTTP status codes clearly',
    completed: false,
    evidenceRef: 'Core OS, Networks & SQL/DBMS modules completed',
  },
];

const DEFAULT_ELIGIBILITY_CHECKLIST: Omit<ResumeChecklistItemV2, 'updatedAt'>[] = [
  {
    id: 'elig:batch_year',
    label: 'Verified graduating batch year & degree program on official career portal',
    completed: false,
    evidenceRef: 'Check 2027/2028/2029 batch wording before applying',
  },
  {
    id: 'elig:portal_filters',
    label: 'Filtered official portals by India + Internship / University Graduate',
    completed: false,
    evidenceRef: 'Saved direct official job ID & URL in Application Tracker',
  },
  {
    id: 'elig:ai_policy',
    label: 'Reviewed permitted tooling & OA integrity rules for each company',
    completed: false,
    evidenceRef: 'Recorded OA instructions and deadlines honestly',
  },
];

function seedChecklistIfEmpty(
  existing: ResumeChecklistItemV2[],
  defaults: Omit<ResumeChecklistItemV2, 'updatedAt'>[]
): ResumeChecklistItemV2[] {
  if (existing.length > 0) return existing;
  const now = new Date().toISOString();
  return defaults.map(item => ({ ...item, updatedAt: now }));
}

export default function InternshipsPage() {
  const [careerPrep, setCareerPrep] = useState<CareerPrepWithEligibilityV2 | null>(null);
  const [projectA, setProjectA] = useState<BridgedProjectState | null>(null);
  const [projectB, setProjectB] = useState<BridgedProjectState | null>(null);
  const [newResumeLabel, setNewResumeLabel] = useState('');
  const [newEligLabel, setNewEligLabel] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const loadData = useCallback(async () => {
    try {
      const [prep, projA, projB] = await Promise.all([
        ProgressRepository.getV2CareerPrep(),
        ProgressRepository.getBridgedProjectState('project-a'),
        ProgressRepository.getBridgedProjectState('project-b'),
      ]);

      const seededResume = seedChecklistIfEmpty(prep.resumeChecklist, DEFAULT_RESUME_CHECKLIST);
      const seededElig = seedChecklistIfEmpty(prep.eligibilityChecklist, DEFAULT_ELIGIBILITY_CHECKLIST);

      if (prep.resumeChecklist.length === 0 || prep.eligibilityChecklist.length === 0) {
        const saved = await ProgressRepository.saveV2CareerPrep({
          resumeChecklist: seededResume,
          eligibilityChecklist: seededElig,
        });
        setCareerPrep(saved);
      } else {
        setCareerPrep(prep);
      }
      setProjectA(projA);
      setProjectB(projB);
      setError('');
    } catch {
      setError('Internship readiness records could not be loaded.');
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const toggleItem = async (listKind: 'resume' | 'eligibility', id: string) => {
    if (!careerPrep || saving) return;
    setSaving(true);
    try {
      const now = new Date().toISOString();
      const updatedResume =
        listKind === 'resume'
          ? careerPrep.resumeChecklist.map(item =>
              item.id === id ? { ...item, completed: !item.completed, updatedAt: now } : item
            )
          : careerPrep.resumeChecklist;
      const updatedElig =
        listKind === 'eligibility'
          ? careerPrep.eligibilityChecklist.map(item =>
              item.id === id ? { ...item, completed: !item.completed, updatedAt: now } : item
            )
          : careerPrep.eligibilityChecklist;

      const saved = await ProgressRepository.saveV2CareerPrep({
        resumeChecklist: updatedResume,
        eligibilityChecklist: updatedElig,
      });
      setCareerPrep(saved);
      setError('');
    } catch {
      setError('Could not save checklist change.');
    } finally {
      setSaving(false);
    }
  };

  const addChecklistItem = async (e: React.FormEvent, listKind: 'resume' | 'eligibility') => {
    e.preventDefault();
    if (!careerPrep || saving) return;
    const raw = (listKind === 'resume' ? newResumeLabel : newEligLabel).trim();
    if (!raw) return;

    setSaving(true);
    try {
      const now = new Date().toISOString();
      const item: ResumeChecklistItemV2 = {
        id:
          listKind === 'eligibility'
            ? `elig:custom_${Date.now()}`
            : `res_custom_${Date.now()}`,
        label: raw,
        completed: false,
        updatedAt: now,
      };
      const saved = await ProgressRepository.saveV2CareerPrep({
        resumeChecklist:
          listKind === 'resume'
            ? [...careerPrep.resumeChecklist, item]
            : careerPrep.resumeChecklist,
        eligibilityChecklist:
          listKind === 'eligibility'
            ? [...careerPrep.eligibilityChecklist, item]
            : careerPrep.eligibilityChecklist,
      });
      setCareerPrep(saved);
      if (listKind === 'resume') setNewResumeLabel('');
      else setNewEligLabel('');
      setError('');
    } catch {
      setError('Could not add checklist item.');
    } finally {
      setSaving(false);
    }
  };

  const resumeDone = careerPrep?.resumeChecklist.filter(i => i.completed).length ?? 0;
  const resumeTotal = careerPrep?.resumeChecklist.length ?? 0;
  const eligDone = careerPrep?.eligibilityChecklist.filter(i => i.completed).length ?? 0;
  const eligTotal = careerPrep?.eligibilityChecklist.length ?? 0;

  return (
    <AppShell>
      <div className={styles.page}>
        <header className={styles.header}>
          <div className={styles.headerCopy}>
            <span className={styles.eyebrow}>MONTH 1–7 INTERNSHIP READINESS</span>
            <h1 className={styles.title}>Find your first opportunity.</h1>
            <p className={styles.subtitle}>
              Target summer internships once your core DSA patterns and Project A are test-backed. Always verify graduating batch eligibility directly on official company portals.
            </p>
          </div>
          <div className={styles.headerActions}>
            <Link href="/app/learn/module/m-career" className="buttonSecondary">
              Open Career Module <ArrowRight size={15} aria-hidden="true" />
            </Link>
            <Link href="/app/career/applications" className="buttonPrimary">
              Application Tracker <ArrowRight size={15} aria-hidden="true" />
            </Link>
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
              <section className={styles.section} aria-labelledby="resume-checklist-heading">
                <div className={styles.sectionHeader}>
                  <h2 id="resume-checklist-heading" className={styles.sectionTitle}>
                    <ShieldCheck size={18} aria-hidden="true" />
                    <span>Resume &amp; Month 1–7 Readiness</span>
                  </h2>
                  <span className={styles.sectionCount}>
                    {resumeDone} / {resumeTotal} checked
                  </span>
                </div>

                <ul className={styles.checklist}>
                  {careerPrep.resumeChecklist.map(item => (
                    <li key={item.id} className={styles.checkItem}>
                      <div className={styles.checkRow}>
                        <button
                          type="button"
                          className={styles.checkButton}
                          onClick={() => toggleItem('resume', item.id)}
                          aria-pressed={item.completed}
                          disabled={saving}
                        >
                          {item.completed ? (
                            <CheckCircle2 size={18} className={styles.checkIcon} data-checked="true" aria-hidden="true" />
                          ) : (
                            <Circle size={18} className={styles.checkIcon} data-checked="false" aria-hidden="true" />
                          )}
                          <span className={styles.checkLabel} data-checked={item.completed}>
                            {item.label}
                          </span>
                        </button>
                      </div>
                      {item.evidenceRef && (
                        <div className={styles.checkEvidence}>{item.evidenceRef}</div>
                      )}
                    </li>
                  ))}
                </ul>

                <form className={styles.addInlineForm} onSubmit={e => addChecklistItem(e, 'resume')}>
                  <input
                    type="text"
                    className={styles.input}
                    placeholder="Add resume or skill milestone…"
                    aria-label="Add resume or skill milestone"
                    value={newResumeLabel}
                    onChange={e => setNewResumeLabel(e.target.value)}
                  />
                  <button type="submit" className="buttonSecondary" disabled={saving || !newResumeLabel.trim()}>
                    <Plus size={15} aria-hidden="true" /> Add
                  </button>
                </form>
              </section>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                <section className={styles.section} aria-labelledby="project-proof-heading">
                  <div className={styles.sectionHeader}>
                    <h2 id="project-proof-heading" className={styles.sectionTitle}>
                      <FolderGit2 size={18} aria-hidden="true" />
                      <span>Project Proof Status</span>
                    </h2>
                    <Link href="/app/projects" className={styles.cardLink}>
                      All projects <ArrowRight size={14} aria-hidden="true" />
                    </Link>
                  </div>

                  <div className={styles.proofList}>
                    {[
                      { id: 'project-a', name: 'Project A · TaskFlow Backend', state: projectA },
                      { id: 'project-b', name: 'Project B · CampusFlow Platform', state: projectB },
                    ].map(({ id, name, state }) => {
                      const done = state?.completedMilestoneCount ?? 0;
                      const total = state?.totalMilestoneCount ?? 0;
                      const hasRepo = Boolean(state?.legacy.repoUrl.trim() || state?.extension.deployedDemoUrl);
                      const hasTests = Boolean(state?.extension.testSuiteSummary.trim());
                      return (
                        <div key={id} className={styles.proofRow}>
                          <div>
                            <div className={styles.proofTitle}>{name}</div>
                            <div className={styles.proofMeta}>
                              <span className={styles.mono}>{done}/{total}</span> milestones ·{' '}
                              {hasRepo ? 'Repo/demo linked' : 'Repo link pending'} ·{' '}
                              {hasTests ? 'Tests documented' : 'Add test summary'}
                            </div>
                          </div>
                          <Link href={`/app/projects/${id}`} className="buttonSecondary">
                            Open <ArrowRight size={14} aria-hidden="true" />
                          </Link>
                        </div>
                      );
                    })}
                  </div>
                </section>

                <section className={styles.section} aria-labelledby="eligibility-heading">
                  <div className={styles.sectionHeader}>
                    <h2 id="eligibility-heading" className={styles.sectionTitle}>
                      <Calendar size={18} aria-hidden="true" />
                      <span>Outreach &amp; Eligibility Protocol</span>
                    </h2>
                    <span className={styles.sectionCount}>
                      {eligDone} / {eligTotal} checked
                    </span>
                  </div>

                  <ol className={styles.orderedGuide}>
                    <li>Filter official portals by &quot;India&quot; + &quot;Internship&quot; / &quot;University Graduate&quot;.</li>
                    <li>Confirm <strong>actual</strong> graduating batch eligibility before applying.</li>
                    <li>Apply directly via official portal with a clean 1-page resume; don’t wait for 500 problems.</li>
                    <li>Log every submission, OA note, and feedback reflection in your Application Tracker.</li>
                  </ol>

                  <ul className={styles.checklist}>
                    {careerPrep.eligibilityChecklist.map(item => (
                      <li key={item.id} className={styles.checkItem}>
                        <button
                          type="button"
                          className={styles.checkButton}
                          onClick={() => toggleItem('eligibility', item.id)}
                          aria-pressed={item.completed}
                          disabled={saving}
                        >
                          {item.completed ? (
                            <CheckCircle2 size={18} className={styles.checkIcon} data-checked="true" aria-hidden="true" />
                          ) : (
                            <Circle size={18} className={styles.checkIcon} data-checked="false" aria-hidden="true" />
                          )}
                          <span className={styles.checkLabel} data-checked={item.completed}>
                            {item.label}
                          </span>
                        </button>
                        {item.evidenceRef && (
                          <div className={styles.checkEvidence}>{item.evidenceRef}</div>
                        )}
                      </li>
                    ))}
                  </ul>

                  <form className={styles.addInlineForm} onSubmit={e => addChecklistItem(e, 'eligibility')}>
                    <input
                      type="text"
                      className={styles.input}
                      placeholder="Add eligibility or outreach check…"
                      aria-label="Add eligibility or outreach check"
                      value={newEligLabel}
                      onChange={e => setNewEligLabel(e.target.value)}
                    />
                    <button type="submit" className="buttonSecondary" disabled={saving || !newEligLabel.trim()}>
                      <Plus size={15} aria-hidden="true" /> Add
                    </button>
                  </form>
                </section>
              </div>
            </div>

            <section aria-labelledby="portals-heading">
              <div className={styles.sectionHeader} style={{ marginBottom: '16px' }}>
                <h2 id="portals-heading" className={styles.sectionTitle}>
                  Official company career portals
                </h2>
                <span className={styles.sectionCount}>{COMPANY_PORTALS.length} verified portals</span>
              </div>

              <div className={styles.portalGrid}>
                {COMPANY_PORTALS.map(portal => (
                  <article key={portal.company} className={styles.portalCard}>
                    <div className={styles.portalHeader}>
                      <h3>{portal.company}</h3>
                      <span className={styles.portalLocation}>{portal.location}</span>
                    </div>
                    <p className={styles.portalMeta}>
                      <strong>Focus:</strong> {portal.focus}
                    </p>
                    <p className={styles.portalNote}>
                      <strong>Verification:</strong> {portal.verification}
                    </p>
                    <div className={styles.portalActions}>
                      <a
                        href={portal.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`buttonSecondary ${styles.portalLink}`}
                      >
                        <span>Visit Career Portal</span>
                        <ExternalLink size={13} aria-hidden="true" />
                      </a>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          </>
        )}
      </div>
    </AppShell>
  );
}

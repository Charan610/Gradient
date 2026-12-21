'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Briefcase, ExternalLink, Pencil, Plus, Trash2, X } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { WorkspaceSkeleton } from '@/components/ui/WorkspaceSkeleton';
import { ProgressRepository } from '@/lib/db/progress-repository';
import type {
  ApplicationKind,
  ApplicationStatus,
  CareerPrepWithEligibilityV2,
  ExtendedApplicationFieldV2,
  JobApplication,
} from '@/lib/db/types';
import styles from '../Career.module.scss';

interface ParsedStageReflection {
  oaScore: string;
  interviewStage: string;
  postMortemNotes: string;
}

const STATUS_OPTIONS: { value: ApplicationStatus; label: string }[] = [
  { value: 'saved', label: 'Wishlist' },
  { value: 'applied', label: 'Applied' },
  { value: 'oa', label: 'OA' },
  { value: 'interview', label: 'Interview' },
  { value: 'offer', label: 'Offer' },
  { value: 'rejected', label: 'Rejected' },
  { value: 'withdrawn', label: 'Withdrawn' },
];

const FILTER_OPTIONS: { value: 'all' | ApplicationStatus; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'saved', label: 'Wishlist' },
  { value: 'applied', label: 'Applied' },
  { value: 'oa', label: 'OA' },
  { value: 'interview', label: 'Interview' },
  { value: 'offer', label: 'Offer' },
  { value: 'rejected', label: 'Rejected' },
];

function parseStageNotes(raw?: string): ParsedStageReflection {
  if (!raw) return { oaScore: '', interviewStage: '', postMortemNotes: '' };
  if (raw.trim().startsWith('{')) {
    try {
      const parsed = JSON.parse(raw) as Partial<ParsedStageReflection>;
      return {
        oaScore: typeof parsed.oaScore === 'string' ? parsed.oaScore : '',
        interviewStage: typeof parsed.interviewStage === 'string' ? parsed.interviewStage : '',
        postMortemNotes: typeof parsed.postMortemNotes === 'string' ? parsed.postMortemNotes : '',
      };
    } catch {
      return { oaScore: '', interviewStage: '', postMortemNotes: raw };
    }
  }
  return { oaScore: '', interviewStage: '', postMortemNotes: raw };
}

function serializeStageNotes(data: ParsedStageReflection): string {
  if (!data.oaScore.trim() && !data.interviewStage.trim() && !data.postMortemNotes.trim()) {
    return '';
  }
  return JSON.stringify({
    oaScore: data.oaScore.trim(),
    interviewStage: data.interviewStage.trim(),
    postMortemNotes: data.postMortemNotes.trim(),
  });
}

function statusBadgeClass(status: ApplicationStatus): string {
  switch (status) {
    case 'offer':
      return styles.badgeSuccess;
    case 'interview':
    case 'oa':
      return styles.badgeAccent;
    case 'applied':
      return styles.badgeWarning;
    case 'rejected':
      return styles.badgeDanger;
    default:
      return styles.badgeNeutral;
  }
}

export default function ApplicationsPage() {
  const [apps, setApps] = useState<JobApplication[]>([]);
  const [careerPrep, setCareerPrep] = useState<CareerPrepWithEligibilityV2 | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | ApplicationStatus>('all');

  // Add/Edit Dialog state
  const formDialogRef = useRef<HTMLDialogElement>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [company, setCompany] = useState('');
  const [role, setRole] = useState('');
  const [location, setLocation] = useState('Bengaluru / Remote');
  const [url, setUrl] = useState('');
  const [kind, setKind] = useState<ApplicationKind>('internship');
  const [status, setStatus] = useState<ApplicationStatus>('saved');
  const [eligibilityNote, setEligibilityNote] = useState('');
  const [notes, setNotes] = useState('');

  // Extended application fields
  const [oaScore, setOaScore] = useState('');
  const [interviewStage, setInterviewStage] = useState('');
  const [followUpDate, setFollowUpDate] = useState('');
  const [postMortemNotes, setPostMortemNotes] = useState('');
  const [referralContact, setReferralContact] = useState('');
  const [resumeVersionLabel, setResumeVersionLabel] = useState('');

  // Delete Confirmation Dialog state
  const confirmDialogRef = useRef<HTMLDialogElement>(null);
  const [pendingDelete, setPendingDelete] = useState<JobApplication | null>(null);

  const loadData = useCallback(async () => {
    try {
      const [appList, prep] = await Promise.all([
        ProgressRepository.getApplications(),
        ProgressRepository.getV2CareerPrep(),
      ]);
      setApps(appList);
      setCareerPrep(prep);
      setError('');
    } catch {
      setError('Applications could not be loaded from browser storage.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  useEffect(() => {
    const dialog = formDialogRef.current;
    if (!dialog) return;
    if (isFormOpen && !dialog.open) dialog.showModal();
    if (!isFormOpen && dialog.open) dialog.close();
  }, [isFormOpen]);

  useEffect(() => {
    const dialog = confirmDialogRef.current;
    if (!dialog) return;
    if (pendingDelete && !dialog.open) dialog.showModal();
    if (!pendingDelete && dialog.open) dialog.close();
  }, [pendingDelete]);

  const openCreateModal = () => {
    setEditingId(null);
    setCompany('');
    setRole('');
    setLocation('Bengaluru / Remote');
    setUrl('');
    setKind('internship');
    setStatus('saved');
    setEligibilityNote('');
    setNotes('');
    setOaScore('');
    setInterviewStage('');
    setFollowUpDate('');
    setPostMortemNotes('');
    setReferralContact('');
    setResumeVersionLabel('');
    setIsFormOpen(true);
  };

  const openEditModal = (app: JobApplication) => {
    const ext = careerPrep?.extendedApplicationFields[app.id];
    const parsedStage = parseStageNotes(ext?.interviewStageNotes);
    setEditingId(app.id);
    setCompany(app.company);
    setRole(app.role);
    setLocation(app.location);
    setUrl(app.url ?? '');
    setKind(app.kind);
    setStatus(app.status);
    setEligibilityNote(app.eligibility_note ?? '');
    setNotes(app.notes ?? '');
    setOaScore(parsedStage.oaScore);
    setInterviewStage(parsedStage.interviewStage);
    setFollowUpDate(ext?.followUpDate ?? '');
    setPostMortemNotes(parsedStage.postMortemNotes);
    setReferralContact(ext?.referralContact ?? '');
    setResumeVersionLabel(ext?.resumeVersionLabel ?? '');
    setIsFormOpen(true);
  };

  const handleSaveApplication = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!company.trim() || !role.trim() || saving) return;
    setSaving(true);
    try {
      const savedApp = await ProgressRepository.saveApplication('local_user', {
        ...(editingId ? { id: editingId } : {}),
        company: company.trim(),
        role: role.trim(),
        location: location.trim() || 'Remote',
        url: url.trim(),
        kind,
        status,
        eligibility_note: eligibilityNote.trim(),
        notes: notes.trim(),
      });

      const currentPrep = careerPrep ?? (await ProgressRepository.getV2CareerPrep());
      const serializedNotes = serializeStageNotes({
        oaScore,
        interviewStage,
        postMortemNotes,
      });

      const hasExtended =
        Boolean(serializedNotes) ||
        Boolean(followUpDate.trim()) ||
        Boolean(referralContact.trim()) ||
        Boolean(resumeVersionLabel.trim());

      const nextExtended = { ...currentPrep.extendedApplicationFields };
      if (hasExtended) {
        const extRecord: ExtendedApplicationFieldV2 = {
          applicationId: savedApp.id,
          followUpDate: followUpDate.trim() ? followUpDate.trim() : null,
          referralContact: referralContact.trim(),
          interviewStageNotes: serializedNotes,
          resumeVersionLabel: resumeVersionLabel.trim(),
          updatedAt: new Date().toISOString(),
        };
        nextExtended[savedApp.id] = extRecord;
      } else {
        delete nextExtended[savedApp.id];
      }

      const updatedPrep = await ProgressRepository.saveV2CareerPrep({
        extendedApplicationFields: nextExtended,
      });

      setCareerPrep(updatedPrep);
      setIsFormOpen(false);
      await loadData();
    } catch {
      setError('Could not save application details.');
    } finally {
      setSaving(false);
    }
  };

  const handleStatusChange = async (app: JobApplication, newStatus: ApplicationStatus) => {
    if (saving) return;
    setSaving(true);
    try {
      await ProgressRepository.saveApplication('local_user', {
        ...app,
        status: newStatus,
      });
      await loadData();
    } catch {
      setError('Could not update application status.');
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!pendingDelete || saving) return;
    setSaving(true);
    try {
      await ProgressRepository.deleteApplication('local_user', pendingDelete.id);
      if (careerPrep && careerPrep.extendedApplicationFields[pendingDelete.id]) {
        const nextExtended = { ...careerPrep.extendedApplicationFields };
        delete nextExtended[pendingDelete.id];
        const updatedPrep = await ProgressRepository.saveV2CareerPrep({
          extendedApplicationFields: nextExtended,
        });
        setCareerPrep(updatedPrep);
      }
      setPendingDelete(null);
      await loadData();
    } catch {
      setError('Could not delete application.');
    } finally {
      setSaving(false);
    }
  };

  const filteredApps =
    filterStatus === 'all' ? apps : apps.filter(a => a.status === filterStatus);

  return (
    <AppShell>
      <div className={styles.page}>
        <header className={styles.header}>
          <div className={styles.headerCopy}>
            <span className={styles.eyebrow}>PRIVATE APPLICATION TRACKER</span>
            <h1 className={styles.title}>Keep your next opportunity in sight.</h1>
            <p className={styles.subtitle}>
              Track wishlist roles, applications, OA scores, interview stages, follow-up dates, and honest post-mortem reflections locally in your workspace.
            </p>
          </div>
          <div className={styles.headerActions}>
            <button
              type="button"
              className="buttonPrimary"
              onClick={openCreateModal}
              id="add-application-button"
            >
              <span>Add Application</span>
              <span className="iconCapsule">
                <Plus size={15} aria-hidden="true" />
              </span>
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

        <div className={styles.filterRow} role="group" aria-label="Filter applications by status">
          {FILTER_OPTIONS.map(opt => {
            const count =
              opt.value === 'all' ? apps.length : apps.filter(a => a.status === opt.value).length;
            const active = filterStatus === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                aria-pressed={active}
                onClick={() => setFilterStatus(opt.value)}
                className={`${styles.filterChip} ${active ? styles.filterActive : ''}`}
              >
                {opt.label} ({count})
              </button>
            );
          })}
        </div>

        {loading ? (
          <WorkspaceSkeleton />
        ) : filteredApps.length === 0 ? (
          <div className={styles.emptyState}>
            <Briefcase size={32} aria-hidden="true" />
            <h3>No applications in this view</h3>
            <p>
              Click &quot;Add Application&quot; to log an internship or placement role, verify its eligibility, and track OA or interview feedback.
            </p>
            <button type="button" className="buttonPrimary" onClick={openCreateModal}>
              <Plus size={15} aria-hidden="true" /> Add Application
            </button>
          </div>
        ) : (
          <div className={styles.appList}>
            {filteredApps.map(app => {
              const ext = careerPrep?.extendedApplicationFields[app.id];
              const parsedStage = parseStageNotes(ext?.interviewStageNotes);
              const statusLabel =
                STATUS_OPTIONS.find(s => s.value === app.status)?.label ?? app.status;

              return (
                <article key={app.id} className={styles.appCard}>
                  <div className={styles.appHeader}>
                    <div className={styles.appMain}>
                      <div className={styles.appTitleRow}>
                        <h3>{app.company}</h3>
                        <span className={`${styles.badge} ${statusBadgeClass(app.status)}`}>
                          {statusLabel}
                        </span>
                        <span className={`${styles.badge} ${styles.badgeNeutral}`}>
                          {app.kind.replace('_', ' ')}
                        </span>
                        {app.url && (
                          <a
                            href={app.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={styles.cardLink}
                            aria-label={`Open job posting for ${app.company} ${app.role}`}
                          >
                            <ExternalLink size={14} aria-hidden="true" />
                          </a>
                        )}
                      </div>
                      <div className={styles.appRole}>
                        {app.role} · <span className={styles.mono}>{app.location}</span>
                      </div>
                      {app.eligibility_note && (
                        <p className={styles.proofMeta}>
                          <strong>Eligibility:</strong> {app.eligibility_note}
                        </p>
                      )}
                    </div>

                    <div className={styles.appControls}>
                      <select
                        aria-label={`Status for ${app.company} ${app.role}`}
                        className={styles.select}
                        style={{ width: 'auto' }}
                        value={app.status}
                        disabled={saving}
                        onChange={e =>
                          handleStatusChange(app, e.target.value as ApplicationStatus)
                        }
                      >
                        {STATUS_OPTIONS.map(st => (
                          <option key={st.value} value={st.value}>
                            {st.label}
                          </option>
                        ))}
                      </select>

                      <button
                        type="button"
                        className={styles.iconBtn}
                        onClick={() => openEditModal(app)}
                        aria-label={`Edit ${app.company} ${app.role}`}
                      >
                        <Pencil size={15} aria-hidden="true" />
                      </button>

                      <button
                        type="button"
                        className={`${styles.iconBtn} ${styles.iconBtnDanger}`}
                        onClick={() => setPendingDelete(app)}
                        aria-label={`Delete ${app.company} ${app.role}`}
                      >
                        <Trash2 size={15} aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  {(parsedStage.oaScore ||
                    parsedStage.interviewStage ||
                    ext?.followUpDate ||
                    ext?.referralContact ||
                    ext?.resumeVersionLabel) && (
                    <div className={styles.appExtendedGrid}>
                      {parsedStage.oaScore && (
                        <div className={styles.appExtendedItem}>
                          <span>Assessment score</span>
                          <strong className={styles.assessment}>{parsedStage.oaScore}</strong>
                        </div>
                      )}
                      {parsedStage.interviewStage && (
                        <div className={styles.appExtendedItem}>
                          <span>Interview Stage</span>
                          {parsedStage.interviewStage}
                        </div>
                      )}
                      {ext?.followUpDate && (
                        <div className={styles.appExtendedItem}>
                          <span>Follow-Up Date</span>
                          <span className={styles.mono}>{ext.followUpDate}</span>
                        </div>
                      )}
                      {ext?.referralContact && (
                        <div className={styles.appExtendedItem}>
                          <span>Referral / Contact</span>
                          {ext.referralContact}
                        </div>
                      )}
                      {ext?.resumeVersionLabel && (
                        <div className={styles.appExtendedItem}>
                          <span>Resume Version</span>
                          {ext.resumeVersionLabel}
                        </div>
                      )}
                    </div>
                  )}

                  {(app.notes || parsedStage.postMortemNotes) && (
                    <div className={styles.appNotes}>
                      {app.notes && <div>{app.notes}</div>}
                      {parsedStage.postMortemNotes && (
                        <div style={app.notes ? { marginTop: '6px' } : undefined}>
                          <strong>Post-mortem / Stage Notes:</strong> {parsedStage.postMortemNotes}
                        </div>
                      )}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Add / Edit Application Native Dialog */}
      <dialog
        ref={formDialogRef}
        className={styles.dialog}
        aria-labelledby="app-dialog-title"
        onCancel={e => {
          e.preventDefault();
          setIsFormOpen(false);
        }}
        onClick={e => {
          if (e.target === e.currentTarget) setIsFormOpen(false);
        }}
      >
        <div className={styles.dialogHeader}>
          <h2 id="app-dialog-title">{editingId ? 'Edit Application' : 'Add New Application'}</h2>
          <button
            type="button"
            className={styles.iconBtn}
            onClick={() => setIsFormOpen(false)}
            aria-label="Close application dialog"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <form className={styles.form} onSubmit={handleSaveApplication}>
          <div className={styles.fieldRow}>
            <div className={styles.field}>
              <label className={styles.label} htmlFor="app-company">
                Company Name *
              </label>
              <input
                id="app-company"
                type="text"
                required
                className={styles.input}
                placeholder="e.g. Google, Atlassian, Microsoft"
                value={company}
                onChange={e => setCompany(e.target.value)}
              />
            </div>

            <div className={styles.field}>
              <label className={styles.label} htmlFor="app-location">
                Location
              </label>
              <input
                id="app-location"
                type="text"
                className={styles.input}
                placeholder="Bengaluru / Remote"
                value={location}
                onChange={e => setLocation(e.target.value)}
              />
            </div>
          </div>

          <div className={styles.field}>
            <label className={styles.label} htmlFor="app-role">
              Role Title *
            </label>
            <input
              id="app-role"
              type="text"
              required
              className={styles.input}
              placeholder="e.g. Software Engineer Intern (Summer 2028)"
              value={role}
              onChange={e => setRole(e.target.value)}
            />
          </div>

          <div className={styles.fieldRow}>
            <div className={styles.field}>
              <label className={styles.label} htmlFor="app-kind">
                Type
              </label>
              <select
                id="app-kind"
                className={styles.select}
                value={kind}
                onChange={e => setKind(e.target.value as ApplicationKind)}
              >
                <option value="internship">Internship</option>
                <option value="full_time">Full-Time (New Grad)</option>
                <option value="research">Research Assistantship</option>
                <option value="open_source">Open Source Fellowship</option>
              </select>
            </div>

            <div className={styles.field}>
              <label className={styles.label} htmlFor="app-status">
                Status
              </label>
              <select
                id="app-status"
                className={styles.select}
                value={status}
                onChange={e => setStatus(e.target.value as ApplicationStatus)}
              >
                {STATUS_OPTIONS.map(st => (
                  <option key={st.value} value={st.value}>
                    {st.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className={styles.fieldRow}>
            <div className={styles.field}>
              <label className={styles.label} htmlFor="app-url">
                Official Job Posting URL
              </label>
              <input
                id="app-url"
                type="url"
                className={styles.input}
                placeholder="https://..."
                value={url}
                onChange={e => setUrl(e.target.value)}
              />
            </div>

            <div className={styles.field}>
              <label className={styles.label} htmlFor="app-followup">
                Follow-Up Date
              </label>
              <input
                id="app-followup"
                type="date"
                className={styles.input}
                value={followUpDate}
                onChange={e => setFollowUpDate(e.target.value)}
              />
            </div>
          </div>

          <div className={styles.fieldRow}>
            <div className={styles.field}>
              <label className={styles.label} htmlFor="app-oa">
                OA Score / Outcome
              </label>
              <input
                id="app-oa"
                type="text"
                className={styles.input}
                placeholder="e.g. 2/2 passed (48 min)"
                value={oaScore}
                onChange={e => setOaScore(e.target.value)}
              />
            </div>

            <div className={styles.field}>
              <label className={styles.label} htmlFor="app-stage">
                Interview Stage
              </label>
              <input
                id="app-stage"
                type="text"
                className={styles.input}
                placeholder="e.g. Round 2 Technical (LLD)"
                value={interviewStage}
                onChange={e => setInterviewStage(e.target.value)}
              />
            </div>
          </div>

          <div className={styles.fieldRow}>
            <div className={styles.field}>
              <label className={styles.label} htmlFor="app-referral">
                Referral / Contact
              </label>
              <input
                id="app-referral"
                type="text"
                className={styles.input}
                placeholder="Optional referral note"
                value={referralContact}
                onChange={e => setReferralContact(e.target.value)}
              />
            </div>

            <div className={styles.field}>
              <label className={styles.label} htmlFor="app-resume-ver">
                Resume Version
              </label>
              <input
                id="app-resume-ver"
                type="text"
                className={styles.input}
                placeholder="e.g. v3-backend-fastapi"
                value={resumeVersionLabel}
                onChange={e => setResumeVersionLabel(e.target.value)}
              />
            </div>
          </div>

          <div className={styles.field}>
            <label className={styles.label} htmlFor="app-eligibility">
              Eligibility Verification Note
            </label>
            <input
              id="app-eligibility"
              type="text"
              className={styles.input}
              placeholder="e.g. Verified 2028 batch eligible"
              value={eligibilityNote}
              onChange={e => setEligibilityNote(e.target.value)}
            />
          </div>

          <div className={styles.field}>
            <label className={styles.label} htmlFor="app-notes">
              General Notes
            </label>
            <textarea
              id="app-notes"
              className={styles.textarea}
              placeholder="Application link notes, deadlines, or recruiter info…"
              value={notes}
              onChange={e => setNotes(e.target.value)}
            />
          </div>

          <div className={styles.field}>
            <label className={styles.label} htmlFor="app-postmortem">
              Post-Mortem &amp; Interview Reflections
            </label>
            <textarea
              id="app-postmortem"
              className={styles.textarea}
              placeholder="What questions came up? Which weak topics need spaced revision?"
              value={postMortemNotes}
              onChange={e => setPostMortemNotes(e.target.value)}
            />
          </div>

          <div className={styles.formActions}>
            <button type="button" className="buttonSecondary" onClick={() => setIsFormOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="buttonPrimary" disabled={saving}>
              {editingId ? 'Save Changes' : 'Save Application'}
            </button>
          </div>
        </form>
      </dialog>

      {/* Accessible Native Delete Confirmation Dialog */}
      <dialog
        ref={confirmDialogRef}
        className={`${styles.dialog} ${styles.confirmDialog}`}
        aria-labelledby="app-delete-title"
        onCancel={e => {
          e.preventDefault();
          setPendingDelete(null);
        }}
        onClick={e => {
          if (e.target === e.currentTarget) setPendingDelete(null);
        }}
      >
        <div className={styles.dialogHeader}>
          <h2 id="app-delete-title">Delete application?</h2>
          <button
            type="button"
            className={styles.iconBtn}
            onClick={() => setPendingDelete(null)}
            aria-label="Cancel deletion"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>
        <p className={styles.dialogBody}>
          Remove <strong>{pendingDelete?.company}</strong> ({pendingDelete?.role}) from your application tracker?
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

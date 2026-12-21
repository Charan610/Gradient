'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Briefcase,
  CheckCircle2,
  Code2,
  Cpu,
  FileText,
  FolderGit2,
  GraduationCap,
  MessageSquare,
} from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { WorkspaceSkeleton } from '@/components/ui/WorkspaceSkeleton';
import { getAllModulesEnriched, getAllProblemsEnriched } from '@/lib/curriculum/catalog-enriched';
import { ProgressRepository, deriveProblemStates } from '@/lib/db/progress-repository';
import styles from './Career.module.scss';

interface CareerReadinessSnapshot {
  projADone: number;
  projATotal: number;
  projARepo: boolean;
  projBDone: number;
  projBTotal: number;
  projBRepo: boolean;
  dsaIndependent: number;
  dsaTotal: number;
  sqlIndependent: number;
  sqlTotal: number;
  csCoreCompleted: number;
  csCoreTotal: number;
  starStoriesCount: number;
  mockInterviewsCount: number;
  applicationsCount: number;
  activeApplicationsCount: number;
}

const CS_CORE_TRACKS = new Set(['os', 'networks', 'sql-dbms']);

export default function CareerPage() {
  const [snapshot, setSnapshot] = useState<CareerReadinessSnapshot | null>(null);
  const [error, setError] = useState(false);

  const loadSnapshot = useCallback(async () => {
    try {
      const [projA, projB, attempts, modulesProgress, careerPrep, apps] = await Promise.all([
        ProgressRepository.getBridgedProjectState('project-a'),
        ProgressRepository.getBridgedProjectState('project-b'),
        ProgressRepository.getV2ProblemAttempts(),
        ProgressRepository.getV2ModulesProgress(),
        ProgressRepository.getV2CareerPrep(),
        ProgressRepository.getApplications(),
      ]);

      const problemStates = deriveProblemStates(attempts);
      const allProblems = getAllProblemsEnriched();
      const dsaProblems = allProblems.filter(p => p.domain === 'dsa');
      const sqlProblems = allProblems.filter(p => p.domain === 'sql');

      const isIndependent = (providerKey: string) => {
        const st = problemStates[providerKey]?.state;
        return st === 'solved_independent' || st === 'reattempted_independent' || st === 'mastered';
      };

      const csModules = getAllModulesEnriched().filter(m => CS_CORE_TRACKS.has(m.track));
      const csCoreCompleted = csModules.filter(m => {
        const st = modulesProgress[m.id]?.status;
        return st === 'evidence_logged' || st === 'mastered';
      }).length;

      const activeApps = apps.filter(a => a.status !== 'rejected' && a.status !== 'withdrawn').length;

      setSnapshot({
        projADone: projA.completedMilestoneCount,
        projATotal: projA.totalMilestoneCount,
        projARepo: Boolean(projA.legacy.repoUrl.trim() || projA.extension.deployedDemoUrl),
        projBDone: projB.completedMilestoneCount,
        projBTotal: projB.totalMilestoneCount,
        projBRepo: Boolean(projB.legacy.repoUrl.trim() || projB.extension.deployedDemoUrl),
        dsaIndependent: dsaProblems.filter(p => isIndependent(p.providerKey)).length,
        dsaTotal: dsaProblems.length,
        sqlIndependent: sqlProblems.filter(p => isIndependent(p.providerKey)).length,
        sqlTotal: sqlProblems.length,
        csCoreCompleted,
        csCoreTotal: csModules.length,
        starStoriesCount: careerPrep.starStories.length,
        mockInterviewsCount: careerPrep.mockInterviews.length,
        applicationsCount: apps.length,
        activeApplicationsCount: activeApps,
      });
      setError(false);
    } catch {
      setError(true);
    }
  }, []);

  useEffect(() => {
    void loadSnapshot();
    const refresh = () => {
      void loadSnapshot();
    };
    window.addEventListener('foundation-progress', refresh);
    window.addEventListener('storage', refresh);
    return () => {
      window.removeEventListener('foundation-progress', refresh);
      window.removeEventListener('storage', refresh);
    };
  }, [loadSnapshot]);

  const computeNextStep = (data: CareerReadinessSnapshot) => {
    if (data.projADone === 0) {
      return {
        badge: 'STEP 1 · BUILD PROOF',
        title: 'Start Project A (TaskFlow API) with real tests.',
        body: 'A working backend project with PostgreSQL, auth, and automated pytest/JUnit tests gives you concrete tradeoffs to defend in interviews.',
        href: '/app/projects/project-a',
        cta: 'Open Project A',
      };
    }
    if (data.dsaIndependent < 25) {
      return {
        badge: 'STEP 2 · PATTERN FLUENCY',
        title: 'Strengthen independent DSA problem solving.',
        body: `You have solved ${data.dsaIndependent} DSA problem(s) independently. Aim for steady pattern recognition across core arrays, hashing, trees, and graphs before OAs.`,
        href: '/app/subjects/dsa',
        cta: 'Practice DSA patterns',
      };
    }
    if (data.csCoreCompleted < 2) {
      return {
        badge: 'STEP 3 · CS CORE',
        title: 'Log evidence on core SQL, OS, and Networks modules.',
        body: 'Internship and placement screens routinely probe ACID transactions, indexing, processes vs threads, and HTTP semantics.',
        href: '/app/subjects',
        cta: 'Browse core modules',
      };
    }
    if (data.starStoriesCount < 3 || data.mockInterviewsCount === 0) {
      return {
        badge: 'STEP 4 · INTERVIEW EXECUTION',
        title: 'Draft your STAR stories and log a timed mock.',
        body: 'Turn your Project A/B debugging and tradeoff stories into crisp STAR narratives and score a 45-minute timed mock honestly.',
        href: '/app/career/placements',
        cta: 'Open Placement Prep',
      };
    }
    return {
      badge: 'STEP 5 · APPLY SELECTIVELY',
      title: 'Verify batch eligibility and track real applications.',
      body: 'Use official company portals, confirm graduation year eligibility on each listing, and record OA/interview notes honestly.',
      href: '/app/career/applications',
      cta: 'Open Application Tracker',
    };
  };

  const nextStep = snapshot ? computeNextStep(snapshot) : null;

  return (
    <AppShell>
      <div className={styles.page}>
        <header className={styles.header}>
          <div className={styles.headerCopy}>
            <span className={styles.eyebrow}>FROM PRACTICE TO OPPORTUNITY</span>
            <h1 className={styles.title}>Build skills you can show.</h1>
            <p className={styles.subtitle}>
              Your career readiness draws directly from saved projects, independent DSA &amp; SQL solves, core CS modules, mock interviews, and real applications.
            </p>
          </div>
          <div className={styles.headerActions}>
            <Link className="buttonSecondary" href="/app/learn/module/m-career">
              Resume &amp; career module <ArrowRight size={15} aria-hidden="true" />
            </Link>
            <Link className="buttonPrimary" href="/app/projects">
              Explore projects <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </div>
        </header>

        {error && (
          <div className={styles.errorBanner} role="alert">
            <span>Career readiness records could not be loaded from browser storage.</span>
            <button type="button" className="buttonSecondary" onClick={loadSnapshot}>
              Try again
            </button>
          </div>
        )}

        {!snapshot && !error ? (
          <WorkspaceSkeleton />
        ) : snapshot && nextStep ? (
          <>
            <section className={styles.nextStepCard} aria-labelledby="career-next-step">
              <div className={styles.nextStepBody}>
                <span className={`${styles.badge} ${styles.badgeAccent}`}>{nextStep.badge}</span>
                <h2 id="career-next-step">{nextStep.title}</h2>
                <p>{nextStep.body}</p>
              </div>
              <div className={styles.nextStepActions}>
                <Link className="buttonPrimary" href={nextStep.href}>
                  {nextStep.cta} <ArrowRight size={16} aria-hidden="true" />
                </Link>
              </div>
            </section>

            <section className={styles.statGrid} aria-label="Honest readiness summary">
              <article className={styles.statCard}>
                <div className={styles.statTop}>
                  <span className={styles.statLabel}>Flagship projects</span>
                  <FolderGit2 size={18} aria-hidden="true" />
                </div>
                <strong className={styles.statValue}>
                  {snapshot.projADone + snapshot.projBDone} / {snapshot.projATotal + snapshot.projBTotal}
                </strong>
                <p className={styles.statSub}>
                  Project A: {snapshot.projADone}/{snapshot.projATotal} milestones{snapshot.projARepo ? ' · repo linked' : ''}
                  <br />
                  Project B: {snapshot.projBDone}/{snapshot.projBTotal} milestones{snapshot.projBRepo ? ' · repo linked' : ''}
                </p>
              </article>

              <article className={styles.statCard}>
                <div className={styles.statTop}>
                  <span className={styles.statLabel}>Independent solves</span>
                  <Code2 size={18} aria-hidden="true" />
                </div>
                <strong className={styles.statValue}>
                  {snapshot.dsaIndependent + snapshot.sqlIndependent}
                </strong>
                <p className={styles.statSub}>
                  DSA: {snapshot.dsaIndependent} / {snapshot.dsaTotal} · SQL: {snapshot.sqlIndependent} / {snapshot.sqlTotal} (excludes hint-assisted solves)
                </p>
              </article>

              <article className={styles.statCard}>
                <div className={styles.statTop}>
                  <span className={styles.statLabel}>CS core evidence</span>
                  <Cpu size={18} aria-hidden="true" />
                </div>
                <strong className={styles.statValue}>
                  {snapshot.csCoreCompleted} / {snapshot.csCoreTotal}
                </strong>
                <p className={styles.statSub}>
                  OS, Networks, and SQL/DBMS modules with logged implementation evidence.
                </p>
              </article>

              <article className={styles.statCard}>
                <div className={styles.statTop}>
                  <span className={styles.statLabel}>Mocks &amp; STAR bank</span>
                  <MessageSquare size={18} aria-hidden="true" />
                </div>
                <strong className={styles.statValue}>
                  {snapshot.mockInterviewsCount} / {snapshot.starStoriesCount}
                </strong>
                <p className={styles.statSub}>
                  {snapshot.mockInterviewsCount} mock interview(s) logged · {snapshot.starStoriesCount} STAR stories · {snapshot.activeApplicationsCount} active app(s).
                </p>
              </article>
            </section>
          </>
        ) : null}

        <div className={styles.cardGrid}>
          <section className={styles.card}>
            <GraduationCap size={22} className={styles.cardIcon} aria-hidden="true" />
            <h2>Explore internships</h2>
            <p>
              Month 1–7 readiness checklist, eligibility verification, project proof status, and official India &amp; global career portals.
            </p>
            <div className={styles.cardFooter}>
              <span className={styles.sectionCount}>Checklist &amp; portals</span>
              <Link href="/app/career/internships" className={styles.cardLink}>
                Internship guide <ArrowRight size={15} aria-hidden="true" />
              </Link>
            </div>
          </section>

          <section className={styles.card}>
            <FileText size={22} className={styles.cardIcon} aria-hidden="true" />
            <h2>Prepare for placements</h2>
            <p>
              Draft your STAR behavioral story bank, score timed mock interviews on a 0–2 rubric, and track LLD/HLD/OA readiness.
            </p>
            <div className={styles.cardFooter}>
              <span className={styles.sectionCount}>
                {snapshot ? `${snapshot.starStoriesCount} stories · ${snapshot.mockInterviewsCount} mocks` : 'STAR & mocks'}
              </span>
              <Link href="/app/career/placements" className={styles.cardLink}>
                Placement workspace <ArrowRight size={15} aria-hidden="true" />
              </Link>
            </div>
          </section>

          <section className={styles.card}>
            <Briefcase size={22} className={styles.cardIcon} aria-hidden="true" />
            <h2>Organize your applications</h2>
            <p>
              Track saved wishlist roles, applications, OA scores, interview stages, follow-up dates, and post-mortem reflections in one place.
            </p>
            <div className={styles.cardFooter}>
              <span className={styles.sectionCount}>
                {snapshot ? `${snapshot.applicationsCount} tracked` : 'Application CRM'}
              </span>
              <Link href="/app/career/applications" className={styles.cardLink}>
                Open tracker <ArrowRight size={15} aria-hidden="true" />
              </Link>
            </div>
          </section>
        </div>

        <p className={styles.note}>
          <CheckCircle2 size={14} style={{ display: 'inline', verticalAlign: 'text-bottom', marginRight: '6px' }} aria-hidden="true" />
          Readiness checks are self-assessed and grounded in your saved evidence. Always confirm graduating batch eligibility on the employer’s official listing.
        </p>
      </div>
    </AppShell>
  );
}

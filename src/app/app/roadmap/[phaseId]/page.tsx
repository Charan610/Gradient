'use client';

import React, { use, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Calendar,
  Check,
  Clock,
  ShieldCheck,
} from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { useV2Workspace } from '@/components/courses/useStudyLibrary';
import { getEnrichedModuleById } from '@/lib/curriculum/module-reader';
import { getEnrichedMonthlyPlan } from '@/lib/curriculum/plan-reader';
import { type EnrichedModule } from '@/lib/curriculum/catalog-build';
import { formatModuleDuration, resolveDailyBudget } from '@/lib/curriculum/display';
import { MODULES, PHASES } from '@/lib/db/curriculum-data';
import { ProgressRepository } from '@/lib/db/progress-repository';
import type { GateAttempt } from '@/lib/db/types';
import { buildWeeklyTimeline } from '@/lib/schedule/engine';
import detailStyles from './PhaseDetail.module.scss';
import roadmapStyles from '../Roadmap.module.scss';

interface PageProps {
  params: Promise<{
    phaseId: string;
  }>;
}

const FALLBACK_PREFS = {
  path: 'internship-30w',
  language: 'cpp',
  backend: 'fastapi',
  startDate: '2026-01-05',
  timezone: 'UTC',
  targetDate: null,
  daysPerWeek: 6,
  dailyMinutes: 90,
  intensity: 'normal' as const,
  examWindows: [],
};

const PHASE_WEEK_RANGES: Record<string, [number, number]> = {
  P0: [1, 4],
  P1: [4, 7],
  P2: [6, 12],
  P3: [12, 18],
  P4: [18, 22],
  P5: [22, 26],
  P6: [26, 29],
  P7: [29, 30],
  P8: [29, 30],
};

export default function PhaseDetailPage({ params }: PageProps) {
  const resolvedParams = use(params);
  const rawSlug = resolvedParams.phaseId;
  const monthMatch = /^month-(\d+)$/i.exec(rawSlug.trim());
  const requestedMonth = monthMatch ? Number(monthMatch[1]) : null;

  const phaseId = rawSlug.toUpperCase();
  const phase = PHASES.find(p => p.id === phaseId) || PHASES[0];
  const phaseModules = MODULES.filter(m => m.phase_id === phase.id);

  const { preferences, modulesProgress } = useV2Workspace();

  const [gateAttempt, setGateAttempt] = useState<GateAttempt | null>(null);
  const [evidenceText, setEvidenceText] = useState('');
  const [checkedRubric, setCheckedRubric] = useState<Record<string, boolean>>({});
  const [feedback, setFeedback] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (requestedMonth !== null) return;
    ProgressRepository.getGateAttempt('local_user', phase.id).then(att => {
      if (att) {
        setGateAttempt(att);
        setEvidenceText(att.evidence);
      }
    });
  }, [phase.id, requestedMonth]);

  const schedulePrefs = useMemo(
    () =>
      preferences
        ? {
            path: preferences.activePath,
            language: preferences.language,
            backend: preferences.backend,
            startDate: preferences.startDate,
            timezone: preferences.timezone,
            targetDate: preferences.targetDate,
            daysPerWeek: preferences.daysPerWeek,
            dailyMinutes: preferences.dailyMinutes,
            intensity: preferences.intensity,
            examWindows: preferences.examWindows,
          }
        : FALLBACK_PREFS,
    [preferences]
  );

  const completedModuleIds = useMemo(
    () =>
      Object.values(modulesProgress)
        .filter(m => m.status === 'evidence_logged' || m.status === 'mastered')
        .map(m => m.moduleId),
    [modulesProgress]
  );

  const inProgressModuleIds = useMemo(
    () =>
      Object.values(modulesProgress)
        .filter(m => m.status === 'in_progress')
        .map(m => m.moduleId),
    [modulesProgress]
  );

  const monthlyPlan = useMemo(
    () =>
      getEnrichedMonthlyPlan({
        path: schedulePrefs.path,
        language: schedulePrefs.language,
        backend: schedulePrefs.backend,
      }),
    [schedulePrefs.path, schedulePrefs.language, schedulePrefs.backend]
  );

  const weeklyTimeline = useMemo(
    () =>
      buildWeeklyTimeline({
        preferences: schedulePrefs,
        completedModuleIds,
        inProgressModuleIds,
      }),
    [schedulePrefs, completedModuleIds, inProgressModuleIds]
  );

  // Month 1..7 deep link view
  if (requestedMonth !== null) {
    const monthPlan =
      monthlyPlan.find(m => m.month === requestedMonth) ?? monthlyPlan[0];
    const monthWeeks = weeklyTimeline.filter(w => w.monthNumber === monthPlan.month);

    return (
      <AppShell>
        <div className={detailStyles.header}>
          <Link href="/app/roadmap" className={detailStyles.backLink}>
            <ArrowLeft size={14} aria-hidden="true" />
            <span>Back to 7-Month Roadmap</span>
          </Link>

          <div className={roadmapStyles.inlineMetaRow}>
            <span className="phaseBadge">
              Month {monthPlan.month} · Weeks {monthPlan.weekRange[0]}–{monthPlan.weekRange[1]}
            </span>
            <span className={roadmapStyles.monoMeta}>
              {monthPlan.exampleCalendarMonth} · Target {monthPlan.approxCumulativeDsaTarget[0]}–
              {monthPlan.approxCumulativeDsaTarget[1]} DSA problems
            </span>
          </div>

          <h1 className={detailStyles.title}>{monthPlan.title}</h1>
          <p className={detailStyles.description}>{monthPlan.readinessGoal}</p>
        </div>

        <section className={roadmapStyles.bridgeBox}>
          <h2 className={roadmapStyles.sectionTitle}>
            Scheduled Modules ({monthPlan.scheduledModules.length})
          </h2>
          <div className={roadmapStyles.modulePills}>
            {monthPlan.scheduledModules.map(mod => {
              const isDone = completedModuleIds.includes(mod.id);
              return (
                <Link
                  key={mod.id}
                  href={`/app/learn/module/${mod.id}`}
                  className={roadmapStyles.modulePill}
                  data-status={isDone ? 'completed' : 'upcoming'}
                >
                  {isDone && <Check size={13} aria-hidden="true" />}
                  <span>{mod.title}</span>
                  <span className={roadmapStyles.metaText}>
                    {formatModuleDuration(
                      mod.estimatedMinutes,
                      resolveDailyBudget(preferences?.dailyMinutes)
                    )}
                  </span>
                </Link>
              );
            })}
          </div>
        </section>

        <section aria-label={`Weeks in Month ${monthPlan.month}`}>
          <h2 className={roadmapStyles.sectionTitle}>
            Weekly Breakdown ({monthWeeks.length} weeks)
          </h2>
          <div className={roadmapStyles.weekList}>
            {monthWeeks.map(week => (
              <article key={week.weekNumber} className={roadmapStyles.weekCard}>
                <div className={roadmapStyles.weekBody}>
                  <div className={roadmapStyles.monthHeader}>
                    <span className={`${roadmapStyles.badge} ${roadmapStyles.badgeAccent}`}>
                      Week {week.weekNumber} · {week.startDate} – {week.endDate}
                    </span>
                    <span className={roadmapStyles.badge}>
                      {week.effectiveCapacityMinutes} min cap · {week.flexibleBufferDays} buffer day
                      {week.flexibleBufferDays === 1 ? '' : 's'}
                    </span>
                  </div>
                  <h3 className={roadmapStyles.monthTitle}>{week.focus}</h3>
                  {week.warning && (
                    <div className={roadmapStyles.warningBox}>
                      <AlertTriangle size={15} aria-hidden="true" />
                      <span>{week.warning}</span>
                    </div>
                  )}
                  {week.examOverlays.map(exam => (
                    <div key={exam.windowId} className={roadmapStyles.examOverlay}>
                      <Calendar
                        size={14}
                        aria-hidden="true"
                        style={{ display: 'inline', marginRight: '6px' }}
                      />
                      <strong>{exam.label}</strong> ({exam.startDate} to {exam.endDate}) —{' '}
                      {exam.weeklyMinutesCap} min/week cap
                    </div>
                  ))}
                  <div className={roadmapStyles.modulePills}>
                    {week.modules.map(mod => (
                      <Link
                        key={mod.id}
                        href={`/app/learn/module/${mod.id}`}
                        className={roadmapStyles.modulePill}
                        data-status={mod.status}
                      >
                        {mod.status === 'completed' && <Check size={13} aria-hidden="true" />}
                        <span>{mod.title}</span>
                      </Link>
                    ))}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      </AppShell>
    );
  }

  // Legacy P0..P8 deep link preserved + bridged to enriched weekly modules
  const [wStart, wEnd] = PHASE_WEEK_RANGES[phase.id] ?? [1, 30];
  const bridgedWeeks = weeklyTimeline.filter(w => w.weekNumber >= wStart && w.weekNumber <= wEnd);
  const bridgedModulesMap = new Map<string, EnrichedModule>();
  for (const w of bridgedWeeks) {
    for (const m of w.modules) {
      const enriched = getEnrichedModuleById(m.id);
      if (enriched) bridgedModulesMap.set(enriched.id, enriched);
    }
  }
  const javaBasics = phase.id === 'P0' && schedulePrefs.language === 'java';
  const topics = javaBasics ? phaseModules.map(mod => {
    switch (mod.id) {
      case 'P0.02':
        return { ...mod, title: 'Java setup and debugging', learning_outcomes: [
          'Install a JDK and set up your editor',
          'Compile Hello.java with javac and run it with java Hello',
          'Tell compile errors, runtime errors and logic bugs apart',
        ] };
      case 'P0.03':
        return { ...mod, learning_outcomes: mod.learning_outcomes.map(out => out.replace('bool)', 'boolean)')) };
      case 'P0.04':
        return { ...mod, title: 'Methods, parameters, scope and arrays', learning_outcomes: [
          'Write methods that each do one job',
          'Trace local variables and method calls',
          'Work with arrays and Java strings',
        ] };
      default:
        return mod;
    }
  }) : phaseModules;
  const bridgedModules = Array.from(bridgedModulesMap.values());

  const toggleRubric = (id: string) => {
    setCheckedRubric(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const handleGateSubmit = async () => {
    setIsSubmitting(true);
    setFeedback(null);

    const rubricItems = phase.gate_definition.rubric_items;
    const allChecked = rubricItems.every(r => checkedRubric[r.id]);

    if (!evidenceText.trim()) {
      setFeedback('Add a link to your work or explain how you solved the task.');
      setIsSubmitting(false);
      return;
    }

    if (!allChecked) {
      setFeedback(
        `Check all ${rubricItems.length} items before saving your self-assessment.`
      );
      setIsSubmitting(false);
      return;
    }

    const attempt = await ProgressRepository.recordGateAttempt(
      'local_user',
      phase.id,
      checkedRubric,
      true,
      evidenceText
    );

    setGateAttempt(attempt);
    setFeedback(
      'Congratulations! Self-assessment saved. Revisit any criterion you cannot demonstrate independently.'
    );
    setIsSubmitting(false);
  };

  return (
    <AppShell>
      <div className={detailStyles.header}>
        <Link href="/app/roadmap" className={detailStyles.backLink}>
          <ArrowLeft size={14} aria-hidden="true" />
          <span>Back to Roadmap Overview</span>
        </Link>

        <div className={roadmapStyles.inlineMetaRow}>
          <span className="phaseBadge">Phase {phase.phase_code.replace(/^P/, '')}</span>
          <span className={roadmapStyles.monoMeta}>
            {phase.estimated_hours} · {phase.approx_study_days} · Weeks {wStart}–{wEnd}
          </span>
        </div>

        <div className={roadmapStyles.actionRow}>
          <Link
            href={
              phase.id === 'P0'
                ? (javaBasics ? '/app/subjects/java' : '/app/subjects/cpp')
                : phase.id === 'P2'
                  ? '/app/subjects/dsa'
                  : '/app/subjects'
            }
            className="buttonSecondary"
          >
            {phase.id === 'P0'
              ? (javaBasics ? 'Open Java foundations' : 'Browse all 30 foundation lessons')
              : phase.id === 'P2'
                ? 'Explore DSA patterns and lessons'
                : 'Explore related courses'}
          </Link>
          <Link href="/app/roadmap" className="buttonSecondary">
            View 30-Week Timeline
            <ArrowRight size={14} aria-hidden="true" />
          </Link>
        </div>

        <h1 className={detailStyles.title}>{phase.title}</h1>
        <p className={detailStyles.description}>{javaBasics ? 'Learn how Java programs run, then practise loops, methods, arrays and problem solving.' : phase.description}</p>
      </div>

      {bridgedModules.length > 0 && (
        <section className={roadmapStyles.bridgeBox} aria-label="Weekly modules">
          <div className={roadmapStyles.monthHeader}>
            <h2 className={roadmapStyles.sectionTitle} style={{ marginBottom: 0 }}>
              Weekly modules (Weeks {wStart}–{wEnd})
            </h2>
            <span className={roadmapStyles.monoMeta}>{bridgedModules.length} modules</span>
          </div>
          <div className={roadmapStyles.modulePills}>
            {bridgedModules.map(mod => {
              const isDone = completedModuleIds.includes(mod.id);
              return (
                <Link
                  key={mod.id}
                  href={`/app/learn/module/${mod.id}`}
                  className={roadmapStyles.modulePill}
                  data-status={isDone ? 'completed' : 'upcoming'}
                >
                  {isDone && <Check size={13} aria-hidden="true" />}
                  <span>{mod.title}</span>
                  <span className={roadmapStyles.metaText}>
                    {formatModuleDuration(
                      mod.estimatedMinutes,
                      resolveDailyBudget(preferences?.dailyMinutes)
                    )}
                  </span>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      <div className={detailStyles.detailGrid}>
        <section aria-labelledby="modules-heading">
          <h2 id="modules-heading" className={roadmapStyles.sectionTitle}>
            Topics in this phase ({phaseModules.length})
          </h2>
          <div className={detailStyles.moduleList}>
            {topics.map(mod => (
              <div key={mod.id} className={detailStyles.moduleCard}>
                <div className={detailStyles.moduleHeader}>
                  <span className={roadmapStyles.monoMeta}>{formatModuleDuration(mod.expected_minutes, resolveDailyBudget(preferences?.dailyMinutes))}</span>
                </div>
                <h3 className={detailStyles.moduleTitle}>{mod.title.replace(/P\d+ Exit Gate/g, 'final checkpoint')}</h3>
                <ul className={detailStyles.outcomeList}>
                  {mod.learning_outcomes.map((out, idx) => (
                    <li key={idx}>{out}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        <aside className={detailStyles.gatePanel} aria-labelledby="gate-heading">
          <div className={roadmapStyles.inlineMetaRow}>
            <ShieldCheck size={18} color="var(--accent)" aria-hidden="true" />
            <h2 id="gate-heading" className={detailStyles.gateTitle} style={{ marginBottom: 0 }}>
              {phase.gate_definition.title}
            </h2>
          </div>

          <p className={detailStyles.gateInstructions}> {javaBasics
            ? 'Start with a blank file and work without AI help. Write Java methods to find the minimum, maximum, average and frequency of the numbers a user enters. Explain how the JVM runs your compiled code.'
            : phase.gate_definition.instructions}</p>

          <div className={roadmapStyles.inlineMetaRow}>
            <Clock size={13} aria-hidden="true" />
            <span className={roadmapStyles.monoMeta}>
              Time constraint: {phase.gate_definition.time_limit_minutes} minutes
            </span>
          </div>

          <div style={{ marginBottom: '16px' }}>
            <div className={roadmapStyles.monoMeta} style={{ marginBottom: '8px', fontWeight: 600 }}>
              What to check
            </div>
            {phase.gate_definition.rubric_items.map(item => (
              <label key={item.id} className={detailStyles.rubricItem}>
                <input
                  type="checkbox"
                  checked={!!checkedRubric[item.id] || gateAttempt?.passed}
                  onChange={() => toggleRubric(item.id)}
                  disabled={gateAttempt?.passed}
                />
                <span>
                  {javaBasics && item.id === 'p0-r4' ? 'Explain how javac turns source code into bytecode and how the JVM runs it' : item.criterion} ({item.weight}%)
                </span>
              </label>
            ))}
          </div>

          <div className={detailStyles.evidenceArea}>
            <label
              htmlFor="gate-evidence"
              className={roadmapStyles.metaText}
              style={{ display: 'block', marginBottom: '6px', fontWeight: 600, color: 'var(--ink)' }}
            >
              Your work or reflection
            </label>
            <textarea
              id="gate-evidence"
              className={detailStyles.textarea}
              placeholder="Paste your GitHub commit link, error diagnosis log, or written reflection proving capability..."
              value={evidenceText}
              onChange={e => setEvidenceText(e.target.value)}
              disabled={gateAttempt?.passed}
            />
          </div>

          {feedback && (
            <div
              className={`${roadmapStyles.feedbackBox} ${
                gateAttempt?.passed ? roadmapStyles.feedbackPassed : ''
              }`}
            >
              {feedback}
            </div>
          )}

          {gateAttempt?.passed ? (
            <div className={roadmapStyles.gatePassedRow}>
              <Check size={16} strokeWidth={2.5} aria-hidden="true" />
              <span>Self-assessment complete</span>
            </div>
          ) : (
            <button
              type="button"
              className={`buttonPrimary ${roadmapStyles.fullBtn}`}
              onClick={handleGateSubmit}
              disabled={isSubmitting}
            >
              <span>{isSubmitting ? 'Saving…' : 'Save self-assessment'}</span>
              <span className="iconCapsule">✓</span>
            </button>
          )}
        </aside>
      </div>
    </AppShell>
  );
}

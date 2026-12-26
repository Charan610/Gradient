'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { AlertTriangle, CalendarOff, Moon, Plus, Sparkles, Sun, Trash2 } from 'lucide-react';
import { AccountSettings } from '@/components/account/AccountSettings';
import { BackupPanel } from '@/components/backup/BackupPanel';
import { useTheme } from '@/components/context/ThemeContext';
import { useDsaLearnPreviewFlag } from '@/components/dsa-learn/useDsaLearnPreviewFlag';
import { AppShell } from '@/components/layout/AppShell';
import { WorkspaceSkeleton } from '@/components/ui/WorkspaceSkeleton';
import {
  deriveProblemStates,
  getV2ModulesProgress,
  getV2Preferences,
  getV2ProblemAttempts,
  ProgressRepository,
  saveV2Preferences,
} from '@/lib/db/progress-repository';
import type {
  BackendTrack,
  DailyMinutesPreset,
  ExamWindowV2,
  LanguageTrack,
  ModuleProgressMapV2,
  PathId,
  ProblemAttemptsListV2,
  ScheduleIntensity,
  SchedulePreferencesV2,
  UserProfile,
  WeekdayMinutesMap,
} from '@/lib/db/types';
import { computeForecast, previewPathSwitch } from '@/lib/schedule/engine';
import type { ProblemStatusValue, ScheduleInput } from '@/lib/schedule/types';
import styles from './Settings.module.scss';

type WeeklyPresetKey = '480' | '900' | '1200' | 'custom';

function detectWeeklyPreset(prefs: SchedulePreferencesV2): WeeklyPresetKey {
  if (typeof prefs.dailyMinutes === 'object') {
    const sum = Object.values(prefs.dailyMinutes).reduce<number>(
      (s, v) => s + (typeof v === 'number' && v > 0 ? v : 0),
      0
    );
    if (sum === 480) return '480';
    if (sum === 900) return '900';
    if (sum === 1200) return '1200';
    return 'custom';
  }
  const total = prefs.dailyMinutes * prefs.daysPerWeek;
  if (total === 480) return '480';
  if (total === 900) return '900';
  if (total === 1200) return '1200';
  return 'custom';
}

function legacyDailyFromSchedule(
  dailyMinutes: DailyMinutesPreset | WeekdayMinutesMap
): DailyMinutesPreset {
  if (typeof dailyMinutes === 'number') return dailyMinutes;
  const active = Object.values(dailyMinutes).filter(
    (v): v is number => typeof v === 'number' && v > 0
  );
  const avg = active.length
    ? active.reduce((a, b) => a + b, 0) / active.length
    : 90;
  const presets: DailyMinutesPreset[] = [45, 60, 90, 120, 150];
  return presets.reduce((best, cur) =>
    Math.abs(cur - avg) < Math.abs(best - avg) ? cur : best
  );
}

export default function SettingsPage() {
  const { theme, setTheme } = useTheme();
  const {
    enabled: dsaLearnPreview,
    mode: dsaLearnFlagMode,
    setOverride: setDsaLearnPreviewOverride,
  } = useDsaLearnPreviewFlag();
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [v2Prefs, setV2Prefs] = useState<SchedulePreferencesV2 | null>(null);
  const [modulesMap, setModulesMap] = useState<ModuleProgressMapV2>({});
  const [attempts, setAttempts] = useState<ProblemAttemptsListV2>([]);

  // Track & Path form state
  const [activePath, setActivePath] = useState<PathId>('foundations');
  const [language, setLanguage] = useState<LanguageTrack>('cpp');
  const [backend, setBackend] = useState<BackendTrack>('fastapi');
  const [trackFeedback, setTrackFeedback] = useState<string | null>(null);
  const [trackError, setTrackError] = useState<string | null>(null);

  // Capacity & Profile form state
  const [weeklyPreset, setWeeklyPreset] = useState<WeeklyPresetKey>('custom');
  const [dailyMinutes, setDailyMinutes] = useState<DailyMinutesPreset>(90);
  const [daysPerWeek, setDaysPerWeek] = useState<number>(6);
  const [customWeekdayMap, setCustomWeekdayMap] = useState<WeekdayMinutesMap | null>(null);
  const [intensity, setIntensity] = useState<ScheduleIntensity>('normal');
  const [startDate, setStartDate] = useState<string>('2026-01-05');
  const [targetDate, setTargetDate] = useState<string>('');
  const [alias, setAlias] = useState('');
  const [semester, setSemester] = useState('2-2');
  const [capacityFeedback, setCapacityFeedback] = useState<string | null>(null);
  const [capacityError, setCapacityError] = useState<string | null>(null);

  // Exam window form state
  const [examLabel, setExamLabel] = useState('');
  const [examStart, setExamStart] = useState('');
  const [examEnd, setExamEnd] = useState('');
  const [examCap, setExamCap] = useState('0');
  const [examError, setExamError] = useState<string | null>(null);
  const [examFeedback, setExamFeedback] = useState<string | null>(null);

  const [busy, setBusy] = useState(false);

  const loadAll = useCallback(async () => {
    try {
      const [p, prefs, mods, probAttempts] = await Promise.all([
        ProgressRepository.getProfile(),
        getV2Preferences(),
        getV2ModulesProgress(),
        getV2ProblemAttempts(),
      ]);
      setProfile(p);
      setV2Prefs(prefs);
      setModulesMap(mods);
      setAttempts(probAttempts);

      setAlias(p.alias);
      setSemester(p.academic_semester);

      setActivePath(prefs.activePath);
      setLanguage(prefs.language);
      setBackend(prefs.backend);
      setIntensity(prefs.intensity);
      setStartDate(prefs.startDate);
      setTargetDate(prefs.targetDate ?? '');
      setDaysPerWeek(prefs.daysPerWeek);
      setWeeklyPreset(detectWeeklyPreset(prefs));
      if (typeof prefs.dailyMinutes === 'number') {
        setDailyMinutes(prefs.dailyMinutes);
        setCustomWeekdayMap(null);
      } else {
        setCustomWeekdayMap(prefs.dailyMinutes);
        setDailyMinutes(legacyDailyFromSchedule(prefs.dailyMinutes));
      }
      setLoadError(null);
    } catch {
      setLoadError('Your saved preferences could not be loaded. Reload and try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const scheduleInputBase: ScheduleInput | null = useMemo(() => {
    if (!v2Prefs) return null;
    const completedModuleIds = Object.values(modulesMap)
      .filter((m) => m.status === 'evidence_logged' || m.status === 'mastered')
      .map((m) => m.moduleId);
    const inProgressModuleIds = Object.values(modulesMap)
      .filter((m) => m.status === 'in_progress')
      .map((m) => m.moduleId);
    const derived = deriveProblemStates(attempts);
    const problemStatusByProviderKey: Record<string, ProblemStatusValue> = {};
    for (const [k, st] of Object.entries(derived)) {
      problemStatusByProviderKey[k] = st.state === 'needs_revision' ? 'review_due' : st.state;
    }

    return {
      preferences: {
        path: v2Prefs.activePath,
        language: v2Prefs.language,
        backend: v2Prefs.backend,
        startDate: v2Prefs.startDate,
        timezone: v2Prefs.timezone,
        targetDate: v2Prefs.targetDate,
        daysPerWeek: v2Prefs.daysPerWeek,
        dailyMinutes: v2Prefs.dailyMinutes,
        intensity: v2Prefs.intensity,
        examWindows: v2Prefs.examWindows,
      },
      completedModuleIds,
      inProgressModuleIds,
      problemStatusByProviderKey,
    };
  }, [v2Prefs, modulesMap, attempts]);

  const pathPreview = useMemo(() => {
    if (!scheduleInputBase || !v2Prefs) return null;
    const changed =
      activePath !== v2Prefs.activePath ||
      language !== v2Prefs.language ||
      backend !== v2Prefs.backend;
    if (!changed) return null;
    return previewPathSwitch(scheduleInputBase, activePath, language, backend);
  }, [scheduleInputBase, v2Prefs, activePath, language, backend]);

  const liveForecast = useMemo(() => {
    if (!scheduleInputBase || !v2Prefs) return null;
    const effectiveDaily = customWeekdayMap ?? dailyMinutes;
    return computeForecast({
      ...scheduleInputBase,
      preferences: {
        ...scheduleInputBase.preferences,
        startDate: startDate || v2Prefs.startDate,
        targetDate: targetDate.trim() ? targetDate.trim() : null,
        daysPerWeek,
        dailyMinutes: effectiveDaily,
        intensity,
      },
    });
  }, [
    scheduleInputBase,
    v2Prefs,
    customWeekdayMap,
    dailyMinutes,
    startDate,
    targetDate,
    daysPerWeek,
    intensity,
  ]);

  const handleApplyWeeklyPreset = (preset: '480' | '900' | '1200') => {
    setWeeklyPreset(preset);
    if (preset === '480') {
      setDaysPerWeek(5);
      setDailyMinutes(90);
      setCustomWeekdayMap({
        mon: 90,
        tue: 90,
        wed: 90,
        thu: 90,
        fri: 120,
        sat: 0,
        sun: 0,
      });
    } else if (preset === '900') {
      setDaysPerWeek(6);
      setDailyMinutes(150);
      setCustomWeekdayMap(null);
    } else {
      setDaysPerWeek(6);
      setDailyMinutes(150);
      setCustomWeekdayMap({
        mon: 180,
        tue: 180,
        wed: 180,
        thu: 180,
        fri: 180,
        sat: 300,
        sun: 0,
      });
    }
  };

  const handleConfirmTrackSwitch = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setTrackFeedback(null);
    setTrackError(null);
    try {
      const updated = await saveV2Preferences({
        activePath,
        language,
        backend,
      });
      setV2Prefs(updated);
      setTrackFeedback(
        'Study path & tracks saved. All previously completed modules and problem attempts remain preserved.'
      );
    } catch {
      setTrackError('Could not update path or tracks. Check browser storage and try again.');
    } finally {
      setBusy(false);
    }
  };

  const handleSaveCapacityAndProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setCapacityFeedback(null);
    setCapacityError(null);
    try {
      const cleanedTarget = targetDate.trim() ? targetDate.trim() : null;
      if (cleanedTarget && cleanedTarget < startDate) {
        setCapacityError('Target date cannot precede start date.');
        setBusy(false);
        return;
      }

      const nextDaily = customWeekdayMap ?? dailyMinutes;
      const updatedV2 = await saveV2Preferences({
        startDate,
        targetDate: cleanedTarget,
        daysPerWeek,
        dailyMinutes: nextDaily,
        intensity,
      });
      const legacyMode: UserProfile['preferred_mode'] =
        intensity === 'exam' ? 'maintenance' : intensity;
      const updatedLegacy = await ProgressRepository.updateProfile('local_user', {
        alias: alias.trim() || 'Student Engineer',
        academic_semester: semester,
        preferred_daily_minutes: legacyDailyFromSchedule(nextDaily),
        preferred_mode: legacyMode,
      });

      setV2Prefs(updatedV2);
      setProfile(updatedLegacy);
      setCapacityFeedback('Weekly capacity, intensity, and profile saved on this device.');
    } catch (caught) {
      setCapacityError(
        caught instanceof Error
          ? caught.message
          : 'Preferences could not be saved. Check browser storage and try again.'
      );
    } finally {
      setBusy(false);
    }
  };

  const handleAddExamWindow = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!v2Prefs) return;
    setExamError(null);
    setExamFeedback(null);

    const trimmedLabel = examLabel.trim();
    if (!trimmedLabel) {
      setExamError('Enter a short label for this exam window (e.g. Mid-Sem Exams).');
      return;
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(examStart) || !/^\d{4}-\d{2}-\d{2}$/.test(examEnd)) {
      setExamError('Choose valid start and end dates.');
      return;
    }
    if (examEnd < examStart) {
      setExamError('End date cannot precede start date.');
      return;
    }
    const parsedCap = Number(examCap);
    if (!Number.isInteger(parsedCap) || parsedCap < 0 || parsedCap > 10080) {
      setExamError('Weekly minutes cap must be an integer >= 0 (0 = full exam pause).');
      return;
    }

    setBusy(true);
    try {
      const nextWindow: ExamWindowV2 = {
        id: `exam-${Date.now()}`,
        label: trimmedLabel,
        startDate: examStart,
        endDate: examEnd,
        weeklyMinutesCap: parsedCap,
      };
      const updated = await saveV2Preferences({
        examWindows: [...v2Prefs.examWindows, nextWindow],
      });
      setV2Prefs(updated);
      setExamLabel('');
      setExamStart('');
      setExamEnd('');
      setExamCap('0');
      setExamFeedback(`Added exam window "${trimmedLabel}". Forecast recalculated automatically.`);
    } catch (caught) {
      setExamError(
        caught instanceof Error ? caught.message : 'Could not add exam window.'
      );
    } finally {
      setBusy(false);
    }
  };

  const handleRemoveExamWindow = async (id: string) => {
    if (!v2Prefs) return;
    setBusy(true);
    setExamError(null);
    setExamFeedback(null);
    try {
      const updated = await saveV2Preferences({
        examWindows: v2Prefs.examWindows.filter((w) => w.id !== id),
      });
      setV2Prefs(updated);
      setExamFeedback('Exam window removed.');
    } catch {
      setExamError('Could not remove exam window.');
    } finally {
      setBusy(false);
    }
  };

  const handleResetData = async () => {
    if (
      confirm(
        'Warning: This will permanently erase all local study progress, checked tasks, module attempts, and job applications. Continue?'
      )
    ) {
      try {
        await ProgressRepository.clearAllUserData('local_user');
        window.location.reload();
      } catch {
        setLoadError('Data could not be reset. Check browser storage and try again.');
      }
    }
  };

  return (
    <AppShell>
      <div className={styles.page}>
        <header className={styles.header}>
          <h1>Settings</h1>
        </header>

        {loadError && (
          <p className={styles.error} role="alert">
            {loadError}
          </p>
        )}

        {loading || !v2Prefs || !profile ? (
          <WorkspaceSkeleton />
        ) : (
          <div className={styles.grid}>
            <div className={styles.column}>
              {/* 1. Study Path & Tracks */}
              <form className={styles.card} onSubmit={handleConfirmTrackSwitch}>
                <h2>Study plan</h2>
                <p>
                  Change your goal, language or backend at any time. Your completed work stays saved.
                </p>

                <div className={styles.field}>
                  <label htmlFor="settings-path">Goal</label>
                  <select
                    id="settings-path"
                    value={activePath}
                    onChange={(e) => setActivePath(e.target.value as PathId)}
                  >
                    <option value="foundations">Programming foundations</option>
                    <option value="internship-30w">
                      Internship preparation (30 weeks)
                    </option>
                    <option value="placement">Placement preparation</option>
                  </select>
                </div>

                <div className={styles.twoCol}>
                  <div className={styles.field}>
                    <label htmlFor="settings-language">Programming language</label>
                    <select
                      id="settings-language"
                      value={language}
                      onChange={(e) => setLanguage(e.target.value as LanguageTrack)}
                    >
                      <option value="cpp">C++</option>
                      <option value="java">Java</option>
                    </select>
                  </div>

                  <div className={styles.field}>
                    <label htmlFor="settings-backend">Backend framework</label>
                    <select
                      id="settings-backend"
                      value={backend}
                      onChange={(e) => setBackend(e.target.value as BackendTrack)}
                    >
                      <option value="fastapi">Python FastAPI</option>
                      <option value="spring">Java Spring Boot</option>
                    </select>
                  </div>
                </div>

                {pathPreview && (
                  <div className={styles.previewBox} role="status">
                    <strong>Preview before switching:</strong>
                    <span>
                      Retains <strong>{pathPreview.retainedCompletedModules}</strong> completed
                      module(s) in active scope · adds{' '}
                      <strong>{pathPreview.newlyAddedModules}</strong> module(s) · defers{' '}
                      <strong>{pathPreview.hiddenOrDeferredModules}</strong> out-of-track
                      module(s).
                    </span>
                    <span>{pathPreview.forecast.summary}</span>
                  </div>
                )}

                {trackFeedback && (
                  <p className={styles.feedback} role="status">
                    {trackFeedback}
                  </p>
                )}
                {trackError && (
                  <p className={styles.error} role="alert">
                    {trackError}
                  </p>
                )}

                <button type="submit" className="buttonPrimary" disabled={busy}>
                  {pathPreview ? 'Confirm changes' : 'Save plan'}
                </button>
              </form>

              {/* 2. Weekly Capacity & Exam Windows */}
              <details className={styles.preference}><summary>Schedule and profile</summary>
              <form className={styles.card} onSubmit={handleSaveCapacityAndProfile}>

                <p>
                  Pick a weekly preset or customize daily minutes and study days. Your completion
                  forecast adjusts immediately.
                </p>

                <div className={styles.field}>
                  <label>Weekly study time</label>
                  <div className={styles.presetGroup}>
                    {(
                      [
                        ['480', '480 min / 8h'],
                        ['900', '900 min / 15h'],
                        ['1200', '1200 min / 20h'],
                      ] as const
                    ).map(([key, label]) => (
                      <button
                        key={key}
                        type="button"
                        className={styles.presetButton}
                        aria-pressed={weeklyPreset === key}
                        onClick={() => handleApplyWeeklyPreset(key)}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className={styles.twoCol}>
                  <div className={styles.field}>
                    <label htmlFor="study-minutes">Daily Study Budget</label>
                    <select
                      id="study-minutes"
                      value={dailyMinutes}
                      onChange={(e) => {
                        setWeeklyPreset('custom');
                        setCustomWeekdayMap(null);
                        setDailyMinutes(Number(e.target.value) as DailyMinutesPreset);
                      }}
                    >
                      <option value={45}>Light Focus: 45 Minutes</option>
                      <option value={60}>Standard: 60 Minutes</option>
                      <option value={90}>Default Normal: 90 Minutes</option>
                      <option value={120}>Deep Session: 120 Minutes</option>
                      <option value={150}>Extended Intensive: 150 Minutes</option>
                    </select>
                  </div>

                  <div className={styles.field}>
                    <label htmlFor="study-days-week">Study Days / Week</label>
                    <select
                      id="study-days-week"
                      value={daysPerWeek}
                      onChange={(e) => {
                        setWeeklyPreset('custom');
                        setCustomWeekdayMap(null);
                        setDaysPerWeek(Number(e.target.value));
                      }}
                    >
                      <option value={3}>3 days / week</option>
                      <option value={5}>5 days / week</option>
                      <option value={6}>6 days / week (recommended)</option>
                      <option value={7}>7 days / week</option>
                    </select>
                  </div>
                </div>

                <div className={styles.field}>
                  <label htmlFor="study-mode">Study Intensity</label>
                  <select
                    id="study-mode"
                    value={intensity}
                    onChange={(e) => setIntensity(e.target.value as ScheduleIntensity)}
                  >
                    <option value="light">Light Study Mode</option>
                    <option value="normal">Normal Study Mode (New material + Recall)</option>
                    <option value="deep">Deep Focus Mode (Extended practice drills)</option>
                    <option value="exam">Exam Maintenance Mode (Reviews only)</option>
                  </select>
                  {intensity === 'exam' && (
                    <p className={styles.warningText}>
                      Exam mode pauses new required lessons so you can protect college GPA during
                      exams.
                    </p>
                  )}
                </div>

                <div className={styles.twoCol}>
                  <div className={styles.field}>
                    <label htmlFor="schedule-start">Path Start Date</label>
                    <input
                      id="schedule-start"
                      type="date"
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                    />
                  </div>
                  <div className={styles.field}>
                    <label htmlFor="schedule-target">Target Date (optional)</label>
                    <input
                      id="schedule-target"
                      type="date"
                      value={targetDate}
                      onChange={(e) => setTargetDate(e.target.value)}
                    />
                  </div>
                </div>

                {liveForecast && (
                  <div className={styles.forecastNote}>
                    <strong>Live forecast:</strong> {liveForecast.summary}
                  </div>
                )}

                <div className={styles.twoCol}>
                  <div className={styles.field}>
                    <label htmlFor="study-alias">Your Alias / Name</label>
                    <input
                      id="study-alias"
                      type="text"
                      value={alias}
                      onChange={(e) => setAlias(e.target.value)}
                    />
                  </div>

                  <div className={styles.field}>
                    <label htmlFor="study-semester">Academic Semester</label>
                    <select
                      id="study-semester"
                      value={semester}
                      onChange={(e) => setSemester(e.target.value)}
                    >
                      <option value="2-2">Second Year Sem 2 (2-2)</option>
                      <option value="3-1">Third Year Sem 1 (3-1)</option>
                      <option value="3-2">Third Year Sem 2 (3-2)</option>
                      <option value="4-1">Fourth Year Sem 1 (4-1)</option>
                      <option value="4-2">Fourth Year Sem 2 (4-2)</option>
                    </select>
                  </div>
                </div>

                <div className={styles.field}>
                  <label>Interface Theme</label>
                  <div className={styles.themeRow}>
                    <button
                      type="button"
                      className="buttonSecondary"
                      aria-pressed={theme === 'light'}
                      onClick={() => setTheme('light')}
                      style={{
                        flex: 1,
                        borderColor: theme === 'light' ? 'var(--accent)' : 'var(--hairline)',
                        color: theme === 'light' ? 'var(--accent)' : 'var(--ink)',
                      }}
                    >
                      <Sun size={14} aria-hidden="true" />
                      <span>Light</span>
                    </button>
                    <button
                      type="button"
                      className="buttonSecondary"
                      aria-pressed={theme === 'dark'}
                      onClick={() => setTheme('dark')}
                      style={{
                        flex: 1,
                        borderColor: theme === 'dark' ? 'var(--accent)' : 'var(--hairline)',
                        color: theme === 'dark' ? 'var(--accent)' : 'var(--ink)',
                      }}
                    >
                      <Moon size={14} aria-hidden="true" />
                      <span>Dark</span>
                    </button>
                  </div>
                </div>

                {capacityFeedback && (
                  <p className={styles.feedback} role="status">
                    {capacityFeedback}
                  </p>
                )}
                {capacityError && (
                  <p className={styles.error} role="alert">
                    {capacityError}
                  </p>
                )}

                <button disabled={busy} type="submit" className="buttonPrimary">
                  Save schedule and profile
                </button>
              </form>

              </details>
              <details className={styles.preference}>
                <summary>Exam breaks</summary>
                <section className={styles.card}>
                <p>
                  Schedule college exam weeks ahead of time. Set weekly capacity to <code>0</code>{' '}
                  for a full pause, or a light cap (e.g. 120 min/wk) for recall-only maintenance.
                </p>

                {v2Prefs.examWindows.length > 0 ? (
                  <ul className={styles.examList}>
                    {v2Prefs.examWindows.map((win) => (
                      <li key={win.id} className={styles.examItem}>
                        <div>
                          <strong>{win.label}</strong>
                          <span>
                            {win.startDate} to {win.endDate} ·{' '}
                            {win.weeklyMinutesCap === 0
                              ? 'Full exam pause (0m/wk)'
                              : `Capped at ${win.weeklyMinutesCap}m/wk`}
                          </span>
                        </div>
                        <button
                          type="button"
                          className="buttonSecondary"
                          disabled={busy}
                          aria-label={`Remove exam window ${win.label}`}
                          onClick={() => void handleRemoveExamWindow(win.id)}
                        >
                          <CalendarOff size={14} aria-hidden="true" />
                          <span>Remove</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p>No exam windows scheduled yet.</p>
                )}

                <form className={styles.subForm} onSubmit={handleAddExamWindow}>
                  <h3>Add Exam Window</h3>
                  <div className={styles.field}>
                    <label htmlFor="exam-label">Label</label>
                    <input
                      id="exam-label"
                      type="text"
                      placeholder="e.g. End-Sem Exams"
                      value={examLabel}
                      onChange={(e) => setExamLabel(e.target.value)}
                    />
                  </div>
                  <div className={styles.twoCol}>
                    <div className={styles.field}>
                      <label htmlFor="exam-start">Start Date</label>
                      <input
                        id="exam-start"
                        type="date"
                        value={examStart}
                        onChange={(e) => setExamStart(e.target.value)}
                      />
                    </div>
                    <div className={styles.field}>
                      <label htmlFor="exam-end">End Date</label>
                      <input
                        id="exam-end"
                        type="date"
                        value={examEnd}
                        onChange={(e) => setExamEnd(e.target.value)}
                      />
                    </div>
                  </div>
                  <div className={styles.field}>
                    <label htmlFor="exam-cap">Weekly Minutes Cap (0 = full pause)</label>
                    <input
                      id="exam-cap"
                      type="number"
                      min={0}
                      max={10080}
                      value={examCap}
                      onChange={(e) => setExamCap(e.target.value)}
                    />
                  </div>
                  {examError && (
                    <p className={styles.error} role="alert">
                      {examError}
                    </p>
                  )}
                  {examFeedback && (
                    <p className={styles.feedback} role="status">
                      {examFeedback}
                    </p>
                  )}
                  <button type="submit" className="buttonSecondary" disabled={busy}>
                    <Plus size={14} aria-hidden="true" />
                    <span>Add Exam Window</span>
                  </button>
                </form>
              </section></details>
            </div>

            {/* 3. Account & Sync Info + 4. Backup & Recovery */}
            <div className={styles.column}>
              <AccountSettings />
              <BackupPanel />

              <section className={styles.preference} aria-labelledby="preview-flags-heading">
                <h2 id="preview-flags-heading" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Sparkles size={16} aria-hidden="true" />
                  Preview features
                </h2>
                <p>
                  Toggle the staged DSA Learn multi-phase reader (<code>/app/subjects/dsa/learn</code>). Turning preview off restores legacy DSA navigation immediately without deleting any saved notes, attempts, or offline caches.
                </p>
                <p className={styles.metaText}>
                  Status: <strong>{dsaLearnPreview ? 'Enabled' : 'Disabled'}</strong> ({dsaLearnFlagMode.replace('_', ' ')})
                </p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  <button
                    type="button"
                    className={dsaLearnPreview ? 'buttonSecondary' : 'buttonPrimary'}
                    aria-pressed={dsaLearnPreview}
                    onClick={() => setDsaLearnPreviewOverride(!dsaLearnPreview)}
                  >
                    {dsaLearnPreview ? 'Disable DSA Learn Preview' : 'Enable DSA Learn Preview'}
                  </button>
                  {(dsaLearnFlagMode === 'override_on' || dsaLearnFlagMode === 'override_off') && (
                    <button
                      type="button"
                      className="buttonSecondary"
                      onClick={() => setDsaLearnPreviewOverride(null)}
                    >
                      Reset to Env Default
                    </button>
                  )}
                </div>
              </section>

              <details className={styles.preference}>
                <summary>Reset study data</summary>
                <p>
                  Reset all local study progress, module completions, problem attempts, and job
                  applications in this browser.
                </p>
                <button
                  type="button"
                  className={`buttonSecondary ${styles.dangerButton}`}
                  onClick={() => void handleResetData()}
                >
                  <Trash2 size={14} aria-hidden="true" />
                  <span>Reset All Local Study Data</span>
                </button>
              </details>
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}

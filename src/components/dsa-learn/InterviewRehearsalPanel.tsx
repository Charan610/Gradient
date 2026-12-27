'use client';

import { useEffect, useState } from 'react';
import { Pause, Play, RotateCcw, Timer } from 'lucide-react';
import type { DsaLearnInterviewPrompt } from '@/lib/dsa-learn/manifest-schema';
import { renderInlineRichText } from './inlineRichText';
import styles from './InterviewRehearsalPanel.module.scss';

export interface InterviewRehearsalPanelProps {
  prompts: readonly DsaLearnInterviewPrompt[];
}

function formatClock(totalSeconds: number): string {
  const safe = Math.max(0, totalSeconds);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function InterviewRehearsalPanel({ prompts }: InterviewRehearsalPanelProps) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const activePrompt = prompts[selectedIndex] ?? prompts[0];
  const initialSeconds = (activePrompt?.timeMinutes ?? 35) * 60;

  const [secondsLeft, setSecondsLeft] = useState(initialSeconds);
  const [running, setRunning] = useState(false);
  const [scratchpad, setScratchpad] = useState('');
  const [checkedRubric, setCheckedRubric] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setRunning(false);
    setSecondsLeft((activePrompt?.timeMinutes ?? 35) * 60);
  }, [activePrompt?.id, activePrompt?.timeMinutes]);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setSecondsLeft(prev => {
        if (prev <= 1) {
          setRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running]);

  if (!activePrompt) return null;

  const checkedCount = activePrompt.rubric.filter(
    (_, idx) => checkedRubric[`${activePrompt.id}-${idx}`]
  ).length;

  return (
    <section className={styles.panel} aria-label="Timed Coding Interview Rehearsal">
      <div className={styles.headerRow}>
        <div>
          <h3 style={{ fontSize: 17, fontWeight: 700 }}>Timed Interview Rehearsal &amp; Self-Grading Rubric</h3>
          <p className="muted" style={{ fontSize: 13.5 }}>
            Practice clarifying constraints, narrating complexity, writing structured pseudocode or code, and dry-running edge cases on the clock.
          </p>
        </div>

        <div className={styles.timerBox}>
          <Timer size={18} aria-hidden="true" />
          <span
            className={`${styles.clock} ${secondsLeft <= 180 ? styles.clockWarning : ''}`}
            aria-live="off"
          >
            {formatClock(secondsLeft)}
          </span>
          <button
            type="button"
            className="buttonPrimary"
            onClick={() => setRunning(r => !r)}
          >
            {running ? <Pause size={15} aria-hidden="true" /> : <Play size={15} aria-hidden="true" />}
            {running ? 'Pause' : 'Start Timer'}
          </button>
          <button
            type="button"
            className="buttonSecondary"
            onClick={() => {
              setRunning(false);
              setSecondsLeft(activePrompt.timeMinutes * 60);
            }}
          >
            <RotateCcw size={15} aria-hidden="true" />
            Reset
          </button>
        </div>
      </div>

      {prompts.length > 1 && (
        <div className={styles.promptTabs} role="tablist" aria-label="Interview scenarios">
          {prompts.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              className={styles.promptTab}
              aria-selected={idx === selectedIndex}
              onClick={() => setSelectedIndex(idx)}
            >
              {idx + 1}. {item.title} ({item.timeMinutes}m)
            </button>
          ))}
        </div>
      )}

      <div className={styles.scenarioCard}>
        <h4>
          {activePrompt.title} · Budget: {activePrompt.timeMinutes} minutes
        </h4>
        <p>{renderInlineRichText(activePrompt.prompt)}</p>
      </div>

      <div>
        <label
          htmlFor={`rehearsal-scratchpad-${activePrompt.id}`}
          style={{ display: 'block', fontWeight: 700, fontSize: 13.5, marginBottom: 6 }}
        >
          Your Interview Structure Scratchpad (Clarifications · Plan · Complexity · Edge Cases)
        </label>
        <textarea
          id={`rehearsal-scratchpad-${activePrompt.id}`}
          className={styles.scratchpad}
          value={scratchpad}
          onChange={e => setScratchpad(e.target.value)}
          placeholder="1. Clarify input range & ties...\n2. Baseline vs Optimal invariant...\n3. Time O(?) / Space O(?)...\n4. Dry-run empty, single, duplicate, overflow..."
        />
      </div>

      <div>
        <p style={{ fontSize: 13.5, fontWeight: 700, marginBottom: 8 }}>
          Rubric Self-Check ({checkedCount} / {activePrompt.rubric.length} met)
        </p>
        <div className={styles.rubricGrid}>
          {activePrompt.rubric.map((criterion, idx) => {
            const key = `${activePrompt.id}-${idx}`;
            return (
              <label key={key} className={styles.rubricItem}>
                <input
                  type="checkbox"
                  checked={Boolean(checkedRubric[key])}
                  onChange={e =>
                    setCheckedRubric(prev => ({
                      ...prev,
                      [key]: e.target.checked,
                    }))
                  }
                />
                <span>{renderInlineRichText(criterion)}</span>
              </label>
            );
          })}
        </div>
      </div>

      <details className={styles.disclosure}>
        <summary>Reveal Example Strong Communication &amp; Pitfalls Checklist</summary>
        <div className={styles.disclosureBody}>
          <div>
            <strong>Strong Think-Aloud Model Response:</strong>
            <p style={{ marginTop: 4 }}>{renderInlineRichText(activePrompt.sampleStrongResponse)}</p>
          </div>
          <div>
            <strong>Common Interview Pitfalls to Avoid:</strong>
            <ul>
              {activePrompt.commonPitfalls.map((pitfall, idx) => (
                <li key={idx}>{renderInlineRichText(pitfall)}</li>
              ))}
            </ul>
          </div>
        </div>
      </details>
    </section>
  );
}

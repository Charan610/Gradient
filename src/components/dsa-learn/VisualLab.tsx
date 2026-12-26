'use client';

import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Pause,
  Play,
  RotateCcw,
  SkipBack,
  SkipForward,
  SlidersHorizontal,
} from 'lucide-react';
import {
  getLabEngine,
  parseNumberListString,
  type LabEngine,
  type LabStep,
  type LabTrace,
} from '@/lib/labs';
import styles from './VisualLab.module.scss';

export interface VisualLabProps {
  labId: string;
  initialPresetIndex?: number;
}

type PlaybackSpeed = 0.5 | 1 | 2;

const SPEED_INTERVAL_MS: Record<PlaybackSpeed, number> = {
  0.5: 1600,
  1: 900,
  2: 450,
};

const SPEED_OPTIONS: readonly PlaybackSpeed[] = [0.5, 1, 2];

function formatInputDraft(engine: LabEngine<any>, input: unknown): Record<string, string> {
  const draft: Record<string, string> = {};
  if (!engine.customFields || !input || typeof input !== 'object') {
    return draft;
  }
  const obj = input as Record<string, unknown>;
  for (const field of engine.customFields) {
    const val = obj[field.key];
    if (Array.isArray(val)) {
      draft[field.key] = val.join(', ');
    } else if (val !== undefined && val !== null) {
      draft[field.key] = String(val);
    } else {
      draft[field.key] = field.placeholder ?? '';
    }
  }
  return draft;
}

function buildCustomPayload(
  engine: LabEngine<any>,
  draft: Record<string, string>,
  baseInput: unknown
): { ok: true; payload: unknown } | { ok: false; error: string } {
  const baseObj =
    baseInput && typeof baseInput === 'object' ? { ...(baseInput as Record<string, unknown>) } : {};

  if (!engine.customFields) {
    return { ok: true, payload: baseObj };
  }

  for (const field of engine.customFields) {
    const raw = (draft[field.key] ?? '').trim();
    if (field.kind === 'number-array') {
      const parsed = parseNumberListString(raw);
      if (parsed === null) {
        return { ok: false, error: `${field.label} must contain only comma-separated numbers.` };
      }
      baseObj[field.key] = parsed;
    } else if (field.kind === 'number') {
      if (!raw) {
        return { ok: false, error: `${field.label} is required.` };
      }
      const num = Number(raw);
      if (!Number.isFinite(num)) {
        return { ok: false, error: `${field.label} must be a valid finite number.` };
      }
      baseObj[field.key] = num;
    } else {
      baseObj[field.key] = raw;
    }
  }

  // When running array + k custom input on sliding-window, use fixed-sum mode cleanly
  if (engine.id === 'sliding-window') {
    baseObj.mode = 'fixed-sum';
  }
  if (engine.id === 'prefix-sum') {
    baseObj.mode = 'range-query';
  }

  return { ok: true, payload: baseObj };
}

function clampPresetIndex(engine: LabEngine<any> | undefined, requested: number): number {
  if (!engine || engine.presets.length === 0) return 0;
  if (!Number.isFinite(requested) || requested < 0) return 0;
  return Math.min(Math.floor(requested), engine.presets.length - 1);
}

export function VisualLab({ labId, initialPresetIndex = 0 }: VisualLabProps) {
  const engine = useMemo(() => getLabEngine(labId), [labId]);
  const instanceId = useId();
  const titleId = `${instanceId}-title`;

  const resolvedPresetIndex = clampPresetIndex(engine, initialPresetIndex);

  const [activePresetIndex, setActivePresetIndex] = useState<number>(resolvedPresetIndex);
  const [isCustomActive, setIsCustomActive] = useState<boolean>(false);
  const [trace, setTrace] = useState<LabTrace>(() => {
    if (!engine) {
      return {
        steps: [],
        finalResultLabel: '',
        complexity: { time: '-', space: '-' },
        error: 'Lab not found',
      };
    }
    const presetInput = engine.presets[resolvedPresetIndex]?.input ?? engine.defaultInput;
    return engine.validateAndRun(presetInput);
  });
  const [stepIndex, setStepIndex] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [speed, setSpeed] = useState<PlaybackSpeed>(1);
  const [customDraft, setCustomDraft] = useState<Record<string, string>>(() =>
    engine
      ? formatInputDraft(engine, engine.presets[resolvedPresetIndex]?.input ?? engine.defaultInput)
      : {}
  );
  const [customError, setCustomError] = useState<string | null>(null);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState<boolean>(false);
  const prevSelectionKey = useRef<string>(`${labId}::${resolvedPresetIndex}`);

  // Sync when labId or initialPresetIndex prop changes
  useEffect(() => {
    const nextKey = `${labId}::${resolvedPresetIndex}`;
    if (prevSelectionKey.current === nextKey) return;
    prevSelectionKey.current = nextKey;
    if (!engine) return;
    const presetInput = engine.presets[resolvedPresetIndex]?.input ?? engine.defaultInput;
    setActivePresetIndex(resolvedPresetIndex);
    setIsCustomActive(false);
    setTrace(engine.validateAndRun(presetInput));
    setStepIndex(0);
    setIsPlaying(false);
    setCustomDraft(formatInputDraft(engine, presetInput));
    setCustomError(null);
  }, [engine, labId, resolvedPresetIndex]);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mq.matches);
    const onChange = (event: MediaQueryListEvent) => setPrefersReducedMotion(event.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const totalSteps = trace.steps.length;
  const clampedStepIndex = totalSteps > 0 ? Math.min(Math.max(stepIndex, 0), totalSteps - 1) : 0;
  const currentStep: LabStep | undefined = trace.steps[clampedStepIndex];

  // Auto-advance timer when playing
  useEffect(() => {
    if (!isPlaying || totalSteps <= 1) return;
    if (clampedStepIndex >= totalSteps - 1) {
      setIsPlaying(false);
      return;
    }
    const baseMs = SPEED_INTERVAL_MS[speed];
    const delayMs = prefersReducedMotion ? Math.max(baseMs, 1100) : baseMs;
    const timer = window.setTimeout(() => {
      setStepIndex((prev) => {
        if (prev + 1 >= totalSteps - 1) {
          setIsPlaying(false);
        }
        return Math.min(prev + 1, totalSteps - 1);
      });
    }, delayMs);
    return () => window.clearTimeout(timer);
  }, [isPlaying, clampedStepIndex, totalSteps, speed, prefersReducedMotion]);

  const handleSelectPreset = useCallback(
    (idx: number) => {
      if (!engine) return;
      const preset = engine.presets[idx];
      if (!preset) return;
      const nextTrace = engine.validateAndRun(preset.input);
      setActivePresetIndex(idx);
      setIsCustomActive(false);
      setTrace(nextTrace);
      setStepIndex(0);
      setIsPlaying(false);
      setCustomDraft(formatInputDraft(engine, preset.input));
      setCustomError(null);
    },
    [engine]
  );

  const handleStepBack = useCallback(() => {
    setIsPlaying(false);
    setStepIndex((prev) => Math.max(0, prev - 1));
  }, []);

  const handleStepForward = useCallback(() => {
    setIsPlaying(false);
    setStepIndex((prev) => Math.min(Math.max(0, totalSteps - 1), prev + 1));
  }, [totalSteps]);

  const handleReset = useCallback(() => {
    setIsPlaying(false);
    setStepIndex(0);
  }, []);

  const handleTogglePlay = useCallback(() => {
    if (totalSteps <= 1) return;
    setIsPlaying((prev) => {
      if (!prev && clampedStepIndex >= totalSteps - 1) {
        setStepIndex(0);
      }
      return !prev;
    });
  }, [clampedStepIndex, totalSteps]);

  const handleApplyCustom = useCallback(
    (event: React.FormEvent) => {
      event.preventDefault();
      if (!engine) return;
      const base = engine.presets[activePresetIndex]?.input ?? engine.defaultInput;
      const built = buildCustomPayload(engine, customDraft, base);
      if (!built.ok) {
        setCustomError(built.error);
        return;
      }
      const nextTrace = engine.validateAndRun(built.payload);
      if (nextTrace.error) {
        setCustomError(nextTrace.error);
        return;
      }
      setCustomError(null);
      setIsCustomActive(true);
      setTrace(nextTrace);
      setStepIndex(0);
      setIsPlaying(false);
    },
    [engine, activePresetIndex, customDraft]
  );

  const handleKeyDown = useCallback(
    (event: React.KeyboardEvent<HTMLElement>) => {
      const target = event.target as HTMLElement | null;
      const tag = target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') {
        return;
      }
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        handleStepBack();
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        handleStepForward();
      } else if (event.key === ' ' && tag !== 'BUTTON' && tag !== 'A' && tag !== 'SUMMARY') {
        event.preventDefault();
        handleTogglePlay();
      }
    },
    [handleStepBack, handleStepForward, handleTogglePlay]
  );

  if (!engine) {
    return (
      <div className={styles.missingLab} role="status">
        Interactive visualization lab <code>{labId}</code> is not registered.
      </div>
    );
  }

  const pointerByIndex = new Map<number, NonNullable<LabStep['pointers']>>();
  if (currentStep?.pointers) {
    for (const ptr of currentStep.pointers) {
      const existing = pointerByIndex.get(ptr.index) ?? [];
      existing.push(ptr);
      pointerByIndex.set(ptr.index, existing);
    }
  }

  const bestCellSet = new Set<string>(
    (currentStep?.matrix?.bestCells ?? []).map(([r, c]) => `${r}:${c}`)
  );

  return (
    <section
      className={styles.lab}
      aria-labelledby={titleId}
      tabIndex={0}
      onKeyDown={handleKeyDown}
    >
      <header className={styles.header}>
        <div className={styles.titleBlock}>
          <div className={styles.eyebrowRow}>
            <span className={styles.chapterBadge}>Chapter {engine.chapterNumber}</span>
            <span className={styles.kindBadge}>{engine.kind}</span>
          </div>
          <h3 id={titleId} className={styles.title}>
            {engine.title}
          </h3>
          <p className={styles.description}>{engine.description}</p>
        </div>

        <div className={styles.complexityGroup} aria-label="Algorithm complexity">
          <span className={styles.complexityPill}>
            Time <strong>{trace.complexity.time}</strong>
          </span>
          <span className={styles.complexityPill}>
            Space <strong>{trace.complexity.space}</strong>
          </span>
        </div>
      </header>

      {engine.presets.length > 0 && (
        <div className={styles.presetsBar} role="group" aria-label="Lab presets">
          <span className={styles.barLabel}>Presets:</span>
          {engine.presets.map((preset, idx) => (
            <button
              key={preset.id}
              type="button"
              className={styles.presetButton}
              aria-pressed={!isCustomActive && activePresetIndex === idx}
              onClick={() => handleSelectPreset(idx)}
            >
              {preset.label}
            </button>
          ))}
        </div>
      )}

      {engine.customFields && engine.customFields.length > 0 && (
        <form className={styles.customForm} onSubmit={handleApplyCustom} noValidate>
          {engine.customFields.map((field) => {
            const fieldId = `${instanceId}-field-${field.key}`;
            const errorId = `${instanceId}-custom-error`;
            return (
              <div key={field.key} className={styles.customField}>
                <label htmlFor={fieldId}>{field.label}</label>
                <input
                  id={fieldId}
                  type="text"
                  inputMode={field.kind === 'number' ? 'numeric' : 'text'}
                  value={customDraft[field.key] ?? ''}
                  placeholder={field.placeholder}
                  aria-invalid={customError ? 'true' : undefined}
                  aria-describedby={customError ? errorId : undefined}
                  onChange={(e) => {
                    const val = e.target.value;
                    setCustomDraft((prev) => ({ ...prev, [field.key]: val }));
                  }}
                />
              </div>
            );
          })}
          <div className={styles.customActions}>
            <button type="submit" className={styles.applyButton}>
              <SlidersHorizontal size={14} aria-hidden="true" /> Run custom
            </button>
          </div>
          {customError && (
            <p id={`${instanceId}-custom-error`} className={styles.inputError} role="alert">
              {customError}
            </p>
          )}
        </form>
      )}

      <div className={styles.transportRow}>
        <div className={styles.transportGroup} role="group" aria-label="Playback controls">
          <button
            type="button"
            className={`${styles.controlButton} ${styles.playButton}`}
            onClick={handleTogglePlay}
            disabled={totalSteps <= 1}
            aria-label={isPlaying ? 'Pause simulation' : 'Play simulation'}
          >
            {isPlaying ? <Pause size={15} aria-hidden="true" /> : <Play size={15} aria-hidden="true" />}
            <span>{isPlaying ? 'Pause' : 'Play'}</span>
          </button>

          <button
            type="button"
            className={styles.controlButton}
            onClick={handleStepBack}
            disabled={clampedStepIndex <= 0}
            aria-label="Step back"
          >
            <SkipBack size={15} aria-hidden="true" />
            <span>Back</span>
          </button>

          <button
            type="button"
            className={styles.controlButton}
            onClick={handleStepForward}
            disabled={clampedStepIndex >= totalSteps - 1}
            aria-label="Step forward"
          >
            <span>Next</span>
            <SkipForward size={15} aria-hidden="true" />
          </button>

          <button
            type="button"
            className={styles.controlButton}
            onClick={handleReset}
            disabled={clampedStepIndex === 0 && !isPlaying}
            aria-label="Reset simulation"
          >
            <RotateCcw size={15} aria-hidden="true" />
            <span>Reset</span>
          </button>

          <span className={styles.stepCounter}>
            Step {totalSteps > 0 ? clampedStepIndex + 1 : 0} of {totalSteps}
          </span>
        </div>

        <div className={styles.speedGroup} role="group" aria-label="Playback speed">
          <span className={styles.barLabel}>Speed:</span>
          {SPEED_OPTIONS.map((opt) => (
            <button
              key={opt}
              type="button"
              className={styles.speedButton}
              aria-pressed={speed === opt}
              onClick={() => setSpeed(opt)}
            >
              {opt}x
            </button>
          ))}
        </div>
      </div>

      {currentStep && (
        <>
          <div className={styles.narrativeCard} role="status" aria-live="polite" aria-atomic="true">
            <div className={styles.narrativeTitle}>
              <span className={styles.narrativeStepTag}>
                Step {currentStep.stepIndex + 1} of {totalSteps}
              </span>
              {currentStep.title}
            </div>
            <p className={styles.narrativeBody}>{currentStep.explanation}</p>
            {clampedStepIndex === totalSteps - 1 && trace.finalResultLabel && (
              <div className={styles.finalBanner}>
                <CheckCircle2 size={15} aria-hidden="true" />
                <span>{trace.finalResultLabel}</span>
              </div>
            )}
          </div>

          <div className={styles.stage}>
            {currentStep.metrics && currentStep.metrics.length > 0 && (
              <div className={styles.metricsStrip} aria-label="Step state metrics">
                {currentStep.metrics.map((metric) => (
                  <div key={metric.label} className={styles.metricChip}>
                    <span className={styles.metricLabel}>{metric.label}</span>
                    <span className={styles.metricValue}>{String(metric.value)}</span>
                  </div>
                ))}
              </div>
            )}

            {currentStep.array && currentStep.array.length > 0 && (
              <div
                className={styles.scrollRegion}
                tabIndex={0}
                role="region"
                aria-label="Array visualization"
              >
                <div className={styles.arrayTrack}>
                  {currentStep.array.map((val, idx) => {
                    const highlight = currentStep.highlights?.[idx];
                    const ptrs = pointerByIndex.get(idx) ?? [];
                    return (
                      <div key={`${idx}-${String(val)}`} className={styles.arrayCellWrap}>
                        <span className={styles.cellIndex}>{idx}</span>
                        <div
                          className={styles.arrayCell}
                          data-highlight={highlight ?? 'default'}
                        >
                          {String(val)}
                        </div>
                        <div className={styles.pointerList}>
                          {ptrs.map((p, pIdx) => (
                            <span
                              key={`${p.label}-${pIdx}`}
                              className={styles.pointerTag}
                              data-color={p.color ?? 'accent'}
                            >
                              {p.label}
                            </span>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {currentStep.graph && (
              <div className={styles.graphPanel}>
                <GraphSvg graph={currentStep.graph} instanceId={instanceId} />
                {currentStep.graph.note && (
                  <p className={styles.graphNote}>{currentStep.graph.note}</p>
                )}
              </div>
            )}

            {currentStep.matrix && (
              <div
                className={styles.scrollRegion}
                tabIndex={0}
                role="region"
                aria-label="Matrix or DP table visualization"
              >
                <table className={styles.matrixTable}>
                  {currentStep.matrix.colLabels && (
                    <thead>
                      <tr>
                        {currentStep.matrix.rowLabels && <th scope="col" aria-label="Row" />}
                        {currentStep.matrix.colLabels.map((col, cIdx) => (
                          <th key={`${col}-${cIdx}`} scope="col">
                            {col}
                          </th>
                        ))}
                      </tr>
                    </thead>
                  )}
                  <tbody>
                    {currentStep.matrix.rows.map((row, rIdx) => (
                      <tr key={rIdx}>
                        {currentStep.matrix?.rowLabels && (
                          <th scope="row">{currentStep.matrix.rowLabels[rIdx] ?? rIdx}</th>
                        )}
                        {row.map((cell, cIdx) => {
                          const isActive =
                            currentStep.matrix?.activeCell?.[0] === rIdx &&
                            currentStep.matrix?.activeCell?.[1] === cIdx;
                          const isBest = bestCellSet.has(`${rIdx}:${cIdx}`);
                          const cellState = isActive ? 'active' : isBest ? 'best' : 'default';
                          return (
                            <td key={cIdx} data-cell-state={cellState}>
                              {String(cell)}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {currentStep.auxStructures && currentStep.auxStructures.length > 0 && (
              <div className={styles.auxGrid} aria-label="Auxiliary data structures">
                {currentStep.auxStructures.map((aux) => (
                  <div key={aux.label} className={styles.auxCard}>
                    <div className={styles.auxHeader}>
                      <span className={styles.auxLabel}>{aux.label}</span>
                      <span className={styles.auxKind}>{aux.kind}</span>
                    </div>
                    <div className={styles.auxItems}>
                      {aux.items.length > 0 ? (
                        aux.items.map((item, idx) => (
                          <span key={`${idx}-${item}`} className={styles.auxItem}>
                            {item}
                          </span>
                        ))
                      ) : (
                        <span className={styles.auxEmpty}>(empty)</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className={styles.footerRow}>
            <p className={styles.keyboardHint}>
              Shortcuts when focused: ArrowLeft (back) · ArrowRight (next) · Space (play/pause)
            </p>

            <details className={styles.tableDisclosure}>
              <summary>Inspect step state as accessible data table</summary>
              <div
                className={styles.tableWrapper}
                tabIndex={0}
                role="region"
                aria-label="Accessible step state data table"
              >
                <table className={styles.a11yTable}>
                  <caption>
                    Step {currentStep.stepIndex + 1} of {totalSteps}: {currentStep.title}
                  </caption>
                  <thead>
                    <tr>
                      <th scope="col">Component</th>
                      <th scope="col">State snapshot</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <th scope="row">Explanation</th>
                      <td>{currentStep.explanation}</td>
                    </tr>
                    {currentStep.metrics && currentStep.metrics.length > 0 && (
                      <tr>
                        <th scope="row">Metrics</th>
                        <td>
                          {currentStep.metrics.map((m) => `${m.label}=${m.value}`).join(', ')}
                        </td>
                      </tr>
                    )}
                    {currentStep.array && (
                      <tr>
                        <th scope="row">Array</th>
                        <td>
                          {currentStep.array
                            .map((val, idx) => {
                              const hl = currentStep.highlights?.[idx];
                              const ptrs = pointerByIndex.get(idx)?.map((p) => p.label).join('/');
                              const tags = [hl, ptrs].filter(Boolean).join(', ');
                              return `[${idx}]=${val}${tags ? ` (${tags})` : ''}`;
                            })
                            .join(' | ')}
                        </td>
                      </tr>
                    )}
                    {currentStep.auxStructures?.map((aux) => (
                      <tr key={aux.label}>
                        <th scope="row">
                          {aux.label} ({aux.kind})
                        </th>
                        <td>{aux.items.length > 0 ? aux.items.join(', ') : '(empty)'}</td>
                      </tr>
                    ))}
                    {currentStep.matrix && (
                      <tr>
                        <th scope="row">Matrix</th>
                        <td>
                          {currentStep.matrix.rows
                            .map(
                              (row, rIdx) =>
                                `${currentStep.matrix?.rowLabels?.[rIdx] ?? `row ${rIdx}`}: [${row.join(', ')}]`
                            )
                            .join(' ; ')}
                        </td>
                      </tr>
                    )}
                    {currentStep.graph && (
                      <tr>
                        <th scope="row">Graph nodes</th>
                        <td>
                          {currentStep.graph.nodes
                            .map((n) => `${n.label} [${n.state ?? 'default'}]`)
                            .join(', ')}
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </details>
          </div>
        </>
      )}
    </section>
  );
}

function GraphSvg({
  graph,
  instanceId,
}: {
  graph: NonNullable<LabStep['graph']>;
  instanceId: string;
}) {
  const nodeMap = new Map(graph.nodes.map((n) => [n.id, n]));
  const mapX = (x: number) => 52 + (x / 100) * 456;
  const mapY = (y: number) => 34 + (y / 100) * 192;
  const nodeHeight = 34;

  const getNodeSize = (label: string): { w: number; h: number } => ({
    w: Math.max(36, label.length * 7.2 + 16),
    h: nodeHeight,
  });

  const padAlongRay = (dx: number, dy: number, hw: number, hh: number, extra: number): number => {
    const dist = Math.hypot(dx, dy);
    if (dist < 1e-6) return 0;
    const tx = Math.abs(dx) > 1e-6 ? hw / Math.abs(dx) : Infinity;
    const ty = Math.abs(dy) > 1e-6 ? hh / Math.abs(dy) : Infinity;
    const t = Math.min(tx, ty);
    return Math.min(t * dist + extra, dist * 0.45);
  };

  const markerDefault = `${instanceId}-arrow-default`;
  const markerActive = `${instanceId}-arrow-active`;
  const markerTree = `${instanceId}-arrow-tree`;

  return (
    <svg
      className={styles.graphSvg}
      viewBox="0 0 560 260"
      role="img"
      aria-label={graph.note ?? 'Graph and tree structure visualization'}
    >
      <defs>
        <marker
          id={markerDefault}
          viewBox="0 0 10 10"
          refX="8"
          refY="5"
          markerWidth="6"
          markerHeight="6"
          orient="auto-start-reverse"
        >
          <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--muted)" />
        </marker>
        <marker
          id={markerActive}
          viewBox="0 0 10 10"
          refX="8"
          refY="5"
          markerWidth="6"
          markerHeight="6"
          orient="auto-start-reverse"
        >
          <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--accent)" />
        </marker>
        <marker
          id={markerTree}
          viewBox="0 0 10 10"
          refX="8"
          refY="5"
          markerWidth="6"
          markerHeight="6"
          orient="auto-start-reverse"
        >
          <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--sage)" />
        </marker>
      </defs>

      {graph.edges.map((edge, idx) => {
        const fromNode = nodeMap.get(edge.from);
        const toNode = nodeMap.get(edge.to);
        if (!fromNode || !toNode) return null;

        const x1 = mapX(fromNode.x);
        const y1 = mapY(fromNode.y);
        const x2 = mapX(toNode.x);
        const y2 = mapY(toNode.y);
        const dx = x2 - x1;
        const dy = y2 - y1;
        const dist = Math.hypot(dx, dy) || 1;
        const fromSize = getNodeSize(fromNode.label);
        const toSize = getNodeSize(toNode.label);
        const padStart = padAlongRay(dx, dy, fromSize.w / 2, fromSize.h / 2, 0);
        const padEnd = padAlongRay(dx, dy, toSize.w / 2, toSize.h / 2, edge.directed ? 5 : 0);

        const sx = x1 + (dx / dist) * padStart;
        const sy = y1 + (dy / dist) * padStart;
        const ex = x2 - (dx / dist) * padEnd;
        const ey = y2 - (dy / dist) * padEnd;

        const midX = (sx + ex) / 2;
        const midY = (sy + ey) / 2;

        const markerUrl = edge.directed
          ? edge.state === 'active'
            ? `url(#${markerActive})`
            : edge.state === 'tree'
              ? `url(#${markerTree})`
              : `url(#${markerDefault})`
          : undefined;

        return (
          <g key={`${edge.from}-${edge.to}-${idx}`}>
            <line
              x1={sx}
              y1={sy}
              x2={ex}
              y2={ey}
              className={styles.graphEdge}
              data-state={edge.state ?? 'default'}
              markerEnd={markerUrl}
            />
            {edge.weight !== undefined && (
              <g>
                <rect
                  x={midX - 10}
                  y={midY - 9}
                  width={20}
                  height={18}
                  rx={5}
                  className={styles.graphEdgeLabelBg}
                />
                <text x={midX} y={midY} className={styles.graphEdgeWeight}>
                  {String(edge.weight)}
                </text>
              </g>
            )}
          </g>
        );
      })}

      {graph.nodes.map((node) => {
        const cx = mapX(node.x);
        const cy = mapY(node.y);
        const { w, h } = getNodeSize(node.label);
        return (
          <g key={node.id}>
            <rect
              x={cx - w / 2}
              y={cy - h / 2}
              width={w}
              height={h}
              rx={h / 2}
              className={styles.graphNodeCircle}
              data-state={node.state ?? 'default'}
            />
            <text x={cx} y={cy} className={styles.graphNodeLabel}>
              {node.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

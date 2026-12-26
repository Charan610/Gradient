'use client';
import { useEffect, useState } from 'react';
import s from '../Practice.module.scss';
export function Player({
  step,
  count,
  seek,
}: {
  step: number;
  count: number;
  seek: (step: number) => void;
}) {
  const [play, set] = useState(false);
  const [speed, rate] = useState(1);
  useEffect(() => {
    if (!play) return;
    if (step >= count - 1) {
      set(false);
      return;
    }
    const timer = setTimeout(() => seek(step + 1), 900 / speed);
    return () => clearTimeout(timer);
  }, [play, step, count, seek, speed]);
  function move(n: number) {
    set(false);
    seek(n);
  }
  return (
    <div className={s.row}>
      <input
        style={{ width: '100%' }}
        aria-label="Playback step"
        type="range"
        min={0}
        max={count - 1}
        value={step}
        onChange={(e) => move(+e.target.value)}
      />
      <button className="buttonSecondary" disabled={!step} onClick={() => move(step - 1)}>
        Back
      </button>
      <button
        className="buttonPrimary"
        disabled={count < 2}
        onClick={() => {
          if (step === count - 1) seek(0);
          set(!play);
        }}
      >
        {play ? 'Pause' : step === count - 1 ? 'Replay' : 'Play'}
      </button>
      <button
        className="buttonSecondary"
        disabled={step === count - 1}
        onClick={() => move(step + 1)}
      >
        Next
      </button>
      <span>
        {step + 1} / {count}
      </span>
      <select aria-label="Playback speed" value={speed} onChange={(e) => rate(+e.target.value)}>
        {[0.5, 1, 2, 4].map((n) => (
          <option value={n} key={n}>
            {n}×
          </option>
        ))}
      </select>
    </div>
  );
}

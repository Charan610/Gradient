'use client';
import { useEffect, useState } from 'react';
import s from './AppShell.module.scss';
import { Timer } from 'lucide-react';
import { useRef } from 'react';
import { usePathname } from 'next/navigation';

// Use a deadline so a backgrounded tab catches up when the browser resumes.
export function Focus() {
  const detail = useRef<HTMLDetailsElement>(null);
  const path = usePathname();
  useEffect(() => {
    if (detail.current) detail.current.open = false;
  }, [path]);
  useEffect(() => {
    function close(e: Event) {
      if (detail.current && !detail.current.contains(e.target as Node)) detail.current.open = false;
    }
    document.addEventListener('pointerdown', close);
    return () => document.removeEventListener('pointerdown', close);
  }, []);
  const [minutes, choose] = useState(25);
  const [seconds, update] = useState(1500);
  const [end, start] = useState<number | null>(null);
  useEffect(() => {
    if (!end) return;
    const tick = () => {
      const left = Math.max(0, Math.ceil((end - Date.now()) / 1000));
      update(left);
      if (left === 0) start(null);
    };
    tick();
    const timer = setInterval(tick, 500);
    return () => clearInterval(timer);
  }, [end]);
  const time = Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');
  return (
    <details
      ref={detail}
      className={s.focus}
      onKeyDown={(e) => {
        if (e.key === 'Escape') {
          e.currentTarget.open = false;
          e.currentTarget.querySelector('summary')?.focus();
        }
      }}
    >
      <summary aria-label="Focus timer" title={time} data-running={!!end}>
        <Timer size={18} />
        <span>
          {!seconds
            ? 'Session complete'
            : end || seconds !== minutes * 60
              ? 'Focus · ' + time
              : 'Focus timer'}
        </span>
      </summary>
      <div className={s.pop}>
        <strong>{!seconds ? 'Session complete' : time}</strong>
        <div className={s.row}>
          <select
            aria-label="Session length"
            disabled={!!end}
            value={minutes}
            onChange={(e) => {
              choose(+e.target.value);
              update(+e.target.value * 60);
            }}
          >
            {[10, 15, 25, 45, 60].map((m) => (
              <option key={m} value={m}>
                {m} min
              </option>
            ))}
          </select>
          <button
            className="buttonSecondary"
            onClick={() => {
              if (end) start(null);
              else {
                const remaining = seconds || minutes * 60;
                update(remaining);
                start(Date.now() + remaining * 1000);
              }
            }}
          >
            {end
              ? 'Pause timer'
              : seconds && seconds !== minutes * 60
                ? 'Resume timer'
                : 'Start timer'}
          </button>
          <button
            className="buttonTertiary"
            onClick={() => {
              start(null);
              update(minutes * 60);
            }}
          >
            Reset
          </button>
        </div>
        <p>Keep studying across pages. Reloading resets the timer.</p>
      </div>
    </details>
  );
}

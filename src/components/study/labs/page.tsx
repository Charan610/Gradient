'use client';
import { useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import engine from '@/lib/labs/visual-engine';
import renderer from '@/lib/labs/visual-renderer';
import systems from '@/lib/labs/system-design-models';
import { Notes, useBook } from '../notebook';
import { Code } from './code';
import { Player } from './player';
import s from '../Practice.module.scss';

type Lab = {
  id: string;
  category: string;
  title: string;
  input: string;
  a: number;
  b: number;
  params: string[];
  condition: string;
  invariant: string;
  complexity: string;
  weeks: number[];
  inputLabel?: string;
};
const labs = engine.modules as Lab[];
type Scene = (typeof systems.scenes)[number];
type Frame = { label: string; vars: Record<string, unknown> };
type Run = { events: Frame[]; result: unknown };
const root = '/app/labs';
const escapeXml = (v: unknown) =>
  String(v)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
function Algorithm({ lab }: { lab: Lab }) {
  const { entries } = useBook();
  const id = 'lab-' + lab.id;
  const saved = entries[id];
  const defaults = { text: lab.input, a: lab.a, b: lab.b };
  type Input = typeof defaults;
  const simulate = (data: Input) => engine.trace(lab.id, data.text, data.a, data.b) as Run;
  const [initial] = useState(() => {
    if (saved?.input)
      try {
        const data: Input = JSON.parse(saved.input);
        if (
          typeof data.text === 'string' &&
          data.text.length <= 1500 &&
          Number.isFinite(data.a) &&
          Number.isFinite(data.b)
        )
          return { data, run: simulate(data) };
      } catch {
        /* Fall back to the built-in example if a saved configuration is obsolete. */
      }
    return { data: defaults, run: simulate(defaults) };
  });
  const [data, set] = useState(initial.data);
  const [run, show] = useState(initial.run);
  const [step, seek] = useState(Math.min(saved?.step ?? 0, run.events.length - 1));
  const [error, report] = useState('');
  const [pending, dirty] = useState(false);
  function execute(input: Input) {
    try {
      const next = simulate(input);
      show(next);
      set(input);
      seek(0);
      report('');
      dirty(false);
    } catch (e) {
      report(e instanceof Error ? e.message : 'Check your input.');
      dirty(true);
    }
  }
  const event = run.events[step];
  const svg = renderer.render(event, escapeXml);
  return (
    <>
      <div className={s.workbench}>
        <div className={s.controls}>
          <h2>{lab.title}</h2>
          <p>{lab.condition}</p>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              execute(data);
            }}
            onChange={() => dirty(true)}
          >
            <label htmlFor="values">
              {lab.inputLabel ?? 'Integers separated by spaces or commas'}
            </label>
            <textarea
              id="values"
              rows={2}
              maxLength={1500}
              value={data.text}
              onChange={(e) => set({ ...data, text: e.target.value })}
            />
            <div className={s.row}>
              {lab.params.map((label, i) => (
                <label key={label}>
                  {label}
                  <input
                    type="number"
                    required
                    value={Number.isNaN(i ? data.b : data.a) ? '' : i ? data.b : data.a}
                    onChange={(e) => set({ ...data, [i ? 'b' : 'a']: e.target.valueAsNumber })}
                  />
                </label>
              ))}
              <button type="submit" className="buttonPrimary">
                Run example
              </button>
              <button type="button" className="buttonSecondary" onClick={() => execute(defaults)}>
                Reset input
              </button>
            </div>
          </form>
          {error && <p role="alert">{error}</p>}
        </div>
        <div className={s.playback}>
          {pending ? (
            <p>Run your input to see the updated steps.</p>
          ) : (
            <>
              <div className={s.diagram}>
                <img
                  alt={event.label}
                  src={'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)}
                />
              </div>
              <Player step={step} seek={seek} count={run.events.length} />
              <p aria-live="polite">{event.label}</p>
              <pre>
                {Object.entries(event.vars)
                  .map(([k, v]) => k + ' = ' + JSON.stringify(v))
                  .join('\n') || 'Initial state'}
              </pre>
              {step === run.events.length - 1 && <pre>Result · {JSON.stringify(run.result)}</pre>}
              <details>
                <summary>Reasoning & complexity</summary>
                <p>{lab.invariant}</p>
                <p>{lab.complexity}</p>
              </details>
            </>
          )}{' '}
        </div>
      </div>
      {!pending && (
        <Notes
          id={id}
          title={lab.title}
          route={root + '?lab=' + lab.id}
          session={{ input: JSON.stringify(data), step }}
        />
      )}
    </>
  );
}
function Algorithms() {
  const params = useSearchParams();
  const week = Number(params.get('week'));
  const selected =
    labs.find((m) => m.id === params.get('lab')) ??
    labs.find((m) => m.weeks.includes(week)) ??
    labs[0];
  const [q, search] = useState('');
  const [lab, pick] = useState(selected);
  const options = labs.filter((m) =>
    (m.title + ' ' + m.category).toLowerCase().includes(q.toLowerCase()),
  );
  const matches = labs.filter((m) => m.weeks.includes(week));
  return (
    <>
      {week > 0 && (
        <div className={s.row}>
          <span>
            {matches.length
              ? 'Week ' + week
              : 'No dedicated lab for this week. Explore all examples below.'}
          </span>
          {matches.map((m) => (
            <button
              key={m.id}
              className="buttonSecondary"
              onClick={() => {
                pick(m);
                search('');
              }}
            >
              {m.title}
            </button>
          ))}
        </div>
      )}
      <div className={s.row}>
        <input
          type="search"
          placeholder={'Find a lab · ' + labs.length + ' examples'}
          aria-label="Filter algorithms"
          value={q}
          onChange={(e) => search(e.target.value)}
        />
        <select
          aria-label="Algorithm"
          value={options.includes(lab) ? lab.id : ''}
          onChange={(e) => {
            pick(labs.find((m) => m.id === e.target.value)!);
            search('');
          }}
        >
          <option disabled value="">
            {options.length ? 'Choose a matching lab' : 'No matches'}
          </option>
          {options.map((m) => (
            <option key={m.id} value={m.id}>
              {m.title}
            </option>
          ))}
        </select>
      </div>
      {q && (
        <div className={s.row}>
          {options.length === 0 ? (
            <p role="status">No matching labs. Try a different topic.</p>
          ) : (
            options.slice(0, 5).map((m) => (
              <button
                className="buttonSecondary"
                key={m.id}
                onClick={() => {
                  pick(m);
                  search('');
                }}
              >
                {m.title}
              </button>
            ))
          )}
        </div>
      )}
      <Algorithm key={lab.id} lab={lab} />
    </>
  );
}
function Simulation({ scene }: { scene: Scene }) {
  const id = 'system-' + scene.id;
  const { entries } = useBook();
  const saved = entries[id];
  const [options, set] = useState(() => {
    const defaults = { mode: scene.modes[0], traffic: 6, nodes: 3, capacity: 4 };
    try {
      const data = JSON.parse(saved?.input ?? 'null');
      if (
        data &&
        scene.modes.includes(data.mode) &&
        ['traffic', 'nodes', 'capacity'].every((k) => Number.isInteger(data[k]))
      ) {
        systems.simulate(scene.id, data);
        return data as typeof defaults;
      }
    } catch {
      /* Old settings may no longer apply. */
    }
    return defaults;
  });
  const frames = systems.simulate(scene.id, options);
  const [step, seek] = useState(Math.min(saved?.step ?? 0, frames.length - 1));
  const frame = frames[step];
  return (
    <>
      <p>{scene.description}</p>
      <div className={s.row}>
        <select
          aria-label="Scenario"
          value={options.mode}
          onChange={(e) => {
            set({ ...options, mode: e.target.value });
            seek(0);
          }}
        >
          {scene.modes.map((m) => (
            <option key={m}>{m}</option>
          ))}
        </select>
        {(['traffic', 'nodes', 'capacity'] as const).map((k) => (
          <label key={k}>
            {k} {options[k]}
            <input
              type="range"
              min="1"
              max={k === 'traffic' ? 40 : k === 'nodes' ? 8 : 30}
              value={options[k]}
              onChange={(e) => {
                set({ ...options, [k]: +e.target.value });
                seek(0);
              }}
            />
          </label>
        ))}
      </div>
      <article className={s.panel}>
        <h3>{frame.title}</h3>
        <p>{frame.explanation}</p>
        {frame.bars.map((b: { label: string; value: number }, i: number) => (
          <div className={s.row} key={i}>
            {b.label}
            <meter
              min="0"
              max={Math.max(1, ...frame.bars.map((v: { value: number }) => v.value))}
              value={b.value}
            />
            {b.value}
          </div>
        ))}
        <pre>{JSON.stringify(frame.metrics, null, 2)}</pre>
        <Player step={step} seek={seek} count={frames.length} />
      </article>
      <Notes
        id={id}
        title={scene.title}
        route={root + '?mode=system&scene=' + scene.id}
        session={{ input: JSON.stringify(options), step }}
      />
    </>
  );
}
function Systems({ id }: { id: string | null }) {
  const [scene, pick] = useState(systems.scenes.find((m) => m.id === id) ?? systems.scenes[0]);
  return (
    <>
      <select
        aria-label="System"
        value={scene.id}
        onChange={(e) => pick(systems.scenes.find((m) => m.id === e.target.value)!)}
      >
        {systems.scenes.map((m) => (
          <option value={m.id} key={m.id}>
            {m.title}
          </option>
        ))}
      </select>
      <Simulation key={scene.id} scene={scene} />
    </>
  );
}
export default function Labs() {
  const params = useSearchParams();
  const mode = params.get('mode') ?? 'algorithms';
  return (
    <>
      <h1>Visual labs</h1>
      <nav className={s.row} aria-label="Lab modes">
        {[
          ['algorithms', 'Algorithms'],
          ['system', 'System design'],
          ['code', 'Code tracer'],
        ].map(([k, title]) => (
          <Link key={k} href={root + '?mode=' + k} aria-current={mode === k ? 'page' : undefined}>
            {title}
          </Link>
        ))}
      </nav>
      {mode === 'system' ? (
        <Systems key={params.toString()} id={params.get('scene')} />
      ) : mode === 'code' ? (
        <Code key={params.toString()} lang={params.get('lang')} sample={params.get('sample')} />
      ) : (
        <Algorithms key={params.toString()} />
      )}
    </>
  );
}

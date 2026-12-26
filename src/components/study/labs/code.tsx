'use client';
import { useEffect, useRef, useState } from 'react';
import extraProblems from '@/lib/practice/extras.json';
import Link from 'next/link';
import cpp from '@/lib/labs/cpp-trace';
import python from '@/lib/labs/python-examples';
import { runPython, type Execution } from '@/lib/labs/python';
import { Notes, useBook } from '../notebook';
import { Player } from './player';
import s from '../Practice.module.scss';

function Editor({ name, language, source }: { name: string; language: string; source: string }) {
  const key = 'code-' + language + '-' + name;
  const { entries } = useBook();
  const saved = entries[key];
  const [text, edit] = useState(saved?.code ?? source);
  const [stdin, input] = useState(saved?.input ?? '');
  const [step, seek] = useState(0);
  const [result, show] = useState<Execution>();
  const [error, report] = useState('');
  const controller = useRef<AbortController | null>(null);
  const [busy, set] = useState(false);
  useEffect(() => () => controller.current?.abort(), []);
  const py = language === 'python';
  function invalidate() {
    show(undefined);
    report('');
    seek(0);
  }
  async function run() {
    invalidate();
    set(true);
    const current = new AbortController();
    controller.current = current;
    try {
      const next = py ? await runPython(text, stdin, current.signal) : (cpp.run(text) as Execution);
      if (current.signal.aborted) return;
      show(next);
      if (saved?.code === text && saved?.input === stdin)
        seek(Math.max(0, Math.min(saved?.step ?? 0, next.events.length - 1)));
    } catch (e) {
      report(e instanceof Error ? e.message : 'Unable to trace this code.');
    } finally {
      set(false);
    }
  }
  const event = result?.events[step];
  const lines = text.split('\n');
  return (
    <>
      <p>
        {py
          ? 'Python downloads a runtime from jsDelivr when you run it. Use your own code. No workspace data is passed to the isolated runner.'
          : 'Teaching subset of C++ with integer variables, vectors, loops and sorting in main. Unsupported syntax produces an explanation.'}
      </p>
      <textarea
        className={s.source}
        disabled={busy}
        aria-label="Source code"
        spellCheck={false}
        rows={14}
        maxLength={20000}
        value={text}
        onChange={(e) => {
          invalidate();
          edit(e.target.value);
        }}
      />
      {py && (
        <textarea
          disabled={busy}
          rows={2}
          aria-label="Standard input"
          placeholder="Standard input (optional)"
          value={stdin}
          maxLength={10000}
          onChange={(e) => {
            invalidate();
            input(e.target.value);
          }}
        />
      )}
      <div className={s.row}>
        <button className="buttonPrimary" disabled={busy} onClick={run}>
          {busy ? 'Running…' : 'Run trace'}
        </button>
        {busy && (
          <button className="buttonSecondary" onClick={() => controller.current?.abort()}>
            Stop
          </button>
        )}
        <button
          className="buttonSecondary"
          disabled={busy}
          onClick={() => {
            invalidate();
            edit(source);
            input('');
          }}
        >
          Reset example
        </button>
        <a
          className={s.external}
          download={name + (py ? '.py' : '.cpp')}
          href={'data:text/plain;charset=utf-8,' + encodeURIComponent(text)}
        >
          Download code
        </a>
      </div>
      {(error || result?.error) && <p role="alert">{error || result?.error}</p>}
      {event && result && (
        <section className={s.panel}>
          <h3>
            {event.line > 0 ? 'Line ' + event.line : 'Program entry'} ·{' '}
            {py ? event.event : event.label}
          </h3>
          {event.line > 0 && (
            <pre>
              {lines.slice(Math.max(0, event.line - 3), event.line + 2).map((line, i) => {
                const n = Math.max(0, event.line - 3) + i + 1;
                return (
                  <span key={n} className={n === event.line ? s.activeLine : undefined}>
                    {n + '  ' + line + '\n'}
                  </span>
                );
              })}
            </pre>
          )}
          <Player count={result.events.length} step={step} seek={seek} />
          {event.frames.map((frame, i) => (
            <div key={i}>
              <h3>{frame.function} · variables</h3>
              <pre>{JSON.stringify(frame.variables, null, 2)}</pre>
            </div>
          ))}
        </section>
      )}
      {result && (
        <>
          <h3>Program output</h3>
          <pre>{result.stdout || 'No output'}</pre>
        </>
      )}
      <Notes
        key={key}
        id={key}
        route={'/app/labs?mode=code&lang=' + language + '&sample=' + name}
        title={(py ? 'Python' : 'C++') + ' · ' + name.replace(/^problem-/, '').replaceAll('-', ' ')}
        session={{ code: text, input: stdin, step }}
      />
    </>
  );
}
export function Code({ lang, sample }: { lang: string | null; sample: string | null }) {
  const [language, set] = useState(lang === 'python' ? 'python' : 'cpp');
  const problem = sample && /^problem-[a-z0-9_-]{1,95}$/.test(sample) ? sample : null;
  const examples: Record<string, string> = problem
    ? {
        [problem]:
          language === 'python'
            ? '# ' +
              problem.slice(8) +
              '\nvalues = [2, 7, 11, 15]\n# Add your approach and test cases here.\nprint(values)'
            : '#include <vector>\n#include <iostream>\nusing namespace std;\nint main() {\n  vector<int> values = {2, 7, 11, 15};\n  // Add your approach and test cases here.\n  cout << values.size();\n  return 0;\n}',
      }
    : language === 'python'
      ? python
      : cpp.examples;
  const [name, choose] = useState(
    sample && Object.hasOwn(examples, sample) ? sample : 'merge-append',
  );
  return (
    <>
      <div className={s.row}>
        <select
          aria-label="Language"
          value={language}
          onChange={(e) => {
            set(e.target.value);
            if (!problem && !Object.hasOwn(cpp.examples, name)) choose('merge-append');
          }}
        >
          <option value="cpp">C++</option>
          <option value="python">Python</option>
        </select>
        <select aria-label="Example" value={name} onChange={(e) => choose(e.target.value)}>
          {Object.keys(examples).map((k) => (
            <option key={k} value={k}>
              {k.replaceAll('-', ' ')}
            </option>
          ))}
        </select>
      </div>
      {problem && (
        <p>
          <Link
            className={s.external}
            href={
              extraProblems.some((p) => p.slug === problem.slice(8))
                ? '/app/problems/extra?unit=extra-' + problem.slice(8).replaceAll('_', '-')
                : '/app/problems?problem=' + problem.slice(8)
            }
          >
            ← Back to problem
          </Link>
          Save a separate draft per language. Running a trace does not grade your answer.
        </p>
      )}
      <Editor key={language + name} language={language} name={name} source={examples[name]} />
    </>
  );
}

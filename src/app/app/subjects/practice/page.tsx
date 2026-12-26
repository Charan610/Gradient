'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams, useRouter } from 'next/navigation';
import { Notes, useBook } from './notebook';
import { useV2Workspace } from '@/components/courses/useStudyLibrary';
import { ProblemAttemptRow } from '@/components/courses/ProblemAttemptRow';
import { getProblemByProviderKey } from '@/lib/curriculum/problem-reader';
import { tracks, searchUnits, type Unit } from '@/lib/practice/catalog';
import extras from '@/lib/practice/extras.json';
import { traces } from '@/lib/practice/traces';
import prompts from '@/lib/practice/prompts.json';
import { practiceProgress } from '@/lib/practice/progress';
import { isWorkspaceStorageEventKey } from '@/lib/account/workspace';
import s from './Practice.module.scss';

function Trace({ id }: { id: string }) {
  const [step, setStep] = useState(0);
  const frames = traces[id];
  return (
    <section className={s.trace}>
      <h3>Walk through the example</h3>
      <div aria-live="polite">
        <pre>{frames[step][0]}</pre>
        <p>{frames[step][1]}</p>
      </div>
      <div className={s.row}>
        <button className="buttonSecondary" disabled={!step} onClick={() => setStep(step - 1)}>
          Previous
        </button>
        <span>
          {step + 1} / {frames.length}
        </span>
        <button className="buttonSecondary" onClick={() => setStep((step + 1) % frames.length)}>
          {step === frames.length - 1 ? 'Restart' : 'Next step'}
        </button>
      </div>
    </section>
  );
}

function Lesson({ lesson }: { lesson: NonNullable<Unit['lesson']> }) {
  const [choice, pick] = useState<number>();
  const { quiz } = lesson;
  return (
    <>
      {lesson.sections.map((section) => (
        <section key={section.title}>
          <h3>{section.title}</h3>
          <p>{section.text}</p>
        </section>
      ))}
      <pre>{lesson.diagram.join(' → ')}</pre>
      <p>{lesson.diagramCaption}</p>
      <pre>{lesson.example}</pre>
      <fieldset>
        <legend>{quiz.question}</legend>
        {quiz.options.map((option, i) => (
          <label key={option}>
            <input type="radio" name="answer" checked={choice === i} onChange={() => pick(i)} />
            {option}
          </label>
        ))}
        {choice !== undefined && (
          <p role="status">
            {choice === quiz.answer
              ? 'Correct. ' + quiz.explanation
              : 'Try again. Consider what happens when the system fails.'}
          </p>
        )}
      </fieldset>
    </>
  );
}

function StudyPrompts({ topic }: { topic: string }) {
  const [selected, set] = useState(0);
  const [message, report] = useState('');
  const text = prompts[selected].promptText
    .replace(/\[(TOPIC|SUBJECT\/TOPIC|PROJECT)\]/g, () => topic)
    .replace('[LEVEL]', 'beginner level');
  return (
    <details>
      <summary>Study with a prompt</summary>
      <select
        aria-label="Study prompt"
        value={selected}
        onChange={(e) => {
          set(Number(e.target.value));
          report('');
        }}
      >
        {prompts.map((p, i) => (
          <option key={p.title} value={i}>
            {p.title}
          </option>
        ))}
      </select>
      <p>{text}</p>
      <button
        className="buttonSecondary"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(text);
            report('Copied');
          } catch {
            report('Select and copy the text above.');
          }
        }}
      >
        Copy prompt
      </button>{' '}
      <span role="status">{message}</span>
    </details>
  );
}

function Problems({ problems }: { problems: NonNullable<Unit['problems']> }) {
  const { problemStates, refresh, loading, error } = useV2Workspace();
  if (loading) return <p role="status">Loading practice history…</p>;
  if (error) return <p role="alert">Could not load attempts. Reload to retry.</p>;
  return (
    <section>
      <h3>Practice problems and sheets</h3>
      {problems.map((p) => {
        const match = getProblemByProviderKey(p.slug);
        const extra = extras.find((e) => e.slug === p.slug);
        if (extra)
          return (
            <Link
              key={p.slug}
              className={s.external}
              href={'/app/subjects/practice?track=extra&unit=' + extra.id}
            >
              {p.title} · checklist & code →
            </Link>
          );
        return match?.domain === 'dsa' ? (
          <ProblemAttemptRow
            key={p.slug}
            problem={match}
            status={problemStates[match.providerKey]}
            onLogged={refresh}
          />
        ) : (
          <a
            className={s.external}
            key={p.url}
            href={p.url}
            target="_blank"
            rel="noopener noreferrer"
          >
            {p.title} ↗
          </a>
        );
      })}
    </section>
  );
}

function Library() {
  const params = useSearchParams();
  const router = useRouter();
  const track = tracks.find((t) => t.id === params.get('track')) ?? tracks[0];
  const { entries } = useBook();
  const unit = params.get('unit');
  const [expanded, expand] = useState<Record<string, boolean>>(unit ? { [unit]: true } : {});
  useEffect(() => {
    if (unit) document.getElementById('study-' + unit)?.scrollIntoView();
  }, [unit]);
  const [unfinished, filter] = useState(false);
  const [query, setQuery] = useState('');
  const [saved, update] = useState<Record<string, true>>({});
  const [pending, setPending] = useState<Record<string, boolean>>({});
  const done = { ...saved, ...pending };
  const [failure, fail] = useState(false);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let active = true;
    function load() {
      practiceProgress()
        .then((data) => {
          if (active) {
            update(data);
            setReady(true);
            fail(false);
          }
        })
        .catch(() => {
          if (active) fail(true);
        });
    }
    function sync(event: StorageEvent) {
      if (isWorkspaceStorageEventKey(event.key)) load();
    }
    load();
    window.addEventListener('storage', sync);
    return () => {
      active = false;
      window.removeEventListener('storage', sync);
    };
  }, []);
  async function toggle(id: string, checked: boolean) {
    setPending((previous) => ({ ...previous, [id]: checked }));
    try {
      update(await practiceProgress({ id, checked }));
      fail(false);
    } catch {
      fail(true);
    } finally {
      setPending((previous) => {
        const next = { ...previous };
        delete next[id];
        return next;
      });
    }
  }

  const count = (u: Unit) => u.tasks.filter((_, i) => done[u.id + ':' + i]).length;
  const units = searchUnits(track.units, query).filter(
    (u) => !unfinished || count(u) < u.tasks.length,
  );
  const total = track.units.filter((u) => count(u) === u.tasks.length).length;
  return (
    <div>
      <h2>Study plans</h2>
      <p>Optional practice. Your main lesson sequence stays the same.</p>
      <select
        className={s.trackSelect}
        aria-label="Choose a study plan"
        value={track.id}
        onChange={(e) => router.push('/app/subjects/practice?track=' + e.target.value)}
      >
        {tracks.map((t) => (
          <option key={t.id} value={t.id}>
            {t.title} · {t.units.length}
          </option>
        ))}
      </select>
      <nav className={s.row + ' ' + s.tracks} aria-label="Practice tracks">
        {tracks.map((t) => (
          <Link
            key={t.id}
            href={'/app/subjects/practice?track=' + t.id}
            aria-current={track === t ? 'page' : undefined}
            onClick={() => setQuery('')}
          >
            {t.title}
          </Link>
        ))}
      </nav>
      <div className={s.row}>
        <input
          type="search"
          placeholder={'Search ' + track.title}
          aria-label="Search this track"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <label>
          <input type="checkbox" checked={unfinished} onChange={(e) => filter(e.target.checked)} />
          Unfinished only
        </label>
        <span>
          {total} of {track.units.length} complete
        </span>
      </div>
      {failure && <p role="alert">Could not access saved checks. Reload before continuing.</p>}
      {!units.length && (
        <p>
          No matches.{' '}
          <button
            className="buttonSecondary"
            onClick={() => {
              setQuery('');
              filter(false);
            }}
          >
            Clear search
          </button>
        </p>
      )}
      {units.map((u) => (
        <details
          className={s.unit}
          id={'study-' + u.id}
          key={u.id}
          open={!!expanded[u.id]}
          onToggle={(event) => {
            const open = event.currentTarget.open;
            expand((prev) => ({ ...prev, [u.id]: open }));
          }}
        >
          <summary>
            {entries['unit-' + u.id]?.pinned ? '★ ' : ''}
            {u.title}
            <span>
              {count(u)}/{u.tasks.length}
            </span>
          </summary>
          {expanded[u.id] && (
            <div className={s.body}>
              {u.lesson && <Lesson lesson={u.lesson} />}
              <p>{u.focus}</p>
              {u.guide && (
                <div className={s.row}>
                  <Link
                    className={s.external}
                    href={'/app/subjects/practice?track=patterns&unit=' + u.guide}
                  >
                    Related guide & labs →
                  </Link>
                  <Link
                    className={s.external}
                    href={'/app/subjects/practice/labs?mode=code&sample=problem-' + u.slug}
                  >
                    Open coding workspace →
                  </Link>
                </div>
              )}
              {u.labs && (
                <div className={s.row}>
                  {u.labs.map((l) => (
                    <Link
                      key={l.id}
                      className={s.external}
                      href={'/app/subjects/practice/labs?lab=' + l.id}
                    >
                      {l.title} →
                    </Link>
                  ))}
                </div>
              )}
              {u.snippet && <pre>{u.snippet}</pre>}
              {u.lesson && (
                <Link href="/app/subjects/practice/labs?mode=system">
                  Explore system simulations →
                </Link>
              )}
              {u.answer && (
                <Link
                  href={
                    '/app/subjects/practice/labs?lab=' +
                    (
                      {
                        arrays: 'array',
                        'binary-search': 'binary',
                        'linked-list': 'linked',
                        sorting: 'bubble',
                        'stacks-queues': 'stack',
                      } as Record<string, string>
                    )[u.id]
                  }
                >
                  Try your own input →
                </Link>
              )}
              {track.id === 'dsa' && (
                <Link href={'/app/subjects/practice/labs?week=' + u.id.split('-w')[1]}>
                  Find labs for this week →
                </Link>
              )}
              {u.answer && (
                <>
                  <details>
                    <summary>Reveal answer</summary>
                    <p>{u.answer}</p>
                  </details>
                  <Trace id={u.id} />
                </>
              )}
              <fieldset>
                <legend>
                  {u.answer ? 'Mistakes to review' : u.lesson ? 'Key takeaways' : 'Checklist'}
                </legend>
                {u.tasks.map((task, i) => {
                  const id = u.id + ':' + i;
                  return (
                    <label key={id}>
                      <input
                        disabled={!ready || id in pending}
                        type="checkbox"
                        checked={!!done[id]}
                        onChange={(e) => toggle(id, e.target.checked)}
                      />
                      {task}
                    </label>
                  );
                })}
              </fieldset>
              {u.checkpoint && (
                <section>
                  <h3>{u.labs ? 'Watch for' : 'Checkpoint'}</h3>
                  <p>{u.checkpoint}</p>
                </section>
              )}
              {u.links?.length ? (
                <section>
                  <h3>Study resources</h3>
                  {u.links.map((l) => (
                    <a
                      className={s.external}
                      key={l.url}
                      href={l.url}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {l.title} ↗
                    </a>
                  ))}
                </section>
              ) : null}
              {!!u.problems?.length && <Problems problems={u.problems} />}
              <Notes
                id={'unit-' + u.id}
                title={u.title}
                route={'/app/subjects/practice?track=' + track.id + '&unit=' + u.id}
              />
              <StudyPrompts topic={u.title} />
            </div>
          )}
        </details>
      ))}
    </div>
  );
}

export default function Practice() {
  const params = useSearchParams();
  return <Library key={params.toString()} />;
}

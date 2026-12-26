'use client';
import { useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import decks from '@/lib/practice/decks.json';
import toolkit from '@/lib/practice/toolkit.json';
import { useBook } from '../notebook';
import s from '../Practice.module.scss';

function Recall({ index }: { index: number }) {
  const { entries, save } = useBook();
  const { title, cards, questions } = decks[index];
  const [result, setResult] = useState<'idle' | 'saving' | 'saved' | 'failed'>('idle');
  const [testing, test] = useState(false);
  const [pos, move] = useState(0);
  const [shown, flip] = useState(false);
  const [answers, answer] = useState<Record<number, number>>({});
  const card = cards[pos];
  const key = 'card-' + index + '-' + pos;
  const score = questions.filter((q, i) => q.correctIndex === answers[i]).length;
  const mastered = cards.filter((_, i) => entries['card-' + index + '-' + i]?.score === 1).length;
  const quiz = 'quiz-' + index;
  const route = '/app/flashcards?deck=' + index;
  return (
    <>
      <div className={s.row}>
        <button
          className={testing ? 'buttonSecondary' : 'buttonPrimary'}
          aria-pressed={!testing}
          onClick={() => test(false)}
        >
          Study cards
        </button>
        <button
          className={testing ? 'buttonPrimary' : 'buttonSecondary'}
          aria-pressed={testing}
          onClick={() => test(true)}
        >
          Take quiz · {questions.length}
        </button>
      </div>
      {!testing ? (
        <div className={s.card}>
          <h2>
            Flashcards · {mastered} of {cards.length} learned
          </h2>
          <progress aria-label="Cards learned" value={mastered} data-complete={mastered === cards.length} max={cards.length} />
          <p aria-live="polite">{card.front}</p>
          {shown && (
            <div role="status" className={s.answer}>
              {card.back}
            </div>
          )}
          <div className={s.row}>
            <button className="buttonSecondary" onClick={() => flip(!shown)}>
              {shown ? 'Hide' : 'Reveal'} answer
            </button>
            {shown && (
              <button
                className="buttonSecondary"
                data-tone-state={entries[key]?.score ? 'revision' : 'complete'}
                onClick={() => save(key, { score: entries[key]?.score ? 0 : 1 })}
              >
                {entries[key]?.score ? 'Review again' : 'Mark learned'}
              </button>
            )}
            {cards.length > 1 && (
              <button
                className="buttonSecondary"
                disabled={!pos}
                onClick={() => {
                  flip(false);
                  move(pos - 1);
                }}
              >
                Previous
              </button>
            )}
            <span>
              {pos + 1} / {cards.length}
            </span>
            {cards.length > 1 && (
              <button
                className="buttonPrimary"
                onClick={() => {
                  flip(false);
                  move((pos + 1) % cards.length);
                }}
              >
                Next card
              </button>
            )}
          </div>
        </div>
      ) : (
        <>
          <h2>
            Knowledge check{' '}
            {entries[quiz] && '· Last score ' + entries[quiz].score + '/' + questions.length}
          </h2>
          {questions.map((q, i) => (
            <fieldset key={i} className={s.panel}>
              <legend>{q.question}</legend>
              {q.options.map((text, j) => (
                <label key={j}>
                  <input
                    type="radio"
                    name={'q' + i}
                    checked={answers[i] === j}
                    disabled={i in answers}
                    onChange={() => {
                      const next = { ...answers, [i]: j };
                      answer(next);
                      if (Object.keys(next).length === questions.length) {
                        setResult('saving');
                        void save(quiz, {
                          title,
                          route,
                          score: score + Number(j === q.correctIndex),
                        }).then((ok) => setResult(ok ? 'saved' : 'failed'));
                      }
                    }}
                  />
                  {text}
                </label>
              ))}
              {i in answers && (
                <p role="status" data-tone-state={answers[i] === q.correctIndex ? 'complete' : 'revision'}>
                  {answers[i] === q.correctIndex
                    ? 'Correct. '
                    : 'Answer — ' + q.options[q.correctIndex] + '. '}
                  {q.explanation}
                </p>
              )}
            </fieldset>
          ))}
          {Object.keys(answers).length === questions.length && (
            <div className={s.row}>
              <strong>
                {score} / {questions.length} correct
              </strong>
              <span role="status">
                {result === 'saving'
                  ? 'Saving score…'
                  : result === 'saved'
                    ? 'Score saved to Notebook'
                    : 'Score could not be saved.'}
              </span>
              <button
                className="buttonSecondary"
                disabled={result === 'saving'}
                onClick={() => {
                  answer({});
                  setResult('idle');
                }}
              >
                Try again
              </button>
            </div>
          )}
        </>
      )}
    </>
  );
}
export function Prompts() {
  const [q, set] = useState('');
  const [msg, report] = useState('');
  const matches = (text: string) => text.toLowerCase().includes(q.toLowerCase());
  return (
    <>
      <h1>Tools & prompts</h1>
      <p>Find a developer tool or copy a template to use with your preferred assistant.</p>
      <input
        type="search"
        aria-label="Find tools and prompts"
        placeholder="Search tools and prompts"
        value={q}
        onChange={(e) => set(e.target.value)}
      />
      {!toolkit.prompts.some((p) => matches(p.title + p.promptText)) &&
        !toolkit.tools.some((t) => matches(t.name + t.description)) && (
          <p role="status">No tools or prompts match this search.</p>
        )}
      <h2>Prompt templates</h2>
      {toolkit.prompts
        .filter((p) => matches(p.title + p.promptText))
        .map((p) => (
          <details key={p.title}>
            <summary>{p.title}</summary>
            <pre>{p.promptText}</pre>
            <button
              className="buttonSecondary"
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(p.promptText);
                  report(p.title);
                } catch {
                  report('manual');
                }
              }}
            >
              Copy prompt
            </button>{' '}
            {msg === p.title ? 'Copied' : msg === 'manual' ? 'Select the text to copy it.' : ''}
          </details>
        ))}
      <h2>Tools</h2>
      {toolkit.tools
        .filter((t) => matches(t.name + t.description))
        .map((t) => (
          <article className={s.panel} key={t.url}>
            <a className={s.external} href={t.url} target="_blank" rel="noopener noreferrer">
              {t.name} ↗
            </a>
            <p>{t.description}</p>
            <p>{t.limitations}</p>
          </article>
        ))}
    </>
  );
}
export default function Review() {
  const params = useSearchParams();
  const index = Math.max(
    0,
    decks.findIndex((_, i) => String(i) === params.get('deck')),
  );
  const router = useRouter();
  return (
    <>
      <h1>Flashcards & quizzes</h1>
      <p>Choose a deck. Recall each answer before revealing it, then test yourself.</p>
      <div className={s.row}>
        <select
          aria-label="Study deck"
          value={index}
          onChange={(e) =>
            router.replace('/app/flashcards?deck=' + e.target.value, { scroll: false })
          }
        >
          {decks.map((d, i) => (
            <option key={i} value={i}>
              {d.title}
            </option>
          ))}
        </select>
      </div>
      <Recall key={index} index={index} />
    </>
  );
}

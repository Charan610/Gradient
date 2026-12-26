'use client';
import { useState } from 'react';
import { useSearchParams } from 'next/navigation';
import decks from '@/lib/practice/decks.json';
import toolkit from '@/lib/practice/toolkit.json';
import { useBook } from '../notebook';
import s from '../Practice.module.scss';

function Recall({ index }: { index: number }) {
  const { entries, save } = useBook();
  const { title, cards, questions } = decks[index];
  const [pos, move] = useState(0);
  const [shown, flip] = useState(false);
  const [answers, answer] = useState<Record<number, number>>({});
  const card = cards[pos];
  const key = 'card-' + index + '-' + pos;
  const score = questions.filter((q, i) => q.correctIndex === answers[i]).length;
  const mastered = cards.filter((_, i) => entries['card-' + index + '-' + i]?.score === 1).length;
  const quiz = 'quiz-' + index;
  const route = '/app/subjects/practice/review?deck=' + index;
  return (
    <>
      <div className={s.panel}>
        <h3>
          Flashcards · {mastered} of {cards.length} learned
        </h3>
        <p>{card.front}</p>
        {shown && <pre>{card.back}</pre>}
        <div className={s.row}>
          <button className="buttonSecondary" onClick={() => flip(!shown)}>
            {shown ? 'Hide' : 'Reveal'} answer
          </button>
          {shown && (
            <button
              className="buttonSecondary"
              onClick={() => save(key, { score: entries[key]?.score ? 0 : 1 })}
            >
              {entries[key]?.score ? 'Review again' : 'Mark learned'}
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
      <h3>
        Knowledge check{' '}
        {entries[quiz] && '· Last score ' + entries[quiz].score + '/' + questions.length}
      </h3>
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
                  if (Object.keys(next).length === questions.length)
                    void save(quiz, { title, route, score: score + Number(j === q.correctIndex) });
                }}
              />
              {text}
            </label>
          ))}
          {i in answers && (
            <p role="status">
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
          <button className="buttonSecondary" onClick={() => answer({})}>
            Try again
          </button>
        </div>
      )}
    </>
  );
}
function Prompts() {
  const [q, set] = useState('');
  const [msg, report] = useState('');
  const matches = (text: string) => text.toLowerCase().includes(q.toLowerCase());
  return (
    <>
      <input
        type="search"
        aria-label="Find tools and prompts"
        placeholder="Search tools and prompts"
        value={q}
        onChange={(e) => set(e.target.value)}
      />
      <h3>Prompt templates</h3>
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
      <h3>Tools</h3>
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
  const [index, set] = useState(() =>
    decks.findIndex((_, i) => String(i) === params.get('deck')) < 0
      ? 0
      : Number(params.get('deck')),
  );
  return (
    <>
      <h2>Recall & tools</h2>
      <div className={s.row}>
        <select aria-label="Study deck" value={index} onChange={(e) => set(Number(e.target.value))}>
          {decks.map((d, i) => (
            <option key={i} value={i}>
              {d.title}
            </option>
          ))}
          <option value={-1}>Prompt templates and tools</option>
        </select>
        <button className="buttonSecondary" onClick={() => set(index === -1 ? 0 : -1)}>
          {index === -1 ? 'Return to cards' : 'Browse tools & prompts'}
        </button>
      </div>
      {index === -1 ? <Prompts /> : <Recall key={index} index={index} />}
    </>
  );
}

'use client';

import { useState } from 'react';
import { lessonTopics, topics } from '@/lib/curriculum/cpp-topics';
import { RESOURCES } from '@/lib/db/curriculum-data';
import { LearningDay } from '@/lib/db/types';
import { STUDY_GUIDANCE } from '@/lib/db/study-guidance';
import styles from './StudyGuide.module.scss';
import Link from 'next/link';


export function StudyGuide({ day, minutes = 90 }: { day: LearningDay; minutes?: number }) {
  const [prediction, setPrediction] = useState('');
  const [attempt, setAttempt] = useState('');
  const guide = STUDY_GUIDANCE[day.sequence_index];
  if (!guide) return null;
  const requiredMinutes = day.tasks.filter(t => t.required).reduce((sum, t) => sum + t.estimate_minutes, 0);
  return (
    <section className={styles.card} aria-labelledby={`guide-${day.id}`}>
      {guide.example?.code ? <>
        <h2>The idea</h2>
        <p className={styles.explanation}>{guide.explanation}</p>
        {day.sequence_index === 1 && <Link href="/setup/cpp">Need a compiler? Set up C++</Link>}
        <h2>Worked example</h2>
        <pre className={styles.program}><code>{guide.example.code}</code></pre>
        {guide.example.input && <p>Input · <code>{guide.example.input}</code></p>}
        <label className={styles.question}>Predict the output
          <textarea rows={2} value={prediction} onChange={e=>setPrediction(e.target.value)} />
        </label>
        {prediction.trim() && <details className={styles.help}>
          <summary>Check the output</summary>
          <pre className={styles.program}>{guide.example.output}</pre><p>{guide.example.reasoning}</p>
        </details>}
        <h2>Start with a blank editor</h2>
        <p className={styles.explanation}>{guide.exercise}</p>
        <p className={styles.explanation}><strong>Test your work</strong> · {guide.checks}</p>
        <h2>Recall from memory</h2>
        <label className={styles.question}>{guide.prompt}
          <textarea rows={3} value={attempt} onChange={e=>setAttempt(e.target.value)} />
        </label>
        {attempt.trim() && <details className={styles.help}>
          <summary>Compare your answer</summary><p>{guide.answer}</p>
        </details>}
        <p className={styles.note}>These answers are for practice. Save anything you want to keep in lesson notes.</p>
      </> : <>
        <h2>Learn and practise</h2>
        <p className={styles.pacing}>{requiredMinutes} min of required work · {minutes} min per session</p>
      {guide.explanation && <div className={styles.source}><h3>The idea</h3><p>{guide.explanation}</p></div>}
      {guide.example && <div className={styles.source}><h3>Trace a worked example</h3><p><strong>Input:</strong> {guide.example.input}</p><p><strong>Expected output:</strong> {guide.example.output}</p><p>{guide.example.reasoning}</p></div>}
      <ol className={styles.steps}>
        <li><strong>Read with one question in mind</strong><p>{guide.prompt} Use the assigned resource, then close it and explain in your own words.</p></li>
        <li><strong>Build independently</strong><p>{guide.exercise}</p></li>
        <li><strong>Check before marking complete</strong><p>{guide.checks}</p></li>
      </ol>
      </>}
      <details className={styles.help}>
        <summary>Extra reading</summary>
        <p>Explore these topics if you want another explanation.</p>
        {guide.reference && <div className={styles.source}><a href={guide.reference.url} target="_blank" rel="noopener noreferrer">{guide.reference.title} ↗<span className="sr-only"> (opens in a new tab)</span></a><p><strong>Focus:</strong> {guide.reference.focus}</p></div>}
        {day.tasks.flatMap(task => (task.assigned_resources || []).map((assignment, index) => {
          if (assignment.resource_id === 'R03' && lessonTopics[day.sequence_index]) {
            return <div className={styles.source} key={task.id + index}>
              {lessonTopics[day.sequence_index].map(key => <p key={key}>
                <a href={topics[key].url} target="_blank" rel="noopener noreferrer">{topics[key].title} ↗</a>
              </p>)}
              <p>{assignment.purpose}</p>
            </div>;
          }
          const resource = RESOURCES.find(item => item.id === assignment.resource_id);
          return resource ? <div className={styles.source} key={`${task.id}-${index}`}><a href={resource.url} target="_blank" rel="noopener noreferrer">{resource.title} ↗<span className="sr-only"> (opens in a new tab)</span></a><p><strong>Read:</strong> {assignment.exact_assigned_sections}</p><p><strong>Use it to:</strong> {assignment.purpose}</p>{assignment.note_what_to_skip && <p><strong>Save for later:</strong> {assignment.note_what_to_skip}</p>}</div> : null;
        }))}
      </details>
      {!guide.example?.code && <details className={styles.help}>
        <summary>Check your understanding · {guide.prompt}</summary><p>{guide.answer}</p>
      </details>}
      <details className={styles.help}>
        <summary>Stuck? Follow this recovery plan</summary>
        {guide.hint && <p><strong>Lesson hint:</strong> {guide.hint}</p>}
        <p>Write the input and expected output for the smallest example. Trace your variables on paper. Read the first compiler error, fix one thing, and rerun. After 15–20 minutes without progress, revisit the relevant explanation or ask for a hint using your code and failing example.</p>
        <p>If you use a worked solution, close it and rebuild from scratch. Save the failing case, your fix, and what you learned in the task evidence. Leave the task incomplete until you can explain it.</p>
      </details>
      <details className={styles.help}>
        <summary>Finish with a useful record</summary>
        <p>Save your code link, one normal input, one boundary case, and the result you expected. Add a sentence about an error you fixed. Mark the task complete only when you can explain the solution without copying.</p>
        <p>Next session, try the recall question before opening your notes. If you cannot answer yet, review the explanation and try a fresh example.</p>
      </details>
      <p className={styles.note}>Checks are self-assessed. This lesson does not run or grade your code. <Link href="/app/labs?mode=code">Trace an example in Visual labs →</Link></p>
    </section>
  );
}

import Link from 'next/link';
import { CheckCircle2 } from 'lucide-react';
import { cppChapters } from '@/lib/curriculum/cpp-chapters';
import { getEnrichedModuleById } from '@/lib/curriculum/module-reader';
import { formatModuleDuration } from '@/lib/curriculum/display';
import { LEARNING_DAYS } from '@/lib/db/curriculum-data';
import type { ModuleProgressMapV2 } from '@/lib/db/types';
import styles from './Courses.module.scss';

export function CppCourse({completedIds, activeSequence, saved, dailyMinutes = 90}: {
  completedIds: readonly string[]; activeSequence: number; saved: ModuleProgressMapV2; dailyMinutes?: number;
}) {
  const completed = new Set(completedIds);
  const countDone = LEARNING_DAYS.filter(d => d.phase_id === 'P0' && completed.has(d.id)).length;
  const active = LEARNING_DAYS.find(d => d.phase_id === 'P0' && d.sequence_index === activeSequence);
  const standalone = cppChapters.find(c => !c.lessons.length && !['mastered','evidence_logged'].includes(saved[c.id]?.status));
  const target = active ? '/app/learn/P0/' + active.id : standalone ? '/app/learn/module/' + standalone.id : '/app/subjects/dsa';
  return <div className={styles.syllabus}>
    <header>
      <Link href="/app/subjects">← Courses</Link>
      <h1>C++ foundations</h1>
      <p>{countDone} of 30 lessons complete</p>
      <progress aria-label="C++ lessons completed" max={30} value={countDone} data-complete={countDone === 30} />
      <Link href={target} className="buttonPrimary">{countDone ? 'Continue' : 'Start'} · {active?.title ?? standalone?.title ?? 'Data structures'}</Link>
    </header>
    {cppChapters.map(({id,title,lessons}) => {
      const count = lessons.filter(l => completed.has(l.legacyLessonId)).length;
      const done = ['evidence_logged','mastered'].includes(saved[id]?.status);
      return <section id={id} key={id} className={styles.chapter} data-course="programming">
        {lessons.length ? <>
          <h2>{title}<small>{count} / {lessons.length}</small></h2>
          {id === 'm-basics' && <p>Lesson 25 belongs here and unlocks after lesson 24.</p>}
          {lessons.map(({legacyLessonId:key,legacySequenceIndex:n}) => {
            const day = LEARNING_DAYS.find(d => d.id === key)!;
            const finished = completed.has(key);
            return <Link key={key} href={'/app/learn/P0/'+key} data-state={finished?'done':undefined}
              aria-current={n===activeSequence?'step':undefined}>
              {finished ? <CheckCircle2 size={18} aria-hidden/> : <b>{n}</b>}
              <span>{day.title}</span><small>{finished?'Done':n===activeSequence?'Next':'Preview'}</small>
            </Link>;
          })}
          {done && count < lessons.length && <p>Previous module complete · Lessons available for practice</p>}
        </> : (() => {
          const enriched = getEnrichedModuleById(id);
          const label = done
            ? 'Done'
            : saved[id]?.status === 'in_progress'
              ? 'Resume'
              : enriched
                ? formatModuleDuration(enriched.estimatedMinutes, dailyMinutes)
                : 'Open module';
          return <Link href={'/app/learn/module/'+id} data-state={done ? 'done' : saved[id]?.status}><strong>{title}</strong><small>{label}</small></Link>;
        })()}
      </section>;
    })}
  </div>;
}

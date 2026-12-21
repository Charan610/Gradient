import type { EnrichedModule, EnrichedResource } from './catalog-enriched';
import type { LanguageTrack, OriginalExercise, RecallPrompt } from './schema';
import { foundationDays, moduleTopics, topics, type Topic } from './cpp-topics';
import { STUDY_GUIDANCE } from '../db/study-guidance';

export function topicResource(key: Topic): EnrichedResource {
  const topic = topics[key];
  return {
    ...topic, id: 'cpp-topic-' + key, track: 'programming', kind: 'reference',
    difficulty: 'beginner', estimatedMinutes: null, priority: 'primary',
    access: 'free_reference', accessLevel: 'free', isFreeFallback: true,
    isMixedOrUnconfirmed: false, requiresPaid: false, fallbackResourceIds: [],
    accessNote: '', sourceUrl: topic.url, sourceCheckedOn: '2026-12-21',
  };
}

export const courseIndexes = new Set(['am-cpp', 'learncpp', 'res-learncpp-index']);

export function partitionResourcesByLanguage(
  resources: readonly EnrichedResource[], language: LanguageTrack, moduleId: string,
) {
  const recommended: EnrichedResource[] = [];
  const otherTrack: EnrichedResource[] = [];
  if (language === 'cpp') {
    for (const key of moduleTopics[moduleId] ?? []) {
      recommended.push(topicResource(key));
    }
  }
  for (const res of resources) {
    const text = [res.id, res.title, res.url].join(' ');
    const java = /\bjava\b|devjava|dev\.java|oracle-jdk|\bjdk\b|spring\.io/i.test(text);
    const cpp = /\bcpp\b|learncpp|cppreference|C\+\+/i.test(text);
    if (language === 'cpp' ? java : cpp) otherTrack.push(res);
    else if (!courseIndexes.has(res.id) &&
      !recommended.some(item => item.url === res.url)) recommended.push(res);
  }
  return { recommended, otherTrack };
}

type Content = Pick<EnrichedModule, 'exercises' | 'recallPrompts' | 'understandingChecks'>;
function practice(exercises: OriginalExercise[], recallPrompts: RecallPrompt[]): Content {
  return { exercises, recallPrompts, understandingChecks: exercises.map(item => item.checks) };
}

const collections: Record<LanguageTrack, Content> = {
  cpp: practice([
    { prompt: 'Write a word counter using std::map and collect unique words with std::set. Pass input by const reference.',
      checks: 'For red blue red, report red twice and two unique words. Look up green with find and verify the map size stays two.' },
    { prompt: 'Queue tasks with std::deque and rank their integer priorities with std::priority_queue. Write a function template that throws std::out_of_range on an empty queue.',
      checks: 'For priorities 2, 5, 1, process 2 first in arrival order and 5 first in priority order. Catch the exception after draining each queue.' },
  ], [
    { prompt: 'Why use find instead of operator[] when reading a map?', answer: 'A missing key passed to operator[] inserts a default value. find returns end without inserting.' },
    { prompt: 'Why accept a large vector by const reference?', answer: 'The function reads the original without copying it or modifying it through the reference.' },
    { prompt: 'Which priority is on top by default?', answer: 'A std::priority_queue<int> places the largest integer on top.' },
  ]),
  java: practice([
    { prompt: 'Count words from an ArrayList using HashMap.getOrDefault. Collect unique words in a HashSet.',
      checks: 'For red blue red, report red twice and two unique words. Looking up green must leave the map unchanged.' },
    { prompt: 'Compare ArrayDeque and PriorityQueue<Integer> with priorities 2, 5, 1. Catch NoSuchElementException when removing from an empty queue.',
      checks: 'FIFO removes 2 first. Natural priority order removes 1 first. Verify poll returns null on an empty queue.' },
  ], [
    { prompt: 'Why can a method mutate a List but not replace the caller’s variable?', answer: 'The reference is passed by value. Both references point to the same object until the parameter is reassigned.' },
    { prompt: 'Why use getOrDefault for word counts?', answer: 'A missing count can start at zero without unboxing a null Integer.' },
    { prompt: 'What does a PriorityQueue<Integer> remove first by default?', answer: 'The smallest integer, according to natural ordering.' },
  ]),
};

// Select a complete version before rendering. Other modules share their language-neutral items.
export function moduleForLanguage(mod: EnrichedModule | undefined, language: LanguageTrack): EnrichedModule | undefined {
  if (!mod || (language === 'cpp' && (mod.path === 'java_only' || mod.path === 'java_spring'))) return undefined;
  const cpp = language === 'cpp';
  const days = foundationDays[mod.id];
  if (cpp && days) {
    const guides = days.map(day => STUDY_GUIDANCE[day]);
    return { ...mod, ...practice(
      guides.map(({ exercise, checks }) => ({ prompt: exercise, checks })),
      guides.map(({ prompt, answer }) => ({ prompt, answer }))
    ) };
  }
  if (mod.id === 'm-collections') return { ...mod, ...collections[language] };
  if (mod.id === 'm-oop') {
    const ordering = cpp
      ? { prompt: 'Write a TaskQuery that accepts a callable. Sort tasks by priority and then by ID using a comparator.',
          checks: 'Equal tasks compare false in both directions. Sorting must leave the original task list unchanged.' }
      : { prompt: 'Use Comparator<Task> to order tasks by priority and then by ID. Implement a Tag with consistent equals and hashCode.',
          checks: 'Two equal tags have the same hash code and occupy one entry in a HashSet.' };
    return { ...mod,
      exercises: mod.exercises.map(item => item.prompt.startsWith('Build a TaskFilter') ? ordering : item),
      understandingChecks: mod.understandingChecks.map(text => text.startsWith('Verifies strict weak ordering') ? ordering.checks : text),
      recallPrompts: mod.recallPrompts.map(item => cpp && item.prompt.includes('hashCode') ?
        { prompt: 'Why must a sorting comparator return false for equal values?', answer: 'A strict ordering never puts a value before itself. Using <= violates this rule.' } : item),
    };
  }
  if (cpp && mod.id === 'pattern-matrix') {
    return { ...mod,
      exercises: [...mod.exercises.slice(0, 1), {
        prompt: 'Use std::vector<std::vector<int>> to calculate row sums. Check every row size before transposing a square matrix in place.',
        checks: 'For {{1,2},{3,4,5}} return sums 3 and 12 and reject transpose. Test empty input and transpose a square twice to restore it.',
      }],
      recallPrompts: mod.recallPrompts.map(item => item.prompt.includes('Java') ?
        { prompt: 'Can adjacent rows have different sizes?', answer: 'Yes. Each inner vector owns its elements. Use matrix[r].size() for that row.' } : item),
      understandingChecks: mod.understandingChecks.map(text => text.replace('m[r].length', 'm[r].size()')),
    };
  }
  if (mod.id === 'm-jvm') {
    return { ...mod,
      exercises: [
        { prompt: 'Assign two references to one StringBuilder. Mutate it through the first reference and reassign the second.', checks: 'Explain when the original object becomes unreachable.' },
        { prompt: 'Increment one AtomicInteger from two threads 1000 times each. Join both threads before printing.', checks: 'The final value is 2000 on every run. Explain why a plain increment can lose updates.' },
        ...mod.exercises.slice(2),
      ],
      recallPrompts: mod.recallPrompts.slice(1),
      understandingChecks: mod.understandingChecks.map(text => text.includes('RAII') ? 'Explain how reachability affects garbage collection.' : text),
    };
  }
  return mod;
}

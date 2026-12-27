import navigation from '../generated/dsa-navigation.json';
import { DsaLearnLessonSchema } from './manifest-schema';
import { getOfflineLesson } from './offline-store';

export const lessonIndex = Object.values(navigation);

export async function loadLesson(slug: string, signal?: AbortSignal) {
  if (!Object.hasOwn(navigation, slug)) throw new Error('Unknown lesson');
  try {
    const response = await fetch('/dsa-learn/lessons/' + slug + '.json', { signal });
    if (!response.ok) throw new Error('Lesson unavailable');
    const lesson = DsaLearnLessonSchema.parse(await response.json());
    if (lesson.slug !== slug) throw new Error('Incorrect lesson');
    return lesson;
  } catch (error) {
    if (signal?.aborted) throw error;
    const saved = await getOfflineLesson(slug);
    if (saved) return saved.lesson;
    throw error;
  }
}

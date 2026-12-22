import courses from '../generated/courses.json';
import type { EnrichedModule } from './catalog-build';
import { selectModules } from './track-selection';

export type CourseSummary = Pick<EnrichedModule,
  'id' | 'title' | 'track' | 'path' | 'weekRange' | 'estimatedMinutes' | 'learningGoals' | 'completionEvidence'
>;
export const courseSummaries = courses as unknown as readonly CourseSummary[];

export function getModulesForPath(path: string, language?: string, backend?: string) {
  return selectModules(courseSummaries, path, language, backend);
}

export function findCourseModule(id: string) {
  return courseSummaries.find(mod => mod.id === id);
}

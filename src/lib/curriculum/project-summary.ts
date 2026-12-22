import { PROJECT_TEMPLATES } from '../db/curriculum-data';
import { getEnrichedProjects } from './catalog-enriched';

export function milestoneDone(flags: Record<string, boolean>, key: string, legacy?: string) {
  return flags[key] ?? (legacy ? flags[legacy] : false) ?? false;
}

export function projectSummary(id: string, flags: Record<string, boolean> = {}) {
  const project = getEnrichedProjects().find(p => p.id === id || p.legacyProjectId === id);
  if (!project) return { done: 0, total: 0 };
  const template = PROJECT_TEMPLATES.find(t => t.id === project.legacyProjectId);
  const done = project.milestones.filter((m,i) =>
    milestoneDone(flags, `ms-w${m.week}-${i}`, template?.milestones[i]?.code)
  ).length;
  return {done, total: project.milestones.length};
}

export function projectDescription(project: { id: string; description: string }) {
  switch (project.id) {
    case 'project-a':
      return 'Create a task manager where each user can add, update and delete their own tasks.';
    case 'project-b':
      return 'Help students organise course notes and track their study goals.';
    case 'project-c':
      return 'Build a small AI prototype, explain how you tested it and describe how you protected the data.';
    default:
      return project.description;
  }
}

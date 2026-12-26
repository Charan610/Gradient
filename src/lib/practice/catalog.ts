import backend from './backend.json';
import dsa from './dsa.json';
import drills from './drills.json';
import design from './design.json';
import roadmaps from './roadmaps.json';

type Link = { title: string; url: string };
export interface Unit {
  id: string;
  title: string;
  focus: string;
  tasks: string[];
  checkpoint?: string;
  answer?: string;
  links?: Link[];
  problems?: (Link & { slug: string })[];
  lesson?: (typeof design)[number];
}

export const tracks: { id: string; title: string; units: Unit[] }[] = [
  { id: 'drills', title: 'DSA drills', units: drills },
  { id: 'dsa', title: 'DSA plan', units: dsa },
  { id: 'backend', title: 'Backend plan', units: backend },
  {
    id: 'design',
    title: 'System design',
    units: design.map((lesson) => ({
      id: lesson.id,
      title: lesson.title,
      focus: lesson.exercise,
      tasks: lesson.takeaways,
      lesson,
    })),
  },
  { id: 'roadmaps', title: 'CS & web', units: roadmaps },
];

export function searchUnits(units: Unit[], query: string) {
  const term = query.trim().toLowerCase();
  return units.filter((u) =>
    [
      u.title,
      u.focus,
      ...u.tasks,
      ...(u.problems ?? []).map((p) => p.title),
      u.checkpoint,
    ]
      .join(' ')
      .toLowerCase()
      .includes(term),
  );
}

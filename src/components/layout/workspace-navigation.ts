import {
  Sunrise,
  ChartNoAxesColumn,
  NotebookPen,
  BookOpen,
  GraduationCap,
  CalendarDays,
  Map,
  Library,
  SquareCode,
  PanelsTopLeft,
  FolderKanban,
  Layers,
  History,
  Briefcase,
  Settings,
  type LucideIcon,
} from 'lucide-react';

export type Destination = { label: string; href: string; icon: LucideIcon };
export const sections: { label: string; links: Destination[] }[] = [
  {
    label: 'Workspace',
    links: [
      { label: 'Today', href: '/app/today', icon: Sunrise },
      { label: 'Notebook', href: '/app/notebook', icon: NotebookPen },
      { label: 'Progress', href: '/app/insights', icon: ChartNoAxesColumn },
    ],
  },
  {
    label: 'Learn',
    links: [
      { label: 'Courses', href: '/app/subjects', icon: BookOpen },
      { label: 'DSA Course', href: '/app/subjects/dsa/learn', icon: GraduationCap },
      { label: 'Study plans', href: '/app/plans', icon: CalendarDays },
      { label: 'Roadmap', href: '/app/roadmap', icon: Map },
      { label: 'Resources', href: '/app/resources', icon: Library },
    ],
  },
  {
    label: 'Apply',
    links: [
      { label: 'Problems', href: '/app/problems', icon: SquareCode },
      { label: 'Visual labs', href: '/app/labs', icon: PanelsTopLeft },
      { label: 'Projects', href: '/app/projects', icon: FolderKanban },
    ],
  },
  {
    label: 'Review',
    links: [
      { label: 'Review queue', href: '/app/review', icon: History },
      { label: 'Flashcards', href: '/app/flashcards', icon: Layers },
    ],
  },
  { label: 'Career', links: [{ label: 'Career hub', href: '/app/career', icon: Briefcase }] },
];
export const settings = { label: 'Settings', href: '/app/settings', icon: Settings };
export function activePage(path: string) {
  if (path.startsWith('/app/learn/')) return '/app/subjects';
  if (path.startsWith('/app/subjects/dsa/learn')) return '/app/subjects/dsa/learn';
  return [...sections.flatMap((s) => s.links), settings].find(
    (d) => d.href === path || path.startsWith(d.href + '/'),
  )?.href;
}
export const mobileTabs = [
  { label: 'Today', href: '/app/today', icon: Sunrise },
  { label: 'Learn', href: '/app/subjects', icon: BookOpen },
  { label: 'Solve', href: '/app/problems', icon: SquareCode },
  { label: 'Review', href: '/app/review', icon: Layers },
  { label: 'Career', href: '/app/career', icon: Briefcase },
];
export const views = [
  [
    ['/app/problems', 'Problem bank'],
    ['/app/problems/patterns', 'Pattern guides'],
    ['/app/problems/drills', 'Drills'],
    ['/app/problems/extra', 'Extra problems'],
  ],
  [
    ['/app/projects', 'My projects'],
    ['/app/projects/ideas', 'Project ideas'],
  ],
  [
    ['/app/resources', 'Resources'],
    ['/app/resources/tools', 'Tools & prompts'],
    ['/app/resources/methods', 'Study methods'],
  ],
  [
    ['/app/career', 'Overview'],
    ['/app/career/interview', 'Interview prep'],
    ['/app/career/internships', 'Internships'],
    ['/app/career/placements', 'Placements'],
    ['/app/career/applications', 'Applications'],
  ],
  [
    ['/app/review', 'Review queue'],
    ['/app/flashcards', 'Flashcards & quizzes'],
  ],
];

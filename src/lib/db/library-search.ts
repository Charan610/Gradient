import studyLinks from '../generated/study-links.json';
import navigation from '../generated/dsa-navigation.json';
import { LEARNING_DAYS, PHASES, RESOURCES } from './curriculum-data';
import { COURSE_GUIDES } from './course-guides';
import {
  getAllModulesEnriched,
  getAllPatternsEnriched,
  getAllProblemsEnriched,
  getAllResourcesEnriched,
  getEnrichedProjects,
} from '@/lib/curriculum/catalog-reader';
import { formatDifficultyLabel, formatTrackLabel } from '@/lib/curriculum/display';
import {
  DSA_LEARN_CHAPTERS,
  DSA_LEARN_PHASES,
} from '@/lib/dsa-learn/course-structure';
import { isDsaLearnPreviewEnabled } from '@/lib/feature-flags';

export interface LibraryResult {
  id: string;
  title: string;
  href: string;
  kind: string;
  external?: boolean;
}

interface SearchEntry extends LibraryResult {
  exactKeys: string[];
  searchHaystack: string;
  requiresDsaLearnPreview?: boolean;
}

const destinations: LibraryResult[] = [
  { id: 'today', title: 'Today · your next learning step', href: '/app/today', kind: 'Workspace' },
  { id: 'pattern-guides', title: 'Pattern guides · DSA strategies and labs', href: '/app/problems/patterns', kind: 'Workspace' },
  { id: 'project-briefs', title: 'Project briefs · portfolio exercises', href: '/app/projects/ideas', kind: 'Workspace' },
  { id: 'practice-labs', title: 'Algorithm visualizer · C++ and Python code tracing · system simulations', href: '/app/labs', kind: 'Workspace' },
  { id: 'practice-review', title: 'Flashcards & quizzes', href: '/app/flashcards', kind: 'Workspace' },
  { id: 'practice-saved', title: 'Notebook · bookmarks, notes and saved code', href: '/app/notebook', kind: 'Workspace' },
  { id: 'practice-problems', title: 'DSA problem finder', href: '/app/problems', kind: 'Workspace' },
  { id:'tracer',title:'Code tracer · C++ and Python editor',href:'/app/labs?mode=code',kind:'Lab' },
  { id:'tools',title:'Tools & prompts',href:'/app/resources/tools',kind:'Resources' },
  { id:'methods',title:'Study methods',href:'/app/resources/methods',kind:'Resources' },
  { id:'interview',title:'Interview prep',href:'/app/career/interview',kind:'Career' },
  { id: 'practice', title: 'Study plans · DSA, backend, design and CS', href: '/app/plans', kind: 'Workspace' },
  { id: 'backend-plan', title: 'Backend · 36-week Python plan', href: '/app/plans?track=backend', kind: 'Workspace' },
  { id: 'dsa-plan', title: 'DSA · 48-week plan', href: '/app/plans?track=dsa', kind: 'Workspace' },
  { id: 'design-practice', title: 'System design exercises', href: '/app/plans?track=design', kind: 'Workspace' },
  { id: 'roadmap-practice', title: 'CS core and web development checklists', href: '/app/plans?track=roadmaps', kind: 'Workspace' },
  { id: 'courses', title: 'Learn · browse your courses', href: '/app/subjects', kind: 'Workspace' },
  { id: 'progress', title: 'Progress · your saved learning', href: '/app/insights', kind: 'Workspace' },
  { id: 'career', title: 'Career · projects and opportunities', href: '/app/career', kind: 'Workspace' },
  { id: 'roadmap', title: 'Roadmap · the full study sequence', href: '/app/roadmap', kind: 'Workspace' },
  { id: 'review', title: 'Review · practice recall', href: '/app/review', kind: 'Workspace' },
  { id: 'projects', title: 'Projects · portfolio milestones & proofs', href: '/app/projects', kind: 'Workspace' },
  { id: 'settings', title: 'Settings · preferences and backups', href: '/app/settings', kind: 'Workspace' },
];

const careerDestinations: LibraryResult[] = [
  { id: 'career-internships', title: 'Career · Internships & portal directory', href: '/app/career/internships', kind: 'Career' },
  { id: 'career-placements', title: 'Career · Placements, mocks & STAR bank', href: '/app/career/placements', kind: 'Career' },
  { id: 'career-applications', title: 'Career · Application tracker', href: '/app/career/applications', kind: 'Career' },
];

function buildSearchIndex(): SearchEntry[] {
  const entries: SearchEntry[] = [];
  const seenUrls = new Set<string>();

  for (const dest of [...destinations, ...careerDestinations]) {
    entries.push({
      ...dest,
      exactKeys: [dest.id.toLowerCase()],
      searchHaystack: `${dest.title} ${dest.kind}`.toLowerCase(),
    });
  }

  for(const link of studyLinks){
    entries.push({...link,exactKeys:[link.title.toLowerCase()],searchHaystack:(link.title+' '+link.kind).toLowerCase()})
  }
  for (const course of COURSE_GUIDES) {
    entries.push({
      id: `course-${course.id}`,
      title: course.title,
      href: `/app/subjects/${course.id.toLowerCase()}`,
      kind: 'Course',
      exactKeys: [course.id.toLowerCase()],
      searchHaystack: `${course.id} ${course.title} ${course.tagline} ${course.description}`.toLowerCase(),
    });
  }

  for (const day of LEARNING_DAYS) {
    entries.push({
      id: day.id,
      title: `${day.stable_code} · ${day.title}`,
      href: `/app/learn/${day.phase_id}/${day.id}`,
      kind: 'Lesson',
      exactKeys: [day.id.toLowerCase(), day.stable_code.toLowerCase()],
      searchHaystack: `${day.id} ${day.stable_code} ${day.title} ${day.goal}`.toLowerCase(),
    });
  }

  for (const phase of PHASES) {
    entries.push({
      id: phase.id,
      title: `${phase.phase_code} · ${phase.title}`,
      href: `/app/roadmap/${phase.id}`,
      kind: 'Phase',
      exactKeys: [phase.id.toLowerCase(), phase.phase_code.toLowerCase()],
      searchHaystack: `${phase.id} ${phase.phase_code} ${phase.title} ${phase.description}`.toLowerCase(),
    });
  }

  for (const mod of getAllModulesEnriched()) {
    entries.push({
      id: `module-${mod.id}`,
      title: `${mod.title} · ${formatTrackLabel(mod.track)}`,
      href: `/app/learn/module/${encodeURIComponent(mod.id)}`,
      kind: 'Module',
      exactKeys: [mod.id.toLowerCase(), mod.title.toLowerCase()],
      searchHaystack: `${mod.id} ${mod.title} ${mod.track} ${mod.learningGoals.join(' ')}`.toLowerCase(),
    });
  }

  for (const pattern of getAllPatternsEnriched()) {
    entries.push({
      id: `pattern-${pattern.id}`,
      title: `Pattern #${pattern.order} · ${pattern.title}`,
      href: `/app/problems?pattern=${encodeURIComponent(pattern.id)}`,
      kind: 'Pattern',
      exactKeys: [pattern.id.toLowerCase(), pattern.title.toLowerCase()],
      searchHaystack: `${pattern.id} ${pattern.title} ${pattern.readyWhen}`.toLowerCase(),
    });
  }

  for (const prob of getAllProblemsEnriched()) {
    const baseHref = prob.domain === 'sql' ? '/app/subjects/sql?q=' : '/app/problems?problem=';
    entries.push({
      id: `problem-${prob.providerKey}`,
      title: `${prob.displayTitle} (${formatDifficultyLabel(prob.difficulty)})`,
      href: `${baseHref}${encodeURIComponent(prob.slug)}`,
      kind: prob.domain === 'sql' ? 'SQL Problem' : 'DSA Problem',
      exactKeys: [
        prob.id.toLowerCase(),
        prob.providerKey.toLowerCase(),
        prob.slug.toLowerCase(),
        prob.displayTitle.toLowerCase(),
      ],
      searchHaystack: `${prob.id} ${prob.providerKey} ${prob.slug} ${prob.displayTitle} ${prob.sheet} ${prob.patternId ?? ''} ${prob.section ?? ''}`.toLowerCase(),
    });
  }

  for (const project of getEnrichedProjects()) {
    entries.push({
      id: `project-${project.id}`,
      title: `${project.title} · Project`,
      href: `/app/projects/${project.id}`,
      kind: 'Project',
      exactKeys: [project.id.toLowerCase(), project.legacyProjectId.toLowerCase()],
      searchHaystack: `${project.id} ${project.legacyProjectId} ${project.title} ${project.description}`.toLowerCase(),
    });
  }

  for (const resource of getAllResourcesEnriched()) {
    seenUrls.add(resource.url);
    entries.push({
      id: `res-${resource.id}`,
      title: `${resource.title} · ${resource.provider}`,
      href: resource.url,
      kind: 'Resource',
      external: true,
      exactKeys: [resource.id.toLowerCase()],
      searchHaystack: `${resource.id} ${resource.title} ${resource.provider} ${resource.track} ${resource.kind}`.toLowerCase(),
    });
  }

  for (const resource of RESOURCES) {
    if (seenUrls.has(resource.url)) continue;
    entries.push({
      id: resource.id,
      title: `${resource.id} · ${resource.title}`,
      href: resource.url,
      kind: 'Resource',
      external: true,
      exactKeys: [resource.id.toLowerCase(), resource.stable_code.toLowerCase()],
      searchHaystack: `${resource.id} ${resource.stable_code} ${resource.title} ${resource.provider}`.toLowerCase(),
    });
  }

  // DSA Learn chapters, roadmap, and lessons (gated by dsaLearnPreview flag at query time)
  entries.push({
    id: 'dsa-learn-roadmap',
    title: 'DSA Learn · Interactive Course Roadmap',
    href: '/app/subjects/dsa/learn?view=roadmap',
    kind: 'DSA Learn',
    exactKeys: ['dsa learn', 'dsa roadmap', 'course roadmap'],
    searchHaystack: 'dsa learn interactive roadmap chapters phases algomaster curriculum',
    requiresDsaLearnPreview: true,
  });

  for (const chapter of DSA_LEARN_CHAPTERS) {
    const phase = DSA_LEARN_PHASES.find(p => p.id === chapter.phaseId);
    const firstSlug = chapter.lessonSlugs[0] ?? 'course-introduction';
    entries.push({
      id: `dsa-learn-ch-${chapter.code}`,
      title: `Ch ${chapter.code} · ${chapter.title}`,
      href: `/app/subjects/dsa/learn/${firstSlug}`,
      kind: chapter.optional ? 'DSA Learn (Optional)' : 'DSA Learn',
      exactKeys: [chapter.code, `ch ${chapter.code}`, chapter.slug.toLowerCase()],
      searchHaystack: `dsa learn chapter ${chapter.code} ${chapter.title} ${chapter.summary} ${phase?.label ?? ''} ${phase?.title ?? ''} ${chapter.lessonSlugs.join(' ')}`.toLowerCase(),
      requiresDsaLearnPreview: true,
    });
    for (const lessonSlug of chapter.lessonSlugs) {
      const readable = navigation[lessonSlug as keyof typeof navigation].title;
      entries.push({
        id: `dsa-learn-lesson-${lessonSlug}`,
        title: `${chapter.code} · ${readable}`,
        href: `/app/subjects/dsa/learn/${lessonSlug}`,
        kind: chapter.optional ? 'DSA Learn Lesson (Optional)' : 'DSA Learn Lesson',
        exactKeys: [lessonSlug.toLowerCase()],
        searchHaystack: `dsa learn ${chapter.code} ${chapter.title} ${readable} ${lessonSlug} ${chapter.summary}`.toLowerCase(),
        requiresDsaLearnPreview: true,
      });
    }
  }

  return entries;
}

const SEARCH_INDEX: readonly SearchEntry[] = buildSearchIndex();
const LEGACY_DAY_BY_CODE = new Map<string, LibraryResult>(
  LEARNING_DAYS.flatMap(day => {
    const result: LibraryResult = {
      id: day.id,
      title: `${day.stable_code} · ${day.title}`,
      href: `/app/learn/${day.phase_id}/${day.id}`,
      kind: 'Lesson',
    };
    return [
      [day.id.toLowerCase(), result],
      [day.stable_code.toLowerCase(), result],
    ];
  })
);

function scoreEntry(entry: SearchEntry, term: string): number {
  if (entry.exactKeys.includes(term)) return 100;
  const titleLower = entry.title.toLowerCase();
  if (titleLower === term) return 95;
  if (entry.exactKeys.some(key => key.startsWith(term)) || titleLower.startsWith(term)) return 80;
  if (titleLower.includes(term)) return 60;
  if (entry.searchHaystack.includes(term)) return 30;
  const words = term.split(' ');
  if (words.length > 1 && words.every(word => titleLower.includes(word))) return 45;
  if (words.length > 1 && words.every(word => entry.searchHaystack.includes(word))) return 15;
  return 0;
}

export const searchScopes = ['All', 'Lessons', 'Problems', 'Labs', 'Projects'] as const;
export type SearchScope = (typeof searchScopes)[number];

function inScope(entry: SearchEntry, scope: SearchScope) {
  switch (scope) {
    case 'Lessons': return entry.requiresDsaLearnPreview || ['Course', 'Lesson', 'Module'].includes(entry.kind);
    case 'Problems': return ['DSA Problem', 'SQL Problem', 'Extra problems', 'DSA drills'].includes(entry.kind);
    case 'Labs': return ['Lab', 'Visual lab', 'Simulation'].includes(entry.kind) || entry.id === 'practice-labs';
    case 'Projects': return ['Project', 'Projects'].includes(entry.kind);
    default: return true;
  }
}

export function searchLibrary(
  query: string,
  options?: { includeDsaLearnPreview?: boolean; scope?: SearchScope }
): LibraryResult[] {
  const term = query.trim().toLowerCase().replace(/\s+/g, ' ');
  const scope = options?.scope ?? 'All';
  const dsaLearnEnabled = options?.includeDsaLearnPreview ?? isDsaLearnPreviewEnabled();
  if (!term && scope === 'All') {
    return dsaLearnEnabled
      ? [
          {
            id: 'dsa-learn-course',
            title: 'DSA Course · 44-chapter AlgoMaster curriculum',
            href: '/app/subjects/dsa/learn',
            kind: 'Workspace',
          },
          ...destinations,
        ]
      : destinations;
  }

  if (/^p\d+-d\d+$/.test(term)) {
    const exactDay = LEGACY_DAY_BY_CODE.get(term);
    if (exactDay && (scope === 'All' || scope === 'Lessons')) return [exactDay];
  }

  const scored: { entry: SearchEntry; score: number; index: number }[] = [];
  for (let i = 0; i < SEARCH_INDEX.length; i++) {
    const entry = SEARCH_INDEX[i];
    if (entry.requiresDsaLearnPreview && !dsaLearnEnabled) continue;
    if (!inScope(entry, scope)) continue;
    const score = term ? scoreEntry(entry, term) : 1;
    if (score > 0) {
      scored.push({ entry, score, index: i });
    }
  }

  scored.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return a.index - b.index;
  });

  const seen = new Set<string>();
  return scored.filter(({ entry }) => {
    if (seen.has(entry.href)) return false;
    seen.add(entry.href);
    return true;
  }).slice(0, 15).map(({ entry: { id, title, href, kind, external } }) => ({
    id,
    title,
    href,
    kind,
    ...(external ? { external: true } : {}),
  }));
}

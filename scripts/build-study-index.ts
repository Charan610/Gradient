// Only scheduling fields and course summaries belong on the two entry routes.
// Validate and enrich the full source once at build time, outside the browser.
import { mkdirSync, writeFileSync } from 'node:fs';
import source from '../src/lib/curriculum/data/gradient-resources.json';
import {
  ENRICHED_MODULES, ENRICHED_PROBLEMS, ENRICHED_PATTERNS, ENRICHED_RESOURCES, ENRICHED_PROJECTS,
} from '../src/lib/curriculum/catalog-build';

const dir = 'src/lib/generated';
mkdirSync(dir, { recursive: true });
function save(name: string, value: unknown) {
  writeFileSync(`${dir}/${name}.json`, JSON.stringify(value));
}

save('modules', ENRICHED_MODULES);
save('problems', ENRICHED_PROBLEMS);
save('patterns', ENRICHED_PATTERNS);
save('resources', ENRICHED_RESOURCES);
save('projects', ENRICHED_PROJECTS);
save('plans', { monthly_plan: source.monthly_plan, weekly_plan: source.weekly_plan });
save('courses', ENRICHED_MODULES.map(({
  id, title, track, path, weekRange, estimatedMinutes, learningGoals, completionEvidence,
}) => ({ id, title, track, path, weekRange, estimatedMinutes, learningGoals, completionEvidence })));
save('practice-summary', {
  problems: ENRICHED_PROBLEMS.map(({ domain, providerKey, patternId }) => ({ domain, providerKey, patternId })),
  patterns: ENRICHED_PATTERNS.map(({ id, title, order }) => ({ id, title, order })),
});

const { curriculum_modules, weekly_plan, starter_dsa_exercise_resource_ids } = source;
const required = new Set([
  ...starter_dsa_exercise_resource_ids,
  ...curriculum_modules.flatMap(m => [...m.primary_resource_ids, ...m.alternative_resource_ids]),
]);
save('schedule', {
  curriculum_modules, weekly_plan, starter_dsa_exercise_resource_ids,
  resources: source.resources.filter(r => required.has(r.id))
    .map(({ id, title, url, estimated_minutes }) => ({ id, title, url, estimated_minutes })),
  dsa_problems: source.dsa_problems.map(({
    id, provider_key, display_title, difficulty, pattern_id, sheet_order, priority,
    estimated_minutes, estimated_revision_minutes, suggested_week_range, urls,
  }) => ({
    id, provider_key, display_title, difficulty, pattern_id, sheet_order, priority,
    estimated_minutes, estimated_revision_minutes, suggested_week_range,
    urls: urls.leetcode ? { leetcode: urls.leetcode } : urls,
  })),
  sql_problems: source.sql_problems.map(({
    id, provider_key, display_title, url, difficulty, sheet_order,
    suggested_week_range, module_id, priority, estimated_minutes,
  }) => ({
    id, provider_key, display_title, url, difficulty, sheet_order,
    suggested_week_range, module_id, priority, estimated_minutes,
  })),
});

// The command palette needs titles and deep links, not the lab engines or lesson bodies.
import { tracks } from '../src/lib/practice/catalog';
import { unitUrl } from '../src/lib/practice/routes';
import engine from '../src/lib/labs/visual-engine';
import systems from '../src/lib/labs/system-design-models';
import decks from '../src/lib/practice/decks.json';
save('study-links', [
  ...tracks.flatMap(t=>t.units.map(u=>({id:'unit-'+u.id,title:u.title,kind:t.title,href:unitUrl(t.id,u.id)}))),
  ...engine.modules.map(m=>({id:'lab-'+m.id,title:m.title,kind:'Visual lab',href:'/app/labs?lab='+m.id})),
  ...systems.scenes.map(m=>({id:'system-'+m.id,title:m.title,kind:'Simulation',href:'/app/labs?mode=system&scene='+m.id})),
  ...decks.map((d,i)=>({id:'deck-'+i,title:d.title,kind:'Flashcards',href:'/app/flashcards?deck='+i})),
]);

// Publish individual, validated lessons. Keep lesson bodies out of the app bundle.
import { lessons } from './dsa-lessons';
import { DSA_LEARN_CHAPTERS, DSA_LEARN_PHASES } from '../src/lib/dsa-learn/course-structure';
import { getCurated300ProviderKeys, getExerciseGroupsForLesson } from '../src/lib/dsa-learn/exercise-bank';
import { DSA_LEARN_MEDIA_MANIFEST, getVideosForLesson } from '../src/lib/dsa-learn/media-manifest';
import { getDiagramById } from '../src/lib/dsa-learn/diagrams';
import { DsaLearnLessonSchema } from '../src/lib/dsa-learn/manifest-schema';
import { getLabEngine } from '../src/lib/labs';

const lessonDir = 'public/dsa-learn/lessons';
mkdirSync(lessonDir, { recursive: true });
const nav = new Map();
const inventory: object[] = DSA_LEARN_PHASES.map(phase => ({ ...phase, id: "phase-" + phase.id, type: "phase", position: phase.sortOrder }));
const mediaSlugs = new Set(lessons.map(l => l.slug));
for (const media of DSA_LEARN_MEDIA_MANIFEST) {
  if (!mediaSlugs.has(media.lessonSlug)) throw new Error('Unmapped media: ' + media.id);
}
const placements = new Set<string>();
const ids = new Set<string>();
for (const chapter of DSA_LEARN_CHAPTERS) {
  inventory.push({ id: 'chapter-' + chapter.code, parentId: 'phase-' + chapter.phaseId,
    position: chapter.number, type: 'chapter', title: chapter.title,
    optional: chapter.optional, priority: chapter.priority });
  let count = 0;
  for (const slug of chapter.lessonSlugs) {
    const draft = lessons.find(l => l.slug === slug);
    if (!draft || draft.chapterNumber !== chapter.number || draft.phaseId !== chapter.phaseId ||
        nav.has(slug) || ids.has(draft.id)) throw new Error('Invalid lesson: ' + slug);
    ids.add(draft.id);
    const orderInChapter = chapter.lessonSlugs.indexOf(slug) + 1;
    const sectionPrefix = chapter.lessonSlugs.length > 1
      ? chapter.code + '.' + orderInChapter : chapter.code;
    const lesson = DsaLearnLessonSchema.parse({
      ...draft,
      orderInChapter,
      sections: draft.sections.map((section, i) => ({
        ...section, numberLabel: sectionPrefix + '.' + (i + 1),
      })),
      videoIds: getVideosForLesson(slug).map(v => v.id),
      exerciseGroups: getExerciseGroupsForLesson(slug, chapter.number),
    });
    const { title, type, priority, optional, readingMinutes, labId, sections } = lesson;
    const lab = labId ? getLabEngine(labId) : undefined;
    if (labId && !lab) throw new Error('Unknown lab: ' + labId);
    for (const section of sections) {
      if (section.labPresetId && !lab?.presets.some(preset => preset.id === section.labPresetId)) {
        throw new Error('Unknown lab preset in ' + slug + ' / ' + section.id);
      }
    }
    if (new Set(sections.map(s => s.id)).size !== sections.length) throw new Error('Duplicate anchor: ' + slug);
    for (const id of [...lesson.diagramIds, ...sections.map(s => s.diagramId)]) {
      if (id && !getDiagramById(id)) throw new Error('Unknown diagram: ' + id);
    }
    for (const group of lesson.exerciseGroups) for (const exercise of group.exercises) {
      if (placements.has(exercise.id)) throw new Error('Duplicate exercise: ' + exercise.id);
      placements.add(exercise.id);
      count++;
    }
    const parentId = 'lesson-' + slug;
    const common = { parentId, optional, priority };
    inventory.push({ id: parentId, parentId: 'chapter-' + chapter.code, optional, priority,
      type, title, position: orderInChapter, lastUpdated: lesson.lastUpdated });
    inventory.push({ ...common, id: 'download-' + slug, type: 'lesson_download', position: 1,
      path: '/dsa-learn/lessons/' + slug + '.json' });
    if (labId) inventory.push({ ...common, id: 'lab-' + slug, type: 'lab', labId, position: 1 });
    lesson.exerciseGroups.forEach((g, i) => inventory.push({
      ...common, id: 'practice-' + slug + '-' + g.id, type: 'practice_group',
      title: g.title, position: i + 1, exerciseIds: g.exercises.map(e => e.id)
    }));
    const json = JSON.stringify(lesson);
    writeFileSync(lessonDir + '/' + slug + '.json', json);
    nav.set(slug, { slug, title, type, priority, optional, readingMinutes, hasLab: !!labId,
      phaseId: chapter.phaseId, bytes: Buffer.byteLength(json), diagramIds: lesson.diagramIds });
  }
  if (count !== chapter.targetExerciseCount) throw new Error('Exercise count mismatch: ' + chapter.title);
}
if (nav.size !== lessons.length) throw new Error('Unmapped DSA lessons');
save('dsa-navigation', Object.fromEntries(nav));
save('dsa-curated', [...getCurated300ProviderKeys()]);
console.log('DSA Learn:', nav.size, 'lessons,', placements.size, 'exercises');
save('dsa-manifest', { version: 1, audioTracks: [], items: [
  ...inventory.map(item => ({ rightsStatus: 'gradient_original', availability: 'local',
    storageLocation: 'bundled_or_generated', ...item })),
  ...DSA_LEARN_MEDIA_MANIFEST
] });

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

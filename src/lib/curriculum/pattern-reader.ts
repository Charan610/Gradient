import data from '../generated/patterns.json';
import type { EnrichedDsaPattern, EnrichedPatternDetail, EnrichedResource, EnrichedProblem } from './catalog-build';
import { getEnrichedModuleById } from './module-reader';
import { getEnrichedResourceById } from './resource-reader';
import { getAllProblemsEnriched } from './problem-reader';

const ENRICHED_PATTERNS = data as unknown as readonly EnrichedDsaPattern[];
const enrichedPatternByIdMap = new Map(ENRICHED_PATTERNS.map(p => [p.id, p]));

export function getAllPatternsEnriched(): readonly EnrichedDsaPattern[] {
  return ENRICHED_PATTERNS;
}

export function getPatternDetail(patternId: string): EnrichedPatternDetail | undefined {
  const pattern = enrichedPatternByIdMap.get(patternId);
  const mod = getEnrichedModuleById(patternId);
  if (!pattern || !mod) return undefined;

  const learnResource = getEnrichedResourceById(pattern.learnResourceId);
  const additionalResources = pattern.additionalResourceIds
    .map(id => getEnrichedResourceById(id))
    .filter((r): r is EnrichedResource => Boolean(r));

  const enrichedProblemByIdMap = new Map(getAllProblemsEnriched().map(p => [p.id, p]));
  const problems = pattern.problemIds
    .map(id => enrichedProblemByIdMap.get(id))
    .filter((p): p is EnrichedProblem => Boolean(p));

  const recommendedProblems = problems.filter(p => !p.isStretch);
  const stretchProblems = problems.filter(p => p.isStretch);

  return {
    pattern,
    module: mod,
    learnResource,
    additionalResources,
    problems,
    recommendedProblems,
    stretchProblems,
  };
}

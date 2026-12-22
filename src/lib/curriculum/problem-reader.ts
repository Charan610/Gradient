import data from '../generated/problems.json';
import type { EnrichedProblem } from './catalog-build';

const ENRICHED_PROBLEMS = data as unknown as readonly EnrichedProblem[];
const enrichedDsaProblems = ENRICHED_PROBLEMS.filter(p => p.domain === 'dsa');
const enrichedSqlProblems = ENRICHED_PROBLEMS.filter(p => p.domain === 'sql');
const enrichedProblemByProviderKeyMap = new Map(ENRICHED_PROBLEMS.map(p => [p.providerKey, p]));

export function getAllProblemsEnriched(): readonly EnrichedProblem[] {
  return ENRICHED_PROBLEMS;
}

export function getDsaProblemsEnriched(): readonly EnrichedProblem[] {
  return enrichedDsaProblems;
}

export function getSqlProblemsEnriched(): readonly EnrichedProblem[] {
  return enrichedSqlProblems;
}

export function getProblemByProviderKey(providerKeyOrSlug: string): EnrichedProblem | undefined {
  const normalized = providerKeyOrSlug.trim().toLowerCase();
  const key = normalized.includes(':') ? normalized : `leetcode:${normalized}`;
  return enrichedProblemByProviderKeyMap.get(key);
}

export function getProblemsForPattern(patternId: string): readonly EnrichedProblem[] {
  return enrichedDsaProblems.filter(p => p.patternId === patternId);
}

export function getProblemsForModule(moduleId: string): readonly EnrichedProblem[] {
  if (moduleId.startsWith('pattern-')) {
    return getProblemsForPattern(moduleId);
  }
  return enrichedSqlProblems.filter(p => p.moduleId === moduleId);
}

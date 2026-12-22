import summary from '../generated/practice-summary.json';

export const dsaProblems = summary.problems.filter(problem => problem.domain === 'dsa');
export const sqlProblems = summary.problems.filter(problem => problem.domain === 'sql');
export const allPatterns = summary.patterns;

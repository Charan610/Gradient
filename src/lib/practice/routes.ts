export const trackRoutes: Record<string, string> = {
  drills: '/app/problems/drills',
  patterns: '/app/problems/patterns',
  extra: '/app/problems/extra',
  builds: '/app/projects/ideas',
  career: '/app/career/interview',
  books: '/app/resources/methods',
  dsa: '/app/plans?track=dsa',
  backend: '/app/plans?track=backend',
  design: '/app/plans?track=design',
  roadmaps: '/app/plans?track=roadmaps',
};
export function unitUrl(track: string, id?: string) {
  const base = Object.hasOwn(trackRoutes, track) ? trackRoutes[track] : '/app/plans';
  return id ? base + (base.includes('?') ? '&' : '?') + 'unit=' + encodeURIComponent(id) : base;
}
// Stored links from the first library release are also accepted in restored backups.
export function canonicalRoute(route: string) {
  const [path, query] = route.split('?');
  const root = '/app/subjects/practice';
  if (path !== root && !path.startsWith(root + '/')) return route;
  const params = new URLSearchParams(query);
  if (path === root)
    return unitUrl(params.get('track') || 'drills', params.get('unit') || undefined);
  const next = new Map([
    ['labs', 'labs'],
    ['problems', 'problems'],
    ['saved', 'notebook'],
    ['review', 'flashcards'],
  ]).get(path.slice(root.length + 1));
  return next ? '/app/' + next + (query ? '?' + query : '') : '/app/plans';
}

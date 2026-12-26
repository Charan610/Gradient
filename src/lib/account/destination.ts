// Only return to an internal workspace URL after account setup.
export function workspaceDestination(current: URL) {
  const next = current.pathname.startsWith('/app/')
    ? current.pathname + current.search + current.hash
    : current.searchParams.get('next');
  if (next?.startsWith('/app/')) {
    const target = new URL(next, current.origin);
    if (target.origin === current.origin && target.pathname.startsWith('/app/')) {
      return target.pathname + target.search + target.hash;
    }
  }
  return '/app/today';
}

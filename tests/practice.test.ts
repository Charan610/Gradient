import { afterEach, expect, it, vi } from 'vitest';
import { initializeWorkspace } from '../src/lib/account/workspace';
import { tracks, searchUnits } from '../src/lib/practice/catalog';
import { traces } from '../src/lib/practice/traces';
import { practiceProgress } from '../src/lib/practice/progress';
import { getProblemByProviderKey } from '../src/lib/curriculum/problem-reader';
import { PracticeSchema } from '../src/lib/curriculum/storage-contract';

afterEach(() => {
  initializeWorkspace(null);
  vi.unstubAllGlobals();
});
it('keeps study plans, drills and published lessons complete and uniquely keyed', () => {
  expect(tracks.map((t) => t.units.length)).toEqual([5, 48, 36, 3, 14, 23, 11, 3, 31, 10]);
  const units = tracks.flatMap((t) => t.units);
  expect(new Set(units.map((u) => u.id)).size).toBe(units.length);
  for (const u of units) {
    expect(u.tasks.length).toBeGreaterThan(0);
    u.tasks.forEach((_, i) => PracticeSchema.parse({ [u.id + ':' + i]: true }));
    if (u.answer) expect(traces[u.id].length).toBeGreaterThan(1);
    if (u.lesson)
      expect(u.lesson.quiz.options[u.lesson.quiz.answer]).toBeTruthy();
    const urls = [...(u.links ?? []), ...(u.problems ?? [])].map((l) => l.url);
    expect(new Set(urls).size).toBe(urls.length);
    for (const url of urls) expect(new URL(url).protocol).toBe('https:');
  }
});
it('finds problems in plans and resolves shared attempt IDs', () => {
  const dsa = tracks.find((t) => t.id === 'dsa')!.units;
  expect(
    searchUnits(dsa, ' valid anagram ').some((u) => u.id === 'dsa-w11'),
  ).toBe(true);
  const matches = dsa
    .flatMap((u) => u.problems ?? [])
    .map((p) => getProblemByProviderKey(p.slug))
    .filter((p) => p?.domain === 'dsa');
  expect(new Set(matches.map((p) => p?.providerKey)).size).toBe(27);
});
it('merges checks, isolates accounts and refuses stale writes', async () => {
  const store = new Map<string, string>();
  vi.stubGlobal('localStorage', {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => store.set(k, v),
  });
  initializeWorkspace('one');
  await Promise.all(
    ['arrays:0', 'arrays:1'].map((id) =>
      practiceProgress({ id, checked: true }),
    ),
  );
  expect(await practiceProgress({ id: 'arrays:1', checked: false })).toEqual({
    'arrays:0': true,
  });
  const stale = practiceProgress({ id: 'arrays:1', checked: true });
  initializeWorkspace('two');
  await expect(stale).rejects.toThrow('Workspace changed');
  expect(await practiceProgress()).toEqual({});
});

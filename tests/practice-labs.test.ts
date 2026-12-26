import { it, expect, vi, afterEach } from 'vitest';
import engine from '../src/lib/labs/visual-engine';
import systems from '../src/lib/labs/system-design-models';
import cpp from '../src/lib/labs/cpp-trace';
import renderer from '../src/lib/labs/visual-renderer';
import decks from '../src/lib/practice/decks.json';
import { notebook } from '../src/lib/practice/notebook';
import { initializeWorkspace } from '../src/lib/account/workspace';
import { NotebookSchema } from '../src/lib/curriculum/storage-contract';

afterEach(() => {
  initializeWorkspace(null);
  vi.unstubAllGlobals();
});
it('renders initial and final states for all presets', () => {
  expect(engine.modules).toHaveLength(50);
  for (const m of engine.modules) {
    const r = engine.trace(m.id, m.input, m.a, m.b)!;
    expect(r.events.length).toBeGreaterThan(0);
    for (const event of [r.events[0], r.events.at(-1)])
      expect(renderer.render(event, String)).toContain('<svg xmlns=');
  }
  expect(engine.trace('binary', '2 3 3 4', 3)?.result).toBe(1);
  expect(() => engine.trace('binary', '3 2', 3)).toThrow();
});
it('runs every system scenario and rejects invalid settings', () => {
  expect(systems.scenes).toHaveLength(8);
  for (const m of systems.scenes)
    for (const mode of m.modes) {
      const frames = systems.simulate(m.id, { mode });
      expect(frames.length).toBeGreaterThan(0);
      expect(frames.every((f) => Array.isArray(f.bars))).toBe(true);
    }
  expect(() => systems.simulate('http', { nodes: 100 })).toThrow();
});
it('executes the bounded C++ examples and caps loops', () => {
  for (const source of Object.values(cpp.examples)) expect(cpp.run(source).error).toBeFalsy();
  expect(cpp.run('int main(){int i=0;while(true){i++;}}').error).toMatch(/limit/i);
});
it('has playable recall decks', () => {
  for (const deck of decks) {
    expect(deck.cards.length).toBeGreaterThan(0);
    for (const q of deck.questions) expect(q.options[q.correctIndex]).toBeTruthy();
  }
});
it('merges notebook edits, rejects unsafe routes and isolates accounts', async () => {
  const store = new Map<string, string>();
  vi.stubGlobal('localStorage', {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => store.set(k, v),
  });
  initializeWorkspace('a');
  await Promise.all([
    notebook('lab-array', { pinned: true }),
    notebook('lab-array', { note: 'repeat' }),
  ]);
  expect((await notebook())['lab-array']).toMatchObject({ pinned: true, note: 'repeat' });
  expect(
    NotebookSchema.safeParse({ 'lab-array': { route: 'https://example.org', updated: 1 } }).success,
  ).toBe(false);
  const pending = notebook('lab-array', { note: 'other' });
  initializeWorkspace('b');
  await expect(pending).rejects.toThrow();
  expect(await notebook()).toEqual({});
  initializeWorkspace('a');
  expect(await notebook('lab-array')).toEqual({});
});

import guides from '../src/lib/practice/guides.json';
import { getDsaProblemsEnriched } from '../src/lib/curriculum/problem-reader';
import { guideFor } from '../src/lib/practice/pattern-links';
it('connects each DSA problem to a guide and every guide to working labs', () => {
  const ids = new Set(guides.map((g) => g.id));
  for (const p of getDsaProblemsEnriched()) {
    expect(ids.has(guideFor(p.patternId!)!)).toBe(true);
    NotebookSchema.parse({
      ['code-python-problem-' + p.slug]: {
        updated: 1,
        route: '/app/subjects/practice/labs?mode=code&lang=python&sample=problem-' + p.slug,
      },
    });
  }
  for (const g of guides)
    for (const lab of g.labs) expect(engine.modules.some((m) => m.id === lab.id)).toBe(true);
});

import extras from '../src/lib/practice/extras.json';
it('keeps the supplementary checklist problems separate from the main set', () => {
  for (const p of extras) {
    expect(getDsaProblemsEnriched().some((q) => q.slug === p.slug)).toBe(false);
    expect(guides.some((g) => g.id === p.guide)).toBe(true);
  }
});

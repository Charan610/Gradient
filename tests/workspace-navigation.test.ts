import { describe, expect, it } from 'vitest';
import {
  activePage,
  sections,
  views,
  mobileTabs,
} from '../src/components/layout/workspace-navigation';
import { canonicalRoute, unitUrl } from '../src/lib/practice/routes';
import { tracks } from '../src/lib/practice/catalog';
import { searchLibrary } from '../src/lib/db/library-search';
import { NotebookSchema } from '../src/lib/curriculum/storage-contract';
import links from '../src/lib/generated/study-links.json';

describe('Integrated workspace', () => {
  it('assigns every section and deep link to a destination', () => {
    expect(mobileTabs).toHaveLength(sections.length);
    for (const [i, section] of sections.entries())
      expect(section.links.some((l) => l.href === mobileTabs[i].href)).toBe(true);
    for (const [path] of views.flat()) expect(activePage(path)).toBeTruthy();
    for (const item of links) expect(activePage(item.href.split('?')[0])).toBeTruthy();
    expect(activePage('/app/learn/module/pattern-hash')).toBe('/app/subjects');
  });
  it('opens every legacy unit in the matching section and accepts both backup formats', () => {
    for (const t of tracks)
      for (const u of t.units) {
        const old = '/app/subjects/practice?track=' + t.id + '&unit=' + u.id;
        expect(canonicalRoute(old)).toBe(unitUrl(t.id, u.id));
        for (const route of [old, canonicalRoute(old)])
          NotebookSchema.parse({ ['unit-' + u.id]: { route, updated: 1 } });
      }
    expect(canonicalRoute('/app/subjects/practice/labs?mode=code&lang=python&sample=binary')).toBe(
      '/app/labs?mode=code&lang=python&sample=binary',
    );
    expect(canonicalRoute('/app/subjects/practice/review?deck=3')).toBe('/app/flashcards?deck=3');
    expect(canonicalRoute('/app/subjects/practice/saved')).toBe('/app/notebook');
    expect(canonicalRoute('/app/subjects/practice/problems?problem=group-anagrams')).toBe(
      '/app/problems?problem=group-anagrams',
    );
  });
  it('searches directly into problems, labs and tools', () => {
    expect(
      searchLibrary('Group Anagrams').some(
        (r) => r.href === '/app/problems?problem=group-anagrams',
      ),
    ).toBe(true);
    expect(searchLibrary('array insertion').some((r) => r.href === '/app/labs?lab=array')).toBe(
      true,
    );
    expect(searchLibrary('prompts').some((r) => r.href === '/app/resources/tools')).toBe(true);
  });
});

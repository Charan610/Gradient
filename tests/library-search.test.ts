import { describe, expect, it } from 'vitest';
import { searchLibrary } from '../src/lib/db/library-search';

describe('Workspace search', () => {
  it('finds lesson codes without unrelated quick actions taking the result slots', () => {
    expect(searchLibrary('p0-d06').map(item => item.href)).toEqual(['/app/learn/P0/P0-D06']);
  });
  it('returns an empty result for an unknown phrase', () => {
    expect(searchLibrary('zxqv-no-such-topic')).toEqual([]);
  });
  it('includes the course collection when no query is entered', () => {
    expect(searchLibrary('').some(item => item.href === '/app/subjects')).toBe(true);
  });
});

it('filters before ranking and accepts words in different orders', () => {
  const labs = searchLibrary('insertion array', { scope: 'Labs' });
  expect(labs.some(l => l.href === '/app/labs?lab=array')).toBe(true);
  expect(searchLibrary('p0-d06', { scope: 'Problems' })).toEqual([]);
  expect(searchLibrary('Group Anagrams', { scope: 'Problems' })[0].kind).toBe('DSA Problem');
});

it('deduplicates destinations and respects course visibility', () => {
  const results = searchLibrary('sliding window', { scope: 'Lessons', includeDsaLearnPreview: true });
  expect(results.some(r => r.href.endsWith('/learn/sliding-window'))).toBe(true);
  expect(new Set(results.map(r => r.href)).size).toBe(results.length);
  expect(searchLibrary('sliding window', { scope: 'Lessons', includeDsaLearnPreview: false })
    .some(r => r.href.includes('/dsa/learn'))).toBe(false);
});

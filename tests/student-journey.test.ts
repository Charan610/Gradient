import { describe, expect, it } from 'vitest';
import { workspaceDestination } from '../src/lib/account/destination';
import { sessionPacing } from '../src/lib/curriculum/session-pacing';

describe('student journey', () => {
  const origin = 'https://gradient.example';
  const target = '/app/problems?problem=group-anagrams#notes';
  it('returns to the same workspace after switching account forms', () => {
    expect(workspaceDestination(new URL(target, origin))).toBe(target);
    expect(workspaceDestination(new URL('/sign-in?next=' + encodeURIComponent(target), origin))).toBe(target);
  });
  it.each(['//elsewhere.example', 'https://elsewhere.example', '/app/../sign-up', '/app/%2e%2e/logout'])(
    'ignores destinations outside the workspace %s', value => {
      expect(workspaceDestination(new URL('/sign-up?next=' + encodeURIComponent(value), origin))).toBe('/app/today');
    }
  );
  const tasks = [25, 35, 20, 10].map((estimate_minutes, i) => ({
    estimate_minutes, title: ['Read', 'Build', 'Test', 'Bonus'][i], required: i < 3,
  }));
  it('plans checkpoints using only remaining required activities', () => {
    expect(sessionPacing(tasks, 45)).toContain('80 min of required work. Pause after “Read”');
    expect(sessionPacing(tasks, 60)).toContain('Pause after “Build”');
    expect(sessionPacing(tasks.slice(1), 60)).toContain('55 min');
    expect(sessionPacing(tasks, 15)).toContain('Start “Read”');
    expect(sessionPacing(tasks.slice(3), 15)).toContain('complete');
  });
});

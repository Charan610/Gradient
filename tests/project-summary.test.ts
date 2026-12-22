import { expect, it } from 'vitest';
import { projectSummary } from '../src/lib/curriculum/project-summary';
import { getEnrichedProjects } from '../src/lib/curriculum/catalog-enriched';

it('counts each project milestone once and keeps acceptance checks separate', () => {
  const b = getEnrichedProjects().find(p=>p.id==='project-b')!;
  const first = 'ms-w'+b.milestones[0].week+'-0';
  const flags = { B0:true, [first]:true, 'acc-0': true, 'acc-1':true };
  expect(projectSummary('project-b', flags)).toEqual({done:1,total:5});
  expect(projectSummary('PROJ-B',{...flags,[first]:false}).done).toBe(0);
  expect(projectSummary('project-a',{A0:true,A1:true})).toEqual({done:2,total:5});
});

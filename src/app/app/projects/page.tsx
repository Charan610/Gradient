'use client';
import { projectSummary, projectDescription } from '@/lib/curriculum/project-summary';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, CheckCircle2, ExternalLink } from 'lucide-react';
import { useV2Workspace } from '@/components/courses/useStudyLibrary';
import { findCourseModule } from '@/lib/curriculum/course-index';
import {
  getEnrichedProjects,
} from '@/lib/curriculum/project-reader';
import { PROJECT_TEMPLATES } from '@/lib/db/curriculum-data';
import { getBridgedProjectState } from '@/lib/db/progress-repository';
import type { BridgedProjectState } from '@/lib/db/types';
import styles from './Projects.module.scss';

export default function ProjectsPage() {
  const projects = useMemo(() => getEnrichedProjects(), []);
  const { preferences } = useV2Workspace();
  const [bridgedStates, setBridgedStates] = useState<Record<string, BridgedProjectState>>({});

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const entries = await Promise.all(
          projects.map(async p => [p.id, await getBridgedProjectState('local_user', p.id)] as const)
        );
        if (active) {
          setBridgedStates(Object.fromEntries(entries));
        }
      } catch {
        // Keep unreadable records untouched
      }
    };
    void load();
    const onProgress = () => void load();
    window.addEventListener('foundation-progress', onProgress);
    window.addEventListener('focus', onProgress);
    return () => {
      active = false;
      window.removeEventListener('foundation-progress', onProgress);
      window.removeEventListener('focus', onProgress);
    };
  }, [projects]);

  const activeBackend = preferences?.backend ?? 'fastapi';
  const activePath = preferences?.activePath ?? 'internship-30w';

  return (
    <>
      <div className={styles.page}>
        <header className={styles.headerArea}>
          <h1 className={styles.title}>Projects</h1>
          <p className={styles.subtitle}>Start with TaskFlow, then build CampusFlow. Open a project to check off milestones and save your work.</p>
        </header>

        <div className={styles.projectList}>
          {projects.map(proj => {
            const template = PROJECT_TEMPLATES.find(t => t.id === proj.legacyProjectId);
            const state = bridgedStates[proj.id];
            const isOptionalPostInternship = proj.id === 'project-c';

            const { done: completedMilestones } = projectSummary(proj.id, state?.legacy.milestones);

            const completedAcceptance = state
              ? proj.acceptance.filter((_, idx) =>
                  Boolean(state.legacy.milestones[`acc-${idx}`])
                ).length
              : 0;

            const trackModuleIds =
              activeBackend === 'spring' ? proj.modulesSpring : proj.modulesFastapi;
            const linkedModuleIds = Array.from(
              new Set([...trackModuleIds, ...proj.sharedModules])
            );

            return (
              <article key={proj.id} data-course={proj.id === 'project-a' ? 'programming' : proj.id === 'project-b' ? 'sql-dbms' : 'dsa'} className={styles.projectCard}>
                <div className={styles.cardHeader}>
                  <div className={styles.badgeRow}>
                    <span
                      className={`${styles.badge} ${
                        isOptionalPostInternship ? styles.badgeOptional : styles.badgeAccent
                      }`}
                    >
                      {isOptionalPostInternship
                        ? activePath === 'internship-30w' || activePath === 'foundations'
                          ? 'Optional · Post-internship'
                          : 'Optional Elective'
                        : `Core Build · Weeks ${proj.weekRange[0]}–${proj.weekRange[1]}`}
                    </span>
                    <span className={styles.badge}>
                      {proj.id === 'project-a'
                        ? 'Project A'
                        : proj.id === 'project-b'
                          ? 'Project B'
                          : 'Project C'}
                    </span>
                  </div>
                  <span className={styles.monoMeta} data-tone-state={
                    completedMilestones === proj.milestones.length && completedAcceptance === proj.acceptance.length
                      ? 'complete' : completedMilestones + completedAcceptance ? 'progress' : 'pending'
                  }>
                    {proj.milestones.length > 0 && `${completedMilestones}/${proj.milestones.length} milestones · `}
                    {completedAcceptance}/{proj.acceptance.length} acceptance {proj.acceptance.length === 1 ? 'check' : 'checks'}
                  </span>
                </div>

                <h2 className={styles.cardTitle}>{proj.title}</h2>
                <p className={styles.description}>{projectDescription(proj)}</p>
                <details className={styles.related}>
                  <summary>Related lessons and tools</summary>
                <div className={styles.pillWrap}>
                  {linkedModuleIds.map(mid => {
                    const mod = findCourseModule(mid);
                    return (
                      <Link
                        key={mid}
                        href={`/app/learn/module/${mid}`}
                        className={styles.moduleLink}
                      >
                        {mod?.title ?? mid}
                      </Link>
                    );
                  })}
                </div>

                {template && activeBackend !== 'spring' && (
                  <div className={styles.pillWrap}>
                    {template.tech_stack.map(tech => (
                      <span key={tech} className={styles.techTag}>
                        {tech}
                      </span>
                    ))}
                  </div>
                )}

                </details>
                <div className={styles.cardFooter}>
                  <div className={styles.badgeRow}>
                    {state?.legacy.repoUrl && (
                      <a
                        href={state.legacy.repoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={styles.extLink}
                      >
                        <CheckCircle2 size={14} aria-hidden="true" />
                        <span>Repo linked</span>
                        <ExternalLink size={12} aria-hidden="true" />
                      </a>
                    )}
                    {state?.extension.deployedDemoUrl && (
                      <a
                        href={state.extension.deployedDemoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={styles.extLink}
                      >
                        <CheckCircle2 size={14} aria-hidden="true" />
                        <span>Live demo</span>
                        <ExternalLink size={12} aria-hidden="true" />
                      </a>
                    )}
                  </div>

                  <Link href={`/app/projects/${proj.id}`} className="buttonSecondary">
                    <span>Open project</span>
                    <ArrowRight size={14} aria-hidden="true" />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </>
  );
}

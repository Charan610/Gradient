import Link from 'next/link';
import { ArrowLeft, ArrowUpRight, FolderGit2, Layers, ShieldCheck } from 'lucide-react';
import {
  ENRICHED_CATALOG_META,
  getAllModulesEnriched,
  getAllPatternsEnriched,
  getAllProblemsEnriched,
  getAllResourcesEnriched,
  getEnrichedProjects,
} from '@/lib/curriculum/catalog-enriched';
import { PHASES, MODULES } from '@/lib/db/curriculum-data';

const DOMAIN_SUMMARIES = [
  { label: 'Languages & Developer Tools', tracks: ['programming', 'developer-tools'] },
  { label: 'Data Structures & Algorithms', tracks: ['dsa'] },
  { label: 'SQL & Relational DBMS', tracks: ['sql-dbms'] },
  { label: 'CS Core (OS & Networks)', tracks: ['os', 'networks'] },
  { label: 'Backend, Full-Stack & Design', tracks: ['backend', 'frontend', 'testing', 'deployment', 'design', 'advanced-ai'] },
  { label: 'Interview & Career Readiness', tracks: ['career'] },
] as const;

export default function ExplorePage() {
  const allModules = getAllModulesEnriched();
  const allPatterns = getAllPatternsEnriched();
  const allProblems = getAllProblemsEnriched();
  const allResources = getAllResourcesEnriched();
  const projects = getEnrichedProjects();

  const dsaCount = allProblems.filter(p => p.domain === 'dsa').length;
  const sqlCount = allProblems.filter(p => p.domain === 'sql').length;
  const sourceResourceCount = ENRICHED_CATALOG_META.counts.learning_resource_records;

  return (
    <div style={{ minHeight: '100vh', backgroundColor: 'var(--canvas)', color: 'var(--ink)' }}>
      <header
        style={{
          minHeight: '64px',
          borderBottom: '1px solid var(--hairline)',
          backgroundColor: 'var(--surface)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '12px',
          padding: '10px 24px',
          maxWidth: '1200px',
          margin: '0 auto',
        }}
      >
        <Link
          href="/"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            minHeight: '44px',
            fontSize: '13.5px',
            color: 'var(--muted)',
          }}
        >
          <ArrowLeft size={14} aria-hidden="true" />
          <span>Back to Home</span>
        </Link>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
          <Link href="/sign-up" className="buttonSecondary">
            <span>Start learning</span>
          </Link>
          <Link href="/app/today" className="buttonPrimary">
            <span>Enter Workspace</span>
            <span className="iconCapsule">
              <ArrowUpRight size={14} aria-hidden="true" />
            </span>
          </Link>
        </div>
      </header>

      <main style={{ maxWidth: '1040px', margin: '0 auto', padding: '48px 24px 80px', display: 'flex', flexDirection: 'column', gap: '40px' }}>
        <section>
          <span style={{ display: 'block', fontSize: '11px', fontWeight: 600, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--accent)', marginBottom: '10px' }}>
            PUBLIC CURRICULUM OVERVIEW
          </span>
          <h1 style={{ fontSize: 'clamp(28px, 4vw, 38px)', fontWeight: 600, letterSpacing: '-0.03em', color: 'var(--ink)', marginBottom: '12px' }}>
            One calm, structured path from fundamentals to placements.
          </h1>
          <p style={{ fontSize: '15px', color: 'var(--ink-secondary)', lineHeight: 1.65, maxWidth: '72ch' }}>
            Gradient organizes {allModules.length} curriculum modules, {allPatterns.length} DSA patterns, {dsaCount} DSA + {sqlCount} SQL problems, and {sourceResourceCount} verified free resources ({allResources.length} including official fallbacks) across Foundations, 30-Week Internship, and Placement paths. Sign in or open your workspace to save progress locally on your device.
          </p>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 170px), 1fr))',
              gap: '14px',
              marginTop: '24px',
            }}
          >
            {[
              { value: String(allModules.length), label: 'Curriculum modules' },
              { value: String(allPatterns.length), label: 'DSA patterns' },
              { value: `${dsaCount} + ${sqlCount}`, label: 'DSA + SQL problems' },
              { value: String(sourceResourceCount), label: 'Verified resources' },
              { value: '30 weeks', label: 'Internship & placement paths' },
            ].map(stat => (
              <div
                key={stat.label}
                style={{
                  backgroundColor: 'var(--surface)',
                  border: '1px solid var(--hairline)',
                  borderRadius: '14px',
                  padding: '18px 20px',
                }}
              >
                <div style={{ fontSize: '24px', fontWeight: 600, color: 'var(--ink)', letterSpacing: '-0.02em' }}>
                  {stat.value}
                </div>
                <div style={{ fontSize: '12.5px', color: 'var(--muted)', marginTop: '4px' }}>
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Study Paths & 6 Domains */}
        <section style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Layers size={18} color="var(--accent)" aria-hidden="true" />
            <h2 style={{ fontSize: '20px', fontWeight: 600, color: 'var(--ink)' }}>
              3 Study Paths &amp; 6 Engineering Domains
            </h2>
          </div>
          <p style={{ fontSize: '14px', color: 'var(--ink-secondary)', lineHeight: 1.6, maxWidth: '70ch' }}>
            Choose <strong>Foundations</strong> (early C++/Java &amp; core DSA), the <strong>30-Week Internship Path</strong> (Java/C++ + FastAPI/Spring + Projects A &amp; B), or the <strong>Placement Path</strong> (adding LLD, HLD, and full mock interview prep).
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 280px), 1fr))', gap: '16px' }}>
            {DOMAIN_SUMMARIES.map(domain => {
              const mods = allModules.filter(m =>
                (domain.tracks as readonly string[]).includes(m.track)
              );
              return (
                <article
                  key={domain.label}
                  style={{
                    backgroundColor: 'var(--surface)',
                    border: '1px solid var(--hairline)',
                    borderRadius: '14px',
                    padding: '20px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '10px',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '8px' }}>
                    <h3 style={{ fontSize: '16px', fontWeight: 600, color: 'var(--ink)' }}>{domain.label}</h3>
                    <span style={{ fontFamily: 'monospace', fontSize: '12px', color: 'var(--accent)' }}>
                      {mods.length} modules
                    </span>
                  </div>
                  <p style={{ fontSize: '13px', color: 'var(--ink-secondary)', lineHeight: 1.5 }}>
                    {mods
                      .slice(0, 4)
                      .map(m => m.title)
                      .join(' · ')}
                    {mods.length > 4 ? ` · +${mods.length - 4} more` : ''}
                  </p>
                </article>
              );
            })}
          </div>
        </section>

        {/* Real Portfolio Projects */}
        <section style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <FolderGit2 size={18} color="var(--accent)" aria-hidden="true" />
            <h2 style={{ fontSize: '20px', fontWeight: 600, color: 'var(--ink)' }}>
              Real Test-Backed Portfolio Projects
            </h2>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 280px), 1fr))', gap: '16px' }}>
            {projects.map(project => (
              <article
                key={project.id}
                style={{
                  backgroundColor: 'var(--surface)',
                  border: '1px solid var(--hairline)',
                  borderRadius: '14px',
                  padding: '20px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '10px',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className="phaseBadge">{project.legacyProjectId}</span>
                  <span style={{ fontFamily: 'monospace', fontSize: '12px', color: 'var(--muted)' }}>
                    Weeks {project.weekRange[0]}–{project.weekRange[project.weekRange.length - 1]}
                  </span>
                </div>
                <h3 style={{ fontSize: '16px', fontWeight: 600, color: 'var(--ink)' }}>{project.title}</h3>
                <p style={{ fontSize: '13.5px', color: 'var(--ink-secondary)', lineHeight: 1.55 }}>
                  {project.description}
                </p>
                <div style={{ fontSize: '12px', color: 'var(--muted)', marginTop: 'auto' }}>
                  {project.milestones.length} milestones · {project.acceptance.length} acceptance checks
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* 9-Phase Mastery Sequence */}
        <section style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <h2 style={{ fontSize: '20px', fontWeight: 600, color: 'var(--ink)' }}>
            Phase-by-Phase Readiness Sequence (P0–P8)
          </h2>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
            {PHASES.map(phase => {
              const phaseModules = MODULES.filter(m => m.phase_id === phase.id);
              return (
                <section
                  key={phase.id}
                  style={{
                    backgroundColor: 'var(--surface)',
                    border: '1px solid var(--hairline)',
                    borderRadius: '14px',
                    padding: '24px',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px', gap: '12px', flexWrap: 'wrap' }}>
                    <span className="phaseBadge">{phase.phase_code}</span>
                    <span style={{ fontFamily: 'monospace', fontSize: '12px', color: 'var(--muted)' }}>
                      {phase.estimated_hours} · {phase.approx_study_days}
                    </span>
                  </div>

                  <h3 style={{ fontSize: '18px', fontWeight: 600, color: 'var(--ink)', marginBottom: '6px' }}>
                    {phase.title}
                  </h3>
                  <p style={{ fontSize: '14px', color: 'var(--ink-secondary)', lineHeight: 1.5, marginBottom: '16px' }}>
                    {phase.description}
                  </p>

                  <div style={{ padding: '12px 14px', borderRadius: '8px', backgroundColor: 'var(--surface-soft)', marginBottom: '16px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', fontWeight: 600, color: 'var(--ink)', marginBottom: '4px' }}>
                      <ShieldCheck size={14} color="var(--accent)" aria-hidden="true" />
                      <span>Readiness Gate: {phase.gate_definition.title}</span>
                    </div>
                    <div style={{ fontSize: '12.5px', color: 'var(--ink-secondary)' }}>
                      {phase.gate_definition.pass_criteria}
                    </div>
                  </div>

                  <div style={{ fontSize: '12px', fontWeight: 600, color: 'var(--muted)', textTransform: 'uppercase', marginBottom: '8px', fontFamily: 'monospace' }}>
                    Topics ({phaseModules.length}):
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '8px' }}>
                    {phaseModules.map(m => (
                      <div
                        key={m.id}
                        style={{
                          padding: '8px 10px',
                          borderRadius: '6px',
                          border: '1px solid var(--hairline)',
                          fontSize: '12.5px',
                          color: 'var(--ink)',
                        }}
                      >
                        <span style={{ fontFamily: 'monospace', color: 'var(--accent)', fontWeight: 600, marginRight: '6px' }}>
                          {m.stable_code}
                        </span>
                        <span>{m.title}</span>
                      </div>
                    ))}
                  </div>
                </section>
              );
            })}
          </div>
        </section>

        <section
          style={{
            backgroundColor: 'var(--surface)',
            border: '1px solid var(--hairline)',
            borderRadius: '16px',
            padding: '28px',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '16px',
          }}
        >
          <div>
            <h2 style={{ fontSize: '20px', fontWeight: 600, color: 'var(--ink)', marginBottom: '6px' }}>
              Ready to begin at your own pace?
            </h2>
            <p style={{ fontSize: '14px', color: 'var(--ink-secondary)' }}>
              Progress stays saved in your browser with exportable JSON backups and spaced-repetition recall.
            </p>
          </div>
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <Link href="/sign-up" className="buttonSecondary">
              Create local workspace
            </Link>
            <Link href="/app/today" className="buttonPrimary">
              Open workspace <ArrowUpRight size={15} aria-hidden="true" />
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
}

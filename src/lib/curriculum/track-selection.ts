import type { BackendTrack, LanguageTrack, PathId } from './schema';
import type { BackendAlias, EnrichedModule, RawPathAlias, SourceBackendId, SourcePathId } from './catalog-build';

const PATH_TO_CANONICAL: Record<string, PathId> = {
  foundations: 'foundations',
  foundation: 'foundations',
  'internship-30w': 'internship-30w',
  'internship-7m': 'internship-30w',
  placement: 'placement',
  placements: 'placement',
};

const PATH_TO_SOURCE: Record<PathId, SourcePathId> = {
  foundations: 'foundations',
  'internship-30w': 'internship-7m',
  placement: 'placements',
};

const BACKEND_TO_CANONICAL: Record<string, BackendTrack> = {
  fastapi: 'fastapi',
  python_fastapi: 'fastapi',
  spring: 'spring',
  java_spring: 'spring',
};

const BACKEND_TO_SOURCE: Record<BackendTrack, SourceBackendId> = {
  fastapi: 'python_fastapi',
  spring: 'java_spring',
};

export function normalizePathId(input: string): PathId {
  const key = input.trim().toLowerCase();
  const normalized = PATH_TO_CANONICAL[key];
  if (!normalized) {
    throw new Error(`Unsupported path identifier '${input}'.`);
  }
  return normalized;
}

export function toSourcePathId(input: string): SourcePathId {
  return PATH_TO_SOURCE[normalizePathId(input)];
}

export function normalizeBackendId(input: string): BackendTrack {
  const key = input.trim().toLowerCase();
  const normalized = BACKEND_TO_CANONICAL[key];
  if (!normalized) {
    throw new Error(`Unsupported backend identifier '${input}'.`);
  }
  return normalized;
}

export function toSourceBackendId(input: string): SourceBackendId {
  return BACKEND_TO_SOURCE[normalizeBackendId(input)];
}

export function normalizeLanguageId(input: string): LanguageTrack {
  const key = input.trim().toLowerCase();
  if (key === 'cpp' || key === 'c++') return 'cpp';
  if (key === 'java') return 'java';
  throw new Error(`Unsupported language identifier '${input}'.`);
}

export function moduleMatchesTrackSelection(
  mod: Pick<EnrichedModule, 'id' | 'path' | 'weekRange'>,
  canonicalPath: PathId,
  language?: LanguageTrack,
  backend?: BackendTrack
): boolean {
  if (mod.path === 'post_internship' && canonicalPath !== 'placement') {
    return false;
  }
  if ((mod.path === 'java_only' || mod.path === 'java_spring') && language === 'cpp') {
    return false;
  }
  if (mod.path === 'python_fastapi' && backend === 'spring') {
    return false;
  }
  if (mod.path === 'java_spring' && backend === 'fastapi') {
    return false;
  }
  if (canonicalPath === 'foundations') {
    const foundationModuleIds = new Set([
      'm-setup',
      'm-basics',
      'm-arrays',
      'm-oop',
      'm-collections',
      'm-recursion',
      'm-git',
      'm-jvm',
    ]);
    if (foundationModuleIds.has(mod.id)) return true;
    // Include early foundational DSA patterns (Weeks 1-8)
    return mod.id.startsWith('pattern-') && mod.weekRange[0] <= 8;
  }
  return true;
}

export function selectModules<T extends Pick<EnrichedModule, 'id' | 'path' | 'weekRange'>>(
  modules: readonly T[],
  path: RawPathAlias | string,
  language?: LanguageTrack | string,
  backend?: BackendAlias | string
): readonly T[] {
  const canonicalPath = normalizePathId(path);
  const canonicalLang = language ? normalizeLanguageId(language) : undefined;
  const canonicalBackend = backend ? normalizeBackendId(backend) : undefined;

  return modules.filter(mod =>
    moduleMatchesTrackSelection(mod, canonicalPath, canonicalLang, canonicalBackend)
  );
}

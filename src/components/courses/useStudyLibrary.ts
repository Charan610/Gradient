'use client';
import { useEffect, useState, useSyncExternalStore } from 'react';
import { usePathname } from 'next/navigation';
import { isWorkspaceStorageEventKey } from '@/lib/account/workspace';
import { LEARNING_DAYS } from '@/lib/db/curriculum-data';
import { ProgressRepository, deriveProblemStates } from '@/lib/db/progress-repository';
import { createStaleResource } from '@/lib/db/stale-resource';
import type {
  ModuleProgressMapV2,
  ProblemAttemptsListV2,
  SchedulePreferencesV2,
  ScheduleStateV2,
  UnifiedProblemStatus,
  UnifiedRevisionItem,
} from '@/lib/db/types';

// Populated only by client effects. Server rendering always uses the empty snapshot.
const library = createStaleResource({ activeSequence: 1, completedIds: [] as string[] }, async () => {
  const [profile, records] = await Promise.all([
    ProgressRepository.getProfile(),
    Promise.all(LEARNING_DAYS.map(day => ProgressRepository.getDayProgress('local_user', day.id))),
  ]);
  return { activeSequence: profile.active_day_index,
    completedIds: records.filter(record => record?.state === 'completed').map(record => record!.learning_day_id) };
});

export function useStudyLibrary() {
  const state = useSyncExternalStore(library.subscribe, library.getSnapshot, library.getServerSnapshot);
  useEffect(() => {
    const refresh = () => { void library.refresh(); };
    const onStorage = (event: StorageEvent) => { if (isWorkspaceStorageEventKey(event.key)) refresh(); };
    const onVisibility = () => { if (document.visibilityState === 'visible') refresh(); };
    refresh();
    window.addEventListener('focus', refresh);
    window.addEventListener('foundation-progress', refresh);
    window.addEventListener('storage', onStorage);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.removeEventListener('focus', refresh);
      window.removeEventListener('foundation-progress', refresh);
      window.removeEventListener('storage', onStorage);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);
  return { ...state.data, loading: state.loading, refreshing: state.refreshing, error: state.error };
}

// Hydrate URL state in an effect so static rendering needs no search-param boundary.
export function useLibraryFilters<T extends string>(allowed: readonly T[]) {
  const pathname = usePathname();
  const [query, setQueryState] = useState('');
  const [filter, setFilterState] = useState<T>('all' as T);
  useEffect(() => {
    const sync = () => {
      const params = new URLSearchParams(window.location.search);
      setQueryState(params.get('q') ?? '');
      const value = params.get('filter') ?? 'all';
      setFilterState(allowed.includes(value as T) ? value as T : 'all' as T);
    };
    sync();
    window.addEventListener('popstate', sync);
    return () => window.removeEventListener('popstate', sync);
  }, [pathname, allowed]);
  const update = (key: 'q' | 'filter', value: string) => {
    // Read the current URL so consecutive existing setters compose when clearing.
    const url = new URL(window.location.href);
    if (!value || (key === 'filter' && value === 'all')) url.searchParams.delete(key);
    else url.searchParams.set(key, value);
    window.history.replaceState(window.history.state, '', `${url.pathname}${url.search}${url.hash}`);
  };
  const setQuery = (value: string) => { setQueryState(value); update('q', value); };
  const setFilter = (value: string) => {
    const next = allowed.includes(value as T) ? value as T : 'all' as T;
    setFilterState(next); update('filter', next);
  };
  return { query, setQuery, filter, setFilter };
}

export interface V2WorkspaceSnapshot {
  preferences: SchedulePreferencesV2 | null;
  modulesProgress: ModuleProgressMapV2;
  problemAttempts: ProblemAttemptsListV2;
  problemStates: Record<string, UnifiedProblemStatus>;
  scheduleState: ScheduleStateV2;
  dueRevisions: UnifiedRevisionItem[];
}

const INITIAL_V2_WORKSPACE: V2WorkspaceSnapshot = {
  preferences: null,
  modulesProgress: {},
  problemAttempts: [],
  problemStates: {},
  scheduleState: {
    pinnedSessions: [],
    manualSkips: [],
    completedSessionKeys: [],
    lastRecomputedAt: null,
  },
  dueRevisions: [],
};

const v2WorkspaceResource = createStaleResource<V2WorkspaceSnapshot>(
  INITIAL_V2_WORKSPACE,
  async () => {
    const [preferences, modulesProgress, problemAttempts, scheduleState, dueRevisions] =
      await Promise.all([
        ProgressRepository.getV2Preferences('local_user'),
        ProgressRepository.getV2ModulesProgress('local_user'),
        ProgressRepository.getV2ProblemAttempts('local_user'),
        ProgressRepository.getV2ScheduleState('local_user'),
        ProgressRepository.getUnifiedRevisionQueue(undefined, 'local_user'),
      ]);
    return {
      preferences,
      modulesProgress,
      problemAttempts,
      problemStates: deriveProblemStates(problemAttempts),
      scheduleState,
      dueRevisions,
    };
  }
);

export function useV2Workspace() {
  const state = useSyncExternalStore(
    v2WorkspaceResource.subscribe,
    v2WorkspaceResource.getSnapshot,
    v2WorkspaceResource.getServerSnapshot
  );

  useEffect(() => {
    const refresh = () => {
      void v2WorkspaceResource.refresh();
    };
    const onStorage = (event: StorageEvent) => {
      if (isWorkspaceStorageEventKey(event.key)) refresh();
    };
    const onVisibility = () => {
      if (document.visibilityState === 'visible') refresh();
    };
    refresh();
    window.addEventListener('focus', refresh);
    window.addEventListener('foundation-progress', refresh);
    window.addEventListener('storage', onStorage);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.removeEventListener('focus', refresh);
      window.removeEventListener('foundation-progress', refresh);
      window.removeEventListener('storage', onStorage);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  return {
    ...state.data,
    loading: state.loading,
    refreshing: state.refreshing,
    error: state.error,
    refresh: () => v2WorkspaceResource.refresh(),
  };
}

'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { AppShell } from '@/components/layout/AppShell';
import { WorkspaceSkeleton } from '@/components/ui/WorkspaceSkeleton';
import { getEnrichedModuleById } from '@/lib/curriculum/catalog-enriched';
import {
  deriveProblemStates,
  getUnifiedRevisionQueue,
  getV2ModulesProgress,
  getV2Preferences,
  getV2ProblemAttempts,
  getV2ScheduleState,
} from '@/lib/db/progress-repository';
import { computeDailySessionPlan } from '@/lib/schedule/engine';
import type { DueRevisionItem, ProblemStatusValue } from '@/lib/schedule/types';

function mapUnifiedStateToScheduleStatus(
  state: ReturnType<typeof deriveProblemStates>[string]['state']
): ProblemStatusValue {
  if (state === 'needs_revision') return 'review_due';
  return state;
}

export default function LearnIndexPage() {
  const router = useRouter();

  useEffect(() => {
    let cancelled = false;

    async function routeToActiveModule() {
      try {
        const params = new URLSearchParams(window.location.search);
        const requestedModule = params.get('module');
        if (requestedModule && getEnrichedModuleById(requestedModule)) {
          if (!cancelled) {
            router.replace(`/app/learn/module/${encodeURIComponent(requestedModule)}`);
          }
          return;
        }

        const [prefs, modulesMap, attempts, scheduleState, revisionQueue] = await Promise.all([
          getV2Preferences(),
          getV2ModulesProgress(),
          getV2ProblemAttempts(),
          getV2ScheduleState(),
          getUnifiedRevisionQueue(),
        ]);

        const completedModuleIds = Object.values(modulesMap)
          .filter((m) => m.status === 'evidence_logged' || m.status === 'mastered')
          .map((m) => m.moduleId);
        const inProgressModuleIds = Object.values(modulesMap)
          .filter((m) => m.status === 'in_progress')
          .map((m) => m.moduleId);

        const derivedProblems = deriveProblemStates(attempts);
        const problemStatusByProviderKey: Record<string, ProblemStatusValue> = {};
        for (const [key, status] of Object.entries(derivedProblems)) {
          problemStatusByProviderKey[key] = mapUnifiedStateToScheduleStatus(status.state);
        }

        const dueRevisionItems: DueRevisionItem[] = revisionQueue.map((item) => ({
          id: item.id,
          title: item.title,
          kind:
            item.source === 'v2_problem'
              ? 'problem'
              : item.source === 'v2_module'
                ? 'module'
                : 'concept',
          estimatedMinutes: item.source === 'v2_problem' ? 15 : 10,
          overdueDays: Math.max(0, Math.round(item.overdueScore / 10)),
          providerKey: item.source === 'v2_problem' ? item.targetId : undefined,
          moduleId: item.source === 'v2_module' ? item.targetId : undefined,
        }));

        const plan = computeDailySessionPlan({
          preferences: {
            path: prefs.activePath,
            language: prefs.language,
            backend: prefs.backend,
            startDate: prefs.startDate,
            timezone: prefs.timezone,
            targetDate: prefs.targetDate,
            daysPerWeek: prefs.daysPerWeek,
            dailyMinutes: prefs.dailyMinutes,
            intensity: prefs.intensity,
            examWindows: prefs.examWindows,
          },
          completedModuleIds,
          inProgressModuleIds,
          problemStatusByProviderKey,
          dueRevisionItems,
          pinnedSessions: scheduleState.pinnedSessions,
          manualSkips: scheduleState.manualSkips,
        });

        if (cancelled) return;
        if (prefs.language === 'cpp') {
          router.replace('/app/today');
        } else if (plan.primaryAction.moduleId && getEnrichedModuleById(plan.primaryAction.moduleId)) {
          router.replace(`/app/learn/module/${encodeURIComponent(plan.primaryAction.moduleId)}`);
        } else {
          router.replace('/app/today');
        }
      } catch {
        if (!cancelled) {
          router.replace('/app/today');
        }
      }
    }

    void routeToActiveModule();
    return () => {
      cancelled = true;
    };
  }, [router]);

  return (
    <AppShell>
      <WorkspaceSkeleton />
    </AppShell>
  );
}

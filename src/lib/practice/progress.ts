import { workspaceStorageKey } from '@/lib/account/workspace';
import {
  LEGACY_LOCAL_PREFIX,
  PracticeSchema,
  V2_STORAGE_KEYS,
} from '@/lib/curriculum/storage-contract';
import { lessonDraftRevision } from '@/lib/db/lesson-drafts';
import { recoverStudyRestore } from '@/lib/db/restore-recovery';
import { withStudyLock } from '@/lib/db/study-lock';

export function practiceProgress(change?: { id: string; checked: boolean }) {
  const key = workspaceStorageKey(V2_STORAGE_KEYS.practice);
  const revision = lessonDraftRevision();
  return withStudyLock(
    workspaceStorageKey(LEGACY_LOCAL_PREFIX + 'profile'),
    () => {
      if (key !== workspaceStorageKey(V2_STORAGE_KEYS.practice))
        throw Error('Workspace changed');
      recoverStudyRestore(localStorage);
      const current = PracticeSchema.parse(
        JSON.parse(localStorage.getItem(key) ?? '{}'),
      );
      if (change) {
        if (!revision || revision !== lessonDraftRevision())
          throw Error('Study data changed');
        if (change.checked) current[change.id] = true;
        else delete current[change.id];
        localStorage.setItem(
          key,
          JSON.stringify(PracticeSchema.parse(current)),
        );
      }
      return current;
    },
  );
}

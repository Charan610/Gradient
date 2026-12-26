import { workspaceStorageKey } from '@/lib/account/workspace';
import {
  containsForbiddenSecretKeyOrValue,
  NotebookSchema,
  V2_STORAGE_KEYS,
  LEGACY_LOCAL_PREFIX,
} from '@/lib/curriculum/storage-contract';
import { lessonDraftRevision } from '@/lib/db/lesson-drafts';
import { recoverStudyRestore } from '@/lib/db/restore-recovery';
import { withStudyLock } from '@/lib/db/study-lock';

export type Notebook = ReturnType<typeof NotebookSchema.parse>;
export type Patch = Partial<Omit<Notebook[string], 'updated'>>;
export function notebook(id?: string, patch?: Patch) {
  const key = workspaceStorageKey(V2_STORAGE_KEYS.notebook);
  const revision = lessonDraftRevision();
  return withStudyLock(workspaceStorageKey(LEGACY_LOCAL_PREFIX + 'profile'), () => {
    if (key !== workspaceStorageKey(V2_STORAGE_KEYS.notebook)) throw Error('Workspace changed');
    recoverStudyRestore(localStorage);
    const data = NotebookSchema.parse(JSON.parse(localStorage.getItem(key) ?? '{}'));
    if (id) {
      if (!revision || revision !== lessonDraftRevision()) throw Error('Study data changed');
      if (patch && containsForbiddenSecretKeyOrValue(patch))
        throw Error('Remove credentials before saving');
      if (patch) data[id] = { ...data[id], ...patch, updated: Date.now() };
      else delete data[id];
      const raw = JSON.stringify(NotebookSchema.parse(data));
      if (new Blob([raw]).size > 1500000 && patch) throw Error('Notebook full');
      localStorage.setItem(key, raw);
    }
    return data;
  });
}

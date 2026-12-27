/**
 * Feature flags for staged UI rollouts.
 *
 * `dsaLearnPreview`:
 *   Controls visibility of the `/app/subjects/dsa/learn` curriculum reader,
 *   roadmap search/links, and Today resume card.
 *
 * Priority order:
 *   1. Explicit local override (`gradient_preview_dsa_learn` in localStorage or `?preview_dsa_learn=0|1`)
 *      so reviewers can toggle DSA Learn ON/OFF live and verify data preservation.
 *   2. Build/runtime env flag `NEXT_PUBLIC_DSA_LEARN_PREVIEW` (`'false'`/`'0'`/`'off'` -> disabled, anything else -> enabled).
 *   3. Default: `true` (live section inside Gradient unless explicitly disabled).
 */

export const DSA_LEARN_PREVIEW_STORAGE_KEY = 'gradient_preview_dsa_learn';

export function readDsaLearnEnvDefault(): boolean {
  const raw = process.env.NEXT_PUBLIC_DSA_LEARN_PREVIEW?.trim().toLowerCase();
  if (raw === '0' || raw === 'false' || raw === 'off') return false;
  return true;
}

export function isDsaLearnPreviewEnabled(): boolean {
  if (typeof window !== 'undefined') {
    try {
      const params = new URLSearchParams(window.location.search);
      const queryOverride = params.get('preview_dsa_learn')?.trim().toLowerCase();
      if (queryOverride === '1' || queryOverride === 'true' || queryOverride === 'on') {
        return true;
      }
      if (queryOverride === '0' || queryOverride === 'false' || queryOverride === 'off') {
        return false;
      }

      const localOverride = window.localStorage.getItem(DSA_LEARN_PREVIEW_STORAGE_KEY);
      if (localOverride === '1' || localOverride === 'true') return true;
      if (localOverride === '0' || localOverride === 'false') return false;
    } catch {
      // Ignore storage access restrictions and fall back to env flag.
    }
  }
  return readDsaLearnEnvDefault();
}

export function setDsaLearnPreviewOverride(enabled: boolean | null): void {
  if (typeof window === 'undefined') return;
  try {
    if (enabled === null) {
      window.localStorage.removeItem(DSA_LEARN_PREVIEW_STORAGE_KEY);
    } else {
      window.localStorage.setItem(DSA_LEARN_PREVIEW_STORAGE_KEY, enabled ? '1' : '0');
    }
    window.dispatchEvent(new Event('gradient-feature-flags'));
  } catch {
    // Ignore storage quota or security restrictions.
  }
}

export function getDsaLearnPreviewMode(): 'override_on' | 'override_off' | 'env_on' | 'env_off' {
  if (typeof window !== 'undefined') {
    try {
      const params = new URLSearchParams(window.location.search);
      const queryOverride = params.get('preview_dsa_learn')?.trim().toLowerCase();
      if (queryOverride === '1' || queryOverride === 'true' || queryOverride === 'on') {
        return 'override_on';
      }
      if (queryOverride === '0' || queryOverride === 'false' || queryOverride === 'off') {
        return 'override_off';
      }
      const localOverride = window.localStorage.getItem(DSA_LEARN_PREVIEW_STORAGE_KEY);
      if (localOverride === '1' || localOverride === 'true') return 'override_on';
      if (localOverride === '0' || localOverride === 'false') return 'override_off';
    } catch {
      // Ignore
    }
  }
  return readDsaLearnEnvDefault() ? 'env_on' : 'env_off';
}

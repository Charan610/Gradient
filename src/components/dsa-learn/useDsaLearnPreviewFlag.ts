'use client';

import { useEffect, useState } from 'react';
import {
  getDsaLearnPreviewMode,
  isDsaLearnPreviewEnabled,
  readDsaLearnEnvDefault,
  setDsaLearnPreviewOverride,
} from '@/lib/feature-flags';

export function useDsaLearnPreviewFlag() {
  const [enabled, setEnabled] = useState<boolean>(() => readDsaLearnEnvDefault());
  const [mode, setMode] = useState<ReturnType<typeof getDsaLearnPreviewMode>>(() =>
    readDsaLearnEnvDefault() ? 'env_on' : 'env_off'
  );

  useEffect(() => {
    const sync = () => {
      setEnabled(isDsaLearnPreviewEnabled());
      setMode(getDsaLearnPreviewMode());
    };
    sync();
    window.addEventListener('gradient-feature-flags', sync);
    window.addEventListener('storage', sync);
    window.addEventListener('focus', sync);
    return () => {
      window.removeEventListener('gradient-feature-flags', sync);
      window.removeEventListener('storage', sync);
      window.removeEventListener('focus', sync);
    };
  }, []);

  return {
    enabled,
    mode,
    setOverride: setDsaLearnPreviewOverride,
  };
}

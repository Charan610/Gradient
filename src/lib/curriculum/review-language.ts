import { isDsaLearnPreviewEnabled } from '../feature-flags';
import type { UnifiedRevisionItem } from '../db/types';
import { moduleForLanguage } from './module-language';
import { getEnrichedModuleById } from './module-reader';
import type { LanguageTrack } from './schema';

export function reviewsForLanguage(items: UnifiedRevisionItem[], language: LanguageTrack) {
  return items.filter(item => {
    if (item.source === 'legacy_concept') return language === 'cpp';
    if (item.source === 'v2_dsa_learn') return isDsaLearnPreviewEnabled();
    return item.source !== 'v2_module' ||
      !!moduleForLanguage(getEnrichedModuleById(item.targetId), language);
  });
}

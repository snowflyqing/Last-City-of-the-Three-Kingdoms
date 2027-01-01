import { Locale } from './types';

export type AdPlacement = 'restart' | 'stratagem_reward';

declare global {
  interface Window {
    showAd?: (placement?: AdPlacement) => Promise<boolean> | boolean | void;
  }
}

/**
 * Placeholder ad hook for H5 publishing platforms.
 * Replace the body of window.showAd with your platform's SDK call when publishing.
 */
export function registerAdHook(): void {
  if (typeof window === 'undefined') return;
  if (typeof window.showAd !== 'function') {
    window.showAd = (_placement?: AdPlacement) => {
      return Promise.resolve(true);
    };
  }
}

export async function triggerShowAd(placement: AdPlacement): Promise<boolean> {
  if (typeof window === 'undefined') return true;
  registerAdHook();
  try {
    const result = await window.showAd?.(placement);
    return result !== false;
  } catch {
    return true;
  }
}

export function detectBrowserLocale(): Locale {
  if (typeof navigator === 'undefined') return 'zh';
  const lang = (navigator.language || '').toLowerCase();
  if (lang.startsWith('zh')) return 'zh';
  return 'en';
}

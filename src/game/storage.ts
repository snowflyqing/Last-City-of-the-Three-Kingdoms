import { ALL_ENDINGS } from './endings';
import { EndingId, Locale, SaveData } from './types';

const STORAGE_KEY = 'last_city_three_kingdoms_v1';

const VALID_ENDING_IDS = new Set<EndingId>(ALL_ENDINGS.map((e) => e.id));

export function getDefaultSave(): SaveData {
  return {
    bestTurns: 0,
    unlockedEndings: [],
    totalRuns: 0,
  };
}

export function loadSave(): SaveData {
  if (typeof window === 'undefined' || !window.localStorage) {
    return getDefaultSave();
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return getDefaultSave();
    const parsed = JSON.parse(raw) as Partial<SaveData>;
    const unlocked = Array.isArray(parsed.unlockedEndings)
      ? parsed.unlockedEndings.filter((id): id is EndingId =>
          VALID_ENDING_IDS.has(id as EndingId)
        )
      : [];
    return {
      bestTurns:
        typeof parsed.bestTurns === 'number' && Number.isFinite(parsed.bestTurns)
          ? Math.max(0, Math.min(48, Math.floor(parsed.bestTurns)))
          : 0,
      unlockedEndings: Array.from(new Set(unlocked)),
      totalRuns:
        typeof parsed.totalRuns === 'number' && Number.isFinite(parsed.totalRuns)
          ? Math.max(0, Math.floor(parsed.totalRuns))
          : 0,
      locale: parsed.locale === 'zh' || parsed.locale === 'en' ? parsed.locale : undefined,
      muted: typeof parsed.muted === 'boolean' ? parsed.muted : undefined,
      preferredAdvisor:
        parsed.preferredAdvisor === 'quartermaster' ||
        parsed.preferredAdvisor === 'tactician' ||
        parsed.preferredAdvisor === 'elder'
          ? parsed.preferredAdvisor
          : undefined,
      preferredKingdom:
        parsed.preferredKingdom === 'wei' ||
        parsed.preferredKingdom === 'shu' ||
        parsed.preferredKingdom === 'wu'
          ? parsed.preferredKingdom
          : undefined,
    };
  } catch {
    return getDefaultSave();
  }
}

export function persistSave(data: SaveData): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota or private browsing errors
  }
}

export function recordRunResult(
  current: SaveData,
  turnsSurvived: number,
  endingId: EndingId
): { next: SaveData; isNewBest: boolean; isNewEnding: boolean } {
  const isNewBest = turnsSurvived > current.bestTurns;
  const isNewEnding = !current.unlockedEndings.includes(endingId);
  const next: SaveData = {
    ...current,
    bestTurns: Math.max(current.bestTurns, turnsSurvived),
    unlockedEndings: isNewEnding
      ? [...current.unlockedEndings, endingId]
      : current.unlockedEndings,
    totalRuns: current.totalRuns + 1,
  };
  persistSave(next);
  return { next, isNewBest, isNewEnding };
}

export function savePreferences(
  current: SaveData,
  prefs: {
    locale?: Locale;
    muted?: boolean;
    preferredAdvisor?: SaveData['preferredAdvisor'];
    preferredKingdom?: SaveData['preferredKingdom'];
  }
): SaveData {
  const next: SaveData = {
    ...current,
    ...prefs,
  };
  persistSave(next);
  return next;
}

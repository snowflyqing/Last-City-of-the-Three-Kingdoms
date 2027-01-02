import { ALL_ENDINGS } from './endings';
import { EndingId, Locale, SaveData } from './types';

const STORAGE_KEY = 'last_city_three_kingdoms_v1';

const VALID_ENDING_IDS = new Set<EndingId>(ALL_ENDINGS.map((e) => e.id));

let memorySave: SaveData | null = null;

function cloneSave(data: SaveData): SaveData {
  return {
    ...data,
    unlockedEndings: [...data.unlockedEndings],
  };
}

function getStorage(): Storage | null {
  try {
    if (typeof window === 'undefined') return null;
    return window.localStorage ?? null;
  } catch {
    return null;
  }
}

export function getDefaultSave(): SaveData {
  return {
    bestTurns: 0,
    unlockedEndings: [],
    totalRuns: 0,
  };
}

export function loadSave(): SaveData {
  const storage = getStorage();
  if (!storage) {
    return memorySave ? cloneSave(memorySave) : getDefaultSave();
  }
  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) return memorySave ? cloneSave(memorySave) : getDefaultSave();
    const parsed = JSON.parse(raw) as Partial<SaveData>;
    const unlocked = Array.isArray(parsed.unlockedEndings)
      ? parsed.unlockedEndings.filter((id): id is EndingId =>
          VALID_ENDING_IDS.has(id as EndingId)
        )
      : [];
    const loaded: SaveData = {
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
    memorySave = cloneSave(loaded);
    return loaded;
  } catch {
    return memorySave ? cloneSave(memorySave) : getDefaultSave();
  }
}

export function persistSave(data: SaveData): void {
  memorySave = cloneSave(data);
  const storage = getStorage();
  if (!storage) return;
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(data));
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

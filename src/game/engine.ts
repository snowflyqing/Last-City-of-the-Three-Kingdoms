import { EVENT_CARDS, FINAL_CRISIS_IDS, HOOK_CARD_ID } from './cards';
import {
  EndingId,
  EventCard,
  FactionKey,
  FactionMood,
  GameState,
  RunSnapshot,
  StatKey,
  Stats,
} from './types';

export const MAX_TURNS = 48; // 208 Spring -> 219 Winter (12 years * 4 seasons)
export const INITIAL_STAT = 50;
export const STREAK_THRESHOLD = 6;
export const BALANCED_MIN = 30;
export const BALANCED_MAX = 70;

const STAT_KEYS: StatKey[] = ['grain', 'people', 'army', 'fame'];
const FACTION_KEYS: FactionKey[] = ['wei', 'shu', 'wu'];

export function clampStat(value: number): number {
  return Math.max(0, Math.min(100, Math.round(value)));
}

export function clampMood(value: number): number {
  return Math.max(-2, Math.min(2, Math.round(value)));
}

export function getInitialStats(): Stats {
  return {
    grain: INITIAL_STAT,
    people: INITIAL_STAT,
    army: INITIAL_STAT,
    fame: INITIAL_STAT,
  };
}

export function getInitialFactions(): FactionMood {
  return {
    wei: 0,
    shu: 0,
    wu: 0,
  };
}

/**
 * Era difficulty ramp: warlords grow harsher as 220 AD approaches.
 */
export function getEraMultiplier(turn: number): number {
  if (turn <= 12) return 1.1;
  if (turn <= 28) return 1.25;
  return 1.4;
}

export interface SeasonalPressure {
  deltas: Partial<Record<StatKey, number>>;
  winterHit: boolean;
  hostileFactions: FactionKey[];
}

/**
 * Deterministic seasonal pressure applied after each decision:
 * - Winter (every 4th turn): granary upkeep drain (-4 early, -5 late).
 * - Hostile (-2) faction: active border/economic/propaganda squeeze every season.
 */
export function getSeasonalPressure(turn: number, factions: FactionMood): SeasonalPressure {
  const deltas: Partial<Record<StatKey, number>> = {};
  const hostileFactions: FactionKey[] = [];
  const winterHit = turn % 4 === 0;

  if (winterHit) {
    const winterDrain = turn >= 24 ? -5 : -4;
    deltas.grain = (deltas.grain ?? 0) + winterDrain;
  }

  if (factions.wei <= -2) {
    deltas.army = (deltas.army ?? 0) - 3;
    hostileFactions.push('wei');
  }
  if (factions.shu <= -2) {
    deltas.fame = (deltas.fame ?? 0) - 3;
    hostileFactions.push('shu');
  }
  if (factions.wu <= -2) {
    deltas.grain = (deltas.grain ?? 0) - 3;
    hostileFactions.push('wu');
  }

  return { deltas, winterHit, hostileFactions };
}

export function getCardById(id: string): EventCard {
  const found = EVENT_CARDS.find((c) => c.id === id);
  return found ?? EVENT_CARDS[0];
}

export function checkFailureEnding(stats: Stats): EndingId | null {
  if (stats.grain <= 0) return 'grain_low';
  if (stats.grain >= 100) return 'grain_high';
  if (stats.people <= 0) return 'people_low';
  if (stats.people >= 100) return 'people_high';
  if (stats.army <= 0) return 'army_low';
  if (stats.army >= 100) return 'army_high';
  if (stats.fame <= 0) return 'fame_low';
  if (stats.fame >= 100) return 'fame_high';
  return null;
}

export function resolveVictoryEnding(factions: FactionMood, stratagems: number): EndingId {
  const noHostile = FACTION_KEYS.every((k) => factions[k] > -2);
  if (noHostile && stratagems >= 1) {
    return 'victory_hermit';
  }
  return 'victory_three_kingdoms';
}

export function isBalancedStats(stats: Stats): boolean {
  return STAT_KEYS.every((k) => stats[k] >= BALANCED_MIN && stats[k] <= BALANCED_MAX);
}

export function getDangerLevel(value: number): 'critical_low' | 'warn_low' | 'safe' | 'warn_high' | 'critical_high' {
  if (value <= 18) return 'critical_low';
  if (value <= 29) return 'warn_low';
  if (value >= 82) return 'critical_high';
  if (value >= 71) return 'warn_high';
  return 'safe';
}

export function getNextCard(
  nextTurn: number,
  flags: string[],
  seenCardIds: string[],
  lastCardId: string | null,
  rng: () => number = Math.random
): EventCard {
  // Turn 1 is always the iconic hook card
  if (nextTurn <= 1) {
    return getCardById(HOOK_CARD_ID);
  }

  // Final Crisis Wave: Turns 45..48 (the dramatic "almost won" siege!)
  const crisisStart = MAX_TURNS - FINAL_CRISIS_IDS.length + 1;
  if (nextTurn >= crisisStart && nextTurn <= MAX_TURNS) {
    const idx = nextTurn - crisisStart;
    return getCardById(FINAL_CRISIS_IDS[idx]);
  }

  const flagSet = new Set(flags);
  const seenSet = new Set(seenCardIds);

  const candidates = EVENT_CARDS.filter((card) => {
    if (card.tag === 'hook' || card.tag === 'crisis') return false;
    if (card.id === lastCardId) return false;
    if (card.requireFlag && !flagSet.has(card.requireFlag)) return false;
    if (card.excludeFlag && flagSet.has(card.excludeFlag)) return false;
    if (card.minTurn && nextTurn < card.minTurn) return false;
    if (card.maxTurn && nextTurn > card.maxTurn) return false;
    return true;
  });

  // Prefer unseen chain follow-ups first, then unseen cards
  const unseenChains = candidates.filter((c) => c.requireFlag && !seenSet.has(c.id));
  if (unseenChains.length > 0) {
    return pickWeighted(unseenChains, rng);
  }

  const unseen = candidates.filter((c) => !seenSet.has(c.id));
  if (unseen.length > 0) {
    return pickWeighted(unseen, rng);
  }

  if (candidates.length > 0) {
    return pickWeighted(candidates, rng);
  }

  // Safe fallback to routine cards
  const routines = EVENT_CARDS.filter((c) => c.tag === 'routine' && c.id !== lastCardId);
  return pickWeighted(routines.length > 0 ? routines : EVENT_CARDS, rng);
}

function pickWeighted(items: EventCard[], rng: () => number): EventCard {
  const totalWeight = items.reduce((sum, item) => sum + (item.weight ?? 1), 0);
  let target = rng() * totalWeight;
  for (const item of items) {
    target -= item.weight ?? 1;
    if (target <= 0) return item;
  }
  return items[items.length - 1];
}

export function createInitialGameState(startScreen: 'title' | 'playing' = 'title'): GameState {
  const hookCard = getCardById(HOOK_CARD_ID);
  return {
    screen: startScreen,
    turn: 1,
    maxTurns: MAX_TURNS,
    stats: getInitialStats(),
    factions: getInitialFactions(),
    stratagems: 1,
    adStrategyUsed: false,
    streak: 0,
    advisors: [],
    flags: [],
    seenCardIds: [hookCard.id],
    lastCardId: null,
    currentCard: hookCard,
    highlights: [],
    lastOutcome: null,
    snapshot: null,
    hostileTriggered: false,
  };
}

export interface StepResult {
  state: GameState;
  ended: boolean;
  endingId: EndingId | null;
  advisorJoined: boolean;
  stratagemGranted: boolean;
  pressure: SeasonalPressure;
}

export function applyChoice(
  prev: GameState,
  side: 'left' | 'right',
  rng: () => number = Math.random
): StepResult {
  if (prev.screen !== 'playing') {
    return {
      state: prev,
      ended: false,
      endingId: null,
      advisorJoined: false,
      stratagemGranted: false,
      pressure: { deltas: {}, winterHit: false, hostileFactions: [] },
    };
  }

  const card = prev.currentCard;
  const choice = side === 'left' ? card.left : card.right;
  const effect = choice.effect;
  const eraMult = getEraMultiplier(prev.turn);

  const nextStats: Stats = { ...prev.stats };
  const appliedDeltas: Partial<Record<StatKey, number>> = {};

  for (const key of STAT_KEYS) {
    const rawDelta = effect.stats[key] ?? 0;
    if (rawDelta !== 0) {
      let scaled = Math.round(rawDelta * eraMult);
      // Modest advisor protection only on heavy negative blows when 2+ advisors serve
      if (prev.advisors.length >= 2 && scaled <= -12) {
        scaled += 2;
      }
      nextStats[key] = clampStat(nextStats[key] + scaled);
      appliedDeltas[key] = scaled;
    }
  }

  const nextFactions: FactionMood = { ...prev.factions };
  let hostileTriggered = prev.hostileTriggered;
  if (effect.factions) {
    for (const fk of FACTION_KEYS) {
      const fd = effect.factions[fk] ?? 0;
      if (fd !== 0) {
        nextFactions[fk] = clampMood(prev.factions[fk] + fd);
        if (nextFactions[fk] <= -2) {
          hostileTriggered = true;
        }
      }
    }
  }

  // Apply real winter grain attrition and active hostile faction raids
  const pressure = getSeasonalPressure(prev.turn, nextFactions);
  for (const key of STAT_KEYS) {
    const pDelta = pressure.deltas[key] ?? 0;
    if (pDelta !== 0) {
      nextStats[key] = clampStat(nextStats[key] + pDelta);
      appliedDeltas[key] = (appliedDeltas[key] ?? 0) + pDelta;
    }
  }

  // Update flags
  const flagSet = new Set(prev.flags);
  effect.setFlags?.forEach((f) => flagSet.add(f));
  effect.clearFlags?.forEach((f) => flagSet.delete(f));
  const nextFlags = Array.from(flagSet);

  // Advisor and stratagem rewards
  let nextStratagems = prev.stratagems + (effect.grantStratagem ?? 0);
  let stratagemGranted = (effect.grantStratagem ?? 0) > 0;
  let advisorJoined = false;
  let nextAdvisors = [...prev.advisors];
  let advisorGained = effect.advisorTitle;

  if (effect.advisorTitle && !nextAdvisors.some((a) => a.zh === effect.advisorTitle?.zh)) {
    nextAdvisors.push(effect.advisorTitle);
    advisorJoined = true;
  }

  // Streak mechanic: 6 consecutive balanced decisions (30..70) recruit a hidden advisor
  let nextStreak = isBalancedStats(nextStats) ? prev.streak + 1 : 0;
  if (nextStreak >= STREAK_THRESHOLD) {
    nextStreak = 0;
    nextStratagems = Math.min(2, nextStratagems + 1);
    stratagemGranted = true;
    const bonusPool = [
      { zh: '常山游骑', en: 'White-Horse Scout' },
      { zh: '卧龙门客', en: 'Sleeping-Dragon Aide' },
      { zh: '江表谋士', en: 'River Tactician' },
      { zh: '汉阴隐士', en: 'Hanyin Recluse' },
    ];
    const picked = bonusPool.find((b) => !nextAdvisors.some((a) => a.zh === b.zh));
    if (picked) {
      nextAdvisors.push(picked);
      advisorJoined = true;
      if (!advisorGained) advisorGained = picked;
    }
  }

  // Keep concise highlight log (hook, chains, easter eggs, crisis)
  const nextHighlights = [...prev.highlights];
  if (
    card.tag === 'hook' ||
    card.tag === 'chain' ||
    card.tag === 'easter_egg' ||
    card.tag === 'crisis'
  ) {
    nextHighlights.push({
      turn: prev.turn,
      cardId: card.id,
      speaker: card.speaker,
      choice: choice.label,
    });
  }

  const lastOutcome = {
    side,
    stamp: choice.stamp,
    text: choice.outcomeText,
    statDeltas: appliedDeltas,
    advisorGained,
    stratagemGained: stratagemGranted,
  };

  // Check failure bounds first
  const failure = checkFailureEnding(nextStats);
  if (failure) {
    const snapshot: RunSnapshot = {
      endingId: failure,
      turnsSurvived: prev.turn,
      finalStats: nextStats,
      finalFactions: nextFactions,
      advisorsRecruited: nextAdvisors.map((a) => a.zh),
      highlights: nextHighlights.slice(-4),
      isNewBest: false,
      isNewEnding: false,
    };
    return {
      state: {
        ...prev,
        screen: 'gameover',
        stats: nextStats,
        factions: nextFactions,
        stratagems: Math.min(2, nextStratagems),
        streak: nextStreak,
        advisors: nextAdvisors,
        flags: nextFlags,
        highlights: nextHighlights,
        lastOutcome,
        snapshot,
        hostileTriggered,
      },
      ended: true,
      endingId: failure,
      advisorJoined,
      stratagemGranted,
      pressure,
    };
  }

  // Check victory after completing final turn (turn 48)
  if (prev.turn >= prev.maxTurns) {
    const victoryId = resolveVictoryEnding(nextFactions, nextStratagems);
    const snapshot: RunSnapshot = {
      endingId: victoryId,
      turnsSurvived: prev.maxTurns,
      finalStats: nextStats,
      finalFactions: nextFactions,
      advisorsRecruited: nextAdvisors.map((a) => a.zh),
      highlights: nextHighlights.slice(-4),
      isNewBest: false,
      isNewEnding: false,
    };
    return {
      state: {
        ...prev,
        screen: 'gameover',
        stats: nextStats,
        factions: nextFactions,
        stratagems: Math.min(2, nextStratagems),
        streak: nextStreak,
        advisors: nextAdvisors,
        flags: nextFlags,
        highlights: nextHighlights,
        lastOutcome,
        snapshot,
        hostileTriggered,
      },
      ended: true,
      endingId: victoryId,
      advisorJoined,
      stratagemGranted,
      pressure,
    };
  }

  // Advance to next season
  const nextTurn = prev.turn + 1;
  const nextCard = getNextCard(nextTurn, nextFlags, prev.seenCardIds, card.id, rng);
  const nextSeen = prev.seenCardIds.includes(nextCard.id)
    ? prev.seenCardIds
    : [...prev.seenCardIds, nextCard.id];

  return {
    state: {
      ...prev,
      turn: nextTurn,
      stats: nextStats,
      factions: nextFactions,
      stratagems: Math.min(2, nextStratagems),
      streak: nextStreak,
      advisors: nextAdvisors,
      flags: nextFlags,
      seenCardIds: nextSeen,
      lastCardId: card.id,
      currentCard: nextCard,
      highlights: nextHighlights,
      lastOutcome,
      hostileTriggered,
    },
    ended: false,
    endingId: null,
    advisorJoined,
    stratagemGranted,
    pressure,
  };
}

/**
 * Use one Stratagem (锦囊): gently pulls extreme stats back toward 50 and redraws the current memorial.
 */
export function useStratagem(prev: GameState, rng: () => number = Math.random): GameState {
  if (prev.screen !== 'playing' || prev.stratagems <= 0) return prev;

  const relieved: Stats = { ...prev.stats };
  for (const key of STAT_KEYS) {
    const val = relieved[key];
    if (val < 50) {
      relieved[key] = clampStat(val + Math.min(9, Math.ceil((50 - val) * 0.36)));
    } else if (val > 50) {
      relieved[key] = clampStat(val - Math.min(9, Math.ceil((val - 50) * 0.36)));
    }
  }

  // Redraw card unless we are in the final siege wave
  const crisisStart = MAX_TURNS - FINAL_CRISIS_IDS.length + 1;
  const nextCard =
    prev.turn >= crisisStart
      ? prev.currentCard
      : getNextCard(prev.turn, prev.flags, prev.seenCardIds, prev.currentCard.id, rng);

  const nextSeen = prev.seenCardIds.includes(nextCard.id)
    ? prev.seenCardIds
    : [...prev.seenCardIds, nextCard.id];

  return {
    ...prev,
    stats: relieved,
    stratagems: prev.stratagems - 1,
    currentCard: nextCard,
    lastCardId: prev.currentCard.id,
    seenCardIds: nextSeen,
  };
}

export function grantAdStratagem(prev: GameState): GameState {
  if (prev.screen !== 'playing' || prev.adStrategyUsed) return prev;
  return {
    ...prev,
    stratagems: Math.min(2, prev.stratagems + 1),
    adStrategyUsed: true,
  };
}

import { createBattleState, resolveBattleRound } from './battle';
import { EVENT_CARDS, FINAL_CRISIS_IDS, HOOK_CARD_ID } from './cards';
import { getStartingStratagem, KINGDOM_DEFS, STRATAGEM_POOL } from './catalog';
import {
  countOwnedNodes,
  createInitialMap,
  DOMINATION_THRESHOLD,
  generateDefenseWave,
  getMapIncome,
  getNodeById,
  isAttackable,
  pickEnemyMarch,
} from './map';
import {
  ActiveBoardView,
  AdvisorId,
  ApActionId,
  ArmyType,
  DefenseLaneId,
  DiplomacyActionId,
  EndingId,
  EventCard,
  FactionKey,
  FactionMood,
  GameState,
  MapNodeId,
  RunSnapshot,
  SeasonResolution,
  StatKey,
  Stats,
  StratagemId,
  TacticId,
} from './types';

export const MAX_TURNS = 48; // 208 Spring -> 219 Winter (12 years * 4 seasons)
export const INITIAL_STAT = 50;
export const STREAK_THRESHOLD = 6;
export const BALANCED_MIN = 30;
export const BALANCED_MAX = 70;
export const DIPLOMACY_COOLDOWN_TURNS = 3;
export const MAX_STRATAGEMS = 2;
export const MAX_AP_PER_SEASON = 3;

export function getDiplomacyCooldown(kingdom: FactionKey): number {
  return kingdom === 'wu' ? 2 : DIPLOMACY_COOLDOWN_TURNS;
}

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

export function getEraMultiplier(turn: number): number {
  if (turn <= 12) return 1.1;
  if (turn <= 28) return 1.25;
  return 1.4;
}

export interface SeasonalPressure {
  deltas: Partial<Record<StatKey, number>>;
  winterHit: boolean;
  springBonus: boolean;
  springArmyBonus: boolean;
  hostileFactions: FactionKey[];
}

export function getSeasonalPressure(
  turn: number,
  factions: FactionMood,
  advisorId: AdvisorId = 'quartermaster',
  kingdom: FactionKey = 'wei'
): SeasonalPressure {
  const deltas: Partial<Record<StatKey, number>> = {};
  const hostileFactions: FactionKey[] = [];
  const winterHit = turn % 4 === 0;
  const springBonus = advisorId === 'quartermaster' && turn % 4 === 1 && turn > 1;
  const springArmyBonus = kingdom === 'wei' && turn % 4 === 1 && turn > 1;

  if (winterHit) {
    const baseDrain = turn >= 24 ? -5 : -4;
    let drain = advisorId === 'elder' ? Math.ceil(baseDrain / 2) : baseDrain;
    if (kingdom === 'wu') {
      drain = Math.min(-1, drain + 1);
    }
    deltas.grain = (deltas.grain ?? 0) + drain;
  }

  if (springBonus) {
    deltas.grain = (deltas.grain ?? 0) + 3;
  }

  if (springArmyBonus) {
    deltas.army = (deltas.army ?? 0) + 2;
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

  return { deltas, winterHit, springBonus, springArmyBonus, hostileFactions };
}

export function getCardById(id: string): EventCard {
  const found = EVENT_CARDS.find((c) => c.id === id);
  return found ?? EVENT_CARDS[0];
}

export function canUseThirdChoice(card: EventCard, advisorId: AdvisorId): boolean {
  if (!card.third) return false;
  if (!card.third.requireAdvisor) return true;
  return card.third.requireAdvisor === advisorId;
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

export function resolveVictoryEnding(factions: FactionMood, stratagems: StratagemId[]): EndingId {
  const noHostile = FACTION_KEYS.every((k) => factions[k] > -2);
  if (noHostile && stratagems.length >= 1) {
    return 'victory_hermit';
  }
  return 'victory_three_kingdoms';
}

export function isBalancedStats(stats: Stats): boolean {
  return STAT_KEYS.every((k) => stats[k] >= BALANCED_MIN && stats[k] <= BALANCED_MAX);
}

export function getDangerLevel(
  value: number
): 'critical_low' | 'warn_low' | 'safe' | 'warn_high' | 'critical_high' {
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
  excludedIds: string[],
  rng: () => number = Math.random
): EventCard {
  if (nextTurn <= 1) {
    return getCardById(HOOK_CARD_ID);
  }

  const crisisStart = MAX_TURNS - FINAL_CRISIS_IDS.length + 1;
  if (nextTurn >= crisisStart && nextTurn <= MAX_TURNS) {
    const idx = nextTurn - crisisStart;
    return getCardById(FINAL_CRISIS_IDS[idx]);
  }

  const flagSet = new Set(flags);
  const seenSet = new Set(seenCardIds);
  const excludeSet = new Set(excludedIds);

  const candidates = EVENT_CARDS.filter((card) => {
    if (card.tag === 'hook' || card.tag === 'crisis') return false;
    if (excludeSet.has(card.id)) return false;
    if (card.requireFlag && !flagSet.has(card.requireFlag)) return false;
    if (card.excludeFlag && flagSet.has(card.excludeFlag)) return false;
    if (card.minTurn && nextTurn < card.minTurn) return false;
    if (card.maxTurn && nextTurn > card.maxTurn) return false;
    return true;
  });

  const unseenChains = candidates.filter((c) => c.requireFlag && !seenSet.has(c.id));
  if (unseenChains.length > 0) return pickWeighted(unseenChains, rng);

  const unseen = candidates.filter((c) => !seenSet.has(c.id));
  if (unseen.length > 0) return pickWeighted(unseen, rng);

  if (candidates.length > 0) return pickWeighted(candidates, rng);

  const routines = EVENT_CARDS.filter((c) => c.tag === 'routine' && !excludeSet.has(c.id));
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

function fillForecastQueue(
  currentTurn: number,
  currentCardId: string,
  existing: EventCard[],
  flags: string[],
  seenCardIds: string[],
  rng: () => number
): EventCard[] {
  const queue = [...existing];
  const desired = Math.min(2, Math.max(0, MAX_TURNS - currentTurn));
  while (queue.length < desired) {
    const slotTurn = currentTurn + queue.length + 1;
    const excluded = [currentCardId, ...queue.map((c) => c.id)];
    const picked = getNextCard(slotTurn, flags, seenCardIds, excluded, rng);
    queue.push(picked);
  }
  return queue.slice(0, desired);
}

function pickNextStratagem(held: StratagemId[], rng: () => number): StratagemId {
  const available = STRATAGEM_POOL.filter((id) => !held.includes(id));
  const pool = available.length > 0 ? available : STRATAGEM_POOL;
  const idx = Math.floor(rng() * pool.length);
  return pool[Math.max(0, Math.min(pool.length - 1, idx))];
}

export function computeGarrisonPool(army: number, barracksCount: number): number {
  let base = 1;
  if (army >= 82) base = 5;
  else if (army >= 65) base = 4;
  else if (army >= 45) base = 3;
  else if (army >= 25) base = 2;
  return Math.min(6, base + (barracksCount >= 1 ? 1 : 0));
}

export function getArmyGrainUpkeep(army: number, armyType: ArmyType = 'infantry'): number {
  let base = 1;
  if (army >= 82) base = 5;
  else if (army >= 65) base = 4;
  else if (army >= 45) base = 3;
  else if (army >= 25) base = 2;
  return base * (armyType === 'cavalry' ? 2 : 1);
}

export function getArmyNextThreshold(army: number): number | null {
  if (army < 25) return 25;
  if (army < 45) return 45;
  if (army < 65) return 65;
  if (army < 82) return 82;
  return null;
}

function countOwnedBarracks(nodes: GameState['mapNodes'], kingdom: FactionKey): number {
  return nodes.filter((n) => n.owner === kingdom && n.type === 'barracks').length;
}

function syncGarrisonWithArmy(
  garrisonTokens: number,
  totalGarrisonPool: number,
  defenseLanes: GameState['defenseLanes'],
  prevArmy: number,
  nextArmy: number,
  prevBarracks: number,
  nextBarracks: number
): {
  garrisonTokens: number;
  totalGarrisonPool: number;
  defenseLanes: GameState['defenseLanes'];
  tokenDelta: number;
} {
  const diff =
    computeGarrisonPool(nextArmy, nextBarracks) -
    computeGarrisonPool(prevArmy, prevBarracks);
  if (diff === 0) {
    return { garrisonTokens, totalGarrisonPool, defenseLanes, tokenDelta: 0 };
  }
  if (diff > 0) {
    return {
      garrisonTokens: garrisonTokens + diff,
      totalGarrisonPool: totalGarrisonPool + diff,
      defenseLanes,
      tokenDelta: diff,
    };
  }
  // Remove unassigned tokens first, then withdraw from the highest-defended lanes
  let toRemove = -diff;
  const nextPool = Math.max(1, totalGarrisonPool - toRemove);
  let nextTokens = garrisonTokens;
  if (nextTokens >= toRemove) {
    nextTokens -= toRemove;
    return { garrisonTokens: nextTokens, totalGarrisonPool: nextPool, defenseLanes, tokenDelta: diff };
  }
  toRemove -= nextTokens;
  nextTokens = 0;
  const nextLanes = defenseLanes.map((l) => ({ ...l }));
  while (toRemove > 0) {
    let pickIdx = -1;
    let maxDef = 0;
    for (let i = 0; i < nextLanes.length; i++) {
      if (nextLanes[i].defenders > maxDef) {
        maxDef = nextLanes[i].defenders;
        pickIdx = i;
      }
    }
    if (pickIdx === -1) break;
    nextLanes[pickIdx].defenders -= 1;
    toRemove -= 1;
  }
  return { garrisonTokens: nextTokens, totalGarrisonPool: nextPool, defenseLanes: nextLanes, tokenDelta: diff };
}

function buildSnapshot(
  prev: GameState,
  endingId: EndingId,
  turnsSurvived: number,
  finalStats: Stats,
  finalFactions: FactionMood,
  advisors: { zh: string; en: string }[],
  highlights: GameState['highlights']
): RunSnapshot {
  return {
    endingId,
    turnsSurvived,
    kingdom: prev.kingdom,
    advisorId: prev.advisorId,
    finalStats,
    finalFactions,
    advisorsRecruited: advisors.map((a) => a.zh),
    highlights: highlights.slice(-4),
    isNewBest: false,
    isNewEnding: false,
  };
}

export function createInitialGameState(
  startScreen: 'title' | 'playing' = 'title',
  advisorId: AdvisorId = 'tactician',
  kingdom: FactionKey = 'wei',
  rng: () => number = Math.random
): GameState {
  const hookCard = getCardById(HOOK_CARD_ID);
  const upcomingCards = fillForecastQueue(1, hookCard.id, [], [], [hookCard.id], rng);
  const kDef = KINGDOM_DEFS[kingdom];
  const mapNodes = createInitialMap(kingdom);
  const income = getMapIncome(mapNodes, kingdom);
  const defenseLanes = generateDefenseWave(1, kingdom, kDef.initialFactions, income.passCount, rng);
  const march = pickEnemyMarch(mapNodes, kingdom, 1, rng);
  const pool = computeGarrisonPool(
    kDef.initialStats.army,
    mapNodes.filter((n) => n.owner === kingdom && n.type === 'barracks').length
  );

  return {
    screen: startScreen,
    turn: 1,
    maxTurns: MAX_TURNS,
    kingdom,
    advisorId,
    stats: { ...kDef.initialStats },
    factions: { ...kDef.initialFactions },
    stratagems: [getStartingStratagem(advisorId)],
    activeBuff: null,
    diplomacyCooldown: 0,
    adStrategyUsed: false,
    streak: 0,
    advisors: [],
    flags: [],
    seenCardIds: [hookCard.id],
    lastCardId: null,
    currentCard: hookCard,
    upcomingCards,
    highlights: [],
    lastOutcome: null,
    snapshot: null,
    hostileTriggered: false,
    boardView: 'map',
    ap: MAX_AP_PER_SEASON,
    maxAp: MAX_AP_PER_SEASON,
    edictResolvedThisTurn: false,
    edictOpen: false,
    mapNodes,
    selectedNodeId: 'guchang',
    defenseLanes,
    garrisonTokens: pool,
    totalGarrisonPool: pool,
    scouted: false,
    battle: null,
    armyType: 'infantry',
    enemyMarchFrom: march?.from ?? null,
    enemyMarchTo: march?.to ?? null,
    lastResolution: null,
  };
}

export function setArmyType(prev: GameState, armyType: ArmyType): GameState {
  if (prev.armyType === armyType) return prev;
  return { ...prev, armyType };
}

export interface StepResult {
  state: GameState;
  ended: boolean;
  endingId: EndingId | null;
  advisorJoined: boolean;
  stratagemGranted: StratagemId | null;
  pressure: SeasonalPressure;
  buffTriggered: boolean;
}

/**
 * Resolves the current season's Memorial Edict card.
 * In the unified command loop, this marks `edictResolvedThisTurn = true` and stays in the
 * current season so the player can finish allocating AP & Garrison Tokens before ending the season.
 */
export function applyChoice(
  prev: GameState,
  side: 'left' | 'right' | 'third',
  rng: () => number = Math.random
): StepResult {
  if (prev.screen !== 'playing') {
    return {
      state: prev,
      ended: false,
      endingId: null,
      advisorJoined: false,
      stratagemGranted: null,
      pressure: { deltas: {}, winterHit: false, springBonus: false, springArmyBonus: false, hostileFactions: [] },
      buffTriggered: false,
    };
  }

  const card = prev.currentCard;
  const choice =
    side === 'third' && card.third && canUseThirdChoice(card, prev.advisorId)
      ? card.third
      : side === 'right'
        ? card.right
        : card.left;
  const effect = choice.effect;
  const eraMult = getEraMultiplier(prev.turn);

  const nextStats: Stats = { ...prev.stats };
  const appliedDeltas: Partial<Record<StatKey, number>> = {};
  let buffTriggered = false;
  let arrowInvertedOnce = false;

  for (const key of STAT_KEYS) {
    const rawDelta = effect.stats[key] ?? 0;
    if (rawDelta !== 0) {
      let scaled = Math.round(rawDelta * eraMult);

      if (prev.advisorId === 'tactician' && key === 'fame') {
        scaled = Math.round(scaled * 1.15);
      } else if (prev.advisorId === 'elder' && key === 'people' && scaled > 0) {
        scaled += 2;
      }

      if (prev.kingdom === 'shu' && (key === 'people' || key === 'fame') && scaled > 0) {
        scaled += 2;
      } else if (prev.kingdom === 'wei' && key === 'people' && scaled < 0) {
        scaled -= 1;
      }

      if (prev.advisors.length >= 2 && scaled <= -12) {
        scaled += 2;
      }

      if (prev.activeBuff?.id === 'empty_fort' && (key === 'army' || key === 'fame') && scaled < 0) {
        scaled = 0;
        buffTriggered = true;
      }
      if (
        prev.activeBuff?.id === 'borrow_arrows' &&
        !arrowInvertedOnce &&
        (key === 'army' || key === 'grain') &&
        scaled < 0
      ) {
        scaled = Math.abs(scaled);
        arrowInvertedOnce = true;
        buffTriggered = true;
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

  const flagSet = new Set(prev.flags);
  effect.setFlags?.forEach((f) => flagSet.add(f));
  effect.clearFlags?.forEach((f) => flagSet.delete(f));
  const nextFlags = Array.from(flagSet);

  let nextStratagems = [...prev.stratagems];
  let stratagemGranted: StratagemId | null = null;
  if (effect.grantStratagem && nextStratagems.length < MAX_STRATAGEMS) {
    nextStratagems.push(effect.grantStratagem);
    stratagemGranted = effect.grantStratagem;
  }

  let advisorJoined = false;
  let nextAdvisors = [...prev.advisors];
  let advisorGained = effect.advisorTitle;

  if (effect.advisorTitle && !nextAdvisors.some((a) => a.zh === effect.advisorTitle?.zh)) {
    nextAdvisors.push(effect.advisorTitle);
    advisorJoined = true;
  }

  let nextStreak = isBalancedStats(nextStats) ? prev.streak + 1 : 0;
  if (nextStreak >= STREAK_THRESHOLD) {
    nextStreak = 0;
    if (nextStratagems.length < MAX_STRATAGEMS) {
      const gained = pickNextStratagem(nextStratagems, rng);
      nextStratagems.push(gained);
      stratagemGranted = gained;
    }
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

  const nextHighlights = [...prev.highlights];
  if (
    side === 'third' ||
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
    stratagemGained: stratagemGranted ?? undefined,
  };

  const emptyPressure: SeasonalPressure = {
    deltas: {},
    winterHit: false,
    springBonus: false,
    springArmyBonus: false,
    hostileFactions: [],
  };

  const failure = checkFailureEnding(nextStats);
  if (failure) {
    const snapshot = buildSnapshot(
      prev,
      failure,
      prev.turn,
      nextStats,
      nextFactions,
      nextAdvisors,
      nextHighlights
    );
    return {
      state: {
        ...prev,
        screen: 'gameover',
        edictOpen: false,
        stats: nextStats,
        factions: nextFactions,
        stratagems: nextStratagems,
        activeBuff: null,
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
      pressure: emptyPressure,
      buffTriggered,
    };
  }

  const barracksCount = countOwnedBarracks(prev.mapNodes, prev.kingdom);
  const syncedGarrison = syncGarrisonWithArmy(
    prev.garrisonTokens,
    prev.totalGarrisonPool,
    prev.defenseLanes,
    prev.stats.army,
    nextStats.army,
    barracksCount,
    barracksCount
  );

  return {
    state: {
      ...prev,
      edictOpen: false,
      edictResolvedThisTurn: true,
      stats: nextStats,
      factions: nextFactions,
      stratagems: nextStratagems,
      activeBuff: null,
      streak: nextStreak,
      advisors: nextAdvisors,
      flags: nextFlags,
      highlights: nextHighlights,
      lastOutcome,
      hostileTriggered,
      garrisonTokens: syncedGarrison.garrisonTokens,
      totalGarrisonPool: syncedGarrison.totalGarrisonPool,
      defenseLanes: syncedGarrison.defenseLanes,
    },
    ended: false,
    endingId: null,
    advisorJoined,
    stratagemGranted,
    pressure: emptyPressure,
    buffTriggered,
  };
}

// =========================================================================
// Unified 4-System Actions: Map, Defense Tokens, AP Tallies, Battle Duels
// =========================================================================

export function setBoardView(prev: GameState, view: ActiveBoardView): GameState {
  return { ...prev, boardView: view };
}

export function selectMapNode(prev: GameState, nodeId: MapNodeId): GameState {
  return { ...prev, selectedNodeId: nodeId };
}

export function assignGarrisonToken(prev: GameState, laneId: DefenseLaneId): GameState {
  if (prev.screen !== 'playing' || prev.garrisonTokens <= 0) return prev;
  const target = prev.defenseLanes.find((l) => l.id === laneId);
  if (!target || target.defenders >= 3) return prev;

  return {
    ...prev,
    garrisonTokens: prev.garrisonTokens - 1,
    defenseLanes: prev.defenseLanes.map((l) =>
      l.id === laneId ? { ...l, defenders: l.defenders + 1 } : l
    ),
  };
}

export function unassignGarrisonToken(prev: GameState, laneId: DefenseLaneId): GameState {
  if (prev.screen !== 'playing') return prev;
  const target = prev.defenseLanes.find((l) => l.id === laneId);
  if (!target || target.defenders <= 0) return prev;

  return {
    ...prev,
    garrisonTokens: prev.garrisonTokens + 1,
    defenseLanes: prev.defenseLanes.map((l) =>
      l.id === laneId ? { ...l, defenders: l.defenders - 1 } : l
    ),
  };
}

export function applyApAction(
  prev: GameState,
  action: ApActionId
): {
  state: GameState;
  deltas: Partial<Record<StatKey, number>>;
  ended: boolean;
  endingId: EndingId | null;
  toastZh: string;
  toastEn: string;
} {
  if (prev.screen !== 'playing' || prev.ap <= 0) {
    return { state: prev, deltas: {}, ended: false, endingId: null, toastZh: '', toastEn: '' };
  }

  const nextStats: Stats = { ...prev.stats };
  const nextFactions: FactionMood = { ...prev.factions };
  const deltas: Partial<Record<StatKey, number>> = {};
  const grainOwned = prev.mapNodes.filter((n) => n.owner === prev.kingdom && n.type === 'grain').length;
  const barracksOwned = prev.mapNodes.filter((n) => n.owner === prev.kingdom && n.type === 'barracks').length;

  let nextTokens = prev.garrisonTokens;
  let nextPool = prev.totalGarrisonPool;
  let nextScouted = prev.scouted;
  let nextBoardView = prev.boardView;
  let toastZh = '';
  let toastEn = '';

  if (action === 'farm') {
    const g = 5 + grainOwned * 2 + (prev.advisorId === 'quartermaster' ? 2 : 0);
    const p = 3 + (prev.kingdom === 'shu' ? 2 : 0);
    nextStats.grain = clampStat(nextStats.grain + g);
    nextStats.people = clampStat(nextStats.people + p);
    deltas.grain = g;
    deltas.people = p;
    toastZh = `屯田开仓：粮草+${g}，民心+${p}`;
    toastEn = `Farmed: Grain +${g}, People +${p}`;
  } else if (action === 'drill') {
    const a = 8 + barracksOwned * 2 + (prev.kingdom === 'wei' ? 2 : 0);
    const g = -5;
    const p = prev.kingdom === 'wei' ? -6 : prev.advisorId === 'elder' ? -4 : -5;
    nextStats.army = clampStat(nextStats.army + a);
    nextStats.grain = clampStat(nextStats.grain + g);
    nextStats.people = clampStat(nextStats.people + p);
    deltas.army = a;
    deltas.grain = g;
    deltas.people = p;
    const synced = syncGarrisonWithArmy(
      nextTokens,
      nextPool,
      prev.defenseLanes,
      prev.stats.army,
      nextStats.army,
      barracksOwned,
      barracksOwned
    );
    nextTokens = synced.garrisonTokens + 1;
    nextPool = synced.totalGarrisonPool + 1;
    nextBoardView = 'defense';
    const upkeepNow = getArmyGrainUpkeep(nextStats.army);
    const tierNoteZh = synced.tokenDelta > 0 ? `（升档再+${synced.tokenDelta}符）` : '';
    const tierNoteEn = synced.tokenDelta > 0 ? ` (+${synced.tokenDelta} tier)` : '';
    toastZh = `征兵整军：兵力+${a}，粮${g}，民心${p}，兵符+${1 + synced.tokenDelta}${tierNoteZh} · 军耗-${upkeepNow}粮/季`;
    toastEn = `Drafted: Army +${a}, Grain ${g}, People ${p}, +${1 + synced.tokenDelta} tok${tierNoteEn} · -${upkeepNow}G/t`;
  } else if (action === 'scout') {
    const f = 3;
    nextStats.fame = clampStat(nextStats.fame + f);
    deltas.fame = f;
    nextScouted = true;
    nextBoardView = 'defense';
    toastZh = '细作回禀：敌军阵型与下次交锋意图已明';
    toastEn = 'Scouted: Enemy lanes & battle intent revealed';
  } else {
    // envoy
    const cost = prev.kingdom === 'wu' ? -4 : -6;
    nextStats.grain = clampStat(nextStats.grain + cost);
    deltas.grain = cost;
    const lowest = [...FACTION_KEYS].sort((a, b) => nextFactions[a] - nextFactions[b])[0];
    nextFactions[lowest] = clampMood(nextFactions[lowest] + 1);
    const fameGain = prev.kingdom === 'shu' ? 5 : 3;
    nextStats.fame = clampStat(nextStats.fame + fameGain);
    deltas.fame = fameGain;
    toastZh = `遣使通好：${lowest === 'wei' ? '曹魏' : lowest === 'shu' ? '蜀汉' : '东吴'}态度+1`;
    toastEn = `Envoy sent: ${lowest.toUpperCase()} mood +1`;
  }

  const failure = checkFailureEnding(nextStats);
  if (failure) {
    const snapshot = buildSnapshot(
      prev,
      failure,
      prev.turn,
      nextStats,
      nextFactions,
      prev.advisors,
      prev.highlights
    );
    return {
      state: {
        ...prev,
        screen: 'gameover',
        ap: prev.ap - 1,
        stats: nextStats,
        factions: nextFactions,
        snapshot,
      },
      deltas,
      ended: true,
      endingId: failure,
      toastZh,
      toastEn,
    };
  }

  return {
    state: {
      ...prev,
      ap: prev.ap - 1,
      stats: nextStats,
      factions: nextFactions,
      garrisonTokens: nextTokens,
      totalGarrisonPool: nextPool,
      scouted: nextScouted,
      boardView: nextBoardView,
    },
    deltas,
    ended: false,
    endingId: null,
    toastZh,
    toastEn,
  };
}

export function launchBattleOnNode(
  prev: GameState,
  targetNodeId: MapNodeId,
  rng: () => number = Math.random,
  isDefensiveSiege = false
): { state: GameState; started: boolean } {
  if (prev.screen !== 'playing' || prev.battle || prev.ap <= 0) {
    return { state: prev, started: false };
  }
  if (!isDefensiveSiege && !isAttackable(prev.mapNodes, prev.kingdom, targetNodeId)) {
    return { state: prev, started: false };
  }
  const node = getNodeById(prev.mapNodes, targetNodeId);
  const battle = createBattleState(
    node,
    prev.stats.army,
    prev.scouted,
    isDefensiveSiege,
    prev.turn,
    rng,
    prev.armyType
  );
  return {
    state: {
      ...prev,
      ap: prev.ap - 1,
      selectedNodeId: targetNodeId,
      battle,
    },
    started: true,
  };
}

function finalizeBattleOutcome(
  prev: GameState,
  rawBattle: NonNullable<GameState['battle']>,
  nextStratagems: StratagemId[] = prev.stratagems
): {
  state: GameState;
  ended: boolean;
  endingId: EndingId | null;
  capturedNode: boolean;
} {
  let nextBattle = rawBattle;
  let nextNodes = prev.mapNodes;
  const nextStats: Stats = { ...prev.stats };
  const nextFactions: FactionMood = { ...prev.factions };
  let capturedNode = false;
  const defenseScale = nextBattle.isDefensiveSiege ? 0.6 : 1;

  if (nextBattle.result === 'won') {
    capturedNode = !nextBattle.isDefensiveSiege;
    const hpLostRatio =
      (nextBattle.playerMaxHp - nextBattle.playerHp) / Math.max(1, nextBattle.playerMaxHp);
    const baseArmyLost = Math.max(12, Math.min(20, Math.round(10 + hpLostRatio * 12)));
    const armyLost = Math.max(1, Math.round(baseArmyLost * defenseScale));
    const targetNode = getNodeById(prev.mapNodes, nextBattle.targetNodeId);
    const enemyGarrisonLost = capturedNode ? targetNode.garrison : Math.min(targetNode.garrison, 1);
    if (capturedNode) {
      // Occupying force starts battered (garrison 1) after heavy mutual siege casualties
      nextNodes = prev.mapNodes.map((n) =>
        n.id === nextBattle.targetNodeId
          ? { ...n, owner: prev.kingdom, garrison: 1 }
          : n
      );
      nextStats.grain = clampStat(nextStats.grain + 6);
      nextFactions[nextBattle.enemyFaction] = clampMood(nextFactions[nextBattle.enemyFaction] - 1);
    }
    nextStats.fame = clampStat(nextStats.fame + 7);
    nextStats.army = clampStat(nextStats.army - armyLost);
    nextBattle = {
      ...nextBattle,
      armyLost,
      enemyGarrisonLost,
      grainDelta: capturedNode ? 6 : 0,
      fameDelta: 7,
      capturedNode,
    };
  } else if (nextBattle.result === 'lost') {
    const armyLost = Math.max(1, Math.round(20 * defenseScale));
    const dmgRatio =
      (nextBattle.enemyMaxHp - nextBattle.enemyHp) / Math.max(1, nextBattle.enemyMaxHp);
    const targetNode = getNodeById(prev.mapNodes, nextBattle.targetNodeId);
    const rawEnemyLoss = dmgRatio >= 0.6 ? 2 : dmgRatio >= 0.25 ? 1 : 0;
    const nextGarrison = Math.max(1, targetNode.garrison - rawEnemyLoss);
    const enemyGarrisonLost = targetNode.garrison - nextGarrison;
    if (enemyGarrisonLost > 0) {
      nextNodes = prev.mapNodes.map((n) =>
        n.id === nextBattle.targetNodeId ? { ...n, garrison: nextGarrison } : n
      );
    }
    nextStats.army = clampStat(nextStats.army - armyLost);
    nextStats.fame = clampStat(nextStats.fame - 8);
    nextBattle = {
      ...nextBattle,
      armyLost,
      enemyGarrisonLost,
      grainDelta: 0,
      fameDelta: -8,
      capturedNode: false,
    };
  }

  // Check unification victory (7+ of 9 territories)
  const ownedCount = countOwnedNodes(nextNodes, prev.kingdom);
  if (capturedNode && ownedCount >= DOMINATION_THRESHOLD) {
    const snapshot = buildSnapshot(
      prev,
      'victory_three_kingdoms',
      prev.turn,
      nextStats,
      nextFactions,
      prev.advisors,
      prev.highlights
    );
    return {
      state: {
        ...prev,
        screen: 'gameover',
        mapNodes: nextNodes,
        stats: nextStats,
        factions: nextFactions,
        stratagems: nextStratagems,
        battle: nextBattle,
        snapshot,
      },
      ended: true,
      endingId: 'victory_three_kingdoms',
      capturedNode,
    };
  }

  const failure = checkFailureEnding(nextStats);
  if (failure) {
    const snapshot = buildSnapshot(
      prev,
      failure,
      prev.turn,
      nextStats,
      nextFactions,
      prev.advisors,
      prev.highlights
    );
    return {
      state: {
        ...prev,
        screen: 'gameover',
        mapNodes: nextNodes,
        stats: nextStats,
        factions: nextFactions,
        stratagems: nextStratagems,
        battle: nextBattle,
        snapshot,
      },
      ended: true,
      endingId: failure,
      capturedNode,
    };
  }

  const prevBarracks = countOwnedBarracks(prev.mapNodes, prev.kingdom);
  const nextBarracks = countOwnedBarracks(nextNodes, prev.kingdom);
  const syncedGarrison = syncGarrisonWithArmy(
    prev.garrisonTokens,
    prev.totalGarrisonPool,
    prev.defenseLanes,
    prev.stats.army,
    nextStats.army,
    prevBarracks,
    nextBarracks
  );

  return {
    state: {
      ...prev,
      mapNodes: nextNodes,
      stats: nextStats,
      factions: nextFactions,
      stratagems: nextStratagems,
      battle: nextBattle,
      garrisonTokens: syncedGarrison.garrisonTokens,
      totalGarrisonPool: syncedGarrison.totalGarrisonPool,
      defenseLanes: syncedGarrison.defenseLanes,
    },
    ended: false,
    endingId: null,
    capturedNode,
  };
}

export function useBattleStratagem(
  prev: GameState,
  stratagemIndex = 0
): {
  state: GameState;
  usedId: StratagemId | null;
  ended: boolean;
  endingId: EndingId | null;
  capturedNode: boolean;
} {
  if (
    prev.screen !== 'playing' ||
    !prev.battle ||
    prev.battle.result !== 'ongoing' ||
    prev.battle.isDefensiveSiege ||
    prev.stratagems.length === 0
  ) {
    return { state: prev, usedId: null, ended: false, endingId: null, capturedNode: false };
  }

  const safeIdx = Math.max(0, Math.min(prev.stratagems.length - 1, stratagemIndex));
  const usedId = prev.stratagems[safeIdx];
  const nextStratagems = prev.stratagems.filter((_, i) => i !== safeIdx);

  let enemyHp = prev.battle.enemyHp;
  let playerHp = prev.battle.playerHp;
  let enemyIntent = prev.battle.enemyIntent;

  switch (usedId) {
    case 'empty_fort':
      enemyHp = Math.max(0, enemyHp - 18);
      playerHp = Math.min(prev.battle.playerMaxHp, playerHp + 16);
      break;
    case 'borrow_arrows':
      enemyHp = Math.max(0, enemyHp - 28);
      playerHp = Math.min(prev.battle.playerMaxHp, playerHp + 10);
      break;
    case 'hidden_passage':
      enemyHp = Math.max(0, enemyHp - 34);
      break;
    case 'chain_plot':
      enemyHp = Math.max(0, enemyHp - 22);
      enemyIntent = 'infantry';
      break;
  }

  const nextBattle: NonNullable<GameState['battle']> = {
    ...prev.battle,
    enemyHp,
    playerHp,
    enemyIntent,
    scoutRevealed: true,
    skillsUsed: (prev.battle.skillsUsed ?? 0) + 1,
    result: enemyHp <= 0 ? 'won' : 'ongoing',
  };

  const finalized = finalizeBattleOutcome(prev, nextBattle, nextStratagems);
  return { ...finalized, usedId };
}

export function playBattleRoundAction(
  prev: GameState,
  tactic: TacticId,
  perfectTiming: boolean,
  rng: () => number = Math.random
): {
  state: GameState;
  ended: boolean;
  endingId: EndingId | null;
  capturedNode: boolean;
} {
  if (!prev.battle || prev.battle.result !== 'ongoing') {
    return { state: prev, ended: false, endingId: null, capturedNode: false };
  }

  const nextBattle = resolveBattleRound(prev.battle, tactic, perfectTiming, rng);
  return finalizeBattleOutcome(prev, nextBattle);
}

export function retreatBattle(prev: GameState): GameState {
  if (!prev.battle || prev.battle.result !== 'ongoing') return prev;
  const defenseScale = prev.battle.isDefensiveSiege ? 0.6 : 1;
  const nextStats = { ...prev.stats };
  let nextNodes = prev.mapNodes;
  const hpLostRatio =
    (prev.battle.playerMaxHp - prev.battle.playerHp) / Math.max(1, prev.battle.playerMaxHp);
  const rawRetreatLoss = Math.max(6, Math.min(14, Math.round(5 + hpLostRatio * 10)));
  const retreatLoss = Math.max(1, Math.round(rawRetreatLoss * defenseScale));
  nextStats.army = clampStat(nextStats.army - retreatLoss);

  const dmgRatio =
    (prev.battle.enemyMaxHp - prev.battle.enemyHp) / Math.max(1, prev.battle.enemyMaxHp);
  const rawEnemyLoss = dmgRatio >= 0.6 ? 2 : dmgRatio >= 0.25 ? 1 : 0;
  let enemyGarrisonLost = 0;
  if (rawEnemyLoss > 0) {
    const targetNode = getNodeById(prev.mapNodes, prev.battle.targetNodeId);
    const nextGarrison = Math.max(1, targetNode.garrison - rawEnemyLoss);
    enemyGarrisonLost = targetNode.garrison - nextGarrison;
    if (enemyGarrisonLost > 0) {
      nextNodes = prev.mapNodes.map((n) =>
        n.id === prev.battle!.targetNodeId ? { ...n, garrison: nextGarrison } : n
      );
    }
  }

  const nextBattle: NonNullable<GameState['battle']> = {
    ...prev.battle,
    result: 'retreated',
    armyLost: retreatLoss,
    enemyGarrisonLost,
    grainDelta: 0,
    fameDelta: 0,
    capturedNode: false,
  };

  const failure = checkFailureEnding(nextStats);
  if (failure) {
    const snapshot = buildSnapshot(
      prev,
      failure,
      prev.turn,
      nextStats,
      prev.factions,
      prev.advisors,
      prev.highlights
    );
    return {
      ...prev,
      screen: 'gameover',
      mapNodes: nextNodes,
      stats: nextStats,
      battle: nextBattle,
      snapshot,
    };
  }

  const barracksCount = countOwnedBarracks(nextNodes, prev.kingdom);
  const syncedGarrison = syncGarrisonWithArmy(
    prev.garrisonTokens,
    prev.totalGarrisonPool,
    prev.defenseLanes,
    prev.stats.army,
    nextStats.army,
    barracksCount,
    barracksCount
  );
  return {
    ...prev,
    mapNodes: nextNodes,
    stats: nextStats,
    battle: nextBattle,
    garrisonTokens: syncedGarrison.garrisonTokens,
    totalGarrisonPool: syncedGarrison.totalGarrisonPool,
    defenseLanes: syncedGarrison.defenseLanes,
  };
}

export function closeBattle(prev: GameState): GameState {
  if (!prev.battle) return prev;
  // If called directly while battle is still ongoing, apply retreat attrition before closing
  if (prev.battle.result === 'ongoing') {
    const retreated = retreatBattle(prev);
    return { ...retreated, battle: null };
  }
  return { ...prev, battle: null };
}

export function endSeason(
  prev: GameState,
  rng: () => number = Math.random
): {
  state: GameState;
  ended: boolean;
  endingId: EndingId | null;
  resolution: SeasonResolution;
  deltas: Partial<Record<StatKey, number>>;
} {
  const nextStats: Stats = { ...prev.stats };
  const deltas: Partial<Record<StatKey, number>> = {};

  // 1. Resolve 3-lane city defense!
  let heldLanes = 0;
  let heldThreat = 0;
  let breachedLanes = 0;
  let breachedGap = 0;
  const resolvedLanes = prev.defenseLanes.map((lane) => {
    if (lane.threat <= 0) {
      return { ...lane, lastResult: 'calm' as const };
    }
    if (lane.defenders >= lane.threat) {
      heldLanes += 1;
      heldThreat += lane.threat;
      return { ...lane, lastResult: 'held' as const };
    }
    breachedLanes += 1;
    breachedGap += lane.threat - lane.defenders;
    return { ...lane, lastResult: 'breached' as const };
  });

  // Defending behind city walls mitigates troop losses (held gates ~50% less, breached gaps ~40% less, Pass cuts 1 more)
  const prevPassCount = prev.mapNodes.filter(
    (n) => n.owner === prev.kingdom && n.type === 'pass'
  ).length;
  const heldLoss = heldThreat > 0 ? Math.max(1, heldThreat - Math.min(1, prevPassCount)) : 0;
  const breachedLoss = breachedGap * 3;
  const defenseArmyLoss = heldLoss + breachedLoss;
  if (defenseArmyLoss > 0) {
    deltas.army = (deltas.army ?? 0) - defenseArmyLoss;
  }
  const breachedGrainLoss = breachedGap > 0 ? breachedGap * 4 : 0;
  const breachedPeopleLoss = breachedGap > 0 ? breachedGap * 3 : 0;
  const heldFameGain = breachedGap <= 0 && heldLanes >= 2 ? 2 : 0;
  if (breachedGap > 0) {
    deltas.grain = (deltas.grain ?? 0) - breachedGrainLoss;
    deltas.people = (deltas.people ?? 0) - breachedPeopleLoss;
  } else if (heldFameGain > 0) {
    deltas.fame = (deltas.fame ?? 0) + heldFameGain;
  }

  // Mutual defense attrition: holding gates weakens the marching enemy city's garrison
  let nextMapNodes = prev.mapNodes;
  let enemyGarrisonLost = 0;
  let enemyMarchFromName: { zh: string; en: string } | null = null;
  if (prev.enemyMarchFrom) {
    const attackerNode = getNodeById(nextMapNodes, prev.enemyMarchFrom);
    enemyMarchFromName = attackerNode.name;
    if (heldLanes > 0 && attackerNode.owner !== prev.kingdom && attackerNode.garrison > 1) {
      enemyGarrisonLost = 1;
      nextMapNodes = nextMapNodes.map((n) =>
        n.id === attackerNode.id ? { ...n, garrison: Math.max(1, n.garrison - 1) } : n
      );
    }
  }

  // Active enemy counter-attack: heavy breaches allow rivals to recapture an outer city!
  let lostCityName: { zh: string; en: string } | null = null;
  if (breachedGap >= 3 && prev.enemyMarchFrom && prev.enemyMarchTo) {
    const targetNode = getNodeById(nextMapNodes, prev.enemyMarchTo);
    const attackerNode = getNodeById(nextMapNodes, prev.enemyMarchFrom);
    if (
      targetNode.owner === prev.kingdom &&
      !targetNode.isCapital &&
      attackerNode.owner !== prev.kingdom
    ) {
      lostCityName = targetNode.name;
      nextMapNodes = nextMapNodes.map((n) =>
        n.id === targetNode.id ? { ...n, owner: attackerNode.owner, garrison: 2 } : n
      );
    }
  }

  // Every Winter, rival warlords reinforce border garrisons (up to 4)
  if (prev.turn % 4 === 0) {
    nextMapNodes = nextMapNodes.map((n) =>
      n.owner !== prev.kingdom && n.garrison < 4 ? { ...n, garrison: n.garrison + 1 } : n
    );
  }

  // 2. Map Territory supply income
  const income = getMapIncome(nextMapNodes, prev.kingdom);
  if (income.grain > 0) deltas.grain = (deltas.grain ?? 0) + income.grain;
  if (income.army > 0) deltas.army = (deltas.army ?? 0) + income.army;
  if (income.fame > 0) deltas.fame = (deltas.fame ?? 0) + income.fame;

  // 3. Army grain upkeep (cavalry consumes 2x grain) & seasonal attrition / hostile raids
  const armyUpkeep = getArmyGrainUpkeep(prev.stats.army, prev.armyType);
  deltas.grain = (deltas.grain ?? 0) - armyUpkeep;

  const pressure = getSeasonalPressure(prev.turn, prev.factions, prev.advisorId, prev.kingdom);
  for (const key of STAT_KEYS) {
    const pDelta = pressure.deltas[key] ?? 0;
    if (pDelta !== 0) deltas[key] = (deltas[key] ?? 0) + pDelta;
  }

  for (const key of STAT_KEYS) {
    const d = deltas[key] ?? 0;
    if (d !== 0) nextStats[key] = clampStat(nextStats[key] + d);
  }

  const winterDrain = pressure.winterHit ? (pressure.deltas.grain ?? 0) : 0;
  const cavTagZh = prev.armyType === 'cavalry' ? '(骑×2)' : '';
  const cavTagEn = prev.armyType === 'cavalry' ? '(Cav×2)' : '';
  const lostZh = lostCityName ? ` · ${lostCityName.zh}失守!` : '';
  const lostEn = lostCityName ? ` · Lost ${lostCityName.en}!` : '';
  const defLossZh = defenseArmyLoss > 0 ? ` 折兵-${defenseArmyLoss}(墙减)` : '';
  const defLossEn = defenseArmyLoss > 0 ? ` -${defenseArmyLoss}A(wall)` : '';
  const winterZh = winterDrain < 0 ? ` 冬荒${winterDrain}粮` : '';
  const winterEn = winterDrain < 0 ? ` Winter${winterDrain}G` : '';
  const resolution: SeasonResolution = {
    turn: prev.turn,
    heldLanes,
    breachedLanes,
    incomeGrain: income.grain,
    incomeArmy: income.army,
    incomeFame: income.fame,
    armyUpkeep,
    winterDrain,
    lanes: resolvedLanes,
    armyType: prev.armyType,
    defenseArmyLoss,
    enemyGarrisonLost,
    enemyMarchFromName,
    lostCityName,
    breachedGrainLoss,
    breachedPeopleLoss,
    heldFameGain,
    passMitigated: heldThreat > 0 && prevPassCount >= 1,
    totalDeltas: { ...deltas },
    summary: {
      zh:
        breachedLanes > 0
          ? `守住${heldLanes}门，破城${breachedLanes}处${lostZh}${defLossZh} · 补+${income.grain}粮 军耗-${armyUpkeep}粮${cavTagZh}${winterZh}`
          : `全线守稳(${heldLanes}门)${defLossZh} · 补+${income.grain}粮 军耗-${armyUpkeep}粮${cavTagZh}${winterZh}`,
      en:
        breachedLanes > 0
          ? `Held ${heldLanes}, ${breachedLanes} breached${lostEn}${defLossEn} · +${income.grain}G -${armyUpkeep}G${cavTagEn}${winterEn}`
          : `All ${heldLanes} gates held${defLossEn} · +${income.grain}G -${armyUpkeep}G${cavTagEn}${winterEn}`,
    },
  };

  // Check failure
  const failure = checkFailureEnding(nextStats);
  if (failure) {
    const snapshot = buildSnapshot(
      prev,
      failure,
      prev.turn,
      nextStats,
      prev.factions,
      prev.advisors,
      prev.highlights
    );
    return {
      state: {
        ...prev,
        screen: 'gameover',
        stats: nextStats,
        defenseLanes: resolvedLanes,
        lastResolution: resolution,
        snapshot,
      },
      ended: true,
      endingId: failure,
      resolution,
      deltas,
    };
  }

  // Check time victory (48 seasons)
  if (prev.turn >= prev.maxTurns) {
    const victoryId = resolveVictoryEnding(prev.factions, prev.stratagems);
    const snapshot = buildSnapshot(
      prev,
      victoryId,
      prev.maxTurns,
      nextStats,
      prev.factions,
      prev.advisors,
      prev.highlights
    );
    return {
      state: {
        ...prev,
        screen: 'gameover',
        stats: nextStats,
        defenseLanes: resolvedLanes,
        lastResolution: resolution,
        snapshot,
      },
      ended: true,
      endingId: victoryId,
      resolution,
      deltas,
    };
  }

  // Advance to next season
  const nextTurn = prev.turn + 1;
  const remainingQueue = prev.upcomingCards.slice(1);
  const nextCard =
    prev.upcomingCards[0] ?? getNextCard(nextTurn, prev.flags, prev.seenCardIds, [prev.currentCard.id], rng);
  const nextSeen = prev.seenCardIds.includes(nextCard.id)
    ? prev.seenCardIds
    : [...prev.seenCardIds, nextCard.id];
  const refilledQueue = fillForecastQueue(
    nextTurn,
    nextCard.id,
    remainingQueue,
    prev.flags,
    nextSeen,
    rng
  );

  const barracksOwned = nextMapNodes.filter(
    (n) => n.owner === prev.kingdom && n.type === 'barracks'
  ).length;
  const nextPool = computeGarrisonPool(nextStats.army, barracksOwned);
  const nextDefense = generateDefenseWave(nextTurn, prev.kingdom, prev.factions, income.passCount, rng);
  const march = pickEnemyMarch(nextMapNodes, prev.kingdom, nextTurn, rng);

  return {
    state: {
      ...prev,
      turn: nextTurn,
      stats: nextStats,
      mapNodes: nextMapNodes,
      ap: MAX_AP_PER_SEASON,
      edictResolvedThisTurn: false,
      edictOpen: false,
      scouted: false,
      diplomacyCooldown: Math.max(0, prev.diplomacyCooldown - 1),
      seenCardIds: nextSeen,
      lastCardId: prev.currentCard.id,
      currentCard: nextCard,
      upcomingCards: refilledQueue,
      defenseLanes: nextDefense,
      garrisonTokens: nextPool,
      totalGarrisonPool: nextPool,
      enemyMarchFrom: march?.from ?? null,
      enemyMarchTo: march?.to ?? null,
      lastResolution: resolution,
    },
    ended: false,
    endingId: null,
    resolution,
    deltas,
  };
}

/**
 * Play one named Stratagem card at a chosen index.
 */
export function useStratagem(
  prev: GameState,
  index = 0,
  rng: () => number = Math.random
): { state: GameState; deltas: Partial<Record<StatKey, number>>; usedId: StratagemId | null } {
  if (prev.screen !== 'playing' || prev.stratagems.length === 0) {
    return { state: prev, deltas: {}, usedId: null };
  }
  const safeIdx = Math.max(0, Math.min(prev.stratagems.length - 1, index));
  const usedId = prev.stratagems[safeIdx];
  const nextStratagems = prev.stratagems.filter((_, i) => i !== safeIdx);
  const nextStats: Stats = { ...prev.stats };
  const nextFactions: FactionMood = { ...prev.factions };
  let activeBuff = prev.activeBuff;
  let currentCard = prev.currentCard;
  let upcomingCards = prev.upcomingCards;
  let seenCardIds = prev.seenCardIds;
  let nextTokens = prev.garrisonTokens;
  let nextPool = prev.totalGarrisonPool;
  const deltas: Partial<Record<StatKey, number>> = {};

  switch (usedId) {
    case 'empty_fort':
      activeBuff = { id: 'empty_fort' };
      nextStats.fame = clampStat(nextStats.fame + 6);
      deltas.fame = 6;
      nextTokens += 1;
      nextPool += 1;
      break;
    case 'borrow_arrows':
      activeBuff = { id: 'borrow_arrows' };
      break;
    case 'hidden_passage': {
      nextStats.grain = clampStat(nextStats.grain + 8);
      nextStats.people = clampStat(nextStats.people + 4);
      deltas.grain = 8;
      deltas.people = 4;
      const crisisStart = MAX_TURNS - FINAL_CRISIS_IDS.length + 1;
      if (prev.turn < crisisStart) {
        const nextCard = getNextCard(
          prev.turn,
          prev.flags,
          prev.seenCardIds,
          [prev.currentCard.id, ...prev.upcomingCards.map((c) => c.id)],
          rng
        );
        currentCard = nextCard;
        seenCardIds = seenCardIds.includes(nextCard.id) ? seenCardIds : [...seenCardIds, nextCard.id];
        upcomingCards = fillForecastQueue(
          prev.turn,
          currentCard.id,
          prev.upcomingCards,
          prev.flags,
          seenCardIds,
          rng
        );
      }
      break;
    }
    case 'chain_plot':
      for (const fk of FACTION_KEYS) {
        if (nextFactions[fk] < 0) {
          nextFactions[fk] = clampMood(nextFactions[fk] + 1);
        }
      }
      break;
  }

  return {
    state: {
      ...prev,
      stats: nextStats,
      factions: nextFactions,
      stratagems: nextStratagems,
      activeBuff,
      currentCard,
      upcomingCards,
      seenCardIds,
      garrisonTokens: nextTokens,
      totalGarrisonPool: nextPool,
    },
    deltas,
    usedId,
  };
}

export function applyDiplomacy(
  prev: GameState,
  action: DiplomacyActionId
): { state: GameState; deltas: Partial<Record<StatKey, number>>; ended: boolean; endingId: EndingId | null } {
  if (prev.screen !== 'playing' || prev.diplomacyCooldown > 0) {
    return { state: prev, deltas: {}, ended: false, endingId: null };
  }

  const nextStats: Stats = { ...prev.stats };
  const nextFactions: FactionMood = { ...prev.factions };
  const deltas: Partial<Record<StatKey, number>> = {};

  if (action === 'gift') {
    nextStats.grain = clampStat(nextStats.grain - 8);
    nextStats.fame = clampStat(nextStats.fame + 4);
    deltas.grain = -8;
    deltas.fame = 4;
    const lowest = [...FACTION_KEYS].sort((a, b) => nextFactions[a] - nextFactions[b])[0];
    nextFactions[lowest] = clampMood(nextFactions[lowest] + 1);
  } else if (action === 'market') {
    nextStats.army = clampStat(nextStats.army - 7);
    nextStats.grain = clampStat(nextStats.grain + 11);
    nextStats.people = clampStat(nextStats.people + 5);
    deltas.army = -7;
    deltas.grain = 11;
    deltas.people = 5;
  } else {
    nextStats.fame = clampStat(nextStats.fame - 7);
    nextStats.grain = clampStat(nextStats.grain + 6);
    deltas.fame = -7;
    deltas.grain = 6;
    for (const fk of FACTION_KEYS) {
      if (nextFactions[fk] <= -2) {
        nextFactions[fk] = clampMood(nextFactions[fk] + 1);
      }
    }
  }

  const cooldown = getDiplomacyCooldown(prev.kingdom);
  const failure = checkFailureEnding(nextStats);
  if (failure) {
    const snapshot = buildSnapshot(
      prev,
      failure,
      prev.turn,
      nextStats,
      nextFactions,
      prev.advisors,
      prev.highlights
    );
    return {
      state: {
        ...prev,
        screen: 'gameover',
        stats: nextStats,
        factions: nextFactions,
        diplomacyCooldown: cooldown,
        snapshot,
      },
      deltas,
      ended: true,
      endingId: failure,
    };
  }

  const barracksCount = countOwnedBarracks(prev.mapNodes, prev.kingdom);
  const syncedGarrison = syncGarrisonWithArmy(
    prev.garrisonTokens,
    prev.totalGarrisonPool,
    prev.defenseLanes,
    prev.stats.army,
    nextStats.army,
    barracksCount,
    barracksCount
  );

  return {
    state: {
      ...prev,
      stats: nextStats,
      factions: nextFactions,
      diplomacyCooldown: cooldown,
      garrisonTokens: syncedGarrison.garrisonTokens,
      totalGarrisonPool: syncedGarrison.totalGarrisonPool,
      defenseLanes: syncedGarrison.defenseLanes,
    },
    deltas,
    ended: false,
    endingId: null,
  };
}

export function grantAdStratagem(
  prev: GameState,
  rng: () => number = Math.random
): GameState {
  if (prev.screen !== 'playing' || prev.adStrategyUsed || prev.stratagems.length >= MAX_STRATAGEMS) {
    return prev;
  }
  const gained = pickNextStratagem(prev.stratagems, rng);
  return {
    ...prev,
    stratagems: [...prev.stratagems, gained],
    adStrategyUsed: true,
  };
}

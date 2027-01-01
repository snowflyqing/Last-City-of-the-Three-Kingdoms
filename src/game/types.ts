export type Locale = 'zh' | 'en';

export type StatKey = 'grain' | 'people' | 'army' | 'fame';

export type FactionKey = 'wei' | 'shu' | 'wu';

export type GameScreen = 'title' | 'playing' | 'paused' | 'gameover';

export type PortraitId =
  | 'cao_envoy'
  | 'liu_bei'
  | 'sun_envoy'
  | 'strategist'
  | 'general'
  | 'scholar'
  | 'refugee'
  | 'spy'
  | 'merchant'
  | 'omen'
  | 'edict'
  | 'doctor'
  | 'gentry'
  | 'siege';

export type EndingId =
  | 'grain_low'
  | 'grain_high'
  | 'people_low'
  | 'people_high'
  | 'army_low'
  | 'army_high'
  | 'fame_low'
  | 'fame_high'
  | 'victory_three_kingdoms'
  | 'victory_hermit';

export type Stats = Record<StatKey, number>;

export type FactionMood = Record<FactionKey, number>; // -2 (Hostile) .. +2 (Allied)

export interface ChoiceEffect {
  stats: Partial<Record<StatKey, number>>;
  factions?: Partial<Record<FactionKey, number>>;
  setFlags?: string[];
  clearFlags?: string[];
  grantStratagem?: number;
  advisorTitle?: { zh: string; en: string };
}

export interface CardChoice {
  label: { zh: string; en: string };
  stamp: { zh: string; en: string };
  outcomeText: { zh: string; en: string };
  effect: ChoiceEffect;
}

export type CardTag = 'hook' | 'chain' | 'easter_egg' | 'crisis' | 'routine' | 'faction';

export interface EventCard {
  id: string;
  speaker: { zh: string; en: string };
  role: { zh: string; en: string };
  portrait: PortraitId;
  tag: CardTag;
  text: { zh: string; en: string };
  left: CardChoice;
  right: CardChoice;
  /** Optional story-flag requirement */
  requireFlag?: string;
  /** Excluded if flag is already set */
  excludeFlag?: string;
  /** Minimum turn (1..48) */
  minTurn?: number;
  /** Maximum turn (1..48) */
  maxTurn?: number;
  /** Weight for random deck selection */
  weight?: number;
}

export interface EndingDef {
  id: EndingId;
  isVictory: boolean;
  isSecret?: boolean;
  seal: { zh: string; en: string };
  title: { zh: string; en: string };
  epitaph: { zh: string; en: string };
  summary: { zh: string; en: string };
  hint: { zh: string; en: string };
}

export interface DecisionLogItem {
  turn: number;
  cardId: string;
  speaker: { zh: string; en: string };
  choice: { zh: string; en: string };
}

export interface RunSnapshot {
  endingId: EndingId;
  turnsSurvived: number;
  finalStats: Stats;
  finalFactions: FactionMood;
  advisorsRecruited: string[];
  highlights: DecisionLogItem[];
  isNewBest: boolean;
  isNewEnding: boolean;
}

export interface SaveData {
  bestTurns: number;
  unlockedEndings: EndingId[];
  totalRuns: number;
  locale?: Locale;
  muted?: boolean;
}

export interface GameState {
  screen: GameScreen;
  turn: number; // 1..48 (208 Spring -> 220 Winter)
  maxTurns: number;
  stats: Stats;
  factions: FactionMood;
  stratagems: number;
  adStrategyUsed: boolean;
  streak: number;
  advisors: { zh: string; en: string }[];
  flags: string[];
  seenCardIds: string[];
  lastCardId: string | null;
  currentCard: EventCard;
  highlights: DecisionLogItem[];
  lastOutcome: {
    side: 'left' | 'right';
    stamp: { zh: string; en: string };
    text: { zh: string; en: string };
    statDeltas: Partial<Record<StatKey, number>>;
    advisorGained?: { zh: string; en: string };
    stratagemGained?: boolean;
  } | null;
  snapshot: RunSnapshot | null;
  hostileTriggered: boolean;
}

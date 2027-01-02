export type Locale = 'zh' | 'en';

export type StatKey = 'grain' | 'people' | 'army' | 'fame';

export type FactionKey = 'wei' | 'shu' | 'wu';

export type GameScreen = 'title' | 'playing' | 'paused' | 'gameover';

export type AdvisorId = 'quartermaster' | 'tactician' | 'elder';

export type StratagemId = 'empty_fort' | 'borrow_arrows' | 'hidden_passage' | 'chain_plot';

export type ArmyType = 'infantry' | 'cavalry';

export type DiplomacyActionId = 'gift' | 'market' | 'rumor';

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
  | 'victory_unify'
  | 'victory_hermit';

export type Stats = Record<StatKey, number>;

export type FactionMood = Record<FactionKey, number>; // -2 (Hostile) .. +2 (Allied)

export interface KingdomDef {
  id: FactionKey;
  seal: { zh: string; en: string };
  name: { zh: string; en: string };
  magistrateTitle: { zh: string; en: string };
  perk: { zh: string; en: string };
  color: string;
  initialStats: Stats;
  initialFactions: FactionMood;
}

export interface AdvisorDef {
  id: AdvisorId;
  seal: { zh: string; en: string };
  name: { zh: string; en: string };
  perk: { zh: string; en: string };
  accent: string;
}

export interface StratagemDef {
  id: StratagemId;
  name: { zh: string; en: string };
  shortName: { zh: string; en: string };
  effect: { zh: string; en: string };
}

export interface ChoiceEffect {
  stats: Partial<Record<StatKey, number>>;
  factions?: Partial<Record<FactionKey, number>>;
  setFlags?: string[];
  clearFlags?: string[];
  grantStratagem?: StratagemId;
  advisorTitle?: { zh: string; en: string };
}

export interface CardChoice {
  label: { zh: string; en: string };
  stamp: { zh: string; en: string };
  outcomeText: { zh: string; en: string };
  effect: ChoiceEffect;
}

export interface ThirdChoice extends CardChoice {
  /** Which starting advisor unlocks this secret scheme (omit = any advisor) */
  requireAdvisor?: AdvisorId;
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
  /** Optional 3rd hidden/tactical choice unlocked by your starting advisor */
  third?: ThirdChoice;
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
  kingdom: FactionKey;
  advisorId: AdvisorId;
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
  preferredAdvisor?: AdvisorId;
  preferredKingdom?: FactionKey;
}

export interface ActiveBuff {
  id: 'empty_fort' | 'borrow_arrows';
}

export type ActiveBoardView = 'map' | 'defense';

export type NodeType = 'capital' | 'grain' | 'barracks' | 'pass' | 'hub';

export type MapNodeId =
  | 'jizhou'
  | 'xuchang'
  | 'xuzhou'
  | 'hanzhong'
  | 'guchang'
  | 'huainan'
  | 'chengdu'
  | 'jingzhou'
  | 'jianye';

export interface MapNode {
  id: MapNodeId;
  name: { zh: string; en: string };
  type: NodeType;
  owner: FactionKey;
  garrison: number; // 1..4
  /** Normalized SVG coordinates (0..440 x 0..220) */
  x: number;
  y: number;
  neighbors: MapNodeId[];
  isCapital?: boolean;
}

export type DefenseLaneId = 'north' | 'west' | 'south';

export type EnemyUnitType = 'cavalry' | 'infantry' | 'siege';

export interface DefenseLane {
  id: DefenseLaneId;
  name: { zh: string; en: string };
  threat: number; // 0..3 (0 = calm this season)
  unitType: EnemyUnitType;
  attacker: FactionKey;
  defenders: number; // assigned garrison tokens (兵符)
  formation?: 'fire' | 'ambush' | 'fortify';
  countered?: boolean;
  lastResult?: 'held' | 'breached' | 'calm';
}

export type ApActionId = 'farm' | 'drill' | 'scout' | 'envoy';

export type TacticId = 'fire' | 'ambush' | 'fortify' | 'charge';

export interface BattleRoundLog {
  round: number;
  playerTactic: TacticId;
  enemyUnit: EnemyUnitType;
  outcome: 'counter' | 'draw' | 'countered';
  perfectTiming: boolean;
  playerDmg: number;
  enemyDmg: number;
}

export interface BattleState {
  targetNodeId: MapNodeId;
  targetName: { zh: string; en: string };
  enemyFaction: FactionKey;
  enemyName: { zh: string; en: string };
  isDefensiveSiege: boolean;
  round: number;
  playerHp: number;
  playerMaxHp: number;
  enemyHp: number;
  enemyMaxHp: number;
  enemyIntent: EnemyUnitType;
  scoutRevealed: boolean;
  logs: BattleRoundLog[];
  result: 'ongoing' | 'won' | 'lost' | 'retreated';
  armyType?: ArmyType;
  armyLost?: number;
  enemyGarrisonLost?: number;
  grainDelta?: number;
  fameDelta?: number;
  capturedNode?: boolean;
  defenseLaneId?: DefenseLaneId;
  skillsUsed?: number;
  isFinalBoss?: boolean;
  bossPhaseTriggered?: boolean;
}

export interface SeasonResolution {
  turn: number;
  heldLanes: number;
  breachedLanes: number;
  incomeGrain: number;
  incomeArmy: number;
  incomeFame: number;
  armyUpkeep: number;
  winterDrain: number;
  lanes?: DefenseLane[];
  armyType?: ArmyType;
  defenseArmyLoss?: number;
  enemyGarrisonLost?: number;
  enemyMarchFromName?: { zh: string; en: string } | null;
  lostCityName?: { zh: string; en: string } | null;
  breachedGrainLoss?: number;
  breachedPeopleLoss?: number;
  heldFameGain?: number;
  passMitigated?: boolean;
  wallLevel?: number;
  totalDeltas?: Partial<Record<StatKey, number>>;
  summary: { zh: string; en: string };
}

export interface GameState {
  screen: GameScreen;
  turn: number; // 1..48 (208 Spring -> 219 Winter)
  maxTurns: number;
  kingdom: FactionKey;
  advisorId: AdvisorId;
  stats: Stats;
  factions: FactionMood;
  /** Held named tactical stratagems (max 2) */
  stratagems: StratagemId[];
  /** Buff queued for the very next choice resolution */
  activeBuff: ActiveBuff | null;
  /** Turns until active diplomacy (遣使) is ready again (0 = ready) */
  diplomacyCooldown: number;
  adStrategyUsed: boolean;
  streak: number;
  advisors: { zh: string; en: string }[];
  flags: string[];
  seenCardIds: string[];
  lastCardId: string | null;
  currentCard: EventCard;
  /** 2-season lookahead queue so players can plan ahead */
  upcomingCards: EventCard[];
  highlights: DecisionLogItem[];
  lastOutcome: {
    side: 'left' | 'right' | 'third';
    stamp: { zh: string; en: string };
    text: { zh: string; en: string };
    statDeltas: Partial<Record<StatKey, number>>;
    advisorGained?: { zh: string; en: string };
    stratagemGained?: StratagemId;
  } | null;
  snapshot: RunSnapshot | null;
  hostileTriggered: boolean;
  // ---- Unified 4-system expansion ----
  boardView: ActiveBoardView;
  ap: number;
  maxAp: number;
  edictResolvedThisTurn: boolean;
  edictOpen: boolean;
  /** 9-node Three Kingdoms territory map */
  mapNodes: MapNode[];
  selectedNodeId: MapNodeId;
  /** 3-lane city defense sandbox */
  defenseLanes: DefenseLane[];
  garrisonTokens: number; // unassigned 兵符 available to deploy this season
  totalGarrisonPool: number; // total tokens granted this season
  scouted: boolean;
  /** Current force composition: infantry (1x grain) or cavalry (2x grain, stronger offense) */
  armyType: ArmyType;
  /** True once cavalry marched on offense this season (prevents switching back to dodge 2x upkeep) */
  cavalryUsedThisTurn: boolean;
  /** True once the player already fought an interactive passive gate defense this season */
  defenseBattleDoneThisTurn: boolean;
  /** Optional active battle duel modal */
  battle: BattleState | null;
  /** Threat target node from an enemy faction (for arrow visualization) */
  enemyMarchFrom: MapNodeId | null;
  enemyMarchTo: MapNodeId | null;
  /** Turns until next offensive conquest march is allowed (0 = ready) */
  marchCooldown: number;
  /** City wall upgrade level (0..3), reduces threat & breach penalties */
  wallLevel: number;
  /** Total seasons ended with all 4 stats balanced inside [30, 70] */
  balancedTurns: number;
  /** Brief last-season resolution feedback */
  lastResolution: SeasonResolution | null;
}


import { BattleRoundLog, BattleState, EnemyUnitType, FactionKey, MapNode, TacticId } from './types';

export const TACTIC_META: Record<
  TacticId,
  {
    name: { zh: string; en: string };
    desc: { zh: string; en: string };
    beats?: EnemyUnitType;
    color: string;
  }
> = {
  fire: {
    name: { zh: '火攻', en: 'Fire' },
    desc: { zh: '克制步卒', en: 'Beats Infantry' },
    beats: 'infantry',
    color: '#a82b20',
  },
  ambush: {
    name: { zh: '伏兵', en: 'Ambush' },
    desc: { zh: '克制骑兵', en: 'Beats Cavalry' },
    beats: 'cavalry',
    color: '#2f5a44',
  },
  fortify: {
    name: { zh: '坚壁', en: 'Fortify' },
    desc: { zh: '克制攻城', en: 'Beats Siege' },
    beats: 'siege',
    color: '#344a63',
  },
  charge: {
    name: { zh: '奇袭', en: 'Charge' },
    desc: { zh: '高伤拼杀', en: 'High risk' },
    color: '#8f6b32',
  },
};

export const TACTIC_LIST: TacticId[] = ['fire', 'ambush', 'fortify', 'charge'];

const ENEMY_GENERALS: Record<FactionKey, { zh: string; en: string }> = {
  wei: { zh: '曹魏先锋', en: 'Wei Vanguard' },
  shu: { zh: '蜀汉虎将', en: 'Shu Champion' },
  wu: { zh: '江东督军', en: 'Wu Commander' },
};

const UNIT_ORDER: EnemyUnitType[] = ['cavalry', 'infantry', 'siege'];

export function createBattleState(
  node: MapNode,
  playerArmy: number,
  scouted: boolean,
  isDefensiveSiege: boolean,
  turn: number,
  rng: () => number = Math.random
): BattleState {
  const scale = isDefensiveSiege ? 1.1 : 1;
  const enemyMaxHp = Math.round((44 + node.garrison * 16 + Math.min(24, Math.floor(turn / 2))) * scale);
  const playerMaxHp = Math.max(45, Math.min(110, Math.round(45 + playerArmy * 0.7)));
  const intent = UNIT_ORDER[Math.floor((rng() * 3 + turn) % 3)];

  return {
    targetNodeId: node.id,
    targetName: { ...node.name },
    enemyFaction: node.owner,
    enemyName: { ...ENEMY_GENERALS[node.owner] },
    isDefensiveSiege,
    round: 1,
    playerHp: playerMaxHp,
    playerMaxHp,
    enemyHp: enemyMaxHp,
    enemyMaxHp,
    enemyIntent: intent,
    scoutRevealed: scouted,
    logs: [],
    result: 'ongoing',
  };
}

export function getCounterOutcome(
  tactic: TacticId,
  enemyUnit: EnemyUnitType
): 'counter' | 'draw' | 'countered' {
  if (tactic === 'charge') return 'draw';
  const meta = TACTIC_META[tactic];
  if (meta.beats === enemyUnit) return 'counter';
  // Cyclic weakness: fire weak vs cavalry, ambush weak vs siege, fortify weak vs infantry
  if (
    (tactic === 'fire' && enemyUnit === 'cavalry') ||
    (tactic === 'ambush' && enemyUnit === 'siege') ||
    (tactic === 'fortify' && enemyUnit === 'infantry')
  ) {
    return 'countered';
  }
  return 'draw';
}

export function isTimingSweetSpot(progress: number): boolean {
  // Closing ring progress 0..1; golden band around 0.60..0.88
  return progress >= 0.58 && progress <= 0.9;
}

export function resolveBattleRound(
  battle: BattleState,
  tactic: TacticId,
  perfectTiming: boolean,
  rng: () => number = Math.random
): BattleState {
  if (battle.result !== 'ongoing') return battle;

  const outcome = getCounterOutcome(tactic, battle.enemyIntent);
  let enemyDmg = 18;
  let playerDmg = 14;

  if (tactic === 'charge') {
    enemyDmg = 26;
    playerDmg = 18;
  } else if (outcome === 'counter') {
    enemyDmg = 29;
    playerDmg = 6;
  } else if (outcome === 'countered') {
    enemyDmg = 11;
    playerDmg = 21;
  }

  if (perfectTiming) {
    enemyDmg = Math.round(enemyDmg * 1.4);
    playerDmg = Math.round(playerDmg * 0.6);
  }

  const nextEnemyHp = Math.max(0, battle.enemyHp - enemyDmg);
  const nextPlayerHp = nextEnemyHp <= 0 ? battle.playerHp : Math.max(0, battle.playerHp - playerDmg);

  const log: BattleRoundLog = {
    round: battle.round,
    playerTactic: tactic,
    enemyUnit: battle.enemyIntent,
    outcome,
    perfectTiming,
    playerDmg,
    enemyDmg,
  };

  let result: BattleState['result'] = 'ongoing';
  if (nextEnemyHp <= 0) result = 'won';
  else if (nextPlayerHp <= 0) result = 'lost';

  const nextIntent = UNIT_ORDER[Math.floor((rng() * 3 + battle.round + 1) % 3)];

  return {
    ...battle,
    round: battle.round + 1,
    playerHp: nextPlayerHp,
    enemyHp: nextEnemyHp,
    enemyIntent: nextIntent,
    logs: [...battle.logs, log].slice(-3),
    result,
  };
}

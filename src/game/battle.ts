import { ArmyType, BattleRoundLog, BattleState, EnemyUnitType, FactionKey, MapNode, TacticId } from './types';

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

/**
 * Enemy generals now meaningfully outweigh the player force in HP and raw damage.
 * Winning requires Scouting intent, picking the counter tactic, and landing the Golden Seal.
 */
export function createBattleState(
  node: MapNode,
  playerArmy: number,
  scouted: boolean,
  isDefensiveSiege: boolean,
  turn: number,
  rng: () => number = Math.random,
  armyType: ArmyType = 'infantry',
  isFinalBoss = false
): BattleState {
  const majorCityBonus =
    !isDefensiveSiege && (node.type === 'barracks' || node.type === 'hub' || node.type === 'pass') ? 16 : 0;
  const scale = isDefensiveSiege ? 1.1 : isFinalBoss ? 1.32 : 1;
  const enemyMaxHp = Math.round(
    (82 + node.garrison * 26 + majorCityBonus + Math.min(48, Math.floor(turn * 1.1))) * scale
  );
  const cavalryHpBonus = !isDefensiveSiege && armyType === 'cavalry' ? 10 : 0;
  // Low army (<42) noticeably weakens offensive morale & staying power
  const rawPlayerHp = Math.round(36 + playerArmy * 0.64) + cavalryHpBonus;
  const lowArmyPenalty = !isDefensiveSiege && playerArmy < 42 ? Math.round((42 - playerArmy) * 0.65) : 0;
  const playerMaxHp = Math.max(30, Math.min(108, rawPlayerHp - lowArmyPenalty));
  const intent = UNIT_ORDER[Math.floor((rng() * 3 + turn) % 3)];

  return {
    targetNodeId: node.id,
    targetName: { ...node.name },
    enemyFaction: node.owner,
    enemyName: isFinalBoss
      ? { zh: '末城统帅·决战', en: 'Grand Marshal · Final' }
      : { ...ENEMY_GENERALS[node.owner] },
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
    armyType,
    skillsUsed: 0,
    isFinalBoss,
    bossPhaseTriggered: false,
  };
}

export function getCounterOutcome(
  tactic: TacticId,
  enemyUnit: EnemyUnitType
): 'counter' | 'draw' | 'countered' {
  if (tactic === 'charge') return 'draw';
  const meta = Tactic_Beats(tactic);
  if (meta === enemyUnit) return 'counter';
  if (
    (tactic === 'fire' && enemyUnit === 'cavalry') ||
    (tactic === 'ambush' && enemyUnit === 'siege') ||
    (tactic === 'fortify' && enemyUnit === 'infantry')
  ) {
    return 'countered';
  }
  return 'draw';
}

function Tactic_Beats(tactic: TacticId): EnemyUnitType | undefined {
  return TACTIC_META[tactic].beats;
}

export function isTimingSweetSpot(progress: number): boolean {
  return progress >= 0.6 && progress <= 0.86;
}

export function resolveBattleRound(
  battle: BattleState,
  tactic: TacticId,
  perfectTiming: boolean,
  rng: () => number = Math.random,
  playerArmy = 50
): BattleState {
  if (battle.result !== 'ongoing') return battle;

  // Passive defense cannot use aggressive Charge skill
  const effectiveTactic: TacticId =
    battle.isDefensiveSiege && tactic === 'charge' ? 'fortify' : tactic;
  const outcome = getCounterOutcome(effectiveTactic, battle.enemyIntent);
  let enemyDmg = 24;
  let playerDmg = 26;

  if (effectiveTactic === 'charge') {
    enemyDmg = 34;
    playerDmg = 34;
  } else if (outcome === 'counter') {
    enemyDmg = 34;
    playerDmg = 16;
  } else if (outcome === 'countered') {
    enemyDmg = 13;
    playerDmg = 38;
  }

  // Low army (<42) hits noticeably softer on active offense
  if (!battle.isDefensiveSiege) {
    if (playerArmy < 30) {
      enemyDmg = Math.round(enemyDmg * 0.58);
      playerDmg = Math.round(playerDmg * 1.18);
    } else if (playerArmy < 42) {
      enemyDmg = Math.round(enemyDmg * 0.74);
      playerDmg = Math.round(playerDmg * 1.08);
    }
  }

  // Cavalry hits 25% harder on active offense (at 2x grain upkeep)
  if (!battle.isDefensiveSiege && battle.armyType === 'cavalry') {
    enemyDmg = Math.round(enemyDmg * 1.25);
  }
  // Defending behind city walls mitigates incoming damage by 35%
  if (battle.isDefensiveSiege) {
    playerDmg = Math.round(playerDmg * 0.65);
  }

  if (perfectTiming) {
    enemyDmg = Math.round(enemyDmg * 1.32);
    playerDmg = Math.round(playerDmg * 0.68);
  }

  let nextEnemyHp = Math.max(0, battle.enemyHp - enemyDmg);
  let bossPhaseTriggered = battle.bossPhaseTriggered;
  // Multi-phase final battle: crossing 50% HP triggers enemy second wind once!
  if (
    battle.isFinalBoss &&
    !bossPhaseTriggered &&
    nextEnemyHp > 0 &&
    nextEnemyHp <= Math.round(battle.enemyMaxHp * 0.5)
  ) {
    bossPhaseTriggered = true;
    nextEnemyHp = Math.min(battle.enemyMaxHp, nextEnemyHp + Math.round(battle.enemyMaxHp * 0.18));
  }
  const nextPlayerHp = nextEnemyHp <= 0 ? battle.playerHp : Math.max(0, battle.playerHp - playerDmg);

  const log: BattleRoundLog = {
    round: battle.round,
    playerTactic: effectiveTactic,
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
    bossPhaseTriggered,
  };
}

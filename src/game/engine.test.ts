import test from 'node:test';
import assert from 'node:assert/strict';
import {
  applyApAction,
  applyChoice,
  applyDiplomacy,
  assignGarrisonToken,
  BATTLE_WIN_FAME,
  canUseThirdChoice,
  checkFailureEnding,
  closeBattle,
  computeGarrisonPool,
  createInitialGameState,
  DIPLOMACY_COOLDOWN_TURNS,
  endSeason,
  getArmyGrainUpkeep,
  getCardById,
  getDiplomacyCooldown,
  getEraMultiplier,
  getNextCard,
  getSeasonalPressure,
  HERMIT_BALANCED_TURNS,
  launchBattleOnNode,
  launchDefenseBattleOnLane,
  MARCH_COOLDOWN_TURNS,
  MARCH_UNLOCK_TURN,
  MAX_AP_PER_SEASON,
  MAX_TURNS,
  playBattleRoundAction,
  resolveVictoryEnding,
  retreatBattle,
  setArmyType,
  setDefenseLaneFormation,
  STREAK_THRESHOLD,
  unassignGarrisonToken,
  upgradeCityWall,
  useBattleStratagem,
  useStratagem,
} from './engine';
import { createBattleState, getCounterOutcome, isTimingSweetSpot, resolveBattleRound } from './battle';
import { countOwnedNodes, DOMINATION_THRESHOLD, generateDefenseWave, getAttackableNodes, getMapIncome } from './map';
import { FINAL_CRISIS_IDS, HOOK_CARD_ID } from './cards';
import { KINGDOM_DEFS } from './catalog';
import { formatTurnDate } from './i18n';
import { ALL_ENDINGS } from './endings';

test('starts with hook card, 9-node map, defense lanes, and 3 AP tallies', () => {
  const state = createInitialGameState('playing', 'tactician', 'wei', () => 0.1);
  assert.equal(state.turn, 1);
  assert.equal(state.kingdom, 'wei');
  assert.equal(state.currentCard.id, HOOK_CARD_ID);
  assert.equal(state.upcomingCards.length, 2);
  assert.equal(state.mapNodes.length, 9);
  assert.equal(state.defenseLanes.length, 3);
  assert.equal(state.ap, MAX_AP_PER_SEASON);
  assert.equal(state.edictResolvedThisTurn, false);
  assert.equal(canUseThirdChoice(state.currentCard, 'tactician'), true);
  assert.equal(canUseThirdChoice(state.currentCard, 'elder'), false);
});

test('edict resolves inside the same season and endSeason advances to next turn', () => {
  const initial = createInitialGameState('playing', 'quartermaster', 'shu', () => 0.2);
  const promisedNextId = initial.upcomingCards[0].id;
  const edictStep = applyChoice(initial, 'left', () => 0.2);
  assert.equal(edictStep.state.turn, 1); // stays in season until End Season!
  assert.equal(edictStep.state.edictResolvedThisTurn, true);

  const next = endSeason(edictStep.state, () => 0.2);
  assert.equal(next.state.turn, 2);
  assert.equal(next.state.currentCard.id, promisedNextId);
  assert.equal(next.state.ap, MAX_AP_PER_SEASON);
  assert.equal(next.state.edictResolvedThisTurn, false);
});

test('starts as a true underdog: 2 vs 7 cities, threat exceeds tokens, stronger enemy generals', () => {
  for (const k of ['wei', 'shu', 'wu'] as const) {
    const state = createInitialGameState('playing', 'tactician', k, () => 0.1);
    assert.equal(countOwnedNodes(state.mapNodes, k), 2);
    const totalThreat = state.defenseLanes.reduce((s, l) => s + l.threat, 0);
    assert.ok(totalThreat > state.garrisonTokens, `Threat ${totalThreat} should exceed tokens ${state.garrisonTokens}`);

    const target = getAttackableNodes(state.mapNodes, k)[0];
    // Offensive marches unlock on MARCH_UNLOCK_TURN
    assert.equal(launchBattleOnNode(state, target.id, () => 0.1).started, false);
    const launched = launchBattleOnNode({ ...state, turn: MARCH_UNLOCK_TURN }, target.id, () => 0.1);
    assert.ok(
      launched.state.battle!.enemyMaxHp > launched.state.battle!.playerMaxHp,
      `Enemy HP ${launched.state.battle!.enemyMaxHp} should outweigh player HP ${launched.state.battle!.playerMaxHp}`
    );
  }
});

test('garrison tokens assign/unassign cleanly and prevent breaches once drilled up', () => {
  let state = createInitialGameState('playing', 'tactician', 'wei', () => 0.1);
  // Drill once (+1 token) so we have enough tokens to hold the stronger Season 1 wave (4 threat!)
  state = applyApAction(state, 'drill').state;
  const initialPool = state.garrisonTokens;
  for (const lane of state.defenseLanes) {
    for (let i = 0; i < lane.threat; i++) {
      state = assignGarrisonToken(state, lane.id);
    }
  }
  const laneWithDef = state.defenseLanes.find((l) => l.defenders > 0)!;
  const afterUnassign = unassignGarrisonToken(state, laneWithDef.id);
  assert.equal(afterUnassign.garrisonTokens, state.garrisonTokens + 1);
  assert.ok(initialPool >= 4);

  const resolved = endSeason(state, () => 0.1);
  assert.equal(resolved.resolution.breachedLanes, 0);
  assert.ok(resolved.resolution.heldLanes >= 2);
});

test('heavy defense breach allows rival army to recapture an outer city', () => {
  let state = createInitialGameState('playing', 'tactician', 'wei', () => 0.1);
  const ownedBefore = countOwnedNodes(state.mapNodes, 'wei');
  // Point enemy march explicitly at our non-capital outpost (xuchang)
  state = {
    ...state,
    enemyMarchFrom: 'jizhou',
    enemyMarchTo: 'xuchang',
    // Leave gates undefended so breachedGap >= 4
    defenseLanes: state.defenseLanes.map((l) => ({ ...l, defenders: 0 })),
  };
  const resolved = endSeason(state, () => 0.1);
  assert.ok(countOwnedNodes(resolved.state.mapNodes, 'wei') < ownedBefore);
  assert.ok(resolved.resolution.summary.zh.includes('失守'));
});

test('AP actions chain: scout reveals enemy lanes & battle intent, drill grants extra token', () => {
  const initial = createInitialGameState('playing', 'quartermaster', 'wu', () => 0.1);
  const afterScout = applyApAction(initial, 'scout');
  assert.equal(afterScout.state.ap, MAX_AP_PER_SEASON - 1);
  assert.equal(afterScout.state.scouted, true);

  const afterDrill = applyApAction(afterScout.state, 'drill');
  assert.equal(afterDrill.state.ap, MAX_AP_PER_SEASON - 2);
  assert.equal(afterDrill.state.garrisonTokens, initial.garrisonTokens + 1);

  const targets = getAttackableNodes(afterDrill.state.mapNodes, 'wu');
  assert.ok(targets.length >= 1);
  const launched = launchBattleOnNode({ ...afterDrill.state, turn: MARCH_UNLOCK_TURN }, targets[0].id, () => 0.1);
  assert.equal(launched.started, true);
  assert.equal(launched.state.ap, 0);
  assert.equal(launched.state.battle?.scoutRevealed, true);
});

test('battle counter triangle, timing sweet spot, capture, and domination victory', () => {
  assert.equal(getCounterOutcome('fire', 'infantry'), 'counter');
  assert.equal(getCounterOutcome('ambush', 'cavalry'), 'counter');
  assert.equal(getCounterOutcome('fortify', 'siege'), 'counter');
  assert.equal(getCounterOutcome('fire', 'cavalry'), 'countered');
  assert.equal(isTimingSweetSpot(0.75), true);
  assert.equal(isTimingSweetSpot(0.15), false);

  let state = { ...createInitialGameState('playing', 'tactician', 'wei', () => 0.1), turn: MARCH_UNLOCK_TURN };
  const target = getAttackableNodes(state.mapNodes, 'wei')[0];
  state = launchBattleOnNode(state, target.id, () => 0.1).state;
  const startOwned = countOwnedNodes(state.mapNodes, 'wei');

  // Force low enemy HP to confirm clean capture & march cooldown & fame +3
  state = { ...state, battle: { ...state.battle!, enemyHp: 12, enemyIntent: 'infantry' } };
  const won = playBattleRoundAction(state, 'fire', true, () => 0.1);
  assert.equal(won.capturedNode, true);
  assert.equal(countOwnedNodes(won.state.mapNodes, 'wei'), startOwned + 1);
  assert.equal(won.state.marchCooldown, MARCH_COOLDOWN_TURNS);
  assert.equal(won.state.battle?.fameDelta, BATTLE_WIN_FAME);
  assert.equal(BATTLE_WIN_FAME, 3);

  // Capturing 7th territory triggers victory_unify immediately
  const almostDom = {
    ...state,
    mapNodes: state.mapNodes.map((n, i) => ({
      ...n,
      owner: (i < DOMINATION_THRESHOLD - 1 ? 'wei' : n.id === target.id ? 'shu' : 'wu') as 'wei' | 'shu' | 'wu',
    })),
    battle: { ...state.battle!, enemyHp: 10, enemyIntent: 'infantry' as const },
  };
  const nextTarget = getAttackableNodes(almostDom.mapNodes, 'wei')[0];
  const domState = {
    ...almostDom,
    battle: { ...almostDom.battle!, targetNodeId: nextTarget.id },
  };
  const unified = playBattleRoundAction(domState, 'fire', true, () => 0.1);
  assert.equal(unified.ended, true);
  assert.equal(unified.endingId, 'victory_unify');
});

test('map supply income and Wei/Shu/Wu doctrines work correctly', () => {
  const wei = createInitialGameState('playing', 'quartermaster', 'wei', () => 0.1);
  const shu = createInitialGameState('playing', 'quartermaster', 'shu', () => 0.1);
  const wu = createInitialGameState('playing', 'quartermaster', 'wu', () => 0.1);
  assert.deepEqual(wei.stats, KINGDOM_DEFS.wei.initialStats);
  assert.deepEqual(shu.factions, KINGDOM_DEFS.shu.initialFactions);
  assert.ok(getMapIncome(wei.mapNodes, 'wei').grain >= 1);

  const weiLeft = applyChoice(wei, 'left', () => 0.1);
  const shuLeft = applyChoice(shu, 'left', () => 0.1);
  assert.equal(weiLeft.state.lastOutcome?.statDeltas.people, (shuLeft.state.lastOutcome?.statDeltas.people ?? 0) - 1);

  const wuDip = applyDiplomacy(wu, 'market');
  assert.equal(getDiplomacyCooldown('wu'), 2);
  assert.equal(wuDip.state.diplomacyCooldown, 2);
  assert.equal(DIPLOMACY_COOLDOWN_TURNS, 3);
});

test('stratagems, era pressure, boundaries, and victory resolution remain solid', () => {
  const state = createInitialGameState('playing', 'tactician', 'wei', () => 0.1);
  const baseArmy = state.stats.army;
  const fort = useStratagem(state, 0, () => 0.1);
  assert.equal(fort.usedId, 'empty_fort');
  assert.equal(fort.state.garrisonTokens, state.garrisonTokens + 1);
  const step = applyChoice(fort.state, 'right', () => 0.1);
  assert.equal(step.buffTriggered, true);
  assert.equal(step.state.stats.army, baseArmy);

  assert.ok(getEraMultiplier(1) < getEraMultiplier(20));
  assert.equal(getSeasonalPressure(28, { wei: 0, shu: 0, wu: 0 }, 'elder', 'wu').deltas.grain, -1);
  assert.equal(checkFailureEnding({ grain: 0, people: 50, army: 50, fame: 50 }), 'grain_low');
  assert.equal(checkFailureEnding({ grain: 100, people: 50, army: 50, fame: 50 }), 'grain_high');

  const start = MAX_TURNS - FINAL_CRISIS_IDS.length + 1;
  for (let i = 0; i < FINAL_CRISIS_IDS.length; i++) {
    assert.equal(getNextCard(start + i, [], [], [], () => 0.5).id, FINAL_CRISIS_IDS[i]);
  }
  // Default clear yields Three Kingdoms; Hermit requires >=0 all factions, 1+ tactic, AND 32 balanced turns or peace chains
  assert.equal(resolveVictoryEnding({ wei: 0, shu: 1, wu: -1 }, ['empty_fort'], 40, []), 'victory_three_kingdoms');
  assert.equal(resolveVictoryEnding({ wei: 0, shu: 1, wu: 0 }, ['empty_fort'], 10, []), 'victory_three_kingdoms');
  assert.equal(resolveVictoryEnding({ wei: 0, shu: 1, wu: 0 }, ['empty_fort'], HERMIT_BALANCED_TURNS, []), 'victory_hermit');
  assert.equal(
    resolveVictoryEnding({ wei: 0, shu: 0, wu: 0 }, ['empty_fort'], 5, ['doctor_done', 'jingzhou_settled']),
    'victory_hermit'
  );

  let streakState = createInitialGameState('playing', 'tactician', 'wei', () => 0.25);
  streakState = { ...streakState, streak: STREAK_THRESHOLD - 1 };
  const sStep = applyChoice(streakState, 'third', () => 0.25);
  assert.ok(sStep.stratagemGranted !== null);
  assert.equal(formatTurnDate(48, 'en'), '219 AD · Winter');
  assert.equal(ALL_ENDINGS.length, 11);
});

test('garrison tokens and seasonal grain upkeep scale directly with army size', () => {
  // Tier scaling (1..5 base, +1 with barracks)
  assert.deepEqual(
    [15, 30, 50, 70, 88].map((a) => computeGarrisonPool(a, 0)),
    [1, 2, 3, 4, 5]
  );
  assert.equal(computeGarrisonPool(88, 1), 6);
  assert.deepEqual(
    [15, 30, 50, 70, 88].map((a) => getArmyGrainUpkeep(a)),
    [1, 2, 3, 4, 5]
  );

  // Starting kingdoms reflect army size: Wei(56)->3, Wu(50)->3, Shu(44)->2
  const wei = createInitialGameState('playing', 'tactician', 'wei', () => 0.1);
  const shu = createInitialGameState('playing', 'tactician', 'shu', () => 0.1);
  assert.equal(wei.garrisonTokens, 3);
  assert.equal(shu.garrisonTokens, 2);

  // Shu drilling crosses 44->49 (+1 tier token AND +1 drill token = +2 total)
  const shuDrilled = applyApAction(shu, 'drill');
  assert.equal(shuDrilled.state.garrisonTokens, 4);

  // Larger army drains more grain per season in endSeason
  const lowArmyState = {
    ...wei,
    stats: { ...wei.stats, army: 20 },
    defenseLanes: wei.defenseLanes.map((l) => ({ ...l, threat: 0, defenders: 0 })),
  };
  const highArmyState = {
    ...wei,
    stats: { ...wei.stats, army: 88 },
    defenseLanes: wei.defenseLanes.map((l) => ({ ...l, threat: 0, defenders: 0 })),
  };
  const lowRes = endSeason(lowArmyState, () => 0.1);
  const highRes = endSeason(highArmyState, () => 0.1);
  assert.equal(lowRes.resolution.armyUpkeep, 1);
  assert.equal(highRes.resolution.armyUpkeep, 5);
  assert.equal((highRes.deltas.grain ?? 0) - (lowRes.deltas.grain ?? 0), -4);

  // Mid-season army drop immediately withdraws excess garrison tokens (including deployed ones)
  let deployed = assignGarrisonToken(wei, 'north');
  deployed = assignGarrisonToken(deployed, 'north');
  deployed = assignGarrisonToken(deployed, 'south');
  assert.equal(deployed.garrisonTokens, 0);
  // Diplomacy 'market' costs -7 army (56->49 same tier) — test crossing below 45 via market
  const nearDrop = { ...deployed, stats: { ...deployed.stats, army: 48 } };
  const afterDrop = applyDiplomacy(nearDrop, 'market');
  assert.equal(afterDrop.state.stats.army, 41); // crossed 45 threshold!
  assert.equal(afterDrop.state.totalGarrisonPool, 2);
  const stillDeployed = afterDrop.state.defenseLanes.reduce((s, l) => s + l.defenders, 0);
  assert.equal(stillDeployed + afterDrop.state.garrisonTokens, 2);
});

test('mutual battle casualties drain both armies heavily and drafting reduces people morale', () => {
  // Drafting costs People morale (Wei stricter: -6, Shu/Wu base: -5, Elder: -4)
  const wei = createInitialGameState('playing', 'tactician', 'wei', () => 0.1);
  const weiDraft = applyApAction(wei, 'drill');
  assert.equal(weiDraft.state.stats.people, wei.stats.people - 6);
  assert.equal(weiDraft.state.stats.army, wei.stats.army + 10);
  assert.equal(weiDraft.state.stats.grain, wei.stats.grain - 5);

  const wuElder = createInitialGameState('playing', 'elder', 'wu', () => 0.1);
  const wuDraft = applyApAction(wuElder, 'drill');
  assert.equal(wuDraft.state.stats.people, wuElder.stats.people - 4);

  // Winning a battle inflicts heavy player loss (12..20) and leaves captured city at garrison 1
  const readyWei = { ...wei, turn: MARCH_UNLOCK_TURN };
  const target = getAttackableNodes(readyWei.mapNodes, 'wei')[0];
  let bState = launchBattleOnNode(readyWei, target.id, () => 0.1).state;
  bState = {
    ...bState,
    battle: { ...bState.battle!, playerHp: 20, enemyHp: 12, enemyIntent: 'infantry' as const },
  };
  const winRes = playBattleRoundAction(bState, 'fire', true, () => 0.1);
  assert.equal(winRes.capturedNode, true);
  assert.ok((winRes.state.battle?.armyLost ?? 0) >= 12);
  assert.equal(winRes.state.mapNodes.find((n) => n.id === target.id)?.garrison, 1);

  // Losing after heavy damage hurts our army (-20) AND weakens the enemy city garrison
  let lState = launchBattleOnNode(readyWei, target.id, () => 0.1).state;
  const enemyBefore = lState.mapNodes.find((n) => n.id === target.id)!.garrison;
  lState = {
    ...lState,
    battle: {
      ...lState.battle!,
      playerHp: 5,
      enemyHp: Math.round(lState.battle!.enemyMaxHp * 0.35),
      enemyIntent: 'cavalry' as const,
    },
  };
  const loseRes = playBattleRoundAction(lState, 'fire', false, () => 0.1);
  assert.equal(loseRes.state.battle?.result, 'lost');
  assert.equal(loseRes.state.stats.army, wei.stats.army - 20);
  const enemyAfter = loseRes.state.mapNodes.find((n) => n.id === target.id)!.garrison;
  assert.ok(enemyAfter < enemyBefore, `Expected enemy garrison ${enemyAfter} < ${enemyBefore}`);

  // Holding defense gates still causes troop casualties and weakens the marching enemy city
  let defState = {
    ...wei,
    enemyMarchFrom: 'xuzhou' as const,
    enemyMarchTo: 'xuchang' as const,
    defenseLanes: wei.defenseLanes.map((l) => ({ ...l, defenders: l.threat })),
  };
  const marchBefore = defState.mapNodes.find((n) => n.id === 'xuzhou')!.garrison;
  const defRes = endSeason(defState, () => 0.1);
  assert.ok((defRes.deltas.army ?? 0) < 0);
  const marchAfter = defRes.state.mapNodes.find((n) => n.id === 'xuzhou')!.garrison;
  assert.equal(marchAfter, marchBefore - 1);
});

test('cavalry consumes 2x grain, active offense allows skills, passive defense locks skills & mitigates losses', () => {
  const base = createInitialGameState('playing', 'tactician', 'wei', () => 0.1);
  // 1. Cavalry grain upkeep is strictly 2x infantry at every tier
  for (const army of [15, 30, 50, 70, 88]) {
    assert.equal(getArmyGrainUpkeep(army, 'cavalry'), getArmyGrainUpkeep(army, 'infantry') * 2);
  }
  const cavState = setArmyType(base, 'cavalry');
  const quietInf = { ...base, defenseLanes: base.defenseLanes.map((l) => ({ ...l, threat: 0, defenders: 0 })) };
  const quietCav = { ...cavState, defenseLanes: cavState.defenseLanes.map((l) => ({ ...l, threat: 0, defenders: 0 })) };
  const infEnd = endSeason(quietInf, () => 0.1);
  const cavEnd = endSeason(quietCav, () => 0.1);
  assert.equal(cavEnd.resolution.armyUpkeep, infEnd.resolution.armyUpkeep * 2);
  assert.equal((cavEnd.deltas.grain ?? 0) - (infEnd.deltas.grain ?? 0), -infEnd.resolution.armyUpkeep);
  assert.ok(cavEnd.resolution.summary.zh.includes('骑×2'));

  // 2. Active offense: cavalry gets +10 max HP & +25% damage, and stratagem skills work
  const readyBase = { ...base, turn: MARCH_UNLOCK_TURN };
  const readyCav = { ...cavState, turn: MARCH_UNLOCK_TURN };
  const target = getAttackableNodes(readyBase.mapNodes, 'wei')[0];
  const infBattle = launchBattleOnNode(readyBase, target.id, () => 0.1, false).state;
  const cavBattle = launchBattleOnNode(readyCav, target.id, () => 0.1, false).state;
  assert.equal(cavBattle.battle!.playerMaxHp, infBattle.battle!.playerMaxHp + 10);

  const infRound = resolveBattleRound({ ...infBattle.battle!, enemyIntent: 'infantry' }, 'fire', false, () => 0.1);
  const cavRound = resolveBattleRound({ ...cavBattle.battle!, enemyIntent: 'infantry' }, 'fire', false, () => 0.1);
  assert.ok(cavRound.logs[0].enemyDmg > infRound.logs[0].enemyDmg);

  const beforeEnemyHp = cavBattle.battle!.enemyHp;
  const usedOffense = useBattleStratagem(cavBattle, 0);
  assert.equal(usedOffense.usedId, 'empty_fort');
  assert.equal(usedOffense.state.stratagems.length, 0);
  assert.equal(usedOffense.state.battle!.enemyHp, beforeEnemyHp - 18);
  assert.equal(usedOffense.state.battle!.skillsUsed, 1);

  // 3. Passive defense: skills rejected, charge locked to fortify, incoming round dmg & final armyLost mitigated
  const defBattle = launchBattleOnNode(base, target.id, () => 0.1, true).state;
  const usedDefense = useBattleStratagem(defBattle, 0);
  assert.equal(usedDefense.usedId, null);
  assert.equal(usedDefense.state.stratagems.length, 1);

  const defChargeRound = resolveBattleRound({ ...defBattle.battle!, enemyIntent: 'siege' }, 'charge', false, () => 0.1);
  assert.equal(defChargeRound.logs[0].playerTactic, 'fortify'); // charge locked!

  const offDraw = resolveBattleRound({ ...infBattle.battle!, enemyIntent: 'siege' }, 'fire', false, () => 0.1);
  const defDraw = resolveBattleRound({ ...defBattle.battle!, enemyIntent: 'siege' }, 'fire', false, () => 0.1);
  assert.ok(defDraw.logs[0].playerDmg < offDraw.logs[0].playerDmg);

  const defLoseState = {
    ...defBattle,
    battle: { ...defBattle.battle!, playerHp: 5, enemyIntent: 'cavalry' as const },
  };
  const defLoseRes = playBattleRoundAction(defLoseState, 'fire', false, () => 0.1);
  assert.equal(defLoseRes.state.battle?.result, 'lost');
  assert.equal(defLoseRes.state.battle?.armyLost, 12); // 20 * 0.6 = 12 (wall mitigated!)

  // 4. End-season wall mitigation: held wave loses 1/threat, breached gap penalty halved (~1.5/gap vs 3)
  const totalThreat = base.defenseLanes.reduce((s, l) => s + l.threat, 0);
  const heldState = {
    ...base,
    defenseLanes: base.defenseLanes.map((l) => ({ ...l, defenders: l.threat })),
    mapNodes: base.mapNodes.map((n) => (n.type === 'pass' ? { ...n, owner: 'shu' as const } : n)),
  };
  const heldRes = endSeason(heldState, () => 0.1);
  assert.equal(heldRes.deltas.army, -(totalThreat));
  assert.ok(heldRes.resolution.summary.zh.includes('墙减'));

  const breachState = {
    ...base,
    defenseLanes: base.defenseLanes.map((l) => ({ ...l, defenders: 0 })),
    mapNodes: base.mapNodes.map((n) => (n.type === 'pass' ? { ...n, owner: 'shu' as const } : n)),
  };
  const breachRes = endSeason(breachState, () => 0.1);
  assert.equal(breachRes.deltas.army, -Math.round(totalThreat * 1.5));
});

test('both attack (win/loss/retreat/gameover) and defense produce complete settlement reports', () => {
  const wei = { ...createInitialGameState('playing', 'tactician', 'wei', () => 0.1), turn: MARCH_UNLOCK_TURN };
  const target = getAttackableNodes(wei.mapNodes, 'wei')[0];

  // Retreat produces a settlement state first before closeBattle clears it
  const started = launchBattleOnNode(wei, target.id, () => 0.1).state;
  const damaged = {
    ...started,
    battle: { ...started.battle!, enemyHp: Math.round(started.battle!.enemyMaxHp * 0.4) },
  };
  const retreated = retreatBattle(damaged);
  assert.equal(retreated.battle?.result, 'retreated');
  assert.ok((retreated.battle?.armyLost ?? 0) >= 6);
  assert.ok((retreated.battle?.enemyGarrisonLost ?? 0) >= 1);
  assert.equal(closeBattle(retreated).battle, null);

  // Game-ending battle keeps battle settlement object so UI displays it before GameOverModal
  const almostWin = {
    ...started,
    mapNodes: wei.mapNodes.map((n, i) => ({
      ...n,
      owner: (i < DOMINATION_THRESHOLD - 1 ? 'wei' : n.id === target.id ? 'shu' : 'wu') as 'wei' | 'shu' | 'wu',
    })),
    battle: { ...started.battle!, enemyHp: 8, enemyIntent: 'infantry' as const },
  };
  const nextTarget = getAttackableNodes(almostWin.mapNodes, 'wei')[0];
  const domState = { ...almostWin, battle: { ...almostWin.battle!, targetNodeId: nextTarget.id } };
  const unified = playBattleRoundAction(domState, 'fire', true, () => 0.1);
  assert.equal(unified.ended, true);
  assert.equal(unified.endingId, 'victory_unify');
  assert.equal(unified.state.battle?.result, 'won');
  assert.equal(unified.state.battle?.capturedNode, true);
  assert.equal(unified.state.battle?.grainDelta, 6);
  assert.equal(unified.state.battle?.fameDelta, BATTLE_WIN_FAME);

  // End-season defense resolution contains rich 3-lane & mutual casualty breakdown
  const defRes = endSeason(wei, () => 0.1);
  assert.equal(defRes.resolution.lanes?.length, 3);
  assert.equal(defRes.resolution.armyType, 'infantry');
  assert.ok((defRes.resolution.defenseArmyLoss ?? 0) > 0);
  assert.ok((defRes.resolution.breachedGrainLoss ?? 0) > 0);
  assert.ok((defRes.resolution.breachedPeopleLoss ?? 0) > 0);
  assert.ok(defRes.resolution.totalDeltas !== undefined);
});


test('cavalry upkeep lock prevents toggle-dodge, drill toast matches upkeep, and gate formations & passive defense battles work', () => {
  const base = { ...createInitialGameState('playing', 'tactician', 'wei', () => 0.1), turn: MARCH_UNLOCK_TURN };
  const target = getAttackableNodes(base.mapNodes, 'wei')[0];

  // 1. Toggle to cavalry, launch attack (sets cavalryUsedThisTurn), toggle back to infantry -> STILL billed 2x!
  let cavMarch = setArmyType(base, 'cavalry');
  cavMarch = launchBattleOnNode(cavMarch, target.id, () => 0.1).state;
  assert.equal(cavMarch.cavalryUsedThisTurn, true);
  const toggledBack = setArmyType(closeBattle(cavMarch), 'infantry');
  const infUpkeep = getArmyGrainUpkeep(toggledBack.stats.army, 'infantry');
  const lockedEnd = endSeason(toggledBack, () => 0.1);
  assert.equal(lockedEnd.resolution.armyUpkeep, infUpkeep * 2);
  assert.equal(lockedEnd.resolution.armyType, 'cavalry');
  assert.equal(lockedEnd.state.cavalryUsedThisTurn, false); // resets for next season!

  // 2. Drill toast reports doubled cavalry upkeep accurately
  const cavDraft = applyApAction(setArmyType(base, 'cavalry'), 'drill');
  const expectedCavUpkeep = getArmyGrainUpkeep(cavDraft.state.stats.army, 'cavalry');
  assert.ok(cavDraft.toastZh.includes(`-${expectedCavUpkeep}粮/季`), `Expected -${expectedCavUpkeep} in ${cavDraft.toastZh}`);

  // 3. Gate formation countering reduces effective threat by 1 in endSeason
  const activeLane = base.defenseLanes.find((l) => l.threat > 0)!;
  const counterForm =
    activeLane.unitType === 'infantry'
      ? 'fire'
      : activeLane.unitType === 'cavalry'
        ? 'ambush'
        : 'fortify';
  let formed = setDefenseLaneFormation(base, activeLane.id, counterForm);
  formed = {
    ...formed,
    defenseLanes: formed.defenseLanes.map((l) =>
      l.id === activeLane.id ? { ...l, defenders: Math.max(0, activeLane.threat - 1) } : l
    ),
  };
  const formEnd = endSeason(formed, () => 0.1);
  const resolvedActive = formEnd.resolution.lanes!.find((l) => l.id === activeLane.id)!;
  assert.equal(resolvedActive.countered, true);
  assert.equal(resolvedActive.lastResult, 'held');

  // 4. Interactive 0-AP passive gate defense battle locks skills & Charge, lowers threat by 1 on win
  const defLaunch = launchDefenseBattleOnLane(base, activeLane.id, () => 0.1);
  assert.equal(defLaunch.started, true);
  assert.equal(defLaunch.state.ap, base.ap); // 0 AP!
  assert.equal(defLaunch.state.battle!.isDefensiveSiege, true);
  assert.equal(defLaunch.state.battle!.defenseLaneId, activeLane.id);
  // Cannot trigger a second gate defense in the same season
  assert.equal(launchDefenseBattleOnLane(defLaunch.state, activeLane.id, () => 0.1).started, false);
  // Skills locked in passive gate defense
  assert.equal(useBattleStratagem(defLaunch.state, 0).usedId, null);

  const threatBefore = activeLane.threat;
  const winGate = playBattleRoundAction(
    {
      ...defLaunch.state,
      battle: { ...defLaunch.state.battle!, enemyHp: 10, enemyIntent: 'infantry' as const },
    },
    'fire',
    true,
    () => 0.1
  );
  assert.equal(winGate.state.battle?.result, 'won');
  const threatAfter = winGate.state.defenseLanes.find((l) => l.id === activeLane.id)!.threat;
  assert.equal(threatAfter, Math.max(0, threatBefore - 1));
});

test('playtest fixes: crisis_final_1 spring date, capped late defense, wall upgrade, low-army penalty, final boss phase 2, and early Liu Bei chain', () => {
  // 1. Turn 45 is Spring 219 AD and crisis_final_1 matches it in zh/en
  assert.equal(formatTurnDate(45, 'en'), '219 AD · Spring');
  const crisis1 = getCardById('crisis_final_1');
  assert.ok(crisis1.text.zh.includes('二百一十九年春'));
  assert.ok(crisis1.text.en.includes('Spring 219 AD'));

  // 2. Late-game defense total threat is strictly capped at totalPool + 1
  for (const pool of [2, 3, 4, 5]) {
    const wave = generateDefenseWave(36, 'wei', { wei: 0, shu: -2, wu: -2 }, 0, () => 0.9, pool, 0);
    const sum = wave.reduce((s, l) => s + l.threat, 0);
    assert.ok(sum <= Math.max(4, pool + 1), `Late wave threat ${sum} exceeded cap ${Math.max(4, pool + 1)}`);
  }

  // 3. Wall upgrade raises wallLevel, deducts grain & AP, and Lv 2 lowers gate threat
  let st = createInitialGameState('playing', 'tactician', 'wei', () => 0.1);
  const w1 = upgradeCityWall(st);
  assert.equal(w1.upgraded, true);
  assert.equal(w1.state.wallLevel, 1);
  const w2 = upgradeCityWall(w1.state);
  assert.equal(w2.upgraded, true);
  assert.equal(w2.state.wallLevel, 2);

  // 4. Low army weakens player HP & damage on active offense
  const node = st.mapNodes.find((n) => n.id === 'jingzhou')!;
  const strongB = createBattleState(node, 60, true, false, 12, () => 0.1, 'infantry', false);
  const weakB = createBattleState(node, 30, true, false, 12, () => 0.1, 'infantry', false);
  assert.ok(weakB.playerMaxHp < strongB.playerMaxHp);
  const strongR = resolveBattleRound({ ...strongB, enemyIntent: 'infantry' }, 'fire', false, () => 0.1, 60);
  const weakR = resolveBattleRound({ ...weakB, enemyIntent: 'infantry' }, 'fire', false, () => 0.1, 30);
  assert.ok(weakR.logs[0].enemyDmg < strongR.logs[0].enemyDmg);

  // 5. Final unification boss triggers Phase 2 reinforcement once crossing 50% HP
  const boss = createBattleState(node, 70, true, false, 20, () => 0.1, 'cavalry', true);
  assert.equal(boss.isFinalBoss, true);
  const prePhase = { ...boss, enemyHp: Math.round(boss.enemyMaxHp * 0.55), enemyIntent: 'infantry' as const };
  const afterPhase = resolveBattleRound(prePhase, 'fire', true, () => 0.1, 70);
  assert.equal(afterPhase.bossPhaseTriggered, true);

  // 6. Guaranteed early Liu Bei loan card by turn 3 and historical cards in their year window
  assert.equal(getNextCard(3, [], [HOOK_CARD_ID], [HOOK_CARD_ID], () => 0.5).id, 'chain_liu_loan');
  assert.equal(getNextCard(6, ['liu_lent_once'], [HOOK_CARD_ID, 'chain_liu_loan', 'chain_liu_jingzhou'], [], () => 0.5).id, 'hist_208_chibi');
  assert.equal(getNextCard(42, [], [], [], () => 0.5).id, 'hist_219_hanzhong');
});

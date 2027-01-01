import test from 'node:test';
import assert from 'node:assert/strict';
import {
  applyApAction,
  applyChoice,
  applyDiplomacy,
  assignGarrisonToken,
  canUseThirdChoice,
  checkFailureEnding,
  createInitialGameState,
  DIPLOMACY_COOLDOWN_TURNS,
  endSeason,
  getDiplomacyCooldown,
  getEraMultiplier,
  getNextCard,
  getSeasonalPressure,
  launchBattleOnNode,
  MAX_AP_PER_SEASON,
  MAX_TURNS,
  playBattleRoundAction,
  resolveVictoryEnding,
  STREAK_THRESHOLD,
  unassignGarrisonToken,
  useStratagem,
} from './engine';
import { getCounterOutcome, isTimingSweetSpot } from './battle';
import { countOwnedNodes, DOMINATION_THRESHOLD, getAttackableNodes, getMapIncome } from './map';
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

test('garrison tokens assign/unassign cleanly and prevent breaches on End Season', () => {
  let state = createInitialGameState('playing', 'tactician', 'wei', () => 0.1);
  const initialPool = state.garrisonTokens;
  // Fill every threatened lane up to threat level
  for (const lane of state.defenseLanes) {
    for (let i = 0; i < lane.threat; i++) {
      state = assignGarrisonToken(state, lane.id);
    }
  }
  const laneWithDef = state.defenseLanes.find((l) => l.defenders > 0)!;
  const afterUnassign = unassignGarrisonToken(state, laneWithDef.id);
  assert.equal(afterUnassign.garrisonTokens, state.garrisonTokens + 1);
  assert.ok(initialPool >= 3);

  const resolved = endSeason(state, () => 0.1);
  assert.equal(resolved.resolution.breachedLanes, 0);
  assert.ok(resolved.resolution.heldLanes >= 2);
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
  const launched = launchBattleOnNode(afterDrill.state, targets[0].id, () => 0.1);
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

  let state = createInitialGameState('playing', 'tactician', 'wei', () => 0.1);
  const target = getAttackableNodes(state.mapNodes, 'wei')[0];
  state = launchBattleOnNode(state, target.id, () => 0.1).state;
  const startOwned = countOwnedNodes(state.mapNodes, 'wei');

  // Force low enemy HP to confirm clean capture
  state = { ...state, battle: { ...state.battle!, enemyHp: 12, enemyIntent: 'infantry' } };
  const won = playBattleRoundAction(state, 'fire', true, () => 0.1);
  assert.equal(won.capturedNode, true);
  assert.equal(countOwnedNodes(won.state.mapNodes, 'wei'), startOwned + 1);

  // Capturing 7th territory triggers unification victory immediately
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
  assert.equal(unified.endingId, 'victory_three_kingdoms');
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
  assert.equal(resolveVictoryEnding({ wei: 0, shu: 1, wu: -1 }, ['empty_fort']), 'victory_hermit');

  let streakState = createInitialGameState('playing', 'tactician', 'wei', () => 0.25);
  streakState = { ...streakState, streak: STREAK_THRESHOLD - 1 };
  const sStep = applyChoice(streakState, 'third', () => 0.25);
  assert.ok(sStep.stratagemGranted !== null);
  assert.equal(formatTurnDate(48, 'en'), '219 AD · Winter');
  assert.equal(ALL_ENDINGS.length, 10);
});

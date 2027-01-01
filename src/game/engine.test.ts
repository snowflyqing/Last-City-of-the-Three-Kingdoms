import test from 'node:test';
import assert from 'node:assert/strict';
import {
  applyChoice,
  checkFailureEnding,
  createInitialGameState,
  getEraMultiplier,
  getNextCard,
  getSeasonalPressure,
  MAX_TURNS,
  resolveVictoryEnding,
  STREAK_THRESHOLD,
  useStratagem,
} from './engine';
import { FINAL_CRISIS_IDS, HOOK_CARD_ID } from './cards';
import { formatTurnDate } from './i18n';
import { ALL_ENDINGS } from './endings';

test('starts with the Cao Cao hook card and balanced stats at 50', () => {
  const state = createInitialGameState('playing');
  assert.equal(state.turn, 1);
  assert.equal(state.currentCard.id, HOOK_CARD_ID);
  assert.deepEqual(state.stats, { grain: 50, people: 50, army: 50, fame: 50 });
  assert.equal(state.stratagems, 1);
});

test('applying a choice scales by era multiplier, mutates factions, flags, and advances turn', () => {
  const initial = createInitialGameState('playing');
  const step = applyChoice(initial, 'left', () => 0.1);
  assert.equal(step.ended, false);
  assert.equal(step.state.turn, 2);
  // Early era multiplier is 1.1x -> Math.round(-14 * 1.1) = -15
  assert.equal(step.state.stats.grain, 35);
  assert.equal(step.state.factions.wei, 1);
  assert.equal(step.state.factions.shu, -1);
  assert.ok(step.state.flags.includes('cao_first_yield'));
});

test('era multiplier escalates across the 12-year reign', () => {
  assert.ok(getEraMultiplier(1) < getEraMultiplier(20));
  assert.ok(getEraMultiplier(20) < getEraMultiplier(36));
});

test('winter attrition and hostile factions apply real seasonal pressure', () => {
  const winterClean = getSeasonalPressure(4, { wei: 0, shu: 0, wu: 0 });
  assert.equal(winterClean.winterHit, true);
  assert.equal(winterClean.deltas.grain, -4);
  assert.equal(winterClean.hostileFactions.length, 0);

  const lateHostile = getSeasonalPressure(28, { wei: -2, shu: -2, wu: -2 });
  assert.equal(lateHostile.winterHit, true);
  assert.equal(lateHostile.deltas.grain, -8); // -5 winter + -3 Wu blockade
  assert.equal(lateHostile.deltas.army, -3); // Wei raid
  assert.equal(lateHostile.deltas.fame, -3); // Shu smear
  assert.equal(lateHostile.hostileFactions.length, 3);
});

test('boundary conditions trigger all 8 failure endings', () => {
  assert.equal(checkFailureEnding({ grain: 0, people: 50, army: 50, fame: 50 }), 'grain_low');
  assert.equal(checkFailureEnding({ grain: 100, people: 50, army: 50, fame: 50 }), 'grain_high');
  assert.equal(checkFailureEnding({ grain: 50, people: 0, army: 50, fame: 50 }), 'people_low');
  assert.equal(checkFailureEnding({ grain: 50, people: 100, army: 50, fame: 50 }), 'people_high');
  assert.equal(checkFailureEnding({ grain: 50, people: 50, army: 0, fame: 50 }), 'army_low');
  assert.equal(checkFailureEnding({ grain: 50, people: 50, army: 100, fame: 50 }), 'army_high');
  assert.equal(checkFailureEnding({ grain: 50, people: 50, army: 50, fame: 0 }), 'fame_low');
  assert.equal(checkFailureEnding({ grain: 50, people: 50, army: 50, fame: 100 }), 'fame_high');
  assert.equal(checkFailureEnding({ grain: 50, people: 50, army: 50, fame: 50 }), null);
});

test('final siege wave cards appear sequentially in turns 45..48', () => {
  const start = MAX_TURNS - FINAL_CRISIS_IDS.length + 1;
  for (let i = 0; i < FINAL_CRISIS_IDS.length; i++) {
    const card = getNextCard(start + i, [], [], null, () => 0.5);
    assert.equal(card.id, FINAL_CRISIS_IDS[i]);
  }
});

test('victory ending resolves secret hermit ending when no faction is hostile and stratagem remains', () => {
  assert.equal(resolveVictoryEnding({ wei: 0, shu: 1, wu: -1 }, 1), 'victory_hermit');
  assert.equal(resolveVictoryEnding({ wei: -2, shu: 1, wu: 0 }, 2), 'victory_three_kingdoms');
  assert.equal(resolveVictoryEnding({ wei: 0, shu: 1, wu: 0 }, 0), 'victory_three_kingdoms');
});

test('stratagem pulls critical stats gently toward 50 and decrements count', () => {
  const state = {
    ...createInitialGameState('playing'),
    stats: { grain: 10, people: 90, army: 50, fame: 20 },
    stratagems: 1,
  };
  const next = useStratagem(state, () => 0.2);
  assert.equal(next.stratagems, 0);
  assert.equal(next.stats.grain, 19); // +9 cap
  assert.equal(next.stats.people, 81); // -9 cap
  assert.equal(next.stats.army, 50);
  assert.ok(next.stats.fame > 20);
});

test('tightened balanced streak grants advisor and extra stratagem', () => {
  let state = createInitialGameState('playing');
  state = { ...state, streak: STREAK_THRESHOLD - 1, stratagems: 1 };
  const step = applyChoice(state, 'left', () => 0.25);
  assert.equal(step.stratagemGranted, true);
  assert.equal(step.advisorJoined, true);
  assert.equal(step.state.stratagems, 2);
  assert.equal(step.state.streak, 0);
});

test('date formatting and endings catalog are valid', () => {
  assert.equal(formatTurnDate(1, 'zh'), '建安十三年 · 春');
  assert.equal(formatTurnDate(48, 'en'), '219 AD · Winter');
  assert.equal(ALL_ENDINGS.length, 10);
});

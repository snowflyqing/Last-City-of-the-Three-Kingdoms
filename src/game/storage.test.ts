import test from 'node:test';
import assert from 'node:assert/strict';
import { getDefaultSave, loadSave, persistSave, recordRunResult, savePreferences } from './storage';

test('loadSave and persistSave fall back to memory when window.localStorage getter throws SecurityError', () => {
  const originalDescriptor = Object.getOwnPropertyDescriptor(globalThis, 'window');
  const blockedWindow = {};
  Object.defineProperty(blockedWindow, 'localStorage', {
    configurable: true,
    get() {
      const err = new Error('Access to localStorage is denied');
      err.name = 'SecurityError';
      throw err;
    },
  });

  Object.defineProperty(globalThis, 'window', {
    configurable: true,
    writable: true,
    value: blockedWindow,
  });

  try {
    const initial = loadSave();
    assert.deepEqual(initial, getDefaultSave());

    const withPrefs = savePreferences(initial, { locale: 'en', muted: true, preferredKingdom: 'shu' });
    assert.equal(withPrefs.locale, 'en');
    assert.equal(withPrefs.muted, true);
    assert.equal(withPrefs.preferredKingdom, 'shu');

    const reloadedAfterPrefs = loadSave();
    assert.equal(reloadedAfterPrefs.locale, 'en');
    assert.equal(reloadedAfterPrefs.muted, true);
    assert.equal(reloadedAfterPrefs.preferredKingdom, 'shu');

    const { next, isNewBest, isNewEnding } = recordRunResult(reloadedAfterPrefs, 7, 'grain_low');
    assert.equal(isNewBest, true);
    assert.equal(isNewEnding, true);
    assert.equal(next.bestTurns, 7);
    assert.equal(next.totalRuns, 1);
    assert.deepEqual(next.unlockedEndings, ['grain_low']);

    const reloadedAfterRun = loadSave();
    assert.equal(reloadedAfterRun.bestTurns, 7);
    assert.equal(reloadedAfterRun.totalRuns, 1);
    assert.deepEqual(reloadedAfterRun.unlockedEndings, ['grain_low']);

    // Mutating returned array does not corrupt internal memory save
    reloadedAfterRun.unlockedEndings.push('army_low');
    assert.deepEqual(loadSave().unlockedEndings, ['grain_low']);

    persistSave(getDefaultSave());
    assert.deepEqual(loadSave(), getDefaultSave());
  } finally {
    if (originalDescriptor) {
      Object.defineProperty(globalThis, 'window', originalDescriptor);
    } else {
      delete (globalThis as { window?: unknown }).window;
    }
  }
});

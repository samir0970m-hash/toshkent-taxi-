import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  formatShortPlayerId,
  validateCharacterType,
  validatePlayerName,
} from './profileRules.ts';
import {
  beginEnterCar,
  beginExitCar,
  createInitialCarInteraction,
  isNearDriverDoor,
  stepCarInteraction,
  type CarInteractionSnapshot,
} from './carInteractionFsm.ts';

describe('profileRules', () => {
  it('validates player names between 3 and 16 characters', () => {
    assert.equal(validatePlayerName('').ok, false);
    assert.equal(validatePlayerName('ab').ok, false);
    assert.equal(validatePlayerName('Samir').ok, true);
    assert.equal(validatePlayerName('Toshkent_King').ok, true);
    assert.equal(validatePlayerName('A'.repeat(17)).ok, false);
    assert.equal(validatePlayerName('bad<>name').ok, false);
  });

  it('validates character gender safely', () => {
    assert.equal(validateCharacterType('female'), 'female');
    assert.equal(validateCharacterType('male'), 'male');
    assert.equal(validateCharacterType('unknown'), 'male');
  });

  it('formats short readable player IDs', () => {
    assert.equal(formatShortPlayerId('abc123def456'), 'UZ-ABC1-F456');
  });
});

describe('carInteractionFsm', () => {
  it('detects proximity to driver door on the left side of the car', () => {
    assert.equal(isNearDriverDoor(-1.4, 0, 0, 0, 0, 3.0), true);
    assert.equal(isNearDriverDoor(10, 10, 0, 0, 0, 3.0), false);
  });

  it('walks through the complete enter-car -> open door -> sit -> close -> start engine -> drive sequence', () => {
    let snap: CarInteractionSnapshot = {
      ...createInitialCarInteraction(),
      state: 'on_foot',
      doorTarget: 0,
      engineOn: false,
      animationName: 'Idle',
    };

    snap = beginEnterCar(snap);
    assert.equal(snap.state, 'approaching_car');

    const seenEvents: string[] = [];
    for (let i = 0; i < 60 && snap.state !== 'driving'; i++) {
      const res = stepCarInteraction(snap, 0.12);
      snap = res.next;
      seenEvents.push(...res.events);
    }

    assert.equal(snap.state, 'driving');
    assert.equal(snap.engineOn, true);
    assert.equal(snap.doorTarget, 0);
    assert.ok(seenEvents.includes('door_open'));
    assert.ok(seenEvents.includes('door_close'));
    assert.ok(seenEvents.includes('engine_start'));
    assert.ok(seenEvents.includes('entered'));
  });

  it('walks through the exit-car -> open door -> exit -> close door -> on_foot sequence', () => {
    let snap = createInitialCarInteraction();
    snap = beginExitCar(snap);
    assert.equal(snap.state, 'stopping_for_exit');

    const seenEvents: string[] = [];
    for (let i = 0; i < 50 && snap.state !== 'on_foot'; i++) {
      const res = stepCarInteraction(snap, 0.12);
      snap = res.next;
      seenEvents.push(...res.events);
    }

    assert.equal(snap.state, 'on_foot');
    assert.equal(snap.engineOn, false);
    assert.equal(snap.doorTarget, 0);
    assert.ok(seenEvents.includes('door_open'));
    assert.ok(seenEvents.includes('door_close'));
    assert.ok(seenEvents.includes('exited'));
  });
});

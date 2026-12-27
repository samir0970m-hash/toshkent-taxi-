import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  CAR_WASH_ZONE,
  CITY_SPEED_LIMIT_KMH,
  FOOTBALL_ZONE,
  HIGHWAY_SPEED_LIMIT_KMH,
  HOSPITAL_ZONE,
  PITCH_HALF_L,
  RESERVED_FACILITY_BOXES,
  SMARTPHONE_POIS,
  computeDirtAccumulation,
  createAmbulanceMission,
  createIdleCarWashState,
  createInitialFootballState,
  evaluateTrafficViolation,
  getSpeedLimitAt,
  kickFootballBall,
  stepCarWash,
  stepFootballBall,
} from './cityFacilitiesRules.ts';
import {
  MAX_WORLD_PLAYERS,
  generateDisplayPlayerId,
  sanitizeDirectMessage,
  sanitizeFootballKick,
} from './multiplayerRules.ts';

describe('cityFacilitiesRules', () => {
  it('progresses car wash FSM smoothly from spraying through done', () => {
    let state: ReturnType<typeof createIdleCarWashState> = { ...createIdleCarWashState(), phase: 'spraying', paid: true };
    const seen = new Set<string>();
    let finished = false;
    for (let i = 0; i < 65; i++) {
      const res = stepCarWash(state, 0.2);
      state = res.next;
      seen.add(state.phase);
      if (res.finishedNow) finished = true;
    }
    assert.equal(finished, true);
    assert.equal(state.phase, 'done');
    assert.equal(state.progress, 1);
    assert.ok(seen.has('soaping'));
    assert.ok(seen.has('brushing'));
    assert.ok(seen.has('rinsing'));
    assert.ok(seen.has('drying'));
  });

  it('accumulates dirt faster in rain and clamps to [0, 100]', () => {
    const dry = computeDirtAccumulation(10, 60, false, 1);
    const wet = computeDirtAccumulation(10, 60, true, 1);
    assert.ok(wet > dry);
    assert.equal(computeDirtAccumulation(99.9, 120, true, 1), 100);
    assert.equal(computeDirtAccumulation(15, 0, true, 1), 15);
  });

  it('simulates football ball kicks, wall bounces, and scores goals on both ends', () => {
    let ball = createInitialFootballState();
    ball = kickFootballBall(ball, 0, 1, 22, 0.15);
    let scoredBlue = false;
    for (let i = 0; i < 120; i++) {
      const res = stepFootballBall(ball, 0.03);
      ball = res.next;
      if (res.scoredTeam === 'blue') {
        scoredBlue = true;
        break;
      }
    }
    assert.equal(scoredBlue, true);
    assert.equal(ball.scoreBlue, 1);
    assert.equal(ball.x, 0);
    assert.equal(ball.z, 0);
    assert.ok(PITCH_HALF_L > 10);
  });

  it('enforces 180 km/h speed limits and evaluates traffic violations safely', () => {
    assert.equal(CITY_SPEED_LIMIT_KMH, 180);
    assert.equal(HIGHWAY_SPEED_LIMIT_KMH, 180);
    assert.equal(getSpeedLimitAt(0, 40), CITY_SPEED_LIMIT_KMH);
    assert.equal(getSpeedLimitAt(800, 0), HIGHWAY_SPEED_LIMIT_KMH);
    assert.equal(evaluateTrafficViolation(70, 60, 0).violation, false);
    const v = evaluateTrafficViolation(95, 60, 0);
    assert.equal(v.violation, true);
    assert.ok(v.fine >= 25000);
    assert.equal(evaluateTrafficViolation(120, 60, 5).violation, false);
  });

  it('generates ambulance missions and reserves all facility zones cleanly', () => {
    const m = createAmbulanceMission(2);
    assert.equal(m.stage, 'to_patient');
    assert.ok(m.reward >= 85000);
    assert.ok(RESERVED_FACILITY_BOXES.length >= 4);
    assert.ok(SMARTPHONE_POIS.some((p) => p.id === 'car_wash' && p.x === CAR_WASH_ZONE.x));
    assert.ok(SMARTPHONE_POIS.some((p) => p.id === 'hospital' && p.x === HOSPITAL_ZONE.x));
    assert.ok(SMARTPHONE_POIS.some((p) => p.id === 'football' && p.x === FOOTBALL_ZONE.x));
  });
});

describe('multiplayer friends & voice helpers', () => {
  it('generates stable unique UZ numeric player IDs and supports 50 players', () => {
    const a = generateDisplayPlayerId('p_abc123_xyz');
    const b = generateDisplayPlayerId('p_abc123_xyz');
    const c = generateDisplayPlayerId('p_other_999');
    assert.equal(a, b);
    assert.match(a, /^UZ-\d{6}$/);
    assert.notEqual(a, c);
    assert.ok(MAX_WORLD_PLAYERS >= 50);
  });

  it('sanitizes direct messages and football kick payloads safely', () => {
    assert.equal(sanitizeDirectMessage('  Salom do‘stim!  '), 'Salom do‘stim!');
    assert.equal(sanitizeDirectMessage('   '), '');
    const k = sanitizeFootballKick({ dirX: 1, dirZ: 0, power: 999, lift: 5 });
    assert.equal(k.power, 26);
    assert.equal(k.lift, 0.65);
  });
});

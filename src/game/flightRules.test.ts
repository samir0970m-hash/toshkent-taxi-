import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  AIRPORT_FLIGHTS,
  createInitialWeatherAccumulation,
  startFlight,
  stepFlightState,
  stepWeatherAccumulation,
} from './flightRules.ts';
import { detectInsultText } from './prisonAndWorldRules.ts';

describe('flightRules & insult detection', () => {
  it('detects Uzbek, Russian, and English insults while allowing polite speech', () => {
    assert.equal(detectInsultText('Salom, qalaysiz?'), false);
    assert.equal(detectInsultText('Bu yerdan aeroportga qanday boriladi?'), false);
    assert.equal(detectInsultText('Sen ahmoq ekansan!'), true);
    assert.equal(detectInsultText('Ey tentak, yo‘qol!'), true);
    assert.equal(detectInsultText('дурак'), true);
    assert.equal(detectInsultText('fuck you idiot'), true);
  });

  it('steps an airport flight through boarding -> taxiing -> takeoff -> cruising -> landing -> arrived', () => {
    let state = startFlight('Toshkent', 'samarqand');
    const seen = new Set<string>([state.phase]);
    let arrived = false;
    for (let i = 0; i < 40 && !arrived; i += 1) {
      const res = stepFlightState(state, 0.5);
      state = res.next;
      seen.add(state.phase);
      if (res.arrivedNow) arrived = true;
    }
    assert.equal(arrived, true);
    assert.ok(seen.has('boarding'));
    assert.ok(seen.has('taxiing'));
    assert.ok(seen.has('takeoff'));
    assert.ok(seen.has('cruising'));
    assert.ok(seen.has('landing'));
    assert.ok(seen.has('arrived'));
    assert.ok(AIRPORT_FLIGHTS.some((f) => f.id === 'amerika'));
  });

  it('accumulates rain puddles and snowdrifts progressively and dries/melts after clear weather', () => {
    let acc = createInitialWeatherAccumulation();
    for (let i = 0; i < 10; i += 1) acc = stepWeatherAccumulation(acc, 'rain', 1);
    assert.ok(acc.rainLevel > 0.65);
    assert.equal(acc.snowLevel, 0);

    // Switching to snow melts rain and accumulates snow
    for (let i = 0; i < 12; i += 1) acc = stepWeatherAccumulation(acc, 'snow', 1);
    assert.ok(acc.snowLevel > 0.65);
    assert.ok(acc.rainLevel < 0.05);

    // Clear weather melts snow gradually (lingers rather than disappearing instantly)
    acc = stepWeatherAccumulation(acc, 'clear', 2);
    assert.ok(acc.snowLevel > 0.5);
  });
});

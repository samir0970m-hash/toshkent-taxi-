import test from 'node:test';
import assert from 'node:assert/strict';
import {
  clampToGuardrail,
  cycleVisualFilter,
  getHighwayLampCount,
  getVisualFilterLabelUz,
  isInsideXiva,
  XIVA_CENTER,
} from './cityExpansionRules.ts';
import { getRegionNameAt } from './expansionRules.ts';
import { FAST_TRAVEL_DESTINATIONS } from './worldExpansionCatalog.ts';

test('visual filter cycles cleanly natural -> cinema -> neon -> natural', () => {
  assert.equal(cycleVisualFilter('natural'), 'cinema');
  assert.equal(cycleVisualFilter('cinema'), 'neon');
  assert.equal(cycleVisualFilter('neon'), 'natural');
  assert.equal(getVisualFilterLabelUz('natural'), 'Tabiiy');
  assert.equal(getVisualFilterLabelUz('cinema'), 'Kino');
  assert.equal(getVisualFilterLabelUz('neon'), 'Neon');
});

test('Xiva city is registered in fast travel destinations and region detection', () => {
  const xiva = FAST_TRAVEL_DESTINATIONS.find((d) => d.id === 'xiva');
  assert.ok(xiva);
  assert.equal(isInsideXiva(XIVA_CENTER.x, XIVA_CENTER.z), true);
  assert.equal(isInsideXiva(0, 36), false);
  assert.equal(getRegionNameAt(XIVA_CENTER.x, XIVA_CENTER.z), 'Xiva');
  assert.equal(getRegionNameAt(-1450, 20), 'Samarqand');
});

test('clampToGuardrail keeps cars safely inside paved road edges', () => {
  assert.equal(clampToGuardrail(0, 0, 11), 0);
  assert.equal(clampToGuardrail(16, 0, 11), 11);
  assert.equal(clampToGuardrail(-19, 0, 11), -11);
});

test('getHighwayLampCount computes deterministic lamp counts', () => {
  assert.equal(getHighwayLampCount(420, 42), 10);
  assert.equal(getHighwayLampCount(0, 42), 0);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { HOUSES, SERVICE_LOCATIONS, VISUAL_TUNING_OPTIONS } from './data.ts';
import { AIRPORT_FLIGHTS } from './flightRules.ts';
import { HOUSE_INTERIOR_THEMES } from './prisonAndWorldRules.ts';
import { FAST_TRAVEL_DESTINATIONS } from './worldExpansionCatalog.ts';
import { getCityName, groundHeightAt, isOnRoad } from './worldLayout.ts';
import { createDefaultSave, purchaseHouse, purchaseVisualTuning } from './rules.ts';
import { generateYandexDriverOrders } from './yandexRules.ts';

test('Dubai city district, flights, fast travel, and luxury houses are wired cleanly', () => {
  assert.ok(SERVICE_LOCATIONS.dubai);
  assert.ok(getCityName(1080, 1150).startsWith('Dubay'));
  assert.equal(groundHeightAt(1080, 1150), 0);
  assert.equal(isOnRoad(1080, 1150), true);
  assert.ok(AIRPORT_FLIGHTS.some((f) => f.id === 'dubai'));
  assert.ok(FAST_TRAVEL_DESTINATIONS.some((d) => d.id === 'dubai'));

  assert.equal(HOUSES.length, 16);
  assert.ok(HOUSES.some((h) => h.id === 'dubai_marina_penthouse'));
  assert.ok(HOUSES.some((h) => h.id === 'palm_jumeirah_villa'));
  assert.ok(HOUSE_INTERIOR_THEMES.dubai_marina_penthouse);
  assert.ok(HOUSE_INTERIOR_THEMES.palm_jumeirah_villa);

  const rich = { ...createDefaultSave(), money: 250_000_000 };
  const bought = purchaseHouse(rich, 'palm_jumeirah_villa');
  assert.equal(bought.ok, true);
  assert.ok(bought.save.ownedHouses.includes('palm_jumeirah_villa'));
});

test('Garage tuning shop supports expanded wheel rims and neon underglow colors', () => {
  const rimIds = VISUAL_TUNING_OPTIONS.rims.map((r) => r.id);
  assert.ok(rimIds.includes('chrome'));
  assert.ok(rimIds.includes('bronze'));
  assert.ok(rimIds.includes('carbon'));

  const glowIds = VISUAL_TUNING_OPTIONS.underglow.map((g) => g.id);
  assert.ok(glowIds.includes('pink'));
  assert.ok(glowIds.includes('orange'));
  assert.ok(glowIds.includes('ice'));
  assert.ok(glowIds.includes('blue'));
  assert.ok(glowIds.includes('white'));

  const rich = { ...createDefaultSave(), money: 2_000_000 };
  const r1 = purchaseVisualTuning(rich, 'matiz', 'rims', 'chrome');
  assert.equal(r1.ok, true);
  assert.equal(r1.save.carVisualTuning?.matiz?.rims, 'chrome');

  const r2 = purchaseVisualTuning(r1.save, 'matiz', 'underglow', 'pink');
  assert.equal(r2.ok, true);
  assert.equal(r2.save.carVisualTuning?.matiz?.underglow, 'pink');
});

test('Incoming taxi/food order generator produces valid pickup coordinates and fares', () => {
  const orders = generateYandexDriverOrders(7, 0, 36, 4);
  assert.equal(orders.length, 4);
  for (const o of orders) {
    assert.ok(o.fare >= 5000);
    assert.ok(Number.isFinite(o.pickupX) && Number.isFinite(o.pickupZ));
    assert.ok(o.pickupLabel.length > 0 && o.dropoffLabel.length > 0);
  }
});

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  getCharacterScaleForAge,
  isKidAge,
  validatePlayerAge,
} from './profileRules.ts';
import { HOUSES, PARK_AND_CHARACTER_GALLERY, SERVICE_LOCATIONS } from './data.ts';
import { AIRPORT_FLIGHTS } from './flightRules.ts';
import { FAST_TRAVEL_DESTINATIONS } from './worldExpansionCatalog.ts';
import { getCityName, groundHeightAt } from './worldLayout.ts';

test('age validation and kid-size character scaling work correctly for 12- vs 13+', () => {
  assert.equal(validatePlayerAge(12).ok, true);
  assert.equal(validatePlayerAge(4).ok, false);
  assert.equal(validatePlayerAge(100).ok, false);
  assert.equal(isKidAge(12), true);
  assert.equal(isKidAge(9), true);
  assert.equal(isKidAge(13), false);
  assert.equal(getCharacterScaleForAge(12), 0.72);
  assert.equal(getCharacterScaleForAge(18), 1.0);
});

test('all 12 attached Park, Horse, Teen/Kid, and Man PNG assets exist on disk', () => {
  assert.equal(PARK_AND_CHARACTER_GALLERY.length, 12);
  for (const item of PARK_AND_CHARACTER_GALLERY) {
    const rel = item.src.replace(/^\//, '');
    const full = path.resolve(process.cwd(), 'public', rel);
    assert.equal(fs.existsSync(full), true, `Missing asset: ${full}`);
  }
});

test('Istirohat bogi and Ispaniya have flat ground, GPS pins, flights, fast travel, and new houses', () => {
  assert.equal(groundHeightAt(0, 760), 0);
  assert.equal(groundHeightAt(200, 1280), 0);
  assert.equal(getCityName(0, 760), 'Istirohat bog‘i');
  assert.equal(getCityName(200, 1280), 'Ispaniya');
  assert.ok(SERVICE_LOCATIONS.park);
  assert.ok(SERVICE_LOCATIONS.ispania);
  assert.ok(AIRPORT_FLIGHTS.some((f) => f.id === 'ispania'));
  assert.ok(FAST_TRAVEL_DESTINATIONS.some((d) => d.id === 'ispania'));
  assert.ok(HOUSES.some((h) => h.id === 'park_cottage'));
  assert.ok(HOUSES.some((h) => h.id === 'park_villa'));
  assert.ok(HOUSES.some((h) => h.id === 'madrid_casa'));
  assert.ok(HOUSES.some((h) => h.id === 'barcelona_villa'));
});

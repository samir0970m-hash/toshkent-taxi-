import test from 'node:test';
import assert from 'node:assert/strict';
import {
  cycleWeatherMode,
  getWeatherAtmosphereProfile,
  getWeatherLabelUz,
} from './weatherProfile.ts';

test('cycleWeatherMode rotates clear -> rain -> snow -> clear', () => {
  assert.equal(cycleWeatherMode('clear'), 'rain');
  assert.equal(cycleWeatherMode('rain'), 'snow');
  assert.equal(cycleWeatherMode('snow'), 'clear');
});

test('getWeatherLabelUz returns expected Uzbek labels', () => {
  assert.equal(getWeatherLabelUz('clear'), 'Ochiq');
  assert.equal(getWeatherLabelUz('rain'), 'Yomg‘ir');
  assert.equal(getWeatherLabelUz('snow'), 'Qor');
});

test('rain profile produces wet glossy surfaces, denser fog, and boosts exposure on lightning', () => {
  const clearDay = getWeatherAtmosphereProfile('clear', 'day', 0);
  const rainDay = getWeatherAtmosphereProfile('rain', 'day', 0);
  const rainFlash = getWeatherAtmosphereProfile('rain', 'day', 1);

  assert.equal(rainDay.wetnessFactor, 1);
  assert.equal(rainDay.frostFactor, 0);
  assert.ok(rainDay.roadRoughness < clearDay.roadRoughness);
  assert.ok(rainDay.fogFar < clearDay.fogFar);
  assert.ok(rainFlash.sunIntensity > rainDay.sunIntensity);
  assert.ok(rainFlash.hemiIntensity > rainDay.hemiIntensity);
  assert.ok(rainFlash.exposure > rainDay.exposure);
});

test('snow profile produces frosty ground, cooler fog, and elevated ambient brightness across all times', () => {
  for (const tod of ['sunrise', 'day', 'sunset', 'night'] as const) {
    const clear = getWeatherAtmosphereProfile('clear', tod);
    const snow = getWeatherAtmosphereProfile('snow', tod);
    assert.equal(snow.frostFactor, 1);
    assert.ok(snow.fogFar < clear.fogFar, `snow fogFar should be tighter in ${tod}`);
    assert.ok(snow.hemiIntensity > clear.hemiIntensity, `snow ambient should brighten ${tod}`);
    assert.ok(snow.roadRoughness < clear.roadRoughness, `snow roughness should shift in ${tod}`);
  }
});

test('lightningFlash is clamped to [0, 1]', () => {
  const clampedLow = getWeatherAtmosphereProfile('rain', 'night', -5);
  const zero = getWeatherAtmosphereProfile('rain', 'night', 0);
  const clampedHigh = getWeatherAtmosphereProfile('rain', 'night', 9);
  const one = getWeatherAtmosphereProfile('rain', 'night', 1);

  assert.equal(clampedLow.sunIntensity, zero.sunIntensity);
  assert.equal(clampedHigh.sunIntensity, one.sunIntensity);
});

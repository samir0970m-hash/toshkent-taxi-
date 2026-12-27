import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import {
  SPEEDOMETER_MAX_KMH,
  TACHOMETER_MAX_RPM,
  computeTargetRpm,
  getRpmZone,
  getSpeedZone,
  rpmToArcProgress,
  rpmToNeedleAngle,
  speedToNeedleAngle,
  stepNeedlePhysics,
} from './speedometer.ts';
import { CAR_MAP, CAR_PHOTO_GALLERY, PAINT_MAP } from './data.ts';

test('computeTargetRpm produces realistic RPM curves across gears and drift', () => {
  assert.equal(computeTargetRpm(0, 'P'), 0.85);
  assert.equal(computeTargetRpm(0, 'N'), 0.85);

  const g1Low = computeTargetRpm(5, '1', false);
  const g1High = computeTargetRpm(32, '1', false);
  assert.ok(g1High > g1Low + 2.5, 'RPM must climb strongly across 1st gear');

  const g1Drift = computeTargetRpm(22, '1', true);
  const g1Normal = computeTargetRpm(22, '1', false);
  assert.ok(g1Drift > g1Normal, 'Drift should kick RPM higher');

  const rev = computeTargetRpm(24, 'R', false);
  assert.ok(rev > 3.5 && rev <= TACHOMETER_MAX_RPM);
});

test('rpm and speed angle mappings and redline zones are bounded and accurate', () => {
  assert.equal(rpmToNeedleAngle(0), -120);
  assert.equal(rpmToNeedleAngle(TACHOMETER_MAX_RPM), 120);
  assert.equal(rpmToArcProgress(4), 0.5);
  assert.equal(getRpmZone(2.0), 'normal');
  assert.equal(getRpmZone(5.2), 'sport');
  assert.equal(getRpmZone(7.1), 'redline');

  assert.equal(speedToNeedleAngle(0), -120);
  assert.equal(speedToNeedleAngle(SPEEDOMETER_MAX_KMH), 120);
  assert.equal(getSpeedZone(145), 'redline');
});

test('stepNeedlePhysics animates smoothly with realistic spring overshoot and settles', () => {
  let rpm = 1.0;
  let vel = 0;
  let peak = rpm;
  for (let i = 0; i < 60; i++) {
    const step = stepNeedlePhysics(rpm, vel, 6.5, 1 / 60, 108, 12.2, TACHOMETER_MAX_RPM);
    rpm = step.value;
    vel = step.velocity;
    if (rpm > peak) peak = rpm;
  }
  assert.ok(peak > 6.5, `Expected subtle spring overshoot > 6.5, got ${peak.toFixed(3)}`);
  assert.ok(Math.abs(rpm - 6.5) < 0.25, `Expected settled near 6.5, got ${rpm.toFixed(3)}`);

  let spd = 0;
  let sVel = 0;
  for (let i = 0; i < 120; i++) {
    const step = stepNeedlePhysics(spd, sVel, 120, 1 / 60, 74, 12.5, SPEEDOMETER_MAX_KMH);
    spd = step.value;
    sVel = step.velocity;
  }
  assert.ok(Math.abs(spd - 120) < 0.5, `Expected speedometer settled near 120, got ${spd.toFixed(2)}`);
});

test('all attached cars, V-07 police, and interior furniture/art assets exist on disk', () => {
  const newCars = [
    'mini_cooper',
    'charger_srt',
    'porsche_911',
    'gtr_r35',
    'bugatti_chiron',
    'skyline_r34',
    'supra_mk4',
    'ranger_raptor',
    'bmw_m5',
    'cybertruck',
  ] as const;
  for (const id of newCars) {
    const spec = CAR_MAP[id];
    assert.ok(spec, `Missing CarSpec for ${id}`);
    assert.ok(PAINT_MAP[spec.defaultPaint], `Missing defaultPaint ${spec.defaultPaint} for ${id}`);
    const gallery = CAR_PHOTO_GALLERY[id];
    assert.ok(gallery && gallery.length > 0, `Missing gallery photo for ${id}`);
    for (const photo of gallery) {
      const diskPath = path.join(process.cwd(), 'public', photo.src);
      assert.equal(fs.existsSync(diskPath), true, `Missing car photo on disk: ${diskPath}`);
    }
  }
  const extraFiles = [
    'public/assets/aistudio/V-07_front_3q_1d55c185.png',
    'public/assets/aistudio/V-07_rear_3q_2495efb6.png',
    'public/assets/aistudio/V-07_side_fe16b995.png',
    'public/assets/aistudio/V-07_top_1ab117bd.png',
    'public/assets/aistudio/Wardrobe_front_3q_eadf3c63.png',
    'public/assets/aistudio/Wardrobe_side_9cc673c3.png',
    'public/assets/aistudio/Kitchen_front_3q_b70b0eaf.png',
    'public/assets/aistudio/Kitchen_side_eb4da4d7.png',
    'public/assets/aistudio/Tashkent_Terraprinter_side_edea9cf5.png',
    'public/assets/aistudio/Police_Officer_front_db3dee2d.png',
    'public/assets/aistudio/Police_Officer_front_3q_v2_3d41bba4.png',
    'public/assets/aistudio/Police_Officer_Mint_front_9852e31d.png',
    'public/assets/aistudio/Police_Officer_Mint_front_3q_v2_99c8fe34.png',
  ];
  for (const f of extraFiles) {
    assert.equal(fs.existsSync(path.join(process.cwd(), f)), true, `Missing asset reference: ${f}`);
  }
});

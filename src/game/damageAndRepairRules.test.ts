import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  applyCrashDamage,
  AUTO_REPAIR_ZONE,
  calculateRepairCost,
  computeZoneDeformation,
  createCleanCarDamage,
  createIdleRepairState,
  detectImpactZone,
  stepAutoRepair,
  type AutoRepairState,
} from './damageAndRepairRules.ts';

describe('damageAndRepairRules', () => {
  it('detects impact zone accurately from heading and push-out normal', () => {
    // Heading north (0 -> forward is +Z in engine math: sin=0, cos=1)
    assert.equal(detectImpactZone(0, 0, -1, 1), 'front');
    assert.equal(detectImpactZone(0, 0, 1, -1), 'rear');
    // Right vector for heading=0 is (+1, 0)
    assert.equal(detectImpactZone(0, -1, 0, 1), 'right');
    assert.equal(detectImpactZone(0, 1, 0, 1), 'left');
  });

  it('accumulates per-zone crumple damage and computes realistic deformation', () => {
    let dmg = createCleanCarDamage();
    assert.equal(dmg.overall, 0);
    assert.equal(calculateRepairCost(dmg), 0);

    dmg = applyCrashDamage(dmg, 'front', 0.85);
    assert.ok(dmg.front > 0.4);
    assert.equal(dmg.rear, 0);
    assert.ok(dmg.overall >= 25);
    assert.equal(dmg.hitCount, 1);

    const def = computeZoneDeformation(dmg);
    assert.ok(def.scaleZ < 1, 'Frontal crash should squash Z length');
    assert.ok(def.hoodTilt > 0.05, 'Frontal crash should lift/dent the hood');
    assert.ok(calculateRepairCost(dmg) >= 35000);
  });

  it('progresses Ustaxona repair FSM lifting -> hammering -> welding -> painting -> polishing -> done', () => {
    let state: AutoRepairState = { ...createIdleRepairState(), phase: 'lifting', progress: 0, cost: 95000 };
    const seen = new Set<string>([state.phase]);
    let finished = false;
    for (let i = 0; i < 60 && !finished; i += 1) {
      const res = stepAutoRepair(state, 0.15);
      state = res.next;
      seen.add(state.phase);
      if (res.finishedNow) finished = true;
    }
    assert.equal(finished, true);
    assert.equal(state.phase, 'done');
    assert.ok(seen.has('hammering'));
    assert.ok(seen.has('welding'));
    assert.ok(seen.has('painting'));
    assert.ok(seen.has('polishing'));
    assert.equal(AUTO_REPAIR_ZONE.x, 195);
    assert.equal(AUTO_REPAIR_ZONE.z, 65);
  });
});

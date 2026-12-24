import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { createDefaultSave } from './rules';
import {
  ROADSIDE_SERVICES,
  computeRoadsideCost,
  createDispatchedRoadsideSnapshot,
  createIdleRoadsideSnapshot,
  getDispatchProgress,
  payRoadsideService,
  stepAlongWaypoints,
} from './roadsideRules';

describe('roadsideRules', () => {
  it('computes rounded costs that rise as fuel drops', () => {
    const emptyFuelCost = computeRoadsideCost('fuel', 0);
    const halfFuelCost = computeRoadsideCost('fuel', 50);
    assert.ok(emptyFuelCost > halfFuelCost);
    assert.equal(emptyFuelCost % 1000, 0);
    assert.equal(emptyFuelCost, 80000);

    const towCost = computeRoadsideCost('tow', 0);
    assert.equal(towCost, 100000);
    assert.ok(towCost > emptyFuelCost);
  });

  it('creates idle and dispatched snapshots cleanly', () => {
    const idle = createIdleRoadsideSnapshot();
    assert.equal(idle.stage, 'idle');
    assert.equal(idle.serviceType, null);

    const dispatched = createDispatchedRoadsideSnapshot('fuel', 0, 'UNG Petro');
    assert.equal(dispatched.stage, 'dispatched');
    assert.equal(dispatched.etaSeconds, ROADSIDE_SERVICES.fuel.etaSeconds);
    assert.equal(dispatched.cost, computeRoadsideCost('fuel', 0));
    assert.equal(dispatched.targetStationName, 'UNG Petro');
    assert.equal(getDispatchProgress(dispatched), 0);
    assert.equal(getDispatchProgress({ ...dispatched, etaSeconds: 15 }), 0.5);
  });

  it('handles cash and bank card payments safely', () => {
    const save = {
      ...createDefaultSave(),
      money: 120000,
      bankBalance: 200000,
      hasBankCard: true,
    };

    const cashOk = payRoadsideService(save, 80000, 'cash');
    assert.equal(cashOk.ok, true);
    assert.equal(cashOk.save.money, 40000);
    assert.equal(cashOk.save.bankBalance, 200000);

    const cashFail = payRoadsideService({ ...save, money: 10000 }, 80000, 'cash');
    assert.equal(cashFail.ok, false);
    assert.equal(cashFail.save.money, 10000);

    const cardNoCard = payRoadsideService({ ...save, hasBankCard: false }, 80000, 'card');
    assert.equal(cardNoCard.ok, false);

    const cardOk = payRoadsideService(save, 100000, 'card');
    assert.equal(cardOk.ok, true);
    assert.equal(cardOk.save.bankBalance, 100000);
    assert.equal(cardOk.save.money, 120000);
  });

  it('steps rescue truck smoothly along orthogonal waypoints until arrival', () => {
    const waypoints = [
      { x: 0, z: 0 },
      { x: 30, z: 0 },
      { x: 30, z: 20 },
    ];
    let x = 0;
    let z = 0;
    let heading = 0;
    let idx = 0;
    let arrived = false;

    for (let i = 0; i < 60 && !arrived; i += 1) {
      const next = stepAlongWaypoints(x, z, heading, waypoints, idx, 15, 0.25);
      x = next.x;
      z = next.z;
      heading = next.heading;
      idx = next.waypointIndex;
      arrived = next.arrived;
    }

    assert.equal(arrived, true);
    assert.ok(Math.hypot(x - 30, z - 20) < 0.01);
  });
});

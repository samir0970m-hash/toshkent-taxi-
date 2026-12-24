import type { RoadsideServiceType, RoadsideSnapshot, SaveState } from './types';

export interface RoadsideServiceSpec {
  type: RoadsideServiceType;
  label: string;
  shortLabel: string;
  description: string;
  etaSeconds: number;
  baseCost: number;
  perPercentFuelCost: number;
  truckSpeed: number;
  workDuration: number;
}

export const ROADSIDE_SERVICES: Record<RoadsideServiceType, RoadsideServiceSpec> = {
  fuel: {
    type: 'fuel',
    label: 'Benzin yetkazib berish',
    shortLabel: 'Benzovoz',
    description: 'Xodim shaxsan kelib, bakni to‘ldirib beradi. To‘lov naqd yoki karta orqali.',
    etaSeconds: 30,
    baseCost: 35000,
    perPercentFuelCost: 450,
    truckSpeed: 15,
    workDuration: 6.5,
  },
  tow: {
    type: 'tow',
    label: 'Evakuator chaqirish',
    shortLabel: 'Evakuator',
    description: 'Mashina platformaga yuklanib, eng yaqin benzin shoxobchasiga olib boriladi.',
    etaSeconds: 35,
    baseCost: 85000,
    perPercentFuelCost: 150,
    truckSpeed: 13.5,
    workDuration: 4.5,
  },
};

export function createIdleRoadsideSnapshot(): RoadsideSnapshot {
  return {
    stage: 'idle',
    serviceType: null,
    etaSeconds: 0,
    totalEtaSeconds: 0,
    refuelProgress: 0,
    cost: 0,
    targetStationName: '',
    distanceMeters: 0,
  };
}

/** Calculates fair Uzbek soum price based on service type and missing fuel percentage. */
export function computeRoadsideCost(type: RoadsideServiceType, currentFuelPercent: number): number {
  const spec = ROADSIDE_SERVICES[type];
  const clampedFuel = Math.max(0, Math.min(100, currentFuelPercent));
  const missing = 100 - clampedFuel;
  const raw = spec.baseCost + missing * spec.perPercentFuelCost;
  // Round to nearest 1 000 so'm
  return Math.round(raw / 1000) * 1000;
}

export function createDispatchedRoadsideSnapshot(
  type: RoadsideServiceType,
  currentFuelPercent: number,
  targetStationName: string,
): RoadsideSnapshot {
  const spec = ROADSIDE_SERVICES[type];
  return {
    stage: 'dispatched',
    serviceType: type,
    etaSeconds: spec.etaSeconds,
    totalEtaSeconds: spec.etaSeconds,
    refuelProgress: 0,
    cost: computeRoadsideCost(type, currentFuelPercent),
    targetStationName,
    distanceMeters: 110,
  };
}

export type RoadsidePaymentMethod = 'cash' | 'card';

export interface RoadsidePaymentResult {
  ok: boolean;
  reason?: string;
  save: SaveState;
  paidAmount: number;
  method: RoadsidePaymentMethod;
}

/** Deducts roadside assistance payment from cash or bank card safely without going negative. */
export function payRoadsideService(
  save: SaveState,
  cost: number,
  method: RoadsidePaymentMethod,
): RoadsidePaymentResult {
  const safeCost = Math.max(0, Math.round(cost));
  if (method === 'cash') {
    if (save.money < safeCost) {
      return {
        ok: false,
        reason: 'Naqd pul yetarli emas! Karta bilan to‘lang.',
        save,
        paidAmount: 0,
        method,
      };
    }
    return {
      ok: true,
      save: {
        ...save,
        money: save.money - safeCost,
      },
      paidAmount: safeCost,
      method,
    };
  }

  // Card payment uses bankBalance (requires issued card or sufficient balance)
  const bankBal = save.bankBalance ?? 0;
  if (!save.hasBankCard) {
    return {
      ok: false,
      reason: 'Bank kartangiz yo‘q! Naqd pul bilan to‘lang.',
      save,
      paidAmount: 0,
      method,
    };
  }
  if (bankBal < safeCost) {
    return {
      ok: false,
      reason: 'Kartada mablag‘ yetarli emas! Naqd pul bilan to‘lang.',
      save,
      paidAmount: 0,
      method,
    };
  }
  return {
    ok: true,
    save: {
      ...save,
      bankBalance: bankBal - safeCost,
    },
    paidAmount: safeCost,
    method,
  };
}

export interface WaypointStepResult {
  x: number;
  z: number;
  heading: number;
  waypointIndex: number;
  arrived: boolean;
  remainingDistance: number;
}

/** Moves a rescue vehicle smoothly along orthogonal/road waypoints. */
export function stepAlongWaypoints(
  x: number,
  z: number,
  currentHeading: number,
  waypoints: ReadonlyArray<{ x: number; z: number }>,
  waypointIndex: number,
  speed: number,
  dt: number,
  arrivalRadius = 2.2,
): WaypointStepResult {
  if (waypoints.length === 0 || waypointIndex >= waypoints.length) {
    return {
      x,
      z,
      heading: currentHeading,
      waypointIndex: waypoints.length,
      arrived: true,
      remainingDistance: 0,
    };
  }

  let idx = waypointIndex;
  let nx = x;
  let nz = z;
  let heading = currentHeading;
  let remainingMove = Math.max(0, speed * dt);

  while (remainingMove > 0 && idx < waypoints.length) {
    const target = waypoints[idx];
    const dx = target.x - nx;
    const dz = target.z - nz;
    const dist = Math.hypot(dx, dz);

    if (dist <= arrivalRadius && idx < waypoints.length - 1) {
      idx += 1;
      continue;
    }

    if (dist > 0.001) {
      heading = Math.atan2(dx, dz);
    }

    if (dist <= remainingMove + arrivalRadius && idx === waypoints.length - 1) {
      nx = target.x;
      nz = target.z;
      idx = waypoints.length;
      break;
    }

    const step = Math.min(remainingMove, dist);
    if (dist > 0.001) {
      nx += (dx / dist) * step;
      nz += (dz / dist) * step;
    }
    remainingMove -= step;
    if (step >= dist - 0.001) {
      idx += 1;
    }
  }

  let remainingDistance = 0;
  if (idx < waypoints.length) {
    remainingDistance += Math.hypot(waypoints[idx].x - nx, waypoints[idx].z - nz);
    for (let i = idx; i < waypoints.length - 1; i += 1) {
      remainingDistance += Math.hypot(
        waypoints[i + 1].x - waypoints[i].x,
        waypoints[i + 1].z - waypoints[i].z,
      );
    }
  }

  return {
    x: nx,
    z: nz,
    heading,
    waypointIndex: idx,
    arrived: idx >= waypoints.length,
    remainingDistance,
  };
}

/** Progress ratio (0..1) for the dispatch countdown bar. */
export function getDispatchProgress(snapshot: RoadsideSnapshot): number {
  if (snapshot.totalEtaSeconds <= 0) return 0;
  const elapsed = snapshot.totalEtaSeconds - snapshot.etaSeconds;
  return Math.max(0, Math.min(1, elapsed / snapshot.totalEtaSeconds));
}

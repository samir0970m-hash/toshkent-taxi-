export type ImpactZone = 'front' | 'rear' | 'left' | 'right';

export interface CarDamageState {
  front: number; // 0..1
  rear: number; // 0..1
  left: number; // 0..1
  right: number; // 0..1
  overall: number; // 0..100 integer percentage
  hitCount: number;
}

export type RepairPhase =
  | 'idle'
  | 'lifting'
  | 'hammering'
  | 'welding'
  | 'painting'
  | 'polishing'
  | 'done';

export interface AutoRepairState {
  phase: RepairPhase;
  progress: number; // 0..1
  phaseLabel: string;
  cost: number;
}

export interface ZoneDeformation {
  scaleX: number;
  scaleY: number;
  scaleZ: number;
  offsetX: number;
  offsetZ: number;
  tiltX: number; // forward/back pitch crumple
  tiltZ: number; // side roll crumple
  hoodTilt: number; // popped-up dented hood angle
  trunkTilt: number; // popped-up dented trunk angle
}

export const AUTO_REPAIR_DURATION_SEC = 7.2;
export const AUTO_REPAIR_ZONE = {
  id: 'auto_repair' as const,
  name: 'Ustaxona · Avto Servis',
  shortLabel: 'Ustaxona',
  x: 195,
  z: 65,
  radius: 18,
  interactRadius: 17,
  color: '#f59e0b',
};

export function createCleanCarDamage(): CarDamageState {
  return {
    front: 0,
    rear: 0,
    left: 0,
    right: 0,
    overall: 0,
    hitCount: 0,
  };
}

export function createIdleRepairState(): AutoRepairState {
  return {
    phase: 'idle',
    progress: 0,
    phaseLabel: 'Ustaxona tayyor',
    cost: 0,
  };
}

function clamp01(v: number): number {
  if (!Number.isFinite(v)) return 0;
  return Math.max(0, Math.min(1, v));
}

export function computeOverallDamage(state: Pick<CarDamageState, 'front' | 'rear' | 'left' | 'right'>): number {
  const weighted = state.front * 0.32 + state.rear * 0.24 + state.left * 0.22 + state.right * 0.22;
  const maxZone = Math.max(state.front, state.rear, state.left, state.right);
  // Blend peak damage and average so a big frontal dent reads vividly
  return Math.round(Math.min(100, (weighted * 0.65 + maxZone * 0.45) * 100));
}

/**
 * Determine which side of the vehicle absorbed the wall impact using heading and collision normal.
 * `normalX, normalZ` should point from the obstacle toward the vehicle.
 */
export function detectImpactZone(
  carHeading: number,
  normalX: number,
  normalZ: number,
  speedSign = 1,
): ImpactZone {
  const fx = Math.sin(carHeading);
  const fz = Math.cos(carHeading);
  const rx = Math.cos(carHeading);
  const rz = -Math.sin(carHeading);

  const nLen = Math.hypot(normalX, normalZ);
  if (nLen < 1e-4) {
    return speedSign >= 0 ? 'front' : 'rear';
  }
  const nx = normalX / nLen;
  const nz = normalZ / nLen;

  // Vehicle face pushing into obstacle is opposite to the push-out normal
  const hitDotFwd = -(nx * fx + nz * fz);
  const hitDotRight = -(nx * rx + nz * rz);

  if (Math.abs(hitDotFwd) >= Math.abs(hitDotRight) * 0.85) {
    return hitDotFwd >= 0 ? 'front' : 'rear';
  }
  return hitDotRight >= 0 ? 'right' : 'left';
}

export function applyCrashDamage(
  prev: CarDamageState,
  zone: ImpactZone,
  impactStrength: number,
): CarDamageState {
  const s = clamp01(impactStrength);
  const delta = 0.16 + s * 0.36;
  const next: CarDamageState = {
    front: zone === 'front' ? clamp01(prev.front + delta) : prev.front,
    rear: zone === 'rear' ? clamp01(prev.rear + delta) : prev.rear,
    left: zone === 'left' ? clamp01(prev.left + delta) : prev.left,
    right: zone === 'right' ? clamp01(prev.right + delta) : prev.right,
    overall: 0,
    hitCount: prev.hitCount + 1,
  };
  next.overall = computeOverallDamage(next);
  return next;
}

export function getImpactZoneLabelUz(zone: ImpactZone): string {
  switch (zone) {
    case 'front':
      return 'old qismi';
    case 'rear':
      return 'orqa qismi';
    case 'left':
      return 'chap qanoti';
    case 'right':
      return 'o‘ng qanoti';
  }
}

export function calculateRepairCost(damage: CarDamageState): number {
  if (damage.overall <= 0) return 0;
  const raw = 35000 + damage.overall * 1950;
  return Math.round(raw / 5000) * 5000;
}

export function computeZoneDeformation(damage: CarDamageState): ZoneDeformation {
  const f = clamp01(damage.front);
  const r = clamp01(damage.rear);
  const l = clamp01(damage.left);
  const ri = clamp01(damage.right);

  // Squash length/width slightly inward where crumpled & shift center away from dented wall
  const scaleZ = Math.max(0.84, 1 - (f * 0.085 + r * 0.075));
  const scaleX = Math.max(0.86, 1 - (l * 0.075 + ri * 0.075));
  const scaleY = 1 + (f + r) * 0.018;

  return {
    scaleX,
    scaleY,
    scaleZ,
    offsetZ: (r - f) * 0.14,
    offsetX: (ri - l) * 0.11,
    tiltX: (f * 0.065 - r * 0.06),
    tiltZ: (l * 0.06 - ri * 0.06),
    hoodTilt: f * 0.24, // hood pops slightly upward when nose hits wall
    trunkTilt: r * 0.2, // trunk pops slightly when rear hits wall
  };
}

export function getRepairPhaseLabel(phase: RepairPhase): string {
  switch (phase) {
    case 'lifting':
      return 'Ko‘targich ishlamoqda...';
    case 'hammering':
      return 'Usta pachoqlarni tekislamoqda...';
    case 'welding':
      return 'Svarka va tuzatish...';
    case 'painting':
      return 'Yangi bo‘yoq sepilmoqda...';
    case 'polishing':
      return 'Yaltiratish (polirovka)...';
    case 'done':
      return 'Mashina yangidek tuzatildi!';
    default:
      return 'Ustaxona tayyor';
  }
}

export function stepAutoRepair(
  state: AutoRepairState,
  dt: number,
): { next: AutoRepairState; finishedNow: boolean; enteredPhase: RepairPhase | null } {
  if (state.phase === 'idle' || state.phase === 'done') {
    return { next: state, finishedNow: false, enteredPhase: null };
  }
  const safeDt = Math.max(0, Math.min(0.25, dt));
  const progress = Math.min(1, state.progress + safeDt / AUTO_REPAIR_DURATION_SEC);

  if (progress >= 1) {
    return {
      next: {
        phase: 'done',
        progress: 1,
        phaseLabel: getRepairPhaseLabel('done'),
        cost: state.cost,
      },
      finishedNow: true,
      enteredPhase: 'done',
    };
  }

  let phase: RepairPhase = 'lifting';
  if (progress >= 0.86) phase = 'polishing';
  else if (progress >= 0.66) phase = 'painting';
  else if (progress >= 0.44) phase = 'welding';
  else if (progress >= 0.18) phase = 'hammering';

  const enteredPhase = phase !== state.phase ? phase : null;
  return {
    next: {
      phase,
      progress,
      phaseLabel: getRepairPhaseLabel(phase),
      cost: state.cost,
    },
    finishedNow: false,
    enteredPhase,
  };
}

export const SPEEDOMETER_MAX_KMH = 180;
export const SPEEDOMETER_START_DEG = -120;
export const SPEEDOMETER_SWEEP_DEG = 240;

export const TACHOMETER_MAX_RPM = 8; // x1000 RPM
export const TACHOMETER_REDLINE_RPM = 6.5;
export const TACHOMETER_START_DEG = -120;
export const TACHOMETER_SWEEP_DEG = 240;

export type SpeedZone = 'normal' | 'sport' | 'redline';

export function clampSpeedKmh(speedKmh: number, maxKmh = SPEEDOMETER_MAX_KMH): number {
  if (!Number.isFinite(speedKmh)) return 0;
  return Math.max(0, Math.min(maxKmh, speedKmh));
}

export function clampRpm(rpm: number, maxRpm = TACHOMETER_MAX_RPM): number {
  if (!Number.isFinite(rpm)) return 0.8;
  return Math.max(0, Math.min(maxRpm, rpm));
}

export function speedToNeedleAngle(speedKmh: number, maxKmh = SPEEDOMETER_MAX_KMH): number {
  const ratio = clampSpeedKmh(speedKmh, maxKmh) / maxKmh;
  return SPEEDOMETER_START_DEG + ratio * SPEEDOMETER_SWEEP_DEG;
}

export function speedToArcProgress(speedKmh: number, maxKmh = SPEEDOMETER_MAX_KMH): number {
  return clampSpeedKmh(speedKmh, maxKmh) / maxKmh;
}

export function rpmToNeedleAngle(rpm: number, maxRpm = TACHOMETER_MAX_RPM): number {
  const ratio = clampRpm(rpm, maxRpm) / maxRpm;
  return TACHOMETER_START_DEG + ratio * TACHOMETER_SWEEP_DEG;
}

export function rpmToArcProgress(rpm: number, maxRpm = TACHOMETER_MAX_RPM): number {
  return clampRpm(rpm, maxRpm) / maxRpm;
}

/**
 * Computes realistic engine RPM (in thousands, 0.8–7.8) based on vehicle speed,
 * current gear string ('R', 'N', 'P', '1'..'6'), and drift load.
 */
export function computeTargetRpm(speedKmh: number, gear: string, isDrifting = false): number {
  const absSpeed = Math.max(0, Number.isFinite(speedKmh) ? speedKmh : 0);
  if (gear === 'P' || gear === 'N') {
    return 0.85;
  }
  if (gear === 'R') {
    return clampRpm(0.95 + (absSpeed / 32) * 4.8);
  }
  const gearRanges: Record<string, [number, number]> = {
    '1': [0, 34],
    '2': [22, 68],
    '3': [50, 108],
    '4': [85, 148],
    '5': [120, 192],
    '6': [155, 240],
  };
  const range = gearRanges[gear];
  if (range) {
    const [low, high] = range;
    const t = Math.max(0, Math.min(1, (absSpeed - low) / Math.max(1, high - low)));
    const base = 1.65 + t * 5.25;
    const driftBoost = isDrifting ? 0.95 : 0;
    return clampRpm(base + driftBoost);
  }
  const gearStep = (absSpeed % 38) / 38;
  const load = Math.min(1, absSpeed / 190);
  const autoRpm = 0.95 + gearStep * 4.2 + load * 2.1 + (isDrifting ? 0.85 : 0);
  return clampRpm(autoRpm);
}

export function getSpeedZone(speedKmh: number, isDrifting = false): SpeedZone {
  const speed = clampSpeedKmh(speedKmh);
  if (speed >= 140) return 'redline';
  if (isDrifting || speed >= 100) return 'sport';
  return 'normal';
}

export function getRpmZone(rpm: number): SpeedZone {
  const val = clampRpm(rpm);
  if (val >= TACHOMETER_REDLINE_RPM) return 'redline';
  if (val >= 4.8) return 'sport';
  return 'normal';
}

export function getSpeedZoneColors(zone: SpeedZone): {
  core: string;
  glow: string;
  arc: string;
  ghost: string;
} {
  if (zone === 'redline') {
    return {
      core: '#fecaca',
      glow: '#ef4444',
      arc: '#ef4444',
      ghost: 'rgba(239, 68, 68, 0.14)',
    };
  }
  if (zone === 'sport') {
    return {
      core: '#fef08a',
      glow: '#f59e0b',
      arc: '#f59e0b',
      ghost: 'rgba(245, 158, 11, 0.13)',
    };
  }
  return {
    core: '#99f6e4',
    glow: '#14b8a6',
    arc: '#2dd4bf',
    ghost: 'rgba(45, 212, 191, 0.12)',
  };
}

/**
 * Spring-damped step for smooth mechanical needle motion with realistic inertia and overshoot.
 */
export function stepNeedlePhysics(
  current: number,
  velocity: number,
  target: number,
  dtSeconds: number,
  stiffness = 74,
  damping = 12.5,
  maxVal = SPEEDOMETER_MAX_KMH,
): { value: number; velocity: number } {
  const dt = Math.min(0.05, Math.max(0.001, dtSeconds));
  const accel = (target - current) * stiffness - velocity * damping;
  let nextVel = velocity + accel * dt;
  let nextVal = current + nextVel * dt;

  const settleEps = maxVal <= 12 ? 0.004 : 0.04;
  if (Math.abs(target - nextVal) < settleEps && Math.abs(nextVel) < settleEps) {
    nextVal = target;
    nextVel = 0;
  }

  const lowerPad = maxVal <= 12 ? -0.35 : -4;
  const upperPad = maxVal <= 12 ? 0.45 : 6;
  return {
    value: Math.max(lowerPad, Math.min(maxVal + upperPad, nextVal)),
    velocity: nextVel,
  };
}

export function formatLedSpeedDigits(speedKmh: number): {
  padded: string;
  active: string;
} {
  const value = Math.round(clampSpeedKmh(speedKmh, 999));
  const active = String(value);
  return {
    padded: active.padStart(3, '8'),
    active,
  };
}

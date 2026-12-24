export const SPEEDOMETER_MAX_KMH = 180;
export const SPEEDOMETER_START_DEG = -120;
export const SPEEDOMETER_SWEEP_DEG = 240;

export type SpeedZone = 'normal' | 'sport' | 'redline';

export function clampSpeedKmh(speedKmh: number, maxKmh = SPEEDOMETER_MAX_KMH): number {
  if (!Number.isFinite(speedKmh)) return 0;
  return Math.max(0, Math.min(maxKmh, speedKmh));
}

export function speedToNeedleAngle(speedKmh: number, maxKmh = SPEEDOMETER_MAX_KMH): number {
  const ratio = clampSpeedKmh(speedKmh, maxKmh) / maxKmh;
  return SPEEDOMETER_START_DEG + ratio * SPEEDOMETER_SWEEP_DEG;
}

export function speedToArcProgress(speedKmh: number, maxKmh = SPEEDOMETER_MAX_KMH): number {
  return clampSpeedKmh(speedKmh, maxKmh) / maxKmh;
}

export function getSpeedZone(speedKmh: number, isDrifting = false): SpeedZone {
  const speed = clampSpeedKmh(speedKmh);
  if (speed >= 140) return 'redline';
  if (isDrifting || speed >= 100) return 'sport';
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
 * Spring-damped step for smooth mechanical needle motion with realistic inertia.
 */
export function stepNeedlePhysics(
  current: number,
  velocity: number,
  target: number,
  dtSeconds: number,
  stiffness = 78,
  damping = 14,
): { value: number; velocity: number } {
  const dt = Math.min(0.05, Math.max(0.001, dtSeconds));
  const accel = (target - current) * stiffness - velocity * damping;
  let nextVel = velocity + accel * dt;
  let nextVal = current + nextVel * dt;

  // Snap cleanly when settled near target so idle loops stop smoothly
  if (Math.abs(target - nextVal) < 0.04 && Math.abs(nextVel) < 0.04) {
    nextVal = target;
    nextVel = 0;
  }

  return {
    value: Math.max(-4, Math.min(SPEEDOMETER_MAX_KMH + 6, nextVal)),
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

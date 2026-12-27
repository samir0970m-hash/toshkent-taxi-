export type CarWashPhase =
  | 'idle'
  | 'spraying'
  | 'soaping'
  | 'brushing'
  | 'rinsing'
  | 'drying'
  | 'done';

export interface CarWashState {
  phase: CarWashPhase;
  progress: number; // 0..1
  phaseLabel: string;
  paid: boolean;
}

export interface FacilityZone {
  id: 'car_wash' | 'hospital' | 'gym' | 'football' | 'airport';
  name: string;
  shortLabel: string;
  x: number;
  z: number;
  radius: number;
  interactRadius: number;
  color: string;
}

export const CAR_WASH_PRICE = 25000;
export const CAR_WASH_DURATION_SEC = 10.5;
export const CITY_SPEED_LIMIT_KMH = 180;
export const HIGHWAY_SPEED_LIMIT_KMH = 180;
export const AMBULANCE_REWARD_BASE = 85000;

export const CAR_WASH_ZONE: FacilityZone = {
  id: 'car_wash',
  name: 'AquaLux Avtomobil Yuvish',
  shortLabel: 'Avtoyuvish',
  x: 65,
  z: 65,
  radius: 17,
  interactRadius: 15,
  color: '#0ea5e9',
};

export const HOSPITAL_ZONE: FacilityZone = {
  id: 'hospital',
  name: 'Respublika Shifoxonasi (103)',
  shortLabel: 'Kasalxona',
  x: -65,
  z: 195,
  radius: 26,
  interactRadius: 24,
  color: '#ef4444',
};

export const GYM_ZONE: FacilityZone = {
  id: 'gym',
  name: 'Champion Sport Zali',
  shortLabel: 'Sport zal',
  x: -65,
  z: 52,
  radius: 15,
  interactRadius: 16,
  color: '#f59e0b',
};

export const FOOTBALL_ZONE: FacilityZone = {
  id: 'football',
  name: 'Olimpia Futbol Stadioni',
  shortLabel: 'Futbol',
  x: -65,
  z: 86,
  radius: 23,
  interactRadius: 28,
  color: '#22c55e',
};

export const AIRPORT_RUNWAY_ZONE: FacilityZone = {
  id: 'airport',
  name: 'Toshkent Xalqaro Aeroporti',
  shortLabel: 'Aeroport',
  x: 325,
  z: 455,
  radius: 36,
  interactRadius: 34,
  color: '#f97316',
};

export const RESERVED_FACILITY_BOXES: Array<{ x: number; z: number; halfW: number; halfD: number; id: string }> = [
  { id: 'car_wash', x: CAR_WASH_ZONE.x, z: CAR_WASH_ZONE.z, halfW: 22, halfD: 22 },
  { id: 'hospital', x: HOSPITAL_ZONE.x, z: HOSPITAL_ZONE.z, halfW: 32, halfD: 30 },
  { id: 'gym_football', x: -65, z: 68, halfW: 30, halfD: 40 },
  { id: 'airport_runway', x: 325, z: 486, halfW: 118, halfD: 28 },
  { id: 'prison_complex', x: -325, z: 325, halfW: 38, halfD: 34 },
  { id: 'auto_repair', x: 195, z: 65, halfW: 24, halfD: 22 },
];

export const SPEED_LIMIT_SIGN_SPOTS: Array<{ x: number; z: number; limit: number; rotY: number }> = [
  { x: 12, z: 42, limit: 180, rotY: Math.PI },
  { x: -12, z: 160, limit: 180, rotY: 0 },
  { x: 42, z: 12, limit: 180, rotY: -Math.PI / 2 },
  { x: 115, z: 12, limit: 180, rotY: -Math.PI / 2 },
  { x: -115, z: 160, limit: 180, rotY: 0 },
  { x: 600, z: 13, limit: 180, rotY: -Math.PI / 2 },
];

export function createIdleCarWashState(): CarWashState {
  return {
    phase: 'idle',
    progress: 0,
    phaseLabel: 'Avtoyuvishga kirishga tayyor',
    paid: false,
  };
}

export function getCarWashPhaseLabel(phase: CarWashPhase): string {
  switch (phase) {
    case 'spraying':
      return 'Suv purkalmoqda...';
    case 'soaping':
      return 'Sovun ko‘pigi surtilmoqda...';
    case 'brushing':
      return 'Cho‘tkalar tozalamoqda...';
    case 'rinsing':
      return 'Toza suv bilan chayilmoqda...';
    case 'drying':
      return 'Issiq havo bilan quritilmoqda...';
    case 'done':
      return 'Mashina yarqirab tozalandi!';
    default:
      return 'Avtoyuvish tayyor';
  }
}

export function stepCarWash(state: CarWashState, dt: number): { next: CarWashState; finishedNow: boolean } {
  if (state.phase === 'idle' || state.phase === 'done') {
    return { next: state, finishedNow: false };
  }
  const safeDt = Math.max(0, Math.min(0.25, dt));
  const progress = Math.min(1, state.progress + safeDt / CAR_WASH_DURATION_SEC);
  if (progress >= 1) {
    return {
      next: {
        phase: 'done',
        progress: 1,
        phaseLabel: getCarWashPhaseLabel('done'),
        paid: state.paid,
      },
      finishedNow: true,
    };
  }
  let phase: CarWashPhase = 'spraying';
  if (progress >= 0.8) phase = 'drying';
  else if (progress >= 0.62) phase = 'rinsing';
  else if (progress >= 0.38) phase = 'brushing';
  else if (progress >= 0.18) phase = 'soaping';
  return {
    next: {
      phase,
      progress,
      phaseLabel: getCarWashPhaseLabel(phase),
      paid: state.paid,
    },
    finishedNow: false,
  };
}

export function computeDirtAccumulation(
  currentDirt: number,
  speedKmh: number,
  isRaining: boolean,
  dt: number,
): number {
  const safeDt = Math.max(0, Math.min(0.5, dt));
  if (speedKmh < 4) return currentDirt;
  const speedFactor = Math.min(1.6, speedKmh / 65);
  const weatherFactor = isRaining ? 2.1 : 1.0;
  return Math.max(0, Math.min(100, currentDirt + safeDt * 0.42 * speedFactor * weatherFactor));
}

export interface FootballBallState {
  x: number; // local offset relative to pitch center
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  scoreBlue: number;
  scoreRed: number;
  lastScorer: 'blue' | 'red' | null;
  goalCooldown: number;
}

export const PITCH_HALF_W = 11.5; // X span: -11.5..+11.5
export const PITCH_HALF_L = 17.0; // Z span: -17..+17 (goals at ±17)
export const GOAL_HALF_W = 3.2;
export const GOAL_HEIGHT = 2.6;
export const BALL_RADIUS = 0.34;

export function createInitialFootballState(): FootballBallState {
  return {
    x: 0,
    y: BALL_RADIUS,
    z: 0,
    vx: 0,
    vy: 0,
    vz: 0,
    scoreBlue: 0,
    scoreRed: 0,
    lastScorer: null,
    goalCooldown: 0,
  };
}

export function kickFootballBall(
  state: FootballBallState,
  dirX: number,
  dirZ: number,
  power: number,
  lift = 0.25,
): FootballBallState {
  const len = Math.hypot(dirX, dirZ) || 1;
  const nx = dirX / len;
  const nz = dirZ / len;
  const clampedPower = Math.max(4, Math.min(26, power));
  return {
    ...state,
    vx: nx * clampedPower,
    vz: nz * clampedPower,
    vy: Math.max(state.vy, clampedPower * Math.max(0, Math.min(0.65, lift))),
  };
}

export function stepFootballBall(
  state: FootballBallState,
  dt: number,
): { next: FootballBallState; scoredTeam: 'blue' | 'red' | null } {
  const safeDt = Math.max(0, Math.min(0.05, dt));
  let { x, y, z, vx, vy, vz, scoreBlue, scoreRed, lastScorer, goalCooldown } = state;

  if (goalCooldown > 0) {
    goalCooldown = Math.max(0, goalCooldown - safeDt);
  }

  vy -= 14.5 * safeDt;
  x += vx * safeDt;
  y += vy * safeDt;
  z += vz * safeDt;

  if (y <= BALL_RADIUS) {
    y = BALL_RADIUS;
    if (Math.abs(vy) > 1.2) {
      vy = -vy * 0.52;
    } else {
      vy = 0;
    }
    const groundDrag = Math.exp(-1.55 * safeDt);
    vx *= groundDrag;
    vz *= groundDrag;
  } else {
    const airDrag = Math.exp(-0.22 * safeDt);
    vx *= airDrag;
    vz *= airDrag;
  }

  // Side walls bounce
  if (x > PITCH_HALF_W - BALL_RADIUS) {
    x = PITCH_HALF_W - BALL_RADIUS;
    vx = -Math.abs(vx) * 0.68;
  } else if (x < -PITCH_HALF_W + BALL_RADIUS) {
    x = -PITCH_HALF_W + BALL_RADIUS;
    vx = Math.abs(vx) * 0.68;
  }

  let scoredTeam: 'blue' | 'red' | null = null;
  const inGoalMouthX = Math.abs(x) < GOAL_HALF_W - BALL_RADIUS * 0.5;
  const underCrossbar = y < GOAL_HEIGHT;

  if (z > PITCH_HALF_L - BALL_RADIUS) {
    if (inGoalMouthX && underCrossbar && goalCooldown <= 0) {
      scoreBlue += 1;
      lastScorer = 'blue';
      scoredTeam = 'blue';
      x = 0;
      y = BALL_RADIUS;
      z = 0;
      vx = 0;
      vy = 0;
      vz = 0;
      goalCooldown = 2.0;
    } else {
      z = PITCH_HALF_L - BALL_RADIUS;
      vz = -Math.abs(vz) * 0.68;
    }
  } else if (z < -PITCH_HALF_L + BALL_RADIUS) {
    if (inGoalMouthX && underCrossbar && goalCooldown <= 0) {
      scoreRed += 1;
      lastScorer = 'red';
      scoredTeam = 'red';
      x = 0;
      y = BALL_RADIUS;
      z = 0;
      vx = 0;
      vy = 0;
      vz = 0;
      goalCooldown = 2.0;
    } else {
      z = -PITCH_HALF_L + BALL_RADIUS;
      vz = Math.abs(vz) * 0.68;
    }
  }

  return {
    next: { x, y, z, vx, vy, vz, scoreBlue, scoreRed, lastScorer, goalCooldown },
    scoredTeam,
  };
}

export interface AmbulanceMission {
  id: string;
  patientName: string;
  pickupLabel: string;
  pickupX: number;
  pickupZ: number;
  dropoffX: number;
  dropoffZ: number;
  stage: 'to_patient' | 'to_hospital';
  reward: number;
}

const AMBULANCE_PICKUPS = [
  { label: 'Amir Temur Xiyoboni', x: 18, z: 32 },
  { label: 'Toshkent City Park', x: -120, z: -20 },
  { label: 'Chorsu Bozori', x: -245, z: -155 },
  { label: 'Navoiy Teatri oldi', x: 65, z: 168 },
  { label: 'Samarqand Darvoza', x: -410, z: 65 },
  { label: 'Aero Vokzal', x: 295, z: 420 },
];
const PATIENT_NAMES = ['Dilshod aka', 'Gulnora opa', 'Akmal', 'Zuhra', 'Farrux', 'Malika'];

export function createAmbulanceMission(seed: number): AmbulanceMission {
  const idx = Math.abs(Math.floor(seed)) % AMBULANCE_PICKUPS.length;
  const p = AMBULANCE_PICKUPS[idx];
  const name = PATIENT_NAMES[Math.abs(Math.floor(seed * 3)) % PATIENT_NAMES.length];
  const dist = Math.hypot(p.x - HOSPITAL_ZONE.x, p.z - HOSPITAL_ZONE.z);
  return {
    id: `amb_${Math.floor(seed)}`,
    patientName: name,
    pickupLabel: p.label,
    pickupX: p.x,
    pickupZ: p.z,
    dropoffX: HOSPITAL_ZONE.x + 12,
    dropoffZ: HOSPITAL_ZONE.z - 22,
    stage: 'to_patient',
    reward: Math.round((AMBULANCE_REWARD_BASE + dist * 160) / 1000) * 1000,
  };
}

export function getSpeedLimitAt(x: number, z: number): number {
  if (x > 550 && x < 1460 && Math.abs(z) < 42) {
    return HIGHWAY_SPEED_LIMIT_KMH;
  }
  return CITY_SPEED_LIMIT_KMH;
}

export function evaluateTrafficViolation(
  speedKmh: number,
  limitKmh: number,
  cooldownSec: number,
): { violation: boolean; excessKmh: number; fine: number } {
  if (cooldownSec > 0) return { violation: false, excessKmh: 0, fine: 0 };
  const excess = speedKmh - limitKmh;
  if (excess <= 18) return { violation: false, excessKmh: 0, fine: 0 };
  const fine = excess > 45 ? 45000 : 25000;
  return { violation: true, excessKmh: Math.round(excess), fine };
}

export interface SmartphonePoi {
  id: string;
  label: string;
  category: 'facility' | 'city' | 'service';
  x: number;
  z: number;
  color: string;
  emoji: string;
}

export const SMARTPHONE_POIS: SmartphonePoi[] = [
  { id: 'car_wash', label: 'Avtoyuvish (AquaLux)', category: 'service', x: CAR_WASH_ZONE.x, z: CAR_WASH_ZONE.z, color: '#0ea5e9', emoji: '🧼' },
  { id: 'hospital', label: 'Kasalxona (103)', category: 'facility', x: HOSPITAL_ZONE.x, z: HOSPITAL_ZONE.z, color: '#ef4444', emoji: '🏥' },
  { id: 'gym', label: 'Sport zali', category: 'facility', x: GYM_ZONE.x, z: GYM_ZONE.z, color: '#f59e0b', emoji: '🏋️' },
  { id: 'football', label: 'Futbol stadioni', category: 'facility', x: FOOTBALL_ZONE.x, z: FOOTBALL_ZONE.z, color: '#22c55e', emoji: '⚽' },
  { id: 'airport', label: 'Toshkent Aeroporti', category: 'facility', x: AIRPORT_RUNWAY_ZONE.x, z: AIRPORT_RUNWAY_ZONE.z, color: '#f97316', emoji: '✈️' },
  { id: 'amir_temur', label: 'Amir Temur Xiyoboni', category: 'city', x: 0, z: 36, color: '#facc15', emoji: '🏛️' },
  { id: 'bank_main', label: 'Markaziy Bank', category: 'service', x: -34, z: -30, color: '#38bdf8', emoji: '🏦' },
  { id: 'korzinka', label: 'Korzinka Supermarket', category: 'service', x: 64, z: 28, color: '#10b981', emoji: '🛒' },
  { id: 'samarqand', label: 'Samarqand (Registon)', category: 'city', x: -1450, z: 0, color: '#60a5fa', emoji: '🕌' },
  { id: 'buxoro', label: 'Buxoro (Poi-Kalyon)', category: 'city', x: -1450, z: -1100, color: '#c084fc', emoji: '🏰' },
  { id: 'fargona', label: 'Farg‘ona Markazi', category: 'city', x: 1805, z: 0, color: '#fbbf24', emoji: '🌳' },
  { id: 'prison', label: 'Qamoqxona', category: 'facility', x: -325, z: 292, color: '#ef4444', emoji: '🚔' },
  { id: 'amerika', label: 'Amerika · Nyu-York', category: 'city', x: 1800, z: 1080, color: '#6366f1', emoji: '🗽' },
  { id: 'auto_repair', label: 'Ustaxona (Avto Servis)', category: 'service', x: 195, z: 65, color: '#f59e0b', emoji: '🔧' },
];

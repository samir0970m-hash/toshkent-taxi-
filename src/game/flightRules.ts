import type { FastTravelCityId } from './types.ts';

export type FlightPhase =
  | 'idle'
  | 'boarding'
  | 'taxiing'
  | 'takeoff'
  | 'cruising'
  | 'landing'
  | 'arrived';

export type CabinCameraView = 'aisle' | 'window_left' | 'window_right';

export interface FlightRouteSpec {
  id: FastTravelCityId;
  flightCode: string;
  cityName: string;
  airportName: string;
  distanceKm: number;
  priceSom: number;
  durationSec: number;
  accent: string;
  emoji: string;
  subtitle: string;
}

export interface FlightState {
  phase: FlightPhase;
  originCity: string;
  destinationId: FastTravelCityId;
  destinationName: string;
  flightCode: string;
  elapsedSec: number;
  durationSec: number;
  progress: number; // 0..1
  altitudeM: number;
  speedKmh: number;
  pitchRad: number; // positive = nose up
  turbulence: number; // 0..1
  cabinView: CabinCameraView;
}

export const AIRPORT_FLIGHTS: FlightRouteSpec[] = [
  {
    id: 'samarqand',
    flightCode: 'HY-041',
    cityName: 'Samarqand',
    airportName: 'Samarqand Xalqaro Aeroporti',
    distanceKm: 295,
    priceSom: 65_000,
    durationSec: 12,
    accent: '#0ea5e9',
    emoji: '🕌',
    subtitle: 'Registon va qadimiy shahar',
  },
  {
    id: 'buxoro',
    flightCode: 'HY-023',
    cityName: 'Buxoro',
    airportName: 'Buxoro Xalqaro Aeroporti',
    distanceKm: 440,
    priceSom: 85_000,
    durationSec: 13,
    accent: '#f97316',
    emoji: '🏰',
    subtitle: 'Poi-Kalyon va Ark qal’asi',
  },
  {
    id: 'fargona',
    flightCode: 'HY-081',
    cityName: 'Farg‘ona',
    airportName: 'Farg‘ona Aeroporti',
    distanceKm: 255,
    priceSom: 70_000,
    durationSec: 12,
    accent: '#22c55e',
    emoji: '🌳',
    subtitle: 'Go‘zal vodiy va bog‘lar',
  },
  {
    id: 'xiva',
    flightCode: 'HY-055',
    cityName: 'Xiva',
    airportName: 'Urganch / Xiva Aeroporti',
    distanceKm: 720,
    priceSom: 95_000,
    durationSec: 14,
    accent: '#14b8a6',
    emoji: '🏜️',
    subtitle: 'Ichan Qal’a va Kalta Minor',
  },
  {
    id: 'amerika',
    flightCode: 'HY-101',
    cityName: 'Amerika · Nyu-York',
    airportName: 'JFK International Airport',
    distanceKm: 10_240,
    priceSom: 480_000,
    durationSec: 16,
    accent: '#6366f1',
    emoji: '🗽',
    subtitle: 'Osmono‘par binolar va Broadway',
  },
  {
    id: 'ispania',
    flightCode: 'HY-711',
    cityName: 'Ispaniya · Madrid',
    airportName: 'Barajas International Airport',
    distanceKm: 5_260,
    priceSom: 340_000,
    durationSec: 15,
    accent: '#ef4444',
    emoji: '🇪🇸',
    subtitle: 'Plaza Mayor, Sagrada sobori va palmalar',
  },
  {
    id: 'dubai',
    flightCode: 'HY-333',
    cityName: 'Dubay · Marina',
    airportName: 'Dubai International Airport (DXB)',
    distanceKm: 2_210,
    priceSom: 280_000,
    durationSec: 14,
    accent: '#22d3ee',
    emoji: '🇦🇪',
    subtitle: 'Burj Khalifa, Marina osmono‘parlari va Palm Jumeirah',
  },
  {
    id: 'toshkent',
    flightCode: 'HY-012',
    cityName: 'Toshkent',
    airportName: 'Islom Karimov Aeroporti',
    distanceKm: 310,
    priceSom: 65_000,
    durationSec: 12,
    accent: '#facc15',
    emoji: '🌆',
    subtitle: 'Poytaxtga qaytish reysi',
  },
];

export function createIdleFlightState(): FlightState {
  return {
    phase: 'idle',
    originCity: 'Toshkent',
    destinationId: 'samarqand',
    destinationName: 'Samarqand',
    flightCode: 'HY-041',
    elapsedSec: 0,
    durationSec: 12,
    progress: 0,
    altitudeM: 0,
    speedKmh: 0,
    pitchRad: 0,
    turbulence: 0,
    cabinView: 'aisle',
  };
}

export function startFlight(
  originCity: string,
  destinationId: FastTravelCityId,
): FlightState {
  const spec = AIRPORT_FLIGHTS.find((f) => f.id === destinationId) ?? AIRPORT_FLIGHTS[0];
  return {
    phase: 'boarding',
    originCity,
    destinationId: spec.id,
    destinationName: spec.cityName,
    flightCode: spec.flightCode,
    elapsedSec: 0,
    durationSec: spec.durationSec,
    progress: 0,
    altitudeM: 0,
    speedKmh: 0,
    pitchRad: 0,
    turbulence: 0,
    cabinView: 'aisle',
  };
}

export function getFlightPhaseLabelUz(phase: FlightPhase): string {
  switch (phase) {
    case 'boarding':
      return 'Yo‘lovchilar joylashmoqda...';
    case 'taxiing':
      return 'Uchish yo‘lagiga chiqilmoqda...';
    case 'takeoff':
      return 'Samolyot ko‘tarilmoqda!';
    case 'cruising':
      return 'Bulutlar uzra parvozda';
    case 'landing':
      return 'Qo‘nishga tayyorgarlik!';
    case 'arrived':
      return 'Muvaffaqiyatli qo‘ndik!';
    default:
      return '';
  }
}

export function stepFlightState(
  prev: FlightState,
  dt: number,
): { next: FlightState; arrivedNow: boolean; takeoffNow: boolean; landingNow: boolean } {
  if (prev.phase === 'idle' || prev.phase === 'arrived') {
    return { next: prev, arrivedNow: false, takeoffNow: false, landingNow: false };
  }
  const safeDt = Math.max(0, Math.min(1, dt));
  const elapsedSec = prev.elapsedSec + safeDt;
  const progress = Math.min(1, elapsedSec / Math.max(1, prev.durationSec));

  let phase: FlightPhase = 'cruising';
  let altitudeM = 9500;
  let speedKmh = 840;
  let pitchRad = 0;
  let turbulence = 0.15;

  if (progress < 0.14) {
    phase = 'boarding';
    altitudeM = 0;
    speedKmh = 0;
    pitchRad = 0;
    turbulence = 0.02;
  } else if (progress < 0.25) {
    const t = (progress - 0.14) / 0.11;
    phase = 'taxiing';
    altitudeM = 0;
    speedKmh = Math.round(t * 210);
    pitchRad = t * 0.015;
    turbulence = 0.18 + t * 0.22;
  } else if (progress < 0.42) {
    const t = (progress - 0.25) / 0.17;
    phase = 'takeoff';
    altitudeM = Math.round(t * t * 9200);
    speedKmh = Math.round(210 + t * 620);
    pitchRad = Math.sin(t * Math.PI) * 0.14;
    turbulence = 0.45 * (1 - t * 0.4);
  } else if (progress < 0.78) {
    const t = (progress - 0.42) / 0.36;
    phase = 'cruising';
    altitudeM = Math.round(9200 + Math.sin(t * Math.PI) * 1400);
    speedKmh = Math.round(830 + Math.sin(t * Math.PI * 2) * 35);
    pitchRad = Math.sin(elapsedSec * 0.8) * 0.012;
    turbulence = 0.18;
  } else if (progress < 1) {
    const t = (progress - 0.78) / 0.22;
    phase = 'landing';
    altitudeM = Math.max(0, Math.round((1 - t) * (1 - t) * 9200));
    speedKmh = Math.max(40, Math.round(830 - t * 760));
    pitchRad = -Math.sin(t * Math.PI) * 0.11;
    turbulence = 0.38 * (1 - t * 0.5);
  } else {
    phase = 'arrived';
    altitudeM = 0;
    speedKmh = 0;
    pitchRad = 0;
    turbulence = 0;
  }

  return {
    next: {
      ...prev,
      phase,
      elapsedSec,
      progress,
      altitudeM,
      speedKmh,
      pitchRad,
      turbulence,
    },
    arrivedNow: phase === 'arrived',
    takeoffNow: prev.phase !== 'takeoff' && phase === 'takeoff',
    landingNow: prev.phase !== 'landing' && phase === 'landing',
  };
}

export interface WeatherAccumulation {
  rainLevel: number; // 0..1 ground puddle & wetness buildup
  snowLevel: number; // 0..1 snowdrift & blanket buildup
}

export function createInitialWeatherAccumulation(): WeatherAccumulation {
  return { rainLevel: 0, snowLevel: 0 };
}

export function stepWeatherAccumulation(
  prev: WeatherAccumulation,
  weather: 'clear' | 'rain' | 'snow',
  dt: number,
): WeatherAccumulation {
  const safeDt = Math.max(0, Math.min(2, dt));
  let { rainLevel, snowLevel } = prev;
  if (weather === 'rain') {
    rainLevel = Math.min(1, rainLevel + safeDt / 8.5);
    snowLevel = Math.max(0, snowLevel - safeDt / 6);
  } else if (weather === 'snow') {
    snowLevel = Math.min(1, snowLevel + safeDt / 9.5);
    rainLevel = Math.max(0, rainLevel - safeDt / 7);
  } else {
    rainLevel = Math.max(0, rainLevel - safeDt / 22);
    snowLevel = Math.max(0, snowLevel - safeDt / 28);
  }
  return { rainLevel, snowLevel };
}

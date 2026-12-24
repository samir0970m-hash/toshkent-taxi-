import type { TimeOfDay, WeatherMode } from './types.ts';

export interface WeatherAtmosphereProfile {
  bgHex: number;
  fogHex: number;
  fogNear: number;
  fogFar: number;
  hemiSkyHex: number;
  hemiGroundHex: number;
  hemiIntensity: number;
  sunHex: number;
  sunIntensity: number;
  envIntensity: number;
  exposure: number;
  roadRoughness: number;
  wetnessFactor: number; // 0..1
  frostFactor: number; // 0..1
}

export function getWeatherAtmosphereProfile(
  weather: WeatherMode,
  timeOfDay: TimeOfDay,
  lightningFlash = 0,
): WeatherAtmosphereProfile {
  const flash = Math.max(0, Math.min(1, lightningFlash));

  if (weather === 'rain') {
    if (timeOfDay === 'night') {
      return {
        bgHex: 0x0b1628,
        fogHex: 0x101f36,
        fogNear: 75,
        fogFar: 420,
        hemiSkyHex: 0x476b9e,
        hemiGroundHex: 0x0c1524,
        hemiIntensity: 0.48 + flash * 1.4,
        sunHex: 0x93c5fd,
        sunIntensity: 0.45 + flash * 2.8,
        envIntensity: 0.24 + flash * 0.45,
        exposure: 1.12 + flash * 0.26,
        roadRoughness: 0.14,
        wetnessFactor: 1,
        frostFactor: 0,
      };
    }
    if (timeOfDay === 'sunrise' || timeOfDay === 'sunset') {
      return {
        bgHex: 0x4d5669,
        fogHex: 0x5c6678,
        fogNear: 85,
        fogFar: 460,
        hemiSkyHex: 0xb6becf,
        hemiGroundHex: 0x333c4a,
        hemiIntensity: 0.78 + flash * 1.1,
        sunHex: 0xdbeafe,
        sunIntensity: 0.85 + flash * 2.2,
        envIntensity: 0.28 + flash * 0.35,
        exposure: 1.06 + flash * 0.22,
        roadRoughness: 0.14,
        wetnessFactor: 1,
        frostFactor: 0,
      };
    }
    return {
      bgHex: 0x3d4f63,
      fogHex: 0x50647a,
      fogNear: 80,
      fogFar: 440,
      hemiSkyHex: 0x9eb2c7,
      hemiGroundHex: 0x2a3747,
      hemiIntensity: 0.76 + flash * 1.2,
      sunHex: 0xcbd5e1,
      sunIntensity: 0.78 + flash * 2.4,
      envIntensity: 0.3 + flash * 0.4,
      exposure: 1.04 + flash * 0.22,
      roadRoughness: 0.13,
      wetnessFactor: 1,
      frostFactor: 0,
    };
  }

  if (weather === 'snow') {
    if (timeOfDay === 'night') {
      return {
        bgHex: 0x16243a,
        fogHex: 0x223552,
        fogNear: 68,
        fogFar: 380,
        hemiSkyHex: 0x6ea0db,
        hemiGroundHex: 0x30425c,
        hemiIntensity: 0.72,
        sunHex: 0xc8e1ff,
        sunIntensity: 0.65,
        envIntensity: 0.26,
        exposure: 1.14,
        roadRoughness: 0.42,
        wetnessFactor: 0.2,
        frostFactor: 1,
      };
    }
    if (timeOfDay === 'sunrise' || timeOfDay === 'sunset') {
      return {
        bgHex: 0x9eb1c9,
        fogHex: 0xbdd0e6,
        fogNear: 78,
        fogFar: 430,
        hemiSkyHex: 0xf1f5f9,
        hemiGroundHex: 0x94a3b8,
        hemiIntensity: 0.96,
        sunHex: 0xfee9d2,
        sunIntensity: 1.12,
        envIntensity: 0.38,
        exposure: 1.08,
        roadRoughness: 0.44,
        wetnessFactor: 0.15,
        frostFactor: 1,
      };
    }
    return {
      bgHex: 0xb8cde0,
      fogHex: 0xcde0f0,
      fogNear: 72,
      fogFar: 410,
      hemiSkyHex: 0xf1f7fc,
      hemiGroundHex: 0x9fb4c9,
      hemiIntensity: 1.12,
      sunHex: 0xf8fbff,
      sunIntensity: 1.18,
      envIntensity: 0.42,
      exposure: 1.07,
      roadRoughness: 0.46,
      wetnessFactor: 0.1,
      frostFactor: 1,
    };
  }

  // Clear weather defaults
  if (timeOfDay === 'sunrise') {
    return {
      bgHex: 0xf2b591,
      fogHex: 0xf8c9a8,
      fogNear: 190,
      fogFar: 820,
      hemiSkyHex: 0xfde6c4,
      hemiGroundHex: 0x64624c,
      hemiIntensity: 0.88,
      sunHex: 0xffd09b,
      sunIntensity: 1.7,
      envIntensity: 0.28,
      exposure: 1.08,
      roadRoughness: 0.85,
      wetnessFactor: 0,
      frostFactor: 0,
    };
  }
  if (timeOfDay === 'sunset') {
    return {
      bgHex: 0xd9845a,
      fogHex: 0xe2986f,
      fogNear: 180,
      fogFar: 780,
      hemiSkyHex: 0xfdba74,
      hemiGroundHex: 0x4c3a4f,
      hemiIntensity: 0.82,
      sunHex: 0xffb36b,
      sunIntensity: 1.75,
      envIntensity: 0.22,
      exposure: 1.04,
      roadRoughness: 0.85,
      wetnessFactor: 0,
      frostFactor: 0,
    };
  }
  if (timeOfDay === 'night') {
    return {
      bgHex: 0x091325,
      fogHex: 0x0b172b,
      fogNear: 140,
      fogFar: 650,
      hemiSkyHex: 0x2563eb,
      hemiGroundHex: 0x090f1d,
      hemiIntensity: 0.34,
      sunHex: 0x60a5fa,
      sunIntensity: 0.42,
      envIntensity: 0.08,
      exposure: 1.12,
      roadRoughness: 0.85,
      wetnessFactor: 0,
      frostFactor: 0,
    };
  }
  return {
    bgHex: 0x7cc4f0,
    fogHex: 0xa8d8f8,
    fogNear: 220,
    fogFar: 960,
    hemiSkyHex: 0x9bd3ff,
    hemiGroundHex: 0x6f7f50,
    hemiIntensity: 0.95,
    sunHex: 0xfff1d6,
    sunIntensity: 1.9,
    envIntensity: 0.32,
    exposure: 1.1,
    roadRoughness: 0.85,
    wetnessFactor: 0,
    frostFactor: 0,
  };
}

export function cycleWeatherMode(current: WeatherMode): WeatherMode {
  if (current === 'clear') return 'rain';
  if (current === 'rain') return 'snow';
  return 'clear';
}

export function getWeatherLabelUz(weather: WeatherMode): string {
  if (weather === 'rain') return 'Yomg‘ir';
  if (weather === 'snow') return 'Qor';
  return 'Ochiq';
}

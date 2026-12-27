import type { HouseId } from './types.ts';

export type CrimeSeverity = 'minor' | 'serious';

export type JailStage =
  | 'none'
  | 'wanted'
  | 'arresting'
  | 'transporting'
  | 'escorting'
  | 'jailed'
  | 'released';

export interface PrisonState {
  stage: JailStage;
  severity: CrimeSeverity;
  crimeLabel: string;
  stageTimer: number; // elapsed seconds in current transient stage
  jailRemainingSec: number; // countdown seconds while jailed
  jailTotalSec: number;
  cellIndex: number; // 0..5
  mealCooldownSec: number; // time until next daily prison meal
  mealsClaimed: number;
  escapeAlert: boolean;
  escapeAlertTimer: number;
  arrestedCount: number;
}

export const PRISON_ZONE = {
  id: 'prison',
  name: 'Toshkent Markaziy Qamoqxona',
  shortLabel: 'Qamoqxona',
  x: -325,
  z: 325,
  gateX: -325,
  gateZ: 300,
  spawnOutX: -325,
  spawnOutZ: 292,
  cellPositions: [
    { x: -339, z: 318 },
    { x: -339, z: 325 },
    { x: -339, z: 332 },
    { x: -311, z: 318 },
    { x: -311, z: 325 },
    { x: -311, z: 332 },
  ],
} as const;

export const AMERIKA_CENTER = {
  id: 'amerika',
  name: 'Amerika · Nyu-York',
  x: 1800,
  z: 1080,
  heading: Math.PI,
} as const;

export const PRISON_RESERVED_BOXES: Array<{ id: string; x: number; z: number; halfW: number; halfD: number }> = [
  { id: 'prison_complex', x: PRISON_ZONE.x, z: PRISON_ZONE.z, halfW: 36, halfD: 32 },
];

export const YPX_INTERSECTION_POSTS: Array<{
  id: string;
  x: number;
  z: number;
  rotY: number;
  label: string;
}> = [
  { id: 'ypx_center_n', x: 11.5, z: 14, rotY: Math.PI, label: 'YPX Markaziy Post' },
  { id: 'ypx_center_s', x: -11.5, z: -14, rotY: 0, label: 'YPX Amir Temur' },
  { id: 'ypx_east', x: 118, z: 11.5, rotY: -Math.PI / 2, label: 'YPX Sharqiy Chorraha' },
  { id: 'ypx_west', x: -118, z: -11.5, rotY: Math.PI / 2, label: 'YPX G‘arbiy Chorraha' },
  { id: 'ypx_north', x: 11.5, z: -118, rotY: Math.PI, label: 'YPX Shimoliy Post' },
  { id: 'ypx_south', x: -11.5, z: 118, rotY: 0, label: 'YPX Janubiy Post' },
];

export const MINOR_SENTENCE_SEC = 60; // 1 minute
export const SERIOUS_SENTENCE_SEC = 300; // 5 minutes
export const PRISON_MEAL_COOLDOWN_SEC = 45; // "daily meal" cadence in game time

export function createIdlePrisonState(): PrisonState {
  return {
    stage: 'none',
    severity: 'minor',
    crimeLabel: '',
    stageTimer: 0,
    jailRemainingSec: 0,
    jailTotalSec: 0,
    cellIndex: 0,
    mealCooldownSec: 0,
    mealsClaimed: 0,
    escapeAlert: false,
    escapeAlertTimer: 0,
    arrestedCount: 0,
  };
}

export function triggerCrimeState(
  prev: PrisonState,
  severity: CrimeSeverity,
  crimeLabel: string,
): PrisonState {
  if (prev.stage === 'arresting' || prev.stage === 'transporting' || prev.stage === 'escorting' || prev.stage === 'jailed') {
    return prev;
  }
  const escalated: CrimeSeverity = prev.stage === 'wanted' && prev.severity === 'serious' ? 'serious' : severity;
  return {
    ...prev,
    stage: 'wanted',
    severity: escalated,
    crimeLabel,
    stageTimer: 0,
    escapeAlert: false,
  };
}

export function startArrestSequence(prev: PrisonState): PrisonState {
  if (prev.stage !== 'wanted') return prev;
  const totalSec = prev.severity === 'serious' ? SERIOUS_SENTENCE_SEC : MINOR_SENTENCE_SEC;
  return {
    ...prev,
    stage: 'arresting',
    stageTimer: 0,
    jailRemainingSec: totalSec,
    jailTotalSec: totalSec,
    cellIndex: prev.arrestedCount % PRISON_ZONE.cellPositions.length,
    arrestedCount: prev.arrestedCount + 1,
    escapeAlert: false,
  };
}

export function stepPrisonState(
  prev: PrisonState,
  dt: number,
): {
  next: PrisonState;
  enteredTransport: boolean;
  enteredEscort: boolean;
  enteredJail: boolean;
  releasedNow: boolean;
  mealReadyNow: boolean;
} {
  const safeDt = Math.max(0, Math.min(2, dt));
  let enteredTransport = false;
  let enteredEscort = false;
  let enteredJail = false;
  let releasedNow = false;
  let mealReadyNow = false;

  if (prev.stage === 'none') {
    return { next: prev, enteredTransport, enteredEscort, enteredJail, releasedNow, mealReadyNow };
  }

  let stage = prev.stage;
  let stageTimer = prev.stageTimer + safeDt;
  let jailRemainingSec = prev.jailRemainingSec;
  let mealCooldownSec = prev.mealCooldownSec;
  let escapeAlert = prev.escapeAlert;
  let escapeAlertTimer = prev.escapeAlertTimer;

  if (stage === 'arresting' && stageTimer >= 2.8) {
    stage = 'transporting';
    stageTimer = 0;
    enteredTransport = true;
  } else if (stage === 'transporting' && stageTimer >= 5.2) {
    stage = 'escorting';
    stageTimer = 0;
    enteredEscort = true;
  } else if (stage === 'escorting' && stageTimer >= 2.8) {
    stage = 'jailed';
    stageTimer = 0;
    mealCooldownSec = 0;
    enteredJail = true;
  } else if (stage === 'jailed') {
    // 1.0x countdown in seconds
    jailRemainingSec = Math.max(0, jailRemainingSec - safeDt);
    if (mealCooldownSec > 0) {
      const nextMeal = Math.max(0, mealCooldownSec - safeDt);
      if (nextMeal === 0) mealReadyNow = true;
      mealCooldownSec = nextMeal;
    }
    if (escapeAlert) {
      escapeAlertTimer -= safeDt;
      if (escapeAlertTimer <= 0) {
        escapeAlert = false;
        escapeAlertTimer = 0;
      }
    }
    if (jailRemainingSec <= 0) {
      stage = 'released';
      stageTimer = 0;
      escapeAlert = false;
      releasedNow = true;
    }
  } else if (stage === 'released' && stageTimer >= 2.4) {
    return {
      next: {
        ...prev,
        stage: 'none',
        crimeLabel: '',
        stageTimer: 0,
        jailRemainingSec: 0,
        escapeAlert: false,
      },
      enteredTransport,
      enteredEscort,
      enteredJail,
      releasedNow,
      mealReadyNow,
    };
  }

  return {
    next: {
      ...prev,
      stage,
      stageTimer,
      jailRemainingSec,
      mealCooldownSec,
      escapeAlert,
      escapeAlertTimer,
    },
    enteredTransport,
    enteredEscort,
    enteredJail,
    releasedNow,
    mealReadyNow,
  };
}

export function claimPrisonMeal(prev: PrisonState): { ok: boolean; next: PrisonState; reason?: string } {
  if (prev.stage !== 'jailed') {
    return { ok: false, next: prev, reason: 'Faqat qamoqxonada ovqat beriladi' };
  }
  if (prev.mealCooldownSec > 0) {
    return {
      ok: false,
      next: prev,
      reason: `Keyingi ovqat ${Math.ceil(prev.mealCooldownSec)} soniyadan keyin`,
    };
  }
  return {
    ok: true,
    next: {
      ...prev,
      mealCooldownSec: PRISON_MEAL_COOLDOWN_SEC,
      mealsClaimed: prev.mealsClaimed + 1,
    },
  };
}

export function attemptPrisonEscape(prev: PrisonState): PrisonState {
  if (prev.stage !== 'jailed') return prev;
  return {
    ...prev,
    escapeAlert: true,
    escapeAlertTimer: 6,
    jailRemainingSec: Math.min(SERIOUS_SENTENCE_SEC + 60, prev.jailRemainingSec + 20),
    crimeLabel: 'Qochishga urinish (+20s jazo)',
  };
}

export function isActionBlockedWhileJailed(stage: JailStage): boolean {
  return stage === 'arresting' || stage === 'transporting' || stage === 'escorting' || stage === 'jailed';
}

export function formatJailTimer(seconds: number): string {
  const safe = Math.max(0, Math.ceil(seconds));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export interface HouseInteriorTheme {
  id: string;
  label: string;
  wallColor: number;
  accentWallColor: number;
  floorTint: number;
  rugColor: number;
  lightColor: number;
  fanSpeed: number;
  hasFireplace: boolean;
  hasAquarium: boolean;
  curtainColor: number;
}

export const HOUSE_INTERIOR_THEMES: Record<HouseId, HouseInteriorTheme> = {
  chilonzor: {
    id: 'cozy_mint',
    label: 'Shinam yalpiz uslubi',
    wallColor: 0xf4f9f4,
    accentWallColor: 0x0f766e,
    floorTint: 0xe6ccb2,
    rugColor: 0x0d9488,
    lightColor: 0xfef3c7,
    fanSpeed: 2.2,
    hasFireplace: false,
    hasAquarium: false,
    curtainColor: 0x0f766e,
  },
  yunusobod: {
    id: 'uzbek_amber',
    label: 'Milliy naqshli hovli',
    wallColor: 0xfbf2e3,
    accentWallColor: 0xb45309,
    floorTint: 0xd4a373,
    rugColor: 0x991b1b,
    lightColor: 0xfde68a,
    fanSpeed: 1.8,
    hasFireplace: true,
    hasAquarium: false,
    curtainColor: 0xb45309,
  },
  mirzoulugbek: {
    id: 'nordic_blue',
    label: 'Skandinaviya moviy',
    wallColor: 0xf1f5f9,
    accentWallColor: 0x1d4ed8,
    floorTint: 0xdbe4ee,
    rugColor: 0x3b82f6,
    lightColor: 0xe0f2fe,
    fanSpeed: 2.6,
    hasFireplace: false,
    hasAquarium: true,
    curtainColor: 0x1e40af,
  },
  samarqand_darvoza_hovli: {
    id: 'samarkand_turquoise',
    label: 'Firuza koshin uslubi',
    wallColor: 0xecfeff,
    accentWallColor: 0x0e7490,
    floorTint: 0xe2c799,
    rugColor: 0x06b6d4,
    lightColor: 0xcffafe,
    fanSpeed: 2.0,
    hasFireplace: true,
    hasAquarium: false,
    curtainColor: 0x0891b2,
  },
  fargona: {
    id: 'fergana_garden',
    label: 'Anorzor bog‘ uslubi',
    wallColor: 0xf0fdf4,
    accentWallColor: 0x047857,
    floorTint: 0xc9b18a,
    rugColor: 0x10b981,
    lightColor: 0xdcfce7,
    fanSpeed: 2.4,
    hasFireplace: false,
    hasAquarium: true,
    curtainColor: 0x059669,
  },
  tashkentcity: {
    id: 'modern_slate',
    label: 'Zamonaviy shisha loft',
    wallColor: 0x334155,
    accentWallColor: 0x0f172a,
    floorTint: 0x64748b,
    rugColor: 0x38bdf8,
    lightColor: 0xe0f2fe,
    fanSpeed: 3.1,
    hasFireplace: true,
    hasAquarium: true,
    curtainColor: 0x1e293b,
  },
  qibray: {
    id: 'resort_gold',
    label: 'Kurort oltin villa',
    wallColor: 0xfffbeb,
    accentWallColor: 0xd97706,
    floorTint: 0xdeb887,
    rugColor: 0xf59e0b,
    lightColor: 0xfef08a,
    fanSpeed: 2.1,
    hasFireplace: true,
    hasAquarium: true,
    curtainColor: 0x92400e,
  },
  xalqaro_biznes_loft: {
    id: 'skyline_cyber',
    label: 'Osmono‘par neon loft',
    wallColor: 0x1e293b,
    accentWallColor: 0x0284c7,
    floorTint: 0x475569,
    rugColor: 0x0ea5e9,
    lightColor: 0xbae6fd,
    fanSpeed: 3.4,
    hasFireplace: false,
    hasAquarium: true,
    curtainColor: 0x0369a1,
  },
  nest_one_penthouse: {
    id: 'penthouse_noir',
    label: 'Elit qora pentxaus',
    wallColor: 0x18181b,
    accentWallColor: 0xca8a04,
    floorTint: 0x3f3f46,
    rugColor: 0xeab308,
    lightColor: 0xfef3c7,
    fanSpeed: 2.8,
    hasFireplace: true,
    hasAquarium: true,
    curtainColor: 0x27272a,
  },
  hilton_villa: {
    id: 'royal_palace',
    label: 'Qirollik VIP koshona',
    wallColor: 0xfefce8,
    accentWallColor: 0xa16207,
    floorTint: 0xe5d3b3,
    rugColor: 0xd97706,
    lightColor: 0xfde047,
    fanSpeed: 1.9,
    hasFireplace: true,
    hasAquarium: true,
    curtainColor: 0x854d0e,
  },
  park_cottage: {
    id: 'park_carnival',
    label: 'Karusel shinam kottej',
    wallColor: 0xfef8f2,
    accentWallColor: 0xc84d4d,
    floorTint: 0xd9b38c,
    rugColor: 0xe11d48,
    lightColor: 0xfef3c7,
    fanSpeed: 2.3,
    hasFireplace: true,
    hasAquarium: false,
    curtainColor: 0xc84d4d,
  },
  park_villa: {
    id: 'park_teal_villa',
    label: 'Bog‘li firuza villa',
    wallColor: 0xf0fdfa,
    accentWallColor: 0x3b7274,
    floorTint: 0xd8c8b0,
    rugColor: 0x14b8a6,
    lightColor: 0xe0f2fe,
    fanSpeed: 2.5,
    hasFireplace: false,
    hasAquarium: true,
    curtainColor: 0x3b7274,
  },
  madrid_casa: {
    id: 'madrid_terracotta',
    label: 'Madrid terrakota uslubi',
    wallColor: 0xfdf3e7,
    accentWallColor: 0xb85233,
    floorTint: 0xc98a5f,
    rugColor: 0xb45309,
    lightColor: 0xfde68a,
    fanSpeed: 2.1,
    hasFireplace: true,
    hasAquarium: false,
    curtainColor: 0x9a3412,
  },
  barcelona_villa: {
    id: 'barcelona_mediterranean',
    label: 'Barselona O‘rta Yer lyuksi',
    wallColor: 0xfffaf0,
    accentWallColor: 0xaa151b,
    floorTint: 0xe4c49f,
    rugColor: 0xd97706,
    lightColor: 0xfef08a,
    fanSpeed: 2.7,
    hasFireplace: true,
    hasAquarium: true,
    curtainColor: 0xaa151b,
  },
  dubai_marina_penthouse: {
    id: 'dubai_marina_neon',
    label: 'Dubay Marina Cyber Lyuks',
    wallColor: 0x0f172a,
    accentWallColor: 0x0891b2,
    floorTint: 0x334155,
    rugColor: 0x22d3ee,
    lightColor: 0xbae6fd,
    fanSpeed: 3.6,
    hasFireplace: true,
    hasAquarium: true,
    curtainColor: 0x06b6d4,
  },
  palm_jumeirah_villa: {
    id: 'palm_jumeirah_gold',
    label: 'Palm Jumeirah Oltin Saroy',
    wallColor: 0xfffdf5,
    accentWallColor: 0xd97706,
    floorTint: 0xe7d6b9,
    rugColor: 0xf59e0b,
    lightColor: 0xfef3c7,
    fanSpeed: 2.5,
    hasFireplace: true,
    hasAquarium: true,
    curtainColor: 0xb45309,
  },
};

export const YPX_TAUNT_LINES = [
  '“To‘xta! Politsiyaga hurmatsizlik qilding! Qo‘lga olinding!”',
  '“Gapni qisqartir! Qamoqxonaga jo‘natilasan!”',
  '“YPX xodimiga so‘kinish — qonun buzilishi! Kishanlang!”',
];

const INSULT_KEYWORDS = [
  'ahmoq',
  'tentak',
  'jinni',
  'axmoq',
  'eshak',
  'chochqa',
  'cho‘chqa',
  "cho'chqa",
  'haromi',
  'harom',
  'lanat',
  'la‘nat',
  "la'nat",
  'yaramas',
  'iflos',
  'sharmanda',
  'sokin',
  'so‘kin',
  'haqorat',
  'hayvon',
  'mol',
  'it',
  'ko‘t',
  'kot',
  'qotil',
  'yo‘qol',
  'yoqol',
  'o‘l',
  'suka',
  'blyat',
  'blyad',
  'durak',
  'debil',
  'mudak',
  'pidr',
  'pidor',
  'xuy',
  'hui',
  'ebat',
  'idiot',
  'stupid',
  'fuck',
  'shit',
  'bitch',
  'bastard',
  'asshole',
  'сука',
  'блять',
  'блядь',
  'дурак',
  'дебил',
  'идиот',
  'козел',
  'козёл',
  'хуй',
  'пидор',
  'ахмоқ',
  'тентак',
  'жинни',
  'ифлос',
  'ярамас',
  'ҳароми',
  'лаънат',
  'эшак',
];

export function detectInsultText(rawText: string): boolean {
  const normalized = rawText.toLowerCase().trim();
  if (!normalized) return false;
  // Split into word tokens (supports Latin, Cyrillic, and apostrophe variants)
  const tokens = normalized.split(/[\s,.;:!?()[\]{}"“”«»\-_/+]+/).filter(Boolean);
  for (const token of tokens) {
    if (INSULT_KEYWORDS.includes(token)) return true;
    // Catch simple prefixed/suffixed forms like "ahmoqsan", "tentaklar", "fucking"
    for (const kw of INSULT_KEYWORDS) {
      if (kw.length >= 4 && token.includes(kw)) return true;
    }
  }
  return false;
}

export const NPC_INSULT_REACTIONS = [
  'Nima deding?! Hozir politsiyani chaqiraman! 102!',
  'Uyat emasmi, bunday so‘kinish?! Politsiya, yordam bering!',
  'Bu odam meni haqorat qilyapti! Tezda hibsga oling!',
  'Hurmat degan narsa bormi?! Hozir seni kishanlataman!',
];


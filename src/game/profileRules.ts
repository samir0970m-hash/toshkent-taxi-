export type CharacterGender = 'male' | 'female';

export const PLAYER_NAME_MIN = 3;
export const PLAYER_NAME_MAX = 16;
export const PLAYER_AGE_MIN = 5;
export const PLAYER_AGE_MAX = 99;
export const KID_AGE_THRESHOLD = 12;

// Mirrors firebase-blueprint.json & firestore.rules character restrictions
export const PLAYER_NAME_PATTERN = /^[a-zA-Z0-9_\-'\s\u0400-\u04FF\u02BB\u02BC\u2018\u2019]+$/;

export function normalizePlayerName(raw: string): string {
  return raw.replace(/\s+/g, ' ').trim().slice(0, PLAYER_NAME_MAX);
}

export function validatePlayerName(raw: string): { ok: boolean; reason?: string } {
  const cleaned = raw.replace(/\s+/g, ' ').trim();
  if (!cleaned) {
    return { ok: false, reason: 'Ism bo‘sh bo‘lishi mumkin emas.' };
  }
  if (cleaned.length < PLAYER_NAME_MIN) {
    return {
      ok: false,
      reason: `Ism kamida ${PLAYER_NAME_MIN} ta belgidan iborat bo‘lishi kerak.`,
    };
  }
  if (cleaned.length > PLAYER_NAME_MAX) {
    return {
      ok: false,
      reason: `Ism ko‘pi bilan ${PLAYER_NAME_MAX} ta belgidan oshmasligi kerak.`,
    };
  }
  if (!PLAYER_NAME_PATTERN.test(cleaned)) {
    return {
      ok: false,
      reason: 'Faqat harf, raqam, bo‘sh joy, _ yoki - ishlating.',
    };
  }
  return { ok: true };
}

export function clampPlayerAge(raw: unknown): number {
  const num = typeof raw === 'number' ? raw : Number(raw);
  if (!Number.isFinite(num)) return 18;
  return Math.max(PLAYER_AGE_MIN, Math.min(PLAYER_AGE_MAX, Math.round(num)));
}

export function validatePlayerAge(raw: unknown): { ok: boolean; age?: number; reason?: string } {
  const num = typeof raw === 'number' ? raw : Number(String(raw ?? '').trim());
  if (!Number.isFinite(num) || !Number.isInteger(num)) {
    return { ok: false, reason: 'Yoshingizni butun son bilan kiriting (5–99).' };
  }
  if (num < PLAYER_AGE_MIN || num > PLAYER_AGE_MAX) {
    return {
      ok: false,
      reason: `Yosh ${PLAYER_AGE_MIN} dan ${PLAYER_AGE_MAX} gacha bo‘lishi kerak.`,
    };
  }
  return { ok: true, age: num };
}

export function isKidAge(age: number): boolean {
  return age <= KID_AGE_THRESHOLD;
}

export function getCharacterScaleForAge(age: number): number {
  return isKidAge(age) ? 0.72 : 1.0;
}

export function getAgeGroupLabelUz(age: number): string {
  return isKidAge(age) ? 'Kichkina bola (12-)' : 'Katta yosh (13+)';
}

export function validateCharacterType(raw: unknown): CharacterGender {
  return raw === 'female' ? 'female' : 'male';
}

export function getCharacterLabelUz(gender: CharacterGender): string {
  return gender === 'female' ? 'Qiz bola' : 'O‘g‘il bola';
}

export function formatShortPlayerId(uid: string): string {
  const clean = uid.replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
  if (clean.length <= 8) return `UZ-${clean || 'PLAYER'}`;
  return `UZ-${clean.slice(0, 4)}-${clean.slice(-4)}`;
}

export type CharacterGender = 'male' | 'female';

export const PLAYER_NAME_MIN = 3;
export const PLAYER_NAME_MAX = 16;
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

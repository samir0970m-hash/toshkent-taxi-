import { SHOP_MAP } from './data.ts';
import type { OutfitId, PlayerMode, ShopItemId } from './types.ts';

export interface MultiplayerPlayerView {
  playerId: string;
  username: string;
  x: number;
  y: number;
  z: number;
  yaw: number;
  mode: PlayerMode;
  outfit: OutfitId;
  carId: string;
  cartCount: number;
  updatedAt: number;
}

export interface ServerPlayerProfile {
  playerId: string;
  username: string;
  money: number;
  bankBalance: number;
  hasBankCard: boolean;
  cardNumber: string;
  cardHolder: string;
  inventory: ShopItemId[];
  fridgeStock: number;
  carriedFood: number;
  cartCount: number;
  outfit: OutfitId;
}

const VALID_MODES = new Set<PlayerMode>([
  'driving',
  'on_foot',
  'in_shop',
  'in_house',
  'in_bank',
  'in_cafe',
  'in_clothing',
  'in_pharmacy',
]);

const VALID_OUTFITS = new Set<OutfitId>([
  'classic_dark',
  'toshkent_green',
  'sport_blue',
  'gold_luxury',
  'burgundy_jacket',
  'summer_white',
]);

export function sanitizeUsername(raw: unknown): string {
  if (typeof raw !== 'string') return 'Haydovchi';
  const cleaned = raw.replace(/[^\p{L}\p{N}_ .-]/gu, '').trim().slice(0, 20);
  return cleaned.length >= 2 ? cleaned : 'Haydovchi';
}

export function sanitizePlayerId(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 48);
  return cleaned.length >= 6 ? cleaned : '';
}

export function clampWorldCoord(val: unknown, fallback = 0): number {
  if (typeof val !== 'number' || !Number.isFinite(val)) return fallback;
  return Math.max(-700, Math.min(2300, Math.round(val * 100) / 100));
}

export function sanitizePlayerMode(raw: unknown): PlayerMode {
  return typeof raw === 'string' && VALID_MODES.has(raw as PlayerMode)
    ? (raw as PlayerMode)
    : 'driving';
}

export function sanitizeOutfit(raw: unknown): OutfitId {
  return typeof raw === 'string' && VALID_OUTFITS.has(raw as OutfitId)
    ? (raw as OutfitId)
    : 'classic_dark';
}

export function formatCardNumberInput(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 16);
  return digits.replace(/(\d{4})(?=\d)/g, '$1 ');
}

export function isValidUzCardNumber(raw: string): boolean {
  const digits = raw.replace(/\D/g, '');
  return digits.length === 16;
}

export function generateUzCardNumber(seedNum: number): string {
  const n = Math.abs(Math.floor(seedNum)) % 1000000000000;
  const body = String(n).padStart(12, '4');
  return formatCardNumberInput(`8600${body}`);
}

export function computeServerCartCheckout(
  profile: ServerPlayerProfile,
  rawItems: unknown,
  paymentMethod: unknown,
  rawCardNumber: unknown,
): {
  ok: boolean;
  reason?: string;
  total: number;
  purchasedIds: ShopItemId[];
  nextProfile: ServerPlayerProfile;
} {
  if (!Array.isArray(rawItems) || rawItems.length === 0) {
    return { ok: false, reason: 'Savatcha bo‘sh', total: 0, purchasedIds: [], nextProfile: profile };
  }
  const method = paymentMethod === 'card' ? 'card' : 'cash';
  const cardDigits = typeof rawCardNumber === 'string' ? rawCardNumber.replace(/\D/g, '') : '';
  if (method === 'card' && cardDigits.length !== 16) {
    return {
      ok: false,
      reason: '16 xonali karta raqamini kiriting',
      total: 0,
      purchasedIds: [],
      nextProfile: profile,
    };
  }

  const seenNonConsumable = new Set<ShopItemId>(profile.inventory);
  const purchasedIds: ShopItemId[] = [];
  let total = 0;

  for (const rawId of rawItems.slice(0, 20)) {
    if (typeof rawId !== 'string') continue;
    const spec = SHOP_MAP[rawId as ShopItemId];
    if (!spec) continue;
    if (!spec.consumable && seenNonConsumable.has(spec.id)) continue;
    total += spec.price;
    purchasedIds.push(spec.id);
    if (!spec.consumable) seenNonConsumable.add(spec.id);
  }

  if (purchasedIds.length === 0 || total <= 0) {
    return {
      ok: false,
      reason: 'Sotib olish uchun yaroqli mahsulot topilmadi',
      total: 0,
      purchasedIds: [],
      nextProfile: profile,
    };
  }

  const balance = method === 'card' ? profile.bankBalance : profile.money;
  if (balance < total) {
    return {
      ok: false,
      reason: method === 'card' ? 'Kartada mablag‘ yetarli emas' : 'Naqd pul yetarli emas',
      total,
      purchasedIds: [],
      nextProfile: profile,
    };
  }

  const nextInventory = [...profile.inventory];
  let addedFood = 0;
  for (const id of purchasedIds) {
    const spec = SHOP_MAP[id];
    if (!spec) continue;
    if (spec.consumable) {
      if (id === 'non_choy' || id === 'energy') addedFood += 1;
    } else if (!nextInventory.includes(id)) {
      nextInventory.push(id);
    }
  }

  const nextProfile: ServerPlayerProfile = {
    ...profile,
    money: method === 'cash' ? profile.money - total : profile.money,
    bankBalance: method === 'card' ? profile.bankBalance - total : profile.bankBalance,
    inventory: nextInventory,
    carriedFood: Math.min(10, profile.carriedFood + addedFood),
    cartCount: 0,
  };

  return { ok: true, total, purchasedIds, nextProfile };
}

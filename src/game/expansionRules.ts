import {
  AUCTION_LOTS,
  BODY_BUILDS,
  CLAN_COLORS,
  CLAN_EMBLEMS,
  DEFAULT_AVATAR_CUSTOM,
  EXTENDED_LANDMARKS,
  FACE_SHAPES,
  HAIR_STYLES,
  TATTOO_OPTIONS,
  TREASURE_CHESTS,
  WHEEL_PRIZES,
  WHEEL_SPIN_COST,
} from './worldExpansionCatalog.ts';
import type { AvatarCustomization, ClanEmblemId, ClanInfo, LeaderboardEntry, SaveState } from './types.ts';

export function sanitizeAvatarCustom(raw: unknown): AvatarCustomization {
  if (!raw || typeof raw !== 'object') return { ...DEFAULT_AVATAR_CUSTOM };
  const o = raw as Partial<AvatarCustomization>;
  const safeHex = (v: unknown, fb: string) =>
    typeof v === 'string' && /^#[0-9a-fA-F]{6}$/.test(v) ? v : fb;
  return {
    faceShape: FACE_SHAPES.some((f) => f.id === o.faceShape) ? o.faceShape! : DEFAULT_AVATAR_CUSTOM.faceShape,
    hairStyle: HAIR_STYLES.some((h) => h.id === o.hairStyle) ? o.hairStyle! : DEFAULT_AVATAR_CUSTOM.hairStyle,
    hairColor: safeHex(o.hairColor, DEFAULT_AVATAR_CUSTOM.hairColor),
    skinTone: safeHex(o.skinTone, DEFAULT_AVATAR_CUSTOM.skinTone),
    bodyBuild: BODY_BUILDS.some((b) => b.id === o.bodyBuild) ? o.bodyBuild! : DEFAULT_AVATAR_CUSTOM.bodyBuild,
    tattoo: TATTOO_OPTIONS.some((t) => t.id === o.tattoo) ? o.tattoo! : DEFAULT_AVATAR_CUSTOM.tattoo,
  };
}

export function sanitizeClanInfo(raw: unknown): ClanInfo | null {
  if (!raw || typeof raw !== 'object') return null;
  const o = raw as Partial<ClanInfo>;
  const name = typeof o.name === 'string' ? o.name.replace(/[<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, 18) : '';
  if (!name) return null;
  const color = typeof o.color === 'string' && CLAN_COLORS.includes(o.color) ? o.color : CLAN_COLORS[0];
  const emblem: ClanEmblemId = CLAN_EMBLEMS.some((e) => e.id === o.emblem) ? o.emblem! : 'crown';
  return { name, color, emblem };
}

export function computeStyleScore(save: SaveState): number {
  const outfits = (save.ownedOutfits?.length ?? 1) * 40;
  const cars = (save.ownedCars?.length ?? 1) * 55;
  const houses = (save.ownedHouses?.length ?? 0) * 90;
  const customBonus = save.avatarCustom && save.avatarCustom.tattoo !== 'none' ? 35 : 0;
  const auctionBonus = (save.auctionWins?.length ?? 0) * 120;
  const extra = save.styleScoreBonus ?? 0;
  return Math.round(outfits + cars + houses + customBonus + auctionBonus + extra);
}

export function sortFashionLeaderboard(entries: LeaderboardEntry[]): LeaderboardEntry[] {
  return [...entries].sort((a, b) => (b.styleScore ?? 0) - (a.styleScore ?? 0) || b.xp - a.xp).slice(0, 12);
}

export function openTreasureChest(
  save: SaveState,
  chestId: string,
): { ok: boolean; rewardMoney: number; rewardXp: number; label: string; save: SaveState } {
  const spec = TREASURE_CHESTS.find((c) => c.id === chestId);
  if (!spec) return { ok: false, rewardMoney: 0, rewardXp: 0, label: '', save };
  const opened = new Set(save.openedTreasures ?? []);
  if (opened.has(chestId)) return { ok: false, rewardMoney: 0, rewardXp: 0, label: spec.label, save };
  opened.add(chestId);
  return {
    ok: true,
    rewardMoney: spec.rewardMoney,
    rewardXp: spec.rewardXp,
    label: spec.label,
    save: {
      ...save,
      money: save.money + spec.rewardMoney,
      totalEarned: save.totalEarned + spec.rewardMoney,
      xp: (save.xp ?? 0) + spec.rewardXp,
      openedTreasures: Array.from(opened),
    },
  };
}

export function claimAuctionWin(
  save: SaveState,
  lotId: string,
  winningBid: number,
): { ok: boolean; reason?: string; save: SaveState } {
  const lot = AUCTION_LOTS.find((l) => l.id === lotId);
  if (!lot) return { ok: false, reason: 'Lot topilmadi', save };
  const bid = Math.max(lot.startPrice, Math.round(winningBid));
  if (save.money < bid) return { ok: false, reason: 'Pul yetarli emas', save };
  const wins = new Set(save.auctionWins ?? []);
  const first = !wins.has(lotId);
  wins.add(lotId);
  return {
    ok: true,
    save: {
      ...save,
      money: save.money - bid,
      xp: (save.xp ?? 0) + (first ? 90 : 30),
      styleScoreBonus: (save.styleScoreBonus ?? 0) + (first ? lot.styleBonus : 25),
      auctionWins: Array.from(wins),
    },
  };
}

export function spinLuckyWheel(
  save: SaveState,
  rng: () => number = Math.random,
): { ok: boolean; reason?: string; prizeIndex: number; label: string; save: SaveState } {
  if (save.money < WHEEL_SPIN_COST) {
    return { ok: false, reason: `Aylantirish uchun ${WHEEL_SPIN_COST} so‘m kerak`, prizeIndex: 0, label: '', save };
  }
  const idx = Math.floor(rng() * WHEEL_PRIZES.length) % WHEEL_PRIZES.length;
  const prize = WHEEL_PRIZES[idx];
  return {
    ok: true,
    prizeIndex: idx,
    label: prize.label,
    save: {
      ...save,
      money: save.money - WHEEL_SPIN_COST + prize.money,
      totalEarned: save.totalEarned + prize.money,
      xp: (save.xp ?? 0) + prize.xp,
      styleScoreBonus: (save.styleScoreBonus ?? 0) + prize.styleBonus,
      wheelSpins: (save.wheelSpins ?? 0) + 1,
    },
  };
}

export function sellArtwork(
  save: SaveState,
  strokeScore: number,
): { ok: boolean; earned: number; xpEarned: number; save: SaveState } {
  const quality = Math.max(1, Math.min(10, Math.round(strokeScore)));
  const earned = 35000 + quality * 18000;
  const xpEarned = 20 + quality * 5;
  return {
    ok: true,
    earned,
    xpEarned,
    save: {
      ...save,
      money: save.money + earned,
      totalEarned: save.totalEarned + earned,
      xp: (save.xp ?? 0) + xpEarned,
      styleScoreBonus: (save.styleScoreBonus ?? 0) + 15,
      artSoldCount: (save.artSoldCount ?? 0) + 1,
    },
  };
}

export function captureLandmarkPhoto(
  save: SaveState,
  landmarkId: string,
): { firstTime: boolean; xpEarned: number; save: SaveState } {
  if (!EXTENDED_LANDMARKS.some((l) => l.id === landmarkId)) {
    return { firstTime: false, xpEarned: 0, save };
  }
  const photos = new Set(save.photographedLandmarks ?? []);
  const firstTime = !photos.has(landmarkId);
  photos.add(landmarkId);
  const xpEarned = firstTime ? 55 : 10;
  return {
    firstTime,
    xpEarned,
    save: {
      ...save,
      photographedLandmarks: Array.from(photos),
      xp: (save.xp ?? 0) + xpEarned,
    },
  };
}

export function getRegionNameAt(x: number, z: number): string {
  if (x < -820 && z < -580) return 'Buxoro';
  if (x < -820 && z > 580) return 'Xiva';
  if (x < -820) return 'Samarqand';
  if (x > 1360) return 'Farg‘ona';
  if (x > 580) return 'Qamchiq dovoni';
  return 'Toshkent';
}

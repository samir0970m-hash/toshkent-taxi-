import assert from 'node:assert/strict';
import test from 'node:test';
import {
  captureLandmarkPhoto,
  claimAuctionWin,
  computeStyleScore,
  getRegionNameAt,
  openTreasureChest,
  sanitizeAvatarCustom,
  sanitizeClanInfo,
  sellArtwork,
  sortFashionLeaderboard,
  spinLuckyWheel,
} from './expansionRules';
import { createDefaultSave } from './rules';
import { groundHeightAt, isOnRoad, resolveBuildingCollisions } from './worldLayout';

test('sanitizeAvatarCustom guards invalid values and preserves valid choices', () => {
  const clean = sanitizeAvatarCustom({
    faceShape: 'sharp',
    hairStyle: 'doppi',
    hairColor: '#123456',
    skinTone: 'not-a-color',
    bodyBuild: 'athletic',
    tattoo: 'ornament',
  });
  assert.equal(clean.faceShape, 'sharp');
  assert.equal(clean.hairStyle, 'doppi');
  assert.equal(clean.hairColor, '#123456');
  assert.equal(clean.skinTone, '#e6b89c');
  assert.equal(clean.bodyBuild, 'athletic');
  assert.equal(clean.tattoo, 'ornament');
});

test('sanitizeClanInfo strips unsafe chars and enforces valid palette/emblem', () => {
  assert.equal(sanitizeClanInfo({ name: '   ' }), null);
  const clan = sanitizeClanInfo({ name: '<b>Registon</b>', color: '#invalid', emblem: 'crown' });
  assert.ok(clan);
  assert.equal(clan.name, 'bRegiston/b');
  assert.equal(clan.emblem, 'crown');
  assert.equal(clan.color, '#facc15');
});

test('computeStyleScore and sortFashionLeaderboard rank highest style first', () => {
  const base = createDefaultSave();
  const s1 = computeStyleScore(base);
  const upgraded = {
    ...base,
    avatarCustom: { ...sanitizeAvatarCustom(null), tattoo: 'star' as const },
    auctionWins: ['lot_gold_doppi'],
    styleScoreBonus: 120,
  };
  assert.ok(computeStyleScore(upgraded) > s1);

  const ranked = sortFashionLeaderboard([
    { playerId: 'a', username: 'A', wealth: 100, xp: 10, styleScore: 80 },
    { playerId: 'b', username: 'B', wealth: 50, xp: 5, styleScore: 260 },
  ]);
  assert.equal(ranked[0].playerId, 'b');
});

test('openTreasureChest awards once and prevents double claiming', () => {
  const base = createDefaultSave();
  const first = openTreasureChest(base, 'tr_samarqand_1');
  assert.equal(first.ok, true);
  assert.ok(first.save.money > base.money);
  assert.ok(first.save.openedTreasures?.includes('tr_samarqand_1'));

  const second = openTreasureChest(first.save, 'tr_samarqand_1');
  assert.equal(second.ok, false);
  assert.equal(second.save.money, first.save.money);
});

test('claimAuctionWin deducts bid and boosts style score', () => {
  const base = { ...createDefaultSave(), money: 500000 };
  const poor = claimAuctionWin({ ...base, money: 5000 }, 'lot_gold_doppi', 180000);
  assert.equal(poor.ok, false);

  const won = claimAuctionWin(base, 'lot_gold_doppi', 200000);
  assert.equal(won.ok, true);
  assert.equal(won.save.money, 300000);
  assert.ok((won.save.styleScoreBonus ?? 0) >= 120);
});

test('spinLuckyWheel obeys spin cost and deterministic reward index', () => {
  const low = spinLuckyWheel({ ...createDefaultSave(), money: 1000 });
  assert.equal(low.ok, false);

  const ok = spinLuckyWheel({ ...createDefaultSave(), money: 100000 }, () => 0.0);
  assert.equal(ok.ok, true);
  assert.equal(ok.prizeIndex, 0);
  assert.ok(ok.save.money > 100000);
  assert.equal(ok.save.wheelSpins, 1);
});

test('sellArtwork and captureLandmarkPhoto grant expected XP and money', () => {
  const base = createDefaultSave();
  const sold = sellArtwork(base, 5);
  assert.equal(sold.ok, true);
  assert.ok(sold.earned > 0);
  assert.equal(sold.save.artSoldCount, 1);

  const p1 = captureLandmarkPhoto(base, 'poi_kalyon');
  assert.equal(p1.firstTime, true);
  assert.equal(p1.xpEarned, 55);
  const p2 = captureLandmarkPhoto(p1.save, 'poi_kalyon');
  assert.equal(p2.firstTime, false);
  assert.equal(p2.xpEarned, 10);
});

test('expanded Samarqand, Buxoro, M39, and Ipak Yo‘li terrain is flat and reachable', () => {
  assert.equal(groundHeightAt(-1450, 0), 0); // Samarqand
  assert.equal(groundHeightAt(-1450, -1100), 0); // Buxoro
  assert.equal(groundHeightAt(-760, 0), 0); // M39 highway
  assert.equal(groundHeightAt(-1450, -560), 0); // Ipak Yo‘li highway
  assert.equal(isOnRoad(-760, 0), true);
  assert.equal(isOnRoad(-1450, -560), true);
  assert.equal(getRegionNameAt(-1450, 0), 'Samarqand');
  assert.equal(getRegionNameAt(-1450, -1100), 'Buxoro');
  assert.equal(getRegionNameAt(1740, 0), 'Farg‘ona');
  assert.equal(getRegionNameAt(0, 36), 'Toshkent');

  const hit = resolveBuildingCollisions(-1450, -1100, 1.5, []);
  assert.equal(hit.collided, false);
  assert.equal(hit.x, -1450);
  assert.equal(hit.z, -1100);
});

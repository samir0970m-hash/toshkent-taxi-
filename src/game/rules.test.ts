import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  applyBankInterest,
  applyTrafficFine,
  bankDeposit,
  bankRepayLoan,
  bankTakeLoan,
  bankWithdraw,
  calculateEstimatedFare,
  calculateFinalPayout,
  consumeFuel,
  createDefaultSave,
  formatSom,
  generatePassengerJob,
  getCarUpgrades,
  getCarVisualTuning,
  getEffectiveFine,
  getHousesBonusMultiplier,
  getInventoryBonusMultiplier,
  getTrafficSignalState,
  getTunedCarStats,
  getUpgradePrice,
  issueBankCard,
  paintCar,
  purchaseCafeItem,
  purchaseCar,
  purchaseFurniture,
  purchaseHouse,
  purchaseOrSelectOutfit,
  purchasePharmacyItem,
  purchaseShopItem,
  purchaseUpgrade,
  purchaseVisualTuning,
  refuelCar,
  restockHouseFridge,
  sanitizeSave,
} from './rules';
import { CAR_MAP, CAR_PHOTO_GALLERY, GAS_STATIONS, HOUSES, LANDMARKS, PAINT_MAP, ROAD_XS, ROAD_ZS, FARGONA_XS, FARGONA_ZS, SHOP_LOCATIONS } from './data';
import {
  getSpeedZone,
  speedToArcProgress,
  speedToNeedleAngle,
  stepNeedlePhysics,
} from './speedometer';
import {
  computeRoadRoute,
  getCityName,
  groundHeightAt,
  isOnCanalBridge,
  isOnRoad,
  isOverCanal,
  resolveBuildingCollisions,
  SPAWN_POINT,
} from './worldLayout';
import { AI_NPCS, getAiNpcById } from './npcs';
import { UZBEK_TREE_SPECIES } from './trees';
import {
  computeServerCartCheckout,
  formatCardNumberInput,
  generateUzCardNumber,
  isValidUzCardNumber,
  sanitizeUsername,
  type ServerPlayerProfile,
} from './multiplayerRules';

test('default save starts player in Daewoo Matiz with starter cash', () => {
  const save = createDefaultSave();
  assert.equal(save.activeCar, 'matiz');
  assert.deepEqual(save.ownedCars, ['matiz']);
  assert.deepEqual(save.ownedHouses, []);
  assert.equal(save.finesCount, 0);
  assert.ok(save.money >= 450000);
});

test('purchaseCar deducts funds, unlocks car, and switches active car', () => {
  const sparkPrice = CAR_MAP.spark.price;
  const leftover = 150000;
  const initial = { ...createDefaultSave(), money: sparkPrice + leftover };
  assert.ok(CAR_MAP.cobalt.price > initial.money);
  const tooExpensive = purchaseCar(initial, 'cobalt');
  assert.equal(tooExpensive.ok, false);
  assert.equal(tooExpensive.save.activeCar, 'matiz');

  const bought = purchaseCar(initial, 'spark');
  assert.equal(bought.ok, true);
  assert.equal(bought.save.money, leftover);
  assert.equal(bought.save.activeCar, 'spark');
  assert.ok(bought.save.ownedCars.includes('spark'));
});

test('paintCar validates ownership and updates paint color', () => {
  const initial = { ...createDefaultSave(), money: 500000 };
  assert.equal(paintCar(initial, 'cobalt', 'red').ok, false);
  const painted = paintCar(initial, 'matiz', 'blue');
  assert.equal(painted.ok, true);
  assert.equal(painted.save.carPaints.matiz, 'blue');
  assert.ok(painted.save.money < initial.money);
});

test('purchaseHouse unlocks house and boosts fare multiplier', () => {
  const baseMult = getHousesBonusMultiplier([]);
  assert.equal(baseMult, 1);

  const initial = { ...createDefaultSave(), money: 2500000 };
  const res = purchaseHouse(initial, 'chilonzor');
  assert.equal(res.ok, true);
  assert.ok(res.save.ownedHouses.includes('chilonzor'));
  assert.ok(getHousesBonusMultiplier(res.save.ownedHouses) > baseMult);

  assert.equal(purchaseHouse(res.save, 'chilonzor').ok, false);
});

test('calculateEstimatedFare scales with distance, car tier, houses, and streak', () => {
  const p1 = LANDMARKS[0];
  const p2 = LANDMARKS[2];
  const matizFare = calculateEstimatedFare(p1, p2, 'matiz', [], 0);
  const malibuFare = calculateEstimatedFare(p1, p2, 'malibu2', [], 0);
  const houseFare = calculateEstimatedFare(p1, p2, 'matiz', ['chilonzor'], 3);
  assert.ok(malibuFare > matizFare);
  assert.ok(houseFare > matizFare);
});

test('calculateFinalPayout rewards speed bonus and drift tips', () => {
  const job = generatePassengerJob('matiz', [], 0, [], () => 0.1);
  job.elapsed = 12;
  job.goodDriftCount = 2;
  const payout = calculateFinalPayout(job);
  assert.ok(payout.total > payout.baseFare);
  assert.equal(payout.driftTip, 16000);
});

test('spawn point and both Toshkent + Farg‘ona grids are flat drivable roads', () => {
  assert.equal(groundHeightAt(SPAWN_POINT.x, SPAWN_POINT.z), 0);
  assert.equal(isOnRoad(SPAWN_POINT.x, SPAWN_POINT.z), true);
  for (const x of ROAD_XS) {
    assert.equal(isOnRoad(x, 0), true);
  }
  for (const z of ROAD_ZS) {
    assert.equal(isOnRoad(0, z), true);
  }
  // 960m Qamchiq Highway and enlarged Farg‘ona city grid!
  assert.equal(groundHeightAt(1000, 0), 0);
  assert.equal(isOnRoad(1000, 0), true);
  assert.equal(getCityName(1000), 'Qamchiq dovoni');
  assert.equal(getCityName(1740), 'Farg‘ona');
  for (const fx of FARGONA_XS) {
    assert.equal(isOnRoad(fx, 0), true);
  }
  for (const fz of FARGONA_ZS) {
    assert.equal(isOnRoad(1740, fz), true);
  }
});

test('computeRoadRoute routes cleanly through Qamchiq highway between Toshkent and Farg‘ona', () => {
  const route = computeRoadRoute(0, 56, 1740, 32);
  assert.ok(route.length >= 4);
  assert.ok(route.some((p) => p.z === 0));
});

test('traffic lights alternate EW and NS safely and red-light fines deduct cash', () => {
  const s1 = getTrafficSignalState(2);
  assert.equal(s1.ew, 'green');
  assert.equal(s1.ns, 'red');
  const s2 = getTrafficSignalState(12);
  assert.equal(s2.ew, 'red');
  assert.equal(s2.ns, 'green');

  const initial = createDefaultSave();
  const fined = applyTrafficFine(initial, 100000);
  assert.equal(fined.deducted, 100000);
  assert.equal(fined.save.money, initial.money - 100000);
  assert.equal(fined.save.finesCount, 1);
});

test('outer mountain terrain rises above city basin', () => {
  assert.ok(groundHeightAt(-1950, -1750) > 35);
  assert.ok(groundHeightAt(1000, 180) > 20);
});

test('resolveBuildingCollisions pushes car cleanly outside building box', () => {
  const box = { minX: 10, maxX: 20, minZ: 10, maxZ: 20, height: 10 };
  const res = resolveBuildingCollisions(9.2, 15, 1.5, [box]);
  assert.equal(res.collided, true);
  assert.ok(res.x <= 8.51);
});

test('formatSom formats Uzbek currency cleanly', () => {
  assert.equal(formatSom(450000), '450 000 so‘m');
  assert.equal(formatSom(1650000), '1 650 000 so‘m');
});

test('sanitizeSave guards malformed inputs and guarantees starter matiz', () => {
  const clean = sanitizeSave({
    money: -500,
    ownedCars: ['invalid'],
    activeCar: 'fake',
    carUpgrades: { matiz: { engine: 99, topSpeed: -3, handling: 2.7 }, fake: { engine: 3, topSpeed: 3, handling: 3 } },
  });
  assert.equal(clean.money, createDefaultSave().money);
  assert.deepEqual(clean.ownedCars, ['matiz']);
  assert.equal(clean.activeCar, 'matiz');
  assert.equal(clean.finesCount, 0);
  assert.deepEqual(clean.carUpgrades.matiz, { engine: 5, topSpeed: 0, handling: 2 });
  assert.equal('fake' in clean.carUpgrades, false);
});

test('purchaseUpgrade deducts funds, validates ownership, enforces max level, and boosts stats', () => {
  const initial = { ...createDefaultSave(), money: 4000000 };
  // Cannot upgrade unowned car
  assert.equal(purchaseUpgrade(initial, 'cobalt', 'engine').ok, false);

  const p0 = getUpgradePrice('matiz', 'engine', 0);
  const up1 = purchaseUpgrade(initial, 'matiz', 'engine');
  assert.equal(up1.ok, true);
  assert.equal(up1.save.money, initial.money - p0);
  assert.equal(getCarUpgrades(up1.save, 'matiz').engine, 1);

  const baseStats = CAR_MAP.matiz;
  const tunedStats = getTunedCarStats(baseStats, { engine: 3, topSpeed: 2, handling: 4 });
  assert.ok(tunedStats.accel > baseStats.accel);
  assert.ok(tunedStats.maxSpeed > baseStats.maxSpeed);
  assert.ok(tunedStats.handling > baseStats.handling);
  assert.ok(tunedStats.brake > baseStats.brake);
  assert.ok(tunedStats.enginePitch < baseStats.enginePitch);

  // Max level enforcement
  const maxed = {
    ...initial,
    carUpgrades: { matiz: { engine: 5, topSpeed: 0, handling: 0 } },
  };
  assert.equal(purchaseUpgrade(maxed, 'matiz', 'engine').ok, false);

  // Insufficient funds enforcement
  const broke = { ...createDefaultSave(), money: 10000 };
  assert.equal(purchaseUpgrade(broke, 'matiz', 'topSpeed').ok, false);
});

test('enlarged catalog includes Mercedes-Benz G63 AMG and 16 buyable houses', () => {
  assert.equal(HOUSES.length, 16);
  assert.ok(CAR_MAP.gelik);
  const rich = { ...createDefaultSave(), money: CAR_MAP.gelik.price + 65000000 };
  const boughtGelik = purchaseCar(rich, 'gelik');
  assert.equal(boughtGelik.ok, true);
  assert.equal(boughtGelik.save.activeCar, 'gelik');
  const upgradedGelik = purchaseUpgrade(boughtGelik.save, 'gelik', 'topSpeed');
  assert.equal(upgradedGelik.ok, true);
  const boughtHilton = purchaseHouse(upgradedGelik.save, 'hilton_villa');
  assert.equal(boughtHilton.ok, true);
  assert.ok(boughtHilton.save.ownedHouses.includes('hilton_villa'));
});

test('all 32 attached car photos exist on disk in public/assets/aistudio', () => {
  const allPhotos = Object.values(CAR_PHOTO_GALLERY).flatMap((list) => list ?? []);
  assert.equal(allPhotos.length, 32);
  for (const item of allPhotos) {
    assert.ok(item.src.startsWith('/assets/aistudio/'));
    const diskPath = path.join(process.cwd(), 'public', item.src);
    assert.equal(fs.existsSync(diskPath), true, `Missing photo: ${diskPath}`);
  }
});

test('bank deposit, withdraw, loan, repay, and interest work safely', () => {
  const start = { ...createDefaultSave(), money: 600000 };
  const dep = bankDeposit(start, 400000);
  assert.equal(dep.ok, true);
  assert.equal(dep.save.money, 200000);
  assert.equal(dep.save.bankBalance, 400000);

  const interestRes = applyBankInterest(dep.save);
  assert.equal(interestRes.interest, 20000);
  assert.equal(interestRes.save.bankBalance, 420000);

  const wd = bankWithdraw(interestRes.save, 120000);
  assert.equal(wd.ok, true);
  assert.equal(wd.save.money, 320000);
  assert.equal(wd.save.bankBalance, 300000);

  const loan = bankTakeLoan(wd.save, 1500000);
  assert.equal(loan.ok, true);
  assert.equal(loan.save.loanDebt, 1500000);
  assert.equal(loan.save.money, 1820000);

  const repay = bankRepayLoan(loan.save, 500000);
  assert.equal(repay.ok, true);
  assert.equal(repay.save.loanDebt, 1000000);
  assert.equal(repay.save.money, 1320000);
});

test('shop purchases grant bonuses and reduce traffic/YPX fines', () => {
  const start = { ...createDefaultSave(), money: 1000000 };
  const tea = purchaseShopItem(start, 'non_choy');
  assert.equal(tea.ok, true);
  assert.ok(tea.save.rating >= start.rating);

  const energy = purchaseShopItem(tea.save, 'energy');
  assert.equal(energy.ok, true);
  assert.equal(energy.save.energyBoostTrips, 2);

  const atir = purchaseShopItem(energy.save, 'air_freshener');
  assert.equal(atir.ok, true);
  assert.ok(getInventoryBonusMultiplier(atir.save.inventory) > 1);

  const radar = purchaseShopItem(atir.save, 'radar_detector');
  assert.equal(radar.ok, true);
  assert.ok(getEffectiveFine(radar.save, 150000, true) < 150000);

  // Non-consumable cannot be bought twice
  assert.equal(purchaseShopItem(radar.save, 'radar_detector').ok, false);
});

test('fuel consumes while driving and refuelCar caps at 100% and deducts money', () => {
  const afterDrive = consumeFuel(50, 20, 10);
  assert.ok(afterDrive < 50 && afterDrive >= 0);
  assert.equal(consumeFuel(0.05, 30, 5), 0);

  const start = { ...createDefaultSave(), money: 600000, fuel: 40 };
  const refueled = refuelCar(start, 30, 9500);
  assert.equal(refueled.ok, true);
  assert.equal(refueled.save.fuel, 70);
  assert.ok(refueled.save.money < start.money);

  const capped = refuelCar(refueled.save, 100, 9500);
  assert.equal(capped.ok, true);
  assert.equal(capped.save.fuel, 100);
  assert.equal(refuelCar(capped.save, 20, 9500).ok, false);
});

test('visual tuning and house furniture purchase & sanitize cleanly', () => {
  const start = { ...createDefaultSave(), money: 2000000 };
  const tuned = purchaseVisualTuning(start, 'matiz', 'spoiler', 'gt');
  assert.equal(tuned.ok, true);
  assert.equal(getCarVisualTuning(tuned.save, 'matiz').spoiler, 'gt');
  assert.equal(purchaseVisualTuning(tuned.save, 'cobalt', 'rims', 'gold').ok, false);

  const furn = purchaseFurniture(tuned.save, 'rug_uzbek');
  assert.equal(furn.ok, true);
  assert.ok(furn.save.ownedFurniture?.includes('rug_uzbek'));
  assert.equal(purchaseFurniture(furn.save, 'rug_uzbek').ok, false);

  const cleaned = sanitizeSave({
    ...furn.save,
    fuel: 180,
    carVisualTuning: { matiz: { rims: 'invalid', spoiler: 'gt', bumper: 'sport', headlights: 'xenon', tint: 'black', interior: 'red' } },
    ownedFurniture: ['rug_uzbek', 'invalid_item'],
  });
  assert.equal(cleaned.fuel, 100);
  assert.equal(cleaned.carVisualTuning?.matiz?.rims, 'classic');
  assert.equal(cleaned.carVisualTuning?.matiz?.spoiler, 'gt');
  assert.deepEqual(cleaned.ownedFurniture, ['rug_uzbek']);
});

test('city gas stations and multiple shops are located off-road and accessible', () => {
  assert.ok(GAS_STATIONS.length >= 5);
  assert.ok(SHOP_LOCATIONS.length >= 3);
  for (const gs of GAS_STATIONS) {
    assert.equal(groundHeightAt(gs.x, gs.z), 0);
  }
  const allRoadZs = [...ROAD_ZS, ...FARGONA_ZS];
  for (const sh of SHOP_LOCATIONS) {
    assert.equal(groundHeightAt(sh.x, sh.z), 0);
    // Shop building body spans z-8.5..z+1.5, front awning reaches z+3.5; must never sit on a road (half width = 9m)
    assert.equal(isOnRoad(sh.x, sh.z - 3.5, 4), false, `${sh.name} body overlaps a road`);
    assert.equal(isOnRoad(sh.x, sh.z + 2.0, 0.5), false, `${sh.name} entrance overlaps a road`);
    for (const rz of allRoadZs) {
      if (Math.abs(sh.x) < 600 || sh.x > 1400) {
        assert.ok(Math.abs(sh.z - rz) >= 16, `${sh.name} is too close to road z=${rz}`);
      }
    }
  }
});

test('shop card payment deducts bankBalance and rejects insufficient card funds', () => {
  const start = { ...createDefaultSave(), money: 50000, bankBalance: 200000 };
  const boughtByCard = purchaseShopItem(start, 'air_freshener', 'card');
  assert.equal(boughtByCard.ok, true);
  assert.equal(boughtByCard.save.money, 50000);
  assert.equal(boughtByCard.save.bankBalance, 135000);
  assert.ok(boughtByCard.save.inventory.includes('air_freshener'));

  const tooExpensiveCard = purchaseShopItem(boughtByCard.save, 'radar_detector', 'card');
  assert.equal(tooExpensiveCard.ok, false);
  assert.equal(tooExpensiveCard.reason, 'Kartada mablag‘ yetarli emas');
  assert.equal(tooExpensiveCard.save.bankBalance, 135000);
});

test('Qamchiq highway guardrails clamp cars inside ±10.6 asphalt edge', () => {
  const north = resolveBuildingCollisions(1000, -16, 1.5, []);
  assert.equal(north.z, -10.6);
  assert.equal(north.collided, true);
  assert.equal(north.nz, 1);

  const south = resolveBuildingCollisions(1000, 18, 1.5, []);
  assert.equal(south.z, 10.6);
  assert.equal(south.collided, true);
  assert.equal(south.nz, -1);

  const center = resolveBuildingCollisions(1000, 0, 1.5, []);
  assert.equal(center.z, 0);
  assert.equal(center.collided, false);
});

test('isOnCanalBridge identifies road crossings over Anhor canal accurately', () => {
  const rz = ROAD_ZS[0];
  const canalXAtRoad = -56 + Math.sin(rz * 0.006) * 22;
  assert.equal(isOverCanal(canalXAtRoad, rz), true);
  assert.equal(isOnCanalBridge(canalXAtRoad, rz), true);

  const betweenZ = rz + 40;
  const canalXBetween = -56 + Math.sin(betweenZ * 0.006) * 22;
  assert.equal(isOverCanal(canalXBetween, betweenZ), true);
  assert.equal(isOnCanalBridge(canalXBetween, betweenZ), false);
});

test('AI NPC roster has unique valid characters and luxury villa IDs are complete', () => {
  assert.ok(AI_NPCS.length >= 6);
  const ids = new Set<string>();
  for (const npc of AI_NPCS) {
    assert.ok(npc.id && !ids.has(npc.id));
    ids.add(npc.id);
    assert.ok(npc.name.trim().length > 0);
    assert.ok(npc.profession.trim().length > 0);
    assert.ok(npc.greeting.trim().length > 0);
    assert.ok(npc.voice.trim().length > 0);
    assert.equal(getAiNpcById(npc.id)?.id, npc.id);
  }
  assert.equal(getAiNpcById('missing_npc'), undefined);
  assert.equal(HOUSES.length, 16);
});

test('bronze Matiz paint option and all 6 Uzbek tree species are configured', () => {
  assert.ok(PAINT_MAP.bronze);
  const start = { ...createDefaultSave(), money: 500000 };
  const painted = paintCar(start, 'matiz', 'bronze');
  assert.equal(painted.ok, true);
  assert.equal(painted.save.carPaints.matiz, 'bronze');
  assert.equal(UZBEK_TREE_SPECIES.length, 6);
  assert.ok(UZBEK_TREE_SPECIES.includes('terak'));
  assert.ok(UZBEK_TREE_SPECIES.includes('buralgan'));
  assert.ok(UZBEK_TREE_SPECIES.includes('orik'));
});

test('issueBankCard, cafe orders, outfit purchase/equip, pharmacy healing, and fridge restock work cleanly', () => {
  const start = { ...createDefaultSave(), money: 500000, bankBalance: 100000, health: 55, fridgeStock: 2 };

  // Bank card issuance
  const issued = issueBankCard(start);
  assert.equal(issued.ok, true);
  assert.equal(issued.save.hasBankCard, true);
  assert.equal(issued.save.money, 475000);
  assert.equal(issueBankCard(issued.save).ok, false);

  // Cafe order via card restores HP and grants energy boost for steaming meal
  const cafe = purchaseCafeItem(issued.save, 'osh', 'card');
  assert.equal(cafe.ok, true);
  assert.equal(cafe.save.bankBalance, 55000);
  assert.equal(cafe.save.health, 93);
  assert.equal(cafe.healAdded, 38);

  // Clothing buy & re-equip
  const outfit = purchaseOrSelectOutfit(cafe.save, 'toshkent_green');
  assert.equal(outfit.ok, true);
  assert.equal(outfit.purchased, true);
  assert.equal(outfit.save.activeOutfit, 'toshkent_green');
  assert.ok(outfit.save.ownedOutfits?.includes('toshkent_green'));
  const reequip = purchaseOrSelectOutfit(outfit.save, 'classic_dark');
  assert.equal(reequip.ok, true);
  assert.equal(reequip.purchased, false);
  assert.equal(reequip.save.activeOutfit, 'classic_dark');

  // Pharmacy heals up to 100 cap
  const healed = purchasePharmacyItem(reequip.save, 'vitamin');
  assert.equal(healed.ok, true);
  assert.equal(healed.save.health, 100);
  assert.equal(healed.healAdded, 7);

  // House fridge restocking caps at 10
  const stocked = restockHouseFridge(healed.save);
  assert.equal(stocked.ok, true);
  assert.equal(stocked.save.fridgeStock, 5);
  assert.equal(restockHouseFridge({ ...stocked.save, fridgeStock: 10 }).ok, false);

  // sanitizeSave handles new fields safely
  const clean = sanitizeSave({ health: 250, fridgeStock: -4, activeOutfit: 'invalid', ownedOutfits: ['fake'] });
  assert.equal(clean.health, 100);
  assert.equal(clean.fridgeStock, 0);
  assert.equal(clean.activeOutfit, 'classic_dark');
  assert.deepEqual(clean.ownedOutfits, ['classic_dark']);
});

test('multiplayer username sanitization and Uzcard formatting/validation work safely', () => {
  assert.equal(sanitizeUsername('Alisher<script>'), 'Alisherscript');
  assert.equal(sanitizeUsername('  '), 'Haydovchi');
  assert.equal(sanitizeUsername('Jasurbek Toshkentov 123456').length <= 20, true);

  assert.equal(formatCardNumberInput('8600123456789012'), '8600 1234 5678 9012');
  assert.equal(isValidUzCardNumber('8600 1234 5678 9012'), true);
  assert.equal(isValidUzCardNumber('8600 1234'), false);

  const generated = generateUzCardNumber(987654321);
  assert.equal(generated.startsWith('8600 '), true);
  assert.equal(isValidUzCardNumber(generated), true);
});

test('computeServerCartCheckout enforces server prices, valid card digits, deduping, fridge item, and balance', () => {
  const baseProfile: ServerPlayerProfile = {
    playerId: 'player_test_01',
    username: 'Alisher',
    money: 500000,
    bankBalance: 600000,
    hasBankCard: true,
    cardNumber: '8600 1234 5678 9012',
    cardHolder: 'Alisher',
    inventory: [],
    fridgeStock: 1,
    carriedFood: 0,
    cartCount: 2,
    outfit: 'classic_dark',
  };

  // Reject invalid card digits
  const badCard = computeServerCartCheckout(baseProfile, ['non_choy'], 'card', '8600 12');
  assert.equal(badCard.ok, false);

  // Valid cash checkout including food -> increments carriedFood
  const cashOk = computeServerCartCheckout(baseProfile, ['non_choy', 'energy'], 'cash', '');
  assert.equal(cashOk.ok, true);
  assert.equal(cashOk.total, 80000);
  assert.equal(cashOk.nextProfile.money, 420000);
  assert.equal(cashOk.nextProfile.carriedFood, 2);
  assert.equal(cashOk.nextProfile.cartCount, 0);

  // Valid card checkout with smart fridge item + duplicate non-consumable dedupe
  const cardOk = computeServerCartCheckout(
    cashOk.nextProfile,
    ['fridge', 'fridge', 'air_freshener'],
    'card',
    '8600 1234 5678 9012',
  );
  assert.equal(cardOk.ok, true);
  assert.equal(cardOk.total, 380000 + 65000);
  assert.equal(cardOk.nextProfile.bankBalance, 155000);
  assert.ok(cardOk.nextProfile.inventory.includes('fridge'));
  assert.ok(cardOk.nextProfile.inventory.includes('air_freshener'));
  assert.equal(cardOk.purchasedIds.filter((x) => x === 'fridge').length, 1);

  // Reject insufficient card balance
  const tooLow = computeServerCartCheckout(cardOk.nextProfile, ['radar_detector'], 'card', '8600 1234 5678 9012');
  assert.equal(tooLow.ok, false);
  assert.equal(tooLow.nextProfile.bankBalance, 155000);
});

test('speedometer needle mapping, zones, and spring damping converge smoothly', () => {
  assert.equal(speedToNeedleAngle(0), -120);
  assert.equal(speedToNeedleAngle(90), 0);
  assert.equal(speedToNeedleAngle(180), 120);
  assert.equal(speedToNeedleAngle(250), 120);
  assert.equal(speedToNeedleAngle(-20), -120);

  assert.equal(speedToArcProgress(0), 0);
  assert.equal(speedToArcProgress(90), 0.5);
  assert.equal(speedToArcProgress(180), 1);

  assert.equal(getSpeedZone(40, false), 'normal');
  assert.equal(getSpeedZone(115, false), 'sport');
  assert.equal(getSpeedZone(50, true), 'sport');
  assert.equal(getSpeedZone(155, false), 'redline');

  let value = 0;
  let velocity = 0;
  for (let i = 0; i < 60; i++) {
    const next = stepNeedlePhysics(value, velocity, 100, 1 / 60);
    value = next.value;
    velocity = next.velocity;
  }
  assert.ok(Math.abs(value - 100) < 2, `expected needle to converge near 100, got ${value}`);
});

import {
  CAFE_ITEMS,
  CAR_MAP,
  CARS,
  FURNITURE_ITEMS,
  HOUSES,
  INITIAL_MONEY,
  LANDMARKS,
  MAX_LOAN_DEBT_SOM,
  OUTFITS,
  PAINT_MAP,
  PASSENGERS,
  PHARMACY_ITEMS,
  RED_LIGHT_FINE_SOM,
  SHOP_ITEMS,
  SHOP_MAP,
  TANK_LITERS,
  UPGRADE_MAP,
  UPGRADE_MAX_LEVEL,
  VISUAL_TUNING_OPTIONS,
} from './data';
import { JOB_SPECS, SEASON_SPECS } from './lifeCatalog';
import { createDefaultFarmPlots, FARM_PLOT_COUNT } from './lifeRules';
import { sanitizeAvatarCustom, sanitizeClanInfo } from './expansionRules';
import { DEFAULT_AVATAR_CUSTOM } from './worldExpansionCatalog';
import type {
  AchievementId,
  ActivePassengerJob,
  CafeItemId,
  CarId,
  CarPaintId,
  CarSpec,
  CarUpgrades,
  CarVisualTuning,
  FarmPlotState,
  FurnitureId,
  HouseId,
  JobId,
  LandmarkPoint,
  OutfitId,
  PharmacyItemId,
  SaveState,
  SeasonId,
  ShopItemId,
  UpgradeKey,
  VisualTuningCategory,
} from './types';

export function getDefaultVisualTuning(): CarVisualTuning {
  return {
    rims: 'classic',
    spoiler: 'none',
    bumper: 'stock',
    headlights: 'warm',
    tint: 'dark',
    interior: 'dark',
    underglow: 'none',
  };
}

export function createDefaultSave(): SaveState {
  return {
    money: INITIAL_MONEY,
    bankBalance: 0,
    loanDebt: 0,
    inventory: [],
    energyBoostTrips: 0,
    ownedCars: ['matiz'],
    activeCar: 'matiz',
    carPaints: { matiz: 'yellow' },
    carUpgrades: {},
    carVisualTuning: {},
    ownedHouses: [],
    ownedFurniture: [],
    fuel: 100,
    health: 78,
    hasBankCard: false,
    cardNumber: '',
    cardHolder: '',
    carriedFood: 0,
    activeOutfit: 'classic_dark',
    ownedOutfits: ['classic_dark'],
    fridgeStock: 2,
    energy: 92,
    hunger: 88,
    xp: 0,
    activeJobId: 'taxi',
    unlockedJobs: ['taxi'],
    hasDiploma: false,
    achievements: [],
    visitedLandmarks: [],
    farmPlots: createDefaultFarmPlots(),
    season: 'spring',
    harvestCount: 0,
    dailyQuestClaimed: false,
    avatarCustom: { ...DEFAULT_AVATAR_CUSTOM },
    clan: null,
    openedTreasures: [],
    artSoldCount: 0,
    photographedLandmarks: [],
    auctionWins: [],
    wheelSpins: 0,
    styleScoreBonus: 0,
    completedTrips: 0,
    totalEarned: 0,
    streak: 0,
    rating: 4.8,
    finesCount: 0,
  };
}

export function getEffectiveFine(save: SaveState, baseAmount: number, isYpxSpeed = false): number {
  let mult = 1;
  if (isYpxSpeed && save.inventory?.includes('radar_detector')) {
    mult = 0.35;
  } else if (save.inventory?.includes('dashcam')) {
    mult = 0.6;
  }
  return Math.max(20000, Math.round((baseAmount * mult) / 5000) * 5000);
}

export function applyTrafficFine(
  save: SaveState,
  amount = RED_LIGHT_FINE_SOM,
  isYpxSpeed = false,
): { deducted: number; save: SaveState } {
  const actual = getEffectiveFine(save, amount, isYpxSpeed);
  const deducted = Math.min(save.money, actual);
  return {
    deducted,
    save: {
      ...save,
      money: Math.max(0, save.money - actual),
      finesCount: (save.finesCount ?? 0) + 1,
      rating: Math.max(1, Math.round((save.rating - 0.06) * 10) / 10),
    },
  };
}

export type SignalColor = 'green' | 'yellow' | 'red';

/**
 * Deterministic synced traffic light cycle (18s period):
 * Returns EW and NS signal states so perpendicular traffic never conflicts.
 */
export function getTrafficSignalState(elapsed: number): { ew: SignalColor; ns: SignalColor } {
  const cycle = ((elapsed % 18) + 18) % 18;
  if (cycle < 7) return { ew: 'green', ns: 'red' };
  if (cycle < 9) return { ew: 'yellow', ns: 'red' };
  if (cycle < 16) return { ew: 'red', ns: 'green' };
  return { ew: 'red', ns: 'yellow' };
}

export function sanitizeSave(raw: unknown): SaveState {
  const fallback = createDefaultSave();
  if (!raw || typeof raw !== 'object') return fallback;
  const obj = raw as Partial<SaveState>;

  const validCarIds = new Set(CARS.map((c) => c.id));
  const validHouseIds = new Set(HOUSES.map((h) => h.id));

  const ownedCars: CarId[] = Array.isArray(obj.ownedCars)
    ? Array.from(
        new Set([
          'matiz' as CarId,
          ...obj.ownedCars.filter((id): id is CarId => validCarIds.has(id)),
        ]),
      )
    : ['matiz'];

  const activeCar: CarId =
    obj.activeCar && ownedCars.includes(obj.activeCar) ? obj.activeCar : 'matiz';

  const ownedHouses: HouseId[] = Array.isArray(obj.ownedHouses)
    ? Array.from(new Set(obj.ownedHouses.filter((id): id is HouseId => validHouseIds.has(id))))
    : [];

  const carPaints: Partial<Record<CarId, CarPaintId>> = { matiz: 'yellow' };
  if (obj.carPaints && typeof obj.carPaints === 'object') {
    for (const [k, v] of Object.entries(obj.carPaints)) {
      if (validCarIds.has(k as CarId) && v && v in PAINT_MAP) {
        carPaints[k as CarId] = v as CarPaintId;
      }
    }
  }

  const carUpgrades: Partial<Record<CarId, CarUpgrades>> = {};
  if (obj.carUpgrades && typeof obj.carUpgrades === 'object') {
    const clampLvl = (val: unknown): number => {
      if (typeof val !== 'number' || !Number.isFinite(val)) return 0;
      return Math.max(0, Math.min(UPGRADE_MAX_LEVEL, Math.floor(val)));
    };
    for (const [k, v] of Object.entries(obj.carUpgrades)) {
      if (validCarIds.has(k as CarId) && v && typeof v === 'object') {
        const u = v as Partial<CarUpgrades>;
        carUpgrades[k as CarId] = {
          engine: clampLvl(u.engine),
          topSpeed: clampLvl(u.topSpeed),
          handling: clampLvl(u.handling),
        };
      }
    }
  }

  const validShopIds = new Set(SHOP_ITEMS.map((i) => i.id));
  const inventory: ShopItemId[] = Array.isArray(obj.inventory)
    ? Array.from(new Set(obj.inventory.filter((id): id is ShopItemId => validShopIds.has(id))))
    : [];

  const validFurnitureIds = new Set(FURNITURE_ITEMS.map((f) => f.id));
  const ownedFurniture: FurnitureId[] = Array.isArray(obj.ownedFurniture)
    ? Array.from(new Set(obj.ownedFurniture.filter((id): id is FurnitureId => validFurnitureIds.has(id))))
    : [];

  const carVisualTuning: Partial<Record<CarId, CarVisualTuning>> = {};
  if (obj.carVisualTuning && typeof obj.carVisualTuning === 'object') {
    const def = getDefaultVisualTuning();
    for (const [k, v] of Object.entries(obj.carVisualTuning)) {
      if (validCarIds.has(k as CarId) && v && typeof v === 'object') {
        const vt = v as Partial<CarVisualTuning>;
        const pick = <C extends VisualTuningCategory>(cat: C, val: unknown): CarVisualTuning[C] => {
          const valid = VISUAL_TUNING_OPTIONS[cat].some((o) => o.id === val);
          return (valid ? val : def[cat]) as CarVisualTuning[C];
        };
        carVisualTuning[k as CarId] = {
          rims: pick('rims', vt.rims),
          spoiler: pick('spoiler', vt.spoiler),
          bumper: pick('bumper', vt.bumper),
          headlights: pick('headlights', vt.headlights),
          tint: pick('tint', vt.tint),
          interior: pick('interior', vt.interior),
          underglow: pick('underglow', vt.underglow),
        };
      }
    }
  }

  return {
    money:
      typeof obj.money === 'number' && Number.isFinite(obj.money) && obj.money >= 0
        ? Math.round(obj.money)
        : fallback.money,
    bankBalance:
      typeof obj.bankBalance === 'number' && Number.isFinite(obj.bankBalance) && obj.bankBalance >= 0
        ? Math.round(obj.bankBalance)
        : 0,
    loanDebt:
      typeof obj.loanDebt === 'number' && Number.isFinite(obj.loanDebt) && obj.loanDebt >= 0
        ? Math.min(MAX_LOAN_DEBT_SOM * 2, Math.round(obj.loanDebt))
        : 0,
    inventory,
    energyBoostTrips:
      typeof obj.energyBoostTrips === 'number' && Number.isFinite(obj.energyBoostTrips) && obj.energyBoostTrips >= 0
        ? Math.round(obj.energyBoostTrips)
        : 0,
    ownedCars,
    activeCar,
    carPaints,
    carUpgrades,
    carVisualTuning,
    ownedHouses,
    ownedFurniture,
    fuel:
      typeof obj.fuel === 'number' && Number.isFinite(obj.fuel)
        ? Math.max(0, Math.min(100, Math.round(obj.fuel * 10) / 10))
        : 100,
    health:
      typeof obj.health === 'number' && Number.isFinite(obj.health)
        ? Math.max(0, Math.min(100, Math.round(obj.health)))
        : 78,
    hasBankCard: Boolean(obj.hasBankCard),
    cardNumber: typeof obj.cardNumber === 'string' ? obj.cardNumber.replace(/[^\d ]/g, '').slice(0, 19) : '',
    cardHolder: typeof obj.cardHolder === 'string' ? obj.cardHolder.replace(/[^\p{L}\p{N} .-]/gu, '').trim().slice(0, 32) : '',
    carriedFood:
      typeof obj.carriedFood === 'number' && Number.isFinite(obj.carriedFood)
        ? Math.max(0, Math.min(10, Math.round(obj.carriedFood)))
        : 0,
    activeOutfit:
      obj.activeOutfit && OUTFITS.some((o) => o.id === obj.activeOutfit)
        ? obj.activeOutfit
        : 'classic_dark',
    ownedOutfits: Array.isArray(obj.ownedOutfits)
      ? Array.from(
          new Set([
            'classic_dark' as OutfitId,
            ...obj.ownedOutfits.filter((id): id is OutfitId => OUTFITS.some((o) => o.id === id)),
          ]),
        )
      : ['classic_dark'],
    fridgeStock:
      typeof obj.fridgeStock === 'number' && Number.isFinite(obj.fridgeStock)
        ? Math.max(0, Math.min(10, Math.round(obj.fridgeStock)))
        : 2,
    energy:
      typeof obj.energy === 'number' && Number.isFinite(obj.energy)
        ? Math.max(0, Math.min(100, Math.round(obj.energy)))
        : 92,
    hunger:
      typeof obj.hunger === 'number' && Number.isFinite(obj.hunger)
        ? Math.max(0, Math.min(100, Math.round(obj.hunger)))
        : 88,
    xp:
      typeof obj.xp === 'number' && Number.isFinite(obj.xp) && obj.xp >= 0
        ? Math.round(obj.xp)
        : 0,
    activeJobId:
      obj.activeJobId && JOB_SPECS.some((j) => j.id === obj.activeJobId)
        ? obj.activeJobId
        : 'taxi',
    unlockedJobs: Array.isArray(obj.unlockedJobs)
      ? Array.from(
          new Set([
            'taxi' as JobId,
            ...obj.unlockedJobs.filter((id): id is JobId => JOB_SPECS.some((j) => j.id === id)),
          ]),
        )
      : ['taxi'],
    hasDiploma: Boolean(obj.hasDiploma),
    achievements: Array.isArray(obj.achievements)
      ? Array.from(new Set(obj.achievements as AchievementId[]))
      : [],
    visitedLandmarks: Array.isArray(obj.visitedLandmarks)
      ? Array.from(new Set(obj.visitedLandmarks.filter((v): v is string => typeof v === 'string').slice(0, 12)))
      : [],
    farmPlots:
      Array.isArray(obj.farmPlots) && obj.farmPlots.length === FARM_PLOT_COUNT
        ? (obj.farmPlots as FarmPlotState[])
        : createDefaultFarmPlots(),
    season:
      obj.season && obj.season in SEASON_SPECS
        ? (obj.season as SeasonId)
        : 'spring',
    harvestCount:
      typeof obj.harvestCount === 'number' && Number.isFinite(obj.harvestCount) && obj.harvestCount >= 0
        ? Math.round(obj.harvestCount)
        : 0,
    dailyQuestClaimed: Boolean(obj.dailyQuestClaimed),
    avatarCustom: sanitizeAvatarCustom(obj.avatarCustom),
    clan: sanitizeClanInfo(obj.clan),
    openedTreasures: Array.isArray(obj.openedTreasures)
      ? Array.from(new Set(obj.openedTreasures.filter((v): v is string => typeof v === 'string').slice(0, 20)))
      : [],
    artSoldCount:
      typeof obj.artSoldCount === 'number' && Number.isFinite(obj.artSoldCount) && obj.artSoldCount >= 0
        ? Math.round(obj.artSoldCount)
        : 0,
    photographedLandmarks: Array.isArray(obj.photographedLandmarks)
      ? Array.from(new Set(obj.photographedLandmarks.filter((v): v is string => typeof v === 'string').slice(0, 30)))
      : [],
    auctionWins: Array.isArray(obj.auctionWins)
      ? Array.from(new Set(obj.auctionWins.filter((v): v is string => typeof v === 'string').slice(0, 20)))
      : [],
    wheelSpins:
      typeof obj.wheelSpins === 'number' && Number.isFinite(obj.wheelSpins) && obj.wheelSpins >= 0
        ? Math.round(obj.wheelSpins)
        : 0,
    styleScoreBonus:
      typeof obj.styleScoreBonus === 'number' && Number.isFinite(obj.styleScoreBonus) && obj.styleScoreBonus >= 0
        ? Math.round(obj.styleScoreBonus)
        : 0,
    completedTrips:
      typeof obj.completedTrips === 'number' && obj.completedTrips >= 0
        ? Math.round(obj.completedTrips)
        : 0,
    totalEarned:
      typeof obj.totalEarned === 'number' && obj.totalEarned >= 0
        ? Math.round(obj.totalEarned)
        : 0,
    streak:
      typeof obj.streak === 'number' && obj.streak >= 0 ? Math.round(obj.streak) : 0,
    rating:
      typeof obj.rating === 'number' && Number.isFinite(obj.rating)
        ? Math.max(1, Math.min(5, Math.round(obj.rating * 10) / 10))
        : 4.8,
    finesCount:
      typeof obj.finesCount === 'number' && obj.finesCount >= 0
        ? Math.round(obj.finesCount)
        : 0,
  };
}

export function getHousesBonusMultiplier(ownedHouses: HouseId[]): number {
  let bonusPercent = 0;
  for (const h of HOUSES) {
    if (ownedHouses.includes(h.id)) bonusPercent += h.tripBonusPercent;
  }
  return 1 + bonusPercent / 100;
}

export function calculateEstimatedFare(
  pickup: LandmarkPoint,
  destination: LandmarkPoint,
  carId: CarId,
  ownedHouses: HouseId[],
  streak: number,
): number {
  const dist = Math.hypot(destination.x - pickup.x, destination.z - pickup.z);
  const baseFare = 32000 + dist * 480;
  const carMult = CAR_MAP[carId]?.fareMultiplier ?? 1;
  const houseMult = getHousesBonusMultiplier(ownedHouses);
  const streakMult = 1 + Math.min(streak, 8) * 0.06;
  return Math.round((baseFare * carMult * houseMult * streakMult) / 1000) * 1000;
}

export function calculateFinalPayout(job: ActivePassengerJob): {
  baseFare: number;
  speedBonus: number;
  driftTip: number;
  total: number;
} {
  const baseFare = job.estimatedFare;
  const timeLeftRatio = Math.max(0, (job.timeLimit - job.elapsed) / Math.max(1, job.timeLimit));
  const speedBonus = Math.round((baseFare * timeLeftRatio * 0.28) / 1000) * 1000;
  const driftTip = Math.min(35000, job.goodDriftCount * 8000);
  const roughPenalty = Math.min(baseFare * 0.25, job.roughDrivingCount * 6000);
  const total = Math.max(15000, Math.round((baseFare + speedBonus + driftTip - roughPenalty) / 1000) * 1000);
  return { baseFare, speedBonus, driftTip, total };
}

export function purchaseCar(
  save: SaveState,
  carId: CarId,
): { ok: boolean; reason?: string; save: SaveState } {
  const spec = CAR_MAP[carId];
  if (!spec) return { ok: false, reason: 'Mashina topilmadi', save };
  if (save.ownedCars.includes(carId)) {
    return { ok: true, save: { ...save, activeCar: carId } };
  }
  if (save.money < spec.price) {
    return { ok: false, reason: 'Pul yetarli emas', save };
  }
  return {
    ok: true,
    save: {
      ...save,
      money: save.money - spec.price,
      ownedCars: [...save.ownedCars, carId],
      activeCar: carId,
      carPaints: {
        ...save.carPaints,
        [carId]: save.carPaints[carId] ?? spec.defaultPaint,
      },
    },
  };
}

export function paintCar(
  save: SaveState,
  carId: CarId,
  paintId: CarPaintId,
): { ok: boolean; reason?: string; save: SaveState } {
  if (!save.ownedCars.includes(carId)) {
    return { ok: false, reason: 'Avval mashinani sotib oling', save };
  }
  const paint = PAINT_MAP[paintId];
  if (!paint) return { ok: false, reason: 'Rang topilmadi', save };
  if (save.carPaints[carId] === paintId) {
    return { ok: true, save };
  }
  if (save.money < paint.price) {
    return { ok: false, reason: 'Pul yetarli emas', save };
  }
  return {
    ok: true,
    save: {
      ...save,
      money: save.money - paint.price,
      carPaints: { ...save.carPaints, [carId]: paintId },
    },
  };
}

export function getCarUpgrades(save: SaveState, carId: CarId): CarUpgrades {
  const existing = save.carUpgrades?.[carId];
  return {
    engine: existing?.engine ?? 0,
    topSpeed: existing?.topSpeed ?? 0,
    handling: existing?.handling ?? 0,
  };
}

export function getUpgradePrice(carId: CarId, key: UpgradeKey, currentLevel: number): number {
  const spec = UPGRADE_MAP[key];
  const car = CAR_MAP[carId];
  const tierScale = car ? 0.85 + car.fareMultiplier * 0.25 : 1;
  const raw = (spec.basePrice + currentLevel * spec.priceStep) * tierScale;
  return Math.max(50000, Math.round(raw / 5000) * 5000);
}

export function getTunedCarStats(
  spec: CarSpec,
  upgrades?: Partial<CarUpgrades>,
): { maxSpeed: number; accel: number; brake: number; handling: number; enginePitch: number } {
  const engineLvl = upgrades?.engine ?? 0;
  const speedLvl = upgrades?.topSpeed ?? 0;
  const handlingLvl = upgrades?.handling ?? 0;
  return {
    maxSpeed: spec.maxSpeed * (1 + speedLvl * UPGRADE_MAP.topSpeed.boostPerLevel),
    accel: spec.accel * (1 + engineLvl * UPGRADE_MAP.engine.boostPerLevel),
    brake: spec.brake * (1 + handlingLvl * 0.08),
    handling: spec.handling * (1 + handlingLvl * UPGRADE_MAP.handling.boostPerLevel),
    enginePitch: Math.max(0.62, spec.enginePitch - engineLvl * 0.03),
  };
}

export function purchaseUpgrade(
  save: SaveState,
  carId: CarId,
  key: UpgradeKey,
): { ok: boolean; reason?: string; save: SaveState } {
  if (!save.ownedCars.includes(carId)) {
    return { ok: false, reason: 'Avval mashinani sotib oling', save };
  }
  const spec = UPGRADE_MAP[key];
  if (!spec) return { ok: false, reason: 'Tyuning turi topilmadi', save };
  const current = getCarUpgrades(save, carId);
  const currentLvl = current[key];
  if (currentLvl >= spec.maxLevel) {
    return { ok: false, reason: 'Maksimal daraja', save };
  }
  const price = getUpgradePrice(carId, key, currentLvl);
  if (save.money < price) {
    return { ok: false, reason: 'Pul yetarli emas', save };
  }
  return {
    ok: true,
    save: {
      ...save,
      money: save.money - price,
      carUpgrades: {
        ...save.carUpgrades,
        [carId]: {
          ...current,
          [key]: currentLvl + 1,
        },
      },
    },
  };
}

export function purchaseHouse(
  save: SaveState,
  houseId: HouseId,
): { ok: boolean; reason?: string; save: SaveState } {
  const house = HOUSES.find((h) => h.id === houseId);
  if (!house) return { ok: false, reason: 'Uy topilmadi', save };
  if (save.ownedHouses.includes(houseId)) {
    return { ok: false, reason: 'Bu uy sizniki', save };
  }
  if (save.money < house.price) {
    return { ok: false, reason: 'Pul yetarli emas', save };
  }
  return {
    ok: true,
    save: {
      ...save,
      money: save.money - house.price,
      ownedHouses: [...save.ownedHouses, houseId],
    },
  };
}

export function getInventoryBonusMultiplier(inventory: ShopItemId[]): number {
  let mult = 1;
  if (inventory.includes('air_freshener')) mult += 0.12;
  if (inventory.includes('phone_charger')) mult += 0.1;
  return mult;
}

export type ShopPaymentMethod = 'cash' | 'card';

export function purchaseShopItem(
  save: SaveState,
  itemId: ShopItemId,
  paymentMethod: ShopPaymentMethod = 'cash',
): { ok: boolean; reason?: string; save: SaveState } {
  const item = SHOP_MAP[itemId];
  if (!item) return { ok: false, reason: 'Mahsulot topilmadi', save };
  if (!item.consumable && save.inventory.includes(itemId)) {
    return { ok: false, reason: 'Bu buyum sizda bor', save };
  }
  const currentCard = save.bankBalance ?? 0;
  if (paymentMethod === 'card') {
    if (currentCard < item.price) {
      return { ok: false, reason: 'Kartada mablag‘ yetarli emas', save };
    }
  } else if (save.money < item.price) {
    return { ok: false, reason: 'Pul yetarli emas', save };
  }
  let nextSave: SaveState =
    paymentMethod === 'card'
      ? {
          ...save,
          bankBalance: currentCard - item.price,
        }
      : {
          ...save,
          money: save.money - item.price,
        };
  if (itemId === 'non_choy') {
    nextSave.rating = Math.min(5, Math.round((save.rating + 0.2) * 10) / 10);
  } else if (itemId === 'energy') {
    nextSave.energyBoostTrips = Math.min(6, (save.energyBoostTrips ?? 0) + 2);
  } else {
    nextSave.inventory = [...save.inventory, itemId];
  }
  return { ok: true, save: nextSave };
}

export function bankDeposit(
  save: SaveState,
  amount: number,
): { ok: boolean; save: SaveState } {
  const amt = Math.min(save.money, Math.max(0, Math.round(amount)));
  if (amt <= 0) return { ok: false, save };
  return {
    ok: true,
    save: {
      ...save,
      money: save.money - amt,
      bankBalance: (save.bankBalance ?? 0) + amt,
    },
  };
}

export function bankWithdraw(
  save: SaveState,
  amount: number,
): { ok: boolean; save: SaveState } {
  const amt = Math.min(save.bankBalance ?? 0, Math.max(0, Math.round(amount)));
  if (amt <= 0) return { ok: false, save };
  return {
    ok: true,
    save: {
      ...save,
      money: save.money + amt,
      bankBalance: (save.bankBalance ?? 0) - amt,
    },
  };
}

export function bankTakeLoan(
  save: SaveState,
  amount: number,
): { ok: boolean; reason?: string; save: SaveState } {
  const avail = Math.max(0, MAX_LOAN_DEBT_SOM - (save.loanDebt ?? 0));
  const amt = Math.min(avail, Math.max(0, Math.round(amount)));
  if (amt <= 0) return { ok: false, reason: 'Kredit limiti tugagan', save };
  return {
    ok: true,
    save: {
      ...save,
      money: save.money + amt,
      loanDebt: (save.loanDebt ?? 0) + amt,
    },
  };
}

export function bankRepayLoan(
  save: SaveState,
  amount: number,
): { ok: boolean; save: SaveState } {
  const debt = save.loanDebt ?? 0;
  const amt = Math.min(debt, save.money, Math.max(0, Math.round(amount)));
  if (amt <= 0) return { ok: false, save };
  return {
    ok: true,
    save: {
      ...save,
      money: save.money - amt,
      loanDebt: debt - amt,
    },
  };
}

export function applyBankInterest(save: SaveState): { interest: number; save: SaveState } {
  const bal = save.bankBalance ?? 0;
  if (bal < 50000) return { interest: 0, save };
  const interest = Math.round((bal * 0.05) / 1000) * 1000;
  return {
    interest,
    save: {
      ...save,
      bankBalance: bal + interest,
    },
  };
}

export function generatePassengerJob(
  carId: CarId,
  ownedHouses: HouseId[],
  streak: number,
  excludeIds: string[] = [],
  rng: () => number = Math.random,
): ActivePassengerJob {
  const availablePickups = LANDMARKS.filter((l) => !excludeIds.includes(l.id));
  const pickupPool = availablePickups.length >= 2 ? availablePickups : LANDMARKS;
  const pickup = pickupPool[Math.floor(rng() * pickupPool.length)];

  const destPool = LANDMARKS.filter(
    (l) => l.id !== pickup.id && Math.hypot(l.x - pickup.x, l.z - pickup.z) >= 70,
  );
  const finalDestPool = destPool.length > 0 ? destPool : LANDMARKS.filter((l) => l.id !== pickup.id);
  const destination = finalDestPool[Math.floor(rng() * finalDestPool.length)];

  const profile = PASSENGERS[Math.floor(rng() * PASSENGERS.length)];
  const dist = Math.hypot(destination.x - pickup.x, destination.z - pickup.z);
  const estimatedFare = calculateEstimatedFare(pickup, destination, carId, ownedHouses, streak);
  const timeLimit = Math.round(Math.max(40, dist * 0.48 + 22));

  return {
    id: `${profile.id}_${pickup.id}_${Math.floor(rng() * 10000)}`,
    profile,
    pickup,
    destination,
    estimatedFare,
    timeLimit,
    elapsed: 0,
    roughDrivingCount: 0,
    goodDriftCount: 0,
    stage: 'waiting',
  };
}

export function formatSom(amount: number): string {
  const rounded = Math.round(amount);
  return `${rounded.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} so‘m`;
}

export function formatDistance(meters: number): string {
  if (meters >= 1000) {
    return `${(meters / 1000).toFixed(1)} km`;
  }
  return `${Math.round(meters)} m`;
}

export function pickDialogueLine(lines: string[], destinationName?: string): string {
  const raw = lines[Math.floor(Math.random() * lines.length)] || '';
  return destinationName ? raw.replace('{dest}', destinationName) : raw;
}

export function getCarVisualTuning(save: SaveState, carId: CarId): CarVisualTuning {
  return save.carVisualTuning?.[carId] ?? getDefaultVisualTuning();
}

export function purchaseVisualTuning(
  save: SaveState,
  carId: CarId,
  category: VisualTuningCategory,
  optionId: string,
): { ok: boolean; reason?: string; save: SaveState } {
  if (!save.ownedCars.includes(carId)) {
    return { ok: false, reason: 'Avval mashinani sotib oling', save };
  }
  const opt = VISUAL_TUNING_OPTIONS[category].find((o) => o.id === optionId);
  if (!opt) return { ok: false, reason: 'Variant topilmadi', save };
  const current = getCarVisualTuning(save, carId);
  if (current[category] === optionId) {
    return { ok: true, save };
  }
  if (save.money < opt.price) {
    return { ok: false, reason: 'Pul yetarli emas', save };
  }
  return {
    ok: true,
    save: {
      ...save,
      money: save.money - opt.price,
      carVisualTuning: {
        ...save.carVisualTuning,
        [carId]: {
          ...current,
          [category]: optionId,
        },
      },
    },
  };
}

export function purchaseFurniture(
  save: SaveState,
  furnitureId: FurnitureId,
): { ok: boolean; reason?: string; save: SaveState } {
  const item = FURNITURE_ITEMS.find((f) => f.id === furnitureId);
  if (!item) return { ok: false, reason: 'Mebel topilmadi', save };
  const current = save.ownedFurniture ?? [];
  if (current.includes(furnitureId)) {
    return { ok: false, reason: 'Bu mebel sizda bor', save };
  }
  if (save.money < item.price) {
    return { ok: false, reason: 'Pul yetarli emas', save };
  }
  return {
    ok: true,
    save: {
      ...save,
      money: save.money - item.price,
      ownedFurniture: [...current, furnitureId],
    },
  };
}

export function consumeFuel(currentFuel: number, speedMs: number, dt: number): number {
  const movingBurn = Math.abs(speedMs) * 0.022;
  const idleBurn = Math.abs(speedMs) > 0.4 ? 0.04 : 0.0;
  return Math.max(0, currentFuel - (movingBurn + idleBurn) * dt);
}

export function calculateRefuelCost(
  currentFuel: number,
  addPercent: number,
  pricePerLiter: number,
): { addedPercent: number; liters: number; cost: number } {
  const room = Math.max(0, 100 - currentFuel);
  const addedPercent = Math.min(room, Math.max(0, addPercent));
  const liters = Math.round((addedPercent / 100) * TANK_LITERS * 10) / 10;
  const cost = Math.round((liters * pricePerLiter) / 1000) * 1000;
  return { addedPercent, liters, cost };
}

export function refuelCar(
  save: SaveState,
  addPercent: number,
  pricePerLiter: number,
): { ok: boolean; addedPercent: number; cost: number; reason?: string; save: SaveState } {
  const currentFuel = save.fuel ?? 100;
  if (currentFuel >= 99.5) {
    return { ok: false, addedPercent: 0, cost: 0, reason: 'Bak to‘la', save };
  }
  const { addedPercent, cost } = calculateRefuelCost(currentFuel, addPercent, pricePerLiter);
  if (save.money < cost) {
    return { ok: false, addedPercent: 0, cost, reason: 'Pul yetarli emas', save };
  }
  const nextFuel = Math.min(100, Math.round((currentFuel + addedPercent) * 10) / 10);
  return {
    ok: true,
    addedPercent,
    cost,
    save: {
      ...save,
      money: save.money - cost,
      fuel: nextFuel,
    },
  };
}

export function issueBankCard(
  save: SaveState,
  fullName?: string,
  generatedCardNumber?: string,
): { ok: boolean; reason?: string; save: SaveState } {
  if (save.hasBankCard) {
    return { ok: false, reason: 'Sizda karta allaqachon bor', save };
  }
  const cardFee = 25000;
  if (save.money < cardFee) {
    return { ok: false, reason: 'Karta ochish uchun 25 000 so‘m kerak', save };
  }
  const seed = Math.floor(Math.random() * 899999999999) + 100000000000;
  const fallbackNum = `8600${String(seed).padStart(12, '4')}`.replace(/(\d{4})(?=\d)/g, '$1 ');
  const holder = (fullName ?? 'Haydovchi').replace(/[^\p{L}\p{N} .-]/gu, '').trim().slice(0, 32) || 'Haydovchi';
  return {
    ok: true,
    save: {
      ...save,
      money: save.money - cardFee,
      hasBankCard: true,
      cardNumber: generatedCardNumber && generatedCardNumber.length >= 16 ? generatedCardNumber : fallbackNum,
      cardHolder: holder,
    },
  };
}

export function purchaseCafeItem(
  save: SaveState,
  itemId: CafeItemId,
  paymentMethod: ShopPaymentMethod = 'cash',
): { ok: boolean; reason?: string; healAdded: number; save: SaveState } {
  const item = CAFE_ITEMS.find((i) => i.id === itemId);
  if (!item) return { ok: false, reason: 'Taom topilmadi', healAdded: 0, save };
  const bal = paymentMethod === 'card' ? (save.bankBalance ?? 0) : save.money;
  if (bal < item.price) {
    return {
      ok: false,
      reason: paymentMethod === 'card' ? 'Kartada mablag‘ yetarli emas' : 'Pul yetarli emas',
      healAdded: 0,
      save,
    };
  }
  const curHp = typeof save.health === 'number' ? save.health : 78;
  const nextHp = Math.min(100, curHp + item.healthRestore);
  return {
    ok: true,
    healAdded: nextHp - curHp,
    save: {
      ...save,
      money: paymentMethod === 'cash' ? save.money - item.price : save.money,
      bankBalance: paymentMethod === 'card' ? (save.bankBalance ?? 0) - item.price : save.bankBalance,
      health: nextHp,
      hunger: Math.min(100, (save.hunger ?? 80) + Math.round(item.healthRestore * 0.9 + 12)),
      energy: Math.min(100, (save.energy ?? 80) + 12),
      energyBoostTrips: Math.min(6, (save.energyBoostTrips ?? 0) + (item.steam ? 1 : 0)),
    },
  };
}

export function purchaseOrSelectOutfit(
  save: SaveState,
  outfitId: OutfitId,
): { ok: boolean; purchased: boolean; reason?: string; save: SaveState } {
  const outfit = OUTFITS.find((o) => o.id === outfitId);
  if (!outfit) return { ok: false, purchased: false, reason: 'Kiyim topilmadi', save };
  const owned = save.ownedOutfits ?? ['classic_dark'];
  if (owned.includes(outfitId)) {
    return {
      ok: true,
      purchased: false,
      save: { ...save, activeOutfit: outfitId },
    };
  }
  if (save.money < outfit.price) {
    return { ok: false, purchased: false, reason: 'Pul yetarli emas', save };
  }
  return {
    ok: true,
    purchased: true,
    save: {
      ...save,
      money: save.money - outfit.price,
      ownedOutfits: [...owned, outfitId],
      activeOutfit: outfitId,
    },
  };
}

export function purchasePharmacyItem(
  save: SaveState,
  itemId: PharmacyItemId,
): { ok: boolean; healAdded: number; reason?: string; save: SaveState } {
  const item = PHARMACY_ITEMS.find((i) => i.id === itemId);
  if (!item) return { ok: false, healAdded: 0, reason: 'Dori topilmadi', save };
  if (save.money < item.price) {
    return { ok: false, healAdded: 0, reason: 'Pul yetarli emas', save };
  }
  const curHp = typeof save.health === 'number' ? save.health : 78;
  const nextHp = Math.min(100, curHp + item.healAmount);
  return {
    ok: true,
    healAdded: Math.max(item.healAmount > 0 ? nextHp - curHp : 0, 0),
    save: {
      ...save,
      money: save.money - item.price,
      health: nextHp,
    },
  };
}

export function restockHouseFridge(save: SaveState): { ok: boolean; reason?: string; save: SaveState } {
  const cur = save.fridgeStock ?? 0;
  if (cur >= 10) return { ok: false, reason: 'Muzlatkich to‘la', save };
  const cost = 20000;
  if (save.money < cost) return { ok: false, reason: 'Pul yetarli emas', save };
  return {
    ok: true,
    save: {
      ...save,
      money: save.money - cost,
      fridgeStock: Math.min(10, cur + 3),
    },
  };
}



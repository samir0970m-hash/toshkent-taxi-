import {
  ACHIEVEMENT_SPECS,
  CROP_SPECS,
  DAILY_QUEST_SPEC,
  DIPLOMA_COST_SOM,
  JOB_SPECS,
  SAMARKAND_LANDMARKS,
  SEASON_SPECS,
} from './lifeCatalog.ts';
import type {
  AchievementId,
  CropStage,
  CropType,
  FarmPlotState,
  JobId,
  LeaderboardEntry,
  SaveState,
  SeasonId,
} from './types.ts';

export const FARM_PLOT_COUNT = 6;

export type FarmWorkKind = 'plow' | 'plant' | 'water' | 'harvest';

export function getAllowedFarmAction(plot: FarmPlotState): FarmWorkKind | null {
  if (plot.stage === 'empty') return 'plow';
  if (plot.stage === 'plowed') return 'plant';
  if (plot.stage === 'seed' || plot.stage === 'sprout') return 'water';
  if (plot.stage === 'ripe') return 'harvest';
  return null;
}

export function canPerformFarmAction(
  plot: FarmPlotState,
  action: FarmWorkKind,
): { ok: boolean; reason?: string } {
  const allowed = getAllowedFarmAction(plot);
  if (allowed !== action) {
    const orderMsg: Record<FarmWorkKind, string> = {
      plow: 'Avval bo‘sh yerni haydang',
      plant: 'Avval yer haydalgan bo‘lishi shart',
      water: 'Avval urug‘ eking',
      harvest: 'Hosil hali pishmagan (3× sug‘oring)',
    };
    return { ok: false, reason: orderMsg[action] };
  }
  if (action === 'water') {
    const waterCount = plot.waterCount ?? 0;
    if (waterCount >= REQUIRED_WATERINGS) {
      return { ok: false, reason: 'Ekin allaqachon 3/3 sug‘orilgan, o‘sishini kuting' };
    }
    if ((plot.waterCooldown ?? 0) > 0.2) {
      return { ok: false, reason: `Sug‘orish uchun ${Math.ceil(plot.waterCooldown ?? 0)}s kuting` };
    }
  }
  return { ok: true };
}

export function createDefaultFarmPlots(): FarmPlotState[] {
  return Array.from({ length: FARM_PLOT_COUNT }, (_, id) => ({
    id,
    stage: id < 2 ? 'sprout' : id === 2 ? 'ripe' : id === 3 ? 'plowed' : 'empty',
    crop: id % 2 === 0 ? 'paxta' : 'bugdoy',
    progress: id < 2 ? 0.45 : id === 2 ? 1 : 0,
    watered: id < 2,
    waterCount: id < 2 ? 1 : id === 2 ? 3 : 0,
    waterCooldown: 0,
    moisture: id < 2 ? 78 : id === 2 ? 85 : 50,
  }));
}

export function getLevelFromXp(xp: number): { level: number; intoLevel: number; needed: number; ratio: number } {
  const safeXp = Math.max(0, Math.floor(Number.isFinite(xp) ? xp : 0));
  const level = Math.floor(safeXp / 200) + 1;
  const intoLevel = safeXp % 200;
  return {
    level,
    intoLevel,
    needed: 200,
    ratio: intoLevel / 200,
  };
}

export const REQUIRED_WATERINGS = 3;
export const WATER_COOLDOWN_SEC = 5;

export function stepFarmPlots(plots: FarmPlotState[], dt: number, season: SeasonId): { plots: FarmPlotState[]; changed: boolean } {
  const safeDt = Math.max(0, Math.min(5, dt));
  const seasonMult = SEASON_SPECS[season]?.farmMultiplier ?? 1;
  let changed = false;

  const next = plots.map((plot) => {
    if (plot.stage !== 'seed' && plot.stage !== 'sprout') return plot;
    const spec = CROP_SPECS[plot.crop];
    const currentMoisture = typeof plot.moisture === 'number' ? plot.moisture : (plot.watered ? 80 : 35);
    const nextMoisture = Math.max(0, currentMoisture - safeDt * 1.45);
    const waterCount = typeof plot.waterCount === 'number' ? plot.waterCount : (plot.watered ? 1 : 0);
    const nextCooldown = Math.max(0, (plot.waterCooldown ?? 0) - safeDt);
    const isDry = nextMoisture < 28;
    const waterMult = plot.watered && !isDry ? 1.55 : isDry ? 0.35 : 0.6;
    const delta = spec.growthRate * waterMult * seasonMult * safeDt;
    let progress = plot.progress + delta;
    let stage: CropStage = plot.stage;
    let watered = plot.watered && nextMoisture > 22;

    if (progress >= 1) {
      if (stage === 'seed') {
        stage = 'sprout';
        progress = 0;
        watered = false;
        changed = true;
      } else if (stage === 'sprout' && waterCount >= REQUIRED_WATERINGS) {
        stage = 'ripe';
        progress = 1;
        watered = false;
        changed = true;
      } else {
        // Hold just below ripe until watered 3 times!
        progress = 0.94;
      }
    } else if (delta > 0 || Math.abs(nextMoisture - currentMoisture) > 0.01 || nextCooldown !== (plot.waterCooldown ?? 0)) {
      changed = true;
    }

    return {
      ...plot,
      stage,
      progress: Math.min(1, progress),
      watered,
      waterCount,
      waterCooldown: nextCooldown,
      moisture: nextMoisture,
    };
  });

  return { plots: changed ? next : plots, changed };
}

export function plowFarmPlot(save: SaveState, plotId: number): { ok: boolean; reason?: string; save: SaveState } {
  const plots = save.farmPlots ?? createDefaultFarmPlots();
  const idx = plots.findIndex((p) => p.id === plotId);
  if (idx < 0) return { ok: false, reason: 'Yer bo‘lagi topilmadi', save };
  const plot = plots[idx];
  if (plot.stage !== 'empty') return { ok: false, reason: 'Bu yer allaqachon tayyor', save };
  const nextPlots = [...plots];
  nextPlots[idx] = {
    ...plot,
    stage: 'plowed',
    progress: 0,
    watered: false,
    waterCount: 0,
    waterCooldown: 0,
    moisture: 45,
  };
  return {
    ok: true,
    save: {
      ...save,
      farmPlots: nextPlots,
      energy: Math.max(5, (save.energy ?? 85) - 4),
      xp: (save.xp ?? 0) + 5,
    },
  };
}

export function plantFarmPlot(
  save: SaveState,
  plotId: number,
  crop: CropType,
): { ok: boolean; reason?: string; save: SaveState } {
  const plots = save.farmPlots ?? createDefaultFarmPlots();
  const idx = plots.findIndex((p) => p.id === plotId);
  if (idx < 0) return { ok: false, reason: 'Yer bo‘lagi topilmadi', save };
  const plot = plots[idx];
  if (plot.stage !== 'plowed') return { ok: false, reason: 'Avval yerni haydang', save };
  const spec = CROP_SPECS[crop];
  if (save.money < spec.seedCost) return { ok: false, reason: 'Urug‘ uchun pul yetarli emas', save };
  const nextPlots = [...plots];
  nextPlots[idx] = {
    ...plot,
    stage: 'seed',
    crop,
    progress: 0,
    watered: false,
    waterCount: 0,
    waterCooldown: 0,
    moisture: 40,
  };
  return {
    ok: true,
    save: {
      ...save,
      money: save.money - spec.seedCost,
      farmPlots: nextPlots,
      energy: Math.max(5, (save.energy ?? 85) - 3),
      xp: (save.xp ?? 0) + 8,
    },
  };
}

export function waterFarmPlot(save: SaveState, plotId: number): { ok: boolean; reason?: string; save: SaveState } {
  const plots = save.farmPlots ?? createDefaultFarmPlots();
  const idx = plots.findIndex((p) => p.id === plotId);
  if (idx < 0) return { ok: false, reason: 'Yer bo‘lagi topilmadi', save };
  const plot = plots[idx];
  const check = canPerformFarmAction(plot, 'water');
  if (!check.ok) {
    return { ok: false, reason: check.reason, save };
  }
  const waterCount = plot.waterCount ?? 0;
  const nextWaterCount = Math.min(REQUIRED_WATERINGS, waterCount + 1);
  const nextProgress = Math.min(1, plot.progress + 0.34);
  const becomesSprout = plot.stage === 'seed' && (nextWaterCount >= 1 || nextProgress >= 0.9);
  const becomesRipe = nextWaterCount >= REQUIRED_WATERINGS && (plot.stage === 'sprout' || becomesSprout) && nextProgress >= 0.85;
  const nextStage: CropStage = becomesRipe ? 'ripe' : becomesSprout ? 'sprout' : plot.stage;
  const nextPlots = [...plots];
  nextPlots[idx] = {
    ...plot,
    stage: nextStage,
    watered: true,
    waterCount: nextWaterCount,
    waterCooldown: nextStage === 'ripe' ? 0 : WATER_COOLDOWN_SEC,
    moisture: 100,
    progress: nextStage === 'ripe' ? 1 : nextProgress,
  };
  return {
    ok: true,
    save: {
      ...save,
      farmPlots: nextPlots,
      xp: (save.xp ?? 0) + 6,
    },
  };
}

export function harvestAndSellPlot(
  save: SaveState,
  plotId: number,
): { ok: boolean; reason?: string; earned: number; xpEarned: number; cropName?: string; save: SaveState } {
  const plots = save.farmPlots ?? createDefaultFarmPlots();
  const idx = plots.findIndex((p) => p.id === plotId);
  if (idx < 0) return { ok: false, reason: 'Yer bo‘lagi topilmadi', earned: 0, xpEarned: 0, save };
  const plot = plots[idx];
  if (plot.stage !== 'ripe') return { ok: false, reason: 'Hosil hali pishmagan', earned: 0, xpEarned: 0, save };
  const spec = CROP_SPECS[plot.crop];
  const jobBonus = save.activeJobId === 'farmer' ? 1.25 : 1;
  const earned = Math.round((spec.sellPrice * jobBonus) / 1000) * 1000;
  const nextPlots = [...plots];
  nextPlots[idx] = {
    ...plot,
    stage: 'empty',
    progress: 0,
    watered: false,
    waterCount: 0,
    waterCooldown: 0,
    moisture: 45,
  };
  return {
    ok: true,
    earned,
    xpEarned: spec.xp,
    cropName: spec.name,
    save: {
      ...save,
      money: save.money + earned,
      totalEarned: save.totalEarned + earned,
      farmPlots: nextPlots,
      harvestCount: (save.harvestCount ?? 0) + 1,
      xp: (save.xp ?? 0) + spec.xp,
      energy: Math.max(5, (save.energy ?? 85) - 4),
    },
  };
}

export function buyDiploma(save: SaveState): { ok: boolean; reason?: string; save: SaveState } {
  if (save.hasDiploma) return { ok: false, reason: 'Sizda diplom allaqachon bor', save };
  if (save.money < DIPLOMA_COST_SOM) {
    return { ok: false, reason: `Diplom uchun ${DIPLOMA_COST_SOM} so‘m kerak`, save };
  }
  return {
    ok: true,
    save: {
      ...save,
      money: save.money - DIPLOMA_COST_SOM,
      hasDiploma: true,
      xp: (save.xp ?? 0) + 80,
    },
  };
}

export function completeJobExam(
  save: SaveState,
  jobId: JobId,
  passed: boolean,
): { ok: boolean; passed: boolean; reason?: string; salary: number; xpEarned: number; save: SaveState } {
  const spec = JOB_SPECS.find((j) => j.id === jobId);
  if (!spec) return { ok: false, passed: false, reason: 'Kasb topilmadi', salary: 0, xpEarned: 0, save };
  if (spec.requiresDiploma && !save.hasDiploma) {
    return { ok: false, passed: false, reason: 'Bu kasb uchun diplom talab qilinadi', salary: 0, xpEarned: 0, save };
  }
  if (!passed) {
    return {
      ok: true,
      passed: false,
      reason: 'Sinovdan o‘ta olmadingiz — qayta urinib ko‘ring!',
      salary: 0,
      xpEarned: 0,
      save,
    };
  }
  const unlocked = new Set<JobId>(save.unlockedJobs ?? ['taxi']);
  const firstUnlock = !unlocked.has(jobId);
  unlocked.add(jobId);
  const salary = firstUnlock ? spec.salary : Math.round(spec.salary * 0.5);
  const xpEarned = firstUnlock ? spec.xpReward : 25;
  return {
    ok: true,
    passed: true,
    salary,
    xpEarned,
    save: {
      ...save,
      money: save.money + salary,
      totalEarned: save.totalEarned + salary,
      activeJobId: jobId,
      unlockedJobs: Array.from(unlocked),
      xp: (save.xp ?? 0) + xpEarned,
      energy: Math.max(10, (save.energy ?? 85) - 6),
    },
  };
}

export function markLandmarkVisited(
  save: SaveState,
  landmarkId: string,
): { firstVisit: boolean; xpEarned: number; save: SaveState } {
  if (!SAMARKAND_LANDMARKS.some((l) => l.id === landmarkId)) {
    return { firstVisit: false, xpEarned: 0, save };
  }
  const visited = new Set<string>(save.visitedLandmarks ?? []);
  if (visited.has(landmarkId)) return { firstVisit: false, xpEarned: 0, save };
  visited.add(landmarkId);
  return {
    firstVisit: true,
    xpEarned: 45,
    save: {
      ...save,
      visitedLandmarks: Array.from(visited),
      xp: (save.xp ?? 0) + 45,
    },
  };
}

export function evaluateAchievements(save: SaveState): { newlyUnlocked: AchievementId[]; save: SaveState } {
  const existing = new Set<AchievementId>(save.achievements ?? []);
  const newlyUnlocked: AchievementId[] = [];
  let bonusMoney = 0;
  let bonusXp = 0;

  const hasNonTaxiJob = (save.unlockedJobs ?? []).some((j) => j !== 'taxi');
  const wealth = save.money + (save.bankBalance ?? 0);
  const hasUpgrade = Object.values(save.carUpgrades ?? {}).some(
    (u) => (u?.engine ?? 0) > 0 || (u?.topSpeed ?? 0) > 0 || (u?.handling ?? 0) > 0,
  );

  const checks: Record<AchievementId, boolean> = {
    first_job: hasNonTaxiJob,
    first_house: save.ownedHouses.length > 0,
    millionaire: wealth >= 5_000_000,
    samarkand_tourist: SAMARKAND_LANDMARKS.every((lm) => (save.visitedLandmarks ?? []).includes(lm.id)),
    master_farmer: (save.harvestCount ?? 0) >= 3,
    tuning_king: hasUpgrade,
  };

  for (const spec of ACHIEVEMENT_SPECS) {
    if (!existing.has(spec.id) && checks[spec.id]) {
      existing.add(spec.id);
      newlyUnlocked.push(spec.id);
      bonusMoney += spec.rewardMoney;
      bonusXp += spec.rewardXp;
    }
  }

  if (newlyUnlocked.length === 0) return { newlyUnlocked, save };
  return {
    newlyUnlocked,
    save: {
      ...save,
      achievements: Array.from(existing),
      money: save.money + bonusMoney,
      totalEarned: save.totalEarned + bonusMoney,
      xp: (save.xp ?? 0) + bonusXp,
    },
  };
}

export function isDailyQuestReady(save: SaveState): boolean {
  return !save.dailyQuestClaimed && (save.completedTrips >= 2 || (save.harvestCount ?? 0) >= 1);
}

export function claimDailyQuest(save: SaveState): { ok: boolean; save: SaveState } {
  if (!isDailyQuestReady(save)) return { ok: false, save };
  return {
    ok: true,
    save: {
      ...save,
      dailyQuestClaimed: true,
      money: save.money + DAILY_QUEST_SPEC.rewardMoney,
      totalEarned: save.totalEarned + DAILY_QUEST_SPEC.rewardMoney,
      xp: (save.xp ?? 0) + DAILY_QUEST_SPEC.rewardXp,
    },
  };
}

export function stepLifeVitals(
  energy: number,
  hunger: number,
  dt: number,
  isMoving: boolean,
): { energy: number; hunger: number } {
  const safeDt = Math.max(0, Math.min(2, dt));
  const eDrain = (isMoving ? 0.36 : 0.08) * safeDt;
  const hDrain = (isMoving ? 0.28 : 0.12) * safeDt;
  return {
    energy: Math.max(0, Math.min(100, energy - eDrain)),
    hunger: Math.max(0, Math.min(100, hunger - hDrain)),
  };
}

export function sanitizeChatText(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  return raw
    .replace(/[\u0000-\u001f\u007f]/g, ' ')
    .replace(/[<>]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 180);
}

export function sortLeaderboard(entries: LeaderboardEntry[]): LeaderboardEntry[] {
  return [...entries].sort((a, b) => b.wealth - a.wealth || b.xp - a.xp).slice(0, 12);
}

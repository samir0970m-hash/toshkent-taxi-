import assert from 'node:assert/strict';
import test from 'node:test';
import { ALL_NEW_HUB_POINTS, DIPLOMA_COST_SOM, SAMARKAND_LANDMARKS } from './lifeCatalog';
import {
  buyDiploma,
  claimDailyQuest,
  completeJobExam,
  createDefaultFarmPlots,
  evaluateAchievements,
  getLevelFromXp,
  harvestAndSellPlot,
  markLandmarkVisited,
  plantFarmPlot,
  plowFarmPlot,
  sanitizeChatText,
  sortLeaderboard,
  stepFarmPlots,
  stepLifeVitals,
  waterFarmPlot,
} from './lifeRules';
import { createDefaultSave } from './rules';
import { isOnRoad } from './worldLayout';

test('new Samarkand landmarks, YPX Job Center, and Agro-Farm are off-road', () => {
  for (const hub of ALL_NEW_HUB_POINTS) {
    assert.equal(isOnRoad(hub.x, hub.z, 10), false, `Expected hub at (${hub.x},${hub.z}) to be off-road`);
  }
});

test('farm cycle: plow, plant, water, grow faster in spring than winter, harvest & sell', () => {
  let save = { ...createDefaultSave(), money: 200000, farmPlots: createDefaultFarmPlots() };
  // Plot 4 starts empty
  const p1 = plowFarmPlot(save, 4);
  assert.equal(p1.ok, true);
  assert.equal(p1.save.farmPlots?.[4].stage, 'plowed');

  const p2 = plantFarmPlot(p1.save, 4, 'paxta');
  assert.equal(p2.ok, true);
  assert.equal(p2.save.farmPlots?.[4].stage, 'seed');

  const p3 = waterFarmPlot(p2.save, 4);
  assert.equal(p3.ok, true);
  assert.equal(p3.save.farmPlots?.[4].watered, true);

  const spring = stepFarmPlots(p3.save.farmPlots!, 1.2, 'spring');
  const winter = stepFarmPlots(p3.save.farmPlots!, 1.2, 'winter');
  assert.ok(
    spring.plots[4].stage !== 'seed' || spring.plots[4].progress > winter.plots[4].progress,
    'Spring growth should outpace winter growth',
  );

  // Plot 2 starts ripe
  const preMoney = p3.save.money;
  const h = harvestAndSellPlot(p3.save, 2);
  assert.equal(h.ok, true);
  assert.ok(h.earned > 0);
  assert.equal(h.save.money, preMoney + h.earned);
  assert.equal(h.save.farmPlots?.[2].stage, 'empty');
  assert.equal(h.save.farmPlots?.[2].waterCount, 0);
  assert.equal(h.save.farmPlots?.[2].waterCooldown, 0);
});

test('farm strictly enforces sequential order and watering cooldown/cap', () => {
  const base = { ...createDefaultSave(), money: 200000, farmPlots: createDefaultFarmPlots() };
  // Plot 4 starts empty -> cannot plant, water, or harvest out of order
  assert.equal(plantFarmPlot(base, 4, 'paxta').ok, false);
  assert.equal(waterFarmPlot(base, 4).ok, false);
  assert.equal(harvestAndSellPlot(base, 4).ok, false);

  // Plow -> cannot plow again, water, or harvest
  const plowed = plowFarmPlot(base, 4);
  assert.equal(plowed.ok, true);
  assert.equal(plowFarmPlot(plowed.save, 4).ok, false);
  assert.equal(waterFarmPlot(plowed.save, 4).ok, false);
  assert.equal(harvestAndSellPlot(plowed.save, 4).ok, false);

  // Plant -> cannot plow/plant/harvest yet
  const planted = plantFarmPlot(plowed.save, 4, 'bugdoy');
  assert.equal(planted.ok, true);
  assert.equal(plowFarmPlot(planted.save, 4).ok, false);
  assert.equal(plantFarmPlot(planted.save, 4, 'paxta').ok, false);
  assert.equal(harvestAndSellPlot(planted.save, 4).ok, false);

  // Water #1 triggers cooldown -> immediate second water is blocked
  const w1 = waterFarmPlot(planted.save, 4);
  assert.equal(w1.ok, true);
  assert.equal(w1.save.farmPlots?.[4].waterCount, 1);
  assert.equal(waterFarmPlot(w1.save, 4).ok, false);

  // After cooldown clears, water #2 and #3 succeed -> ripe
  const readyW2 = {
    ...w1.save,
    farmPlots: w1.save.farmPlots!.map((p) => (p.id === 4 ? { ...p, waterCooldown: 0 } : p)),
  };
  const w2 = waterFarmPlot(readyW2, 4);
  assert.equal(w2.ok, true);
  assert.equal(w2.save.farmPlots?.[4].waterCount, 2);

  const readyW3 = {
    ...w2.save,
    farmPlots: w2.save.farmPlots!.map((p) => (p.id === 4 ? { ...p, waterCooldown: 0 } : p)),
  };
  const w3 = waterFarmPlot(readyW3, 4);
  assert.equal(w3.ok, true);
  assert.equal(w3.save.farmPlots?.[4].stage, 'ripe');
  assert.equal(waterFarmPlot(w3.save, 4).ok, false);
});

test('YPX job exam enforces diploma requirement and unlocks rewards on pass', () => {
  let save = { ...createDefaultSave(), money: 500000 };
  const blocked = completeJobExam(save, 'doctor', true);
  assert.equal(blocked.ok, false);

  const dip = buyDiploma(save);
  assert.equal(dip.ok, true);
  assert.equal(dip.save.money, 500000 - DIPLOMA_COST_SOM);

  const failed = completeJobExam(dip.save, 'doctor', false);
  assert.equal(failed.passed, false);

  const passed = completeJobExam(dip.save, 'doctor', true);
  assert.equal(passed.ok, true);
  assert.equal(passed.passed, true);
  assert.equal(passed.save.activeJobId, 'doctor');
  assert.ok(passed.save.unlockedJobs?.includes('doctor'));
});

test('Samarkand landmark visit awards XP once and unlocks tourist achievement after all 3', () => {
  let save = createDefaultSave();
  for (const lm of SAMARKAND_LANDMARKS) {
    const res = markLandmarkVisited(save, lm.id);
    assert.equal(res.firstVisit, true);
    save = res.save;
  }
  const dup = markLandmarkVisited(save, SAMARKAND_LANDMARKS[0].id);
  assert.equal(dup.firstVisit, false);

  const ach = evaluateAchievements(save);
  assert.ok(ach.newlyUnlocked.includes('samarkand_tourist'));
});

test('daily quest, XP level math, and life vitals work deterministically', () => {
  const lvl = getLevelFromXp(450);
  assert.equal(lvl.level, 3);
  assert.equal(lvl.intoLevel, 50);

  const notReady = claimDailyQuest(createDefaultSave());
  assert.equal(notReady.ok, false);

  const ready = claimDailyQuest({ ...createDefaultSave(), completedTrips: 2 });
  assert.equal(ready.ok, true);
  assert.equal(ready.save.dailyQuestClaimed, true);

  const vit = stepLifeVitals(50, 50, 1, true);
  assert.ok(vit.energy < 50);
  assert.ok(vit.hunger < 50);
});

test('chat sanitization strips angle brackets/control chars and leaderboard sorts by wealth then xp', () => {
  assert.equal(sanitizeChatText('  Salom\n<b>Toshkent</b>!  '), 'Salom bToshkent/b!');
  const sorted = sortLeaderboard([
    { playerId: 'a', username: 'A', wealth: 100, xp: 10 },
    { playerId: 'b', username: 'B', wealth: 500, xp: 20 },
    { playerId: 'c', username: 'C', wealth: 500, xp: 90 },
  ]);
  assert.deepEqual(
    sorted.map((s) => s.playerId),
    ['c', 'b', 'a'],
  );
});

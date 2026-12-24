import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  applySleepRecovery,
  buyBusTicket,
  gradeDiplomaExam,
  growChildren,
  performFamilyAction,
  proposeMarriage,
  readLibraryBook,
  welcomeChild,
} from './lifeSimRules.ts';
import { createDefaultSave, purchaseVisualTuning, sanitizeSave } from './rules.ts';

describe('lifeSimRules & Aero/Neon tuning', () => {
  it('installs aerodynamic spoiler and neon underglow and sanitizes cleanly', () => {
    const base = { ...createDefaultSave(), money: 1000000 };
    const s1 = purchaseVisualTuning(base, 'matiz', 'spoiler', 'aero');
    assert.equal(s1.ok, true);
    assert.equal(s1.save.carVisualTuning?.matiz?.spoiler, 'aero');

    const s2 = purchaseVisualTuning(s1.save, 'matiz', 'underglow', 'rainbow');
    assert.equal(s2.ok, true);
    assert.equal(s2.save.carVisualTuning?.matiz?.underglow, 'rainbow');

    const sanitized = sanitizeSave(s2.save);
    assert.equal(sanitized.carVisualTuning?.matiz?.spoiler, 'aero');
    assert.equal(sanitized.carVisualTuning?.matiz?.underglow, 'rainbow');
  });

  it('progresses relationship state machine from stranger to married and grows children', () => {
    let save = createDefaultSave();
    const r1 = performFamilyAction(save, 'madina', 'chat');
    assert.equal(r1.ok, true);
    assert.equal(r1.relation?.stage, 'friend');
    save = r1.save;

    const r2 = performFamilyAction(save, 'madina', 'date_cafe');
    const r3 = performFamilyAction(r2.save, 'madina', 'walk');
    const r4 = performFamilyAction(r3.save, 'madina', 'dance');
    const r5 = performFamilyAction(r4.save, 'madina', 'hug');
    assert.equal(r5.relation?.stage, 'love');

    const wed = proposeMarriage(r5.save, 'madina');
    assert.equal(wed.ok, true);
    assert.equal(wed.accepted, true);
    assert.equal(wed.save.family?.marriedToId, 'madina');

    const baby = welcomeChild(wed.save);
    assert.equal(baby.ok, true);
    assert.equal(baby.child?.stage, 'baby');

    const kid = growChildren(baby.save, 45);
    assert.equal(kid.save.family?.children[0].stage, 'kid');

    const teen = growChildren(kid.save, 55);
    assert.equal(teen.save.family?.children[0].stage, 'teen');
  });

  it('reads library books for XP and grades diploma exam', () => {
    const base = createDefaultSave();
    const read1 = readLibraryBook(base, 'medicine');
    assert.equal(read1.ok, true);
    assert.equal(read1.alreadyRead, false);
    assert.ok(read1.xpEarned >= 50);

    const read2 = readLibraryBook(read1.save, 'medicine');
    assert.equal(read2.alreadyRead, true);
    assert.ok(read2.xpEarned < read1.xpEarned);

    const fail = gradeDiplomaExam(read2.save, [1, 1, 1, 1]);
    assert.equal(fail.passed, false);
    assert.equal(Boolean(fail.save.hasDiploma), false);

    const pass = gradeDiplomaExam(read2.save, [0, 0, 0, 0]);
    assert.equal(pass.passed, true);
    assert.equal(pass.save.hasDiploma, true);
  });

  it('validates bus tickets and restores energy completely on sleep', () => {
    const base = { ...createDefaultSave(), money: 50000, energy: 22 };
    const ticket = buyBusTicket(base, 'school');
    assert.equal(ticket.ok, true);
    assert.equal(ticket.save.money, 48000);

    const slept = applySleepRecovery(ticket.save);
    assert.equal(slept.energy, 100);
    assert.ok((slept.energyBoostTrips ?? 0) >= 3);
  });
});

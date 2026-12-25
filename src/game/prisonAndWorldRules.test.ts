import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { HOUSES } from './data.ts';
import {
  attemptPrisonEscape,
  claimPrisonMeal,
  createIdlePrisonState,
  formatJailTimer,
  HOUSE_INTERIOR_THEMES,
  isActionBlockedWhileJailed,
  MINOR_SENTENCE_SEC,
  PRISON_ZONE,
  SERIOUS_SENTENCE_SEC,
  startArrestSequence,
  stepPrisonState,
  triggerCrimeState,
  YPX_INTERSECTION_POSTS,
} from './prisonAndWorldRules.ts';

describe('prisonAndWorldRules', () => {
  it('assigns 1-minute minor and 5-minute serious jail sentences', () => {
    const minor = startArrestSequence(triggerCrimeState(createIdlePrisonState(), 'minor', 'YPXga so‘kinish'));
    assert.equal(minor.stage, 'arresting');
    assert.equal(minor.jailTotalSec, MINOR_SENTENCE_SEC);
    assert.equal(isActionBlockedWhileJailed(minor.stage), true);

    const serious = startArrestSequence(triggerCrimeState(createIdlePrisonState(), 'serious', 'NPC urib yuborish'));
    assert.equal(serious.jailTotalSec, SERIOUS_SENTENCE_SEC);
    assert.equal(formatJailTimer(serious.jailRemainingSec), '5:00');
  });

  it('progresses arresting -> transporting -> escorting -> jailed -> released cleanly', () => {
    const advance = (start: ReturnType<typeof createIdlePrisonState>, totalSec: number) => {
      let cur = start;
      let flags = {
        enteredTransport: false,
        enteredEscort: false,
        enteredJail: false,
        releasedNow: false,
        mealReadyNow: false,
      };
      let left = totalSec;
      while (left > 0) {
        const dt = Math.min(0.5, left);
        const r = stepPrisonState(cur, dt);
        cur = r.next;
        flags = {
          enteredTransport: flags.enteredTransport || r.enteredTransport,
          enteredEscort: flags.enteredEscort || r.enteredEscort,
          enteredJail: flags.enteredJail || r.enteredJail,
          releasedNow: flags.releasedNow || r.releasedNow,
          mealReadyNow: flags.mealReadyNow || r.mealReadyNow,
        };
        left -= dt;
      }
      return { next: cur, ...flags };
    };

    let s = startArrestSequence(triggerCrimeState(createIdlePrisonState(), 'minor', 'Test'));
    const r1 = advance(s, 3.0);
    assert.equal(r1.enteredTransport, true);
    s = r1.next;

    const r2 = advance(s, 5.5);
    assert.equal(r2.enteredEscort, true);
    s = r2.next;

    const r3 = advance(s, 3.0);
    assert.equal(r3.enteredJail, true);
    s = r3.next;
    assert.equal(s.stage, 'jailed');

    // Claim daily meal
    const m1 = claimPrisonMeal(s);
    assert.equal(m1.ok, true);
    assert.equal(m1.next.mealsClaimed, 1);
    assert.equal(claimPrisonMeal(m1.next).ok, false);
    s = m1.next;

    // Escape attempt triggers alert + extends sentence
    const esc = attemptPrisonEscape(s);
    assert.equal(esc.escapeAlert, true);
    assert.ok(esc.jailRemainingSec > s.jailRemainingSec);
    s = { ...esc, jailRemainingSec: 1.0 };

    const rel = advance(s, 1.5);
    assert.equal(rel.releasedNow, true);
    assert.equal(rel.next.stage, 'released');

    const back = advance(rel.next, 2.5);
    assert.equal(back.next.stage, 'none');
    assert.equal(isActionBlockedWhileJailed(back.next.stage), false);
  });

  it('has unique interior theme for every buyable house and valid raised prices', () => {
    for (const h of HOUSES) {
      assert.ok(HOUSE_INTERIOR_THEMES[h.id], `Missing theme for ${h.id}`);
      assert.ok(h.price >= 1800000, `Expected raised price for ${h.id}`);
    }
    assert.equal(PRISON_ZONE.cellPositions.length, 6);
    assert.ok(YPX_INTERSECTION_POSTS.length >= 6);
  });
});

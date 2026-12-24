import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  USER_MEDIA_GALLERY,
  buildProjectIndexManifest,
  buildProjectIndexMarkdown,
  calculateYandexFare,
  generateYandexDriverOrders,
  normalizePromoCode,
} from './yandexRules.ts';

describe('yandexRules', () => {
  it('calculates tariff fares with surge and promo code discounts', () => {
    const base = calculateYandexFare('start', 500, 1.0, '');
    assert.ok(base.finalFare >= 9000);
    assert.equal(base.appliedPromo, null);

    const surge = calculateYandexFare('comfort_plus', 500, 1.5, '');
    assert.ok(surge.finalFare > base.finalFare);

    const promo = calculateYandexFare('comfort', 500, 1.0, ' toshkent ');
    assert.equal(normalizePromoCode(' toshkent '), 'TOSHKENT');
    assert.equal(promo.appliedPromo, 'Toshkent -20%');
    assert.ok(promo.discount > 0);
    assert.ok(promo.cashback > 0);
  });

  it('generates realistic Yandex Pro incoming orders across game cities', () => {
    const orders = generateYandexDriverOrders(42, 0, 36, 5);
    assert.equal(orders.length, 5);
    for (const o of orders) {
      assert.ok(o.fare >= 5000);
      assert.ok(o.pickupLabel.length > 2);
      assert.ok(o.dropoffLabel.length > 2);
      assert.ok(o.distanceMeters >= 120);
    }
  });

  it('includes all attached GIF animations and Daewoo Matiz reference media', () => {
    const gifs = USER_MEDIA_GALLERY.filter((m) => m.category === 'gif');
    const matiz = USER_MEDIA_GALLERY.filter((m) => m.category === 'matiz');
    assert.equal(gifs.length, 5);
    assert.ok(matiz.length >= 4);
  });

  it('builds structured JSON and Markdown project index for handing off to another AI', () => {
    const summary = { money: 450000, activeCar: 'Daewoo Matiz', playerName: 'Samir', cityName: 'Toshkent' };
    const manifest = buildProjectIndexManifest(summary);
    const md = buildProjectIndexMarkdown(summary);
    assert.ok(manifest.coreSystems.length >= 10);
    assert.ok(manifest.uiComponents.includes('YandexAppModal.tsx'));
    assert.ok(md.includes('Toshkent Taxi 3D'));
    assert.ok(md.includes('src/game/yandexRules.ts'));
  });
});

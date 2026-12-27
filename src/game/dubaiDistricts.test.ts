import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  DUBAI_8_DISTRICTS,
  DUBAI_EXPANDED_BOUNDS,
  findNearestDubaiDistrict,
  generateDubaiDistrictBuildings,
  isInsideDubaiCity,
} from './dubaiDistrictsCatalog.ts';
import { EXPANDED_WORLD_BOUNDS } from './worldExpansionCatalog.ts';
import { getCityName, groundHeightAt, isOnRoad, resolveBuildingCollisions } from './worldLayout.ts';

describe('Expanded Real-Map Dubai 8-District 3D City', () => {
  it('defines all 8 unique real Dubai districts inside Dubai lat/lon bounds', () => {
    assert.equal(DUBAI_8_DISTRICTS.length, 8);
    const ids = new Set(DUBAI_8_DISTRICTS.map((d) => d.id));
    assert.equal(ids.size, 8);
    for (const d of DUBAI_8_DISTRICTS) {
      assert.ok(d.lat >= 25.0 && d.lat <= 25.3, `${d.id} lat out of range: ${d.lat}`);
      assert.ok(d.lon >= 55.05 && d.lon <= 55.4, `${d.id} lon out of range: ${d.lon}`);
      assert.ok(d.majorRoads.length >= 2);
      assert.ok(d.landmarkName.length > 3);
    }
  });

  it('keeps expanded Dubai fully inside EXPANDED_WORLD_BOUNDS and non-overlapping with Tashkent/America', () => {
    assert.ok(DUBAI_EXPANDED_BOUNDS.minX >= EXPANDED_WORLD_BOUNDS.minX);
    assert.ok(DUBAI_EXPANDED_BOUNDS.maxX <= EXPANDED_WORLD_BOUNDS.maxX);
    assert.ok(DUBAI_EXPANDED_BOUNDS.minZ >= EXPANDED_WORLD_BOUNDS.minZ);
    assert.ok(DUBAI_EXPANDED_BOUNDS.maxZ <= EXPANDED_WORLD_BOUNDS.maxZ);
    // Safe clearance from Yangihayot (x<=675), Bektemir (z<=680), America (x~1800)
    assert.ok(DUBAI_EXPANDED_BOUNDS.minX > 700);
    assert.ok(DUBAI_EXPANDED_BOUNDS.minZ > 700);
    assert.ok(DUBAI_EXPANDED_BOUNDS.maxX < 1650);
  });

  it('keeps all 8 Dubai district centers flat, drivable, and named properly', () => {
    for (const d of DUBAI_8_DISTRICTS) {
      assert.equal(isInsideDubaiCity(d.centerX, d.centerZ), true);
      assert.equal(groundHeightAt(d.centerX, d.centerZ), 0, `${d.id} must be flat y=0`);
      assert.equal(isOnRoad(d.centerX, d.centerZ), true, `${d.id} center must be drivable`);
      assert.equal(getCityName(d.centerX, d.centerZ), `Dubay · ${d.name}`);
      assert.equal(findNearestDubaiDistrict(d.centerX + 5, d.centerZ - 4).district.id, d.id);
    }
  });

  it('generates towers, residential domlar, and luxury villas for expanded Dubai districts', () => {
    const residentialIds = [
      'business_bay',
      'difc_future',
      'jbr_marina',
      'dubai_frame_zabeel',
      'jumeirah_burj_al_arab',
      'dubai_mall',
    ] as const;
    for (const id of residentialIds) {
      const bldgs = generateDubaiDistrictBuildings(id);
      assert.ok(bldgs.length >= 4, `${id} should have buildings`);
    }
    const jumeirah = generateDubaiDistrictBuildings('jumeirah_burj_al_arab');
    assert.ok(jumeirah.some((b) => b.kind === 'villa_uy' && b.hasPool));
    const biz = generateDubaiDistrictBuildings('business_bay');
    assert.ok(biz.some((b) => b.kind === 'residential_dom' && b.hasBalconies));
    assert.ok(biz.some((b) => b.kind === 'glass_tower'));
  });

  it('never snaps Dubai vehicles onto Qamchiq highway guardrails', () => {
    for (const d of DUBAI_8_DISTRICTS) {
      const res = resolveBuildingCollisions(d.centerX, d.centerZ, 1.4, []);
      assert.equal(res.x, d.centerX, `${d.id} X must remain unchanged`);
      assert.equal(res.z, d.centerZ, `${d.id} Z must remain unchanged`);
      assert.equal(res.collided, false);
    }
  });
});

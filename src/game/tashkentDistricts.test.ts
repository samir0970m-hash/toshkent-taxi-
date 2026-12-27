import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  computeChunkLodStates,
  findNearestTashkentDistrict,
  generateDistrictBuildings,
  generateDistrictRoads,
  latLonToWorld,
  TASHKENT_12_DISTRICTS,
  TASHKENT_ORIGIN_GEO,
} from './tashkentDistrictsCatalog.ts';
import { getCityName, groundHeightAt, isOnRoad } from './worldLayout.ts';
import { EXPANDED_WORLD_BOUNDS } from './worldExpansionCatalog.ts';

describe('Tashkent 12-District Real Geographic 3D Map', () => {
  it('contains all 12 unique real administrative districts inside Tashkent lat/lon bounds', () => {
    assert.equal(TASHKENT_12_DISTRICTS.length, 12);
    const ids = new Set(TASHKENT_12_DISTRICTS.map((d) => d.id));
    assert.equal(ids.size, 12);
    for (const d of TASHKENT_12_DISTRICTS) {
      assert.ok(d.lat >= 41.18 && d.lat <= 41.4, `${d.id} lat out of bounds: ${d.lat}`);
      assert.ok(d.lon >= 69.12 && d.lon <= 69.4, `${d.id} lon out of bounds: ${d.lon}`);
      assert.ok(d.majorRoads.length >= 2, `${d.id} should list major OSM roads`);
      assert.ok(d.landmarkName.length > 3, `${d.id} should have a landmark name`);
    }
  });

  it('keeps every district within EXPANDED_WORLD_BOUNDS and flat on terrain', () => {
    for (const d of TASHKENT_12_DISTRICTS) {
      assert.ok(
        d.centerX - d.radius >= EXPANDED_WORLD_BOUNDS.minX &&
          d.centerX + d.radius <= EXPANDED_WORLD_BOUNDS.maxX,
        `${d.id} X bounds outside EXPANDED_WORLD_BOUNDS`,
      );
      assert.ok(
        d.centerZ - d.radius >= EXPANDED_WORLD_BOUNDS.minZ &&
          d.centerZ + d.radius <= EXPANDED_WORLD_BOUNDS.maxZ,
        `${d.id} Z bounds outside EXPANDED_WORLD_BOUNDS`,
      );
      assert.equal(groundHeightAt(d.centerX, d.centerZ), 0, `${d.id} center must be flat (y=0)`);
      assert.equal(isOnRoad(d.centerX, d.centerZ), true, `${d.id} center arterial road must be drivable`);
      assert.ok(
        getCityName(d.centerX, d.centerZ).includes(d.name),
        `${d.id} getCityName should include district name`,
      );
    }
  });

  it('projects real Tashkent origin geo coords to (0, 0)', () => {
    const origin = latLonToWorld(TASHKENT_ORIGIN_GEO.lat, TASHKENT_ORIGIN_GEO.lon);
    assert.equal(origin.x, 0);
    assert.equal(origin.z, 0);
  });

  it('streams chunks into detail, lod, and culled tiers based on player distance', () => {
    const yunus = TASHKENT_12_DISTRICTS.find((d) => d.id === 'yunusobod')!;
    const states = computeChunkLodStates(yunus.centerX, yunus.centerZ, 940, 2600);
    assert.equal(states.length, 12);
    const yunusState = states.find((s) => s.id === 'yunusobod')!;
    assert.equal(yunusState.mode, 'detail');

    const farStates = computeChunkLodStates(yunus.centerX, yunus.centerZ, 200, 1200);
    assert.ok(farStates.some((s) => s.mode === 'detail'));
    assert.ok(farStates.some((s) => s.mode === 'lod'));
    assert.ok(farStates.some((s) => s.mode === 'culled'));
  });

  it('finds nearest district accurately and generates deterministic roads & buildings', () => {
    const chilonzor = TASHKENT_12_DISTRICTS.find((d) => d.id === 'chilonzor')!;
    const nearest = findNearestTashkentDistrict(chilonzor.centerX + 12, chilonzor.centerZ - 9);
    assert.equal(nearest.district.id, 'chilonzor');
    assert.ok(nearest.distance < 20);

    for (const d of TASHKENT_12_DISTRICTS) {
      const roads = generateDistrictRoads(d);
      const buildings = generateDistrictBuildings(d);
      assert.ok(roads.length >= 4, `${d.id} roads generated`);
      assert.ok(buildings.length >= 10, `${d.id} buildings generated`);
      assert.ok(
        buildings.some((b) => b.kind === 'landmark'),
        `${d.id} should contain a landmark footprint`,
      );
    }
  });
});

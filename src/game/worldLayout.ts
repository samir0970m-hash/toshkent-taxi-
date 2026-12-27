import {
  CITY_HALF_SIZE,
  DISTRICTS,
  FARGONA_CENTER_X,
  FARGONA_HALF_X,
  FARGONA_HALF_Z,
  FARGONA_XS,
  FARGONA_ZS,
  HIGHWAY_X_END,
  HIGHWAY_X_START,
  HIGHWAY_Z,
  ROAD_WIDTH,
  ROAD_XS,
  ROAD_ZS,
} from './data';
import { TASHKENT_12_DISTRICTS } from './tashkentDistrictsCatalog';
import {
  DUBAI_8_DISTRICTS,
  DUBAI_EXPANDED_BOUNDS,
  findNearestDubaiDistrict,
  isInsideDubaiCity,
} from './dubaiDistrictsCatalog';
import type { BuildingCollider, RoutePoint } from './types';
import { EXPANDED_WORLD_BOUNDS } from './worldExpansionCatalog';

export const SPAWN_POINT = {
  x: 5.4,
  z: 62,
  heading: Math.PI, // Facing north (-Z) straight along Amir Temur Avenue beside the BRT lane toward the Monument & Hotel Uzbekistan!
};

/**
 * Pure terrain elevation function shared between 3D mesh generation and vehicle/prop grounding.
 * Flat inside Toshkent, Farg‘ona, Samarqand, Buxoro, Qamchiq Highway, M39, and Ipak Yo‘li corridors.
 */
export function groundHeightAt(x: number, z: number): number {
  // Flat Toshkent urban basin
  if (Math.abs(x) < CITY_HALF_SIZE + 32 && Math.abs(z) < CITY_HALF_SIZE + 32) {
    return 0;
  }

  // Flat Istirohat Bog‘i (Amusement Park) basin + connecting avenue
  if (Math.abs(x) < 165 && z >= 520 && z <= 920) {
    return 0;
  }

  // Flat Ispaniya (Madrid / Barselona) basin + connector boulevard
  if (x >= -140 && x <= 520 && z >= 900 && z <= 1560) {
    return 0;
  }

  // Flat Dubay (Full Expanded 8-District Metropolis: Downtown -> Palm Jumeirah)
  if (
    x >= 500 &&
    x <= DUBAI_EXPANDED_BOUNDS.maxX + 20 &&
    z >= DUBAI_EXPANDED_BOUNDS.minZ &&
    z <= DUBAI_EXPANDED_BOUNDS.maxZ + 20
  ) {
    return 0;
  }

  // Flat basins for all 12 real geographic Tashkent districts
  for (const d of TASHKENT_12_DISTRICTS) {
    if (Math.abs(x - d.centerX) <= d.radius + 36 && Math.abs(z - d.centerZ) <= d.radius + 36) {
      return 0;
    }
  }

  // Flat Samarqand urban basin
  if (x >= -1860 && x <= -1040 && z >= -360 && z <= 360) {
    return 0;
  }

  // Flat Buxoro urban basin
  if (x >= -1860 && x <= -1040 && z >= -1430 && z <= -770) {
    return 0;
  }

  // Flat M39 highway corridor (Toshkent <-> Samarqand)
  if (x >= -1060 && x <= -510 && Math.abs(z) < 26) {
    return 0;
  }

  // Flat Ipak Yo‘li highway corridor (Samarqand <-> Buxoro)
  if (Math.abs(x + 1450) < 26 && z >= -790 && z <= -350) {
    return 0;
  }

  // Flat Farg‘ona valley city basin
  if (
    x > FARGONA_CENTER_X - FARGONA_HALF_X - 32 &&
    x < FARGONA_CENTER_X + FARGONA_HALF_X + 34 &&
    Math.abs(z) < FARGONA_HALF_Z + 32
  ) {
    return 0;
  }

  // Flat Qamchiq Dovoni highway corridor
  if (x >= HIGHWAY_X_START - 32 && x <= HIGHWAY_X_END + 32) {
    const distFromHighway = Math.abs(z - HIGHWAY_Z);
    if (distFromHighway < 26) {
      return 0;
    }
    const slopeT = Math.min(1, (distFromHighway - 26) / 115);
    const smoothSlope = slopeT * slopeT * (3 - 2 * slopeT);
    const passRidge =
      48 + Math.sin(x * 0.022) * 18 + Math.cos(z * 0.018) * 14 + Math.max(0, Math.sin((x - 520) * 0.008)) * 42;
    return Math.max(0, smoothSlope * passRidge);
  }

  // Outer perimeter mountain ring around all four valleys
  const distToToshkent = Math.max(0, Math.max(Math.abs(x) - (CITY_HALF_SIZE + 32), Math.abs(z) - (CITY_HALF_SIZE + 32)));
  const distToFargona = Math.max(
    0,
    Math.max(Math.abs(x - FARGONA_CENTER_X) - (FARGONA_HALF_X + 32), Math.abs(z) - (FARGONA_HALF_Z + 32)),
  );
  const distToSamarqand = Math.max(0, Math.max(Math.abs(x + 1450) - 410, Math.abs(z) - 360));
  const distToBuxoro = Math.max(0, Math.max(Math.abs(x + 1450) - 410, Math.abs(z + 1100) - 330));
  const distToPark = Math.max(0, Math.max(Math.abs(x) - 165, Math.max(520 - z, z - 920)));
  const distToSpain = Math.max(0, Math.max(Math.abs(x - 200) - 340, Math.abs(z - 1280) - 280));
  const distToDubai = Math.max(
    0,
    Math.max(
      DUBAI_EXPANDED_BOUNDS.minX - x,
      x - (DUBAI_EXPANDED_BOUNDS.maxX + 20),
      DUBAI_EXPANDED_BOUNDS.minZ - z,
      z - (DUBAI_EXPANDED_BOUNDS.maxZ + 20),
    ),
  );
  let distToTashkentDistrict = Infinity;
  for (const d of TASHKENT_12_DISTRICTS) {
    const dd = Math.max(0, Math.max(Math.abs(x - d.centerX) - (d.radius + 36), Math.abs(z - d.centerZ) - (d.radius + 36)));
    if (dd < distToTashkentDistrict) distToTashkentDistrict = dd;
  }
  const minDist = Math.min(
    distToToshkent,
    distToFargona,
    distToSamarqand,
    distToBuxoro,
    distToPark,
    distToSpain,
    distToDubai,
    distToTashkentDistrict,
  );
  const edgeT = Math.max(0, Math.min(1, minDist / 190));
  const smooth = edgeT * edgeT * (3 - 2 * edgeT);

  const wave1 = Math.sin(x * 0.011 + 0.5) * Math.cos(z * 0.012 - 0.3) * 20;
  const wave2 = Math.sin(x * 0.024 - z * 0.02) * 10;
  const ridge = Math.max(0, Math.sin(x * 0.008 - z * 0.01)) * 58;
  return Math.max(0, smooth * (38 + wave1 + wave2 + ridge));
}

/**
 * Returns true if point (x, z) lies on an asphalt road avenue, highway,
 * roundabout, or regional city grid.
 */
export function isOnRoad(x: number, z: number, pad = 0): boolean {
  const half = ROAD_WIDTH / 2 + pad;
  // Amir Temur central roundabout
  const r = Math.hypot(x, z);
  if (r >= 14 - pad && r <= 32 + pad) return true;

  // Istirohat bog‘i avenue, Ispaniya plaza roads, and Dubay Marina boulevards
  if (Math.abs(x) <= half + 4 && z >= 520 && z <= 820) return true;
  if (Math.abs(x - 200) <= 180 && Math.abs(z - 1280) <= 150) return true;
  if (x >= 830 && x <= 1455 && Math.abs(z - 1150) <= half + 6) return true;
  if (Math.abs(x - 1080) <= half + 6 && z >= 930 && z <= 1370) return true;
  if (Math.abs(x - 1120) <= half + 6 && z >= 1140 && z <= 2140) return true;
  if (x >= 770 && x <= 1465 && (Math.abs(z - 1520) <= half + 5 || Math.abs(z - 1850) <= half + 5)) return true;
  for (const d of DUBAI_8_DISTRICTS) {
    if (Math.hypot(x - d.centerX, z - d.centerZ) <= 28) return true;
  }

  // 12 Tashkent districts primary cross-arteries & local roads
  for (const d of TASHKENT_12_DISTRICTS) {
    if (Math.abs(x - d.centerX) <= d.radius && Math.abs(z - d.centerZ) <= d.radius) {
      if (Math.abs(x - d.centerX) <= half + 2 || Math.abs(z - d.centerZ) <= half + 2) return true;
      if (
        Math.abs(Math.abs(x - d.centerX) - d.radius * 0.55) <= half * 0.68 ||
        Math.abs(Math.abs(z - d.centerZ) - d.radius * 0.55) <= half * 0.68
      ) {
        return true;
      }
    }
  }

  // M39 highway (Toshkent <-> Samarqand)
  if (x >= -1060 - pad && x <= -510 + pad && Math.abs(z) <= half + 3) {
    return true;
  }

  // Ipak Yo‘li highway (Samarqand <-> Buxoro)
  if (Math.abs(x + 1450) <= half + 3 && z >= -790 - pad && z <= -350 + pad) {
    return true;
  }

  // Samarqand & Buxoro central avenues
  if (x >= -1840 - pad && x <= -1060 + pad && z >= -340 - pad && z <= 340 + pad) {
    if (Math.abs(z) <= half + 4 || Math.abs(x + 1450) <= half + 4) return true;
  }
  if (x >= -1840 - pad && x <= -1060 + pad && z >= -1410 - pad && z <= -790 + pad) {
    if (Math.abs(z + 1100) <= half + 4 || Math.abs(x + 1450) <= half + 4) return true;
  }

  // Qamchiq Highway connecting Toshkent <-> Farg‘ona
  if (x >= HIGHWAY_X_START - pad && x <= HIGHWAY_X_END + pad && Math.abs(z - HIGHWAY_Z) <= half + 3) {
    return true;
  }

  // Toshkent grid
  for (const rx of ROAD_XS) {
    if (Math.abs(x - rx) <= half && Math.abs(z) <= CITY_HALF_SIZE) return true;
  }
  for (const rz of ROAD_ZS) {
    if (Math.abs(z - rz) <= half && Math.abs(x) <= CITY_HALF_SIZE) return true;
  }

  // Farg‘ona grid
  for (const fx of FARGONA_XS) {
    if (Math.abs(x - fx) <= half && Math.abs(z) <= FARGONA_HALF_Z) return true;
  }
  for (const fz of FARGONA_ZS) {
    if (
      Math.abs(z - fz) <= half &&
      x >= FARGONA_CENTER_X - FARGONA_HALF_X &&
      x <= FARGONA_CENTER_X + FARGONA_HALF_X
    ) {
      return true;
    }
  }
  return false;
}

/**
 * Returns which major city/zone the player is currently in.
 */
export function getCityName(x: number, z = 0): string {
  for (const d of TASHKENT_12_DISTRICTS) {
    if (Math.hypot(x - d.centerX, z - d.centerZ) <= d.radius * 1.02) {
      return `Toshkent · ${d.name}`;
    }
  }
  if (isInsideDubaiCity(x, z)) {
    const nearest = findNearestDubaiDistrict(x, z);
    return `Dubay · ${nearest.district.name}`;
  }
  if (x >= -140 && x <= 520 && z >= 1020 && z <= 1560) return 'Ispaniya';
  if (Math.abs(x) <= 165 && z >= 620 && z <= 900) return 'Istirohat bog‘i';
  if (x < -820 && z < -580) return 'Buxoro';
  if (x < -820 && z > 580) return 'Xiva';
  if (x < -820) return 'Samarqand';
  if (x < -520) return 'M39 trassa';
  if (x < HIGHWAY_X_START + 55) return 'Toshkent';
  if (x < HIGHWAY_X_END - 45) return 'Qamchiq dovoni';
  return 'Farg‘ona';
}

/**
 * Returns the nearest district name for HUD display.
 */
export function getDistrictName(x: number, z: number): string {
  let bestName = 'Markaz';
  let bestScore = Infinity;
  for (const d of DISTRICTS) {
    const dist = Math.hypot(x - d.x, z - d.z) - d.radius * 0.25;
    if (dist < bestScore) {
      bestScore = dist;
      bestName = d.name;
    }
  }
  return bestName;
}

function nearestCoord(val: number, list: number[]): number {
  let best = list[0];
  let bestD = Math.abs(val - best);
  for (let i = 1; i < list.length; i++) {
    const d = Math.abs(val - list[i]);
    if (d < bestD) {
      bestD = d;
      best = list[i];
    }
  }
  return best;
}

/**
 * Computes a clean yellow road-following route polyline between two world coordinates.
 * Automatically routes across Qamchiq Dovoni highway when travelling between Toshkent and Farg‘ona!
 */
export function computeRoadRoute(
  fromX: number,
  fromZ: number,
  toX: number,
  toZ: number,
): RoutePoint[] {
  const pts: RoutePoint[] = [{ x: fromX, z: fromZ }];
  const fromCity = fromX < 580 ? 'toshkent' : fromX > 1420 ? 'fargona' : 'highway';
  const toCity = toX < 580 ? 'toshkent' : toX > 1420 ? 'fargona' : 'highway';

  if (fromCity === toCity && fromCity === 'highway') {
    pts.push({ x: fromX, z: HIGHWAY_Z });
    pts.push({ x: toX, z: HIGHWAY_Z });
    pts.push({ x: toX, z: toZ });
    return pts;
  }

  if (fromCity !== toCity) {
    // Route cleanly onto nearest avenue -> HIGHWAY_Z -> cross Qamchiq -> target avenue -> destination
    const startXs = fromCity === 'fargona' ? FARGONA_XS : ROAD_XS;
    const endXs = toCity === 'fargona' ? FARGONA_XS : ROAD_XS;

    if (fromCity !== 'highway') {
      const sx = nearestCoord(fromX, startXs);
      pts.push({ x: sx, z: fromZ });
      pts.push({ x: sx, z: HIGHWAY_Z });
    } else {
      pts.push({ x: fromX, z: HIGHWAY_Z });
    }

    if (toCity !== 'highway') {
      const ex = nearestCoord(toX, endXs);
      pts.push({ x: ex, z: HIGHWAY_Z });
      pts.push({ x: ex, z: toZ });
    } else {
      pts.push({ x: toX, z: HIGHWAY_Z });
    }
    pts.push({ x: toX, z: toZ });
    return pts;
  }

  // Same city orthogonal grid route
  const xs = fromCity === 'fargona' ? FARGONA_XS : ROAD_XS;
  const zs = fromCity === 'fargona' ? FARGONA_ZS : ROAD_ZS;
  const sx = nearestCoord(fromX, xs);
  const sz = nearestCoord(fromZ, zs);
  const ex = nearestCoord(toX, xs);
  const ez = nearestCoord(toZ, zs);

  if (Math.abs(fromX - sx) < Math.abs(fromZ - sz)) {
    pts.push({ x: sx, z: fromZ });
    pts.push({ x: sx, z: ez });
    pts.push({ x: ex, z: ez });
  } else {
    pts.push({ x: fromX, z: sz });
    pts.push({ x: ex, z: sz });
    pts.push({ x: ex, z: ez });
  }
  pts.push({ x: toX, z: toZ });
  return pts;
}

/**
 * Resolves a circle (vehicle) against an array of building AABB colliders and the expanded world bounds.
 */
export function resolveBuildingCollisions(
  x: number,
  z: number,
  radius: number,
  colliders: BuildingCollider[],
): { x: number; z: number; collided: boolean; nx: number; nz: number } {
  let outX = x;
  let outZ = z;
  let collided = false;
  let nx = 0;
  let nz = 0;

  // Expanded world outer bounds (Buxoro + Samarqand + Toshkent + Qamchiq + Farg‘ona!)
  if (outX < EXPANDED_WORLD_BOUNDS.minX) {
    outX = EXPANDED_WORLD_BOUNDS.minX;
    collided = true;
    nx = 1;
  } else if (outX > EXPANDED_WORLD_BOUNDS.maxX) {
    outX = EXPANDED_WORLD_BOUNDS.maxX;
    collided = true;
    nx = -1;
  }
  if (outZ < EXPANDED_WORLD_BOUNDS.minZ) {
    outZ = EXPANDED_WORLD_BOUNDS.minZ;
    collided = true;
    nz = 1;
  } else if (outZ > EXPANDED_WORLD_BOUNDS.maxZ) {
    outZ = EXPANDED_WORLD_BOUNDS.maxZ;
    collided = true;
    nz = -1;
  }

  // Reinforced steel guardrail clamp along Qamchiq Dovoni canyon highway matching visible barriers!
  if (
    outX > HIGHWAY_X_START + 20 &&
    outX < HIGHWAY_X_END - 20 &&
    Math.abs(outZ - HIGHWAY_Z) < 28
  ) {
    const passLimit = 10.6;
    if (outZ < HIGHWAY_Z - passLimit) {
      outZ = HIGHWAY_Z - passLimit;
      collided = true;
      nz = 1;
    } else if (outZ > HIGHWAY_Z + passLimit) {
      outZ = HIGHWAY_Z + passLimit;
      collided = true;
      nz = -1;
    }
  }

  for (let i = 0; i < colliders.length; i++) {
    const c = colliders[i];
    const closestX = Math.max(c.minX, Math.min(outX, c.maxX));
    const closestZ = Math.max(c.minZ, Math.min(outZ, c.maxZ));
    const dx = outX - closestX;
    const dz = outZ - closestZ;
    const distSq = dx * dx + dz * dz;

    if (distSq < radius * radius) {
      collided = true;
      if (distSq > 0.0001) {
        const dist = Math.sqrt(distSq);
        const push = radius - dist;
        const cnx = dx / dist;
        const cnz = dz / dist;
        outX += cnx * push;
        outZ += cnz * push;
        nx = cnx;
        nz = cnz;
      } else {
        const penLeft = Math.abs(outX - c.minX);
        const penRight = Math.abs(c.maxX - outX);
        const penTop = Math.abs(outZ - c.minZ);
        const penBottom = Math.abs(c.maxZ - outZ);
        const minPen = Math.min(penLeft, penRight, penTop, penBottom);
        if (minPen === penLeft) {
          outX = c.minX - radius;
          nx = -1;
          nz = 0;
        } else if (minPen === penRight) {
          outX = c.maxX + radius;
          nx = 1;
          nz = 0;
        } else if (minPen === penTop) {
          outZ = c.minZ - radius;
          nx = 0;
          nz = -1;
        } else {
          outZ = c.maxZ + radius;
          nx = 0;
          nz = 1;
        }
      }
    }
  }

  return { x: outX, z: outZ, collided, nx, nz };
}

/**
 * Check if a point falls inside Anhor canal in Toshkent.
 */
export function isOverCanal(x: number, z: number): boolean {
  if (x > 25) return false;
  const canalCenterX = -56 + Math.sin(z * 0.006) * 22;
  return Math.abs(x - canalCenterX) < 10;
}

/**
 * Returns true when an Anhor canal crossing carries an east-west road bridge.
 */
export function isOnCanalBridge(x: number, z: number): boolean {
  if (!isOverCanal(x, z)) return false;
  return ROAD_ZS.some((rz) => Math.abs(z - rz) <= ROAD_WIDTH / 2 + 2.5);
}

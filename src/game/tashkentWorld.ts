import * as THREE from 'three';
import {
  CITY_HALF_SIZE,
  FARGONA_CENTER_X,
  FARGONA_HALF_X,
  FARGONA_HALF_Z,
  FARGONA_XS,
  FARGONA_ZS,
  GAS_STATIONS,
  HIGHWAY_X_END,
  HIGHWAY_X_START,
  HIGHWAY_Z,
  HOUSES,
  ROAD_WIDTH,
  ROAD_XS,
  ROAD_ZS,
  SHOP_LOCATIONS,
  TRAFFIC_LIGHT_INTERSECTIONS,
} from './data';
import { ALL_NEW_HUB_POINTS } from './lifeCatalog';
import type { SignalColor } from './rules';
import type { ProceduralTextureSet } from './textures';
import type { BuildingCollider, HouseId, WeatherMode } from './types';
import { groundHeightAt, isOnRoad, isOverCanal } from './worldLayout';
import { buildLuxuryVilla, buildNeighborhoodVilla } from './architecture';
import { RESERVED_FACILITY_BOXES } from './cityFacilitiesRules';
import { AI_NPCS } from './npcs';
import { buildUzbekTree, UZBEK_TREE_SPECIES } from './trees';

export interface HouseVisual {
  id: HouseId;
  group: THREE.Group;
  ownedMarker: THREE.Group;
  windowMat: THREE.MeshStandardMaterial;
  ledMat: THREE.MeshStandardMaterial;
}

export interface TashkentWorldHandle {
  group: THREE.Group;
  colliders: BuildingCollider[];
  houseVisuals: Map<HouseId, HouseVisual>;
  lampBulbMat: THREE.MeshStandardMaterial;
  buildingWindowMats: THREE.MeshStandardMaterial[];
  beaconLightMat: THREE.MeshStandardMaterial;
  fountainDrops: THREE.Mesh[];
  waterTex: THREE.CanvasTexture;
  updateOwnedHouses: (owned: HouseId[]) => void;
  updateEnvironment: (elapsed: number, nightFactor: number, weather?: 'clear' | 'rain' | 'snow') => void;
  updateInteractiveWorld: (elapsed: number, playerX: number, playerZ: number, dt: number) => void;
  updateTrafficLights: (ew: SignalColor, ns: SignalColor) => void;
  setWeatherSurface: (weather: WeatherMode) => void;
  dispose: () => void;
}

function makeHighwaySignTexture(topText: string, subText: string): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 160;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#0f6a3e';
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 10;
  ctx.strokeRect(10, 10, c.width - 20, c.height - 20);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 54px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(topText, c.width / 2, 62);
  ctx.fillStyle = '#facc15';
  ctx.font = 'bold 34px sans-serif';
  ctx.fillText(subText, c.width / 2, 118);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function makeFacadeSignTexture(text: string, bg: string, fg: string): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 64;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.fillStyle = fg;
  ctx.font = 'bold 40px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, c.width / 2, c.height / 2 + 2);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function buildTashkentWorld(textures: ProceduralTextureSet): TashkentWorldHandle {
  const group = new THREE.Group();
  const colliders: BuildingCollider[] = [];
  const ownedGeos: THREE.BufferGeometry[] = [];
  const ownedMats: THREE.Material[] = [];
  const ownedTexs: THREE.Texture[] = [];
  const houseVisuals = new Map<HouseId, HouseVisual>();
  const buildingWindowMats: THREE.MeshStandardMaterial[] = [];
  const villaLedMats: THREE.MeshStandardMaterial[] = [];
  const fountainDrops: THREE.Mesh[] = [];
  const hiltonFountainJets: THREE.Mesh[] = [];
  const clouds: THREE.Group[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    ownedGeos.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    ownedMats.push(m);
    return m;
  };
  const trackTex = <T extends THREE.Texture>(t: T): T => {
    ownedTexs.push(t);
    return t;
  };

  const addCollider = (cx: number, cz: number, sx: number, sz: number, height: number, kind?: string) => {
    colliders.push({
      minX: cx - sx / 2,
      maxX: cx + sx / 2,
      minZ: cz - sz / 2,
      maxZ: cz + sz / 2,
      height,
      kind,
    });
  };

  // 1. MASSIVE ENLARGED TERRAIN (3800 x 1950m centered at x=820!)
  const terrainGeo = trackGeo(new THREE.PlaneGeometry(3800, 1950, 96, 48));
  terrainGeo.rotateX(-Math.PI / 2);
  terrainGeo.translate(820, 0, 0);
  const posAttr = terrainGeo.attributes.position as THREE.BufferAttribute;
  const colors = new Float32Array(posAttr.count * 3);
  const cTmp = new THREE.Color();

  for (let i = 0; i < posAttr.count; i++) {
    const x = posAttr.getX(i);
    const z = posAttr.getZ(i);
    const h = groundHeightAt(x, z);
    posAttr.setY(i, h);

    if (h < 1.5) cTmp.setHex(0x6b934d);
    else if (h < 22) cTmp.setHex(0x88995a);
    else if (h < 50) cTmp.setHex(0x7c7466);
    else cTmp.setHex(0xedf2f7);
    colors[i * 3] = cTmp.r;
    colors[i * 3 + 1] = cTmp.g;
    colors[i * 3 + 2] = cTmp.b;
  }
  terrainGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  terrainGeo.computeVertexNormals();

  const terrainMat = trackMat(
    new THREE.MeshStandardMaterial({
      vertexColors: true,
      map: textures.grass,
      color: 0xffffff,
      roughness: 0.92,
    }),
  );
  const terrain = new THREE.Mesh(terrainGeo, terrainMat);
  terrain.receiveShadow = true;
  group.add(terrain);

  const urbanBaseMat = trackMat(
    new THREE.MeshStandardMaterial({ map: textures.sidewalk, color: 0xd6d1c6, roughness: 0.88 }),
  );
  const urbanBase = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(CITY_HALF_SIZE * 2, CITY_HALF_SIZE * 2)),
    urbanBaseMat,
  );
  urbanBase.rotation.x = -Math.PI / 2;
  urbanBase.position.y = 0.02;
  urbanBase.receiveShadow = true;
  group.add(urbanBase);

  const fargonaBase = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(FARGONA_HALF_X * 2 + 16, FARGONA_HALF_Z * 2)),
    urbanBaseMat,
  );
  fargonaBase.rotation.x = -Math.PI / 2;
  fargonaBase.position.set(FARGONA_CENTER_X, 0.02, 0);
  fargonaBase.receiveShadow = true;
  group.add(fargonaBase);

  // 2. ANHOR CANAL (-56 + sin(z * 0.006) * 22 matching worldLayout.ts!)
  const canalPts: THREE.Vector3[] = [];
  for (let z = -CITY_HALF_SIZE - 40; z <= CITY_HALF_SIZE + 40; z += 28) {
    canalPts.push(new THREE.Vector3(-56 + Math.sin(z * 0.006) * 22, 0.06, z));
  }
  const canalCurve = new THREE.CatmullRomCurve3(canalPts);
  const canalRibbonGeo = trackGeo(new THREE.BufferGeometry());
  const segs = 80;
  const canalHalfW = 8.4;
  const cVerts: number[] = [];
  const cUvs: number[] = [];
  const cIdx: number[] = [];
  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    const p = canalCurve.getPoint(t);
    const tan = canalCurve.getTangent(t);
    const nx = -tan.z;
    const nz = tan.x;
    cVerts.push(p.x + nx * canalHalfW, 0.055, p.z + nz * canalHalfW);
    cVerts.push(p.x - nx * canalHalfW, 0.055, p.z - nz * canalHalfW);
    cUvs.push(0, t * 18, 1, t * 18);
    if (i < segs) {
      const base = i * 2;
      cIdx.push(base, base + 1, base + 2, base + 1, base + 3, base + 2);
    }
  }
  canalRibbonGeo.setAttribute('position', new THREE.Float32BufferAttribute(cVerts, 3));
  canalRibbonGeo.setAttribute('uv', new THREE.Float32BufferAttribute(cUvs, 2));
  canalRibbonGeo.setIndex(cIdx);
  canalRibbonGeo.computeVertexNormals();

  const canalMat = trackMat(
    new THREE.MeshStandardMaterial({ map: textures.water, color: 0xffffff, roughness: 0.14, metalness: 0.28 }),
  );
  group.add(new THREE.Mesh(canalRibbonGeo, canalMat));

  // 3. ROAD NETWORK (1120x1120m Toshkent + 960m Qamchiq Highway + 730x880m Farg‘ona!)
  const roadMatV = trackMat(
    new THREE.MeshStandardMaterial({ map: textures.asphaltV, roughness: 0.85, polygonOffset: true, polygonOffsetFactor: -1 }),
  );
  const roadMatH = trackMat(
    new THREE.MeshStandardMaterial({ map: textures.asphaltH, roughness: 0.85, polygonOffset: true, polygonOffsetFactor: -1 }),
  );
  const junctionMat = trackMat(
    new THREE.MeshStandardMaterial({ map: textures.crosswalk, roughness: 0.85, polygonOffset: true, polygonOffsetFactor: -2 }),
  );
  const highwayMat = trackMat(
    new THREE.MeshStandardMaterial({ map: textures.asphaltH, color: 0xd9e1e8, roughness: 0.82, polygonOffset: true, polygonOffsetFactor: -1 }),
  );

  const roadLen = CITY_HALF_SIZE * 2;
  const vRoadGeo = trackGeo(new THREE.PlaneGeometry(ROAD_WIDTH, roadLen));
  const hRoadGeo = trackGeo(new THREE.PlaneGeometry(roadLen, ROAD_WIDTH));
  const jGeo = trackGeo(new THREE.PlaneGeometry(ROAD_WIDTH + 0.4, ROAD_WIDTH + 0.4));

  for (const rx of ROAD_XS) {
    const m = new THREE.Mesh(vRoadGeo, roadMatV);
    m.rotation.x = -Math.PI / 2;
    m.position.set(rx, 0.08, 0);
    m.receiveShadow = true;
    group.add(m);
  }
  for (const rz of ROAD_ZS) {
    const m = new THREE.Mesh(hRoadGeo, roadMatH);
    m.rotation.x = -Math.PI / 2;
    m.position.set(0, 0.09, rz);
    m.receiveShadow = true;
    group.add(m);
  }
  for (const rx of ROAD_XS) {
    for (const rz of ROAD_ZS) {
      const m = new THREE.Mesh(jGeo, junctionMat);
      m.rotation.x = -Math.PI / 2;
      m.position.set(rx, 0.1, rz);
      m.receiveShadow = true;
      group.add(m);
    }
  }

  // MODERN BRT BOULEVARD on x = 0 (light-blue center bus lane + white dashed line + red bike strips!)
  const brtMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x2f7e96,
      roughness: 0.62,
      metalness: 0.08,
      polygonOffset: true,
      polygonOffsetFactor: -3,
    }),
  );
  const brtDashMat = trackMat(
    new THREE.MeshBasicMaterial({ color: 0xf8fafc, polygonOffset: true, polygonOffsetFactor: -5 }),
  );
  const bikeLaneMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xb45353, roughness: 0.72, polygonOffset: true, polygonOffsetFactor: -2 }),
  );
  const brtSegs: Array<[number, number]> = [
    [32, CITY_HALF_SIZE - 8],
    [-CITY_HALF_SIZE + 8, -32],
  ];
  for (const [zStart, zEnd] of brtSegs) {
    const len = zEnd - zStart;
    const zMid = (zStart + zEnd) / 2;
    const strip = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(5.6, len)), brtMat);
    strip.rotation.x = -Math.PI / 2;
    strip.position.set(0, 0.115, zMid);
    strip.receiveShadow = true;
    group.add(strip);

    // Side bike strips matching the modern Tashkent avenue photo!
    for (const side of [-1, 1]) {
      const edgeLine = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(0.24, len)), brtDashMat);
      edgeLine.rotation.x = -Math.PI / 2;
      edgeLine.position.set(side * 2.85, 0.12, zMid);
      group.add(edgeLine);

      const bike = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(1.1, len)), bikeLaneMat);
      bike.rotation.x = -Math.PI / 2;
      bike.position.set(side * (ROAD_WIDTH / 2 + 0.65), 0.085, zMid);
      bike.receiveShadow = true;
      group.add(bike);
    }

    const dashGeoBrt = trackGeo(new THREE.PlaneGeometry(0.22, 4.2));
    for (let dz = zStart + 8; dz < zEnd - 8; dz += 12) {
      if (ROAD_ZS.some((rz) => Math.abs(dz - rz) < 12)) continue;
      const d = new THREE.Mesh(dashGeoBrt, brtDashMat);
      d.rotation.x = -Math.PI / 2;
      d.position.set(0, 0.122, dz);
      group.add(d);
    }
  }

  // White Y-shaped futuristic BRT streetlamp arches along x = 0!
  const yPoleMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.25, metalness: 0.4 }));
  const yBaseMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.35, metalness: 0.3 }));
  const lampBulbMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xfffbeb, emissive: 0xfde68a, emissiveIntensity: 0.32, roughness: 0.2 }),
  );
  const yPositions: Array<[number, number]> = [];
  for (const zStart of [38, -38]) {
    const dir = zStart > 0 ? 1 : -1;
    for (let dist = 0; dist <= 460; dist += 38) {
      const z = zStart + dir * dist;
      if (Math.abs(z) > 510) continue;
      if (z > 56 && z < 88) continue; // Keep spawn chase camera sightline completely clear!
      if (ROAD_ZS.some((rz) => Math.abs(z - rz) < 13)) continue;
      yPositions.push([-3.05, z], [3.05, z]);
    }
  }
  const yBaseGeo = trackGeo(new THREE.BoxGeometry(0.38, 1.3, 0.38));
  const yStemGeo = trackGeo(new THREE.CylinderGeometry(0.1, 0.14, 4.3, 6));
  const yArmGeo = trackGeo(new THREE.BoxGeometry(2.3, 0.14, 0.14));
  const yGlowGeo = trackGeo(new THREE.SphereGeometry(0.28, 8, 8));
  for (const [lx, lz] of yPositions) {
    const yg = new THREE.Group();
    yg.position.set(lx, 0, lz);
    const base = new THREE.Mesh(yBaseGeo, yBaseMat);
    base.position.y = 0.65;
    const stem = new THREE.Mesh(yStemGeo, yPoleMat);
    stem.position.y = 3.1;
    const armL = new THREE.Mesh(yArmGeo, yPoleMat);
    armL.position.set(-0.95, 5.7, 0);
    armL.rotation.z = -0.5;
    const armR = new THREE.Mesh(yArmGeo, yPoleMat);
    armR.position.set(0.95, 5.7, 0);
    armR.rotation.z = 0.5;
    const ring = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(0.32, 0.07, 6, 12)),
      yBaseMat,
    );
    ring.position.set(0, 5.15, 0);
    const b1 = new THREE.Mesh(yGlowGeo, lampBulbMat);
    b1.position.set(-1.95, 6.25, 0);
    const b2 = new THREE.Mesh(yGlowGeo, lampBulbMat);
    b2.position.set(1.95, 6.25, 0);
    yg.add(base, stem, armL, armR, ring, b1, b2);
    group.add(yg);
  }

  // Farg‘ona Grid
  const fVRoadGeo = trackGeo(new THREE.PlaneGeometry(ROAD_WIDTH, FARGONA_HALF_Z * 2));
  const fHRoadGeo = trackGeo(new THREE.PlaneGeometry(FARGONA_HALF_X * 2, ROAD_WIDTH));
  for (const fx of FARGONA_XS) {
    const m = new THREE.Mesh(fVRoadGeo, roadMatV);
    m.rotation.x = -Math.PI / 2;
    m.position.set(fx, 0.08, 0);
    m.receiveShadow = true;
    group.add(m);
  }
  for (const fz of FARGONA_ZS) {
    const m = new THREE.Mesh(fHRoadGeo, roadMatH);
    m.rotation.x = -Math.PI / 2;
    m.position.set(FARGONA_CENTER_X, 0.09, fz);
    m.receiveShadow = true;
    group.add(m);
  }
  for (const fx of FARGONA_XS) {
    for (const fz of FARGONA_ZS) {
      const m = new THREE.Mesh(jGeo, junctionMat);
      m.rotation.x = -Math.PI / 2;
      m.position.set(fx, 0.1, fz);
      m.receiveShadow = true;
      group.add(m);
    }
  }

  // 960m Qamchiq Dovoni Highway!
  const hwLen = HIGHWAY_X_END - HIGHWAY_X_START;
  const hwCenter = (HIGHWAY_X_START + HIGHWAY_X_END) / 2;
  const hwMesh = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(hwLen, 22)), highwayMat);
  hwMesh.rotation.x = -Math.PI / 2;
  hwMesh.position.set(hwCenter, 0.085, HIGHWAY_Z);
  hwMesh.receiveShadow = true;
  group.add(hwMesh);

  const dashMat = trackMat(new THREE.MeshBasicMaterial({ color: 0xfacc15 }));
  const dashGeo = trackGeo(new THREE.PlaneGeometry(6.8, 0.52));
  for (let hx = HIGHWAY_X_START + 12; hx < HIGHWAY_X_END - 10; hx += 18) {
    const d = new THREE.Mesh(dashGeo, dashMat);
    d.rotation.x = -Math.PI / 2;
    d.position.set(hx, 0.11, HIGHWAY_Z);
    group.add(d);
  }

  // Reinforced Qamchiq steel W-beam highway guardrails with vertical posts & red/white chevron reflectors!
  const railMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.36, metalness: 0.78 }));
  const concreteBarrierMat = trackMat(
    new THREE.MeshStandardMaterial({ map: textures.concreteBarrier, roughness: 0.78, metalness: 0.08 }),
  );
  const railGeo = trackGeo(new THREE.BoxGeometry(hwLen - 28, 0.56, 0.42));
  const railPostGeo = trackGeo(new THREE.BoxGeometry(0.28, 1.05, 0.28));
  const chevronMat = trackMat(new THREE.MeshBasicMaterial({ color: 0xef4444 }));
  for (const side of [-1, 1]) {
    const gz = HIGHWAY_Z + side * 12.1;
    const rail = new THREE.Mesh(railGeo, railMat);
    rail.position.set(hwCenter, 0.72, gz);
    group.add(rail);
    const curb = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(hwLen - 28, 0.42, 0.7)), concreteBarrierMat);
    curb.position.set(hwCenter, 0.22, gz);
    group.add(curb);
    for (let px = HIGHWAY_X_START + 24; px < HIGHWAY_X_END - 20; px += 22) {
      const post = new THREE.Mesh(railPostGeo, railMat);
      post.position.set(px, 0.52, gz);
      group.add(post);
      if (px % 44 === 0) {
        const ref = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.55, 0.24, 0.48)), chevronMat);
        ref.position.set(px, 0.82, gz);
        group.add(ref);
      }
    }
  }

  // Anhor Canal reinforced bridges (parapets + concrete jersey barriers + collision!) & riverbank guardrails
  const bridgeDeckMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.82 }));
  for (const rz of ROAD_ZS) {
    const cx = -56 + Math.sin(rz * 0.006) * 22;
    const deck = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(24, 0.48, ROAD_WIDTH + 3.2)), bridgeDeckMat);
    deck.position.set(cx, 0.02, rz);
    deck.receiveShadow = true;
    group.add(deck);
    for (const side of [-1, 1]) {
      const bz = rz + side * (ROAD_WIDTH / 2 + 1.25);
      const parapet = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(24.5, 1.05, 0.65)), concreteBarrierMat);
      parapet.position.set(cx, 0.6, bz);
      const topRail = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(24.5, 0.14, 0.26)), railMat);
      topRail.position.set(cx, 1.28, bz);
      group.add(parapet, topRail);
      addCollider(cx, bz, 24.5, 0.7, 1.4, 'bridge_barrier');
    }
  }

  // Concrete road edge curbs & corner hazard guardrails across Toshkent central avenues (with collision outside intersections!)
  const curbGeoV = trackGeo(new THREE.BoxGeometry(0.65, 0.34, 86));
  const curbGeoH = trackGeo(new THREE.BoxGeometry(86, 0.34, 0.65));
  for (const rx of [-260, -130, 0, 130, 260]) {
    for (const rz of [-260, -130, 0, 130, 260]) {
      const midZ = rz + 65;
      if (midZ < 500 && !(rx === 0 && Math.abs(midZ) < 95)) {
        for (const side of [-1, 1]) {
          const cx = rx + side * (ROAD_WIDTH / 2 + 0.95);
          const curb = new THREE.Mesh(curbGeoV, concreteBarrierMat);
          curb.position.set(cx, 0.17, midZ);
          curb.receiveShadow = true;
          group.add(curb);
          // Leave driveway openings near gas stations / shops while blocking reckless off-road crashes on outer corners
          if (Math.abs(rx) >= 130 && Math.abs(midZ) >= 130) {
            addCollider(cx, midZ, 0.75, 22, 0.9, 'road_barrier');
            const guard = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.28, 0.62, 22)), railMat);
            guard.position.set(cx, 0.62, midZ);
            group.add(guard);
          }
        }
      }
      const midX = rx + 65;
      if (midX < 500 && !(rz === 0 && Math.abs(midX) < 95) && !isOverCanal(midX, rz)) {
        for (const side of [-1, 1]) {
          const cz = rz + side * (ROAD_WIDTH / 2 + 0.95);
          const curb = new THREE.Mesh(curbGeoH, concreteBarrierMat);
          curb.position.set(midX, 0.17, cz);
          curb.receiveShadow = true;
          group.add(curb);
        }
      }
    }
  }

  // Park benches for sitting AI NPCs
  const benchWoodMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x7c4a21, roughness: 0.75 }));
  for (const npc of AI_NPCS) {
    if (npc.pose !== 'sitting') continue;
    const bg = new THREE.Group();
    bg.position.set(npc.x, 0, npc.z);
    bg.rotation.y = npc.yaw;
    const seat = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.8, 0.1, 0.56)), benchWoodMat);
    seat.position.y = 0.48;
    const back = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.8, 0.46, 0.08)), benchWoodMat);
    back.position.set(0, 0.78, -0.24);
    for (const lx of [-0.75, 0.75]) {
      const leg = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.1, 0.46, 0.48)), railMat);
      leg.position.set(lx, 0.23, 0);
      bg.add(leg);
    }
    bg.add(seat, back);
    group.add(bg);
  }

  // 4 Qamchiq Mountain Pass Steel Arches
  const passArchMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.6, metalness: 0.4 }));
  for (const ax of [640, 880, 1120, 1360]) {
    const archGroup = new THREE.Group();
    archGroup.position.set(ax, 0, HIGHWAY_Z);
    const pillarGeo = trackGeo(new THREE.BoxGeometry(3.2, 15.5, 3.6));
    for (const sz of [-15, 15]) {
      const p = new THREE.Mesh(pillarGeo, passArchMat);
      p.position.set(0, 7.75, sz);
      archGroup.add(p);
    }
    const beam = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.6, 3.0, 33.5)), passArchMat);
    beam.position.set(0, 16, 0);
    archGroup.add(beam);
    const stripe = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(3.8, 0.6, 32)),
      trackMat(new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xd97706, emissiveIntensity: 0.35 })),
    );
    stripe.position.set(0, 14.7, 0);
    archGroup.add(stripe);
    group.add(archGroup);
  }

  // Overhead Green Uzbek Highway Gantries
  const steelMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xd9e1ea, roughness: 0.32, metalness: 0.72 }));
  const signToFargonaTex = trackTex(makeHighwaySignTexture('FARG‘ONA  →', 'QAMCHIQ DOVONI · 960 m'));
  const signToToshkentTex = trackTex(makeHighwaySignTexture('←  TOSHKENT', 'POYTAXT MARKAZI · 960 m'));

  const buildRoadGantry = (gx: number, tex: THREE.CanvasTexture, faceRight: boolean) => {
    const gg = new THREE.Group();
    gg.position.set(gx, 0, HIGHWAY_Z);
    for (const sz of [-12, 12]) {
      const p = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.3, 0.38, 10, 8)), steelMat);
      p.position.set(0, 5, sz);
      gg.add(p);
    }
    const bar = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.38, 0.48, 24.6)), steelMat);
    bar.position.set(0, 9.6, 0);
    gg.add(bar);
    const board = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(11.8, 3.6)),
      trackMat(new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide })),
    );
    board.position.set(faceRight ? -0.3 : 0.3, 8.9, 0);
    board.rotation.y = faceRight ? -Math.PI / 2 : Math.PI / 2;
    gg.add(board);
    group.add(gg);
  };
  buildRoadGantry(560, signToFargonaTex, true);
  buildRoadGantry(1440, signToToshkentTex, false);

  // Qamchiq Dovoni Choyxona (x=1000, z=-17)
  const choyGroup = new THREE.Group();
  choyGroup.position.set(1000, 0, -17);
  const woodMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x7c4a21, roughness: 0.78 }));
  const choyRoofMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.5 }));
  const choyFloor = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(19, 0.45, 9.8)), woodMat);
  choyFloor.position.y = 0.22;
  choyGroup.add(choyFloor);
  for (const px of [-8.2, 8.2]) {
    for (const pz of [-3.8, 3.8]) {
      const col = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.24, 0.28, 4.6, 8)), woodMat);
      col.position.set(px, 2.5, pz);
      choyGroup.add(col);
    }
  }
  const choyRoof = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(13, 3.1, 4)), choyRoofMat);
  choyRoof.rotation.y = Math.PI / 4;
  choyRoof.position.y = 6.0;
  choyRoof.scale.set(1.25, 1, 0.85);
  choyGroup.add(choyRoof);
  const tapchanColors = [0xdc2626, 0x0284c7, 0xf59e0b];
  for (let i = 0; i < 3; i++) {
    const tap = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(3.6, 0.7, 2.6)),
      trackMat(new THREE.MeshStandardMaterial({ color: tapchanColors[i], roughness: 0.7 })),
    );
    tap.position.set((i - 1) * 5.2, 0.75, 0.6);
    choyGroup.add(tap);
  }
  group.add(choyGroup);
  addCollider(1000, -17, 19, 8.5, 6, 'choyxona');

  // Gas / Metan Stations along the 960m pass!
  for (const gx of [740, 1260]) {
    const gasGroup = new THREE.Group();
    gasGroup.position.set(gx, 0, 17);
    const gasCanopy = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(16, 0.9, 8.6)),
      trackMat(new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.35 })),
    );
    gasCanopy.position.y = 5.2;
    const gasStripe = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(16.1, 0.34, 8.7)),
      trackMat(new THREE.MeshStandardMaterial({ color: 0x22c55e, emissive: 0x16a34a, emissiveIntensity: 0.45 })),
    );
    gasStripe.position.y = 5.75;
    gasGroup.add(gasCanopy, gasStripe);
    for (const px of [-6.2, 6.2]) {
      const p = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.45, 5.2, 0.45)), steelMat);
      p.position.set(px, 2.6, 0);
      gasGroup.add(p);
      const pump = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(1.1, 2.1, 0.7)),
        trackMat(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4 })),
      );
      pump.position.set(px * 0.45, 1.1, 0);
      gasGroup.add(pump);
    }
    group.add(gasGroup);
    addCollider(gx, 17, 15, 4.4, 5.5, 'gas_station');
  }

  // Amir Temur Central Roundabout & Equestrian Statue (0, 0)
  const roundaboutOuter = new THREE.Mesh(
    trackGeo(new THREE.RingGeometry(14, 32, 48)),
    trackMat(new THREE.MeshStandardMaterial({ color: 0x2c323b, roughness: 0.85 })),
  );
  roundaboutOuter.rotation.x = -Math.PI / 2;
  roundaboutOuter.position.set(0, 0.11, 0);
  roundaboutOuter.receiveShadow = true;
  group.add(roundaboutOuter);

  const plazaGrass = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(13.8, 14.2, 0.48, 36)),
    trackMat(new THREE.MeshStandardMaterial({ color: 0x4f8a42, roughness: 0.9 })),
  );
  plazaGrass.position.set(0, 0.24, 0);
  group.add(plazaGrass);

  const plazaRim = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(13.8, 0.48, 8, 40)),
    trackMat(new THREE.MeshStandardMaterial({ color: 0xd9cbb1, roughness: 0.65 })),
  );
  plazaRim.rotation.x = Math.PI / 2;
  plazaRim.position.set(0, 0.36, 0);
  group.add(plazaRim);

  const pedestalMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x6b3f2e, roughness: 0.55, metalness: 0.12 }));
  const bronzeMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xd4a437, roughness: 0.28, metalness: 0.85 }));
  const pBase = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(7.2, 1.5, 7.2)), pedestalMat);
  pBase.position.set(0, 1.0, 0);
  const pShaft = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(4.2, 5.2, 5.8)), pedestalMat);
  pShaft.position.set(0, 4.1, 0);
  const horseBody = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.5, 1.4, 3.8)), bronzeMat);
  horseBody.position.set(0, 7.7, 0);
  horseBody.rotation.x = -0.35;
  const horseNeck = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.9, 1.9, 0.9)), bronzeMat);
  horseNeck.position.set(0, 9.0, -1.3);
  horseNeck.rotation.x = 0.25;
  const rider = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.46, 0.66, 2.2, 8)), bronzeMat);
  rider.position.set(0, 9.5, -0.1);
  const riderArm = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.32, 1.4, 0.32)), bronzeMat);
  riderArm.position.set(0.5, 10.3, -0.4);
  riderArm.rotation.z = -0.45;
  group.add(pBase, pShaft, horseBody, horseNeck, rider, riderArm);
  addCollider(0, 0, 12.6, 12.6, 10, 'amir_temur');

  // 4. HOTEL UZBEKISTAN (iconic curved honeycomb near 58, -52!)
  const hotelGroup = new THREE.Group();
  hotelGroup.position.set(58, 0, -52);
  hotelGroup.rotation.y = -0.56;
  const hotelMat = trackMat(
    new THREE.MeshStandardMaterial({ map: textures.hotelUzbekistan, roughness: 0.58, metalness: 0.12 }),
  );
  const hotelWingL = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(18, 30, 8.2)), hotelMat);
  hotelWingL.position.set(-8.6, 15, 1.7);
  hotelWingL.rotation.y = 0.18;
  const hotelWingR = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(18, 30, 8.2)), hotelMat);
  hotelWingR.position.set(8.6, 15, 1.7);
  hotelWingR.rotation.y = -0.18;
  const hotelCore = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(7, 32, 8.8)),
    trackMat(new THREE.MeshStandardMaterial({ color: 0xe6dac4, roughness: 0.65 })),
  );
  hotelCore.position.set(0, 16, 0);
  const hotelCrown = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(36, 2.5, 9)),
    trackMat(new THREE.MeshStandardMaterial({ color: 0xf1e7d5, roughness: 0.6 })),
  );
  hotelCrown.position.set(0, 30.8, 1.2);
  hotelGroup.add(hotelWingL, hotelWingR, hotelCore, hotelCrown);
  group.add(hotelGroup);
  addCollider(58, -52, 26, 16, 32, 'hotel');

  // 5. TOSHKENT TELEMINORASI (195, -325)
  const tvGroup = new THREE.Group();
  tvGroup.position.set(195, 0, -325);
  const redStripeMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.42, metalness: 0.25 }));
  const deckGlassMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x0ea5e9, emissive: 0x0284c7, emissiveIntensity: 0.45, roughness: 0.14, metalness: 0.65 }),
  );
  const shaftLower = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(3.2, 6.6, 48, 12)), steelMat);
  shaftLower.position.y = 24;
  tvGroup.add(shaftLower);
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    const leg = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(1.15, 1.7, 46, 8)), steelMat);
    leg.position.set(Math.cos(a) * 8.6, 20, Math.sin(a) * 8.6);
    leg.lookAt(195, 44, -325);
    leg.rotation.x += Math.PI / 2;
    tvGroup.add(leg);
  }
  const deck1 = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(10.2, 7.6, 6.6, 20)), deckGlassMat);
  deck1.position.y = 50;
  const deckCap = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(8.4, 10.8, 2.6, 20)), redStripeMat);
  deckCap.position.y = 54;
  tvGroup.add(deck1, deckCap);
  for (let i = 0; i < 5; i++) {
    const seg = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(2.7 - i * 0.42, 3.1 - i * 0.42, 9.0, 10)),
      i % 2 === 0 ? steelMat : redStripeMat,
    );
    seg.position.y = 60 + i * 9.0;
    tvGroup.add(seg);
  }
  const antenna = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.24, 0.58, 22, 8)), steelMat);
  antenna.position.y = 112;
  tvGroup.add(antenna);
  const beaconLightMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xff3b3b, emissive: 0xff1e1e, emissiveIntensity: 2.2 }),
  );
  const beacon = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(1.3, 12, 10)), beaconLightMat);
  beacon.position.y = 123;
  tvGroup.add(beacon);
  group.add(tvGroup);
  addCollider(195, -325, 16, 16, 123, 'tv_tower');

  // 6. UPGRADED CHORSU BOZORI (-325, -325) with white pointed-arch glass arcade ring!
  const domeMat = trackMat(
    new THREE.MeshStandardMaterial({ map: textures.uzbekDome, roughness: 0.24, metalness: 0.28 }),
  );
  const arcadeWhiteMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35 }));
  const arcadeGlassMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x1e3a5f, roughness: 0.16, metalness: 0.72 }),
  );
  buildingWindowMats.push(arcadeGlassMat);

  const buildBazaar = (bx: number, bz: number, scale = 1, kind = 'bazaar', withArcade = false) => {
    const bGroup = new THREE.Group();
    bGroup.position.set(bx, 0, bz);
    const domeBase = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(22 * scale, 24 * scale, 9.5 * scale, 28)),
      trackMat(new THREE.MeshStandardMaterial({ color: 0xe6d8be, roughness: 0.72 })),
    );
    domeBase.position.y = 4.75 * scale;
    const chorsuDome = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(20.5 * scale, 28, 16, 0, Math.PI * 2, 0, Math.PI * 0.56)),
      domeMat,
    );
    chorsuDome.position.y = 9 * scale;
    const finial = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(1.2 * scale, 5.8 * scale, 8)), bronzeMat);
    finial.position.y = 31.5 * scale;
    bGroup.add(domeBase, chorsuDome, finial);

    if (withArcade) {
      for (let i = 0; i < 12; i++) {
        const ang = (i / 12) * Math.PI * 2;
        const archUnit = new THREE.Group();
        archUnit.position.set(Math.cos(ang) * 26.5 * scale, 0, Math.sin(ang) * 26.5 * scale);
        archUnit.rotation.y = -ang + Math.PI / 2;
        const pillar = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(8.5 * scale, 7.6 * scale, 3.8 * scale)), arcadeWhiteMat);
        pillar.position.y = 3.8 * scale;
        const glassWin = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(5.6 * scale, 5.2 * scale, 4.0 * scale)), arcadeGlassMat);
        glassWin.position.y = 3.4 * scale;
        const cap = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(4.2 * scale, 2.2 * scale, 4)), arcadeWhiteMat);
        cap.rotation.y = Math.PI / 4;
        cap.position.y = 8.4 * scale;
        archUnit.add(pillar, glassWin, cap);
        bGroup.add(archUnit);
      }
    } else {
      const awningColors = [0x0ea5e9, 0xf59e0b, 0x10b981, 0xe11d48];
      for (let i = 0; i < 8; i++) {
        const ang = (i / 8) * Math.PI * 2;
        const stall = new THREE.Mesh(
          trackGeo(new THREE.BoxGeometry(7 * scale, 4 * scale, 5.5 * scale)),
          trackMat(new THREE.MeshStandardMaterial({ color: awningColors[i % 4], roughness: 0.65 })),
        );
        stall.position.set(Math.cos(ang) * 26 * scale, 2 * scale, Math.sin(ang) * 26 * scale);
        stall.rotation.y = -ang;
        bGroup.add(stall);
      }
    }
    group.add(bGroup);
    addCollider(bx, bz, 42 * scale, 42 * scale, 30 * scale, kind);
  };
  buildBazaar(-325, -325, 1.18, 'chorsu', true);
  buildBazaar(1545, -325, 0.9, 'fargona_bozor', false);

  // 7. MINOR MASJIDI (65, -325) & UPGRADED HAZRATI IMOM (-195, -390)
  const buildMosque = (mx: number, mz: number, scale = 1) => {
    const mGroup = new THREE.Group();
    mGroup.position.set(mx, 0, mz);
    const marbleMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xf4f6f8, roughness: 0.35, metalness: 0.08 }));
    const mainHall = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(22 * scale, 11 * scale, 17 * scale)), marbleMat);
    mainHall.position.y = 5.5 * scale;
    const iwan = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(10 * scale, 15.5 * scale, 3.8 * scale)), marbleMat);
    iwan.position.set(0, 7.75 * scale, 8.8 * scale);
    const archDark = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(5.6 * scale, 10.5 * scale, 1.2 * scale)),
      trackMat(new THREE.MeshStandardMaterial({ color: 0x0f3d73, roughness: 0.45 })),
    );
    archDark.position.set(0, 5.2 * scale, 10.2 * scale);
    const mDome = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(7.2 * scale, 22, 14, 0, Math.PI * 2, 0, Math.PI * 0.6)),
      domeMat,
    );
    mDome.position.y = 11.2 * scale;
    mGroup.add(mainHall, iwan, archDark, mDome);
    for (const sx of [-12.5, 12.5]) {
      const minaret = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(1.15 * scale, 1.75 * scale, 28 * scale, 12)), marbleMat);
      minaret.position.set(sx * scale, 14 * scale, 7.5 * scale);
      const top = new THREE.Mesh(
        trackGeo(new THREE.SphereGeometry(1.5 * scale, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.6)),
        domeMat,
      );
      top.position.set(sx * scale, 28 * scale, 7.5 * scale);
      mGroup.add(minaret, top);
    }
    group.add(mGroup);
    addCollider(mx, mz, 26 * scale, 19 * scale, 28 * scale, 'mosque');
  };
  buildMosque(65, -325, 1.12);

  // Hazrati Imom Complex (warm sandstone brick twin arched peshtoqs + blue mosaic panels + ribbed green-turquoise domes!)
  const hiGroup = new THREE.Group();
  hiGroup.position.set(-195, 0, -390);
  const sandBrickMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xc9ab7c, roughness: 0.82 }));
  const mosaicMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x1d4e89, roughness: 0.35, metalness: 0.25 }));
  const hiDomeMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x2f8e88, roughness: 0.28, metalness: 0.22 }));

  const hiMain = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(36, 11.5, 18)), sandBrickMat);
  hiMain.position.y = 5.75;
  hiGroup.add(hiMain);
  for (const px of [-10, 10]) {
    const peshtoq = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(12.5, 17, 4.2)), sandBrickMat);
    peshtoq.position.set(px, 8.5, 9.2);
    const frame = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(9.8, 13.5, 0.8)), mosaicMat);
    frame.position.set(px, 7.8, 11.2);
    const recess = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(6.8, 10.2, 1.0)), trackMat(new THREE.MeshStandardMaterial({ color: 0x5d4428, roughness: 0.8 })));
    recess.position.set(px, 5.1, 11.4);
    const drum = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(5.6, 5.8, 3.8, 20)), sandBrickMat);
    drum.position.set(px, 13.2, -1);
    const dome = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(6.1, 22, 14, 0, Math.PI * 2, 0, Math.PI * 0.62)),
      hiDomeMat,
    );
    dome.position.set(px, 14.5, -1);
    const finial = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.45, 2.8, 8)), bronzeMat);
    finial.position.set(px, 21.8, -1);
    hiGroup.add(peshtoq, frame, recess, drum, dome, finial);
  }
  const hiMinaret = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(1.15, 1.65, 29, 12)), sandBrickMat);
  hiMinaret.position.set(0, 14.5, 3);
  const hiMinCap = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(1.6, 12, 10)), hiDomeMat);
  hiMinCap.position.set(0, 29.5, 3);
  hiGroup.add(hiMinaret, hiMinCap);
  group.add(hiGroup);
  addCollider(-195, -390, 38, 22, 29, 'hast_imom');

  // 8. NEW & UPGRADED MODERN SKYSCRAPERS!
  const marbleCreamMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xf7f3ea, roughness: 0.48 }));
  const glassMat = trackMat(
    new THREE.MeshStandardMaterial({ map: textures.glassTower, roughness: 0.16, metalness: 0.72 }),
  );
  const tealGlassMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x0f7488, roughness: 0.14, metalness: 0.78, emissive: 0x083b4c, emissiveIntensity: 0.18 }),
  );
  const nestFrameMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xc27f4e, roughness: 0.48, metalness: 0.2 }));
  buildingWindowMats.push(glassMat, tealGlassMat);

  // 8A. NEST ONE (-195, -65) — Towering bronze-framed vertical grid skyscraper + stepped glass shoulder!
  const nestGroup = new THREE.Group();
  nestGroup.position.set(-195, 0, -65);
  const nestMain = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(14.5, 86, 12.5)), nestFrameMat);
  nestMain.position.y = 43;
  const nestGlassCore = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(15.2, 82, 9.2)), glassMat);
  nestGlassCore.position.y = 42;
  const nestSide = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(9.5, 62, 10.5)), tealGlassMat);
  nestSide.position.set(9.8, 31, 0);
  const nestCrown = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(11.4, 2.2, 11.4)),
    trackMat(new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0ea5e9, emissiveIntensity: 0.9 })),
  );
  nestCrown.position.y = 87;
  const nestBeacon = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(1.1, 10, 8)), beaconLightMat);
  nestBeacon.position.y = 90;
  nestGroup.add(nestMain, nestGlassCore, nestSide, nestCrown, nestBeacon);
  group.add(nestGroup);
  addCollider(-195, -65, 25, 14, 88, 'nest_one');

  // 8B. NEW! HILTON TASHKENT CITY + DANCING MUSICAL FOUNTAIN (-215, -18 & lake beside pickup -260,-30!)
  const hiltonGroup = new THREE.Group();
  hiltonGroup.position.set(-225, 0, 28);
  const hiltonDarkMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x101c2e, roughness: 0.16, metalness: 0.82, emissive: 0x1e3a5f, emissiveIntensity: 0.28 }),
  );
  const hiltonGoldMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xf59e0b, emissiveIntensity: 0.88, roughness: 0.2 }),
  );
  buildingWindowMats.push(hiltonDarkMat);

  const hiltonBody = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(24, 52, 14)), hiltonDarkMat);
  hiltonBody.position.y = 26;
  const hiltonCurveL = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(6.5, 6.5, 52, 16)), hiltonDarkMat);
  hiltonCurveL.position.set(-10.5, 26, 0);
  const hiltonCurveR = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(6.5, 6.5, 52, 16)), hiltonDarkMat);
  hiltonCurveR.position.set(10.5, 26, 0);
  // Horizontal golden glowing bands matching the real Hilton Tashkent photo!
  for (let i = 0; i < 6; i++) {
    const band = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(30.5, 0.7, 14.5)), hiltonGoldMat);
    band.position.y = 8 + i * 7.8;
    hiltonGroup.add(band);
  }
  const hiltonSignTex = trackTex(makeFacadeSignTexture('HILTON', '#0c1626', '#facc15'));
  const hiltonSign = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(14, 3.6)),
    trackMat(new THREE.MeshBasicMaterial({ map: hiltonSignTex, side: THREE.DoubleSide })),
  );
  hiltonSign.position.set(0, 49.5, 7.6);
  hiltonGroup.add(hiltonBody, hiltonCurveL, hiltonCurveR, hiltonSign);
  group.add(hiltonGroup);
  addCollider(-225, 28, 30, 16, 52, 'hilton');

  // Dancing Musical Fountain Lake in front of Hilton (-195, -24)!
  const lakeRim = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(32, 0.65, 22)),
    trackMat(new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.45 })),
  );
  lakeRim.position.set(-195, 0.32, -24);
  const lakeWater = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(29.6, 0.72, 19.6)), canalMat);
  lakeWater.position.set(-195, 0.32, -24);
  group.add(lakeRim, lakeWater);

  const jetGeo = trackGeo(new THREE.CylinderGeometry(0.18, 0.52, 1.0, 6));
  const jetColors = [0x38bdf8, 0x0ea5e9, 0x22d3ee, 0xfacc15, 0xe879f9];
  for (let i = 0; i < 16; i++) {
    const mat = trackMat(
      new THREE.MeshStandardMaterial({
        color: jetColors[i % jetColors.length],
        emissive: jetColors[i % jetColors.length],
        emissiveIntensity: 0.85,
        transparent: true,
        opacity: 0.85,
      }),
    );
    const jet = new THREE.Mesh(jetGeo, mat);
    const col = i % 8;
    const row = Math.floor(i / 8);
    jet.position.set(-207 + col * 3.4, 2, -28 + row * 8);
    jet.userData = { phase: i * 0.55, baseMat: mat };
    hiltonFountainJets.push(jet);
    group.add(jet);
  }

  // 8C. NEW! XALQARO BIZNES MARKAZI / NBC (195, -205) — Twin teal-glass & cream-stone skyscrapers!
  const nbcGroup = new THREE.Group();
  nbcGroup.position.set(195, 0, -205);
  const creamStoneMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xe6dbc4, roughness: 0.58 }));
  // Lower wide stepped-glass building
  const nbcLowStone = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(30, 32, 14)), creamStoneMat);
  nbcLowStone.position.set(-14, 16, 0);
  const nbcLowGlass = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(24, 30, 14.8)), tealGlassMat);
  nbcLowGlass.position.set(-14, 15.5, 0);
  // Taller slender twin tower on the right
  const nbcHighStone = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(16, 56, 15)), creamStoneMat);
  nbcHighStone.position.set(16, 28, -2);
  const nbcHighGlass = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(10.5, 52, 15.8)), tealGlassMat);
  nbcHighGlass.position.set(16, 27, -2);
  const nbcCap = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(12, 4, 12)), tealGlassMat);
  nbcCap.position.set(16, 57, -2);
  nbcGroup.add(nbcLowStone, nbcLowGlass, nbcHighStone, nbcHighGlass, nbcCap);
  group.add(nbcGroup);
  addCollider(195, -205, 56, 18, 56, 'business_center');

  // Surrounding Tashkent City & Farg‘ona City towers
  const towers: Array<[number, number, number, number, number]> = [
    [-162, -16, 14, 44, 12],
    [-156, 26, 12, 34, 11],
    [2065, -52, 15, 42, 13],
    [2065, 52, 14, 34, 12],
  ];
  for (const [tx, tz, w, h, d] of towers) {
    const t = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w, h, d)), glassMat);
    t.position.set(tx, h / 2, tz);
    group.add(t);
    const crown = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(w + 0.6, 1.1, d + 0.6)),
      trackMat(new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0ea5e9, emissiveIntensity: 0.45 })),
    );
    crown.position.set(tx, h + 0.5, tz);
    group.add(crown);
    addCollider(tx, tz, w, d, h, 'skyscraper');
  }

  // Secondary animated fountain pool near Nest One (-156, -86)
  const pool = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(8.2, 8.8, 0.55, 24)),
    trackMat(new THREE.MeshStandardMaterial({ color: 0xd1d5db, roughness: 0.5 })),
  );
  pool.position.set(-156, 0.28, -86);
  const poolWater = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(7.2, 7.2, 0.62, 24)), canalMat);
  poolWater.position.set(-156, 0.28, -86);
  group.add(pool, poolWater);
  const dropGeo = trackGeo(new THREE.SphereGeometry(0.55, 8, 8));
  const dropMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xe0f2fe, emissive: 0x38bdf8, emissiveIntensity: 0.55 }));
  for (let i = 0; i < 8; i++) {
    const drop = new THREE.Mesh(dropGeo, dropMat);
    drop.userData = { phase: i * 0.72, angle: (i / 8) * Math.PI * 2 };
    fountainDrops.push(drop);
    group.add(drop);
  }

  // 8D. OLIY MAJLIS (-325, 65)
  const parlGroup = new THREE.Group();
  parlGroup.position.set(-325, 0, 65);
  const parlBase = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(38, 12.5, 22)), marbleCreamMat);
  parlBase.position.y = 6.25;
  const parlDrum = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(11.5, 12.2, 7, 24)), marbleCreamMat);
  parlDrum.position.y = 14.5;
  const parlDome = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(11.6, 28, 16, 0, Math.PI * 2, 0, Math.PI * 0.52)),
    trackMat(new THREE.MeshStandardMaterial({ color: 0x0ea5e9, metalness: 0.45, roughness: 0.2 })),
  );
  parlDome.position.y = 18;
  const parlSpire = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.7, 7, 8)), bronzeMat);
  parlSpire.position.y = 31.5;
  parlGroup.add(parlBase, parlDrum, parlDome, parlSpire);
  for (let i = -4; i <= 4; i++) {
    const col = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.55, 0.65, 12, 8)), marbleCreamMat);
    col.position.set(i * 3.6, 6, 11.6);
    parlGroup.add(col);
  }
  group.add(parlGroup);
  addCollider(-325, 65, 38, 24, 30, 'parliament');

  // 8E. ALISHER NAVOIY OPERA & BALLET THEATER (65, 195)
  const thGroup = new THREE.Group();
  thGroup.position.set(65, 0, 195);
  const thMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xead7bb, roughness: 0.65 }));
  const thMain = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(32, 13.5, 22)), thMat);
  thMain.position.y = 6.75;
  const thStage = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(17, 19, 12)), thMat);
  thStage.position.set(0, 9.5, -4);
  const thRoof = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(34, 1.5, 24)),
    trackMat(new THREE.MeshStandardMaterial({ color: 0x9a3412, roughness: 0.55 })),
  );
  thRoof.position.y = 14;
  thGroup.add(thMain, thStage, thRoof);
  for (let i = -3; i <= 3; i++) {
    const col = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.5, 0.6, 12.5, 8)), marbleCreamMat);
    col.position.set(i * 3.8, 6.25, 11.6);
    thGroup.add(col);
  }
  group.add(thGroup);
  addCollider(65, 195, 33, 23, 19, 'theater');

  // 8F. TOSHKENT SIRKI (-455, -195)
  const sirkGroup = new THREE.Group();
  sirkGroup.position.set(-455, 0, -195);
  const sirkLower = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(21, 15, 7.8, 28)),
    trackMat(new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.4 })),
  );
  sirkLower.position.y = 3.9;
  const sirkRing = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(21.2, 1.35, 12, 32)),
    trackMat(new THREE.MeshStandardMaterial({ color: 0x06b6d4, emissive: 0x0891b2, emissiveIntensity: 0.35 })),
  );
  sirkRing.rotation.x = Math.PI / 2;
  sirkRing.position.y = 7.9;
  const sirkDome = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(18.5, 28, 16, 0, Math.PI * 2, 0, Math.PI * 0.42)),
    domeMat,
  );
  sirkDome.scale.set(1, 0.55, 1);
  sirkDome.position.y = 8.1;
  sirkGroup.add(sirkLower, sirkRing, sirkDome);
  group.add(sirkGroup);
  addCollider(-455, -195, 40, 40, 16, 'circus');

  // 8G. HUMO ARENA (-195, 195)
  const humoGroup = new THREE.Group();
  humoGroup.position.set(-195, 0, 195);
  const humoMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xe0f2fe, roughness: 0.25, metalness: 0.55 }));
  const humoShell = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(19, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.55)), humoMat);
  humoShell.scale.set(1.38, 0.72, 0.96);
  humoShell.position.y = 1.5;
  const humoGlow = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(22, 0.7, 8, 36)),
    trackMat(new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0ea5e9, emissiveIntensity: 1.1 })),
  );
  humoGlow.rotation.x = Math.PI / 2;
  humoGlow.scale.set(1.15, 0.85, 1);
  humoGlow.position.y = 6.5;
  humoGroup.add(humoShell, humoGlow);
  group.add(humoGroup);
  addCollider(-195, 195, 44, 32, 14, 'humo_arena');

  // 8H. ASHXOBOD CHARXPALAK (325, -195)
  const wheelStand = new THREE.Group();
  wheelStand.position.set(325, 0, -195);
  const wheelSupportGeo = trackGeo(new THREE.CylinderGeometry(0.45, 0.75, 25, 8));
  for (const sx of [-4.8, 4.8]) {
    const legL = new THREE.Mesh(wheelSupportGeo, steelMat);
    legL.position.set(sx, 11.5, -3.6);
    legL.rotation.x = 0.28;
    const legR = new THREE.Mesh(wheelSupportGeo, steelMat);
    legR.position.set(sx, 11.5, 3.6);
    legR.rotation.x = -0.28;
    wheelStand.add(legL, legR);
  }
  const ferrisWheelPivot = new THREE.Group();
  ferrisWheelPivot.position.set(0, 22.5, 0);
  const rim = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(16, 0.58, 8, 32)),
    trackMat(new THREE.MeshStandardMaterial({ color: 0xf43f5e, emissive: 0xe11d48, emissiveIntensity: 0.7 })),
  );
  rim.rotation.y = Math.PI / 2;
  ferrisWheelPivot.add(rim);
  const spokeColors = [0xfacc15, 0x38bdf8, 0x10b981, 0xf97316, 0xec4899, 0xa855f7];
  const cabGeo = trackGeo(new THREE.BoxGeometry(2.0, 2.2, 2.0));
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const spoke = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.14, 0.14, 32, 6)), steelMat);
    spoke.rotation.x = a;
    ferrisWheelPivot.add(spoke);
    const cab = new THREE.Mesh(
      cabGeo,
      trackMat(new THREE.MeshStandardMaterial({ color: spokeColors[i % spokeColors.length], emissive: spokeColors[i % spokeColors.length], emissiveIntensity: 0.45 })),
    );
    cab.position.set(0, Math.cos(a) * 16, Math.sin(a) * 16);
    ferrisWheelPivot.add(cab);
  }
  wheelStand.add(ferrisWheelPivot);
  group.add(wheelStand);
  addCollider(325, -195, 14, 24, 38, 'ferris_wheel');

  // 8I. MAGIC CITY (-325, 195)
  const magicGroup = new THREE.Group();
  magicGroup.position.set(-325, 0, 195);
  const spireColors = [0xec4899, 0x3b82f6, 0xf59e0b, 0x10b981];
  for (let i = 0; i < 4; i++) {
    const sx = (i - 1.5) * 8.8;
    const sh = 17 + (i % 2) * 10;
    const body = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(3.3, 3.7, sh, 10)),
      trackMat(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.55 })),
    );
    body.position.set(sx, sh / 2, (i % 2) * 4);
    const roof = new THREE.Mesh(
      trackGeo(new THREE.ConeGeometry(4.1, 8.5, 10)),
      trackMat(new THREE.MeshStandardMaterial({ color: spireColors[i], roughness: 0.35 })),
    );
    roof.position.set(sx, sh + 4.2, (i % 2) * 4);
    magicGroup.add(body, roof);
  }
  group.add(magicGroup);
  addCollider(-325, 195, 34, 17, 30, 'magic_city');

  // 8J. PAXTAKOR & BUNYODKOR STADIUMS
  const buildStadium = (sx: number, sz: number, bowlColor: number, scale = 1, kind = 'stadium') => {
    const st = new THREE.Group();
    st.position.set(sx, 0, sz);
    const bowl = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(20 * scale, 16 * scale, 8.8 * scale, 24, 1, true)),
      trackMat(new THREE.MeshStandardMaterial({ color: bowlColor, side: THREE.DoubleSide, roughness: 0.55 })),
    );
    bowl.position.y = 4.4 * scale;
    bowl.scale.set(1.18, 1, 0.85);
    const pitch = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(15 * scale, 15 * scale, 0.3, 24)),
      trackMat(new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.88 })),
    );
    pitch.scale.set(1.12, 1, 0.8);
    pitch.position.y = 0.2;
    st.add(bowl, pitch);
    group.add(st);
    addCollider(sx, sz, 40 * scale, 30 * scale, 9 * scale, kind);
  };
  buildStadium(-195, 82, 0x64748b, 0.96, 'paxtakor');
  buildStadium(-455, 325, 0xe2e8f0, 1.18, 'bunyodkor');

  // 8K. MEGA PLANET (325, -455) & SAMARQAND DARVOZA (-455, 65)
  for (const [mx, mz, col] of [[325, -455, 0x7c3aed], [-455, 65, 0x0ea5e9]] as Array<[number, number, number]>) {
    const mall = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(32, 14.5, 23)),
      trackMat(new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.4 })),
    );
    mall.position.set(mx, 7.25, mz);
    const band = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(32.6, 2.3, 23.6)),
      trackMat(new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.5 })),
    );
    band.position.set(mx, 12.6, mz);
    group.add(mall, band);
    addCollider(mx, mz, 32, 23, 14.5, 'mall');
  }

  // 9. TOSHKENT AEROPORTI (325, 455) + CIRCLING AIRPLANE!
  const airGroup = new THREE.Group();
  airGroup.position.set(325, 0, 455);
  const term = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(42, 11, 16)),
    trackMat(new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.38, metalness: 0.25 })),
  );
  term.position.set(0, 5.5, -4);
  const termRoof = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(12, 12, 44, 16, 1, false, 0, Math.PI)),
    trackMat(new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.28, metalness: 0.45 })),
  );
  termRoof.rotation.z = Math.PI / 2;
  termRoof.scale.set(0.32, 1, 1);
  termRoof.position.set(0, 11.2, -4);
  const controlTower = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(2.0, 2.8, 29, 12)),
    trackMat(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4 })),
  );
  controlTower.position.set(-24, 14.5, -2);
  const controlCab = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(3.8, 2.8, 4.6, 12)), deckGlassMat);
  controlCab.position.set(-24, 30, -2);
  airGroup.add(term, termRoof, controlTower, controlCab);
  group.add(airGroup);
  addCollider(325, 451, 44, 18, 16, 'airport');

  const flyingPlane = new THREE.Group();
  const jetMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.25, metalness: 0.3 }));
  const fuselage = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(1.25, 1.25, 17, 10)), jetMat);
  fuselage.rotation.x = Math.PI / 2;
  const wings = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(18, 0.34, 4.0)), jetMat);
  const tailFin = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.45, 3.6, 2.9)),
    trackMat(new THREE.MeshStandardMaterial({ color: 0x0ea5e9 })),
  );
  tailFin.position.set(0, 1.95, -6.8);
  const wingLightL = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.42, 6, 6)), beaconLightMat);
  wingLightL.position.set(-9.0, 0.2, 0);
  const wingLightR = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(0.42, 6, 6)),
    trackMat(new THREE.MeshStandardMaterial({ color: 0x22c55e, emissive: 0x22c55e, emissiveIntensity: 2.0 })),
  );
  wingLightR.position.set(9.0, 0.2, 0);
  flyingPlane.add(fuselage, wings, tailFin, wingLightL, wingLightR);
  group.add(flyingPlane);

  // 10. FARG‘ONA HERO LANDMARKS (centered around x = 1805!)
  const gateGroup = new THREE.Group();
  gateGroup.position.set(1480, 0, 0);
  const gateCream = trackMat(new THREE.MeshStandardMaterial({ color: 0xf6ebd4, roughness: 0.55 }));
  const gateTeal = trackMat(new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.35, metalness: 0.2 }));
  for (const sz of [-14, 14]) {
    const tower = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(5.2, 18.5, 5.2)), gateCream);
    tower.position.set(0, 9.25, sz);
    const cap = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(3.1, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.6)),
      domeMat,
    );
    cap.position.set(0, 18.5, sz);
    gateGroup.add(tower, cap);
  }
  const bridge = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(5, 3.8, 29)), gateTeal);
  bridge.position.set(0, 15.6, 0);
  const gateBoard = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(15.5, 3.3)),
    trackMat(
      new THREE.MeshBasicMaterial({
        map: trackTex(makeHighwaySignTexture('XUSH KELIBSIZ!', 'FARG‘ONA SHAHRI')),
        side: THREE.DoubleSide,
      }),
    ),
  );
  gateBoard.rotation.y = -Math.PI / 2;
  gateBoard.position.set(-2.6, 15.6, 0);
  gateGroup.add(bridge, gateBoard);
  group.add(gateGroup);

  // Al-Farg‘oniy Monument Plaza (1805, -65)
  const afGroup = new THREE.Group();
  afGroup.position.set(1805, 0, -65);
  const afSlab = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(12.5, 13, 0.45, 24)),
    trackMat(new THREE.MeshStandardMaterial({ color: 0x3b7d42, roughness: 0.9 })),
  );
  afSlab.position.y = 0.22;
  const afPed = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(2.7, 3.3, 5.6, 8)), pedestalMat);
  afPed.position.y = 2.9;
  const afGlobe = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(2.0, 18, 14)), bronzeMat);
  afGlobe.position.y = 7.6;
  const afRing = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(2.8, 0.19, 8, 24)), bronzeMat);
  afRing.position.y = 7.6;
  afRing.rotation.set(0.55, 0.3, 0.2);
  afGroup.add(afSlab, afPed, afGlobe, afRing);
  group.add(afGroup);
  addCollider(1805, -65, 8.5, 8.5, 9.5, 'al_fargoniy');

  // FarDU Campus (2065, -195)
  const uniGroup = new THREE.Group();
  uniGroup.position.set(2065, 0, -195);
  const uniMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xf4ecd8, roughness: 0.62 }));
  const uniMain = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(30, 15.5, 17)), uniMat);
  uniMain.position.y = 7.75;
  const uniRoof = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(32, 1.5, 19)),
    trackMat(new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.4 })),
  );
  uniRoof.position.y = 16;
  uniGroup.add(uniMain, uniRoof);
  for (let i = -3; i <= 3; i++) {
    const col = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.45, 0.55, 14.5, 8)), uniMat);
    col.position.set(i * 3.5, 7.25, 9.0);
    uniGroup.add(col);
  }
  group.add(uniGroup);
  addCollider(2065, -195, 30, 18, 16, 'university');

  // Farg‘ona Vokzali (1545, 325)
  const stGroup = new THREE.Group();
  stGroup.position.set(1545, 0, 325);
  const stBody = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(30, 9.5, 14)),
    trackMat(new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.5 })),
  );
  stBody.position.y = 4.75;
  const stRoof = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(32, 1.3, 16)),
    trackMat(new THREE.MeshStandardMaterial({ color: 0x4f46e5, roughness: 0.4 })),
  );
  stRoof.position.y = 10;
  stGroup.add(stBody, stRoof);
  group.add(stGroup);
  addCollider(1545, 325, 30, 14, 10.5, 'fargona_station');

  // 11. ALL 10 BUYABLE LUXURY 3D VILLAS & MANSIONS (Toshkent + Farg‘ona!)
  for (const h of HOUSES) {
    const built = buildLuxuryVilla(h.id, h.wallColor, h.roofColor, h.scale, textures, trackGeo, trackMat);
    built.group.position.set(h.x, 0, h.z);
    built.group.rotation.y = h.rotation;
    group.add(built.group);
    houseVisuals.set(h.id, {
      id: h.id,
      group: built.group,
      ownedMarker: built.ownedMarker,
      windowMat: built.windowMat,
      ledMat: built.ledMat,
    });
    buildingWindowMats.push(built.windowMat);
    villaLedMats.push(built.ledMat);
    addCollider(h.x, h.z, 10.6 * h.scale, 8.6 * h.scale, 9.5 * h.scale, 'house');
  }

  // 12. MONUMENTAL TALL & LARGE TOSHKENT SKYSCRAPER COMPLEXES!
  const skyGoldMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xf59e0b, emissiveIntensity: 0.72, roughness: 0.22 }),
  );
  const skyCyanMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0ea5e9, emissiveIntensity: 0.85, roughness: 0.2 }),
  );
  const skyDarkSteelMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.3, metalness: 0.75 }),
  );
  const skyCobaltGlassMat = trackMat(
    new THREE.MeshStandardMaterial({ map: textures.glassTower, color: 0x6ea8fe, roughness: 0.24, metalness: 0.58, emissive: 0x0c3454, emissiveIntensity: 0.22 }),
  );
  const skyEmeraldGlassMat = trackMat(
    new THREE.MeshStandardMaterial({ map: textures.glassTower, color: 0x4fd1c5, roughness: 0.24, metalness: 0.56, emissive: 0x083b3a, emissiveIntensity: 0.2 }),
  );
  buildingWindowMats.push(skyCobaltGlassMat, skyEmeraldGlassMat);

  const isReserved = (x: number, z: number, r = 16): boolean => {
    if (isOnRoad(x, z, r * 0.45)) return true;
    if (isOverCanal(x, z)) return true;
    if (Math.hypot(x, z) < 42) return true;
    for (const c of colliders) {
      if (x + r > c.minX && x - r < c.maxX && z + r > c.minZ && z - r < c.maxZ) return true;
    }
    for (const fb of RESERVED_FACILITY_BOXES) {
      if (Math.abs(x - fb.x) < fb.halfW + r * 0.5 && Math.abs(z - fb.z) < fb.halfD + r * 0.5) return true;
    }
    return false;
  };

  // Helper: Build dramatic stepped mega-skyscraper with vertical fins, glowing crown & aviation beacon
  const buildMegaTower = (
    tx: number,
    tz: number,
    w: number,
    d: number,
    h: number,
    facadeMat: THREE.Material,
    accentMat: THREE.Material,
    kind = 'mega_tower',
    withSpire = true,
  ) => {
    if (isReserved(tx, tz, Math.max(w, d) * 0.45)) return;
    const g = new THREE.Group();
    g.position.set(tx, 0, tz);

    // Wide architectural marble/steel podium base
    const podiumH = Math.min(12, h * 0.16);
    const podium = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(w + 10, podiumH, d + 8)),
      skyDarkSteelMat,
    );
    podium.position.y = podiumH / 2;
    g.add(podium);

    // Tier 1 main tower body
    const t1H = h * 0.62;
    const tier1 = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w, t1H, d)), facadeMat);
    tier1.position.y = t1H / 2;
    g.add(tier1);

    // Corner structural vertical fins for authentic skyscraper depth
    const finGeo = trackGeo(new THREE.BoxGeometry(1.4, t1H + 2, 1.4));
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        const fin = new THREE.Mesh(finGeo, steelMat);
        fin.position.set(sx * (w / 2), t1H / 2 + 1, sz * (d / 2));
        g.add(fin);
      }
    }

    // Glowing architectural mid-belt accent strip
    const belt = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w + 0.8, 1.1, d + 0.8)), accentMat);
    belt.position.y = t1H;
    g.add(belt);

    // Tier 2 stepped setback upper tower
    const t2H = h * 0.28;
    const t2W = w * 0.76;
    const t2D = d * 0.76;
    const tier2 = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(t2W, t2H, t2D)), facadeMat);
    tier2.position.y = t1H + t2H / 2;
    g.add(tier2);

    // Illuminated crown penthouse band
    const crown = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(t2W + 1.0, 2.0, t2D + 1.0)), accentMat);
    crown.position.y = t1H + t2H + 1.0;
    g.add(crown);

    // Tier 3 narrow penthouse cap + antenna spire + blinking beacon
    const capH = h * 0.1;
    const cap = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(t2W * 0.62, capH, t2D * 0.62)), skyDarkSteelMat);
    cap.position.y = t1H + t2H + capH / 2 + 1.5;
    g.add(cap);

    if (withSpire) {
      const spireH = 18;
      const spire = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.28, 0.72, spireH, 8)), steelMat);
      spire.position.y = h + 2 + spireH / 2;
      const tip = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(1.1, 8, 8)), beaconLightMat);
      tip.position.y = h + 2 + spireH;
      g.add(spire, tip);
    }

    group.add(g);
    addCollider(tx, tz, w + 9, d + 7, h, kind);
  };

  // A. Toshkent City Twin Skybridge Towers (195, -65) — dramatic visible silhouette behind Hotel Uzbekistan!
  if (!isReserved(195, -65, 22)) {
    const tw = new THREE.Group();
    tw.position.set(195, 0, -65);
    const towerL = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(16, 86, 16)), skyCobaltGlassMat);
    towerL.position.set(-14, 43, 0);
    const towerR = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(16, 74, 16)), skyCobaltGlassMat);
    towerR.position.set(14, 37, 0);
    const bridge = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(20, 5.4, 8.2)), skyDarkSteelMat);
    bridge.position.set(0, 48, 0);
    const bridgeGlow = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(19.6, 0.9, 8.6)), skyGoldMat);
    bridgeGlow.position.set(0, 45.4, 0);
    const capL = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(17.2, 2.2, 17.2)), skyGoldMat);
    capL.position.set(-14, 87, 0);
    const capR = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(17.2, 2.2, 17.2)), skyCyanMat);
    capR.position.set(14, 75, 0);
    const spireL = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.25, 0.65, 16, 8)), steelMat);
    spireL.position.set(-14, 96, 0);
    const beaconL = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(1.1, 8, 8)), beaconLightMat);
    beaconL.position.set(-14, 104, 0);
    const podium = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(50, 9, 22)), skyDarkSteelMat);
    podium.position.set(0, 4.5, 0);
    tw.add(podium, towerL, towerR, bridge, bridgeGlow, capL, capR, spireL, beaconL);
    group.add(tw);
    addCollider(195, -65, 48, 20, 88, 'twin_skybridge');
  }

  // B. 118m Grand Financial Spire (-195, -195)
  buildMegaTower(-195, -195, 24, 20, 102, skyCobaltGlassMat, skyCyanMat, 'financial_spire', true);
  // C. 84m Mega Business Plaza (-325, -65)
  buildMegaTower(-325, -65, 28, 22, 82, tealGlassMat, skyGoldMat, 'mega_plaza', true);
  // D. 92m Mirzo Ulug‘bek Sky Plaza (325, 65)
  buildMegaTower(325, 65, 24, 22, 90, skyEmeraldGlassMat, skyCyanMat, 'sky_plaza', true);
  // E. 76m Yunusobod Grand Residence (-65, -325)
  buildMegaTower(-65, -325, 22, 20, 74, glassMat, skyGoldMat, 'yunusobod_tower', false);
  // F. 88m Yakkasaroy Landmark Tower (65, 325)
  buildMegaTower(65, 325, 24, 20, 84, skyCobaltGlassMat, skyCyanMat, 'yakkasaroy_tower', true);
  // G. 72m Chilonzor Business Center (-325, 325)
  buildMegaTower(-325, 325, 22, 18, 70, skyEmeraldGlassMat, skyGoldMat, 'chilonzor_tower', false);
  // H. 96m East Gate Grand Tower (325, -325)
  buildMegaTower(325, -325, 24, 20, 92, glassMat, skyCyanMat, 'east_gate_tower', true);

  // 12B. ENLARGED CITY BLOCK HIGH-RISES & MAHALLA HOMES (130m blocks!)
  const aptWarmMat = trackMat(
    new THREE.MeshStandardMaterial({ map: textures.apartmentWarm, roughness: 0.62, emissive: 0xf59e0b, emissiveIntensity: 0.05 }),
  );
  const aptCoolMat = trackMat(
    new THREE.MeshStandardMaterial({ map: textures.apartmentCool, roughness: 0.56, emissive: 0xfbbf24, emissiveIntensity: 0.05 }),
  );
  const mahallaMat = trackMat(new THREE.MeshStandardMaterial({ map: textures.mahallaWall, roughness: 0.84 }));
  buildingWindowMats.push(aptWarmMat, aptCoolMat);

  let seed = 77;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };

  // 12B. DENSE LIVING TOSHKENT NEIGHBORHOODS (4-slot blocks: cozy pitched-roof houses, mahallas, shops, mid-rises & glass towers!)
  const villaTrimMat = trackMat(new THREE.MeshStandardMaterial({ map: textures.villaMarble, color: 0xf5f0e6, roughness: 0.5 }));
  const villaWindowSharedMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: textures.villaWindow,
      color: 0xdbeafe,
      emissive: 0xffc864,
      emissiveIntensity: 0.14,
      roughness: 0.18,
      metalness: 0.5,
    }),
  );
  const villaLedSharedMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfff3c4,
      emissive: 0xfbbf24,
      emissiveIntensity: 0.34,
      roughness: 0.25,
    }),
  );
  const villaDarkMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.38, metalness: 0.65 }));
  const villaWoodSharedMat = trackMat(new THREE.MeshStandardMaterial({ map: textures.villaWood, roughness: 0.64 }));
  const villaBrickMat = trackMat(
    new THREE.MeshStandardMaterial({ map: textures.villaBrick, bumpMap: textures.brickBump, bumpScale: 0.05, roughness: 0.84 }),
  );
  buildingWindowMats.push(villaWindowSharedMat);
  villaLedMats.push(villaLedSharedMat);

  const roofTerracottaMat = trackMat(new THREE.MeshStandardMaterial({ map: textures.roofTile, color: 0xd96b43, roughness: 0.64 }));
  const roofEmeraldMat = trackMat(new THREE.MeshStandardMaterial({ map: textures.roofTile, color: 0x0f766e, roughness: 0.6 }));
  const roofSlateMat = trackMat(new THREE.MeshStandardMaterial({ map: textures.roofTile, color: 0x475569, roughness: 0.62 }));
  const roofBlueMat = trackMat(new THREE.MeshStandardMaterial({ map: textures.roofTile, color: 0x1d4ed8, roughness: 0.58 }));
  const lawnPatchMat = trackMat(new THREE.MeshStandardMaterial({ map: textures.grass, color: 0x86efac, roughness: 0.92 }));
  const flowerRedMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xf43f5e, roughness: 0.7 }));
  const flowerGoldMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.7 }));
  const awningCoralMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xe11d48, roughness: 0.62 }));
  const awningTealMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x0d9488, roughness: 0.62 }));
  const awningGoldMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.62 }));
  const billboardCyanMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0ea5e9, emissiveIntensity: 0.55, roughness: 0.25 }),
  );
  const billboardGoldMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xf59e0b, emissiveIntensity: 0.55, roughness: 0.25 }),
  );
  buildingWindowMats.push(billboardCyanMat, billboardGoldMat);

  const housePalette = [0xfef3c7, 0xffedd5, 0xf3efe6, 0xe8edf2, 0xfce7e0, 0xebf4ee];
  const houseMats = [
    villaBrickMat,
    ...housePalette.map((hex) =>
      trackMat(new THREE.MeshStandardMaterial({ map: textures.villaStucco, color: hex, roughness: 0.76 })),
    ),
  ];
  const roofMats = [roofTerracottaMat, roofEmeraldMat, roofSlateMat, roofBlueMat];
  const awningMats = [awningCoralMat, awningTealMat, awningGoldMat];

  // Scenic green lawn strips & colorful flower beds flanking Amir Temur Avenue!
  for (const lz of [-95, -52, 52, 95, 165, 225, -165]) {
    for (const side of [-1, 1]) {
      const lx = side * 34;
      if (Math.hypot(lx, lz) < 42 || isReserved(lx, lz, 8)) continue;
      const lawn = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(16, 0.14, 18)), lawnPatchMat);
      lawn.position.set(lx, 0.08, lz);
      group.add(lawn);
      const bushMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x2f6b33, roughness: 0.88 }));
      const blossomMat = Math.abs(lz) % 2 === 0 ? flowerRedMat : flowerGoldMat;
      for (const [bx, bz, r] of [[-2.4, -2.2, 1.15], [2.4, 2.0, 1.05], [0, 0, 1.35]]) {
        const bush = new THREE.Mesh(trackGeo(new THREE.DodecahedronGeometry(r, 1)), bushMat);
        bush.position.set(lx + bx, 0.75 * r, lz + bz);
        group.add(bush);
        const bloom = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(r * 0.42, 8, 8)), blossomMat);
        bloom.position.set(lx + bx, r * 1.42, lz + bz);
        group.add(bloom);
      }
    }
  }

  const tBlocks = [-455, -325, -195, -65, 65, 195, 325, 455];
  for (const bx of tBlocks) {
    for (const bz of tBlocks) {
      const distCenter = Math.hypot(bx, bz);
      // 4 rich slots per block so Toshkent avenues feel vibrant and lived-in (no empty tan deserts!)
      const slots: Array<[number, number]> = [
        [-25, -25],
        [25, -25],
        [-25, 25],
        [25, 25],
      ];
      for (const [ox, oz] of slots) {
        const px = bx + ox;
        const pz = bz + oz;
        // Keep central Amir Temur roundabout & south sightline completely unobstructed
        if (Math.hypot(px, pz) < 68) continue;
        if (Math.abs(px) < 38 && pz > 0 && pz < 120) continue;
        if (isReserved(px, pz, 14)) continue;
        if (SHOP_LOCATIONS.some((sh) => Math.abs(px - sh.x) < 18 && Math.abs(pz - (sh.z - 2)) < 18)) continue;
        if (ALL_NEW_HUB_POINTS.some((hub) => Math.hypot(px - hub.x, pz - hub.z) < hub.radius)) continue;
        if (rand() < 0.12) {
          // Small green pocket park / courtyard instead of empty dirt!
          const park = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(22, 0.16, 22)), lawnPatchMat);
          park.position.set(px, 0.08, pz);
          const bed = new THREE.Mesh(
            trackGeo(new THREE.CylinderGeometry(2.8, 3.2, 0.36, 10)),
            rand() > 0.5 ? flowerGoldMat : flowerRedMat,
          );
          bed.position.set(px, 0.24, pz);
          group.add(park, bed);
          continue;
        }

        const isOldCity = px < -130 && pz < -130;
        const roll = rand();
        const isHouse = isOldCity || (roll < 0.36 && distCenter > 105);
        const isTallTower = !isOldCity && !isHouse && roll > 0.62;

        if (isHouse) {
          // Detailed 2-story neighborhood villa with stone plinth, framed glowing windows, balcony, fence & LEDs!
          const w = 13 + rand() * 5.5;
          const d = 11 + rand() * 5;
          const h = isOldCity ? 5.8 + rand() * 3.4 : 7.8 + rand() * 4.2;
          const wallMat = isOldCity ? mahallaMat : houseMats[Math.floor(rand() * houseMats.length)];
          const villa = buildNeighborhoodVilla(
            px,
            pz,
            w,
            d,
            h,
            wallMat,
            villaTrimMat,
            roofMats[Math.floor(rand() * roofMats.length)],
            villaWindowSharedMat,
            villaDarkMat,
            lawnPatchMat,
            villaWoodSharedMat,
            villaLedSharedMat,
            trackGeo,
            !isOldCity && rand() > 0.25,
            isOldCity,
          );
          group.add(villa);
          addCollider(px, pz, w, d, h, 'building');
        } else {
          // Mid-rise apartments or sleek glowing glass skyscraper
          const w = isTallTower ? 20 + rand() * 11 : 16 + rand() * 9;
          const d = isTallTower ? 18 + rand() * 10 : 14 + rand() * 8;
          const h = isTallTower ? 36 + rand() * 34 : 16 + rand() * 18;
          const mat = isTallTower
            ? rand() > 0.5 ? skyCobaltGlassMat : rand() > 0.5 ? skyEmeraldGlassMat : glassMat
            : rand() > 0.5 ? aptWarmMat : aptCoolMat;

          const mesh = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w, h, d)), mat);
          mesh.position.set(px, h / 2, pz);
          group.add(mesh);

          const roof = new THREE.Mesh(
            trackGeo(new THREE.BoxGeometry(w + 0.9, isTallTower ? 1.5 : 0.85, d + 0.9)),
            isTallTower
              ? (rand() > 0.5 ? skyCyanMat : skyGoldMat)
              : roofMats[Math.floor(rand() * roofMats.length)],
          );
          roof.position.set(px, h + (isTallTower ? 0.75 : 0.42), pz);
          group.add(roof);

          // Glowing rooftop billboard or mechanical penthouse on taller towers!
          if (isTallTower && h > 42) {
            const mech = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w * 0.5, 4.2, d * 0.48)), skyDarkSteelMat);
            mech.position.set(px, h + 3.0, pz);
            group.add(mech);
            if (rand() > 0.45) {
              const board = new THREE.Mesh(
                trackGeo(new THREE.BoxGeometry(w * 0.76, 4.6, 0.55)),
                rand() > 0.5 ? billboardCyanMat : billboardGoldMat,
              );
              board.position.set(px, h - 5.5, pz + d / 2 + 0.4);
              group.add(board);
            }
          } else if (!isTallTower && rand() > 0.4) {
            // Ground-floor shop awning + courtyard green strip on apartments!
            const awn = new THREE.Mesh(
              trackGeo(new THREE.BoxGeometry(w * 0.8, 0.36, 2.4)),
              awningMats[Math.floor(rand() * awningMats.length)],
            );
            awn.position.set(px, 3.6, pz + d / 2 + 1.1);
            awn.rotation.x = 0.22;
            group.add(awn);
          }
          addCollider(px, pz, w, d, h, 'building');
        }
      }
    }
  }

  // Dense living Farg‘ona neighborhoods (2 cozy pitched-roof houses/apartments per block!)
  const fBlocksX = [1545, 1675, 1805, 1935, 2065];
  const fBlocksZ = [-325, -195, -65, 65, 195, 325];
  for (const bx of fBlocksX) {
    for (const bz of fBlocksZ) {
      for (const [ox, oz] of [[-18, -14], [18, 16]]) {
        const fx = bx + ox;
        const fz = bz + oz;
        if (isReserved(fx, fz, 14)) continue;
        if (rand() < 0.16) continue;
        const isMahalla = rand() < 0.62;
        const w = isMahalla ? 13 + rand() * 6 : 16 + rand() * 8;
        const d = isMahalla ? 11 + rand() * 5 : 14 + rand() * 7;
        const h = isMahalla ? 5.6 + rand() * 4.2 : 12 + rand() * 16;
        const mat = isMahalla ? (rand() > 0.4 ? mahallaMat : houseMats[Math.floor(rand() * houseMats.length)]) : rand() > 0.5 ? aptWarmMat : aptCoolMat;
        if (isMahalla) {
          const fv = buildNeighborhoodVilla(
            fx,
            fz,
            w,
            d,
            h,
            mat,
            villaTrimMat,
            rand() > 0.5 ? roofEmeraldMat : roofTerracottaMat,
            villaWindowSharedMat,
            villaDarkMat,
            lawnPatchMat,
            villaWoodSharedMat,
            villaLedSharedMat,
            trackGeo,
            rand() > 0.4,
            true,
          );
          group.add(fv);
        } else {
          const mesh = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w, h, d)), mat);
          mesh.position.set(fx, h / 2, fz);
          const roof = new THREE.Mesh(
            trackGeo(new THREE.BoxGeometry(w + 0.7, 0.7, d + 0.7)),
            roofMats[Math.floor(rand() * roofMats.length)],
          );
          roof.position.set(fx, h + 0.35, fz);
          group.add(mesh, roof);
        }
        addCollider(fx, fz, w, d, h, 'building');
      }
    }
  }

  // Flock of 14 animated white doves / birds soaring above Toshkent!
  interface BirdActor {
    group: THREE.Group;
    leftWing: THREE.Mesh;
    rightWing: THREE.Mesh;
    cx: number;
    cz: number;
    radius: number;
    height: number;
    speed: number;
    phase: number;
  }
  const birds: BirdActor[] = [];
  const birdMat = trackMat(new THREE.MeshBasicMaterial({ color: 0xf8fafc, side: THREE.DoubleSide }));
  const wingGeo = trackGeo(new THREE.PlaneGeometry(0.95, 0.34));
  const birdBodyGeo = trackGeo(new THREE.ConeGeometry(0.11, 0.48, 5));
  birdBodyGeo.rotateX(Math.PI / 2);
  for (let bi = 0; bi < 14; bi++) {
    const bg = new THREE.Group();
    bg.add(new THREE.Mesh(birdBodyGeo, birdMat));
    const lw = new THREE.Mesh(wingGeo, birdMat);
    lw.position.set(-0.46, 0, 0);
    lw.rotation.x = -Math.PI / 2;
    const rw = new THREE.Mesh(wingGeo, birdMat);
    rw.position.set(0.46, 0, 0);
    rw.rotation.x = -Math.PI / 2;
    bg.add(lw, rw);
    group.add(bg);
    birds.push({
      group: bg,
      leftWing: lw,
      rightWing: rw,
      cx: bi < 8 ? 0 : -110,
      cz: bi < 8 ? -20 : -130,
      radius: 26 + (bi % 5) * 14,
      height: 24 + (bi % 4) * 9,
      speed: 0.24 + (bi % 3) * 0.08,
      phase: (bi / 14) * Math.PI * 2,
    });
  }

  // 13. 3D TRAFFIC LIGHTS (SVETOFOR) at TRAFFIC_LIGHT_INTERSECTIONS
  const ewRedMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x3b0a0a, emissive: 0xef4444, emissiveIntensity: 0.1 }));
  const ewYellowMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x422e06, emissive: 0xfacc15, emissiveIntensity: 0.1 }));
  const ewGreenMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x06361b, emissive: 0x22c55e, emissiveIntensity: 2.2 }));
  const nsRedMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x3b0a0a, emissive: 0xef4444, emissiveIntensity: 2.2 }));
  const nsYellowMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x422e06, emissive: 0xfacc15, emissiveIntensity: 0.1 }));
  const nsGreenMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x06361b, emissive: 0x22c55e, emissiveIntensity: 0.1 }));

  const tlPoleGeo = trackGeo(new THREE.CylinderGeometry(0.16, 0.2, 6.0, 6));
  const tlArmGeo = trackGeo(new THREE.BoxGeometry(0.22, 0.22, 3.8));
  const tlBoxGeo = trackGeo(new THREE.BoxGeometry(0.68, 1.9, 0.56));
  const tlBulbGeo = trackGeo(new THREE.SphereGeometry(0.24, 8, 8));
  const tlBodyMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5, metalness: 0.6 }));

  const addSignalHead = (parent: THREE.Group, x: number, y: number, z: number, rotY: number, axis: 'ew' | 'ns') => {
    const head = new THREE.Group();
    head.position.set(x, y, z);
    head.rotation.y = rotY;
    head.add(new THREE.Mesh(tlBoxGeo, tlBodyMat));
    for (const side of [0.29, -0.29]) {
      const r = new THREE.Mesh(tlBulbGeo, axis === 'ew' ? ewRedMat : nsRedMat);
      r.position.set(0, 0.58, side);
      const yl = new THREE.Mesh(tlBulbGeo, axis === 'ew' ? ewYellowMat : nsYellowMat);
      yl.position.set(0, 0, side);
      const gr = new THREE.Mesh(tlBulbGeo, axis === 'ew' ? ewGreenMat : nsGreenMat);
      gr.position.set(0, -0.58, side);
      head.add(r, yl, gr);
    }
    parent.add(head);
  };

  for (const tl of TRAFFIC_LIGHT_INTERSECTIONS) {
    const corner = ROAD_WIDTH / 2 + 1.5;
    const g = new THREE.Group();
    g.position.set(tl.x, 0, tl.z);
    const mast1 = new THREE.Mesh(tlPoleGeo, tlBodyMat);
    mast1.position.set(corner, 3.0, -corner);
    const arm1 = new THREE.Mesh(tlArmGeo, tlBodyMat);
    arm1.position.set(corner - 1.8, 5.8, -corner);
    arm1.rotation.y = Math.PI / 2;
    g.add(mast1, arm1);
    addSignalHead(g, corner - 3.3, 5.6, -corner, 0, 'ns');

    const mast2 = new THREE.Mesh(tlPoleGeo, tlBodyMat);
    mast2.position.set(-corner, 3.0, corner);
    const arm2 = new THREE.Mesh(tlArmGeo, tlBodyMat);
    arm2.position.set(-corner, 5.8, corner - 1.8);
    g.add(mast2, arm2);
    addSignalHead(g, -corner, 5.6, corner - 3.3, Math.PI / 2, 'ew');
    group.add(g);
  }

  // 14. INSTANCED CHINOR TREES
  const treePositions: Array<[number, number, number]> = [];
  for (const rx of [...ROAD_XS.filter((_, i) => i % 2 === 0 || (i >= 3 && i <= 5)), ...FARGONA_XS.filter((_, i) => i % 2 === 0)]) {
    for (let z = -500; z <= 500; z += 72) {
      for (const side of [-1, 1]) {
        const tx = rx + side * (ROAD_WIDTH / 2 + 3.8);
        if (!isReserved(tx, z, 2.5) && Math.hypot(tx, z) > 40) {
          treePositions.push([tx, z, 1.0 + rand() * 0.48]);
        }
      }
    }
  }
  for (let hx = HIGHWAY_X_START + 25; hx < HIGHWAY_X_END - 20; hx += 44) {
    for (const side of [-1, 1]) {
      treePositions.push([hx, HIGHWAY_Z + side * (26 + rand() * 18), 1.1 + rand() * 0.5]);
    }
  }
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    if (Math.sin(a) > 0.45) continue; // Keep south sightline to Amir Temur statue open!
    treePositions.push([Math.cos(a) * 11.6, Math.sin(a) * 11.6, 0.72 + (i % 2) * 0.1]);
  }

  const trunkGeo = trackGeo(new THREE.CylinderGeometry(0.18, 0.36, 3.8, 7));
  const crownGeo = trackGeo(new THREE.DodecahedronGeometry(2.15, 1));
  const poplarGeo = trackGeo(new THREE.DodecahedronGeometry(1.15, 1));
  const trunkMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x5c4632, roughness: 0.94 }));
  const crownMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.85 }));
  const trunks = new THREE.InstancedMesh(trunkGeo, trunkMat, treePositions.length);
  const crownsMain = new THREE.InstancedMesh(crownGeo, crownMat, treePositions.length);
  const crownsSide = new THREE.InstancedMesh(poplarGeo, crownMat, treePositions.length * 2);
  const dummy = new THREE.Object3D();
  const leafPalette = [0x3b592c, 0x4c7c34, 0x517e34, 0x3f7531, 0x456b2e, 0x6b8447];

  treePositions.forEach(([tx, tz, sc], idx) => {
    const gy = groundHeightAt(tx, tz);
    const isPoplar = idx % 3 === 0;
    const shade = leafPalette[idx % leafPalette.length];

    dummy.position.set(tx, gy + (isPoplar ? 3.2 : 1.85) * sc, tz);
    dummy.rotation.set(0, idx * 1.1, 0);
    dummy.scale.set(sc * (isPoplar ? 0.72 : 1.0), sc * (isPoplar ? 1.65 : 1.0), sc * (isPoplar ? 0.72 : 1.0));
    dummy.updateMatrix();
    trunks.setMatrixAt(idx, dummy.matrix);

    if (isPoplar) {
      // Tall columnar Lombardy poplar (terak) multi-tier instanced spire
      dummy.position.set(tx, gy + 4.9 * sc, tz);
      dummy.scale.set(sc * 0.56, sc * 1.65, sc * 0.56);
      dummy.updateMatrix();
      crownsMain.setMatrixAt(idx, dummy.matrix);
      crownsMain.setColorAt(idx, cTmp.setHex(shade));

      dummy.position.set(tx, gy + 7.2 * sc, tz);
      dummy.scale.set(sc * 0.78, sc * 1.45, sc * 0.78);
      dummy.updateMatrix();
      crownsSide.setMatrixAt(idx * 2, dummy.matrix);
      crownsSide.setColorAt(idx * 2, cTmp.setHex(0x5b8b3f));

      dummy.position.set(tx, gy + 9.1 * sc, tz);
      dummy.scale.set(sc * 0.45, sc * 1.15, sc * 0.45);
      dummy.updateMatrix();
      crownsSide.setMatrixAt(idx * 2 + 1, dummy.matrix);
      crownsSide.setColorAt(idx * 2 + 1, cTmp.setHex(0x4c7c34));
    } else {
      // Spreading Uzbek orchard tree (tut / orik / olma / tol) multi-lobe crown
      dummy.position.set(tx, gy + 4.55 * sc, tz);
      dummy.scale.set(sc * 1.1, sc * 0.85, sc * 1.06);
      dummy.updateMatrix();
      crownsMain.setMatrixAt(idx, dummy.matrix);
      crownsMain.setColorAt(idx, cTmp.setHex(shade));

      const ang = idx * 1.7;
      dummy.position.set(tx + Math.cos(ang) * 1.35 * sc, gy + 4.0 * sc, tz + Math.sin(ang) * 1.35 * sc);
      dummy.scale.set(sc * 1.08, sc * 0.86, sc * 1.02);
      dummy.updateMatrix();
      crownsSide.setMatrixAt(idx * 2, dummy.matrix);
      crownsSide.setColorAt(idx * 2, cTmp.setHex(leafPalette[(idx + 1) % leafPalette.length]));

      // Subtle accent lobe (gives apricot/apple/mulberry organic canopy silhouette)
      dummy.position.set(tx - Math.cos(ang) * 1.18 * sc, gy + 5.1 * sc, tz - Math.sin(ang) * 1.18 * sc);
      dummy.scale.set(sc * 0.96, sc * 0.78, sc * 0.92);
      dummy.updateMatrix();
      crownsSide.setMatrixAt(idx * 2 + 1, dummy.matrix);
      crownsSide.setColorAt(idx * 2 + 1, cTmp.setHex(leafPalette[(idx + 2) % leafPalette.length]));
    }
  });
  trunks.instanceMatrix.needsUpdate = true;
  crownsMain.instanceMatrix.needsUpdate = true;
  crownsSide.instanceMatrix.needsUpdate = true;
  if (crownsMain.instanceColor) crownsMain.instanceColor.needsUpdate = true;
  if (crownsSide.instanceColor) crownsSide.instanceColor.needsUpdate = true;
  trunks.computeBoundingSphere();
  crownsMain.computeBoundingSphere();
  crownsSide.computeBoundingSphere();
  group.add(trunks, crownsMain, crownsSide);

  // 15. DARK-GREEN VINTAGE ARCHED STREETLAMPS along major avenues & highway
  const lampPositions: Array<[number, number]> = [];
  for (const rz of [-390, -260, -130, 0, 130, 260, 390]) {
    for (let x = -490; x <= 490; x += 110) {
      if (Math.abs(x) < 16) continue;
      lampPositions.push([x, rz - ROAD_WIDTH / 2 - 1.4]);
      lampPositions.push([x, rz + ROAD_WIDTH / 2 + 1.4]);
    }
  }
  for (let hx = HIGHWAY_X_START + 30; hx < HIGHWAY_X_END - 20; hx += 70) {
    lampPositions.push([hx, HIGHWAY_Z - 11.8]);
    lampPositions.push([hx, HIGHWAY_Z + 11.8]);
  }
  for (const fz of [-260, -130, 0, 130, 260]) {
    for (let x = 1520; x <= 2100; x += 115) {
      lampPositions.push([x, fz - ROAD_WIDTH / 2 - 1.4]);
    }
  }
  const lampPoleGeo = trackGeo(new THREE.CylinderGeometry(0.11, 0.17, 6.6, 6));
  const lampPoleMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x164e3f, roughness: 0.42, metalness: 0.65 }));
  const lampBulbGeo = trackGeo(new THREE.SphereGeometry(0.36, 8, 8));
  const poles = new THREE.InstancedMesh(lampPoleGeo, lampPoleMat, lampPositions.length);
  const bulbs = new THREE.InstancedMesh(lampBulbGeo, lampBulbMat, lampPositions.length);
  lampPositions.forEach(([lx, lz], idx) => {
    dummy.position.set(lx, 3.3, lz);
    dummy.scale.setScalar(1);
    dummy.rotation.set(0, 0, 0);
    dummy.updateMatrix();
    poles.setMatrixAt(idx, dummy.matrix);
    dummy.position.set(lx, 6.7, lz);
    dummy.updateMatrix();
    bulbs.setMatrixAt(idx, dummy.matrix);
  });
  poles.instanceMatrix.needsUpdate = true;
  bulbs.instanceMatrix.needsUpdate = true;
  group.add(poles, bulbs);

  // 16. DRIFTING ANIMATED SKY CLOUDS across the massive 2775m valley!
  const cloudMat = trackMat(
    new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85 }),
  );
  const cloudPuffGeo = trackGeo(new THREE.BoxGeometry(20, 6.5, 13));
  for (let i = 0; i < 20; i++) {
    const cg = new THREE.Group();
    const p1 = new THREE.Mesh(cloudPuffGeo, cloudMat);
    const p2 = new THREE.Mesh(cloudPuffGeo, cloudMat);
    p2.scale.set(0.7, 1.35, 0.85);
    p2.position.set(10, 2.5, 1);
    const p3 = new THREE.Mesh(cloudPuffGeo, cloudMat);
    p3.scale.set(0.65, 0.9, 0.8);
    p3.position.set(-11, 0.8, -1);
    cg.add(p1, p2, p3);
    const cx = -500 + i * 145;
    const cz = -380 + ((i * 151) % 760);
    cg.position.set(cx, 132 + (i % 4) * 20, cz);
    cg.userData = { speed: 3.5 + (i % 3) * 1.4 };
    clouds.push(cg);
    group.add(cg);
  }

  // Monumental Uzbekistan Flag near Amir Temur Square
  const mainFlagPole = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.24, 0.38, 25, 10)), steelMat);
  mainFlagPole.position.set(-28, 12.5, -26);
  const mainFlag = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(8.2, 4.1)),
    trackMat(new THREE.MeshBasicMaterial({ map: textures.uzFlag, side: THREE.DoubleSide })),
  );
  mainFlag.position.set(-23.9, 23, -26);
  group.add(mainFlagPole, mainFlag);

  // 17. REALISTIC CITY GAS STATIONS (with canopies, price pylons, pumps, parking lines, mini-mart)
  const makePricePylonTexture = (brand: string, price: number) => {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 384;
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.fillStyle = '#16a34a';
    ctx.fillRect(0, 0, c.width, 76);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 30px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(brand.slice(0, 12).toUpperCase(), c.width / 2, 48);
    const rows = [
      ['AI-95', String(price + 1800), '#38bdf8'],
      ['AI-92', String(price), '#4ade80'],
      ['AI-80', String(Math.max(6800, price - 1600)), '#fbbf24'],
      ['METAN', '3950', '#f97316'],
    ];
    rows.forEach(([fuel, val, col], idx) => {
      const y = 132 + idx * 62;
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(16, y - 34, c.width - 32, 48);
      ctx.fillStyle = col;
      ctx.font = 'bold 26px sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(fuel, 28, y);
      ctx.fillStyle = '#f8fafc';
      ctx.textAlign = 'right';
      ctx.fillText(val, c.width - 28, y);
    });
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  };

  for (const gs of GAS_STATIONS) {
    if (gs.id === 'gs_qamchiq1' || gs.id === 'gs_qamchiq2') continue;
    const gStation = new THREE.Group();
    gStation.position.set(gs.x, groundHeightAt(gs.x, gs.z), gs.z);

    // Asphalt pad + parking bay lines
    const pad = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(20, 0.14, 14)),
      trackMat(new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.85 })),
    );
    pad.position.y = 0.07;
    pad.receiveShadow = true;
    gStation.add(pad);

    const lineMat = trackMat(new THREE.MeshBasicMaterial({ color: 0xfacc15 }));
    for (const lz of [-3.6, 0, 3.6]) {
      const line = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(0.16, 4.2)), lineMat);
      line.rotation.x = -Math.PI / 2;
      line.position.set(lz * 1.4, 0.15, 3.8);
      gStation.add(line);
    }

    // Canopy
    const canopy = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(16.5, 0.95, 9.6)),
      trackMat(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35, metalness: 0.25 })),
    );
    canopy.position.set(0, 5.4, 0);
    canopy.castShadow = true;
    gStation.add(canopy);
    const fascia = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(16.7, 0.42, 9.8)),
      trackMat(
        new THREE.MeshStandardMaterial({
          color: gs.city === 'toshkent' ? 0x16a34a : 0x0284c7,
          emissive: gs.city === 'toshkent' ? 0x15803d : 0x0369a1,
          emissiveIntensity: 0.5,
          roughness: 0.3,
        }),
      ),
    );
    fascia.position.set(0, 5.9, 0);
    gStation.add(fascia);

    // 4 Canopy columns + 2 islands with fuel pumps
    const islandMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.7 }));
    const pumpBodyMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35, metalness: 0.3 }));
    const pumpTopMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.4 }));
    for (const px of [-5.2, 5.2]) {
      const col = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.45, 5.4, 0.45)), steelMat);
      col.position.set(px, 2.7, -2.6);
      gStation.add(col);
      const col2 = col.clone();
      col2.position.z = 2.6;
      gStation.add(col2);
    }
    for (const ix of [-3.2, 3.2]) {
      const island = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.8, 0.25, 1.3)), islandMat);
      island.position.set(ix, 0.18, 0);
      gStation.add(island);
      const pump = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.15, 2.15, 0.62)), pumpBodyMat);
      pump.position.set(ix, 1.28, 0);
      pump.castShadow = true;
      gStation.add(pump);
      const cap = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.22, 0.28, 0.68)), pumpTopMat);
      cap.position.set(ix, 2.42, 0);
      gStation.add(cap);
    }

    // Mini-mart kiosk behind pumps
    const mart = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(7.2, 3.4, 3.8)),
      trackMat(new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.55 })),
    );
    mart.position.set(-2.5, 1.7, -5.2);
    mart.castShadow = true;
    gStation.add(mart);

    // Tall illuminated price pylon
    const pylonTex = trackTex(makePricePylonTexture(gs.name.split(' ')[0] || 'UNG', gs.pricePerLiter));
    const pylon = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(2.4, 6.4, 0.55)),
      trackMat(new THREE.MeshBasicMaterial({ map: pylonTex })),
    );
    pylon.position.set(8.6, 3.5, 5.2);
    gStation.add(pylon);
    const pylonStand = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.5, 1.2, 0.45)), steelMat);
    pylonStand.position.set(8.6, 0.6, 5.2);
    gStation.add(pylonStand);

    group.add(gStation);
    // Keep only the mini-mart kiosk solid so cars can smoothly drive into the canopy lanes!
    addCollider(gs.x - 2.5, gs.z - 5.2, 7.2, 3.8, 3.4, 'gas_mart');
  }

  // 18. SUPERMARKET STOREFRONTS (Korzinka, Havas, Makro) with automatic sliding glass doors
  const shopDoorAnim: Array<{
    x: number;
    z: number;
    doorL: THREE.Mesh;
    doorR: THREE.Mesh;
    slide: number;
  }> = [];

  for (const shop of SHOP_LOCATIONS) {
    const sg = new THREE.Group();
    sg.position.set(shop.x, groundHeightAt(shop.x, shop.z), shop.z);
    const accentColor = new THREE.Color(shop.color);

    // Main store body
    const storeBody = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(14, 5.4, 10)),
      trackMat(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.72 })),
    );
    storeBody.position.set(0, 2.7, -3.5);
    storeBody.castShadow = true;
    storeBody.receiveShadow = true;
    sg.add(storeBody);

    // Branded fascia sign
    const sTex = trackTex(makeFacadeSignTexture(shop.brand.toUpperCase(), shop.color, '#ffffff'));
    const fascia = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(14.3, 1.25, 0.35)),
      trackMat(new THREE.MeshBasicMaterial({ map: sTex })),
    );
    fascia.position.set(0, 4.75, 1.6);
    sg.add(fascia);

    // Canopy overhang
    const awning = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(8.5, 0.28, 2.2)),
      trackMat(new THREE.MeshStandardMaterial({ color: accentColor, roughness: 0.45 })),
    );
    awning.position.set(0, 3.25, 2.4);
    sg.add(awning);

    // Automatic sliding glass doors
    const sDoorMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0xbae6fd,
        transparent: true,
        opacity: 0.55,
        roughness: 0.08,
        metalness: 0.2,
      }),
    );
    const dLeft = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.55, 2.7, 0.08)), sDoorMat);
    dLeft.position.set(-0.78, 1.35, 1.56);
    const dRight = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.55, 2.7, 0.08)), sDoorMat);
    dRight.position.set(0.78, 1.35, 1.56);
    sg.add(dLeft, dRight);

    // Entry mat
    const sMat = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(3.8, 0.04, 1.8)),
      trackMat(new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.95 })),
    );
    sMat.position.set(0, 0.02, 2.6);
    sg.add(sMat);

    // Dedicated paved parking apron & bay markings in front of shop (clear of driving lanes)
    const apron = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(16.5, 0.06, 7.6)),
      trackMat(new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.9 })),
    );
    apron.position.set(0, 0.03, 5.4);
    apron.receiveShadow = true;
    sg.add(apron);
    const lineMat = trackMat(new THREE.MeshBasicMaterial({ color: 0xf8fafc }));
    for (const lx of [-6.0, -2.5, 2.5, 6.0]) {
      const bayLine = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.14, 0.02, 4.4)), lineMat);
      bayLine.position.set(lx, 0.07, 6.0);
      sg.add(bayLine);
    }

    group.add(sg);
    addCollider(shop.x, shop.z - 4.0, 13.8, 8.8, 5.4, 'shop_building');
    shopDoorAnim.push({ x: shop.x, z: shop.z + 2.0, doorL: dLeft, doorR: dRight, slide: 0 });
  }

  // 19. ANIMATED GLASS TOWER ELEVATOR on Tashkent City skyline
  const elevatorShaft = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(2.6, 54, 1.6)),
    trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x0f172a,
        transparent: true,
        opacity: 0.35,
        roughness: 0.2,
        metalness: 0.7,
      }),
    ),
  );
  elevatorShaft.position.set(-102, 27, -48);
  group.add(elevatorShaft);
  const elevatorCab = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(2.2, 2.8, 1.8)),
    trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xfde68a,
        emissive: 0xf59e0b,
        emissiveIntensity: 1.35,
        roughness: 0.15,
        metalness: 0.5,
      }),
    ),
  );
  elevatorCab.position.set(-102, 6, -48);
  group.add(elevatorCab);

  // 20. HERO WIND-SWAYING UZBEK TREES (all 6 species around Amir Temur & Spawn Avenue!)
  const swayingCrowns: Array<{ crown: THREE.Object3D; phase: number }> = [];
  const heroTreeCoords: Array<[number, number, number]> = [
    [-16, 46, 1.05],
    [16.5, 45, 1.0],
    [-16, 70, 1.1],
    [16.5, 70, 0.98],
    [-22, 22, 1.12],
    [22, 22, 1.08],
    [-22, -22, 1.05],
    [22, -22, 1.12],
    [40, 48, 1.0],
    [-40, 48, 1.05],
    [-16, 94, 1.1],
    [16.5, 94, 1.02],
  ];
  heroTreeCoords.forEach(([tx, tz, sc], idx) => {
    const species = UZBEK_TREE_SPECIES[idx % UZBEK_TREE_SPECIES.length];
    const { group: treeGrp, crown } = buildUzbekTree(species, sc, trackGeo, trackMat);
    treeGrp.position.set(tx, 0, tz);
    treeGrp.rotation.y = idx * 1.15;
    group.add(treeGrp);
    swayingCrowns.push({ crown, phase: idx * 0.9 });
  });

  // 21. LUSH AMIR TEMUR BOULEVARD PLANTERS, TULIP/ROSE FLOWERBEDS, BENCHES & BOLLARDS
  const planterCurbMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.72 }));
  const planterGrassMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x3b7a38, roughness: 0.92 }));
  const flowerColors = [0xe11d48, 0xfacc15, 0xec4899, 0xf97316, 0xfef3c7];
  const flowerGeo = trackGeo(new THREE.SphereGeometry(0.24, 6, 5));
  const stemGeo = trackGeo(new THREE.CylinderGeometry(0.03, 0.04, 0.34, 5));
  const stemMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x166534, roughness: 0.9 }));
  const blvdWoodMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x7c4a21, roughness: 0.72 }));
  const blvdIronMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x1f2937, roughness: 0.45, metalness: 0.72 }));

  for (const side of [-1, 1]) {
    for (const pz of [46, 58, 70, 82, 94]) {
      const px = side * 16.8;
      // Raised granite curb border + lush turf strip
      const curb = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.4, 0.28, 7.6)), planterCurbMat);
      curb.position.set(px, 0.14, pz);
      curb.receiveShadow = true;
      curb.castShadow = true;
      const turf = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.0, 0.08, 7.2)), planterGrassMat);
      turf.position.set(px, 0.26, pz);
      turf.receiveShadow = true;
      group.add(curb, turf);

      // Colorful Tashkent tulip/rose clusters inside each planter
      for (let fi = 0; fi < 10; fi++) {
        const fx = px + (fi % 2 === 0 ? -0.78 : 0.78) + ((fi * 17) % 10 - 5) * 0.05;
        const fz = pz - 2.6 + Math.floor(fi / 2) * 1.25;
        const fColor = flowerColors[(fi + pz) % flowerColors.length];
        const stem = new THREE.Mesh(stemGeo, stemMat);
        stem.position.set(fx, 0.44, fz);
        const bloom = new THREE.Mesh(
          flowerGeo,
          trackMat(new THREE.MeshStandardMaterial({ color: fColor, roughness: 0.62 })),
        );
        bloom.position.set(fx, 0.64, fz);
        group.add(stem, bloom);
      }

      // Decorative park bench beside alternating planters (clear of pedestrian walker lane ±11.4!)
      if (pz === 58 || pz === 82) {
        const bx = side * 14.3;
        const seat = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.58, 0.08, 1.9)), blvdWoodMat);
        seat.position.set(bx, 0.48, pz);
        seat.castShadow = true;
        const back = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.08, 0.46, 1.9)), blvdWoodMat);
        back.position.set(bx + side * 0.24, 0.74, pz);
        back.castShadow = true;
        const legA = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.5, 0.46, 0.08)), blvdIronMat);
        legA.position.set(bx, 0.23, pz - 0.78);
        const legB = legA.clone();
        legB.position.z = pz + 0.78;
        group.add(seat, back, legA, legB);
      }
    }

    // Sleek cast-iron bollards along the plaza edge facing the Matiz
    for (let bz = 44; bz <= 96; bz += 8) {
      const bollard = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.09, 0.11, 0.85, 8)), blvdIronMat);
      bollard.position.set(side * 12.6, 0.425, bz);
      bollard.castShadow = true;
      const cap = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.11, 0.11, 0.08, 8)), trackMat(new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.3, metalness: 0.65 })));
      cap.position.set(side * 12.6, 0.84, bz);
      group.add(bollard, cap);
    }
  }

  const updateOwnedHouses = (owned: HouseId[]) => {
    const ownedSet = new Set(owned);
    for (const [id, vis] of houseVisuals.entries()) {
      const isOwned = ownedSet.has(id);
      vis.ownedMarker.visible = isOwned;
      vis.windowMat.emissiveIntensity = isOwned ? 0.95 : 0.14;
      vis.windowMat.color.setHex(isOwned ? 0xfef3c7 : 0x334155);
    }
  };

  const updateTrafficLights = (ew: SignalColor, ns: SignalColor) => {
    ewRedMat.color.setHex(ew === 'red' ? 0xff4d4d : 0x3b0a0a);
    ewRedMat.emissiveIntensity = ew === 'red' ? 2.6 : 0.08;
    ewYellowMat.color.setHex(ew === 'yellow' ? 0xfacc15 : 0x422e06);
    ewYellowMat.emissiveIntensity = ew === 'yellow' ? 2.4 : 0.08;
    ewGreenMat.color.setHex(ew === 'green' ? 0x4ade80 : 0x06361b);
    ewGreenMat.emissiveIntensity = ew === 'green' ? 2.4 : 0.08;

    nsRedMat.color.setHex(ns === 'red' ? 0xff4d4d : 0x3b0a0a);
    nsRedMat.emissiveIntensity = ns === 'red' ? 2.6 : 0.08;
    nsYellowMat.color.setHex(ns === 'yellow' ? 0xfacc15 : 0x422e06);
    nsYellowMat.emissiveIntensity = ns === 'yellow' ? 2.4 : 0.08;
    nsGreenMat.color.setHex(ns === 'green' ? 0x4ade80 : 0x06361b);
    nsGreenMat.emissiveIntensity = ns === 'green' ? 2.4 : 0.08;
  };

  const setWeatherSurface = (weather: WeatherMode) => {
    if (weather === 'rain') {
      roadMatV.roughness = 0.14;
      roadMatH.roughness = 0.14;
      junctionMat.roughness = 0.14;
      highwayMat.roughness = 0.14;
      urbanBaseMat.color.setHex(0x8899ab);
      terrainMat.color.setHex(0xb4c7be);
      cloudMat.color.setHex(0x64748b);
    } else if (weather === 'snow') {
      roadMatV.roughness = 0.44;
      roadMatH.roughness = 0.44;
      junctionMat.roughness = 0.44;
      highwayMat.roughness = 0.44;
      urbanBaseMat.color.setHex(0xf1f7fc);
      terrainMat.color.setHex(0xf3f8fd);
      cloudMat.color.setHex(0xf8fbff);
    } else {
      roadMatV.roughness = 0.85;
      roadMatH.roughness = 0.85;
      junctionMat.roughness = 0.85;
      highwayMat.roughness = 0.82;
      urbanBaseMat.color.setHex(0xd6d1c6);
      terrainMat.color.setHex(0xffffff);
      cloudMat.color.setHex(0xffffff);
    }
  };

  const updateEnvironment = (elapsed: number, nightFactor: number, weather: 'clear' | 'rain' | 'snow' = 'clear') => {
    textures.water.offset.y = (elapsed * 0.09) % 1;
    beaconLightMat.emissiveIntensity = 1.2 + Math.sin(elapsed * 4.8) * 1.2;

    ferrisWheelPivot.rotation.x = elapsed * 0.35;
    mainFlag.rotation.y = Math.sin(elapsed * 2.2) * 0.14;

    const pa = elapsed * 0.16;
    const planeX = 160 + Math.cos(pa) * 280;
    const planeZ = 240 + Math.sin(pa) * 200;
    flyingPlane.position.set(planeX, 98 + Math.sin(elapsed * 0.6) * 6, planeZ);
    flyingPlane.rotation.y = -pa;
    flyingPlane.rotation.z = 0.16;

    for (const cg of clouds) {
      cg.position.x += cg.userData.speed * 0.03;
      if (cg.position.x > 2400) cg.position.x = -620;
    }

    // Animated Nest One fountain jets
    for (const drop of fountainDrops) {
      const ph = (elapsed * 2.6 + drop.userData.phase) % 2.2;
      const r = 0.7 + ph * 1.6;
      const ang = drop.userData.angle;
      drop.position.x = -156 + Math.cos(ang) * r;
      drop.position.z = -86 + Math.sin(ang) * r;
      drop.position.y = 0.8 + Math.max(0, 5.2 * ph - 2.3 * ph * ph);
      drop.scale.setScalar(Math.max(0.3, 1.0 - ph * 0.25));
    }

    // Animated Hilton Musical Dancing Fountain jets!
    for (const jet of hiltonFountainJets) {
      const wave = 0.5 + 0.5 * Math.sin(elapsed * 3.8 + jet.userData.phase);
      const h = 1.8 + wave * 9.5;
      jet.scale.set(0.85 + wave * 0.35, h, 0.85 + wave * 0.35);
      jet.position.y = 0.65 + h * 0.5;
      const mat = jet.userData.baseMat as THREE.MeshStandardMaterial;
      mat.emissiveIntensity = 0.45 + nightFactor * 1.6 + wave * 0.55;
    }

    for (const vis of houseVisuals.values()) {
      if (vis.ownedMarker.visible) {
        const crest = vis.ownedMarker.getObjectByName('houseCrest');
        if (crest) {
          crest.rotation.y = elapsed * 1.8;
          crest.position.y = 12.2 + Math.sin(elapsed * 2.8) * 0.45;
        }
      }
    }

    // Animated soaring flock of doves / birds over Toshkent!
    for (const b of birds) {
      const ang = elapsed * b.speed + b.phase;
      b.group.position.set(
        b.cx + Math.cos(ang) * b.radius,
        b.height + Math.sin(elapsed * 1.4 + b.phase) * 2.8,
        b.cz + Math.sin(ang) * b.radius,
      );
      b.group.rotation.y = -ang;
      const flap = Math.sin(elapsed * 8.5 + b.phase * 3) * 0.52;
      b.leftWing.rotation.z = flap;
      b.rightWing.rotation.z = -flap;
    }

    lampBulbMat.emissiveIntensity = 0.28 + nightFactor * 2.8;
    for (const wm of buildingWindowMats) {
      wm.emissiveIntensity = 0.08 + nightFactor * 0.68;
    }
    for (const lm of villaLedMats) {
      lm.emissiveIntensity = 0.22 + nightFactor * 2.1;
    }

    // Animated tower elevator gliding up & down
    elevatorCab.position.y = 4.5 + (0.5 + 0.5 * Math.sin(elapsed * 0.55)) * 46;

    // Dynamic gusty wind sway on all hero Uzbek tree species (reacts strongly to rain/snow & wind gusts!)
    const gustWave = 0.5 + 0.5 * Math.sin(elapsed * 0.45) * Math.sin(elapsed * 0.23 + 1.1);
    const windMult = weather === 'rain' ? 2.6 : weather === 'snow' ? 2.05 : 1.0 + gustWave * 1.35;
    const windFreq = weather === 'rain' ? 2.4 : weather === 'snow' ? 2.0 : 1.5 + gustWave * 0.55;
    const baseLean = (weather === 'rain' ? 0.055 : 0.022) + gustWave * 0.032;
    for (const st of swayingCrowns) {
      const sway = Math.sin(elapsed * windFreq + st.phase);
      const flutter = Math.sin(elapsed * 4.2 + st.phase * 2.1) * 0.014 * windMult;
      st.crown.rotation.z = baseLean + sway * 0.058 * windMult + flutter;
      st.crown.rotation.x = Math.cos(elapsed * (windFreq * 0.78) + st.phase) * 0.038 * windMult;
    }
  };

  const updateInteractiveWorld = (_elapsed: number, playerX: number, playerZ: number, dt: number) => {
    for (const s of shopDoorAnim) {
      const dist = Math.hypot(playerX - s.x, playerZ - s.z);
      const target = dist < 10 ? 1 : 0;
      s.slide += (target - s.slide) * Math.min(1, dt * 6);
      s.doorL.position.x = -0.78 - s.slide * 1.32;
      s.doorR.position.x = 0.78 + s.slide * 1.32;
    }
  };

  return {
    group,
    colliders,
    houseVisuals,
    lampBulbMat,
    buildingWindowMats,
    beaconLightMat,
    fountainDrops,
    waterTex: textures.water,
    updateOwnedHouses,
    updateEnvironment,
    updateInteractiveWorld,
    updateTrafficLights,
    setWeatherSurface,
    dispose: () => {
      for (const g of ownedGeos) g.dispose();
      for (const m of ownedMats) m.dispose();
      for (const t of ownedTexs) t.dispose();
    },
  };
}

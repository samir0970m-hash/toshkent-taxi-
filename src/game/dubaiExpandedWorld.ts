import * as THREE from 'three';
import {
  DUBAI_8_DISTRICTS,
  generateDubaiDistrictBuildings,
  type DubaiBuildingSpec,
  type DubaiDistrictId,
} from './dubaiDistrictsCatalog';

export interface DubaiExpandedWorldHandle {
  group: THREE.Group;
  update: (dt: number, elapsed: number, nightFactor: number) => void;
  dispose: () => void;
}

function makeDubaiFacadeTexture(
  wallHex: string,
  winLitHex: string,
  winDarkHex: string,
  rows: number,
  cols: number,
  balconies: boolean,
): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = wallHex;
    ctx.fillRect(0, 0, 256, 256);

    const cw = 256 / cols;
    const ch = 256 / rows;
    for (let r = 0; r < rows; r++) {
      // Floor slab line
      ctx.fillStyle = balconies ? 'rgba(255,255,255,0.42)' : 'rgba(15,23,42,0.3)';
      ctx.fillRect(0, r * ch, 256, 2);

      for (let col = 0; col < cols; col++) {
        const hash = Math.sin(r * 17.3 + col * 31.7) * 43758.5453;
        const lit = hash - Math.floor(hash) > 0.56;
        ctx.fillStyle = lit ? winLitHex : winDarkHex;
        const px = col * cw + cw * 0.14;
        const py = r * ch + ch * 0.18;
        ctx.fillRect(px, py, cw * 0.72, ch * 0.62);

        if (balconies && r % 2 === 0) {
          ctx.fillStyle = 'rgba(226,232,240,0.82)';
          ctx.fillRect(px - 2, py + ch * 0.5, cw * 0.78, 4);
        }
      }
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function makeDubaiBoardTexture(title: string, subtitle: string, accent = '#22d3ee'): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 140;
  const ctx = c.getContext('2d');
  if (ctx) {
    const g = ctx.createLinearGradient(0, 0, 512, 140);
    g.addColorStop(0, '#071226');
    g.addColorStop(1, '#172554');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 512, 140);
    ctx.strokeStyle = accent;
    ctx.lineWidth = 6;
    ctx.strokeRect(8, 8, 496, 124);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 52px sans-serif';
    ctx.fillText(title, 256, 72);
    ctx.fillStyle = accent;
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText(subtitle, 256, 112);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeCalligraphyRingTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(0, 0, 512, 256);
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 5;
    for (let y = 26; y < 240; y += 38) {
      ctx.beginPath();
      for (let x = 0; x <= 512; x += 24) {
        const wave = Math.sin(x * 0.045 + y) * 9;
        if (x === 0) ctx.moveTo(x, y + wave);
        else ctx.lineTo(x, y + wave);
      }
      ctx.stroke();
    }
    // Glowing cyan calligraphy slits
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 3;
    for (let y = 45; y < 235; y += 38) {
      ctx.beginPath();
      for (let x = 0; x <= 512; x += 32) {
        const wave = Math.cos(x * 0.05 + y) * 7;
        if (x === 0) ctx.moveTo(x, y + wave);
        else ctx.lineTo(x, y + wave);
      }
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

/**
 * Full Expanded Real-Map 3D Dubai City:
 * - Dubai Mall & Grand Atrium
 * - Business Bay & Dubai Water Canal + Arched Bridge + Animated Yachts
 * - DIFC & Iconic Silver Torus Museum of the Future
 * - Dubai Marina / JBR & Slowly Rotating Ain Dubai Ferris Wheel
 * - Jumeirah Beach, Luxury Villas (uylar) & Iconic Sail-Shaped Burj Al Arab
 * - Dubai Frame (95m Gold) & Zabeel Park Residential Apartments (domlar)
 * - Palm Jumeirah Archipelago, 20+ Waterfront Villas, Atlantis Saroyi & Palm Monorail
 * - Animated Elevated Dubai Metro Train & Sightseeing Helicopters
 */
export function buildDubaiExpandedWorld(): DubaiExpandedWorldHandle {
  const group = new THREE.Group();
  group.name = 'dubai_expanded_world';

  const ownedGeos: THREE.BufferGeometry[] = [];
  const ownedMats: THREE.Material[] = [];
  const ownedTexs: THREE.Texture[] = [];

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

  // Shared procedural PBR textures
  const glassTex = trackTex(makeDubaiFacadeTexture('#0f2942', '#7dd3fc', '#0b192c', 12, 8, false));
  const domTex = trackTex(makeDubaiFacadeTexture('#e2e8f0', '#fde68a', '#334155', 10, 6, true));
  const hotelTex = trackTex(makeDubaiFacadeTexture('#f1f5f9', '#fef08a', '#1e3a5f', 10, 8, true));
  const museumTex = trackTex(makeCalligraphyRingTexture());

  // Shared materials
  const sandMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xe9d8b8, roughness: 0.85 }));
  const beachSandMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xf6e2b3, roughness: 0.9 }));
  const parkGrassMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.88 }));
  const asphaltMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x1e2530, roughness: 0.86 }));
  const marbleMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.3, metalness: 0.12 }));
  const goldMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xf5c451, roughness: 0.22, metalness: 0.88 }));
  const steelMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.26, metalness: 0.8 }));
  const villaRoofMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xc2410c, roughness: 0.72 }));
  const waterMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x06b6d4,
      emissive: 0x0e7490,
      emissiveIntensity: 0.32,
      roughness: 0.08,
      metalness: 0.45,
      transparent: true,
      opacity: 0.88,
    }),
  );
  const laneMarkMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xd97706, emissiveIntensity: 0.25 }),
  );
  const neonGlowMats: THREE.MeshStandardMaterial[] = [];
  const makeNeonMat = (hex: number): THREE.MeshStandardMaterial => {
    const m = trackMat(
      new THREE.MeshStandardMaterial({ color: hex, emissive: hex, emissiveIntensity: 1.25, roughness: 0.2 }),
    );
    neonGlowMats.push(m);
    return m;
  };
  const neonCyan = makeNeonMat(0x22d3ee);
  const neonGold = makeNeonMat(0xfde047);
  const neonPink = makeNeonMat(0xf472b6);
  const beaconRedMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xef4444, emissiveIntensity: 2.0 }),
  );
  const palmTrunkMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x7c5c3e, roughness: 0.9 }));
  const palmLeafMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.7, side: THREE.DoubleSide }),
  );

  // Night-reactive window facade materials
  const glassTowerMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: glassTex,
      emissiveMap: glassTex,
      emissive: 0x38bdf8,
      emissiveIntensity: 0.32,
      roughness: 0.14,
      metalness: 0.82,
    }),
  );
  const resDomMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: domTex,
      emissiveMap: domTex,
      emissive: 0xfde68a,
      emissiveIntensity: 0.2,
      roughness: 0.42,
      metalness: 0.25,
    }),
  );
  const hotelMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: hotelTex,
      emissiveMap: hotelTex,
      emissive: 0xfef08a,
      emissiveIntensity: 0.26,
      roughness: 0.3,
      metalness: 0.45,
    }),
  );
  const beaconMeshes: THREE.Mesh[] = [];
  const palmCrowns: Array<{ group: THREE.Group; phase: number }> = [];

  const unitBox = trackGeo(new THREE.BoxGeometry(1, 1, 1));
  const addPalm = (parent: THREE.Group, x: number, z: number, scale = 1, phase = 0) => {
    const trunk = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.28 * scale, 0.48 * scale, 7.6 * scale, 6)), palmTrunkMat);
    trunk.position.set(x, 3.8 * scale, z);
    parent.add(trunk);
    const crown = new THREE.Group();
    crown.position.set(x, 7.6 * scale, z);
    for (let f = 0; f < 6; f++) {
      const a = (f / 6) * Math.PI * 2;
      const frond = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.75 * scale, 4.2 * scale, 4)), palmLeafMat);
      frond.rotation.z = Math.PI * 0.42;
      frond.rotation.y = a;
      frond.position.set(Math.cos(a) * 1.7 * scale, -0.25 * scale, Math.sin(a) * 1.7 * scale);
      crown.add(frond);
    }
    parent.add(crown);
    palmCrowns.push({ group: crown, phase });
  };

  const addBuildingSpec = (parent: THREE.Group, b: DubaiBuildingSpec) => {
    if (b.kind === 'villa_uy') {
      const wall = new THREE.Mesh(
        unitBox,
        trackMat(new THREE.MeshStandardMaterial({ color: b.colorHex, roughness: 0.55 })),
      );
      wall.scale.set(b.w, b.h * 0.78, b.d);
      wall.position.set(b.dx, b.h * 0.39, b.dz);
      parent.add(wall);

      const roof = new THREE.Mesh(
        trackGeo(new THREE.ConeGeometry(Math.max(b.w, b.d) * 0.68, b.h * 0.34, 4)),
        trackMat(new THREE.MeshStandardMaterial({ color: b.trimHex, roughness: 0.68 })),
      );
      roof.rotation.y = Math.PI / 4;
      roof.position.set(b.dx, b.h * 0.78 + b.h * 0.16, b.dz);
      parent.add(roof);

      // Windows + arched luxury door
      const win = new THREE.Mesh(unitBox, glassTowerMat);
      win.scale.set(b.w * 0.6, b.h * 0.24, 0.35);
      win.position.set(b.dx, b.h * 0.45, b.dz + b.d / 2 + 0.12);
      parent.add(win);

      const door = new THREE.Mesh(unitBox, goldMat);
      door.scale.set(2.2, 3.6, 0.4);
      door.position.set(b.dx, 1.8, b.dz + b.d / 2 + 0.15);
      parent.add(door);

      if (b.hasPool) {
        const pool = new THREE.Mesh(unitBox, waterMat);
        pool.scale.set(b.w * 0.68, 0.28, 5.2);
        pool.position.set(b.dx, 0.16, b.dz + b.d / 2 + 4.2);
        parent.add(pool);
      }
      return;
    }

    const bodyMat =
      b.kind === 'glass_tower' ? glassTowerMat : b.kind === 'hotel' ? hotelMat : resDomMat;
    const body = new THREE.Mesh(unitBox, bodyMat);
    body.scale.set(b.w, b.h, b.d);
    body.position.set(b.dx, b.h / 2, b.dz);
    body.castShadow = true;
    parent.add(body);

    // Rooftop glowing neon trim crown
    const trim = new THREE.Mesh(unitBox, makeNeonMat(b.trimHex));
    trim.scale.set(b.w + 1.1, 1.1, b.d + 1.1);
    trim.position.set(b.dx, b.h + 0.45, b.dz);
    parent.add(trim);

    // Extruded balconies on residential domlar
    if (b.hasBalconies) {
      for (let fy = 9; fy < b.h - 5; fy += 9) {
        const bal = new THREE.Mesh(unitBox, marbleMat);
        bal.scale.set(b.w + 0.9, 0.75, b.d + 0.9);
        bal.position.set(b.dx, fy, b.dz);
        parent.add(bal);
      }
    }

    if (b.hasHelipad) {
      const hb = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.65, 8, 8)), beaconRedMat);
      hb.position.set(b.dx, b.h + 2.2, b.dz);
      parent.add(hb);
      beaconMeshes.push(hb);
    }
  };

  // ==================== 0. EXPANDED SOUTHERN DUBAI BASE & BOULEVARDS ====================
  const southGround = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(770, 0.2, 860)), sandMat);
  southGround.position.set(1125, -0.1, 1800);
  southGround.receiveShadow = true;
  group.add(southGround);

  // Main North-South Sheikh Zayed Spine extending from existing Dubai (z=1150) to Palm Jumeirah (z=2050)
  const szRoad = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(24, 0.14, 920)), asphaltMat);
  szRoad.position.set(1120, 0.04, 1600);
  group.add(szRoad);

  // East-West cross avenues connecting every new district
  for (const rz of [1520, 1850]) {
    const cross = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(710, 0.14, 22)), asphaltMat);
    cross.position.set(1125, 0.04, rz);
    group.add(cross);
  }
  // Connector avenue from Downtown to Dubai Mall
  const mallRoad = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(190, 0.14, 22)), asphaltMat);
  mallRoad.position.set(1310, 0.04, 1150);
  group.add(mallRoad);

  // Golden boulevard dashed stripes
  const dashEW = trackGeo(new THREE.BoxGeometry(5.5, 0.04, 0.4));
  const dashNS = trackGeo(new THREE.BoxGeometry(0.4, 0.04, 5.5));
  for (let z = 1200; z <= 2030; z += 18) {
    const d = new THREE.Mesh(dashNS, laneMarkMat);
    d.position.set(1120, 0.12, z);
    group.add(d);
  }
  for (const rz of [1520, 1850]) {
    for (let x = 790; x <= 1455; x += 18) {
      if (Math.abs(x - 1120) < 22) continue;
      const d = new THREE.Mesh(dashEW, laneMarkMat);
      d.position.set(x, 0.12, rz);
      group.add(d);
    }
  }

  // ==================== 1. DUBAI MALL & GRAND ATRIUM (1365, 1150) ====================
  const mallGroup = new THREE.Group();
  mallGroup.position.set(1365, 0, 1150);
  const mallMain = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(74, 22, 118)), marbleMat);
  mallMain.position.set(22, 11, 0);
  mallGroup.add(mallMain);
  const mallGlass = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.4, 16, 86)), glassTowerMat);
  mallGlass.position.set(-15.5, 10, 0);
  mallGroup.add(mallGlass);
  const mallDome = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(19, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2)),
    glassTowerMat,
  );
  mallDome.position.set(20, 22, 0);
  mallGroup.add(mallDome);
  const mallSignTex = trackTex(makeDubaiBoardTexture('THE DUBAI MALL', 'LUXURY SHOPPING · ATRIUM', '#facc15'));
  const mallSignMat = trackMat(
    new THREE.MeshStandardMaterial({ map: mallSignTex, emissiveMap: mallSignTex, emissive: 0xffffff, emissiveIntensity: 0.72 }),
  );
  const mallSign = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.4, 7.2, 28)), mallSignMat);
  mallSign.position.set(-16.5, 19.5, 0);
  mallGroup.add(mallSign);
  for (const b of generateDubaiDistrictBuildings('dubai_mall')) addBuildingSpec(mallGroup, b);
  for (let pz = -48; pz <= 48; pz += 24) addPalm(mallGroup, -24, pz, 0.95, pz * 0.1);
  group.add(mallGroup);

  // ==================== 2. BUSINESS BAY & DUBAI WATER CANAL (900, 1520) ====================
  const canalGroup = new THREE.Group();
  canalGroup.position.set(900, 0, 1520);
  const canalWater = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(240, 0.24, 34)), waterMat);
  canalWater.position.set(0, 0.08, 0);
  canalGroup.add(canalWater);
  // Iconic glowing pedestrian arch bridge over Dubai Canal
  const bridgeDeck = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(14, 1.2, 42)), marbleMat);
  bridgeDeck.position.set(0, 2.2, 0);
  const bridgeArch = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(20, 0.9, 8, 28, Math.PI)),
    neonCyan,
  );
  bridgeArch.rotation.y = Math.PI / 2;
  bridgeArch.position.set(0, 2.2, 0);
  canalGroup.add(bridgeDeck, bridgeArch);
  for (const b of generateDubaiDistrictBuildings('business_bay')) addBuildingSpec(canalGroup, b);
  for (let px = -90; px <= 90; px += 36) {
    addPalm(canalGroup, px, -24, 0.9, px * 0.05);
    addPalm(canalGroup, px, 24, 0.9, px * 0.07);
  }
  group.add(canalGroup);

  // ==================== 3. DIFC & ICONIC MUSEUM OF THE FUTURE (1345, 1520) ====================
  const difcGroup = new THREE.Group();
  difcGroup.position.set(1345, 0, 1520);
  const museumPedestal = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(28, 34, 6, 24)), parkGrassMat);
  museumPedestal.position.set(0, 3, 0);
  difcGroup.add(museumPedestal);
  const museumMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: museumTex,
      emissiveMap: museumTex,
      emissive: 0x38bdf8,
      emissiveIntensity: 0.45,
      metalness: 0.88,
      roughness: 0.16,
    }),
  );
  const museumTorus = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(22, 8.2, 18, 42)), museumMat);
  museumTorus.scale.set(1.18, 0.95, 0.62);
  museumTorus.position.set(0, 26, 0);
  museumTorus.rotation.y = Math.PI * 0.15;
  difcGroup.add(museumTorus);
  const musSignTex = trackTex(makeDubaiBoardTexture('MUSEUM OF THE FUTURE', 'DIFC · DUBAI INNOVATION', '#a78bfa'));
  const musSign = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(22, 5.2, 0.9)),
    trackMat(new THREE.MeshStandardMaterial({ map: musSignTex, emissiveMap: musSignTex, emissive: 0xffffff, emissiveIntensity: 0.68 })),
  );
  musSign.position.set(0, 8.5, 32);
  difcGroup.add(musSign);
  for (const b of generateDubaiDistrictBuildings('difc_future')) addBuildingSpec(difcGroup, b);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    addPalm(difcGroup, Math.cos(a) * 38, Math.sin(a) * 38, 0.85, i * 0.5);
  }
  group.add(difcGroup);

  // ==================== 4. DUBAI MARINA / JBR & AIN DUBAI FERRIS WHEEL (1120, 1650) ====================
  const marinaGroup = new THREE.Group();
  marinaGroup.position.set(1120, 0, 1650);
  const wheelStandMat = steelMat;
  for (const sx of [-1, 1]) {
    const leg = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(1.1, 1.8, 56, 8)), wheelStandMat);
    leg.position.set(sx * 16, 26, -12);
    leg.rotation.z = sx * 0.28;
    marinaGroup.add(leg);
  }
  const ainWheelGroup = new THREE.Group();
  ainWheelGroup.position.set(0, 50, -12);
  const ainRim = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(34, 1.35, 10, 48)), neonPink);
  const ainInnerRim = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(24, 0.7, 8, 36)), neonCyan);
  ainWheelGroup.add(ainRim, ainInnerRim);
  const podMeshes: THREE.Object3D[] = [];
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    const spoke = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.22, 0.22, 68, 5)), steelMat);
    spoke.rotation.z = a;
    ainWheelGroup.add(spoke);
    const pod = new THREE.Mesh(
      trackGeo(new THREE.CapsuleGeometry(1.5, 2.2, 6, 10)),
      i % 2 === 0 ? marbleMat : neonGold,
    );
    pod.position.set(Math.cos(a) * 34, Math.sin(a) * 34, 0);
    ainWheelGroup.add(pod);
    podMeshes.push(pod);
  }
  marinaGroup.add(ainWheelGroup);
  for (const b of generateDubaiDistrictBuildings('jbr_marina')) addBuildingSpec(marinaGroup, b);
  group.add(marinaGroup);

  // ==================== 5. JUMEIRAH BEACH, VILLAS & BURJ AL ARAB (900, 1850) ====================
  const jumeirahGroup = new THREE.Group();
  jumeirahGroup.position.set(900, 0, 1850);
  // Coastal water + sandy beach
  const gulfWater = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(118, 0.22, 210)), waterMat);
  gulfWater.position.set(-64, 0.06, 0);
  jumeirahGroup.add(gulfWater);
  const beachStrip = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(28, 0.26, 200)), beachSandMat);
  beachStrip.position.set(8, 0.08, 0);
  jumeirahGroup.add(beachStrip);
  // Causeway bridge to Burj Al Arab island
  const causeway = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(58, 0.8, 12)), marbleMat);
  causeway.position.set(-34, 0.4, 0);
  jumeirahGroup.add(causeway);
  const burjIsland = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(28, 30, 1.4, 24)), marbleMat);
  burjIsland.position.set(-64, 0.65, 0);
  jumeirahGroup.add(burjIsland);
  // Iconic sail-shaped Burj Al Arab
  const sailShape = new THREE.Shape();
  sailShape.moveTo(-12, 0);
  sailShape.lineTo(14, 0);
  sailShape.lineTo(10, 76);
  sailShape.quadraticCurveTo(-24, 52, -12, 0);
  const sailGeo = trackGeo(new THREE.ExtrudeGeometry(sailShape, { depth: 18, bevelEnabled: true, bevelThickness: 1.4, bevelSize: 1.2 }));
  const sailMesh = new THREE.Mesh(sailGeo, marbleMat);
  sailMesh.position.set(-64, 1.2, -9);
  jumeirahGroup.add(sailMesh);
  const sailSpine = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(1.1, 1.5, 84, 8)), goldMat);
  sailSpine.position.set(-54, 42, 0);
  const sailHelipad = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(6.8, 7.2, 0.7, 18)), goldMat);
  sailHelipad.position.set(-68, 62, 0);
  const sailMast = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.2, 0.7, 18, 6)), steelMat);
  sailMast.position.set(-55, 88, 0);
  const sailBeacon = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.75, 8, 8)), beaconRedMat);
  sailBeacon.position.set(-55, 97, 0);
  beaconMeshes.push(sailBeacon);
  jumeirahGroup.add(sailSpine, sailHelipad, sailMast, sailBeacon);

  for (const b of generateDubaiDistrictBuildings('jumeirah_burj_al_arab')) addBuildingSpec(jumeirahGroup, b);
  for (let pz = -75; pz <= 75; pz += 30) addPalm(jumeirahGroup, 26, pz, 0.9, pz * 0.09);
  group.add(jumeirahGroup);

  // ==================== 6. DUBAI FRAME (95m GOLD) & ZABEEL PARK (1345, 1850) ====================
  const frameGroup = new THREE.Group();
  frameGroup.position.set(1345, 0, 1850);
  const zabeelLawn = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(118, 0.24, 96)), parkGrassMat);
  zabeelLawn.position.set(0, 0.06, 0);
  frameGroup.add(zabeelLawn);
  // Monumental golden Dubai Frame
  const frameLeft = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(8, 82, 8)), goldMat);
  frameLeft.position.set(-24, 41, 0);
  const frameRight = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(8, 82, 8)), goldMat);
  frameRight.position.set(24, 41, 0);
  const frameTop = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(58, 8, 9)), goldMat);
  frameTop.position.set(0, 82, 0);
  const frameBase = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(60, 6, 12)), marbleMat);
  frameBase.position.set(0, 3, 0);
  const frameGlow = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(40, 2, 10)), neonGold);
  frameGlow.position.set(0, 82, 0);
  frameGroup.add(frameLeft, frameRight, frameTop, frameBase, frameGlow);
  for (const b of generateDubaiDistrictBuildings('dubai_frame_zabeel')) addBuildingSpec(frameGroup, b);
  for (let i = 0; i < 10; i++) {
    addPalm(frameGroup, -48 + (i % 5) * 24, i < 5 ? -36 : 36, 0.92, i * 0.4);
  }
  group.add(frameGroup);

  // ==================== 7. PALM JUMEIRAH, 20+ VILLAS & ATLANTIS (1120, 2050) ====================
  const palmGroup = new THREE.Group();
  palmGroup.position.set(1120, 0, 2050);
  const palmSea = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(148, 152, 0.24, 48)), waterMat);
  palmSea.position.set(0, 0.05, 10);
  palmGroup.add(palmSea);
  // Circular outer crescent breakwater
  const crescent = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(132, 9.5, 8, 48, Math.PI * 1.15)),
    sandMat,
  );
  crescent.rotation.x = Math.PI / 2;
  crescent.rotation.z = -Math.PI * 0.075;
  crescent.position.set(0, 0.5, 10);
  palmGroup.add(crescent);
  // Central trunk avenue
  const trunkLand = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(24, 0.7, 175)), sandMat);
  trunkLand.position.set(0, 0.3, -8);
  const trunkRoad = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(12, 0.16, 175)), asphaltMat);
  trunkRoad.position.set(0, 0.72, -8);
  palmGroup.add(trunkLand, trunkRoad);
  // 6 Palm fronds with luxury waterfront villas (uylar) & pools on both sides!
  for (const fz of [-48, -10, 28]) {
    for (const side of [-1, 1]) {
      const frond = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(92, 0.65, 18)), sandMat);
      frond.position.set(side * 54, 0.28, fz);
      palmGroup.add(frond);
      for (let v = 0; v < 3; v++) {
        const vx = side * (28 + v * 26);
        const villaBody = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(11, 6.2, 9)), marbleMat);
        villaBody.position.set(vx, 3.6, fz);
        const villaRoof = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(8.5, 3.2, 4)), villaRoofMat);
        villaRoof.rotation.y = Math.PI / 4;
        villaRoof.position.set(vx, 8.2, fz);
        const pool = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(6, 0.25, 3.8)), waterMat);
        pool.position.set(vx, 0.72, fz + 6.5);
        palmGroup.add(villaBody, villaRoof, pool);
      }
      addPalm(palmGroup, side * 94, fz, 0.9, fz * 0.1);
    }
  }
  // Iconic Atlantis The Palm Hotel arch at apex
  const atlantisMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xfdba74, roughness: 0.4, metalness: 0.25 }));
  const atlL = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(26, 36, 18)), atlantisMat);
  atlL.position.set(-22, 18, 134);
  const atlR = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(26, 36, 18)), atlantisMat);
  atlR.position.set(22, 18, 134);
  const atlTop = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(72, 14, 18)), atlantisMat);
  atlTop.position.set(0, 38, 134);
  const atlCrown = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(74, 1.4, 19)), neonGold);
  atlCrown.position.set(0, 45.2, 134);
  palmGroup.add(atlL, atlR, atlTop, atlCrown);
  // Palm Monorail animated train along trunk
  const monoRail = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.4, 0.7, 200)), steelMat);
  monoRail.position.set(7.5, 5.5, 22);
  palmGroup.add(monoRail);
  const monorailTrain = new THREE.Group();
  for (let c = 0; c < 3; c++) {
    const car = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.2, 2.8, 9.2)), c === 1 ? neonCyan : marbleMat);
    car.position.set(0, 0, c * 10 - 10);
    monorailTrain.add(car);
  }
  monorailTrain.position.set(7.5, 7.2, -30);
  palmGroup.add(monorailTrain);
  group.add(palmGroup);

  // ==================== 8. ANIMATED ELEVATED DUBAI METRO TRAIN ====================
  const metroTrack = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(4.2, 1.1, 860)), steelMat);
  metroTrack.position.set(1140, 11.5, 1450);
  group.add(metroTrack);
  for (let pz = 1040; pz <= 1860; pz += 68) {
    const pillar = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(1.1, 1.4, 11.5, 8)), steelMat);
    pillar.position.set(1140, 5.75, pz);
    group.add(pillar);
  }
  const metroTrain = new THREE.Group();
  for (let c = 0; c < 5; c++) {
    const car = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.8, 3.2, 11.5)), marbleMat);
    car.position.set(0, 0, c * 12.2 - 24.4);
    const winBand = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(4.0, 1.1, 9.6)), neonCyan);
    winBand.position.set(0, 0.35, c * 12.2 - 24.4);
    metroTrain.add(car, winBand);
  }
  metroTrain.position.set(1140, 13.7, 1450);
  group.add(metroTrain);

  // ==================== 9. ANIMATED CRUISING LUXURY YACHTS ====================
  const yachts: Array<{ group: THREE.Group; mode: 'canal' | 'palm'; phase: number; speed: number }> = [];
  for (let i = 0; i < 6; i++) {
    const yg = new THREE.Group();
    const hull = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.6, 1.8, 12.5)), marbleMat);
    hull.position.y = 1.0;
    const cabin = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.8, 1.7, 6.2)), glassTowerMat);
    cabin.position.set(0, 2.5, -0.8);
    const wake = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.2, 0.14, 7.5)), new THREE.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.55 }));
    wake.position.set(0, 0.2, -9.5);
    ownedMats.push(wake.material as THREE.Material);
    yg.add(hull, cabin, wake);
    group.add(yg);
    yachts.push({
      group: yg,
      mode: i < 2 ? 'canal' : 'palm',
      phase: i * 1.15,
      speed: i < 2 ? 0.38 + i * 0.12 : 0.16 + (i % 3) * 0.04,
    });
  }

  // ==================== 10. ANIMATED SIGHTSEEING HELICOPTERS ====================
  const helis: Array<{ group: THREE.Group; rotor: THREE.Object3D; cx: number; cz: number; r: number; y: number; speed: number; phase: number }> = [];
  for (let hi = 0; hi < 2; hi++) {
    const hg = new THREE.Group();
    const body = new THREE.Mesh(trackGeo(new THREE.CapsuleGeometry(1.4, 4.2, 6, 10)), hi === 0 ? neonCyan : goldMat);
    body.rotation.x = Math.PI / 2;
    const tail = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.6, 0.6, 5.2)), steelMat);
    tail.position.set(0, 0.3, -4.6);
    const rotor = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(9.2, 0.14, 0.55)), new THREE.MeshStandardMaterial({ color: 0x0f172a }));
    ownedMats.push(rotor.material as THREE.Material);
    rotor.position.set(0, 1.8, 0);
    hg.add(body, tail, rotor);
    group.add(hg);
    helis.push({
      group: hg,
      rotor,
      cx: hi === 0 ? 1080 : 900,
      cz: hi === 0 ? 1150 : 1850,
      r: hi === 0 ? 150 : 110,
      y: hi === 0 ? 112 : 84,
      speed: hi === 0 ? 0.28 : -0.32,
      phase: hi * 2.1,
    });
  }

  return {
    group,
    update: (dt: number, elapsed: number, nightFactor: number) => {
      // 1. Slowly rotate Ain Dubai Ferris wheel
      ainWheelGroup.rotation.z = elapsed * 0.12;
      for (const pod of podMeshes) pod.rotation.z = -ainWheelGroup.rotation.z;

      // 2. Smoothly glide elevated Dubai Metro north & south along Sheikh Zayed viaduct
      metroTrain.position.z = 1450 + Math.sin(elapsed * 0.18) * 340;

      // 3. Glide Palm Monorail back and forth along Palm trunk
      monorailTrain.position.z = 18 + Math.sin(elapsed * 0.28) * 68;

      // 4. Cruise luxury yachts along Dubai Water Canal & Palm Jumeirah crescent
      for (const y of yachts) {
        if (y.mode === 'canal') {
          const t = Math.sin(elapsed * y.speed + y.phase);
          y.group.position.set(900 + t * 92, 0.15, 1520 + (y.phase > 0.5 ? 7 : -7));
          y.group.rotation.y = Math.cos(elapsed * y.speed + y.phase) >= 0 ? Math.PI / 2 : -Math.PI / 2;
        } else {
          const a = elapsed * y.speed + y.phase;
          const rad = 112 + (y.phase % 2) * 8;
          y.group.position.set(1120 + Math.cos(a) * rad, 0.15, 2060 + Math.sin(a) * rad);
          y.group.rotation.y = -a;
        }
      }

      // 5. Orbit sightseeing helicopters with spinning rotors
      for (const h of helis) {
        const a = elapsed * h.speed + h.phase;
        h.group.position.set(h.cx + Math.cos(a) * h.r, h.y + Math.sin(elapsed * 1.4 + h.phase) * 3, h.cz + Math.sin(a) * h.r);
        h.group.rotation.y = -a + (h.speed > 0 ? Math.PI : 0);
        h.rotor.rotation.y += dt * 26;
      }

      // 6. Nighttime window/neon glow boost & aviation beacon blink
      const blink = Math.sin(elapsed * 4.2) > 0.25;
      beaconRedMat.emissiveIntensity = blink ? 2.6 : 0.25;
      for (const bm of beaconMeshes) bm.scale.setScalar(blink ? 1.15 : 0.8);
      for (const nm of neonGlowMats) nm.emissiveIntensity = 0.75 + nightFactor * 1.45;
      glassTowerMat.emissiveIntensity = 0.24 + nightFactor * 0.6;
      resDomMat.emissiveIntensity = 0.12 + nightFactor * 0.55;
      hotelMat.emissiveIntensity = 0.18 + nightFactor * 0.58;
      museumMat.emissiveIntensity = 0.35 + nightFactor * 0.95;

      // 7. Gentle desert breeze swaying palm fronds
      for (const p of palmCrowns) {
        p.group.rotation.z = Math.sin(elapsed * 1.6 + p.phase) * 0.065;
        p.group.rotation.x = Math.cos(elapsed * 1.2 + p.phase) * 0.04;
      }
    },
    dispose: () => {
      for (const g of ownedGeos) g.dispose();
      for (const m of ownedMats) m.dispose();
      for (const t of ownedTexs) t.dispose();
    },
  };
}

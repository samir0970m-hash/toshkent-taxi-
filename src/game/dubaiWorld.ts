import * as THREE from 'three';

export interface DubaiWorldHandle {
  group: THREE.Group;
  update: (dt: number, elapsed: number, nightFactor: number) => void;
  dispose: () => void;
}

export const DUBAI_CENTER = { x: 1080, z: 1150 };

function makeDubaiSignTexture(title: string, subtitle: string): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 160;
  const ctx = c.getContext('2d');
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, c.width, c.height);
    grad.addColorStop(0, '#091322');
    grad.addColorStop(0.5, '#0f2847');
    grad.addColorStop(1, '#1a1130');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, c.width, c.height);

    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 6;
    ctx.strokeRect(8, 8, c.width - 16, c.height - 16);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#fef08a';
    ctx.font = 'bold 62px sans-serif';
    ctx.fillText(title, c.width / 2, 86);

    ctx.fillStyle = '#67e8f9';
    ctx.font = 'bold 26px sans-serif';
    ctx.fillText(subtitle, c.width / 2, 128);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeHelipadTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.arc(128, 128, 96, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 116px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('H', 128, 134);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function buildDubaiWorld(): DubaiWorldHandle {
  const group = new THREE.Group();
  group.name = 'dubai_world';
  group.position.set(DUBAI_CENTER.x, 0, DUBAI_CENTER.z);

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

  // Materials
  const sandPlazaMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xe6d3b3, roughness: 0.78, metalness: 0.05 }),
  );
  const marbleWalkMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.35, metalness: 0.14 }),
  );
  const asphaltMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x1f2630, roughness: 0.85, metalness: 0.06 }),
  );
  const goldTrimMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xf5c451, roughness: 0.25, metalness: 0.82 }),
  );
  const glassBlueMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0c4a6e,
      emissiveIntensity: 0.28,
      roughness: 0.12,
      metalness: 0.88,
    }),
  );
  const glassTealMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x14b8a6,
      emissive: 0x115e59,
      emissiveIntensity: 0.25,
      roughness: 0.14,
      metalness: 0.86,
    }),
  );
  const glassDarkMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      emissive: 0x1e3a8a,
      emissiveIntensity: 0.22,
      roughness: 0.16,
      metalness: 0.9,
    }),
  );
  const silverSteelMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.28, metalness: 0.78 }),
  );
  const neonCyanMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x22d3ee,
      emissive: 0x22d3ee,
      emissiveIntensity: 1.4,
      roughness: 0.2,
    }),
  );
  const neonPinkMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xf472b6,
      emissive: 0xec4899,
      emissiveIntensity: 1.2,
      roughness: 0.2,
    }),
  );
  const neonGoldMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfde047,
      emissive: 0xf59e0b,
      emissiveIntensity: 1.25,
      roughness: 0.2,
    }),
  );
  const beaconRedMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xef4444,
      emissive: 0xef4444,
      emissiveIntensity: 2.0,
    }),
  );
  const waterMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x06b6d4,
      emissive: 0x0e7490,
      emissiveIntensity: 0.35,
      roughness: 0.08,
      metalness: 0.45,
      transparent: true,
      opacity: 0.88,
    }),
  );
  const jetMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xe0f2fe,
      emissive: 0x38bdf8,
      emissiveIntensity: 0.85,
      roughness: 0.1,
      transparent: true,
      opacity: 0.78,
    }),
  );
  const laneMarkMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfde047,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.35,
      roughness: 0.5,
    }),
  );
  const palmTrunkMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x7c5c3e, roughness: 0.9 }),
  );
  const palmLeafMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.7, side: THREE.DoubleSide }),
  );

  // ==================== 1. BASE DISTRICT & BOULEVARDS ====================
  const groundPad = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(520, 0.2, 460)), sandPlazaMat);
  groundPad.position.y = -0.09;
  groundPad.receiveShadow = true;
  group.add(groundPad);

  // East-West Sheikh Zayed Boulevard
  const roadEW = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(500, 0.12, 24)), asphaltMat);
  roadEW.position.set(0, 0.03, 0);
  roadEW.receiveShadow = true;
  group.add(roadEW);

  // North-South Marina Boulevard
  const roadNS = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(24, 0.12, 430)), asphaltMat);
  roadNS.position.set(0, 0.03, 0);
  roadNS.receiveShadow = true;
  group.add(roadNS);

  // Golden boulevard dashed stripes
  const dashGeo = trackGeo(new THREE.BoxGeometry(5.5, 0.04, 0.45));
  for (let x = -230; x <= 230; x += 14) {
    if (Math.abs(x) < 28) continue;
    const d = new THREE.Mesh(dashGeo, laneMarkMat);
    d.position.set(x, 0.1, 0);
    group.add(d);
  }
  const dashGeoNS = trackGeo(new THREE.BoxGeometry(0.45, 0.04, 5.5));
  for (let z = -195; z <= 195; z += 14) {
    if (Math.abs(z) < 28) continue;
    const d = new THREE.Mesh(dashGeoNS, laneMarkMat);
    d.position.set(0, 0.1, z);
    group.add(d);
  }

  // Central marble plaza around Burj Lagoon
  const centerPlaza = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(86, 90, 0.24, 48)), marbleWalkMat);
  centerPlaza.position.set(0, 0.08, -75);
  centerPlaza.receiveShadow = true;
  group.add(centerPlaza);

  // ==================== 2. TURQUOISE DUBAI FOUNTAIN LAGOON ====================
  const lagoon = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(58, 56, 0.34, 48)), waterMat);
  lagoon.position.set(0, 0.14, -75);
  group.add(lagoon);

  const lagoonRim = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(58.5, 1.1, 10, 48)), goldTrimMat);
  lagoonRim.rotation.x = Math.PI / 2;
  lagoonRim.position.set(0, 0.38, -75);
  group.add(lagoonRim);

  // Animated dancing fountain jets
  const fountainJets: Array<{ mesh: THREE.Mesh; phase: number; baseH: number; speed: number }> = [];
  const jetGeo = trackGeo(new THREE.CylinderGeometry(0.28, 0.9, 1, 8));
  for (let i = 0; i < 24; i++) {
    const angle = (i / 24) * Math.PI * 2;
    const radius = i % 2 === 0 ? 46 : 36;
    const jet = new THREE.Mesh(jetGeo, jetMat);
    const jx = Math.cos(angle) * radius;
    const jz = -75 + Math.sin(angle) * radius;
    jet.position.set(jx, 0.4, jz);
    group.add(jet);
    fountainJets.push({
      mesh: jet,
      phase: i * 0.45,
      baseH: i % 2 === 0 ? 11 : 17,
      speed: i % 3 === 0 ? 3.4 : 2.3,
    });
  }

  // ==================== 3. BURJ KHALIFA-INSPIRED MEGA TOWER ====================
  const burjGroup = new THREE.Group();
  burjGroup.position.set(0, 0, -75);
  const burjTiers = [
    { r: 22, h: 18, y: 9 },
    { r: 17.5, h: 20, y: 28 },
    { r: 13.5, h: 22, y: 49 },
    { r: 10.2, h: 24, y: 72 },
    { r: 7.2, h: 22, y: 95 },
    { r: 4.6, h: 20, y: 116 },
    { r: 2.4, h: 16, y: 134 },
  ];

  // Central core + 3 sweeping Y-plan wings per tier
  const burjLedBands: THREE.MeshStandardMaterial[] = [];
  for (let ti = 0; ti < burjTiers.length; ti++) {
    const tier = burjTiers[ti];
    const core = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(tier.r * 0.72, tier.r * 0.8, tier.h, 12)),
      ti % 2 === 0 ? glassBlueMat : silverSteelMat,
    );
    core.position.y = tier.y;
    core.castShadow = true;
    burjGroup.add(core);

    for (let w = 0; w < 3; w++) {
      const wingAngle = (w / 3) * Math.PI * 2 + ti * 0.08;
      const wingLen = tier.r * (1.28 - ti * 0.05);
      const wing = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(tier.r * 0.3, tier.r * 0.42, tier.h * 0.96, 8)),
        glassBlueMat,
      );
      wing.position.set(Math.cos(wingAngle) * wingLen * 0.52, tier.y, Math.sin(wingAngle) * wingLen * 0.52);
      burjGroup.add(wing);
    }

    // Animated horizontal LED ring around every tier
    const bandMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: ti % 2 === 0 ? 0x22d3ee : 0xfacc15,
        emissiveIntensity: 0.9,
        roughness: 0.2,
      }),
    );
    const band = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(tier.r * 0.86, 0.38, 8, 24)),
      bandMat,
    );
    band.rotation.x = Math.PI / 2;
    band.position.y = tier.y + tier.h * 0.48;
    burjGroup.add(band);
    burjLedBands.push(bandMat);
  }

  // Burj telescopic spire & blinking red aviation beacon
  const spire = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.18, 1.35, 28, 10)), silverSteelMat);
  spire.position.y = 156;
  burjGroup.add(spire);
  const spireBeacon = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(1.1, 12, 12)), beaconRedMat);
  spireBeacon.position.y = 170;
  burjGroup.add(spireBeacon);
  group.add(burjGroup);

  // ==================== 4. DUBAI MARINA SKYSCRAPERS + SKYBRIDGE + HELIPADS ====================
  const helipadTex = trackTex(makeHelipadTexture());
  const helipadMat = trackMat(new THREE.MeshStandardMaterial({ map: helipadTex, roughness: 0.6 }));

  const towerSpecs = [
    { x: -135, z: -90, w: 28, d: 28, h: 78, mat: glassTealMat, trim: neonCyanMat, heli: true },
    { x: -135, z: -42, w: 24, d: 26, h: 64, mat: glassDarkMat, trim: neonPinkMat, heli: false },
    { x: 135, z: -90, w: 28, d: 28, h: 86, mat: glassBlueMat, trim: neonGoldMat, heli: true },
    { x: 135, z: -42, w: 24, d: 26, h: 68, mat: glassDarkMat, trim: neonCyanMat, heli: false },
    { x: -165, z: 72, w: 26, d: 26, h: 58, mat: glassBlueMat, trim: neonCyanMat, heli: false },
    { x: -95, z: 84, w: 22, d: 24, h: 48, mat: glassTealMat, trim: neonGoldMat, heli: false },
    { x: 165, z: 72, w: 26, d: 26, h: 62, mat: glassTealMat, trim: neonPinkMat, heli: false },
    { x: 95, z: 84, w: 22, d: 24, h: 52, mat: glassBlueMat, trim: neonCyanMat, heli: false },
  ];

  const beaconNodes: THREE.Mesh[] = [spireBeacon];
  for (const t of towerSpecs) {
    const body = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(t.w, t.h, t.d)), t.mat);
    body.position.set(t.x, t.h / 2, t.z);
    body.castShadow = true;
    body.receiveShadow = true;
    group.add(body);

    // Crown trim glow
    const crown = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(t.w + 1.2, 1.4, t.d + 1.2)), t.trim);
    crown.position.set(t.x, t.h + 0.6, t.z);
    group.add(crown);

    // Vertical glass accent fins
    for (const sx of [-1, 1]) {
      const fin = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.9, t.h * 0.94, 1.2)), silverSteelMat);
      fin.position.set(t.x + sx * (t.w / 2 + 0.3), t.h / 2, t.z + t.d / 2 + 0.3);
      group.add(fin);
    }

    if (t.heli) {
      const pad = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(8.5, 9.2, 0.7, 24)), helipadMat);
      pad.position.set(t.x, t.h + 1.65, t.z);
      group.add(pad);

      const hb = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.6, 8, 8)), beaconRedMat);
      hb.position.set(t.x + 7.5, t.h + 2.4, t.z);
      group.add(hb);
      beaconNodes.push(hb);
    }
  }

  // Elevated glowing Skybridge connecting the two northern twin towers
  const skybridge = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(246, 5.2, 10)), glassTealMat);
  skybridge.position.set(0, 48, -90);
  group.add(skybridge);
  const skybridgeGlow = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(248, 0.7, 10.6)), neonGoldMat);
  skybridgeGlow.position.set(0, 45.2, -90);
  group.add(skybridgeGlow);

  // ==================== 5. DUBAI ARRIVAL ARCH ====================
  const archTex = trackTex(makeDubaiSignTexture('DUBAI', 'MARINA · BURJ · LUXURY'));
  const archSignMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: archTex,
      emissiveMap: archTex,
      emissive: 0xffffff,
      emissiveIntensity: 0.7,
      roughness: 0.25,
    }),
  );
  const archX = -210;
  for (const sz of [-15, 15]) {
    const pillar = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.8, 16, 2.8)), goldTrimMat);
    pillar.position.set(archX, 8, sz);
    group.add(pillar);
  }
  const archBoard = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.8, 7.6, 33)), archSignMat);
  archBoard.position.set(archX, 15.6, 0);
  group.add(archBoard);

  // ==================== 6. SWAYING DATE PALMS & NEON BOULEVARD LAMPS ====================
  const palmCrowns: Array<{ group: THREE.Group; phase: number }> = [];
  const palmPositions: Array<[number, number]> = [];
  for (let x = -180; x <= 180; x += 36) {
    if (Math.abs(x) < 30) continue;
    palmPositions.push([x, -17]);
    palmPositions.push([x, 17]);
  }
  for (let z = -150; z <= 150; z += 42) {
    if (Math.abs(z) < 30 || Math.abs(z + 75) < 62) continue;
    palmPositions.push([-17, z]);
    palmPositions.push([17, z]);
  }

  for (let i = 0; i < palmPositions.length; i++) {
    const [px, pz] = palmPositions[i];
    const trunk = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.32, 0.52, 8.2, 7)), palmTrunkMat);
    trunk.position.set(px, 4.1, pz);
    trunk.castShadow = true;
    group.add(trunk);

    const crown = new THREE.Group();
    crown.position.set(px, 8.2, pz);
    for (let f = 0; f < 7; f++) {
      const a = (f / 7) * Math.PI * 2;
      const frond = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.85, 4.6, 5)), palmLeafMat);
      frond.rotation.z = Math.PI * 0.42;
      frond.rotation.y = a;
      frond.position.set(Math.cos(a) * 1.9, -0.3, Math.sin(a) * 1.9);
      crown.add(frond);
    }
    group.add(crown);
    palmCrowns.push({ group: crown, phase: i * 0.65 });

    // Glowing boulevard light pole on alternating palms
    if (i % 2 === 0) {
      const pole = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.14, 0.2, 6.2, 6)), silverSteelMat);
      pole.position.set(px + (px > 0 ? -1.4 : 1.4), 3.1, pz);
      group.add(pole);
      const bulb = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(1.1, 0.3, 0.6)),
        i % 4 === 0 ? neonCyanMat : neonGoldMat,
      );
      bulb.position.set(px + (px > 0 ? -1.4 : 1.4), 6.3, pz);
      group.add(bulb);
    }
  }

  // ==================== 7. FLOATING GOLDEN GTA-6 SHIMMER MOTES ====================
  const moteCount = 240;
  const motePos = new Float32Array(moteCount * 3);
  for (let i = 0; i < moteCount; i++) {
    motePos[i * 3] = (Math.random() - 0.5) * 420;
    motePos[i * 3 + 1] = 2 + Math.random() * 68;
    motePos[i * 3 + 2] = (Math.random() - 0.5) * 360;
  }
  const moteGeo = trackGeo(new THREE.BufferGeometry());
  moteGeo.setAttribute('position', new THREE.BufferAttribute(motePos, 3));
  const moteMat = trackMat(
    new THREE.PointsMaterial({
      color: 0xfde68a,
      size: 1.15,
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
    }),
  );
  const motes = new THREE.Points(moteGeo, moteMat);
  group.add(motes);

  return {
    group,
    update: (dt: number, elapsed: number, nightFactor: number) => {
      // Animate dancing Dubai Fountain jets
      for (const jet of fountainJets) {
        const wave = 0.35 + 0.65 * Math.pow(0.5 + 0.5 * Math.sin(elapsed * jet.speed + jet.phase), 1.6);
        const h = jet.baseH * wave;
        jet.mesh.scale.set(1, h, 1);
        jet.mesh.position.y = 0.35 + h / 2;
      }

      // Ripple LED rings climbing up the Burj Khalifa-style tower
      for (let i = 0; i < burjLedBands.length; i++) {
        const pulse = 0.5 + 0.5 * Math.sin(elapsed * 3.2 - i * 0.85);
        const boost = 0.65 + nightFactor * 1.15;
        burjLedBands[i].emissiveIntensity = (0.35 + pulse * 1.45) * boost;
        burjLedBands[i].emissive.setHSL(
          (0.52 + Math.sin(elapsed * 0.25 + i * 0.2) * 0.14 + 1) % 1,
          0.95,
          0.56,
        );
      }

      // Blink aviation beacons on spire & helipads
      const blink = Math.sin(elapsed * 4.4) > 0.25;
      beaconRedMat.emissiveIntensity = blink ? 2.6 : 0.25;
      for (const b of beaconNodes) {
        b.scale.setScalar(blink ? 1.15 : 0.8);
      }

      // Nighttime neon trim pop
      neonCyanMat.emissiveIntensity = 0.8 + nightFactor * 1.4;
      neonPinkMat.emissiveIntensity = 0.75 + nightFactor * 1.35;
      neonGoldMat.emissiveIntensity = 0.8 + nightFactor * 1.25;
      glassBlueMat.emissiveIntensity = 0.22 + nightFactor * 0.52;
      glassTealMat.emissiveIntensity = 0.2 + nightFactor * 0.48;
      glassDarkMat.emissiveIntensity = 0.18 + nightFactor * 0.45;

      // Gentle breeze swaying palms
      for (const p of palmCrowns) {
        p.group.rotation.z = Math.sin(elapsed * 1.6 + p.phase) * 0.065;
        p.group.rotation.x = Math.cos(elapsed * 1.2 + p.phase) * 0.04;
      }

      // Drifting golden GTA-6 shimmer motes
      const attr = moteGeo.getAttribute('position') as THREE.BufferAttribute;
      for (let i = 0; i < moteCount; i++) {
        let y = attr.getY(i) + dt * (1.2 + (i % 4) * 0.35);
        if (y > 72) y = 2;
        attr.setY(i, y);
        const x = attr.getX(i) + Math.sin(elapsed * 0.5 + i) * dt * 0.6;
        attr.setX(i, x);
      }
      attr.needsUpdate = true;
      moteMat.opacity = 0.28 + nightFactor * 0.5;
    },
    dispose: () => {
      for (const g of ownedGeos) g.dispose();
      for (const m of ownedMats) m.dispose();
      for (const t of ownedTexs) t.dispose();
    },
  };
}

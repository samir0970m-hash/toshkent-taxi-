import * as THREE from 'three';
import { EXTENDED_LANDMARKS, TREASURE_CHESTS } from './worldExpansionCatalog';
import type { BuildingCollider, TimeOfDay, WeatherMode } from './types';

export interface SamarqandBuxoroHandle {
  group: THREE.Group;
  colliders: BuildingCollider[];
  setWeather: (weather: WeatherMode) => void;
  triggerChestBurst: (chestId: string) => void;
  update: (elapsed: number, camX: number, camZ: number, timeOfDay: TimeOfDay, openedTreasures: string[]) => void;
  dispose: () => void;
}

interface LodEntry {
  x: number;
  z: number;
  high: THREE.Object3D;
  low: THREE.Object3D;
}

function makeCityBanner(text: string, bg: string, border: string): THREE.Sprite {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 96;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.roundRect(10, 12, 492, 72, 20);
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = border;
    ctx.stroke();
    ctx.font = 'bold 28px system-ui, -apple-system, sans-serif';
    ctx.fillStyle = '#f8fafc';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 256, 49);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }));
}

export function buildSamarqandBuxoroWorld(): SamarqandBuxoroHandle {
  const group = new THREE.Group();
  const colliders: BuildingCollider[] = [];
  const geos: THREE.BufferGeometry[] = [];
  const mats: THREE.Material[] = [];
  const lodEntries: LodEntry[] = [];
  const nightGlowMats: THREE.MeshStandardMaterial[] = [];
  const poolMeshes: THREE.Mesh[] = [];
  const swayTrees: THREE.Object3D[] = [];
  const photoRings: THREE.Mesh[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geos.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    mats.push(m);
    return m;
  };

  // Distinct Samarqand (turquoise/sandstone) vs Buxoro (warm baked-brick terracotta) PBR palettes
  const roadMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.9 }));
  const stripeMat = trackMat(new THREE.MeshBasicMaterial({ color: 0xf8fafc }));
  const railMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.45, metalness: 0.6 }));

  const smqGroundMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xd6c7a9, roughness: 0.94 }));
  const bxrGroundMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xcfb08c, roughness: 0.95 }));
  const smqStoneMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xe6d4b7, roughness: 0.78 }));
  const bxrBrickMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xc68e5a, roughness: 0.85 }));
  const ivoryMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4 }));
  const turquoiseMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x0ea5e9, emissive: 0x0369a1, emissiveIntensity: 0.25, roughness: 0.22, metalness: 0.35 }),
  );
  const goldMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xb45309, emissiveIntensity: 0.2, roughness: 0.25, metalness: 0.78 }),
  );
  const darkArchMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.9 }));
  const waterMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x06b6d4, emissive: 0x0891b2, emissiveIntensity: 0.2, roughness: 0.12, metalness: 0.45, transparent: true, opacity: 0.88 }),
  );
  const leafMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.82 }));
  const trunkMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x713f12, roughness: 0.92 }));
  nightGlowMats.push(turquoiseMat, goldMat);

  // =========================================================================
  // 1. CONNECTING SILK ROAD HIGHWAYS WITH GUARDRAILS
  // =========================================================================
  const addHighwaySegment = (x: number, z: number, len: number, width: number, axis: 'x' | 'z', withRails = true) => {
    const road = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(axis === 'x' ? len : width, 0.24, axis === 'x' ? width : len)),
      roadMat,
    );
    road.position.set(x, 0.04, z);
    road.receiveShadow = true;
    group.add(road);

    // Center dashed stripe + twin metallic guardrails (only on intercity highways, never across intersections)
    const stripeCount = Math.floor(len / 28);
    for (let i = 0; i < stripeCount; i++) {
      const off = -len * 0.5 + 14 + i * 28;
      const st = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(axis === 'x' ? 12 : 0.4, 0.05, axis === 'x' ? 0.4 : 12)),
        stripeMat,
      );
      st.position.set(axis === 'x' ? x + off : x, 0.18, axis === 'x' ? z : z + off);
      group.add(st);
    }

    if (withRails) {
      for (const side of [-1, 1]) {
        const rOff = side * (width * 0.5 + 0.5);
        const rail = new THREE.Mesh(
          trackGeo(new THREE.BoxGeometry(axis === 'x' ? len : 0.5, 0.85, axis === 'x' ? 0.5 : len)),
          railMat,
        );
        rail.position.set(axis === 'x' ? x : x + rOff, 0.55, axis === 'x' ? z + rOff : z);
        group.add(rail);
      }
    }
  };

  // Toshkent (-520,0) <-> Samarqand (-1050,0) highway
  addHighwaySegment(-785, 0, 540, 22, 'x', true);
  // Samarqand (-1450,-360) <-> Buxoro (-1450,-780) highway
  addHighwaySegment(-1450, -570, 440, 22, 'z', true);

  // City ground basins
  const smqGround = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(820, 0.18, 720)), smqGroundMat);
  smqGround.position.set(-1450, -0.05, 0);
  smqGround.receiveShadow = true;
  group.add(smqGround);

  const bxrGround = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(820, 0.18, 660)), bxrGroundMat);
  bxrGround.position.set(-1450, -0.05, -1100);
  bxrGround.receiveShadow = true;
  group.add(bxrGround);

  // Internal city boulevards (NO guardrails across intersections!)
  addHighwaySegment(-1450, 0, 780, 22, 'x', false);
  addHighwaySegment(-1450, 0, 680, 22, 'z', false);
  addHighwaySegment(-1450, -1020, 780, 22, 'x', false);
  addHighwaySegment(-1450, -1100, 620, 22, 'z', false);

  // Helper: swaying garden tree
  const addSwayTree = (parent: THREE.Object3D, x: number, z: number, scale = 1) => {
    const t = new THREE.Group();
    t.position.set(x, 0, z);
    const trunk = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.28 * scale, 0.42 * scale, 3.2 * scale, 7)), trunkMat);
    trunk.position.y = 1.6 * scale;
    const crown = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(2.1 * scale, 9, 7)), leafMat);
    crown.position.y = 4.1 * scale;
    t.add(trunk, crown);
    parent.add(t);
    swayTrees.push(t);
  };

  // Helper: luxury villa with animated pool, garage & garden trees (with LOD!)
  const addLuxuryResidence = (x: number, z: number, style: 'samarqand' | 'buxoro', isLuxury: boolean) => {
    const high = new THREE.Group();
    high.position.set(x, 0, z);
    const low = new THREE.Group();
    low.position.set(x, 0, z);

    const w = isLuxury ? 24 : 15;
    const d = isLuxury ? 18 : 12;
    const h = isLuxury ? 11.5 : 6.8;
    const wallMat = style === 'samarqand' ? (isLuxury ? ivoryMat : smqStoneMat) : isLuxury ? bxrBrickMat : smqStoneMat;
    const accentMat = style === 'samarqand' ? turquoiseMat : goldMat;

    const body = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w, h, d)), wallMat);
    body.position.y = h * 0.5;
    body.castShadow = true;
    const trim = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w + 0.8, 0.8, d + 0.8)), accentMat);
    trim.position.y = h + 0.25;
    high.add(body, trim);

    // Simple low-detail LOD silhouette
    const lodBox = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w, h, d)), wallMat);
    lodBox.position.y = h * 0.5;
    low.add(lodBox);

    if (isLuxury) {
      // Garage wing
      const garage = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(8, 4.6, 9)), smqStoneMat);
      garage.position.set(w * 0.5 + 4, 2.3, 0);
      const garageDoor = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(5.5, 3.4, 0.3)), darkArchMat);
      garageDoor.position.set(w * 0.5 + 4, 1.8, 4.55);
      // Animated shimmering pool
      const pool = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(10, 0.22, 6.5)), waterMat);
      pool.position.set(-4, 0.14, d * 0.5 + 5);
      high.add(garage, garageDoor, pool);
      poolMeshes.push(pool);
      addSwayTree(high, -12, d * 0.5 + 4, 1.15);
      addSwayTree(high, 10, d * 0.5 + 6, 0.95);
    }

    group.add(high, low);
    low.visible = false;
    lodEntries.push({ x, z, high, low });
    colliders.push({ minX: x - w * 0.5, maxX: x + w * 0.5, minZ: z - d * 0.5, maxZ: z + d * 0.5, height: h });
  };

  // Scatter Samarqand & Buxoro villas & residences
  const smqVillas: Array<[number, number, boolean]> = [
    [-1330, -240, true], [-1570, -240, false], [-1330, 80, true], [-1570, 260, true], [-1740, 20, false],
  ];
  for (const [vx, vz, lux] of smqVillas) addLuxuryResidence(vx, vz, 'samarqand', lux);

  const bxrVillas: Array<[number, number, boolean]> = [
    [-1340, -1250, true], [-1560, -1250, false], [-1340, -820, false], [-1570, -810, true], [-1750, -1010, true],
  ];
  for (const [vx, vz, lux] of bxrVillas) addLuxuryResidence(vx, vz, 'buxoro', lux);

  // =========================================================================
  // 2. 11 FAMOUS SAMARQAND & BUXORO LANDMARKS WITH LOD, GLOW & PHOTO SPOTS
  // =========================================================================
  const addMonumentBase = (info: (typeof EXTENDED_LANDMARKS)[number]) => {
    const high = new THREE.Group();
    high.position.set(info.x, 0, info.z);
    const low = new THREE.Group();
    low.position.set(info.x, 0, info.z);

    const isBuxoro = info.region === 'buxoro';
    const baseMat = isBuxoro ? bxrBrickMat : smqStoneMat;
    const domeMat = info.id === 'sitorai_mohi_xosa' ? ivoryMat : turquoiseMat;

    const plaza = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(58, 0.28, 54)), baseMat);
    plaza.position.y = 0.14;
    high.add(plaza);

    const mainH = info.id === 'poi_kalyon' ? 14 : info.id === 'ark_qalasi' ? 16 : 12;
    const main = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(30, mainH, 16)), baseMat);
    main.position.set(0, mainH * 0.5, -4);
    main.castShadow = true;
    // Dual-sided turquoise/terracotta grand portal & twin flanking minarets so monuments shine from every road angle
    const portal = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(12, mainH + 5, 3.8)), domeMat);
    portal.position.set(0, (mainH + 5) * 0.5, 4.4);
    const arch = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(7, mainH * 0.72, 0.8)), darkArchMat);
    arch.position.set(0, mainH * 0.36, 6.2);
    const backPortal = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(12, mainH + 4, 3.2)), domeMat);
    backPortal.position.set(0, (mainH + 4) * 0.5, -11.5);
    const backArch = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(7, mainH * 0.7, 0.8)), darkArchMat);
    backArch.position.set(0, mainH * 0.35, -13.0);
    const minL = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(1.1, 1.5, mainH + 10, 10)), isBuxoro ? bxrBrickMat : turquoiseMat);
    minL.position.set(-14.5, (mainH + 10) * 0.5, 0);
    const minR = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(1.1, 1.5, mainH + 10, 10)), isBuxoro ? bxrBrickMat : turquoiseMat);
    minR.position.set(14.5, (mainH + 10) * 0.5, 0);
    high.add(main, portal, arch, backPortal, backArch, minL, minR);

    if (info.id === 'chor_minor') {
      // Iconic 4 turquoise-capped minarets
      for (const [mx, mz] of [[-9, -9], [9, -9], [-9, 9], [9, 9]]) {
        const m = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(1.4, 1.8, 16, 10)), bxrBrickMat);
        m.position.set(mx, 8, mz);
        const cap = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(2, 10, 8)), turquoiseMat);
        cap.position.set(mx, 17, mz);
        high.add(m, cap);
      }
    } else if (info.id === 'poi_kalyon') {
      // Signature tall Kalon minaret
      const tower = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(2.6, 4.2, 42, 16)), bxrBrickMat);
      tower.position.set(-18, 21, 10);
      const tBand = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(2.9, 2.9, 2.2, 16)), turquoiseMat);
      tBand.position.set(-18, 37, 10);
      high.add(tower, tBand);
    } else if (info.id === 'lyabi_xovuz') {
      // Rippling reflection pool flanked by trees
      const pool = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(22, 0.25, 16)), waterMat);
      pool.position.set(0, 0.28, 14);
      high.add(pool);
      poolMeshes.push(pool);
      addSwayTree(high, -16, 14, 1.3);
      addSwayTree(high, 16, 14, 1.3);
    } else if (info.id === 'ulugbek_rasadxona') {
      // Curved sextant observatory arc
      const arc = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(11, 1.6, 10, 24, Math.PI)), ivoryMat);
      arc.position.set(0, 0.8, 10);
      high.add(arc);
    } else {
      const dome = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(6.2, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.62)), domeMat);
      dome.position.set(0, mainH + 1.2, -4);
      dome.scale.set(1, 1.2, 1);
      high.add(dome);
    }

    // Banner sign visible from afar
    const banner = makeCityBanner(
      info.name.toUpperCase(),
      isBuxoro ? 'rgba(124,45,18,0.88)' : 'rgba(12,74,110,0.88)',
      info.color,
    );
    banner.position.set(0, 26, 0);
    banner.scale.set(20, 3.8, 1);
    high.add(banner);

    // Simplified low-detail LOD proxy for distant performance
    const proxy = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(30, mainH + 4, 18)), baseMat);
    proxy.position.y = (mainH + 4) * 0.5;
    low.add(proxy);

    group.add(high, low);
    low.visible = false;
    lodEntries.push({ x: info.x, z: info.z, high, low });
    colliders.push({ minX: info.x - 16, maxX: info.x + 16, minZ: info.z - 13, maxZ: info.z + 5, height: mainH + 4 });

    // Glowing photo spot ring
    const pRing = new THREE.Mesh(
      trackGeo(new THREE.RingGeometry(2.4, 3.2, 24)),
      trackMat(new THREE.MeshBasicMaterial({ color: 0xfacc15, transparent: true, opacity: 0.58, side: THREE.DoubleSide })),
    );
    pRing.rotation.x = -Math.PI / 2;
    pRing.position.set(info.photoSpotX, 0.22, info.photoSpotZ);
    group.add(pRing);
    photoRings.push(pRing);
  };

  for (const lm of EXTENDED_LANDMARKS) {
    addMonumentBase(lm);
  }

  // =========================================================================
  // 3. 6 HIDDEN TREASURE CHESTS + THREE.Points LIGHT BURST EXPLOSION
  // =========================================================================
  const chests = new Map<
    string,
    {
      group: THREE.Group;
      lid: THREE.Object3D;
      coin: THREE.Mesh;
      points: THREE.Points;
      velocities: Float32Array;
      burstTimer: number;
    }
  >();

  const chestBodyMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.65, metalness: 0.3 }));
  const chestGoldMat = goldMat;

  for (const ch of TREASURE_CHESTS) {
    const cg = new THREE.Group();
    cg.position.set(ch.x, 0, ch.z);
    const base = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.2, 1.1, 1.5)), chestBodyMat);
    base.position.y = 0.55;
    const band = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.3, 0.22, 1.6)), chestGoldMat);
    band.position.y = 0.8;
    const lidPivot = new THREE.Group();
    lidPivot.position.set(0, 1.1, -0.75);
    const lid = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.24, 0.55, 1.52)), chestBodyMat);
    lid.position.set(0, 0.28, 0.75);
    lidPivot.add(lid);
    const coin = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.45, 0.45, 0.14, 14)), chestGoldMat);
    coin.rotation.x = Math.PI / 2;
    coin.position.set(0, 0.95, 0);
    coin.visible = false;

    // THREE.Points radial light burst pool
    const pCount = 42;
    const positions = new Float32Array(pCount * 3);
    const velocities = new Float32Array(pCount * 3);
    for (let i = 0; i < pCount; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 2.4 + Math.random() * 4.5;
      positions[i * 3 + 1] = 1.0;
      velocities[i * 3] = Math.cos(a) * spd;
      velocities[i * 3 + 1] = 3.5 + Math.random() * 4.5;
      velocities[i * 3 + 2] = Math.sin(a) * spd;
    }
    const pGeo = trackGeo(new THREE.BufferGeometry());
    pGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const pMat = trackMat(new THREE.PointsMaterial({ color: 0xfde047, size: 0.48, transparent: true, opacity: 0.95 }));
    const points = new THREE.Points(pGeo, pMat);
    points.visible = false;

    const beacon = new THREE.Mesh(
      trackGeo(new THREE.RingGeometry(1.6, 2.2, 20)),
      trackMat(new THREE.MeshBasicMaterial({ color: 0xfacc15, transparent: true, opacity: 0.65, side: THREE.DoubleSide })),
    );
    beacon.rotation.x = -Math.PI / 2;
    beacon.position.y = 0.16;

    cg.add(base, band, lidPivot, coin, points, beacon);
    group.add(cg);
    chests.set(ch.id, { group: cg, lid: lidPivot, coin, points, velocities, burstTimer: 0 });
  }

  const setWeather = (weather: WeatherMode) => {
    if (weather === 'rain') {
      roadMat.roughness = 0.14;
      roadMat.color.setHex(0x1f2b3a);
      smqGroundMat.color.setHex(0x9e9585);
      smqGroundMat.roughness = 0.24;
      bxrGroundMat.color.setHex(0x97816a);
      bxrGroundMat.roughness = 0.26;
      smqStoneMat.roughness = 0.24;
      bxrBrickMat.roughness = 0.28;
      turquoiseMat.roughness = 0.08;
      leafMat.color.setHex(0x15803d);
    } else if (weather === 'snow') {
      roadMat.roughness = 0.44;
      roadMat.color.setHex(0x64748b);
      smqGroundMat.color.setHex(0xeaf2f9);
      smqGroundMat.roughness = 0.72;
      bxrGroundMat.color.setHex(0xe5ecf4);
      bxrGroundMat.roughness = 0.72;
      smqStoneMat.roughness = 0.58;
      bxrBrickMat.roughness = 0.65;
      turquoiseMat.roughness = 0.34;
      leafMat.color.setHex(0xdbeafe);
    } else {
      roadMat.roughness = 0.9;
      roadMat.color.setHex(0x334155);
      smqGroundMat.color.setHex(0xd6c7a9);
      smqGroundMat.roughness = 0.94;
      bxrGroundMat.color.setHex(0xcfb08c);
      bxrGroundMat.roughness = 0.95;
      smqStoneMat.roughness = 0.78;
      bxrBrickMat.roughness = 0.85;
      turquoiseMat.roughness = 0.22;
      leafMat.color.setHex(0x16a34a);
    }
  };

  const triggerChestBurst = (chestId: string) => {
    const entry = chests.get(chestId);
    if (!entry) return;
    entry.burstTimer = 1.45;
    entry.points.visible = true;
    entry.coin.visible = true;
  };

  const update = (elapsed: number, camX: number, camZ: number, timeOfDay: TimeOfDay, openedTreasures: string[]) => {
    // 1. LOD switching for large Samarqand + Buxoro map
    for (const entry of lodEntries) {
      const dist = Math.hypot(camX - entry.x, camZ - entry.z);
      const useHigh = dist < 640;
      if (entry.high.visible !== useHigh) {
        entry.high.visible = useHigh;
        entry.low.visible = !useHigh;
      }
    }

    // 2. Night illumination glow on historical monuments
    const isNight = timeOfDay === 'night' || timeOfDay === 'sunset';
    for (const m of nightGlowMats) {
      m.emissiveIntensity = isNight ? 0.68 + Math.sin(elapsed * 1.8) * 0.12 : 0.22;
    }

    // 3. Animated pool water ripple & swaying garden trees
    for (let i = 0; i < poolMeshes.length; i++) {
      poolMeshes[i].position.y = 0.14 + Math.sin(elapsed * 2.8 + i) * 0.04;
    }
    for (let i = 0; i < swayTrees.length; i++) {
      swayTrees[i].rotation.z = Math.sin(elapsed * 1.5 + i * 0.7) * 0.04;
    }
    const pulse = 0.92 + Math.sin(elapsed * 3.6) * 0.12;
    for (const r of photoRings) r.scale.setScalar(pulse);

    // 4. Hidden treasure chest lid swing + THREE.Points burst + jumping coin
    const openedSet = new Set(openedTreasures);
    for (const [id, entry] of chests.entries()) {
      const isOpen = openedSet.has(id);
      const targetRot = isOpen ? -1.45 : 0;
      entry.lid.rotation.x += (targetRot - entry.lid.rotation.x) * 0.12;
      if (entry.burstTimer > 0) {
        entry.burstTimer = Math.max(0, entry.burstTimer - 0.032);
        const t = 1 - entry.burstTimer / 1.45;
        entry.coin.position.y = 1.1 + Math.sin(t * Math.PI) * 2.8;
        entry.coin.rotation.z += 0.2;
        const posAttr = entry.points.geometry.getAttribute('position') as THREE.BufferAttribute;
        for (let i = 0; i < posAttr.count; i++) {
          posAttr.setXYZ(
            i,
            entry.velocities[i * 3] * t * 1.4,
            1.0 + entry.velocities[i * 3 + 1] * t - 4.2 * t * t,
            entry.velocities[i * 3 + 2] * t * 1.4,
          );
        }
        posAttr.needsUpdate = true;
        if (entry.burstTimer <= 0) {
          entry.points.visible = false;
          entry.coin.visible = false;
        }
      }
    }
  };

  const dispose = () => {
    for (const g of geos) g.dispose();
    for (const m of mats) m.dispose();
    group.traverse((obj) => {
      if ((obj as THREE.Sprite).isSprite) {
        const sm = (obj as THREE.Sprite).material as THREE.SpriteMaterial;
        sm.map?.dispose();
        sm.dispose();
      }
    });
  };

  return { group, colliders, setWeather, triggerChestBurst, update, dispose };
}

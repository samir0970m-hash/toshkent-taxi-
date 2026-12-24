import * as THREE from 'three';
import { CROP_SPECS, LIFE_HUB_LOCATIONS, SAMARKAND_LANDMARKS } from './lifeCatalog';
import type { BuildingCollider, FarmPlotState, SeasonId, WeatherMode } from './types';

export interface SamarkandLifeWorldHandle {
  group: THREE.Group;
  colliders: BuildingCollider[];
  setWeather: (weather: WeatherMode) => void;
  update: (elapsed: number, plots: FarmPlotState[], season: SeasonId) => void;
  dispose: () => void;
}

function makeLabelSprite(text: string, bg: string, border: string): THREE.Sprite {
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
    ctx.font = 'bold 30px system-ui, -apple-system, sans-serif';
    ctx.fillStyle = '#f8fafc';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 256, 49);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(16, 3, 1);
  return sprite;
}

export function buildSamarkandAndLifeWorld(): SamarkandLifeWorldHandle {
  const group = new THREE.Group();
  const colliders: BuildingCollider[] = [];
  const geos: THREE.BufferGeometry[] = [];
  const mats: THREE.Material[] = [];
  const beacons: THREE.Mesh[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geos.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    mats.push(m);
    return m;
  };

  // Shared historical Samarqand PBR materials
  const sandMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xe6cda6, roughness: 0.78, metalness: 0.04 }));
  const brickMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xd9b382, roughness: 0.82, metalness: 0.03 }));
  const marbleMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.35, metalness: 0.08 }));
  const turquoiseMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x0ea5e9, emissive: 0x0369a1, emissiveIntensity: 0.22, roughness: 0.24, metalness: 0.35 }),
  );
  const azureMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x0284c7, emissive: 0x075985, emissiveIntensity: 0.24, roughness: 0.22, metalness: 0.38 }),
  );
  const goldMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xb45309, emissiveIntensity: 0.2, roughness: 0.28, metalness: 0.8 }),
  );
  const darkArchMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.85 }));
  const courtyardMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xe2d5be, roughness: 0.88 }));
  const grassMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.92 }));

  const addMinaret = (parent: THREE.Group, x: number, z: number, height: number, radius: number) => {
    const shaft = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(radius * 0.72, radius, height, 14)), brickMat);
    shaft.position.set(x, height * 0.5, z);
    shaft.castShadow = true;
    const band = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(radius * 0.78, radius * 0.78, 1.1, 14)), turquoiseMat);
    band.position.set(x, height - 2.2, z);
    const cap = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(radius * 0.88, radius * 0.75, 1.3, 14)), azureMat);
    cap.position.set(x, height + 0.6, z);
    const spire = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(radius * 0.22, 2.2, 8)), goldMat);
    spire.position.set(x, height + 2.2, z);
    parent.add(shaft, band, cap, spire);
  };

  const addRibbedDome = (parent: THREE.Group, x: number, y: number, z: number, radius: number, mat: THREE.Material) => {
    const drum = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(radius * 0.86, radius * 0.9, radius * 0.72, 16)), brickMat);
    drum.position.set(x, y + radius * 0.36, z);
    const drumBand = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(radius * 0.91, radius * 0.91, 0.9, 16)), goldMat);
    drumBand.position.set(x, y + radius * 0.52, z);
    const dome = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(radius, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.62)), mat);
    dome.position.set(x, y + radius * 0.75, z);
    dome.scale.set(1, 1.18, 1);
    dome.castShadow = true;
    const finial = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.28, 2.8, 8)), goldMat);
    finial.position.set(x, y + radius * 1.98, z);
    parent.add(drum, drumBand, dome, finial);
  };

  const addBeacon = (x: number, z: number, color: number) => {
    const mat = trackMat(
      new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.48, side: THREE.DoubleSide, depthWrite: false }),
    );
    const ring = new THREE.Mesh(trackGeo(new THREE.RingGeometry(2.6, 3.6, 28)), mat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(x, 0.2, z);
    group.add(ring);
    beacons.push(ring);
  };

  // =========================================================================
  // 1. REGISTON MAYDONI (-65, 325)
  // =========================================================================
  const regInfo = SAMARKAND_LANDMARKS[0];
  const reg = new THREE.Group();
  reg.position.set(regInfo.x, 0, regInfo.z);
  const regPlaza = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(74, 0.28, 72)), courtyardMat);
  regPlaza.position.y = 0.14;
  regPlaza.receiveShadow = true;
  reg.add(regPlaza);

  const buildMadrasa = (mx: number, mz: number, rotY: number, w: number, d: number, h: number, domePair: boolean) => {
    const m = new THREE.Group();
    m.position.set(mx, 0.28, mz);
    m.rotation.y = rotY;
    const body = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w, h, d)), sandMat);
    body.position.y = h * 0.5;
    body.castShadow = true;
    body.receiveShadow = true;
    const pishtoq = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w * 0.44, h * 1.48, 3.2)), brickMat);
    pishtoq.position.set(0, h * 0.74, d * 0.5 - 0.6);
    pishtoq.castShadow = true;
    const mosaicBorder = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w * 0.4, h * 1.38, 0.5)), turquoiseMat);
    mosaicBorder.position.set(0, h * 0.71, d * 0.5 + 1.05);
    const archCut = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w * 0.24, h * 0.92, 0.7)), darkArchMat);
    archCut.position.set(0, h * 0.46, d * 0.5 + 1.12);
    m.add(body, pishtoq, mosaicBorder, archCut);
    if (domePair) {
      addRibbedDome(m, -w * 0.26, h, 0, 3.4, turquoiseMat);
      addRibbedDome(m, w * 0.26, h, 0, 3.4, azureMat);
    } else {
      addRibbedDome(m, 0, h, 0, 4.5, turquoiseMat);
    }
    addMinaret(m, -w * 0.48, d * 0.44, h * 1.78, 1.35);
    addMinaret(m, w * 0.48, d * 0.44, h * 1.78, 1.35);
    reg.add(m);
  };

  buildMadrasa(0, -22, 0, 28, 12, 11, false); // Tillakori
  buildMadrasa(-24, 2, Math.PI / 2, 26, 11, 10.5, true); // Ulug'bek
  buildMadrasa(24, 2, -Math.PI / 2, 26, 11, 10.5, true); // Sherdor

  const regSign = makeLabelSprite('REGISTON MAYDONI', 'rgba(12,74,110,0.88)', '#38bdf8');
  regSign.position.set(0, 25, 0);
  reg.add(regSign);
  group.add(reg);
  addBeacon(regInfo.x, regInfo.z + 24, 0x38bdf8);
  colliders.push(
    { minX: regInfo.x - 16, maxX: regInfo.x + 16, minZ: regInfo.z - 30, maxZ: regInfo.z - 15, height: 18 },
    { minX: regInfo.x - 31, maxX: regInfo.x - 17, minZ: regInfo.z - 13, maxZ: regInfo.z + 16, height: 18 },
    { minX: regInfo.x + 17, maxX: regInfo.x + 31, minZ: regInfo.z - 13, maxZ: regInfo.z + 16, height: 18 },
  );

  // =========================================================================
  // 2. AMIR TEMUR MAQBARASI / GO'RI AMIR (65, 325)
  // =========================================================================
  const gurInfo = SAMARKAND_LANDMARKS[1];
  const gur = new THREE.Group();
  gur.position.set(gurInfo.x, 0, gurInfo.z);
  const gurPlaza = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(58, 0.28, 58)), courtyardMat);
  gurPlaza.position.y = 0.14;
  gur.add(gurPlaza);

  const octBase = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(12.5, 13.5, 10.5, 8)), sandMat);
  octBase.position.y = 5.5;
  octBase.castShadow = true;
  const trimBand = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(12.8, 12.8, 1.3, 8)), azureMat);
  trimBand.position.y = 10.6;
  const portal = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(10.5, 15, 4.5)), brickMat);
  portal.position.set(0, 7.6, -12);
  const portalMosaic = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(9.2, 13.6, 0.6)), turquoiseMat);
  portalMosaic.position.set(0, 7.4, -14.3);
  const portalArch = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(5.6, 9.2, 0.8)), darkArchMat);
  portalArch.position.set(0, 4.9, -14.4);
  gur.add(octBase, trimBand, portal, portalMosaic, portalArch);
  addRibbedDome(gur, 0, 10.8, 0, 8.6, azureMat);
  addMinaret(gur, -16, -14, 21, 1.15);
  addMinaret(gur, 16, -14, 21, 1.15);
  addMinaret(gur, -16, 14, 21, 1.15);
  addMinaret(gur, 16, 14, 21, 1.15);

  const gurSign = makeLabelSprite('GO‘RI AMIR MAQBARASI', 'rgba(8,51,68,0.88)', '#22d3ee');
  gurSign.position.set(0, 29, 0);
  gur.add(gurSign);
  group.add(gur);
  addBeacon(gurInfo.x, gurInfo.z - 22, 0x06b6d4);
  colliders.push({ minX: gurInfo.x - 13, maxX: gurInfo.x + 13, minZ: gurInfo.z - 14, maxZ: gurInfo.z + 13, height: 22 });

  // =========================================================================
  // 3. BIBI-XONIM MASJIDI (195, 325)
  // =========================================================================
  const bibiInfo = SAMARKAND_LANDMARKS[2];
  const bibi = new THREE.Group();
  bibi.position.set(bibiInfo.x, 0, bibiInfo.z);
  const bibiPlaza = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(62, 0.28, 62)), courtyardMat);
  bibiPlaza.position.y = 0.14;
  bibi.add(bibiPlaza);

  const mainSanctuary = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(26, 13.5, 16)), sandMat);
  mainSanctuary.position.set(0, 7, 10);
  mainSanctuary.castShadow = true;
  const giantPortal = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(16, 22, 5.2)), brickMat);
  giantPortal.position.set(0, 11.2, -1);
  giantPortal.castShadow = true;
  const giantMosaic = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(14.2, 20.5, 0.6)), turquoiseMat);
  giantMosaic.position.set(0, 10.6, -3.7);
  const giantArch = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(8.8, 13.8, 0.8)), darkArchMat);
  giantArch.position.set(0, 7.1, -3.8);
  // Courtyard marble Quran lectern (lavh)
  const lavhBase = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.2, 1.4, 2.2)), marbleMat);
  lavhBase.position.set(0, 0.98, -14);
  const lavhTop = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.6, 0.35, 2.4)), marbleMat);
  lavhTop.position.set(0, 1.85, -14);
  bibi.add(mainSanctuary, giantPortal, giantMosaic, giantArch, lavhBase, lavhTop);
  addRibbedDome(bibi, 0, 13.5, 10, 7.2, turquoiseMat);
  addMinaret(bibi, -12, -2, 24, 1.35);
  addMinaret(bibi, 12, -2, 24, 1.35);

  const bibiSign = makeLabelSprite('BIBI-XONIM MASJIDI', 'rgba(17,94,89,0.88)', '#2dd4bf');
  bibiSign.position.set(0, 30, 0);
  bibi.add(bibiSign);
  group.add(bibi);
  addBeacon(bibiInfo.x, bibiInfo.z - 22, 0x14b8a6);
  colliders.push({ minX: bibiInfo.x - 14, maxX: bibiInfo.x + 14, minZ: bibiInfo.z - 3, maxZ: bibiInfo.z + 19, height: 22 });

  // =========================================================================
  // 4. YPX · ISH MARKAZI (65, 195)
  // =========================================================================
  const ypx = new THREE.Group();
  ypx.position.set(LIFE_HUB_LOCATIONS.ypxJobs.x, 0, LIFE_HUB_LOCATIONS.ypxJobs.z);
  const ypxApron = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(56, 0.24, 52)),
    trackMat(new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.88 })),
  );
  ypxApron.position.y = 0.12;
  const ypxBase = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(30, 12, 20)), marbleMat);
  ypxBase.position.set(0, 6.2, -5);
  ypxBase.castShadow = true;
  const ypxGlass = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(26, 7.5, 0.6)),
    trackMat(new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.35, roughness: 0.18, metalness: 0.7 })),
  );
  ypxGlass.position.set(0, 6.8, 5.1);
  const ypxStripe = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(30.6, 1.4, 20.6)),
    trackMat(new THREE.MeshStandardMaterial({ color: 0x1d4ed8, emissive: 0x1d4ed8, emissiveIntensity: 0.25 })),
  );
  ypxStripe.position.set(0, 11.4, -5);
  const ypxCanopy = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(12, 0.6, 6.5)), marbleMat);
  ypxCanopy.position.set(0, 4.4, 7.6);
  const ypxSign = makeLabelSprite('YPX · ISH MARKAZI', 'rgba(30,58,138,0.92)', '#60a5fa');
  ypxSign.position.set(0, 17, 2);
  ypx.add(ypxApron, ypxBase, ypxGlass, ypxStripe, ypxCanopy, ypxSign);
  group.add(ypx);
  addBeacon(LIFE_HUB_LOCATIONS.ypxJobs.x, LIFE_HUB_LOCATIONS.ypxJobs.z + 18, 0x38bdf8);
  colliders.push({
    minX: LIFE_HUB_LOCATIONS.ypxJobs.x - 16,
    maxX: LIFE_HUB_LOCATIONS.ypxJobs.x + 16,
    minZ: LIFE_HUB_LOCATIONS.ypxJobs.z - 16,
    maxZ: LIFE_HUB_LOCATIONS.ypxJobs.z + 6,
    height: 13,
  });

  // =========================================================================
  // 5. TOSHKENT AGRO-FERMA (325, 195) — 6 Live 3D Crop Plots!
  // =========================================================================
  const farm = new THREE.Group();
  farm.position.set(LIFE_HUB_LOCATIONS.farm.x, 0, LIFE_HUB_LOCATIONS.farm.z);
  const farmGround = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(64, 0.2, 58)), grassMat);
  farmGround.position.y = 0.1;
  farm.add(farmGround);

  // Small wooden barn
  const barnMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.8 }));
  const barn = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(16, 7.5, 12)), barnMat);
  barn.position.set(-18, 3.9, -15);
  barn.castShadow = true;
  const barnRoof = new THREE.Mesh(
    trackGeo(new THREE.ConeGeometry(11.5, 5, 4)),
    trackMat(new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.88 })),
  );
  barnRoof.position.set(-18, 10, -15);
  barnRoof.rotation.y = Math.PI / 4;
  farm.add(barn, barnRoof);

  // Wooden perimeter rails (low visual fence)
  const fenceMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.85 }));
  const northFence = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(62, 1.1, 0.45)), fenceMat);
  northFence.position.set(0, 0.75, -28);
  const westFence = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.45, 1.1, 56)), fenceMat);
  westFence.position.set(-31, 0.75, 0);
  const eastFence = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.45, 1.1, 56)), fenceMat);
  eastFence.position.set(31, 0.75, 0);
  farm.add(northFence, westFence, eastFence);

  const plotVisuals: Array<{
    soilMat: THREE.MeshStandardMaterial;
    plantGroup: THREE.Group;
    plantMat: THREE.MeshStandardMaterial;
    waterRing: THREE.Mesh;
  }> = [];

  const soilGeo = trackGeo(new THREE.BoxGeometry(11, 0.34, 8.5));
  const stalkGeo = trackGeo(new THREE.CylinderGeometry(0.24, 0.34, 1.5, 6));
  const headGeo = trackGeo(new THREE.SphereGeometry(0.55, 8, 8));
  const waterGeo = trackGeo(new THREE.RingGeometry(1.1, 1.5, 16));

  for (let i = 0; i < 6; i++) {
    const col = i % 3;
    const row = Math.floor(i / 3);
    const px = -14 + col * 14;
    const pz = 2 + row * 12;

    const soilMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x78552b, roughness: 0.96 }));
    const soil = new THREE.Mesh(soilGeo, soilMat);
    soil.position.set(px, 0.32, pz);
    soil.receiveShadow = true;
    farm.add(soil);

    const plantMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x4ade80, roughness: 0.75 }));
    const plantGroup = new THREE.Group();
    plantGroup.position.set(px, 0.5, pz);
    for (let r = -1; r <= 1; r++) {
      for (let c = -1; c <= 1; c++) {
        const stalk = new THREE.Mesh(stalkGeo, plantMat);
        stalk.position.set(c * 2.8, 0.75, r * 2.1);
        const head = new THREE.Mesh(headGeo, plantMat);
        head.position.set(c * 2.8, 1.55, r * 2.1);
        plantGroup.add(stalk, head);
      }
    }
    farm.add(plantGroup);

    const waterRing = new THREE.Mesh(
      waterGeo,
      trackMat(new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.7, side: THREE.DoubleSide })),
    );
    waterRing.rotation.x = -Math.PI / 2;
    waterRing.position.set(px, 0.52, pz);
    waterRing.visible = false;
    farm.add(waterRing);

    plotVisuals.push({ soilMat, plantGroup, plantMat, waterRing });
  }

  const farmSign = makeLabelSprite('TOSHKENT AGRO-FERMA', 'rgba(20,83,45,0.9)', '#4ade80');
  farmSign.position.set(0, 15, -4);
  farm.add(farmSign);
  group.add(farm);
  addBeacon(LIFE_HUB_LOCATIONS.farm.x, LIFE_HUB_LOCATIONS.farm.z + 24, 0x22c55e);
  colliders.push({
    minX: LIFE_HUB_LOCATIONS.farm.x - 27,
    maxX: LIFE_HUB_LOCATIONS.farm.x - 9,
    minZ: LIFE_HUB_LOCATIONS.farm.z - 22,
    maxZ: LIFE_HUB_LOCATIONS.farm.z - 8,
    height: 11,
  });

  let activeWeather: WeatherMode = 'clear';
  const setWeather = (weather: WeatherMode) => {
    activeWeather = weather;
    if (weather === 'rain') {
      sandMat.roughness = 0.24;
      brickMat.roughness = 0.28;
      marbleMat.roughness = 0.12;
      turquoiseMat.roughness = 0.08;
      azureMat.roughness = 0.08;
      courtyardMat.roughness = 0.16;
      goldMat.roughness = 0.12;
    } else if (weather === 'snow') {
      sandMat.roughness = 0.65;
      brickMat.roughness = 0.72;
      marbleMat.roughness = 0.35;
      turquoiseMat.roughness = 0.32;
      azureMat.roughness = 0.32;
      courtyardMat.roughness = 0.68;
      goldMat.roughness = 0.3;
    } else {
      sandMat.roughness = 0.78;
      brickMat.roughness = 0.82;
      marbleMat.roughness = 0.35;
      turquoiseMat.roughness = 0.24;
      azureMat.roughness = 0.22;
      courtyardMat.roughness = 0.88;
      goldMat.roughness = 0.28;
    }
  };

  const update = (elapsed: number, plots: FarmPlotState[], season: SeasonId) => {
    // Softly pulse approach rings
    const pulse = 0.94 + 0.1 * Math.sin(elapsed * 3.4);
    for (const b of beacons) {
      b.scale.setScalar(pulse);
    }

    // Weather-aware seasonal ground tint so snow blankets Samarqand plazas & rain darkens them
    if (activeWeather === 'snow' || season === 'winter') {
      grassMat.color.setHex(0xedf4fa);
      courtyardMat.color.setHex(0xe8f1fa);
      sandMat.color.setHex(0xe6edf4);
    } else if (activeWeather === 'rain') {
      grassMat.color.setHex(0x15803d);
      courtyardMat.color.setHex(0xa8a196);
      sandMat.color.setHex(0xcab696);
    } else if (season === 'autumn') {
      grassMat.color.setHex(0xa3a635);
      courtyardMat.color.setHex(0xe5d3b3);
      sandMat.color.setHex(0xe6cda6);
    } else if (season === 'summer') {
      grassMat.color.setHex(0x4d7c0f);
      courtyardMat.color.setHex(0xede0c8);
      sandMat.color.setHex(0xe6cda6);
    } else {
      grassMat.color.setHex(0x22c55e);
      courtyardMat.color.setHex(0xe2d5be);
      sandMat.color.setHex(0xe6cda6);
    }

    // Sync 3D crop plots with state
    for (let i = 0; i < plotVisuals.length; i++) {
      const vis = plotVisuals[i];
      const st = plots[i];
      if (!st) continue;

      if (st.stage === 'empty') {
        vis.soilMat.color.setHex(season === 'winter' ? 0xcbd5e1 : 0x8d6e4a);
        vis.plantGroup.visible = false;
      } else if (st.stage === 'plowed') {
        vis.soilMat.color.setHex(0x5c3d22);
        vis.plantGroup.visible = false;
      } else if (st.stage === 'seed') {
        vis.soilMat.color.setHex(st.watered ? 0x3b2614 : 0x5c3d22);
        vis.plantGroup.visible = true;
        vis.plantGroup.scale.set(0.55, 0.25 + st.progress * 0.25, 0.55);
        vis.plantMat.color.setHex(0x84cc16);
      } else if (st.stage === 'sprout') {
        vis.soilMat.color.setHex(st.watered ? 0x3b2614 : 0x5c3d22);
        vis.plantGroup.visible = true;
        vis.plantGroup.scale.set(0.75 + st.progress * 0.2, 0.55 + st.progress * 0.45, 0.75 + st.progress * 0.2);
        vis.plantMat.color.setHex(0x22c55e);
      } else {
        // ripe!
        vis.soilMat.color.setHex(0x4a311a);
        vis.plantGroup.visible = true;
        const sway = Math.sin(elapsed * 2.5 + i) * 0.03;
        vis.plantGroup.rotation.z = sway;
        vis.plantGroup.scale.set(1.02, 1.08, 1.02);
        vis.plantMat.color.set(CROP_SPECS[st.crop].color);
      }
      vis.waterRing.visible = Boolean(st.watered && (st.stage === 'seed' || st.stage === 'sprout'));
    }
  };

  const dispose = () => {
    for (const g of geos) g.dispose();
    for (const m of mats) m.dispose();
    group.traverse((obj) => {
      if ((obj as THREE.Sprite).isSprite) {
        const mat = (obj as THREE.Sprite).material as THREE.SpriteMaterial;
        mat.map?.dispose();
        mat.dispose();
      }
    });
  };

  return { group, colliders, setWeather, update, dispose };
}

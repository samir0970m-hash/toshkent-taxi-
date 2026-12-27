import * as THREE from 'three';
import type { BuildingCollider, TimeOfDay } from './types';
import {
  AIRPORT_RUNWAY_ZONE,
  BALL_RADIUS,
  CAR_WASH_ZONE,
  FOOTBALL_ZONE,
  GOAL_HALF_W,
  GOAL_HEIGHT,
  GYM_ZONE,
  HOSPITAL_ZONE,
  PITCH_HALF_L,
  PITCH_HALF_W,
  SPEED_LIMIT_SIGN_SPOTS,
  type CarWashPhase,
  type FootballBallState,
} from './cityFacilitiesRules';

export interface CityFacilitiesHandle {
  group: THREE.Group;
  colliders: BuildingCollider[];
  update: (
    dt: number,
    elapsed: number,
    timeOfDay: TimeOfDay,
    carWashPhase: CarWashPhase,
    ball: FootballBallState,
  ) => void;
  getPlaneDistanceTo: (x: number, z: number) => number;
  dispose: () => void;
}

function makeSignTexture(
  title: string,
  subtitle: string,
  bg: string,
  accent: string,
  fg = '#ffffff',
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 160;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 160);
  ctx.fillStyle = accent;
  ctx.fillRect(0, 0, 512, 14);
  ctx.fillRect(0, 146, 512, 14);
  ctx.font = 'bold 54px system-ui, -apple-system, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = fg;
  ctx.fillText(title, 256, 68);
  ctx.font = '600 28px system-ui, -apple-system, sans-serif';
  ctx.fillStyle = accent;
  ctx.fillText(subtitle, 256, 118);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function makeScoreboardCanvas(): {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  tex: THREE.CanvasTexture;
} {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 192;
  const ctx = canvas.getContext('2d')!;
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return { canvas, ctx, tex };
}

function paintScoreboard(ctx: CanvasRenderingContext2D, tex: THREE.CanvasTexture, blue: number, red: number) {
  ctx.fillStyle = '#09111f';
  ctx.fillRect(0, 0, 512, 192);
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 8;
  ctx.strokeRect(6, 6, 500, 180);
  ctx.fillStyle = '#94a3b8';
  ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('OLIMPIA ARENA · JONLI HISOB', 256, 38);
  ctx.fillStyle = '#38bdf8';
  ctx.font = 'bold 34px system-ui, sans-serif';
  ctx.fillText('KO‘K', 120, 86);
  ctx.fillStyle = '#f87171';
  ctx.fillText('QIZIL', 392, 86);
  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 88px system-ui, sans-serif';
  ctx.fillText(String(blue), 120, 146);
  ctx.fillText(':', 256, 142);
  ctx.fillText(String(red), 392, 146);
  tex.needsUpdate = true;
}

function makeSpeedSignTexture(limit: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, 256, 256);
  ctx.fillStyle = '#dc2626';
  ctx.beginPath();
  ctx.arc(128, 128, 118, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f8fafc';
  ctx.beginPath();
  ctx.arc(128, 128, 92, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#0f172a';
  ctx.font = limit >= 100 ? '900 84px system-ui, sans-serif' : '900 96px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(limit), 128, 134);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function buildCompositeNpc(
  coatColor: number,
  pantsColor: number,
  skinColor: number,
  trackGeo: <T extends THREE.BufferGeometry>(g: T) => T,
  trackMat: <T extends THREE.Material>(m: T) => T,
): { group: THREE.Group; armL: THREE.Mesh; armR: THREE.Mesh; legL: THREE.Mesh; legR: THREE.Mesh } {
  const g = new THREE.Group();
  const coatMat = trackMat(new THREE.MeshStandardMaterial({ color: coatColor, roughness: 0.7 }));
  const pantsMat = trackMat(new THREE.MeshStandardMaterial({ color: pantsColor, roughness: 0.8 }));
  const skinMat = trackMat(new THREE.MeshStandardMaterial({ color: skinColor, roughness: 0.6 }));
  const hairMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.85 }));

  const torso = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.46, 0.64, 0.24)), coatMat);
  torso.position.y = 1.12;
  const head = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.18, 10, 10)), skinMat);
  head.position.y = 1.66;
  const hair = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.19, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.55)), hairMat);
  hair.position.y = 1.68;

  const armGeo = trackGeo(new THREE.BoxGeometry(0.14, 0.54, 0.14));
  const armL = new THREE.Mesh(armGeo, coatMat);
  armL.position.set(-0.32, 1.1, 0);
  const armR = new THREE.Mesh(armGeo, coatMat);
  armR.position.set(0.32, 1.1, 0);

  const legGeo = trackGeo(new THREE.BoxGeometry(0.16, 0.72, 0.16));
  const legL = new THREE.Mesh(legGeo, pantsMat);
  legL.position.set(-0.12, 0.36, 0);
  const legR = new THREE.Mesh(legGeo, pantsMat);
  legR.position.set(0.12, 0.36, 0);

  g.add(torso, head, hair, armL, armR, legL, legR);
  return { group: g, armL, armR, legL, legR };
}

function buildCompositeAmbulance(
  trackGeo: <T extends THREE.BufferGeometry>(g: T) => T,
  trackMat: <T extends THREE.Material>(m: T) => T,
): { group: THREE.Group; lightRed: THREE.MeshStandardMaterial; lightBlue: THREE.MeshStandardMaterial } {
  const g = new THREE.Group();
  const bodyMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.32, metalness: 0.15 }));
  const stripeMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.4 }));
  const glassMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x1e3a5f, roughness: 0.15, metalness: 0.65 }));
  const wheelMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.9 }));
  const rimMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xd1d5db, roughness: 0.25, metalness: 0.8 }));

  const box = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.3, 1.95, 3.6)), bodyMat);
  box.position.set(0, 1.48, -0.5);
  const cab = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.2, 1.55, 1.65)), bodyMat);
  cab.position.set(0, 1.25, 1.95);
  const windshield = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.95, 0.72, 0.08)), glassMat);
  windshield.position.set(0, 1.55, 2.76);
  const stripeL = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.06, 0.26, 3.58)), stripeMat);
  stripeL.position.set(-1.16, 1.15, -0.5);
  const stripeR = stripeL.clone();
  stripeR.position.x = 1.16;
  const crossV = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.08, 0.78, 0.22)), stripeMat);
  crossV.position.set(-1.16, 1.68, -0.6);
  const crossH = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.08, 0.22, 0.78)), stripeMat);
  crossH.position.set(-1.16, 1.68, -0.6);
  const crossVR = crossV.clone();
  crossVR.position.x = 1.16;
  const crossHR = crossH.clone();
  crossHR.position.x = 1.16;

  const lightRed = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xef4444, emissiveIntensity: 0.8 }),
  );
  const lightBlue = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x3b82f6, emissive: 0x3b82f6, emissiveIntensity: 0.8 }),
  );
  const barRed = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.65, 0.2, 0.34)), lightRed);
  barRed.position.set(-0.42, 2.55, 1.25);
  const barBlue = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.65, 0.2, 0.34)), lightBlue);
  barBlue.position.set(0.42, 2.55, 1.25);

  const wGeo = trackGeo(new THREE.CylinderGeometry(0.42, 0.42, 0.3, 12));
  wGeo.rotateZ(Math.PI / 2);
  const rGeo = trackGeo(new THREE.CylinderGeometry(0.24, 0.24, 0.32, 8));
  rGeo.rotateZ(Math.PI / 2);
  for (const [wx, wz] of [
    [-1.12, 1.7],
    [1.12, 1.7],
    [-1.12, -1.2],
    [1.12, -1.2],
  ]) {
    const w = new THREE.Mesh(wGeo, wheelMat);
    w.position.set(wx, 0.42, wz);
    const r = new THREE.Mesh(rGeo, rimMat);
    r.position.set(wx, 0.42, wz);
    g.add(w, r);
  }
  g.add(box, cab, windshield, stripeL, stripeR, crossV, crossH, crossVR, crossHR, barRed, barBlue);
  return { group: g, lightRed, lightBlue };
}

function buildCompositeJet(
  trackGeo: <T extends THREE.BufferGeometry>(g: T) => T,
  trackMat: <T extends THREE.Material>(m: T) => T,
): THREE.Group {
  const jet = new THREE.Group();
  const whiteMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.22, metalness: 0.32 }));
  const accentMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.28, metalness: 0.4 }));
  const goldMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.32, metalness: 0.35 }));
  const glassMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.12, metalness: 0.8 }));
  const engineMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.3, metalness: 0.72 }));

  const hull = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(1.45, 1.45, 18.5, 14)), whiteMat);
  hull.rotation.x = Math.PI / 2;
  const nose = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(1.45, 14, 12)), whiteMat);
  nose.scale.set(1, 0.92, 1.75);
  nose.position.set(0, 0, 9.2);
  const tailCone = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(1.45, 4.4, 12)), whiteMat);
  tailCone.rotation.x = -Math.PI / 2;
  tailCone.position.set(0, 0.2, -11.4);
  const cockpit = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.9, 0.52, 1.6)), glassMat);
  cockpit.position.set(0, 0.96, 8.95);
  const bellyStripe = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.96, 0.32, 16.5)), goldMat);
  bellyStripe.position.set(0, -0.35, 0);

  const mainWing = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(22.5, 0.36, 4.0)), whiteMat);
  mainWing.position.set(0, -0.38, 1.2);
  const wingletL = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.28, 1.9, 1.4)), accentMat);
  wingletL.position.set(-11.2, 0.5, 0.4);
  const wingletR = wingletL.clone();
  wingletR.position.x = 11.2;

  const hStab = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(7.8, 0.26, 2.2)), whiteMat);
  hStab.position.set(0, 0.55, -9.8);
  const vStab = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.36, 4.8, 3.4)), accentMat);
  vStab.position.set(0, 2.6, -9.8);

  const engGeo = trackGeo(new THREE.CylinderGeometry(0.72, 0.64, 3.4, 12));
  engGeo.rotateX(Math.PI / 2);
  const engL = new THREE.Mesh(engGeo, engineMat);
  engL.position.set(-4.8, -1.05, 1.8);
  const engR = engL.clone();
  engR.position.x = 4.8;

  const navRed = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(0.32, 8, 8)),
    trackMat(new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xef4444, emissiveIntensity: 2.2 })),
  );
  navRed.position.set(-11.25, -0.2, 1.6);
  const navGreen = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(0.32, 8, 8)),
    trackMat(new THREE.MeshStandardMaterial({ color: 0x22c55e, emissive: 0x22c55e, emissiveIntensity: 2.2 })),
  );
  navGreen.position.set(11.25, -0.2, 1.6);

  jet.add(hull, nose, tailCone, cockpit, bellyStripe, mainWing, wingletL, wingletR, hStab, vStab, engL, engR, navRed, navGreen);
  return jet;
}

export function buildCityFacilitiesWorld(): CityFacilitiesHandle {
  const group = new THREE.Group();
  const colliders: BuildingCollider[] = [];
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    materials.push(m);
    return m;
  };
  const trackTex = <T extends THREE.Texture>(t: T): T => {
    textures.push(t);
    return t;
  };

  const addBoxCollider = (x: number, z: number, w: number, d: number, h: number, kind: string) => {
    colliders.push({
      minX: x - w / 2,
      maxX: x + w / 2,
      minZ: z - d / 2,
      maxZ: z + d / 2,
      height: h,
      kind,
    });
  };

  // ===========================================================================
  // 1. AQUALUX AVTOMOBIL YUVISH SHOXOBCHASI (65, 65)
  // ===========================================================================
  const washGroup = new THREE.Group();
  washGroup.position.set(CAR_WASH_ZONE.x, 0, CAR_WASH_ZONE.z);

  const concreteMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.78 }));
  const wetTileMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x1e3a5f, roughness: 0.2, metalness: 0.3 }));
  const steelMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.32, metalness: 0.65 }));
  const cyanNeonMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0ea5e9, emissiveIntensity: 1.3, roughness: 0.2 }),
  );
  const brushMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.85 }));
  const brushFoamMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xf0f9ff, roughness: 0.9 }));

  const washPad = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(20, 0.14, 24)), concreteMat);
  washPad.position.y = 0.07;
  const wetFloor = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(7.2, 0.08, 17)), wetTileMat);
  wetFloor.position.y = 0.16;

  // Side walls with cyan trim (drive-through along Z)
  const wallGeo = trackGeo(new THREE.BoxGeometry(0.9, 5.2, 16));
  const wallL = new THREE.Mesh(wallGeo, steelMat);
  wallL.position.set(-4.4, 2.6, 0);
  const wallR = new THREE.Mesh(wallGeo, steelMat);
  wallR.position.set(4.4, 2.6, 0);
  const roof = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(10.6, 0.7, 17)), steelMat);
  roof.position.set(0, 5.35, 0);
  const stripF = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(10.8, 0.28, 0.3)), cyanNeonMat);
  stripF.position.set(0, 5.1, 8.55);
  const stripB = stripF.clone();
  stripB.position.z = -8.55;

  const washSignTex = trackTex(makeSignTexture('AVTO YUVISH', 'AQUALUX · 25 000 SO‘M', '#0b192c', '#38bdf8'));
  const washSign = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(8.8, 2.3)),
    trackMat(new THREE.MeshStandardMaterial({ map: washSignTex, emissiveMap: washSignTex, emissive: 0xffffff, emissiveIntensity: 0.45 })),
  );
  washSign.position.set(0, 6.7, 8.2);
  const washSignBack = washSign.clone();
  washSignBack.position.z = -8.2;
  washSignBack.rotation.y = Math.PI;

  const kiosk = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.1, 1.8, 0.8)), trackMat(new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.35 })));
  kiosk.position.set(6.2, 0.9, 6.0);
  const kioskScreen = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.75, 0.52, 0.08)), cyanNeonMat);
  kioskScreen.position.set(6.2, 1.32, 6.42);

  // Moving overhead gantry with spinning roller brushes
  const washGantry = new THREE.Group();
  const gantryLegGeo = trackGeo(new THREE.BoxGeometry(0.42, 4.4, 0.65));
  const gLegL = new THREE.Mesh(gantryLegGeo, cyanNeonMat);
  gLegL.position.set(-3.3, 2.2, 0);
  const gLegR = new THREE.Mesh(gantryLegGeo, cyanNeonMat);
  gLegR.position.set(3.3, 2.2, 0);
  const gBar = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(7.0, 0.55, 0.9)), steelMat);
  gBar.position.set(0, 4.4, 0);
  const dryerGlowMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xf59e0b, emissiveIntensity: 0.0 }));
  const dryerBar = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(5.6, 0.16, 0.45)), dryerGlowMat);
  dryerBar.position.set(0, 4.05, 0.35);

  const sideBrushGeo = trackGeo(new THREE.CylinderGeometry(0.55, 0.55, 2.8, 12));
  const sideBrushL = new THREE.Mesh(sideBrushGeo, brushMat);
  sideBrushL.position.set(-2.35, 1.75, 0);
  const sideBrushR = new THREE.Mesh(sideBrushGeo, brushMat);
  sideBrushR.position.set(2.35, 1.75, 0);
  const topBrush = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.52, 0.52, 4.2, 12)), brushFoamMat);
  topBrush.rotation.z = Math.PI / 2;
  topBrush.position.set(0, 3.0, 0);
  washGantry.add(gLegL, gLegR, gBar, dryerBar, sideBrushL, sideBrushR, topBrush);

  // Foam & water particle pool inside wash bay
  const bubbleCount = 34;
  const bubbleGeo = trackGeo(new THREE.SphereGeometry(0.24, 8, 8));
  const bubbleMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.82, roughness: 0.15 }),
  );
  const bubbles = new THREE.InstancedMesh(bubbleGeo, bubbleMat, bubbleCount);
  bubbles.frustumCulled = false;
  bubbles.visible = false;
  const bubbleSeeds = Array.from({ length: bubbleCount }, (_, i) => ({
    x: ((i % 7) - 3) * 0.9,
    y: (i % 5) * 0.65 + 0.6,
    z: ((Math.floor(i / 7) % 5) - 2) * 1.4,
    phase: i * 0.71,
  }));

  washGroup.add(washPad, wetFloor, wallL, wallR, roof, stripF, stripB, washSign, washSignBack, kiosk, kioskScreen, washGantry, bubbles);
  group.add(washGroup);
  addBoxCollider(CAR_WASH_ZONE.x - 4.4, CAR_WASH_ZONE.z, 1.2, 16, 5.2, 'car_wash_wall');
  addBoxCollider(CAR_WASH_ZONE.x + 4.4, CAR_WASH_ZONE.z, 1.2, 16, 5.2, 'car_wash_wall');

  // ===========================================================================
  // 2. AEROPORT RUNWAY, CHECK-IN WING, BAGGAGE CAROUSEL & TAKEOFF/LANDING JET
  // ===========================================================================
  const runwayGroup = new THREE.Group();
  runwayGroup.position.set(AIRPORT_RUNWAY_ZONE.x, 0, 488);
  const asphaltMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.88 }));
  const stripeWhiteMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.55 }));
  const runwaySlab = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(208, 0.16, 22)), asphaltMat);
  runwaySlab.position.y = 0.08;
  runwayGroup.add(runwaySlab);

  for (let i = -84; i <= 84; i += 14) {
    const dash = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(7.2, 0.04, 0.65)), stripeWhiteMat);
    dash.position.set(i, 0.18, 0);
    runwayGroup.add(dash);
  }
  for (let side of [-1, 1]) {
    for (let t = -3; t <= 3; t++) {
      const thresh = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(9.0, 0.04, 0.85)), stripeWhiteMat);
      thresh.position.set(side * 96, 0.18, t * 2.4);
      runwayGroup.add(thresh);
    }
  }
  const runwayLightMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xfde047, emissive: 0xf59e0b, emissiveIntensity: 1.4 }),
  );
  const runwayLightGeo = trackGeo(new THREE.SphereGeometry(0.28, 6, 6));
  for (let lx = -96; lx <= 96; lx += 16) {
    for (const lz of [-10.2, 10.2]) {
      const bulb = new THREE.Mesh(runwayLightGeo, runwayLightMat);
      bulb.position.set(lx, 0.42, lz);
      runwayGroup.add(bulb);
    }
  }

  // Check-in canopy & moving baggage carousel outside terminal
  const checkInTex = trackTex(makeSignTexture('AEROPORT · CHECK-IN', 'RO‘YXATDAN O‘TISH & BAGAJ', '#0c1f38', '#f97316'));
  const checkInSign = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(14, 3.2)),
    trackMat(new THREE.MeshStandardMaterial({ map: checkInTex, emissiveMap: checkInTex, emissive: 0xffffff, emissiveIntensity: 0.4 })),
  );
  checkInSign.position.set(0, 12.2, -16);
  const beltBase = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(3.2, 3.2, 0.72, 18)), trackMat(new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.7 })));
  beltBase.scale.set(1.8, 1, 0.7);
  beltBase.position.set(18, 0.42, -20);
  const suitcaseColors = [0xef4444, 0x3b82f6, 0xfacc15, 0x10b981, 0xa855f7];
  const suitcases: THREE.Mesh[] = suitcaseColors.map((col, idx) => {
    const m = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.85, 0.56, 0.42)),
      trackMat(new THREE.MeshStandardMaterial({ color: col, roughness: 0.45 })),
    );
    m.userData.seedAngle = (idx / suitcaseColors.length) * Math.PI * 2;
    m.position.set(18, 1.02, -20);
    runwayGroup.add(m);
    return m;
  });
  runwayGroup.add(checkInSign, beltBase);
  group.add(runwayGroup);

  const heroJet = buildCompositeJet(trackGeo, trackMat);
  group.add(heroJet);

  // ===========================================================================
  // 3. RESPUBLIKA SHIFOXONASI (103) & TEZ YORDAM GARAJI (-65, 195)
  // ===========================================================================
  const hospGroup = new THREE.Group();
  hospGroup.position.set(HOSPITAL_ZONE.x, 0, HOSPITAL_ZONE.z);
  const hospWallMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.36 }));
  const hospTealMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x0d9488, roughness: 0.3, metalness: 0.35 }));
  const hospGlassMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x93c5fd, roughness: 0.14, metalness: 0.65, emissive: 0x1e3a8a, emissiveIntensity: 0.18 }));
  const redCrossMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xdc2626, emissiveIntensity: 1.0 }));

  const hospPad = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(44, 0.14, 38)), trackMat(new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.8 })));
  hospPad.position.y = 0.07;
  const hospMain = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(28, 16, 16)), hospWallMat);
  hospMain.position.set(-4, 8, 4);
  const hospBand = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(28.6, 1.4, 16.6)), hospTealMat);
  hospBand.position.set(-4, 14.2, 4);
  const hospWindows = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(24, 9.2, 0.25)), hospGlassMat);
  hospWindows.position.set(-4, 8.6, -4.05);
  const crossV = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.1, 4.2, 0.35)), redCrossMat);
  crossV.position.set(-4, 17.8, -4.1);
  const crossH = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(4.2, 1.1, 0.35)), redCrossMat);
  crossH.position.set(-4, 17.8, -4.1);

  const hospCanopy = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(12, 0.55, 8)), hospTealMat);
  hospCanopy.position.set(-4, 4.6, -7.8);
  const hospSignTex = trackTex(makeSignTexture('SHIFOXONA · 103', 'TEZ YORDAM VA QABULXONA', '#7f1d1d', '#fef08a'));
  const hospSign = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(11, 2.4)),
    trackMat(new THREE.MeshStandardMaterial({ map: hospSignTex, emissiveMap: hospSignTex, emissive: 0xffffff, emissiveIntensity: 0.42 })),
  );
  hospSign.position.set(-4, 6.2, -8.0);
  hospSign.rotation.y = Math.PI;

  // Ambulance garage beside hospital
  const garageBox = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(11, 5.2, 11)), hospWallMat);
  garageBox.position.set(14.5, 2.6, 2);
  const garageTrim = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(11.4, 0.7, 11.4)), redCrossMat);
  garageTrim.position.set(14.5, 5.2, 2);

  const doctorNpc = buildCompositeNpc(0xf8fafc, 0x334155, 0xe7c19e, trackGeo, trackMat);
  doctorNpc.group.position.set(-4, 0.14, -9.8);
  const nurseNpc = buildCompositeNpc(0x0d9488, 0x0f766e, 0xe8c4a0, trackGeo, trackMat);
  nurseNpc.group.position.set(-0.8, 0.14, -9.2);

  const parkedAmb = buildCompositeAmbulance(trackGeo, trackMat);
  parkedAmb.group.position.set(14.5, 0.14, -9.5);
  parkedAmb.group.rotation.y = Math.PI;

  hospGroup.add(hospPad, hospMain, hospBand, hospWindows, crossV, crossH, hospCanopy, hospSign, garageBox, garageTrim, doctorNpc.group, nurseNpc.group, parkedAmb.group);
  group.add(hospGroup);
  addBoxCollider(HOSPITAL_ZONE.x - 4, HOSPITAL_ZONE.z + 4, 28, 16, 16, 'hospital');
  addBoxCollider(HOSPITAL_ZONE.x + 14.5, HOSPITAL_ZONE.z + 2, 11, 11, 5.2, 'hospital_garage');

  // Patrolling ambulance driving around Toshkent central avenue
  const patrolAmb = buildCompositeAmbulance(trackGeo, trackMat);
  group.add(patrolAmb.group);

  // ===========================================================================
  // 4. CHAMPION SPORT ZALI (-65, 52) & OLIMPIA FUTBOL STADIONI (-65, 86)
  // ===========================================================================
  const gymGroup = new THREE.Group();
  gymGroup.position.set(GYM_ZONE.x, 0, GYM_ZONE.z);
  const gymPad = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(22, 0.16, 14)), trackMat(new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.72 })));
  gymPad.position.y = 0.08;
  const gymRoof = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(22, 0.45, 14)), trackMat(new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.45, metalness: 0.4 })));
  gymRoof.position.y = 4.6;
  const pillarGeo = trackGeo(new THREE.BoxGeometry(0.4, 4.5, 0.4));
  const amberMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xf59e0b, emissiveIntensity: 0.6 }));
  for (const [px, pz] of [[-10.2, -6.2], [10.2, -6.2], [-10.2, 6.2], [10.2, 6.2]]) {
    const p = new THREE.Mesh(pillarGeo, amberMat);
    p.position.set(px, 2.25, pz);
    gymGroup.add(p);
  }
  const gymSignTex = trackTex(makeSignTexture('CHAMPION GYM', 'SPORT ZALI & TRENAJYORLAR', '#1c1917', '#f59e0b'));
  const gymSign = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(9.6, 2.4)),
    trackMat(new THREE.MeshStandardMaterial({ map: gymSignTex, emissiveMap: gymSignTex, emissive: 0xffffff, emissiveIntensity: 0.42 })),
  );
  gymSign.position.set(0, 5.8, -6.8);
  gymSign.rotation.y = Math.PI;

  // Treadmills + barbell bench + dumbbell rack
  const ironMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.35, metalness: 0.75 }));
  for (const tx of [-6.5, -3.5]) {
    const deck = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.1, 0.28, 2.4)), ironMat);
    deck.position.set(tx, 0.3, 0);
    const consolePost = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.95, 1.4, 0.24)), ironMat);
    consolePost.position.set(tx, 0.95, -1.0);
    gymGroup.add(deck, consolePost);
  }
  const bench = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.65, 0.55, 1.8)), amberMat);
  bench.position.set(2.5, 0.42, 0.4);
  const rackL = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.14, 1.3, 0.2)), ironMat);
  rackL.position.set(1.9, 0.75, -0.35);
  const rackR = rackL.clone();
  rackR.position.x = 3.1;
  const barbell = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.04, 0.04, 2.4, 8)), steelMat);
  barbell.rotation.z = Math.PI / 2;
  barbell.position.set(2.5, 1.32, -0.35);
  const runnerNpc = buildCompositeNpc(0x2563eb, 0x0f172a, 0xe8c4a0, trackGeo, trackMat);
  runnerNpc.group.position.set(-6.5, 0.42, 0.2);
  const lifterNpc = buildCompositeNpc(0xef4444, 0x1e293b, 0xdfb18a, trackGeo, trackMat);
  lifterNpc.group.position.set(6.2, 0.16, 0.4);
  gymGroup.add(gymPad, gymRoof, gymSign, bench, rackL, rackR, barbell, runnerNpc.group, lifterNpc.group);
  group.add(gymGroup);

  // Interactive 3D Football Stadium
  const pitchGroup = new THREE.Group();
  pitchGroup.position.set(FOOTBALL_ZONE.x, 0, FOOTBALL_ZONE.z);
  const turfCanvas = document.createElement('canvas');
  turfCanvas.width = 512;
  turfCanvas.height = 512;
  const tctx = turfCanvas.getContext('2d')!;
  for (let i = 0; i < 8; i++) {
    tctx.fillStyle = i % 2 === 0 ? '#15803d' : '#16a34a';
    tctx.fillRect(0, i * 64, 512, 64);
  }
  tctx.strokeStyle = 'rgba(255,255,255,0.92)';
  tctx.lineWidth = 6;
  tctx.strokeRect(18, 18, 476, 476);
  tctx.beginPath();
  tctx.moveTo(18, 256);
  tctx.lineTo(494, 256);
  tctx.stroke();
  tctx.beginPath();
  tctx.arc(256, 256, 56, 0, Math.PI * 2);
  tctx.stroke();
  const turfTex = trackTex(new THREE.CanvasTexture(turfCanvas));
  turfTex.colorSpace = THREE.SRGBColorSpace;
  const pitchMesh = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(PITCH_HALF_W * 2, 0.14, PITCH_HALF_L * 2)),
    trackMat(new THREE.MeshStandardMaterial({ map: turfTex, roughness: 0.9 })),
  );
  pitchMesh.position.y = 0.08;
  pitchGroup.add(pitchMesh);

  // 2 Goals (Blue defends -Z, Red defends +Z)
  const postMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.25, metalness: 0.5 }));
  const netMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xe2e8f0, transparent: true, opacity: 0.35, wireframe: true }));
  for (const side of [-1, 1]) {
    const gz = side * PITCH_HALF_L;
    const postGeo = trackGeo(new THREE.CylinderGeometry(0.11, 0.11, GOAL_HEIGHT, 8));
    const pL = new THREE.Mesh(postGeo, postMat);
    pL.position.set(-GOAL_HALF_W, GOAL_HEIGHT / 2 + 0.14, gz);
    const pR = new THREE.Mesh(postGeo, postMat);
    pR.position.set(GOAL_HALF_W, GOAL_HEIGHT / 2 + 0.14, gz);
    const crossBar = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.11, 0.11, GOAL_HALF_W * 2 + 0.1, 8)), postMat);
    crossBar.rotation.z = Math.PI / 2;
    crossBar.position.set(0, GOAL_HEIGHT + 0.14, gz);
    const net = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(GOAL_HALF_W * 2, GOAL_HEIGHT, 1.5)), netMat);
    net.position.set(0, GOAL_HEIGHT / 2 + 0.14, gz + side * 0.78);
    pitchGroup.add(pL, pR, crossBar, net);
  }

  // Floodlight towers
  const floodMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xfef9c3, emissive: 0xfef08a, emissiveIntensity: 0.9 }));
  for (const [fx, fz] of [[-13, -18], [13, -18], [-13, 18], [13, 18]]) {
    const mast = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.16, 0.24, 11, 8)), ironMat);
    mast.position.set(fx, 5.5, fz);
    const head = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.2, 0.7, 0.8)), floodMat);
    head.position.set(fx, 11.1, fz);
    pitchGroup.add(mast, head);
  }

  // Live Scoreboard
  const sb = makeScoreboardCanvas();
  trackTex(sb.tex);
  paintScoreboard(sb.ctx, sb.tex, 0, 0);
  const scoreboard = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(8.8, 3.3)),
    trackMat(new THREE.MeshStandardMaterial({ map: sb.tex, emissiveMap: sb.tex, emissive: 0xffffff, emissiveIntensity: 0.55 })),
  );
  scoreboard.position.set(0, 6.2, PITCH_HALF_L + 2.8);
  scoreboard.rotation.y = Math.PI;
  const scoreboardBack = scoreboard.clone();
  scoreboardBack.rotation.y = 0;
  scoreboardBack.position.z = PITCH_HALF_L + 2.9;
  pitchGroup.add(scoreboard, scoreboardBack);

  // Physics Soccer Ball
  const ballMesh = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(BALL_RADIUS, 16, 14)),
    trackMat(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.42, metalness: 0.08 })),
  );
  ballMesh.position.set(0, BALL_RADIUS + 0.14, 0);
  pitchGroup.add(ballMesh);

  // 4 lively NPC players (2 Blue, 2 Red)
  const pitchPlayers = [
    { npc: buildCompositeNpc(0x2563eb, 0x1e3a8a, 0xe8c4a0, trackGeo, trackMat), baseX: -3.5, baseZ: -6, team: 'blue' },
    { npc: buildCompositeNpc(0x3b82f6, 0x1d4ed8, 0xd9ad82, trackGeo, trackMat), baseX: 3.5, baseZ: -11, team: 'blue' },
    { npc: buildCompositeNpc(0xef4444, 0x7f1d1d, 0xe8c4a0, trackGeo, trackMat), baseX: 3.2, baseZ: 6, team: 'red' },
    { npc: buildCompositeNpc(0xdc2626, 0x991b1b, 0xd9ad82, trackGeo, trackMat), baseX: -3.2, baseZ: 11, team: 'red' },
  ];
  for (const pp of pitchPlayers) {
    pp.npc.group.position.set(pp.baseX, 0.14, pp.baseZ);
    pitchGroup.add(pp.npc.group);
  }
  group.add(pitchGroup);

  // ===========================================================================
  // 5. SPEED LIMIT ROAD SIGNS (180 km/h) & CROSSWALKS
  // ===========================================================================
  const signMatByLimit = new Map<number, THREE.MeshStandardMaterial>();
  const getSignMat = (limit: number) => {
    let mat = signMatByLimit.get(limit);
    if (!mat) {
      const tex = trackTex(makeSpeedSignTexture(limit));
      mat = trackMat(new THREE.MeshStandardMaterial({ map: tex, transparent: true, alphaTest: 0.25 }));
      signMatByLimit.set(limit, mat);
    }
    return mat;
  };
  for (const s of SPEED_LIMIT_SIGN_SPOTS) {
    const sg = new THREE.Group();
    sg.position.set(s.x, 0, s.z);
    sg.rotation.y = s.rotY;
    const pole = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.08, 0.1, 3.2, 8)), steelMat);
    pole.position.y = 1.6;
    const disc = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(1.15, 1.15)), getSignMat(s.limit));
    disc.position.set(0, 3.15, 0.08);
    const discBack = disc.clone();
    discBack.position.z = -0.08;
    discBack.rotation.y = Math.PI;
    sg.add(pole, disc, discBack);
    group.add(sg);
  }

  // Zebra crosswalk stripes near Hospital & Car Wash
  const crosswalkStripeMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.75 }));
  for (const [cx, cz, alongX] of [[0, 142, true], [65, 12, false], [-65, 12, false]] as Array<[number, number, boolean]>) {
    for (let i = -3; i <= 3; i++) {
      const bar = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(alongX ? 1.4 : 4.2, 0.04, alongX ? 4.2 : 1.4)),
        crosswalkStripeMat,
      );
      bar.position.set(cx + (alongX ? i * 2.3 : 0), 0.12, cz + (alongX ? 0 : i * 2.3));
      group.add(bar);
    }
  }

  // Reusable temps (zero GC in loop)
  const _dummy = new THREE.Object3D();
  let lastScoreBlue = -1;
  let lastScoreRed = -1;
  let planeX = AIRPORT_RUNWAY_ZONE.x;
  let planeZ = 488;

  const update = (
    dt: number,
    elapsed: number,
    timeOfDay: TimeOfDay,
    carWashPhase: CarWashPhase,
    ball: FootballBallState,
  ) => {
    const isNight = timeOfDay === 'night' || timeOfDay === 'sunset';
    runwayLightMat.emissiveIntensity = isNight ? 2.4 : 0.7;
    floodMat.emissiveIntensity = isNight ? 2.2 : 0.4;
    cyanNeonMat.emissiveIntensity = isNight ? 2.0 : 0.9;

    // 1. Car Wash gantry & brushes & particles
    const washing = carWashPhase !== 'idle' && carWashPhase !== 'done';
    if (washing) {
      washGantry.position.z = Math.sin(elapsed * 1.4) * 5.2;
      sideBrushL.rotation.y += dt * 7.5;
      sideBrushR.rotation.y -= dt * 7.5;
      topBrush.rotation.x += dt * 7.2;
      dryerGlowMat.emissiveIntensity = carWashPhase === 'drying' ? 2.8 : 0.05;
      bubbles.visible = carWashPhase !== 'drying';
      for (let i = 0; i < bubbleCount; i++) {
        const s = bubbleSeeds[i];
        const rise = ((elapsed * 1.9 + s.phase) % 3.2);
        _dummy.position.set(
          s.x + Math.sin(elapsed * 3.1 + s.phase) * 0.35,
          carWashPhase === 'spraying' || carWashPhase === 'rinsing' ? 3.8 - rise : 0.6 + rise * 0.9,
          s.z + washGantry.position.z * 0.4,
        );
        const sc = carWashPhase === 'soaping' ? 1.15 + Math.sin(elapsed * 5 + i) * 0.25 : 0.68;
        _dummy.scale.setScalar(sc);
        _dummy.updateMatrix();
        bubbles.setMatrixAt(i, _dummy.matrix);
      }
      bubbles.instanceMatrix.needsUpdate = true;
    } else {
      washGantry.position.z += (5.8 - washGantry.position.z) * Math.min(1, dt * 4);
      dryerGlowMat.emissiveIntensity = 0;
      bubbles.visible = false;
    }

    // 2. Airport baggage carousel + realistic takeoff/climb/loop/landing jet
    for (const s of suitcases) {
      const a = (s.userData.seedAngle as number) + elapsed * 0.65;
      s.position.set(18 + Math.cos(a) * 5.1, 1.02, -20 + Math.sin(a) * 1.85);
      s.rotation.y = -a;
    }
    const cycle = (elapsed * 0.045) % 1;
    if (cycle < 0.28) {
      // Takeoff roll & climb out along +X
      const t = cycle / 0.28;
      planeX = AIRPORT_RUNWAY_ZONE.x - 86 + t * 220;
      planeZ = 488;
      const climb = Math.max(0, t - 0.38) / 0.62;
      heroJet.position.set(planeX, 2.2 + climb * climb * 58, planeZ);
      heroJet.rotation.set(0, Math.PI / 2, -climb * 0.22);
    } else if (cycle < 0.72) {
      // Wide sky loop over Toshkent
      const t = (cycle - 0.28) / 0.44;
      const ang = t * Math.PI;
      planeX = AIRPORT_RUNWAY_ZONE.x + 134 - Math.sin(ang) * 40 - t * 340;
      planeZ = 488 - Math.sin(ang) * 165;
      heroJet.position.set(planeX, 60 + Math.sin(ang) * 28, planeZ);
      heroJet.rotation.set(0, -Math.PI / 2 + Math.cos(ang) * 0.25, 0.14);
    } else {
      // Final approach, landing touchdown & rollout
      const t = (cycle - 0.72) / 0.28;
      planeX = AIRPORT_RUNWAY_ZONE.x - 206 + t * 120;
      planeZ = 488;
      const height = Math.max(0, (1 - t * 1.35)) * 60;
      heroJet.position.set(planeX, 2.2 + height, planeZ);
      heroJet.rotation.set(0, Math.PI / 2, height > 2 ? 0.14 : 0);
    }

    // 3. Hospital & Patrolling Ambulance lightbars
    const flash = Math.sin(elapsed * 12) > 0;
    parkedAmb.lightRed.emissiveIntensity = flash ? 2.4 : 0.25;
    parkedAmb.lightBlue.emissiveIntensity = !flash ? 2.4 : 0.25;
    patrolAmb.lightRed.emissiveIntensity = flash ? 2.8 : 0.2;
    patrolAmb.lightBlue.emissiveIntensity = !flash ? 2.8 : 0.2;
    const ambT = (elapsed * 0.085) % 1;
    const ambZ = 195 + Math.sin(ambT * Math.PI * 2) * 115;
    const ambX = -126 + Math.cos(ambT * Math.PI * 2) * 4;
    patrolAmb.group.position.set(ambX, 0.04, ambZ);
    patrolAmb.group.rotation.y = Math.cos(ambT * Math.PI * 2) >= 0 ? 0 : Math.PI;

    doctorNpc.armR.rotation.x = Math.sin(elapsed * 2.2) * 0.28;
    nurseNpc.armL.rotation.x = Math.cos(elapsed * 2.4) * 0.2;

    // 4. Gym workout animations
    runnerNpc.legL.rotation.x = Math.sin(elapsed * 8.0) * 0.65;
    runnerNpc.legR.rotation.x = -Math.sin(elapsed * 8.0) * 0.65;
    runnerNpc.armL.rotation.x = -Math.sin(elapsed * 8.0) * 0.55;
    runnerNpc.armR.rotation.x = Math.sin(elapsed * 8.0) * 0.55;
    lifterNpc.armL.rotation.x = -0.8 + Math.sin(elapsed * 2.6) * 0.65;
    lifterNpc.armR.rotation.x = -0.8 + Math.sin(elapsed * 2.6) * 0.65;

    // 5. Football pitch ball + NPCs + scoreboard
    ballMesh.position.set(ball.x, ball.y + 0.14, ball.z);
    ballMesh.rotation.x += ball.vz * dt * 1.8;
    ballMesh.rotation.z -= ball.vx * dt * 1.8;
    for (let i = 0; i < pitchPlayers.length; i++) {
      const pp = pitchPlayers[i];
      const swing = Math.sin(elapsed * 5.2 + i * 1.6);
      pp.npc.group.position.x = pp.baseX + Math.sin(elapsed * 0.9 + i) * 1.8;
      pp.npc.group.position.z = pp.baseZ + Math.cos(elapsed * 1.1 + i) * 2.2;
      pp.npc.group.lookAt(ball.x + FOOTBALL_ZONE.x, 0.14, ball.z + FOOTBALL_ZONE.z);
      pp.npc.legL.rotation.x = swing * 0.45;
      pp.npc.legR.rotation.x = -swing * 0.45;
    }
    if (ball.scoreBlue !== lastScoreBlue || ball.scoreRed !== lastScoreRed) {
      lastScoreBlue = ball.scoreBlue;
      lastScoreRed = ball.scoreRed;
      paintScoreboard(sb.ctx, sb.tex, ball.scoreBlue, ball.scoreRed);
    }
  };

  const getPlaneDistanceTo = (x: number, z: number): number => Math.hypot(planeX - x, planeZ - z);

  const dispose = () => {
    for (const g of geometries) g.dispose();
    for (const m of materials) m.dispose();
    for (const t of textures) t.dispose();
  };

  return { group, colliders, update, getPlaneDistanceTo, dispose };
}

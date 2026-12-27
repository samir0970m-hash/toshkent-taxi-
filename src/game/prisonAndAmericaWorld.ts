import * as THREE from 'three';
import type { BuildingCollider, TimeOfDay } from './types';
import {
  AMERIKA_CENTER,
  PRISON_ZONE,
  YPX_INTERSECTION_POSTS,
} from './prisonAndWorldRules';
import type { ProceduralTextureSet } from './textures';
import { buildCobaltPoliceVehicle } from './vehicles';

export interface PrisonAndAmericaHandle {
  group: THREE.Group;
  colliders: BuildingCollider[];
  triggerNpcKnockdown: (x: number, z: number) => void;
  update: (
    dt: number,
    elapsed: number,
    timeOfDay: TimeOfDay,
    activeCellIndex: number,
    cellDoorOpen: boolean,
    escapeAlert: boolean,
  ) => void;
  dispose: () => void;
}

function makeCanvasSign(
  title: string,
  subtitle: string,
  bg: string,
  border: string,
  fg = '#f8fafc',
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 160;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 160);
  ctx.strokeStyle = border;
  ctx.lineWidth = 10;
  ctx.strokeRect(5, 5, 502, 150);
  ctx.fillStyle = fg;
  ctx.font = '900 56px system-ui, -apple-system, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(title, 256, 66);
  ctx.fillStyle = border;
  ctx.font = '700 26px system-ui, -apple-system, sans-serif';
  ctx.fillText(subtitle, 256, 120);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function makeHelipadTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#334155';
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = '#facc15';
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.arc(128, 128, 100, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#f8fafc';
  ctx.font = '900 118px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('H', 128, 134);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeSkyscraperWindowTex(tint: string, bg: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 256, 512);
  for (let row = 0; row < 28; row++) {
    for (let col = 0; col < 10; col++) {
      const lit = (row * 7 + col * 13) % 3 !== 0;
      ctx.fillStyle = lit ? tint : '#0f172a';
      ctx.fillRect(10 + col * 24, 10 + row * 18, 16, 11);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function buildHumanoidNpc(
  coatColor: number,
  pantsColor: number,
  hatColor: number | null,
  vestColor?: number,
): { group: THREE.Group; leftLeg: THREE.Mesh; rightLeg: THREE.Mesh; leftArm: THREE.Mesh; rightArm: THREE.Mesh } {
  const group = new THREE.Group();
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xf1c29b, roughness: 0.72 });
  const coatMat = new THREE.MeshStandardMaterial({ color: coatColor, roughness: 0.65 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: pantsColor, roughness: 0.78 });

  const leftLeg = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.72, 0.24), pantsMat);
  leftLeg.position.set(-0.14, 0.36, 0);
  const rightLeg = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.72, 0.24), pantsMat);
  rightLeg.position.set(0.14, 0.36, 0);
  group.add(leftLeg, rightLeg);

  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.74, 0.32), coatMat);
  torso.position.set(0, 1.09, 0);
  group.add(torso);

  if (vestColor !== undefined) {
    const vest = new THREE.Mesh(
      new THREE.BoxGeometry(0.59, 0.46, 0.35),
      new THREE.MeshStandardMaterial({
        color: vestColor,
        emissive: vestColor,
        emissiveIntensity: 0.28,
        roughness: 0.42,
      }),
    );
    vest.position.set(0, 1.12, 0);
    group.add(vest);
  }

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.21, 12, 10), skinMat);
  head.position.set(0, 1.66, 0);
  group.add(head);

  if (hatColor !== null) {
    const cap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.22, 0.14, 12),
      new THREE.MeshStandardMaterial({ color: hatColor, roughness: 0.45 }),
    );
    cap.position.set(0, 1.84, 0);
    const brim = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 0.04, 0.22),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.35 }),
    );
    brim.position.set(0, 1.79, 0.18);
    group.add(cap, brim);
  }

  const leftArm = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.62, 0.17), coatMat);
  leftArm.position.set(-0.37, 1.1, 0);
  const rightArm = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.62, 0.17), coatMat);
  rightArm.position.set(0.37, 1.1, 0);
  group.add(leftArm, rightArm);

  return { group, leftLeg, rightLeg, leftArm, rightArm };
}

export interface PoliceOfficerRig {
  group: THREE.Group;
  torso: THREE.Group;
  head: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  radioLedMat: THREE.MeshBasicMaterial;
  cuffRing: THREE.Mesh;
}

/**
 * High-detail YPX Police Officer matching the attached uniform references:
 * dark slate-navy tactical uniform, neon-lime reflective vest with double silver stripes,
 * shoulder radio + antenna + blinking LED, utility belt w/ pouches, white peaked cap w/ badge,
 * white traffic gloves, and black combat boots.
 */
export function buildPoliceOfficerRig(mintVest = false): PoliceOfficerRig {
  const group = new THREE.Group();
  const navyMat = new THREE.MeshStandardMaterial({ color: 0x1e2533, roughness: 0.62, metalness: 0.08 });
  const vestHex = mintVest ? 0xcbe830 : 0xc8e620;
  const vestMat = new THREE.MeshStandardMaterial({
    color: vestHex,
    emissive: vestHex,
    emissiveIntensity: 0.24,
    roughness: 0.36,
    metalness: 0.14,
  });
  const reflectMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    emissive: 0xcbd5e1,
    emissiveIntensity: 0.28,
    roughness: 0.25,
    metalness: 0.72,
  });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xd9a788, roughness: 0.68 });
  const capMat = new THREE.MeshStandardMaterial({ color: 0xd8dde4, roughness: 0.42 });
  const gloveMat = new THREE.MeshStandardMaterial({ color: 0xe2eaf2, roughness: 0.55 });
  const bootMat = new THREE.MeshStandardMaterial({ color: 0x14181f, roughness: 0.42, metalness: 0.25 });
  const beltMat = new THREE.MeshStandardMaterial({ color: 0x0f1218, roughness: 0.5, metalness: 0.35 });

  // Pivoted Legs + Combat Boots
  const makeLeg = (sx: number) => {
    const leg = new THREE.Group();
    leg.position.set(sx, 0.78, 0);
    const pants = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.62, 0.24), navyMat);
    pants.position.y = -0.31;
    const boot = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.22, 0.32), bootMat);
    boot.position.set(0, -0.67, 0.05);
    leg.add(pants, boot);
    return leg;
  };
  const leftLeg = makeLeg(-0.15);
  const rightLeg = makeLeg(0.15);
  group.add(leftLeg, rightLeg);

  // Breathing Torso Group + Reflective Vest + Double Stripes + Utility Belt + Radio
  const torso = new THREE.Group();
  torso.position.set(0, 1.12, 0);
  const jacket = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.76, 0.32), navyMat);
  const collar = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.14, 0.18), new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.6 }));
  collar.position.set(0, 0.34, 0.09);
  const tie = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.26, 0.05), navyMat);
  tie.position.set(0, 0.2, 0.18);
  const vest = new THREE.Mesh(new THREE.BoxGeometry(0.59, 0.48, 0.35), vestMat);
  vest.position.set(0, 0.04, 0);
  const stripeTop = new THREE.Mesh(new THREE.BoxGeometry(0.605, 0.065, 0.365), reflectMat);
  stripeTop.position.set(0, -0.02, 0);
  const stripeBot = stripeTop.clone();
  stripeBot.position.y = -0.14;
  // Vest chest pocket
  const vestPocket = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.16, 0.05), vestMat);
  vestPocket.position.set(-0.14, 0.08, 0.185);
  // Utility Belt + Pouches + Holster
  const belt = new THREE.Mesh(new THREE.BoxGeometry(0.61, 0.1, 0.36), beltMat);
  belt.position.set(0, -0.25, 0);
  for (const px of [-0.24, 0.24]) {
    const pouch = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.16, 0.14), beltMat);
    pouch.position.set(px, -0.26, 0.18);
    torso.add(pouch);
  }
  const holster = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.24, 0.14), beltMat);
  holster.position.set(-0.33, -0.34, 0);
  // Shoulder Walkie-Talkie Radio + Antenna + Blinking LED
  const radioBody = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.18, 0.07), beltMat);
  radioBody.position.set(-0.22, 0.28, 0.19);
  const radioAnt = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.01, 0.22, 6), beltMat);
  radioAnt.position.set(-0.22, 0.45, 0.19);
  const radioLedMat = new THREE.MeshBasicMaterial({ color: 0x22c55e });
  const radioLed = new THREE.Mesh(new THREE.SphereGeometry(0.022, 6, 6), radioLedMat);
  radioLed.position.set(-0.22, 0.35, 0.228);
  torso.add(jacket, collar, tie, vest, stripeTop, stripeBot, vestPocket, belt, holster, radioBody, radioAnt, radioLed);
  group.add(torso);

  // Head + White Peaked Police Cap + Silver Emblem
  const head = new THREE.Group();
  head.position.set(0, 1.72, 0);
  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.21, 12, 10), skinMat);
  const capCrown = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.22, 0.15, 14), capMat);
  capCrown.position.y = 0.17;
  const capBand = new THREE.Mesh(new THREE.CylinderGeometry(0.225, 0.225, 0.055, 14), reflectMat);
  capBand.position.y = 0.12;
  const capBrim = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.035, 0.22), bootMat);
  capBrim.position.set(0, 0.09, 0.18);
  const capBadge = new THREE.Mesh(new THREE.OctahedronGeometry(0.045, 0), reflectMat);
  capBadge.position.set(0, 0.19, 0.235);
  head.add(skull, capCrown, capBand, capBrim, capBadge);
  group.add(head);

  // Pivoted Arms + White Traffic Gloves
  const makeArm = (sx: number) => {
    const arm = new THREE.Group();
    arm.position.set(sx, 1.42, 0);
    const sleeve = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.52, 0.18), navyMat);
    sleeve.position.y = -0.24;
    const glove = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.16, 0.16), gloveMat);
    glove.position.y = -0.56;
    arm.add(sleeve, glove);
    return arm;
  };
  const leftArm = makeArm(-0.39);
  const rightArm = makeArm(0.39);
  group.add(leftArm, rightArm);

  // Handcuff ring (shown only on arresting escort officer)
  const cuffRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.15, 0.03, 8, 16),
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.92, roughness: 0.2 }),
  );
  cuffRing.position.set(-0.56, 1.04, 0.22);
  cuffRing.visible = false;
  group.add(cuffRing);

  return { group, torso, head, leftLeg, rightLeg, leftArm, rightArm, radioLedMat, cuffRing };
}

function buildPoliceHelicopter(): {
  group: THREE.Group;
  mainRotor: THREE.Group;
  tailRotor: THREE.Mesh;
  strobeRed: THREE.Mesh;
  strobeBlue: THREE.Mesh;
  beam: THREE.Mesh;
} {
  const group = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.35, metalness: 0.6 });
  const stripeMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.35 });
  const glassMat = new THREE.MeshStandardMaterial({ color: 0x93c5fd, roughness: 0.15, metalness: 0.45, transparent: true, opacity: 0.8 });
  const rotorMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4, metalness: 0.5 });

  // Hull + cockpit nose
  const hull = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.9, 5.2), bodyMat);
  hull.position.set(0, 0, 0);
  const cockpit = new THREE.Mesh(new THREE.SphereGeometry(1.25, 14, 12), glassMat);
  cockpit.scale.set(1.0, 0.72, 1.25);
  cockpit.position.set(0, 0.1, 2.3);
  const stripe = new THREE.Mesh(new THREE.BoxGeometry(2.68, 0.32, 4.6), stripeMat);
  stripe.position.set(0, -0.25, 0);

  // Tail boom + fin
  const tail = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.65, 5.6), bodyMat);
  tail.position.set(0, 0.25, -5.0);
  const fin = new THREE.Mesh(new THREE.BoxGeometry(0.24, 1.9, 1.1), stripeMat);
  fin.position.set(0, 0.9, -7.6);

  // Landing skids
  const skidL = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.14, 5.4), rotorMat);
  skidL.position.set(-1.35, -1.5, 0.2);
  const skidR = skidL.clone();
  skidR.position.x = 1.35;
  const strutL = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.8, 0.12), rotorMat);
  strutL.position.set(-1.1, -1.1, 1.2);
  const strutR = strutL.clone();
  strutR.position.x = 1.1;

  // Main rotor
  const mainRotor = new THREE.Group();
  mainRotor.position.set(0, 1.25, 0);
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 0.65, 8), rotorMat);
  const blade1 = new THREE.Mesh(new THREE.BoxGeometry(10.6, 0.08, 0.38), rotorMat);
  blade1.position.y = 0.28;
  const blade2 = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.08, 10.6), rotorMat);
  blade2.position.y = 0.28;
  mainRotor.add(mast, blade1, blade2);

  // Tail rotor
  const tailRotor = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.85, 0.22), rotorMat);
  tailRotor.position.set(0.32, 0.85, -7.6);

  // Strobes
  const strobeRed = new THREE.Mesh(
    new THREE.SphereGeometry(0.22, 8, 8),
    new THREE.MeshBasicMaterial({ color: 0xef4444 }),
  );
  strobeRed.position.set(-1.35, 0.9, -0.4);
  const strobeBlue = new THREE.Mesh(
    new THREE.SphereGeometry(0.22, 8, 8),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8 }),
  );
  strobeBlue.position.set(1.35, 0.9, -0.4);

  // Volumetric searchlight cone
  const beam = new THREE.Mesh(
    new THREE.ConeGeometry(8.5, 34, 18, 1, true),
    new THREE.MeshBasicMaterial({
      color: 0xfef9c3,
      transparent: true,
      opacity: 0.12,
      side: THREE.DoubleSide,
      depthWrite: false,
    }),
  );
  beam.position.set(0, -17.5, 3.2);
  beam.rotation.x = 0.2;

  group.add(hull, cockpit, stripe, tail, fin, skidL, skidR, strutL, strutR, mainRotor, tailRotor, strobeRed, strobeBlue, beam);
  return { group, mainRotor, tailRotor, strobeRed, strobeBlue, beam };
}

export function buildPrisonAndAmericaWorld(textures?: ProceduralTextureSet): PrisonAndAmericaHandle {
  const group = new THREE.Group();
  const colliders: BuildingCollider[] = [];
  const texturesToDispose: THREE.Texture[] = [];
  const materialsToDispose: THREE.Material[] = [];

  const trackTex = (t: THREE.Texture) => {
    texturesToDispose.push(t);
    return t;
  };

  // =========================================================================
  // 1. TOSHKENT MARKAZIY QAMOQXONA (PRISON COMPLEX) at (-325, 325)
  // =========================================================================
  const prisonGroup = new THREE.Group();
  prisonGroup.position.set(PRISON_ZONE.x, 0, PRISON_ZONE.z);
  group.add(prisonGroup);

  const concreteMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.88 });
  const darkConcreteMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.82 });
  const barMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.35, metalness: 0.82 });
  const warnMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.5 });

  // Courtyard asphalt floor
  const yard = new THREE.Mesh(
    new THREE.PlaneGeometry(66, 56),
    new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.92 }),
  );
  yard.rotation.x = -Math.PI / 2;
  yard.position.y = 0.04;
  prisonGroup.add(yard);

  // Perimeter security walls (front split for gate)
  const addWall = (lx: number, lz: number, w: number, h: number, d: number, isCollider = true) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), concreteMat);
    m.position.set(lx, h / 2, lz);
    m.castShadow = true;
    m.receiveShadow = true;
    prisonGroup.add(m);
    const wire = new THREE.Mesh(new THREE.BoxGeometry(w + 0.1, 0.35, d + 0.1), barMat);
    wire.position.set(lx, h + 0.3, lz);
    prisonGroup.add(wire);
    if (isCollider) {
      colliders.push({
        minX: PRISON_ZONE.x + lx - w / 2,
        maxX: PRISON_ZONE.x + lx + w / 2,
        minZ: PRISON_ZONE.z + lz - d / 2,
        maxZ: PRISON_ZONE.z + lz + d / 2,
        height: h,
      });
    }
  };
  addWall(0, 26, 66, 6.5, 1.8); // South back wall
  addWall(-32, 0, 1.8, 6.5, 52); // West wall
  addWall(32, 0, 1.8, 6.5, 52); // East wall
  addWall(-20, -26, 24, 6.5, 1.8); // North left wall
  addWall(20, -26, 24, 6.5, 1.8); // North right wall

  // Main Cellblock Building with Helipad roof
  const cellBlockFloor = new THREE.Mesh(
    new THREE.BoxGeometry(44, 0.3, 28),
    darkConcreteMat,
  );
  cellBlockFloor.position.set(0, 0.15, 2);
  prisonGroup.add(cellBlockFloor);

  const cellBlockRoof = new THREE.Mesh(
    new THREE.BoxGeometry(45, 0.8, 29),
    concreteMat,
  );
  cellBlockRoof.position.set(0, 7.2, 2);
  prisonGroup.add(cellBlockRoof);

  // Back wall of cellblock
  const cbBack = new THREE.Mesh(new THREE.BoxGeometry(44, 7, 1.4), darkConcreteMat);
  cbBack.position.set(0, 3.6, 15.6);
  prisonGroup.add(cbBack);

  // Helipad decal on roof
  const heliPad = new THREE.Mesh(
    new THREE.PlaneGeometry(14, 14),
    new THREE.MeshStandardMaterial({ map: trackTex(makeHelipadTexture()), roughness: 0.7 }),
  );
  heliPad.rotation.x = -Math.PI / 2;
  heliPad.position.set(0, 7.64, 2);
  prisonGroup.add(heliPad);

  // Glowing QAMOQXONA signage
  const prisonSign = new THREE.Mesh(
    new THREE.PlaneGeometry(18, 4.6),
    new THREE.MeshStandardMaterial({
      map: trackTex(makeCanvasSign('QAMOQXONA', 'MARKAZIY JAZO MUASSASASI · 24/7', '#0f172a', '#ef4444')),
      emissive: 0x331111,
      emissiveIntensity: 0.45,
      roughness: 0.3,
    }),
  );
  prisonSign.position.set(0, 9.6, -12.6);
  prisonSign.rotation.y = Math.PI;
  prisonGroup.add(prisonSign);

  // 4 Watchtowers with rotating spotlights
  const towerSpots: THREE.Mesh[] = [];
  const towerCoords = [
    [-31, -25],
    [31, -25],
    [-31, 25],
    [31, 25],
  ];
  for (const [tx, tz] of towerCoords) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(4.2, 10.5, 4.2), darkConcreteMat);
    leg.position.set(tx, 5.25, tz);
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(5.8, 3.2, 5.8), concreteMat);
    cabin.position.set(tx, 11.8, tz);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(4.4, 2.2, 4), barMat);
    roof.rotation.y = Math.PI / 4;
    roof.position.set(tx, 14.5, tz);
    const lamp = new THREE.Mesh(
      new THREE.SphereGeometry(0.65, 10, 8),
      new THREE.MeshBasicMaterial({ color: 0xfef08a }),
    );
    lamp.position.set(tx, 10.9, tz > 0 ? tz - 2.6 : tz + 2.6);
    prisonGroup.add(leg, cabin, roof, lamp);
    towerSpots.push(lamp);
  }

  // 6 Barred Cells with animated sliding iron-bar doors
  const cellDoors: THREE.Group[] = [];
  const prisonerNpcs: Array<{ npc: ReturnType<typeof buildHumanoidNpc>; baseX: number; baseZ: number; phase: number }> = [];
  for (let i = 0; i < 6; i++) {
    const isLeft = i < 3;
    const row = i % 3;
    const cx = isLeft ? -14 : 14;
    const cz = -7 + row * 7;

    // Cell divider walls
    const backDivider = new THREE.Mesh(new THREE.BoxGeometry(10, 5.8, 0.5), concreteMat);
    backDivider.position.set(cx, 3.0, cz + 3.4);
    const sideDivider = new THREE.Mesh(new THREE.BoxGeometry(0.5, 5.8, 6.8), concreteMat);
    sideDivider.position.set(isLeft ? cx - 4.8 : cx + 4.8, 3.0, cz);
    prisonGroup.add(backDivider, sideDivider);

    // Bed inside each cell
    const bed = new THREE.Mesh(
      new THREE.BoxGeometry(3.2, 0.7, 1.4),
      new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.7 }),
    );
    bed.position.set(isLeft ? cx - 2.5 : cx + 2.5, 0.65, cz + 1.5);
    prisonGroup.add(bed);

    // Sliding iron bar door
    const door = new THREE.Group();
    door.position.set(isLeft ? cx + 4.6 : cx - 4.6, 0, cz);
    const topBar = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.25, 6.2), barMat);
    topBar.position.y = 5.4;
    const botBar = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.25, 6.2), barMat);
    botBar.position.y = 0.4;
    door.add(topBar, botBar);
    for (let b = -2.4; b <= 2.4; b += 0.8) {
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 5.0, 6), barMat);
      rod.position.set(0, 2.9, b);
      door.add(rod);
    }
    prisonGroup.add(door);
    cellDoors.push(door);

    // Prisoner NPC in 4 of the cells
    if (i !== 0 && i !== 3) {
      const pNpc = buildHumanoidNpc(0xf97316, 0xea580c, null);
      pNpc.group.position.set(cx, 0.28, cz);
      prisonGroup.add(pNpc.group);
      prisonerNpcs.push({ npc: pNpc, baseX: cx, baseZ: cz, phase: i * 1.7 });
    }
  }

  // Daily Meal Cart inside central corridor
  const mealCart = new THREE.Group();
  const cartBody = new THREE.Mesh(
    new THREE.BoxGeometry(2.2, 1.1, 3.6),
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.3, metalness: 0.7 }),
  );
  cartBody.position.y = 0.9;
  const tray1 = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.25, 1.2), warnMat);
  tray1.position.set(0, 1.55, -0.8);
  const tray2 = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.25, 1.2), new THREE.MeshStandardMaterial({ color: 0x22c55e }));
  tray2.position.set(0, 1.55, 0.8);
  mealCart.add(cartBody, tray1, tray2);
  mealCart.position.set(0, 0.28, 2);
  prisonGroup.add(mealCart);

  // 3 Patrolling Guard NPCs in corridors
  const guards: Array<{ npc: ReturnType<typeof buildHumanoidNpc>; x: number; zMin: number; zMax: number; dir: number; phase: number }> = [
    { npc: buildHumanoidNpc(0x1e3a8a, 0x0f172a, 0x1e3a8a, 0xfacc15), x: -5.2, zMin: -10, zMax: 12, dir: 1, phase: 0 },
    { npc: buildHumanoidNpc(0x1e3a8a, 0x0f172a, 0x1e3a8a, 0xfacc15), x: 5.2, zMin: -10, zMax: 12, dir: -1, phase: 2.1 },
    { npc: buildHumanoidNpc(0x1e3a8a, 0x0f172a, 0x1e3a8a, 0x38bdf8), x: 0, zMin: -23, zMax: -14, dir: 1, phase: 4.0 },
  ];
  for (const g of guards) {
    g.npc.group.position.set(g.x, 0.28, g.zMin);
    prisonGroup.add(g.npc.group);
  }

  // 2 Circling Police Helicopters overhead
  const heli1 = buildPoliceHelicopter();
  const heli2 = buildPoliceHelicopter();
  group.add(heli1.group, heli2.group);

  // =========================================================================
  // 2. YPX INTERSECTION CHECKPOINTS, COBALT PATROL CARS & 3D ROAD BARRIERS
  // =========================================================================
  const ypxBarrierArms: THREE.Mesh[] = [];
  const ypxOfficers: PoliceOfficerRig[] = [];
  const ypxCobaltCars: Array<{ redMat?: THREE.MeshStandardMaterial; blueMat?: THREE.MeshStandardMaterial; dispose: () => void }> = [];
  const stripeBarrierMat = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.45 });
  const coneMat = new THREE.MeshStandardMaterial({ color: 0xf97316, emissive: 0x7c2d12, emissiveIntensity: 0.25, roughness: 0.4 });
  const ypxSignTex = trackTex(makeCanvasSign('YPX', 'TO‘XTA · NAZORAT', '#0f172a', '#facc15'));

  YPX_INTERSECTION_POSTS.forEach((post, postIdx) => {
    const pg = new THREE.Group();
    pg.position.set(post.x, 0, post.z);
    pg.rotation.y = post.rotY;

    // Guard booth pedestal + barrier base
    const base = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.1, 1.2), darkConcreteMat);
    base.position.set(0, 0.55, 0);
    const arm = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.24, 0.24), stripeBarrierMat);
    arm.position.set(2.3, 1.25, 0);
    ypxBarrierArms.push(arm);

    const signPost = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 3.6, 8), barMat);
    signPost.position.set(-0.8, 1.8, 0);
    const signBoard = new THREE.Mesh(
      new THREE.PlaneGeometry(2.6, 1.0),
      new THREE.MeshBasicMaterial({ map: ypxSignTex, side: THREE.DoubleSide }),
    );
    signBoard.position.set(-0.8, 3.4, 0);

    // 3 Blinking traffic cones
    for (let c = 0; c < 3; c++) {
      const cone = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.85, 10), coneMat);
      cone.position.set(1.2 + c * 1.4, 0.42, -1.1);
      pg.add(cone);
    }

    // High-detail YPX Police Officer NPC matching attached uniform PNGs!
    const officer = buildPoliceOfficerRig(postIdx % 2 === 1);
    officer.group.position.set(-1.9, 0, 1.2);
    // Give intersection officer a striped traffic baton in right hand
    const baton = new THREE.Mesh(
      new THREE.CylinderGeometry(0.032, 0.032, 0.52, 8),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc, emissive: 0xef4444, emissiveIntensity: 0.35 }),
    );
    baton.position.set(0, -0.78, 0.14);
    baton.rotation.x = Math.PI / 2.2;
    officer.rightArm.add(baton);
    ypxOfficers.push(officer);

    pg.add(base, arm, signPost, signBoard, officer.group);

    // Parked YPX Chevrolet Cobalt patrol car at every checkpoint!
    if (textures && postIdx < 4) {
      const cobaltRig = buildCobaltPoliceVehicle(textures);
      cobaltRig.root.position.set(-4.6, 0, -2.6);
      cobaltRig.root.rotation.y = Math.PI / 2;
      pg.add(cobaltRig.root);
      ypxCobaltCars.push({
        redMat: cobaltRig.policeRedMat,
        blueMat: cobaltRig.policeBlueMat,
        dispose: cobaltRig.dispose,
      });
    }

    group.add(pg);
  });

  // =========================================================================
  // 3. AMERICAN METROPOLIS DISTRICT (AMERIKA · NYU-YORK) at (1800, 1080)
  // =========================================================================
  const usGroup = new THREE.Group();
  usGroup.position.set(AMERIKA_CENTER.x, 0, AMERIKA_CENTER.z);
  group.add(usGroup);

  // Connecting boulevard road from Farg‘ona (z=0..1080 at x=1800)
  const usConnector = new THREE.Mesh(
    new THREE.PlaneGeometry(20, 1100),
    new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.9 }),
  );
  usConnector.rotation.x = -Math.PI / 2;
  usConnector.position.set(1800, 0.05, 540);
  group.add(usConnector);

  // Main city asphalt plate
  const usGround = new THREE.Mesh(
    new THREE.PlaneGeometry(540, 500),
    new THREE.MeshStandardMaterial({ color: 0x2a3342, roughness: 0.94 }),
  );
  usGround.rotation.x = -Math.PI / 2;
  usGround.position.y = 0.04;
  usGroup.add(usGround);

  // Animated Broadway / Times Square Skyscrapers
  const billboardMats: THREE.MeshBasicMaterial[] = [];
  const beacons: THREE.Mesh[] = [];
  const glassTexCyan = trackTex(makeSkyscraperWindowTex('#bae6fd', '#0c2340'));
  const glassTexGold = trackTex(makeSkyscraperWindowTex('#fde68a', '#1f2937'));
  const glassTexViolet = trackTex(makeSkyscraperWindowTex('#e9d5ff', '#1e1b4b'));
  const towerTexList = [glassTexCyan, glassTexGold, glassTexViolet];

  const towerSpotsUs = [
    [-95, -90, 28, 28, 128],
    [-45, -110, 32, 26, 165],
    [45, -110, 30, 30, 148],
    [95, -85, 26, 26, 115],
    [-125, -20, 24, 30, 98],
    [125, -15, 28, 28, 122],
    [-95, 55, 28, 24, 92],
    [95, 60, 26, 28, 108],
    [-45, -45, 26, 24, 142],
    [45, -45, 24, 24, 136],
  ];
  towerSpotsUs.forEach(([tx, tz, w, d, h], idx) => {
    const tMat = new THREE.MeshStandardMaterial({
      map: towerTexList[idx % towerTexList.length],
      roughness: 0.25,
      metalness: 0.65,
      emissive: 0x0f172a,
      emissiveIntensity: 0.25,
    });
    const base = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), tMat);
    base.position.set(tx, h / 2, tz);
    usGroup.add(base);

    // Empire-style setback crown & glowing spire
    const crown = new THREE.Mesh(new THREE.BoxGeometry(w * 0.62, h * 0.16, d * 0.62), darkConcreteMat);
    crown.position.set(tx, h + h * 0.08, tz);
    const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 1.4, 22, 8), barMat);
    spire.position.set(tx, h + h * 0.16 + 11, tz);
    const beacon = new THREE.Mesh(
      new THREE.SphereGeometry(1.1, 8, 8),
      new THREE.MeshBasicMaterial({ color: idx % 2 === 0 ? 0xef4444 : 0x38bdf8 }),
    );
    beacon.position.set(tx, h + h * 0.16 + 22, tz);
    usGroup.add(crown, spire, beacon);
    beacons.push(beacon);

    // Animated Broadway neon billboards on front towers
    if (idx < 4) {
      const bMat = new THREE.MeshBasicMaterial({
        map: trackTex(
          makeCanvasSign(
            idx === 0 ? 'BROADWAY' : idx === 1 ? 'NEW YORK' : idx === 2 ? 'TIMES SQ' : 'EMPIRE',
            idx % 2 === 0 ? '★ AMERICA METROPOLIS ★' : 'OPEN 24/7 · NEON CITY',
            idx % 2 === 0 ? '#1d1035' : '#0b1933',
            idx === 0 ? '#f43f5e' : idx === 1 ? '#facc15' : idx === 2 ? '#38bdf8' : '#a855f7',
          ),
        ),
      });
      const board = new THREE.Mesh(new THREE.PlaneGeometry(18, 6.2), bMat);
      board.position.set(tx, 24 + idx * 4, tz + d / 2 + 0.35);
      usGroup.add(board);
      billboardMats.push(bMat);
    }

    colliders.push({
      minX: AMERIKA_CENTER.x + tx - w / 2,
      maxX: AMERIKA_CENTER.x + tx + w / 2,
      minZ: AMERIKA_CENTER.z + tz - d / 2,
      maxZ: AMERIKA_CENTER.z + tz + d / 2,
      height: h,
    });
  });

  // Liberty Monument Plaza at center of America district
  const libertyPedestal = new THREE.Mesh(new THREE.BoxGeometry(10, 12, 10), concreteMat);
  libertyPedestal.position.set(0, 6, 0);
  const libertyBody = new THREE.Mesh(
    new THREE.ConeGeometry(3.8, 16, 8),
    new THREE.MeshStandardMaterial({ color: 0x5eead4, roughness: 0.42, metalness: 0.3 }),
  );
  libertyBody.position.set(0, 20, 0);
  const libertyTorch = new THREE.Mesh(
    new THREE.SphereGeometry(1.4, 12, 10),
    new THREE.MeshBasicMaterial({ color: 0xfde047 }),
  );
  libertyTorch.position.set(2.4, 29.5, 0);
  usGroup.add(libertyPedestal, libertyBody, libertyTorch);

  // American Suburban Houses (clapboard siding, porches, glowing windows, lanterns, chimney smoke, white picket fences, waving flags)
  const usFlags: THREE.Mesh[] = [];
  const houseWindows: THREE.MeshBasicMaterial[] = [];
  const houseSmoke: Array<{ mesh: THREE.Mesh; baseX: number; baseZ: number; phase: number }> = [];
  const houseSmokeMat = new THREE.MeshBasicMaterial({
    color: 0xe2e8f0,
    transparent: true,
    opacity: 0.42,
    depthWrite: false,
  });
  materialsToDispose.push(houseSmokeMat);
  const houseColors = [0x3b82f6, 0x10b981, 0xfef3c7, 0xef4444, 0x8b5cf6, 0xf59e0b, 0x0ea5e9, 0xe2e8f0];
  for (let i = 0; i < 8; i++) {
    const col = i % 4;
    const row = Math.floor(i / 4);
    const hx = -165 + col * 110;
    const hz = 128 + row * 68;
    const hg = new THREE.Group();
    hg.position.set(hx, 0, hz);

    const lawn = new THREE.Mesh(
      new THREE.PlaneGeometry(34, 28),
      new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.92 }),
    );
    lawn.rotation.x = -Math.PI / 2;
    lawn.position.y = 0.06;
    hg.add(lawn);

    const body = new THREE.Mesh(
      new THREE.BoxGeometry(16, 7.6, 12),
      new THREE.MeshStandardMaterial({ color: houseColors[i], roughness: 0.72 }),
    );
    body.position.set(0, 3.8, 0);
    const roof = new THREE.Mesh(
      new THREE.ConeGeometry(12.2, 5.2, 4),
      new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.85 }),
    );
    roof.rotation.y = Math.PI / 4;
    roof.position.set(0, 10.2, 0);

    // Warm animated front windows & porch lanterns
    const winMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
    houseWindows.push(winMat);
    materialsToDispose.push(winMat);
    for (const wx of [-4.6, 4.6]) {
      const win = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.2), winMat);
      win.position.set(wx, 4.2, 6.08);
      const lantern = new THREE.Mesh(new THREE.SphereGeometry(0.32, 8, 6), winMat);
      lantern.position.set(wx * 0.48, 3.2, 6.45);
      hg.add(win, lantern);
    }

    // Brick chimney + rising animated smoke puffs
    const chimney = new THREE.Mesh(
      new THREE.BoxGeometry(1.5, 3.4, 1.5),
      new THREE.MeshStandardMaterial({ color: 0x7c2d12, roughness: 0.88 }),
    );
    chimney.position.set(4.2, 10.4, -2.0);
    hg.add(chimney);
    for (let si = 0; si < 2; si++) {
      const sp = new THREE.Mesh(new THREE.SphereGeometry(0.62, 7, 6), houseSmokeMat);
      sp.position.set(4.2, 12.6, -2.0);
      hg.add(sp);
      houseSmoke.push({ mesh: sp, baseX: 4.2, baseZ: -2.0, phase: (i * 0.19 + si * 0.5) % 1 });
    }

    // Classic American front porch
    const porch = new THREE.Mesh(new THREE.BoxGeometry(12, 0.5, 4.2), new THREE.MeshStandardMaterial({ color: 0xf8fafc }));
    porch.position.set(0, 0.4, 7.5);
    hg.add(body, roof, porch);

    // White picket fence
    const fence = new THREE.Mesh(
      new THREE.BoxGeometry(30, 1.3, 0.25),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.5 }),
    );
    fence.position.set(0, 0.65, 13.2);
    hg.add(fence);

    // Waving flagpole
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 9, 6), barMat);
    pole.position.set(11, 4.5, 10);
    const flag = new THREE.Mesh(
      new THREE.BoxGeometry(3.2, 1.8, 0.08),
      new THREE.MeshStandardMaterial({ color: i % 2 === 0 ? 0xef4444 : 0x3b82f6 }),
    );
    flag.position.set(12.6, 8.0, 10);
    hg.add(pole, flag);
    usFlags.push(flag);

    usGroup.add(hg);
  }

  // =========================================================================
  // 4. CARTOON NPC KNOCKDOWN & ARRIVING DOCTOR EFFECT POOL
  // =========================================================================
  const knockdownGroup = new THREE.Group();
  knockdownGroup.visible = false;
  const fallenNpc = buildHumanoidNpc(0x38bdf8, 0x1e293b, null);
  const doctorNpc = buildHumanoidNpc(0xf8fafc, 0x0ea5e9, 0xf8fafc, 0xef4444);
  // White medkit bag with bright red cross in doctor's right hand
  const medkit = new THREE.Mesh(
    new THREE.BoxGeometry(0.42, 0.3, 0.22),
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35 }),
  );
  medkit.position.set(0, -0.52, 0.12);
  const medCrossH = new THREE.Mesh(
    new THREE.BoxGeometry(0.22, 0.06, 0.25),
    new THREE.MeshBasicMaterial({ color: 0xef4444 }),
  );
  const medCrossV = new THREE.Mesh(
    new THREE.BoxGeometry(0.06, 0.22, 0.25),
    new THREE.MeshBasicMaterial({ color: 0xef4444 }),
  );
  medkit.add(medCrossH, medCrossV);
  doctorNpc.rightArm.add(medkit);
  const healRing = new THREE.Mesh(
    new THREE.RingGeometry(0.85, 1.25, 22),
    new THREE.MeshBasicMaterial({ color: 0x34d399, transparent: true, opacity: 0.72, side: THREE.DoubleSide }),
  );
  healRing.rotation.x = -Math.PI / 2;
  healRing.position.y = 0.08;
  knockdownGroup.add(healRing);
  const sparkleMat = new THREE.MeshBasicMaterial({ color: 0xfde047 });
  const healPlusMat = new THREE.MeshBasicMaterial({ color: 0x22c55e });
  const sparkles: THREE.Mesh[] = [];
  for (let i = 0; i < 8; i++) {
    const sp = new THREE.Mesh(new THREE.OctahedronGeometry(0.26), i % 2 === 0 ? sparkleMat : healPlusMat);
    sparkles.push(sp);
    knockdownGroup.add(sp);
  }
  knockdownGroup.add(fallenNpc.group, doctorNpc.group);
  group.add(knockdownGroup);
  let knockdownTimer = 0;

  return {
    group,
    colliders,
    triggerNpcKnockdown: (x: number, z: number) => {
      knockdownGroup.position.set(x, 0, z);
      knockdownGroup.visible = true;
      knockdownTimer = 5.5;
      fallenNpc.group.rotation.set(0, 0, 0);
      fallenNpc.group.position.set(0, 0, 0);
      doctorNpc.group.position.set(7.5, 0, 0);
    },
    update: (dt, elapsed, timeOfDay, activeCellIndex, cellDoorOpen, escapeAlert) => {
      const isNight = timeOfDay === 'night';

      // Sliding prison cell doors
      cellDoors.forEach((door, i) => {
        const shouldOpen = i === activeCellIndex && cellDoorOpen;
        const targetZ = (-7 + (i % 3) * 7) + (shouldOpen ? -4.8 : 0);
        door.position.z = THREE.MathUtils.lerp(door.position.z, targetZ, Math.min(1, dt * 4.5));
      });

      // Patrolling Prison Guards (sprint faster on escapeAlert!)
      const guardSpeed = escapeAlert ? 6.2 : 2.1;
      for (const g of guards) {
        g.npc.group.position.z += g.dir * guardSpeed * dt;
        if (g.npc.group.position.z > g.zMax) g.dir = -1;
        if (g.npc.group.position.z < g.zMin) g.dir = 1;
        g.npc.group.rotation.y = g.dir > 0 ? 0 : Math.PI;
        const swing = Math.sin(elapsed * (escapeAlert ? 12 : 4.5) + g.phase) * (escapeAlert ? 0.85 : 0.42);
        g.npc.leftLeg.rotation.x = swing;
        g.npc.rightLeg.rotation.x = -swing;
        g.npc.leftArm.rotation.x = -swing * 0.7;
        g.npc.rightArm.rotation.x = swing * 0.7;
      }

      // Prisoner pacing animations
      for (const p of prisonerNpcs) {
        p.npc.group.position.x = p.baseX + Math.sin(elapsed * 0.8 + p.phase) * 1.4;
        p.npc.group.rotation.y = Math.cos(elapsed * 0.8 + p.phase) > 0 ? Math.PI / 2 : -Math.PI / 2;
        const w = Math.sin(elapsed * 3.4 + p.phase) * 0.35;
        p.npc.leftLeg.rotation.x = w;
        p.npc.rightLeg.rotation.x = -w;
      }

      // Watchtower spotlights pulse
      towerSpots.forEach((spot, i) => {
        spot.scale.setScalar(isNight ? 1.25 + Math.sin(elapsed * 3 + i) * 0.25 : 0.8);
      });

      // Circling Police Helicopters overhead
      const r1 = 44;
      const a1 = elapsed * 0.42;
      heli1.group.position.set(
        PRISON_ZONE.x + Math.cos(a1) * r1,
        36 + Math.sin(elapsed * 1.2) * 2.5,
        PRISON_ZONE.z + Math.sin(a1) * r1,
      );
      heli1.group.rotation.y = -a1 + Math.PI;
      heli1.mainRotor.rotation.y = elapsed * 26;
      heli1.tailRotor.rotation.x = elapsed * 32;
      heli1.strobeRed.visible = Math.sin(elapsed * 12) > 0;
      heli1.strobeBlue.visible = Math.sin(elapsed * 12) <= 0;
      heli1.beam.visible = isNight || escapeAlert;

      const r2 = 62;
      const a2 = -elapsed * 0.28 + 2.4;
      heli2.group.position.set(
        PRISON_ZONE.x + Math.cos(a2) * r2,
        44 + Math.cos(elapsed * 0.9) * 3,
        PRISON_ZONE.z + Math.sin(a2) * r2,
      );
      heli2.group.rotation.y = -a2;
      heli2.mainRotor.rotation.y = elapsed * 24;
      heli2.tailRotor.rotation.x = elapsed * 30;
      heli2.strobeRed.visible = Math.sin(elapsed * 10 + 1) > 0;
      heli2.strobeBlue.visible = Math.sin(elapsed * 10 + 1) <= 0;
      heli2.beam.visible = isNight || escapeAlert;

      // YPX Barrier arms, realistic YPX officers breathing/waving/scanning & Cobalt LED strobe!
      ypxBarrierArms.forEach((arm, idx) => {
        arm.rotation.z = Math.sin(elapsed * 0.65 + idx) > 0.72 ? 0.35 : 0;
      });
      ypxOfficers.forEach((off, idx) => {
        off.rightArm.rotation.z = 0.72 + Math.sin(elapsed * 3.8 + idx) * 0.48;
        off.rightArm.rotation.x = -0.35 + Math.cos(elapsed * 2.2 + idx) * 0.22;
        off.leftArm.rotation.x = Math.sin(elapsed * 1.3 + idx) * 0.1;
        off.torso.position.y = 1.12 + Math.sin(elapsed * 2.1 + idx) * 0.018;
        off.head.rotation.y = Math.sin(elapsed * 0.95 + idx * 1.4) * 0.42;
        const ledOn = Math.sin(elapsed * 5.2 + idx) > 0.2;
        off.radioLedMat.color.setHex(ledOn ? 0x22c55e : 0x052e16);
      });
      const ypxFlash = Math.sin(elapsed * 9.5) > 0;
      ypxCobaltCars.forEach((cc) => {
        if (cc.redMat && cc.blueMat) {
          cc.redMat.emissiveIntensity = ypxFlash ? 3.2 : 0.28;
          cc.blueMat.emissiveIntensity = ypxFlash ? 0.28 : 3.2;
        }
      });

      // American Metropolis pulsing beacons, billboards, waving flags
      beacons.forEach((b, i) => {
        b.visible = Math.sin(elapsed * 4.5 + i * 1.1) > -0.2;
      });
      billboardMats.forEach((m, i) => {
        const pulse = 0.88 + Math.sin(elapsed * 2.5 + i * 1.4) * 0.12;
        m.color.setScalar(pulse);
      });
      usFlags.forEach((f, i) => {
        f.rotation.y = Math.sin(elapsed * 3.8 + i) * 0.28;
      });
      houseWindows.forEach((wm, i) => {
        const glow = isNight ? 0.92 + Math.sin(elapsed * 2.1 + i * 1.7) * 0.08 : 0.72 + Math.sin(elapsed * 1.1 + i) * 0.08;
        wm.color.setRGB(glow, glow * 0.94, glow * (isNight ? 0.55 : 0.85));
      });
      houseSmoke.forEach((hs) => {
        hs.phase = (hs.phase + dt * 0.24) % 1;
        hs.mesh.position.set(
          hs.baseX + Math.sin(elapsed * 1.4 + hs.phase * 6) * 0.65 + hs.phase * 1.6,
          12.4 + hs.phase * 6.5,
          hs.baseZ + Math.cos(elapsed * 1.2 + hs.phase * 4) * 0.45,
        );
        hs.mesh.scale.setScalar(0.55 + hs.phase * 1.85);
      });

      // Stylized bloodless cartoon NPC knockdown + Doctor arrival with medkit tending & heal aura
      if (knockdownTimer > 0) {
        knockdownTimer -= dt;
        const p = Math.min(1, (5.5 - knockdownTimer) / 0.8);
        fallenNpc.group.rotation.x = THREE.MathUtils.lerp(0, Math.PI / 2, p);
        fallenNpc.group.position.y = Math.sin(p * Math.PI) * 0.5;
        fallenNpc.group.scale.setScalar(knockdownTimer < 1 ? Math.max(0.01, knockdownTimer) : 1);

        // Doctor runs in smoothly toward fallen NPC, then kneels & tends them
        const arrived = doctorNpc.group.position.x <= 1.38;
        if (!arrived) {
          doctorNpc.group.position.x = Math.max(1.32, doctorNpc.group.position.x - dt * 4.2);
          const ds = Math.sin(elapsed * 9) * 0.55;
          doctorNpc.leftLeg.rotation.x = ds;
          doctorNpc.rightLeg.rotation.x = -ds;
          doctorNpc.leftArm.rotation.x = -ds * 0.6;
          doctorNpc.rightArm.rotation.x = ds * 0.4;
          doctorNpc.group.position.y = 0;
        } else {
          doctorNpc.leftLeg.rotation.x = -0.45;
          doctorNpc.rightLeg.rotation.x = -0.45;
          doctorNpc.leftArm.rotation.x = -0.95 + Math.sin(elapsed * 8) * 0.25;
          doctorNpc.rightArm.rotation.x = -0.75 + Math.cos(elapsed * 8) * 0.2;
          doctorNpc.group.position.y = -0.22 + Math.sin(elapsed * 5) * 0.04;
        }
        doctorNpc.group.rotation.y = -Math.PI / 2;
        healRing.scale.setScalar(0.92 + Math.sin(elapsed * 6) * 0.14);

        // Rotating cartoon sparkle & green healing particles rising above fallen NPC
        sparkles.forEach((sp, i) => {
          const sa = elapsed * 5 + (i / sparkles.length) * Math.PI * 2;
          const ry = 0.8 + ((elapsed * 1.6 + i * 0.25) % 1.4);
          sp.position.set(Math.cos(sa) * 1.25, ry, Math.sin(sa) * 1.25);
          sp.rotation.y = elapsed * 4;
        });

        if (knockdownTimer <= 0) {
          knockdownGroup.visible = false;
        }
      }
    },
    dispose: () => {
      ypxCobaltCars.forEach((cc) => cc.dispose());
      texturesToDispose.forEach((t) => t.dispose());
      materialsToDispose.forEach((m) => m.dispose());
    },
  };
}

import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { CAR_MAP, PAINT_MAP } from './data';
import type { ProceduralTextureSet } from './textures';
import type { CarId, CarPaintId, CarVisualTuning } from './types';

export interface VehicleRig {
  root: THREE.Group;
  bodyGroup: THREE.Group;
  wheels: THREE.Object3D[];
  frontSteerPivots: THREE.Object3D[];
  headlightMats: THREE.MeshStandardMaterial[];
  taillightMats: THREE.MeshStandardMaterial[];
  leftSignalMat?: THREE.MeshStandardMaterial;
  rightSignalMat?: THREE.MeshStandardMaterial;
  headlightBeamMats?: THREE.MeshBasicMaterial[];
  exhaustGlowMats?: THREE.MeshBasicMaterial[];
  exhaustFlameMeshes?: THREE.Mesh[];
  frontWipers?: THREE.Object3D[];
  underglowMat?: THREE.MeshBasicMaterial;
  taxiLampMat?: THREE.MeshStandardMaterial;
  taxiHaloMat?: THREE.MeshBasicMaterial;
  policeRedMat?: THREE.MeshStandardMaterial;
  policeBlueMat?: THREE.MeshStandardMaterial;
  paintMat: THREE.MeshPhysicalMaterial;
  // Interactive hinged parts & 3D salon interior
  leftDoorPivot?: THREE.Group;
  rightDoorPivot?: THREE.Group;
  leftWindowMesh?: THREE.Mesh;
  rightWindowMesh?: THREE.Mesh;
  hoodPivot?: THREE.Group;
  trunkPivot?: THREE.Group;
  steeringWheel?: THREE.Object3D;
  gearShifter?: THREE.Object3D;
  cabinLightMat?: THREE.MeshStandardMaterial;
  upgradeRing?: THREE.Mesh;
  upgradeRingMat?: THREE.MeshBasicMaterial;
  brakeGlowMats?: THREE.MeshStandardMaterial[];
  salonEyeY?: number;
  salonEyeZ?: number;
  turretPivot?: THREE.Group;
  antennas?: THREE.Object3D[];
  enginePistons?: THREE.Object3D[];
  engineGears?: THREE.Object3D[];
  applyVisualTuning?: (tuning: CarVisualTuning) => void;
  dispose: () => void;
}

// Shared reusable wheel geometry (tread + rounded sidewall torus + 5-spoke alloy + brake disc)
const tireTreadGeo = new THREE.CylinderGeometry(0.32, 0.32, 0.21, 24);
tireTreadGeo.rotateZ(Math.PI / 2);
const tireWallGeo = new THREE.TorusGeometry(0.245, 0.075, 12, 24);
tireWallGeo.rotateY(Math.PI / 2);
const alloyBarrelGeo = new THREE.CylinderGeometry(0.205, 0.205, 0.222, 20);
alloyBarrelGeo.rotateZ(Math.PI / 2);
const alloyHubGeo = new THREE.CylinderGeometry(0.064, 0.064, 0.244, 14);
alloyHubGeo.rotateZ(Math.PI / 2);
const alloySpokeGeo = new THREE.CapsuleGeometry(0.019, 0.31, 4, 8);
const alloyLipGeo = new THREE.TorusGeometry(0.205, 0.016, 8, 24);
alloyLipGeo.rotateY(Math.PI / 2);
const brakeDiscGeo = new THREE.CylinderGeometry(0.16, 0.16, 0.12, 16);
brakeDiscGeo.rotateZ(Math.PI / 2);

const tireMat = new THREE.MeshStandardMaterial({
  color: 0x171a1f,
  roughness: 0.9,
  metalness: 0.04,
});
const alloySilverMat = new THREE.MeshStandardMaterial({
  color: 0xe2e8f0,
  roughness: 0.18,
  metalness: 0.9,
});
const alloyDarkMat = new THREE.MeshStandardMaterial({
  color: 0x262d38,
  roughness: 0.22,
  metalness: 0.88,
});
const brakeDiscMat = new THREE.MeshStandardMaterial({
  color: 0x8b95a5,
  roughness: 0.3,
  metalness: 0.85,
});
const caliperRedMat = new THREE.MeshStandardMaterial({
  color: 0xdc2626,
  roughness: 0.32,
  metalness: 0.35,
});
const trimBlackMat = new THREE.MeshStandardMaterial({
  color: 0x141820,
  roughness: 0.68,
  metalness: 0.18,
});
const wheelWellMat = new THREE.MeshStandardMaterial({
  color: 0x090c11,
  roughness: 0.95,
  metalness: 0.0,
});
const chromeMat = new THREE.MeshStandardMaterial({
  color: 0xf8fafc,
  roughness: 0.12,
  metalness: 0.96,
});
const bowtieGoldMat = new THREE.MeshStandardMaterial({
  color: 0xeab308,
  roughness: 0.2,
  metalness: 0.88,
});
const amberSignalMat = new THREE.MeshStandardMaterial({
  color: 0xf59e0b,
  emissive: 0xd97706,
  emissiveIntensity: 0.45,
  roughness: 0.2,
  metalness: 0.1,
});
// Realistic reflective translucent auto glass — reveals 3D cabin interior clearly!
const glassMat = new THREE.MeshPhysicalMaterial({
  color: 0x1e354d,
  roughness: 0.08,
  metalness: 0.14,
  transparent: true,
  opacity: 0.44,
  clearcoat: 1.0,
  clearcoatRoughness: 0.05,
  envMapIntensity: 0.85,
  depthWrite: false,
});

interface SilhouetteParams {
  bodyLen: number;
  bodyWid: number;
  beltH: number;
  hoodLen: number;
  trunkLen: number;
  cabinH: number;
  frontSlope: number;
  rearSlope: number;
  noseRound: number;
  groundClear: number;
  wheelRadius: number;
  wheelBaseHalf: number;
  trackHalf: number;
  isHatchback?: boolean;
  isSuv?: boolean;
  isDamas?: boolean;
  isPremium?: boolean;
  hasSpoiler?: boolean;
  hasRoofRails?: boolean;
  darkRims?: boolean;
  redCalipers?: boolean;
  brandEmblem?:
    | 'chevy'
    | 'daewoo'
    | 'kia'
    | 'mercedes'
    | 'mini'
    | 'dodge'
    | 'porsche'
    | 'nissan'
    | 'bugatti'
    | 'toyota'
    | 'ford'
    | 'bmw'
    | 'tesla';
  underglowColor?: number;
}

function getSilhouette(carId: CarId | 'damas'): SilhouetteParams {
  switch (carId) {
    case 'matiz':
      return {
        bodyLen: 3.56,
        bodyWid: 1.64,
        beltH: 0.56,
        hoodLen: 0.72,
        trunkLen: 0.22,
        cabinH: 0.68,
        frontSlope: 0.56,
        rearSlope: 0.22,
        noseRound: 0.28,
        groundClear: 0.22,
        wheelRadius: 0.28,
        wheelBaseHalf: 1.15,
        trackHalf: 0.78,
        isHatchback: true,
        hasRoofRails: true,
        brandEmblem: 'daewoo',
      };
    case 'spark':
      return {
        bodyLen: 3.76,
        bodyWid: 1.72,
        beltH: 0.58,
        hoodLen: 0.82,
        trunkLen: 0.24,
        cabinH: 0.63,
        frontSlope: 0.64,
        rearSlope: 0.24,
        noseRound: 0.2,
        groundClear: 0.23,
        wheelRadius: 0.3,
        wheelBaseHalf: 1.21,
        trackHalf: 0.81,
        isHatchback: true,
        hasSpoiler: true,
        hasRoofRails: true,
        brandEmblem: 'chevy',
      };
    case 'nexia2':
      return {
        bodyLen: 4.44,
        bodyWid: 1.78,
        beltH: 0.54,
        hoodLen: 1.04,
        trunkLen: 0.74,
        cabinH: 0.54,
        frontSlope: 0.62,
        rearSlope: 0.56,
        noseRound: 0.18,
        groundClear: 0.23,
        wheelRadius: 0.31,
        wheelBaseHalf: 1.37,
        trackHalf: 0.84,
        brandEmblem: 'daewoo',
      };
    case 'cobalt':
      return {
        bodyLen: 4.54,
        bodyWid: 1.84,
        beltH: 0.59,
        hoodLen: 1.04,
        trunkLen: 0.78,
        cabinH: 0.57,
        frontSlope: 0.64,
        rearSlope: 0.56,
        noseRound: 0.2,
        groundClear: 0.25,
        wheelRadius: 0.32,
        wheelBaseHalf: 1.43,
        trackHalf: 0.87,
        brandEmblem: 'chevy',
      };
    case 'gentra':
      return {
        bodyLen: 4.62,
        bodyWid: 1.85,
        beltH: 0.56,
        hoodLen: 1.1,
        trunkLen: 0.76,
        cabinH: 0.54,
        frontSlope: 0.66,
        rearSlope: 0.58,
        noseRound: 0.19,
        groundClear: 0.22,
        wheelRadius: 0.32,
        wheelBaseHalf: 1.46,
        trackHalf: 0.88,
        brandEmblem: 'chevy',
      };
    case 'tracker':
      return {
        bodyLen: 4.52,
        bodyWid: 1.94,
        beltH: 0.68,
        hoodLen: 1.02,
        trunkLen: 0.28,
        cabinH: 0.64,
        frontSlope: 0.6,
        rearSlope: 0.34,
        noseRound: 0.18,
        groundClear: 0.31,
        wheelRadius: 0.36,
        wheelBaseHalf: 1.43,
        trackHalf: 0.92,
        isSuv: true,
        isHatchback: true,
        hasRoofRails: true,
        darkRims: true,
        brandEmblem: 'chevy',
      };
    case 'malibu2':
      return {
        bodyLen: 4.98,
        bodyWid: 1.96,
        beltH: 0.54,
        hoodLen: 1.24,
        trunkLen: 0.66,
        cabinH: 0.49,
        frontSlope: 0.76,
        rearSlope: 0.82,
        noseRound: 0.19,
        groundClear: 0.21,
        wheelRadius: 0.34,
        wheelBaseHalf: 1.59,
        trackHalf: 0.93,
        isPremium: true,
        redCalipers: true,
        brandEmblem: 'chevy',
        underglowColor: 0x38bdf8,
      };
    case 'kiak5':
      return {
        bodyLen: 4.98,
        bodyWid: 1.96,
        beltH: 0.52,
        hoodLen: 1.22,
        trunkLen: 0.62,
        cabinH: 0.48,
        frontSlope: 0.78,
        rearSlope: 0.86,
        noseRound: 0.16,
        groundClear: 0.19,
        wheelRadius: 0.34,
        wheelBaseHalf: 1.62,
        trackHalf: 0.93,
        isPremium: true,
        hasSpoiler: true,
        darkRims: true,
        redCalipers: true,
        brandEmblem: 'kia',
        underglowColor: 0xf43f5e,
      };
    case 'gelik':
      return {
        bodyLen: 4.88,
        bodyWid: 2.04,
        beltH: 0.78,
        hoodLen: 1.24,
        trunkLen: 0.12,
        cabinH: 0.84,
        frontSlope: 0.18,
        rearSlope: 0.08,
        noseRound: 0.08,
        groundClear: 0.34,
        wheelRadius: 0.39,
        wheelBaseHalf: 1.5,
        trackHalf: 0.97,
        isSuv: true,
        isHatchback: true,
        isPremium: true,
        darkRims: true,
        redCalipers: true,
        brandEmblem: 'mercedes',
        underglowColor: 0xfacc15,
      };
    case 'mini_cooper':
      return {
        bodyLen: 3.92,
        bodyWid: 1.84,
        beltH: 0.59,
        hoodLen: 0.9,
        trunkLen: 0.22,
        cabinH: 0.62,
        frontSlope: 0.42,
        rearSlope: 0.22,
        noseRound: 0.24,
        groundClear: 0.2,
        wheelRadius: 0.31,
        wheelBaseHalf: 1.32,
        trackHalf: 0.87,
        isHatchback: true,
        isPremium: true,
        hasSpoiler: true,
        brandEmblem: 'mini',
        underglowColor: 0xa855f7,
      };
    case 'charger_srt':
      return {
        bodyLen: 5.06,
        bodyWid: 2.0,
        beltH: 0.56,
        hoodLen: 1.32,
        trunkLen: 0.72,
        cabinH: 0.48,
        frontSlope: 0.72,
        rearSlope: 0.84,
        noseRound: 0.14,
        groundClear: 0.17,
        wheelRadius: 0.34,
        wheelBaseHalf: 1.62,
        trackHalf: 0.95,
        isPremium: true,
        hasSpoiler: true,
        darkRims: true,
        redCalipers: true,
        brandEmblem: 'dodge',
        underglowColor: 0x22c55e,
      };
    case 'porsche_911':
      return {
        bodyLen: 4.56,
        bodyWid: 1.98,
        beltH: 0.5,
        hoodLen: 1.18,
        trunkLen: 0.64,
        cabinH: 0.44,
        frontSlope: 0.74,
        rearSlope: 0.92,
        noseRound: 0.28,
        groundClear: 0.15,
        wheelRadius: 0.33,
        wheelBaseHalf: 1.44,
        trackHalf: 0.94,
        isPremium: true,
        redCalipers: true,
        brandEmblem: 'porsche',
        underglowColor: 0xf59e0b,
      };
    case 'gtr_r35':
      return {
        bodyLen: 4.76,
        bodyWid: 2.08,
        beltH: 0.52,
        hoodLen: 1.24,
        trunkLen: 0.58,
        cabinH: 0.45,
        frontSlope: 0.68,
        rearSlope: 0.8,
        noseRound: 0.16,
        groundClear: 0.15,
        wheelRadius: 0.34,
        wheelBaseHalf: 1.5,
        trackHalf: 0.99,
        isPremium: true,
        redCalipers: true,
        brandEmblem: 'nissan',
        underglowColor: 0xef4444,
      };
    case 'bugatti_chiron':
      return {
        bodyLen: 4.62,
        bodyWid: 2.08,
        beltH: 0.47,
        hoodLen: 1.12,
        trunkLen: 0.72,
        cabinH: 0.41,
        frontSlope: 0.76,
        rearSlope: 0.94,
        noseRound: 0.3,
        groundClear: 0.13,
        wheelRadius: 0.34,
        wheelBaseHalf: 1.48,
        trackHalf: 0.99,
        isPremium: true,
        redCalipers: true,
        brandEmblem: 'bugatti',
        underglowColor: 0xf43f5e,
      };
    case 'skyline_r34':
      return {
        bodyLen: 4.62,
        bodyWid: 1.96,
        beltH: 0.54,
        hoodLen: 1.2,
        trunkLen: 0.66,
        cabinH: 0.48,
        frontSlope: 0.64,
        rearSlope: 0.66,
        noseRound: 0.14,
        groundClear: 0.16,
        wheelRadius: 0.33,
        wheelBaseHalf: 1.44,
        trackHalf: 0.93,
        isPremium: true,
        darkRims: true,
        redCalipers: true,
        brandEmblem: 'nissan',
        underglowColor: 0x3b82f6,
      };
    case 'supra_mk4':
      return {
        bodyLen: 4.54,
        bodyWid: 1.96,
        beltH: 0.51,
        hoodLen: 1.28,
        trunkLen: 0.56,
        cabinH: 0.44,
        frontSlope: 0.72,
        rearSlope: 0.88,
        noseRound: 0.28,
        groundClear: 0.15,
        wheelRadius: 0.33,
        wheelBaseHalf: 1.42,
        trackHalf: 0.93,
        isPremium: true,
        redCalipers: true,
        brandEmblem: 'toyota',
        underglowColor: 0x60a5fa,
      };
    case 'ranger_raptor':
      return {
        bodyLen: 5.26,
        bodyWid: 2.08,
        beltH: 0.78,
        hoodLen: 1.24,
        trunkLen: 1.46,
        cabinH: 0.68,
        frontSlope: 0.48,
        rearSlope: 0.16,
        noseRound: 0.14,
        groundClear: 0.36,
        wheelRadius: 0.42,
        wheelBaseHalf: 1.68,
        trackHalf: 0.99,
        isSuv: true,
        isPremium: true,
        darkRims: true,
        brandEmblem: 'ford',
        underglowColor: 0xf59e0b,
      };
    case 'bmw_m5':
      return {
        bodyLen: 4.96,
        bodyWid: 1.96,
        beltH: 0.55,
        hoodLen: 1.26,
        trunkLen: 0.7,
        cabinH: 0.51,
        frontSlope: 0.68,
        rearSlope: 0.68,
        noseRound: 0.18,
        groundClear: 0.19,
        wheelRadius: 0.34,
        wheelBaseHalf: 1.56,
        trackHalf: 0.93,
        isPremium: true,
        redCalipers: true,
        brandEmblem: 'bmw',
        underglowColor: 0xea580c,
      };
    case 'cybertruck':
      return {
        bodyLen: 5.24,
        bodyWid: 2.1,
        beltH: 0.74,
        hoodLen: 0.96,
        trunkLen: 1.52,
        cabinH: 0.68,
        frontSlope: 0.94,
        rearSlope: 0.86,
        noseRound: 0.04,
        groundClear: 0.38,
        wheelRadius: 0.42,
        wheelBaseHalf: 1.7,
        trackHalf: 1.0,
        isSuv: true,
        isPremium: true,
        darkRims: true,
        brandEmblem: 'tesla',
        underglowColor: 0x38bdf8,
      };
    case 'damas':
      return {
        bodyLen: 3.52,
        bodyWid: 1.52,
        beltH: 0.7,
        hoodLen: 0.24,
        trunkLen: 0.1,
        cabinH: 0.94,
        frontSlope: 0.24,
        rearSlope: 0.1,
        noseRound: 0.16,
        groundClear: 0.24,
        wheelRadius: 0.27,
        wheelBaseHalf: 1.07,
        trackHalf: 0.71,
        isHatchback: true,
        isDamas: true,
        brandEmblem: 'daewoo',
      };
  }
}

/** Creates a flush-aligned extruded silhouette with smooth rounded bevels lying centered on X, facing +Z. */
function makeExtrudedSideShape(
  shape: THREE.Shape,
  width: number,
  bevel = 0.075,
  bevelSegs = 4,
): THREE.ExtrudeGeometry {
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: Math.max(0.1, width - bevel * 2),
    bevelEnabled: bevel > 0,
    bevelSegments: bevelSegs,
    curveSegments: 14,
    steps: 1,
    bevelSize: bevel,
    bevelThickness: bevel,
  });
  geo.computeBoundingBox();
  const bb = geo.boundingBox!;
  geo.translate(0, 0, -(bb.min.z + bb.max.z) / 2);
  geo.rotateY(-Math.PI / 2);
  return geo;
}

/** Creates a rounded horizontal bumper capsule bar with smooth end-caps (zero sharp bricks!). */
function makeRoundedBarGeo(width: number, radius: number, radialSegs = 10): THREE.CapsuleGeometry {
  const geo = new THREE.CapsuleGeometry(radius, Math.max(0.1, width - radius * 2), 6, radialSegs);
  geo.rotateZ(Math.PI / 2);
  return geo;
}

/** Soft glowing light cone texture for headlight ground beams & taxi aura. */
function makeSoftConeAlphaTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createLinearGradient(0, 0, 0, 128);
  grad.addColorStop(0.0, 'rgba(255, 248, 220, 0.85)');
  grad.addColorStop(0.38, 'rgba(255, 244, 198, 0.34)');
  grad.addColorStop(1.0, 'rgba(255, 240, 180, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 128);
  ctx.globalCompositeOperation = 'destination-in';
  const sideGrad = ctx.createLinearGradient(0, 0, 64, 0);
  sideGrad.addColorStop(0.0, 'rgba(0,0,0,0)');
  sideGrad.addColorStop(0.32, 'rgba(0,0,0,1)');
  sideGrad.addColorStop(0.68, 'rgba(0,0,0,1)');
  sideGrad.addColorStop(1.0, 'rgba(0,0,0,0)');
  ctx.fillStyle = sideGrad;
  ctx.fillRect(0, 0, 64, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

/** Soft radial glow texture for pulsing taxi sign aura & underglow. */
function makeRadialGlowTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createRadialGradient(32, 32, 4, 32, 32, 32);
  grad.addColorStop(0.0, 'rgba(255,255,255,0.9)');
  grad.addColorStop(0.45, 'rgba(255,244,180,0.42)');
  grad.addColorStop(1.0, 'rgba(255,244,180,0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

const sharedBeamTex = makeSoftConeAlphaTexture();
const sharedGlowTex = makeRadialGlowTexture();

export function buildVehicle(
  carId: CarId | 'damas',
  paintId: CarPaintId,
  textures: ProceduralTextureSet,
  isPlayerTaxi: boolean,
): VehicleRig {
  const s = getSilhouette(carId);
  const paintHex = PAINT_MAP[paintId]?.hex ?? CAR_MAP[carId]?.defaultPaint ?? 0xf4f6f8;
  const root = new THREE.Group();
  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  const ownedGeos: THREE.BufferGeometry[] = [];
  const ownedMats: THREE.Material[] = [];
  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    ownedGeos.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    ownedMats.push(m);
    return m;
  };

  // Automotive metallic clearcoat paint (GTA-grade sky reflections, rich depth)
  const paintMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: paintHex,
      roughness: paintId === 'black' ? 0.14 : 0.2,
      metalness: paintId === 'white' || paintId === 'yellow' ? 0.22 : 0.68,
      clearcoat: 1.0,
      clearcoatRoughness: 0.07,
      envMapIntensity: 0.72,
    }),
  );

  // Per-car animated amber turn signal materials (left & right corners!)
  const leftSignalMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.12,
      roughness: 0.22,
      metalness: 0.1,
    }),
  );
  const rightSignalMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.12,
      roughness: 0.22,
      metalness: 0.1,
    }),
  );

  // Soft ground contact shadow disc
  const shadowPlane = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(s.bodyWid * 1.5, s.bodyLen * 1.26)),
    trackMat(
      new THREE.MeshBasicMaterial({
        map: textures.contactShadow,
        transparent: true,
        depthWrite: false,
        opacity: 0.8,
      }),
    ),
  );
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.y = 0.03;
  root.add(shadowPlane);

  const halfL = s.bodyLen / 2;
  const botY = s.groundClear;
  const beltY = botY + s.beltH;
  const roofY = beltY + s.cabinH;
  const cabFrontZ = halfL - s.hoodLen;
  const cabRearZ = -halfL + s.trunkLen;
  const roofFrontZ = cabFrontZ - s.frontSlope;
  const roofRearZ = cabRearZ + s.rearSlope;
  const cabinWid = s.bodyWid - (s.isDamas ? 0.14 : carId === 'gelik' ? 0.16 : 0.24);

  // 1. SMOOTH SCULPTED LOWER BODY (multi-segment rounded bevels, flowing hood & rear!)
  const bodyShape = new THREE.Shape();
  bodyShape.moveTo(-halfL + 0.16, botY);
  bodyShape.lineTo(halfL - 0.16, botY);
  bodyShape.quadraticCurveTo(halfL + 0.06, botY + 0.06, halfL + 0.02, botY + s.beltH * 0.62);
  if (carId === 'matiz') {
    bodyShape.quadraticCurveTo(halfL - 0.04, beltY + 0.03, cabFrontZ, beltY + 0.03);
  } else if (carId === 'damas') {
    bodyShape.quadraticCurveTo(halfL + 0.02, beltY - 0.02, cabFrontZ + 0.04, beltY + 0.02);
  } else if (carId === 'gelik') {
    bodyShape.lineTo(halfL, beltY - 0.04);
    bodyShape.quadraticCurveTo(halfL - 0.01, beltY, halfL - 0.08, beltY);
    bodyShape.lineTo(cabFrontZ, beltY);
  } else {
    bodyShape.quadraticCurveTo(halfL - s.noseRound * 0.3, beltY - 0.01, halfL - s.noseRound, beltY + 0.01);
    bodyShape.quadraticCurveTo((halfL - s.noseRound + cabFrontZ) / 2, beltY + 0.045, cabFrontZ, beltY + 0.02);
  }
  bodyShape.lineTo(cabRearZ, beltY + (s.isHatchback ? 0.03 : 0.04));
  bodyShape.quadraticCurveTo(
    -halfL + 0.18,
    beltY + (s.isHatchback ? 0.01 : 0.02),
    -halfL + 0.08,
    beltY - (s.isHatchback ? 0.06 : 0.03),
  );
  bodyShape.quadraticCurveTo(-halfL - 0.06, beltY - 0.12, -halfL - 0.02, botY + s.beltH * 0.44);
  bodyShape.quadraticCurveTo(-halfL - 0.02, botY + 0.08, -halfL + 0.16, botY);
  bodyShape.closePath();

  const bodyBevel = carId === 'gelik' ? 0.045 : 0.085;
  const bodyMesh = new THREE.Mesh(
    trackGeo(makeExtrudedSideShape(bodyShape, s.bodyWid, bodyBevel, 4)),
    paintMat,
  );
  bodyMesh.castShadow = true;
  bodyMesh.receiveShadow = true;
  bodyGroup.add(bodyMesh);

  // Dark inner chassis undertray + recessed wheel well arches
  const undertray = new THREE.Mesh(
    trackGeo(makeRoundedBarGeo(s.bodyLen - 0.4, 0.08, 8)),
    wheelWellMat,
  );
  undertray.rotation.y = Math.PI / 2;
  undertray.scale.set(1, 0.55, (s.bodyWid - 0.34) / 0.16);
  undertray.position.set(0, botY - 0.01, 0);
  bodyGroup.add(undertray);

  for (const side of [-1, 1]) {
    for (const wz of [s.wheelBaseHalf, -s.wheelBaseHalf]) {
      const well = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(s.wheelRadius + 0.055, s.wheelRadius + 0.055, 0.28, 18, 1, false, 0, Math.PI)),
        wheelWellMat,
      );
      well.rotation.z = Math.PI / 2;
      well.rotation.x = Math.PI / 2;
      well.position.set(side * (s.trackHalf - 0.02), s.wheelRadius + 0.02, wz);
      bodyGroup.add(well);

      // Molded curved fender flare lip (rounded torus lip on every car, muscular arch on G63!)
      const arch = new THREE.Mesh(
        trackGeo(
          new THREE.TorusGeometry(
            s.wheelRadius + (carId === 'gelik' ? 0.075 : 0.06),
            carId === 'gelik' ? 0.068 : 0.042,
            8,
            20,
            Math.PI,
          ),
        ),
        s.isSuv && carId !== 'gelik' ? trimBlackMat : paintMat,
      );
      arch.rotation.y = Math.PI / 2;
      arch.position.set(side * (s.bodyWid / 2 - 0.002), s.wheelRadius + 0.02, wz);
      bodyGroup.add(arch);
    }
  }

  // 2. CURVED SCULPTED GREENHOUSE (flush dark smoked glass + domed roof + rounded pillars!)
  const glassShape = new THREE.Shape();
  glassShape.moveTo(cabRearZ + 0.04, beltY - 0.02);
  glassShape.lineTo(cabFrontZ - 0.02, beltY - 0.02);
  glassShape.quadraticCurveTo(
    (cabFrontZ + roofFrontZ) / 2 + 0.02,
    beltY + s.cabinH * 0.56,
    roofFrontZ - 0.04,
    roofY - 0.055,
  );
  glassShape.lineTo(roofRearZ + 0.04, roofY - 0.055);
  glassShape.quadraticCurveTo(
    (cabRearZ + roofRearZ) / 2 - 0.01,
    beltY + s.cabinH * 0.52,
    cabRearZ + 0.04,
    beltY - 0.02,
  );
  glassShape.closePath();

  const glassCore = new THREE.Mesh(
    trackGeo(makeExtrudedSideShape(glassShape, cabinWid - 0.02, 0.032, 3)),
    glassMat,
  );
  bodyGroup.add(glassCore);

  // Smooth curved domed roof cap!
  const roofShape = new THREE.Shape();
  roofShape.moveTo(roofRearZ - 0.04, roofY - 0.065);
  roofShape.lineTo(roofFrontZ + 0.04, roofY - 0.065);
  if (carId === 'matiz' || carId === 'spark') {
    roofShape.quadraticCurveTo((roofFrontZ + roofRearZ) / 2, roofY + 0.095, roofRearZ - 0.04, roofY - 0.065);
  } else if (carId === 'gelik') {
    roofShape.lineTo(roofFrontZ - 0.04, roofY + 0.025);
    roofShape.lineTo(roofRearZ + 0.04, roofY + 0.025);
    roofShape.closePath();
  } else {
    roofShape.quadraticCurveTo(roofFrontZ - 0.14, roofY + 0.04, (roofFrontZ + roofRearZ) / 2, roofY + 0.055);
    roofShape.quadraticCurveTo(roofRearZ + 0.14, roofY + 0.04, roofRearZ - 0.04, roofY - 0.065);
  }
  const roofCap = new THREE.Mesh(
    trackGeo(makeExtrudedSideShape(roofShape, cabinWid + 0.04, 0.045, 4)),
    carId === 'mini_cooper' || carId === 'bugatti_chiron' || carId === 'gtr_r35'
      ? trimBlackMat
      : paintMat,
  );
  roofCap.castShadow = true;
  bodyGroup.add(roofCap);

  // Smooth cylindrical rounded A/B/C pillars framing side windows cleanly!
  const addPillar = (zBottom: number, zTop: number, radius: number, mat: THREE.Material) => {
    const dx = zTop - zBottom;
    const dy = roofY - 0.04 - beltY;
    const len = Math.hypot(dx, dy);
    const angle = Math.atan2(dx, dy);
    const geo = trackGeo(new THREE.CapsuleGeometry(radius, Math.max(0.1, len - radius * 2), 4, 8));
    for (const side of [-1, 1]) {
      const p = new THREE.Mesh(geo, mat);
      p.position.set(side * (cabinWid / 2 + 0.01), beltY + dy / 2 - 0.02, (zBottom + zTop) / 2);
      p.rotation.x = angle;
      bodyGroup.add(p);
    }
  };
  addPillar(cabFrontZ - 0.04, roofFrontZ - 0.04, 0.036, paintMat);
  addPillar(cabRearZ + 0.05, roofRearZ + 0.06, carId === 'gelik' ? 0.068 : 0.052, paintMat);
  const bPillarZ = (cabFrontZ + cabRearZ) * 0.44;
  addPillar(bPillarZ, bPillarZ - 0.04, 0.034, trimBlackMat);
  if (carId === 'gelik' || s.isSuv || s.isDamas) {
    const cMidZ = (cabRearZ + bPillarZ) * 0.46;
    addPillar(cMidZ, cMidZ - 0.02, 0.032, trimBlackMat);
  }

  // Animated windshield wipers (sweep smoothly during rain & snow!)
  const frontWipers: THREE.Object3D[] = [];
  const wiperDx = roofFrontZ - cabFrontZ;
  const wiperDy = roofY - beltY;
  const wiperSlope = Math.atan2(wiperDx, wiperDy);
  const wiperPivotY = beltY + 0.045;
  const wiperPivotZ = cabFrontZ - 0.015;
  for (const wx of [-0.28, 0.22]) {
    const pivot = new THREE.Group();
    pivot.position.set(wx, wiperPivotY, wiperPivotZ);
    pivot.rotation.x = wiperSlope;
    const arm = new THREE.Mesh(
      trackGeo(new THREE.CapsuleGeometry(0.01, 0.34, 3, 6)),
      trimBlackMat,
    );
    arm.position.set(0.14, 0.02, 0);
    arm.rotation.z = -Math.PI / 2 + 0.14;
    pivot.add(arm);
    bodyGroup.add(pivot);
    frontWipers.push(pivot);
  }

  // Sculpted teardrop side mirrors, rounded door handles & rubber side strips
  for (const side of [-1, 1]) {
    const mirrorCap = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.09, 12, 10)),
      carId === 'matiz' ? trimBlackMat : paintMat,
    );
    mirrorCap.scale.set(1.22, 0.72, 0.85);
    mirrorCap.position.set(side * (s.bodyWid / 2 + 0.085), beltY + 0.11, cabFrontZ - 0.14);
    const stalk = new THREE.Mesh(
      trackGeo(new THREE.CapsuleGeometry(0.018, 0.09, 3, 6)),
      trimBlackMat,
    );
    stalk.rotation.z = side * 1.1;
    stalk.position.set(side * (s.bodyWid / 2 + 0.025), beltY + 0.06, cabFrontZ - 0.14);
    bodyGroup.add(mirrorCap, stalk);

    const handleMat = carId === 'matiz' ? trimBlackMat : chromeMat;
    for (const hz of [0.18, -0.62]) {
      if (Math.abs(hz) > halfL - 0.55) continue;
      const h = new THREE.Mesh(
        trackGeo(new THREE.CapsuleGeometry(0.018, 0.14, 3, 6)),
        handleMat,
      );
      h.rotation.x = Math.PI / 2;
      h.position.set(side * (s.bodyWid / 2 + 0.022), beltY - 0.12, hz);
      bodyGroup.add(h);
    }

    // Smooth rounded lower side skirt / protective rubbing molding + chrome window beltline trim!
    const skirt = new THREE.Mesh(
      trackGeo(new THREE.CapsuleGeometry(carId === 'matiz' || carId === 'gelik' ? 0.032 : 0.026, s.bodyLen * 0.54, 4, 8)),
      carId === 'matiz' || carId === 'gelik' ? trimBlackMat : s.isPremium ? paintMat : trimBlackMat,
    );
    skirt.rotation.x = Math.PI / 2;
    skirt.position.set(
      side * (s.bodyWid / 2 + 0.018),
      carId === 'matiz' || carId === 'gelik' ? botY + s.beltH * (carId === 'matiz' ? 0.42 : 0.72) : botY + 0.07,
      -0.02,
    );
    bodyGroup.add(skirt);

    const windowTrimLen = Math.max(0.4, (cabFrontZ - cabRearZ) * 0.96);
    const beltChrome = new THREE.Mesh(
      trackGeo(new THREE.CapsuleGeometry(0.014, windowTrimLen, 3, 6)),
      carId === 'matiz' ? trimBlackMat : chromeMat,
    );
    beltChrome.rotation.x = Math.PI / 2;
    beltChrome.position.set(side * (cabinWid / 2 + 0.028), beltY + 0.01, (cabFrontZ + cabRearZ) / 2);
    bodyGroup.add(beltChrome);
  }

  // Sculpted hood center crease ridge for sporty 3D reflections (not flat!)
  if (s.hoodLen > 0.45 && carId !== 'damas') {
    const hoodCrease = new THREE.Mesh(
      trackGeo(new THREE.CapsuleGeometry(0.028, s.hoodLen * 0.78, 4, 8)),
      paintMat,
    );
    hoodCrease.rotation.x = Math.PI / 2 + (carId === 'matiz' ? 0.24 : 0.08);
    hoodCrease.scale.set(2.4, 0.55, 1);
    hoodCrease.position.set(0, beltY + 0.015, cabFrontZ + s.hoodLen * 0.42);
    bodyGroup.add(hoodCrease);
  }

  // 3. SMOOTH ROUNDED BUMPERS, GRILLES, BADGES & SIGNATURE STYLING!
  const frontFaceZ = halfL + bodyBevel * 0.92;
  const rearFaceZ = -halfL - bodyBevel * 0.92;

  const frontLip = new THREE.Mesh(
    trackGeo(makeRoundedBarGeo(s.bodyWid * 0.98, 0.095, 10)),
    s.isPremium || carId === 'matiz' ? paintMat : trimBlackMat,
  );
  frontLip.position.set(0, botY + 0.1, frontFaceZ - 0.06);
  bodyGroup.add(frontLip);

  const lowerIntake = new THREE.Mesh(
    trackGeo(makeRoundedBarGeo(s.bodyWid * (carId === 'malibu2' ? 0.72 : 0.56), carId === 'matiz' ? 0.06 : 0.082, 8)),
    trimBlackMat,
  );
  lowerIntake.scale.set(1, 0.85, 0.52);
  lowerIntake.position.set(0, botY + (carId === 'matiz' ? 0.14 : 0.21), frontFaceZ + 0.008);
  bodyGroup.add(lowerIntake);

  const rearDiffuser = new THREE.Mesh(
    trackGeo(makeRoundedBarGeo(s.bodyWid * 0.96, carId === 'matiz' ? 0.075 : 0.085, 10)),
    trimBlackMat,
  );
  rearDiffuser.scale.set(1, 0.82, 0.65);
  rearDiffuser.position.set(0, botY + 0.11, rearFaceZ + 0.01);
  bodyGroup.add(rearDiffuser);

  if (carId === 'matiz') {
    const hatchTrim = new THREE.Mesh(
      trackGeo(makeRoundedBarGeo(s.bodyWid * 0.58, 0.032, 8)),
      trimBlackMat,
    );
    hatchTrim.position.set(0, botY + s.beltH * 0.52, rearFaceZ - 0.008);
    bodyGroup.add(hatchTrim);
    const wiper = new THREE.Mesh(trackGeo(new THREE.CapsuleGeometry(0.012, 0.28, 3, 6)), trimBlackMat);
    wiper.position.set(0.12, beltY + 0.1, cabRearZ + 0.016);
    wiper.rotation.set(0.32, 0, Math.PI / 2 + 0.22);
    bodyGroup.add(wiper);
  }

  // Signature front grille & brand badge
  if (carId === 'gelik') {
    const gBox = new THREE.Mesh(trackGeo(makeRoundedBarGeo(1.14, 0.15, 8)), trimBlackMat);
    gBox.scale.set(1, 1.05, 0.35);
    gBox.position.set(0, botY + s.beltH * 0.62, frontFaceZ + 0.005);
    bodyGroup.add(gBox);
    for (let gi = -5; gi <= 5; gi++) {
      const slat = new THREE.Mesh(trackGeo(new THREE.CapsuleGeometry(0.014, 0.26, 3, 6)), chromeMat);
      slat.position.set(gi * 0.095, botY + s.beltH * 0.62, frontFaceZ + 0.05);
      bodyGroup.add(slat);
    }
    const starRing = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.11, 0.018, 10, 22)), chromeMat);
    starRing.position.set(0, botY + s.beltH * 0.62, frontFaceZ + 0.068);
    bodyGroup.add(starRing);
    for (const side of [-1, 1]) {
      const pod = new THREE.Mesh(trackGeo(new THREE.CapsuleGeometry(0.042, 0.12, 4, 8)), trimBlackMat);
      pod.rotation.x = Math.PI / 2;
      pod.position.set(side * (s.bodyWid * 0.42), beltY + 0.045, halfL - 0.34);
      const podLens = new THREE.Mesh(
        trackGeo(new THREE.SphereGeometry(0.036, 10, 8)),
        side === -1 ? leftSignalMat : rightSignalMat,
      );
      podLens.position.set(side * (s.bodyWid * 0.42), beltY + 0.045, halfL - 0.245);
      bodyGroup.add(pod, podLens);

      const board = new THREE.Mesh(trackGeo(new THREE.CapsuleGeometry(0.048, 2.04, 4, 8)), chromeMat);
      board.rotation.x = Math.PI / 2;
      board.scale.set(1.6, 0.6, 1);
      board.position.set(side * (s.bodyWid / 2 + 0.08), botY + 0.02, 0);
      bodyGroup.add(board);

      for (const ez of [-0.62, -0.78]) {
        const pipe = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.042, 0.042, 0.24, 12)), chromeMat);
        pipe.rotation.z = Math.PI / 2;
        pipe.position.set(side * (s.bodyWid / 2 + 0.11), botY - 0.03, ez);
        bodyGroup.add(pipe);
      }
    }
    const spareCover = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.43, 0.43, 0.25, 24)), paintMat);
    spareCover.rotation.x = Math.PI / 2;
    spareCover.position.set(0, beltY + 0.18, -halfL - 0.14);
    const spareRing = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.43, 0.032, 10, 24)), chromeMat);
    spareRing.position.set(0, beltY + 0.18, -halfL - 0.26);
    bodyGroup.add(spareCover, spareRing);
  } else if (carId === 'matiz') {
    const smile = new THREE.Mesh(trackGeo(makeRoundedBarGeo(0.72, 0.016, 8)), trimBlackMat);
    smile.position.set(0, botY + s.beltH * 0.56, frontFaceZ + 0.012);
    const badge = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.048, 0.048, 0.028, 16)), chromeMat);
    badge.rotation.x = Math.PI / 2;
    badge.position.set(0, botY + s.beltH * 0.67, frontFaceZ + 0.008);
    bodyGroup.add(smile, badge);
    const ant = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.007, 0.012, 0.44, 6)), trimBlackMat);
    ant.position.set(0, roofY + 0.18, roofFrontZ - 0.12);
    ant.rotation.x = -0.58;
    bodyGroup.add(ant);
  } else {
    const gW = carId === 'malibu2' ? s.bodyWid * 0.68 : s.bodyWid * 0.54;
    const upperGrille = new THREE.Mesh(
      trackGeo(makeRoundedBarGeo(gW, carId === 'malibu2' ? 0.052 : 0.068, 8)),
      trimBlackMat,
    );
    upperGrille.scale.set(1, 0.9, 0.52);
    upperGrille.position.set(0, botY + s.beltH * (carId === 'malibu2' ? 0.58 : 0.56), frontFaceZ + 0.005);
    const chromeTrim = new THREE.Mesh(trackGeo(makeRoundedBarGeo(gW + 0.04, 0.016, 8)), chromeMat);
    chromeTrim.position.set(0, botY + s.beltH * (carId === 'malibu2' ? 0.59 : 0.57), frontFaceZ + 0.028);
    bodyGroup.add(upperGrille, chromeTrim);

    if (s.brandEmblem === 'chevy') {
      const bowtie = new THREE.Mesh(trackGeo(makeRoundedBarGeo(0.16, 0.024, 6)), bowtieGoldMat);
      bowtie.position.set(0, botY + s.beltH * 0.58, frontFaceZ + 0.048);
      bodyGroup.add(bowtie);
    }
  }

  // Smooth tubular roof rails (Matiz, Spark, Tracker!)
  if (s.hasRoofRails) {
    for (const side of [-1, 1]) {
      const rail = new THREE.Mesh(
        trackGeo(new THREE.CapsuleGeometry(0.024, Math.max(0.2, (roofFrontZ - roofRearZ) * 0.84), 4, 8)),
        carId === 'matiz' ? trimBlackMat : chromeMat,
      );
      rail.rotation.x = Math.PI / 2;
      rail.position.set(side * (cabinWid * 0.39), roofY + 0.048, (roofFrontZ + roofRearZ) / 2);
      bodyGroup.add(rail);
    }
  }

  // Aerodynamic rounded airfoil rear spoiler with twin struts (Spark, Kia K5)
  if (s.hasSpoiler) {
    const wingY = s.isHatchback ? roofY + 0.055 : beltY + 0.13;
    const wingZ = s.isHatchback ? roofRearZ - 0.06 : -halfL + 0.18;
    const wing = new THREE.Mesh(
      trackGeo(makeRoundedBarGeo(s.bodyWid * 0.78, 0.036, 8)),
      carId === 'kiak5' ? trimBlackMat : paintMat,
    );
    wing.scale.set(1, 0.65, 2.2);
    wing.position.set(0, wingY, wingZ);
    bodyGroup.add(wing);
    for (const sx of [-0.42, 0.42]) {
      const strut = new THREE.Mesh(trackGeo(new THREE.CapsuleGeometry(0.02, 0.09, 3, 6)), trimBlackMat);
      strut.position.set(sx, wingY - 0.055, wingZ + 0.02);
      bodyGroup.add(strut);
    }
  }

  // 4. SCULPTED HEADLIGHTS, TAILLIGHTS, ANIMATED TURN SIGNALS & REAL 3D VFX!
  const headlightMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfffbeb,
      emissive: 0xfff0b3,
      emissiveIntensity: 0.9,
      roughness: 0.12,
      metalness: 0.1,
    }),
  );
  const taillightMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xdc2626,
      emissive: 0xb91c1c,
      emissiveIntensity: 1.05,
      roughness: 0.16,
      metalness: 0.12,
    }),
  );

  const taillightMats: THREE.MeshStandardMaterial[] = [taillightMat];
  const headlightBeamMats: THREE.MeshBasicMaterial[] = [];
  const exhaustGlowMats: THREE.MeshBasicMaterial[] = [];
  const exhaustFlameMeshes: THREE.Mesh[] = [];

  for (const side of [-1, 1]) {
    const sigMat = side === -1 ? leftSignalMat : rightSignalMat;
    if (carId === 'matiz') {
      const housing = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.155, 0.024, 10, 22)), chromeMat);
      housing.position.set(side * (s.bodyWid * 0.34), botY + s.beltH * 0.72, frontFaceZ + 0.008);
      const lens = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.145, 18, 14)), headlightMat);
      lens.scale.set(1, 1, 0.45);
      lens.position.set(side * (s.bodyWid * 0.34), botY + s.beltH * 0.72, frontFaceZ + 0.015);
      const amber = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.056, 12, 10)), sigMat);
      amber.scale.set(1, 1, 0.52);
      amber.position.set(side * (s.bodyWid * 0.36), botY + s.beltH * 0.44, frontFaceZ + 0.022);
      bodyGroup.add(housing, lens, amber);

      // Authentic round lower-bumper fog lights & black fog pockets (per reference photo)
      const fogPocket = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.068, 0.068, 0.04, 14)), trimBlackMat);
      fogPocket.rotation.x = Math.PI / 2;
      fogPocket.position.set(side * (s.bodyWid * 0.34), botY + 0.14, frontFaceZ + 0.015);
      const fogLens = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.044, 10, 8)), headlightMat);
      fogLens.scale.set(1, 1, 0.5);
      fogLens.position.set(side * (s.bodyWid * 0.34), botY + 0.14, frontFaceZ + 0.036);
      // Amber side fender turn repeater (visible in side 3/4 view!)
      const sideBlinker = new THREE.Mesh(trackGeo(new THREE.CapsuleGeometry(0.016, 0.042, 3, 6)), sigMat);
      sideBlinker.rotation.x = Math.PI / 2;
      sideBlinker.position.set(side * (s.bodyWid / 2 + 0.024), botY + s.beltH * 0.62, s.wheelBaseHalf - 0.36);
      bodyGroup.add(fogPocket, fogLens, sideBlinker);

      // Authentic rounded red Matiz rear teardrop taillights with animated blinker centers!
      const tlPod = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.155, 18, 14)), taillightMat);
      tlPod.scale.set(1.06, 0.96, 0.48);
      tlPod.position.set(side * (s.bodyWid * 0.36), botY + s.beltH * 0.72, rearFaceZ - 0.01);
      const tlCenter = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.068, 12, 10)), sigMat);
      tlCenter.scale.set(1, 1, 0.55);
      tlCenter.position.set(side * (s.bodyWid * 0.36), botY + s.beltH * 0.72, rearFaceZ - 0.045);
      bodyGroup.add(tlPod, tlCenter);
    } else if (carId === 'gelik') {
      const ring = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.145, 0.024, 10, 22)), headlightMat);
      ring.position.set(side * (s.bodyWid * 0.38), botY + s.beltH * 0.64, frontFaceZ + 0.022);
      const inner = new THREE.Mesh(trackGeo(new THREE.CircleGeometry(0.11, 16)), glassMat);
      inner.position.set(side * (s.bodyWid * 0.38), botY + s.beltH * 0.64, frontFaceZ + 0.018);
      const tl = new THREE.Mesh(trackGeo(new THREE.CapsuleGeometry(0.065, 0.19, 4, 10)), taillightMat);
      tl.rotation.z = Math.PI / 2;
      tl.scale.set(1, 1, 0.58);
      tl.position.set(side * (s.bodyWid * 0.37), botY + s.beltH * 0.5, rearFaceZ - 0.015);
      bodyGroup.add(ring, inner, tl);
    } else {
      // Smooth swept oval headlamps & sculpted rounded taillights (zero square bricks!)
      const hlR = carId === 'malibu2' || carId === 'kiak5' ? 0.05 : 0.068;
      const hlLen = carId === 'malibu2' || carId === 'kiak5' ? 0.42 : 0.32;
      const hl = new THREE.Mesh(trackGeo(makeRoundedBarGeo(hlLen, hlR, 10)), headlightMat);
      hl.scale.set(1, 1, 0.7);
      hl.position.set(side * (s.bodyWid * 0.34), botY + s.beltH * 0.65, frontFaceZ + 0.012);
      hl.rotation.y = side * -0.18;
      const fSig = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.048, 10, 8)), sigMat);
      fSig.position.set(side * (s.bodyWid * 0.44), botY + s.beltH * 0.44, frontFaceZ + 0.01);
      bodyGroup.add(hl, fSig);

      const tlLen = carId === 'kiak5' ? 0.48 : 0.34;
      const tl = new THREE.Mesh(trackGeo(makeRoundedBarGeo(tlLen, 0.068, 10)), taillightMat);
      tl.scale.set(1, 1, 0.62);
      tl.position.set(side * (s.bodyWid * 0.33), botY + s.beltH * 0.68, rearFaceZ - 0.01);
      const rSig = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.048, 10, 8)), sigMat);
      rSig.position.set(side * (s.bodyWid * 0.44), botY + s.beltH * 0.68, rearFaceZ - 0.016);
      bodyGroup.add(tl, rSig);
    }

    // Soft glowing ground headlight beam projections
    const beamMat = trackMat(
      new THREE.MeshBasicMaterial({
        map: sharedBeamTex,
        color: 0xfff6d1,
        transparent: true,
        opacity: 0.14,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
    );
    headlightBeamMats.push(beamMat);
    const beamPlane = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(1.22, 4.6)), beamMat);
    beamPlane.rotation.x = -Math.PI / 2;
    beamPlane.position.set(side * (s.bodyWid * 0.34), 0.11, halfL + 2.25);
    root.add(beamPlane);
  }

  if (carId === 'mini_cooper') {
    const blackGloss = trackMat(
      new THREE.MeshStandardMaterial({ color: 0x111318, roughness: 0.22, metalness: 0.42 }),
    );
    const amberRefMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xf59e0b,
        emissive: 0xd97706,
        emissiveIntensity: 0.65,
        roughness: 0.25,
      }),
    );
    const roofWing = new THREE.Mesh(trackGeo(makeRoundedBarGeo(cabinWid * 0.92, 0.04, 8)), blackGloss);
    roofWing.scale.set(1, 0.72, 3.0);
    roofWing.position.set(0, roofY + 0.02, roofRearZ - 0.14);
    bodyGroup.add(roofWing);
    const hoodStripe = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.46, 0.018, s.hoodLen * 0.72)),
      blackGloss,
    );
    hoodStripe.position.set(0, beltY + 0.056, halfL - s.hoodLen * 0.46);
    hoodStripe.rotation.x = 0.06;
    bodyGroup.add(hoodStripe);
    for (const side of [-1, 1]) {
      const miniTl = new THREE.Mesh(
        trackGeo(new THREE.CapsuleGeometry(0.085, 0.14, 6, 12)),
        taillightMat,
      );
      miniTl.scale.set(0.85, 1, 0.45);
      miniTl.position.set(side * (s.bodyWid * 0.37), botY + s.beltH * 0.62, rearFaceZ - 0.02);
      const miniRef = new THREE.Mesh(trackGeo(makeRoundedBarGeo(0.22, 0.02, 6)), amberRefMat);
      miniRef.position.set(side * (s.bodyWid * 0.28), botY + 0.12, rearFaceZ - 0.015);
      const archTrim = new THREE.Mesh(
        trackGeo(new THREE.CapsuleGeometry(0.045, s.bodyLen * 0.46, 4, 8)),
        blackGloss,
      );
      archTrim.rotation.x = Math.PI / 2;
      archTrim.position.set(side * (s.bodyWid / 2 + 0.022), botY + 0.05, 0);
      bodyGroup.add(miniTl, miniRef, archTrim);
    }
    const gateBar = new THREE.Mesh(trackGeo(makeRoundedBarGeo(s.bodyWid * 0.56, 0.036, 8)), blackGloss);
    gateBar.position.set(0, botY + s.beltH * 0.56, rearFaceZ - 0.025);
    bodyGroup.add(gateBar);
  } else if (carId === 'charger_srt') {
    const darkTrim = trackMat(
      new THREE.MeshStandardMaterial({ color: 0x0f1215, roughness: 0.38, metalness: 0.4 }),
    );
    const wideGrille = new THREE.Mesh(trackGeo(makeRoundedBarGeo(s.bodyWid * 0.72, 0.085, 8)), darkTrim);
    wideGrille.position.set(0, botY + s.beltH * 0.66, frontFaceZ + 0.028);
    const hoodScoop = new THREE.Mesh(trackGeo(makeRoundedBarGeo(0.68, 0.038, 8)), darkTrim);
    hoodScoop.scale.set(1, 0.65, 6.2);
    hoodScoop.position.set(0, beltY + 0.068, halfL - s.hoodLen * 0.52);
    const ducktail = new THREE.Mesh(trackGeo(makeRoundedBarGeo(s.bodyWid * 0.88, 0.035, 8)), darkTrim);
    ducktail.scale.set(1, 0.85, 2.1);
    ducktail.position.set(0, beltY + 0.055, rearFaceZ + 0.08);
    const raceBar = new THREE.Mesh(trackGeo(makeRoundedBarGeo(s.bodyWid * 0.84, 0.048, 8)), taillightMat);
    raceBar.scale.set(1, 0.72, 0.55);
    raceBar.position.set(0, botY + s.beltH * 0.68, rearFaceZ - 0.018);
    bodyGroup.add(wideGrille, hoodScoop, ducktail, raceBar);
    for (const side of [-1, 1]) {
      const cove = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.035, 0.22, 1.55)), darkTrim);
      cove.position.set(side * (s.bodyWid / 2 + 0.018), botY + s.beltH * 0.48, 0.05);
      bodyGroup.add(cove);
    }
  } else if (carId === 'porsche_911') {
    const silverVentMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0xb0b8c4, roughness: 0.34, metalness: 0.72 }),
    );
    const amberTipMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xf59e0b,
        emissive: 0xd97706,
        emissiveIntensity: 0.55,
        roughness: 0.28,
      }),
    );
    const deckVent = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.92, 0.025, 0.34)), silverVentMat);
    deckVent.position.set(0, beltY + 0.08, cabRearZ + 0.22);
    deckVent.rotation.x = -0.22;
    const ledBar = new THREE.Mesh(trackGeo(makeRoundedBarGeo(s.bodyWid * 0.9, 0.028, 8)), taillightMat);
    ledBar.scale.set(1, 0.75, 0.6);
    ledBar.position.set(0, botY + s.beltH * 0.68, rearFaceZ - 0.018);
    bodyGroup.add(deckVent, ledBar);
    for (const side of [-1, 1]) {
      const haunch = new THREE.Mesh(
        trackGeo(new THREE.SphereGeometry(0.36, 16, 12)),
        paintMat,
      );
      haunch.scale.set(0.32, 0.68, 1.55);
      haunch.position.set(side * (s.bodyWid / 2 - 0.02), botY + s.beltH * 0.64, -s.wheelBaseHalf + 0.14);
      const amberAcc = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.055, 0.055, 0.1, 12)), amberTipMat);
      amberAcc.rotation.x = Math.PI / 2;
      amberAcc.position.set(side * 0.42, botY + 0.12, rearFaceZ - 0.022);
      bodyGroup.add(haunch, amberAcc);
    }
  } else if (carId === 'gtr_r35') {
    const carbonMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0x12151a, roughness: 0.32, metalness: 0.58 }),
    );
    const goldTipMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0xd99b26, roughness: 0.22, metalness: 0.9 }),
    );
    const gtrRingMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xff2233,
        emissive: 0xef1122,
        emissiveIntensity: 2.2,
        roughness: 0.16,
      }),
    );
    taillightMats.push(gtrRingMat);
    const diffBase = new THREE.Mesh(trackGeo(makeRoundedBarGeo(s.bodyWid * 0.96, 0.12, 8)), carbonMat);
    diffBase.scale.set(1, 0.72, 1.2);
    diffBase.position.set(0, botY + 0.08, rearFaceZ - 0.03);
    bodyGroup.add(diffBase);
    for (const fx of [-0.54, -0.28, 0, 0.28, 0.54]) {
      const fin = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.032, 0.16, 0.24)), carbonMat);
      fin.position.set(fx, botY + 0.06, rearFaceZ - 0.08);
      bodyGroup.add(fin);
    }
    for (const side of [-1, 1]) {
      for (const [rx, rad] of [
        [side * 0.76, 0.105],
        [side * 0.5, 0.086],
      ] as const) {
        const ring = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(rad, 0.022, 10, 22)), gtrRingMat);
        ring.position.set(rx, botY + s.beltH * 0.69, rearFaceZ - 0.022);
        const darkCore = new THREE.Mesh(
          trackGeo(new THREE.CircleGeometry(rad - 0.018, 16)),
          carbonMat,
        );
        darkCore.rotation.y = Math.PI;
        darkCore.position.set(rx, botY + s.beltH * 0.69, rearFaceZ - 0.018);
        bodyGroup.add(ring, darkCore);
      }
      const skirt = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.14, 0.065, s.bodyLen * 0.56)), carbonMat);
      skirt.position.set(side * (s.bodyWid / 2 + 0.05), botY + 0.02, 0);
      const wideArch = new THREE.Mesh(
        trackGeo(new THREE.TorusGeometry(s.wheelRadius + 0.08, 0.075, 8, 18, Math.PI)),
        paintMat,
      );
      wideArch.rotation.y = Math.PI / 2;
      wideArch.position.set(side * (s.bodyWid / 2 + 0.025), s.wheelRadius + 0.02, -s.wheelBaseHalf);
      const pylon = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.05, 0.58, 0.22)), carbonMat);
      pylon.position.set(side * 0.44, beltY + 0.29, rearFaceZ + 0.14);
      pylon.rotation.x = -0.22;
      const endPlate = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.035, 0.24, 0.44)), carbonMat);
      endPlate.position.set(side * (s.bodyWid * 0.52), beltY + 0.54, rearFaceZ - 0.02);
      bodyGroup.add(skirt, wideArch, pylon, endPlate);
      for (const ex of [side * 0.62, side * 0.78]) {
        const gTip = new THREE.Mesh(
          trackGeo(new THREE.CylinderGeometry(0.058, 0.058, 0.22, 14)),
          goldTipMat,
        );
        gTip.rotation.x = Math.PI / 2;
        gTip.position.set(ex, botY + 0.09, rearFaceZ - 0.06);
        bodyGroup.add(gTip);
      }
    }
    const wingBlade = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(s.bodyWid * 1.06, 0.048, 0.34)), carbonMat);
    wingBlade.position.set(0, beltY + 0.57, rearFaceZ - 0.02);
    wingBlade.rotation.x = 0.08;
    bodyGroup.add(wingBlade);
  } else if (carId === 'bugatti_chiron') {
    const matteBlack = trackMat(
      new THREE.MeshStandardMaterial({ color: 0x14161a, roughness: 0.44, metalness: 0.32 }),
    );
    const rearShell = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(s.bodyWid + 0.03, s.beltH + 0.1, s.bodyLen * 0.42)),
      matteBlack,
    );
    rearShell.position.set(0, botY + s.beltH * 0.56, -halfL + s.bodyLen * 0.22);
    for (const side of [-1, 1]) {
      const cArc = new THREE.Mesh(
        trackGeo(new THREE.TorusGeometry(0.38, 0.034, 8, 22, Math.PI * 1.15)),
        matteBlack,
      );
      cArc.rotation.y = Math.PI / 2;
      cArc.rotation.z = -Math.PI * 0.48;
      cArc.scale.set(1.28, 1.02, 1);
      cArc.position.set(side * (s.bodyWid / 2 + 0.022), botY + s.beltH * 0.6, -0.34);
      const skirt = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(0.08, 0.09, s.bodyLen * 0.58)),
        matteBlack,
      );
      skirt.position.set(side * (s.bodyWid / 2 + 0.015), botY + 0.04, -0.08);
      bodyGroup.add(cArc, skirt);
    }
    const splitter = new THREE.Mesh(trackGeo(makeRoundedBarGeo(s.bodyWid * 0.94, 0.032, 8)), matteBlack);
    splitter.scale.set(1, 0.65, 2.2);
    splitter.position.set(0, botY + 0.03, frontFaceZ + 0.12);
    const chironTail = new THREE.Mesh(trackGeo(makeRoundedBarGeo(s.bodyWid * 0.88, 0.026, 8)), taillightMat);
    chironTail.position.set(0, botY + s.beltH * 0.68, rearFaceZ - 0.02);
    bodyGroup.add(rearShell, splitter, chironTail);
  } else if (carId === 'skyline_r34') {
    const carbonMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0x11151d, roughness: 0.32, metalness: 0.55 }),
    );
    const r34TailMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xff1e2d,
        emissive: 0xdc1420,
        emissiveIntensity: 2.0,
        roughness: 0.18,
      }),
    );
    taillightMats.push(r34TailMat);
    const wingBlade = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(s.bodyWid * 0.98, 0.052, 0.3)), carbonMat);
    wingBlade.position.set(0, beltY + 0.5, rearFaceZ + 0.04);
    wingBlade.rotation.x = 0.06;
    bodyGroup.add(wingBlade);
    for (const side of [-1, 1]) {
      const pylon = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.055, 0.48, 0.24)), carbonMat);
      pylon.position.set(side * 0.46, beltY + 0.25, rearFaceZ + 0.12);
      const endPlate = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.035, 0.24, 0.4)), carbonMat);
      endPlate.position.set(side * (s.bodyWid * 0.49), beltY + 0.48, rearFaceZ + 0.02);
      const skirt = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.09, 0.06, s.bodyLen * 0.58)), paintMat);
      skirt.position.set(side * (s.bodyWid / 2 + 0.025), botY + 0.035, 0);
      bodyGroup.add(pylon, endPlate, skirt);
      for (const [rx, rad] of [
        [side * 0.72, 0.095],
        [side * 0.48, 0.082],
      ] as const) {
        const ring = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(rad, 0.022, 10, 20)), r34TailMat);
        ring.position.set(rx, botY + s.beltH * 0.68, rearFaceZ - 0.024);
        bodyGroup.add(ring);
      }
    }
    const intercooler = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.92, 0.2, 0.06)), chromeMat);
    intercooler.position.set(0, botY + 0.18, frontFaceZ + 0.02);
    bodyGroup.add(intercooler);
  } else if (carId === 'supra_mk4') {
    const carbonMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0x121620, roughness: 0.34, metalness: 0.5 }),
    );
    const supraWing = new THREE.Mesh(trackGeo(makeRoundedBarGeo(s.bodyWid * 0.96, 0.042, 8)), carbonMat);
    supraWing.scale.set(1, 0.75, 2.8);
    supraWing.position.set(0, beltY + 0.49, rearFaceZ + 0.05);
    bodyGroup.add(supraWing);
    const frontSplitter = new THREE.Mesh(trackGeo(makeRoundedBarGeo(s.bodyWid * 0.96, 0.032, 8)), carbonMat);
    frontSplitter.scale.set(1, 0.55, 2.0);
    frontSplitter.position.set(0, botY + 0.04, frontFaceZ + 0.09);
    bodyGroup.add(frontSplitter);
    for (const side of [-1, 1]) {
      const pylon = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.05, 0.46, 0.2)), carbonMat);
      pylon.position.set(side * 0.5, beltY + 0.24, rearFaceZ + 0.12);
      const endPlate = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.03, 0.2, 0.36)), carbonMat);
      endPlate.position.set(side * (s.bodyWid * 0.48), beltY + 0.47, rearFaceZ + 0.03);
      const almondTail = new THREE.Mesh(trackGeo(makeRoundedBarGeo(0.46, 0.068, 10)), taillightMat);
      almondTail.scale.set(1, 0.95, 0.65);
      almondTail.position.set(side * (s.bodyWid * 0.3), botY + s.beltH * 0.68, rearFaceZ - 0.025);
      bodyGroup.add(pylon, endPlate, almondTail);
    }
  } else if (carId === 'ranger_raptor') {
    const raptorTrim = trackMat(
      new THREE.MeshStandardMaterial({ color: 0x1a1c20, roughness: 0.68, metalness: 0.28 }),
    );
    // Truck cargo bed liner + sports bar behind cab
    const bedFloor = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(s.bodyWid - 0.28, 0.1, 1.38)), raptorTrim);
    bedFloor.position.set(0, beltY + 0.03, -halfL + 0.78);
    bodyGroup.add(bedFloor);
    for (const side of [-1, 1]) {
      const bedRail = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.14, 0.09, 1.46)), raptorTrim);
      bedRail.position.set(side * (s.bodyWid / 2 - 0.08), beltY + 0.06, -halfL + 0.78);
      const sportBarSide = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.16, 0.56, 0.62)), raptorTrim);
      sportBarSide.position.set(side * (cabinWid / 2 - 0.06), beltY + 0.3, cabRearZ + 0.12);
      sportBarSide.rotation.x = 0.22;
      const sideStep = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.24, 0.07, 1.95)), raptorTrim);
      sideStep.position.set(side * (s.bodyWid / 2 + 0.06), botY - 0.02, 0.12);
      const tailPod = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.2, 0.4, 0.12)), taillightMat);
      tailPod.position.set(side * (s.bodyWid / 2 - 0.11), botY + s.beltH * 0.64, rearFaceZ - 0.015);
      bodyGroup.add(bedRail, sportBarSide, sideStep, tailPod);
    }
    const sportBarTop = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(cabinWid + 0.02, 0.12, 0.46)), raptorTrim);
    sportBarTop.position.set(0, beltY + 0.58, cabRearZ + 0.18);
    // Expedition roof rack basket with cross slats
    for (let rx = -0.6; rx <= 0.61; rx += 0.3) {
      const slat = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.05, 0.04, 1.24)), raptorTrim);
      slat.position.set(rx, roofY + 0.09, (roofFrontZ + roofRearZ) / 2);
      bodyGroup.add(slat);
    }
    for (const sz of [roofFrontZ - 0.08, roofRearZ + 0.08]) {
      const cross = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.36, 0.05, 0.06)), raptorTrim);
      cross.position.set(0, roofY + 0.09, sz);
      bodyGroup.add(cross);
    }
    const bullBar = new THREE.Mesh(trackGeo(makeRoundedBarGeo(s.bodyWid * 0.88, 0.055, 8)), raptorTrim);
    bullBar.position.set(0, botY + 0.24, frontFaceZ + 0.07);
    bodyGroup.add(sportBarTop, bullBar);
  } else if (carId === 'bmw_m5') {
    const blackTrim = trackMat(
      new THREE.MeshStandardMaterial({ color: 0x101318, roughness: 0.3, metalness: 0.55 }),
    );
    // Twin BMW kidney grilles
    for (const side of [-1, 1]) {
      const kidney = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.32, 0.18, 0.06)), blackTrim);
      kidney.position.set(side * 0.2, botY + s.beltH * 0.58, frontFaceZ + 0.028);
      const rim = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.13, 0.014, 6, 12)), chromeMat);
      rim.scale.set(1.2, 0.72, 0.4);
      rim.position.set(side * 0.2, botY + s.beltH * 0.58, frontFaceZ + 0.052);
      const lTail = new THREE.Mesh(trackGeo(makeRoundedBarGeo(0.46, 0.038, 8)), taillightMat);
      lTail.position.set(side * (s.bodyWid * 0.31), botY + s.beltH * 0.67, rearFaceZ - 0.022);
      const lTailVert = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.08, 0.13, 0.04)), taillightMat);
      lTailVert.position.set(side * (s.bodyWid * 0.44), botY + s.beltH * 0.6, rearFaceZ - 0.02);
      const sideTrim = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.03, 0.04, 1.85)), blackTrim);
      sideTrim.position.set(side * (s.bodyWid / 2 + 0.018), botY + 0.16, 0.05);
      bodyGroup.add(kidney, rim, lTail, lTailVert, sideTrim);
    }
    const lipSpoiler = new THREE.Mesh(trackGeo(makeRoundedBarGeo(s.bodyWid * 0.8, 0.022, 6)), blackTrim);
    lipSpoiler.position.set(0, beltY + 0.045, rearFaceZ + 0.06);
    bodyGroup.add(lipSpoiler);
  } else if (carId === 'cybertruck') {
    const steelMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0x16191f, roughness: 0.36, metalness: 0.78 }),
    );
    const ledFrontMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        emissive: 0xe0f2fe,
        emissiveIntensity: 2.0,
        roughness: 0.1,
      }),
    );
    const cyberTailMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xff2233,
        emissive: 0xef1122,
        emissiveIntensity: 2.2,
        roughness: 0.1,
      }),
    );
    taillightMats.push(cyberTailMat);
    // Angular wedge roof peak cap + angled bed exoskeleton rails + roof rack
    const wedgeShape = new THREE.Shape();
    wedgeShape.moveTo(halfL - 0.05, beltY + 0.02);
    wedgeShape.lineTo(0.15, roofY + 0.12);
    wedgeShape.lineTo(-halfL + 0.08, beltY + 0.06);
    wedgeShape.closePath();
    const wedgeRoof = new THREE.Mesh(
      trackGeo(makeExtrudedSideShape(wedgeShape, cabinWid + 0.16, 0.03, 1)),
      steelMat,
    );
    wedgeRoof.castShadow = true;
    const rackBar = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(cabinWid * 0.9, 0.07, 1.05)), steelMat);
    rackBar.position.set(0, roofY + 0.17, 0.1);
    const frontBar = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(s.bodyWid * 0.94, 0.06, 0.08)), ledFrontMat);
    frontBar.position.set(0, beltY - 0.02, frontFaceZ + 0.035);
    const rearBar = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(s.bodyWid * 0.94, 0.06, 0.08)), cyberTailMat);
    rearBar.position.set(0, beltY + 0.02, rearFaceZ - 0.035);
    bodyGroup.add(wedgeRoof, rackBar, frontBar, rearBar);
    for (const side of [-1, 1]) {
      const sailRail = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.1, 0.06, 2.2)), steelMat);
      sailRail.position.set(side * (s.bodyWid / 2 - 0.08), beltY + 0.3, -1.25);
      sailRail.rotation.x = 0.23;
      const bumperStep = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.18, 0.07, 2.15)), steelMat);
      bumperStep.position.set(side * (s.bodyWid / 2 + 0.04), botY + 0.02, 0.05);
      bodyGroup.add(sailRail, bumperStep);
    }
  }

  if (carId === 'kiak5') {
    const bar = new THREE.Mesh(
      trackGeo(makeRoundedBarGeo(s.bodyWid * 0.72, 0.025, 8)),
      taillightMat,
    );
    bar.position.set(0, botY + s.beltH * 0.66, rearFaceZ - 0.012);
    bodyGroup.add(bar);
  }

  const thirdBrake = new THREE.Mesh(
    trackGeo(makeRoundedBarGeo(0.46, 0.018, 6)),
    taillightMat,
  );
  thirdBrake.position.set(0, roofY - 0.058, roofRearZ - 0.01);
  bodyGroup.add(thirdBrake);

  const exhSides =
    carId === 'malibu2' ||
    carId === 'kiak5' ||
    carId === 'charger_srt' ||
    carId === 'porsche_911' ||
    carId === 'bugatti_chiron' ||
    carId === 'bmw_m5' ||
    carId === 'skyline_r34' ||
    carId === 'supra_mk4'
      ? [-0.52, 0.52]
      : [-0.42];
  for (const ex of exhSides) {
    if (carId === 'gelik' || carId === 'gtr_r35' || carId === 'cybertruck') continue;
    const tip = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.044, 0.044, 0.18, 12)), chromeMat);
    tip.rotation.x = Math.PI / 2;
    tip.position.set(ex, botY + 0.08, rearFaceZ - 0.025);
    const glowMat = trackMat(
      new THREE.MeshBasicMaterial({
        color:
          carId === 'malibu2' || carId === 'kiak5' || carId === 'porsche_911' || carId === 'bugatti_chiron'
            ? 0x38bdf8
            : 0xf97316,
        transparent: true,
        opacity: 0.0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    );
    exhaustGlowMats.push(glowMat);
    const flame = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.075, 0.48, 10)), glowMat);
    flame.rotation.x = -Math.PI / 2;
    flame.position.set(ex, botY + 0.08, rearFaceZ - 0.28);
    exhaustFlameMeshes.push(flame);
    bodyGroup.add(tip, flame);
  }

  // Animated neon underglow strip on all player cars (configurable via Garage Aero & Neon!)
  let underglowMat: THREE.MeshBasicMaterial | undefined;
  let underglowPad: THREE.Mesh | undefined;
  let underglowMode: CarVisualTuning['underglow'] = s.underglowColor ? 'cyan' : 'none';
  if (isPlayerTaxi) {
    underglowMat = trackMat(
      new THREE.MeshBasicMaterial({
        map: sharedGlowTex,
        color: s.underglowColor ?? 0x22d3ee,
        transparent: true,
        opacity: s.underglowColor ? 0.3 : 0.0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    );
    underglowPad = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(s.bodyWid * 1.48, s.bodyLen * 1.16)),
      underglowMat,
    );
    underglowPad.rotation.x = -Math.PI / 2;
    underglowPad.position.y = 0.052;
    underglowPad.visible = Boolean(s.underglowColor);
    root.add(underglowPad);
  }

  // Uzbekistan License Plates (front & rear, neatly clear of body bevel & G63 spare tire!)
  const plateMat = trackMat(new THREE.MeshBasicMaterial({ map: textures.licensePlate }));
  const plateGeo = trackGeo(new THREE.PlaneGeometry(0.46, 0.115));
  const frontPlate = new THREE.Mesh(plateGeo, plateMat);
  frontPlate.position.set(0, botY + (carId === 'matiz' ? 0.24 : 0.22), frontFaceZ + 0.045);
  bodyGroup.add(frontPlate);
  const rearPlate = new THREE.Mesh(plateGeo, plateMat);
  rearPlate.rotation.y = Math.PI;
  rearPlate.position.set(0, botY + (carId === 'gelik' ? 0.24 : 0.28), rearFaceZ - (carId === 'gelik' ? 0.025 : 0.052));
  bodyGroup.add(rearPlate);

  // Rounded taxi roof lamp + pulsing golden halo aura + sleek side stripes
  let taxiLampMat: THREE.MeshStandardMaterial | undefined;
  let taxiHaloMat: THREE.MeshBasicMaterial | undefined;
  if (isPlayerTaxi) {
    taxiLampMat = trackMat(
      new THREE.MeshStandardMaterial({
        map: textures.taxiSign,
        color: 0xffffff,
        emissive: 0xfacc15,
        emissiveIntensity: 0.85,
        roughness: 0.22,
      }),
    );
    const roofMidZ = (roofFrontZ + roofRearZ) / 2 + 0.08;
    const signBase = new THREE.Mesh(trackGeo(makeRoundedBarGeo(0.58, 0.045, 8)), trimBlackMat);
    signBase.position.set(0, roofY + 0.05, roofMidZ);
    const signLamp = new THREE.Mesh(trackGeo(makeRoundedBarGeo(0.52, 0.11, 12)), taxiLampMat);
    signLamp.scale.set(1, 0.92, 0.82);
    signLamp.position.set(0, roofY + 0.165, roofMidZ);
    bodyGroup.add(signBase, signLamp);

    taxiHaloMat = trackMat(
      new THREE.MeshBasicMaterial({
        map: sharedGlowTex,
        color: 0xfacc15,
        transparent: true,
        opacity: 0.28,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    );
    const haloDisc = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(1.15, 1.15)), taxiHaloMat);
    haloDisc.rotation.x = -Math.PI / 2;
    haloDisc.position.set(0, roofY + 0.09, roofMidZ);
    bodyGroup.add(haloDisc);

    const stripeMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: paintId === 'yellow' ? 0x111827 : 0xfacc15,
        roughness: 0.3,
        metalness: 0.25,
      }),
    );
    for (const side of [-1, 1]) {
      const stripe = new THREE.Mesh(
        trackGeo(new THREE.CapsuleGeometry(0.026, s.bodyLen * 0.5, 4, 8)),
        stripeMat,
      );
      stripe.rotation.x = Math.PI / 2;
      stripe.position.set(side * (s.bodyWid / 2 + 0.015), botY + s.beltH * 0.54, -0.02);
      bodyGroup.add(stripe);
    }
  }

  // 5. DETAILED 4-WHEEL ASSEMBLY (rounded tire sidewall + capsule 5-spoke alloy + brake disc & caliper!)
  const wheels: THREE.Object3D[] = [];
  const frontSteerPivots: THREE.Object3D[] = [];
  const wheelScale = s.wheelRadius / 0.32;
  const activeRimMat = s.darkRims ? alloyDarkMat : alloySilverMat;

  const wheelPositions: Array<[number, number, boolean]> = [
    [-s.trackHalf, s.wheelBaseHalf, true],
    [s.trackHalf, s.wheelBaseHalf, true],
    [-s.trackHalf, -s.wheelBaseHalf, false],
    [s.trackHalf, -s.wheelBaseHalf, false],
  ];

  for (const [wx, wz, isFront] of wheelPositions) {
    const pivot = new THREE.Group();
    pivot.position.set(wx, s.wheelRadius, wz);
    const wheelSpin = new THREE.Group();
    wheelSpin.scale.setScalar(wheelScale);

    const tread = new THREE.Mesh(tireTreadGeo, tireMat);
    tread.castShadow = true;
    const outerWall = new THREE.Mesh(tireWallGeo, tireMat);
    outerWall.position.x = wx > 0 ? 0.072 : -0.072;
    const barrel = new THREE.Mesh(alloyBarrelGeo, trimBlackMat);
    const hub = new THREE.Mesh(alloyHubGeo, activeRimMat);
    const rimLip = new THREE.Mesh(alloyLipGeo, chromeMat);
    rimLip.position.x = wx > 0 ? 0.106 : -0.106;
    const disc = new THREE.Mesh(brakeDiscGeo, brakeDiscMat);
    wheelSpin.add(tread, outerWall, barrel, hub, rimLip, disc);

    // Authentic 8-spoke alloy rims on Daewoo Matiz (matching reference photo!), 5-spoke on others
    const spokeCount = carId === 'matiz' ? 4 : 5;
    for (let k = 0; k < spokeCount; k++) {
      const spoke = new THREE.Mesh(alloySpokeGeo, activeRimMat);
      spoke.rotation.x = (k / spokeCount) * Math.PI;
      if (carId === 'matiz') spoke.scale.set(1, 0.86, 0.78);
      spoke.position.x = wx > 0 ? 0.1 : -0.1;
      wheelSpin.add(spoke);
    }

    if (s.redCalipers && isFront) {
      const caliper = new THREE.Mesh(
        trackGeo(new THREE.CapsuleGeometry(0.048, 0.08, 4, 8)),
        caliperRedMat,
      );
      caliper.position.set(wx > 0 ? 0.03 : -0.03, 0.08 * wheelScale, -0.1 * wheelScale);
      pivot.add(caliper);
    }

    pivot.add(wheelSpin);
    root.add(pivot);
    wheels.push(wheelSpin);
    if (isFront) frontSteerPivots.push(pivot);
  }

  // 6. INTERACTIVE 3D HINGED DOORS, HOOD, TRUNK, CABIN SALON & VISUAL TUNING (player hero car!)
  let leftDoorPivot: THREE.Group | undefined;
  let rightDoorPivot: THREE.Group | undefined;
  let leftWindowMesh: THREE.Mesh | undefined;
  let rightWindowMesh: THREE.Mesh | undefined;
  let hoodPivot: THREE.Group | undefined;
  let trunkPivot: THREE.Group | undefined;
  let steeringWheel: THREE.Object3D | undefined;
  let gearShifter: THREE.Object3D | undefined;
  let cabinLightMat: THREE.MeshStandardMaterial | undefined;
  let upgradeRing: THREE.Mesh | undefined;
  let upgradeRingMat: THREE.MeshBasicMaterial | undefined;
  const brakeGlowMats: THREE.MeshStandardMaterial[] = [];
  const enginePistons: THREE.Object3D[] = [];
  const engineGears: THREE.Object3D[] = [];
  let applyVisualTuning: ((t: CarVisualTuning) => void) | undefined;
  const salonEyeY = beltY + s.cabinH * 0.56;
  const salonEyeZ = cabFrontZ - 0.9;

  if (isPlayerTaxi) {
    const carGlassMat = trackMat(glassMat.clone());
    carGlassMat.side = THREE.FrontSide;
    glassCore.material = carGlassMat;

    const rimCustomMat = trackMat((s.darkRims ? alloyDarkMat : alloySilverMat).clone());
    for (const w of wheels) {
      w.traverse((obj) => {
        if (obj instanceof THREE.Mesh && (obj.material === alloySilverMat || obj.material === alloyDarkMat)) {
          obj.material = rimCustomMat;
        }
      });
    }

    // Detailed Cabin Interior (seats, dashboard, gauge cluster, center console, rotating steering wheel)
    const seatMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.78, metalness: 0.05 }));
    const dashMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.62, metalness: 0.14 }));
    const gaugeMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x0ea5e9,
        emissive: 0x38bdf8,
        emissiveIntensity: 0.75,
        roughness: 0.25,
      }),
    );

    const interiorGroup = new THREE.Group();
    const dash = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(cabinWid - 0.16, 0.24, 0.42)), dashMat);
    dash.position.set(0, beltY + 0.06, cabFrontZ - 0.26);
    const cluster = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(0.32, 0.11)), gaugeMat);
    cluster.position.set(cabinWid * 0.22, beltY + 0.11, cabFrontZ - 0.475);
    cluster.rotation.y = Math.PI;
    const screen = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(0.24, 0.14)), gaugeMat);
    screen.position.set(0, beltY + 0.12, cabFrontZ - 0.475);
    screen.rotation.y = Math.PI;
    interiorGroup.add(dash, cluster, screen);

    // Driver & Passenger front seats
    for (const sx of [-0.34, 0.34]) {
      const seatBase = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.42, 0.12, 0.44)), seatMat);
      seatBase.position.set(sx, botY + 0.28, cabFrontZ - 0.85);
      const seatBack = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.4, 0.56, 0.1)), seatMat);
      seatBack.position.set(sx, botY + 0.58, cabFrontZ - 1.04);
      seatBack.rotation.x = -0.18;
      const headrest = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.2, 0.16, 0.09)), seatMat);
      headrest.position.set(sx, botY + 0.94, cabFrontZ - 1.08);
      interiorGroup.add(seatBase, seatBack, headrest);
    }

    // Rear bench seat + headrests + interior rearview mirror (visible through clear glass!)
    const rearBenchBase = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(cabinWid - 0.24, 0.14, 0.44)), seatMat);
    rearBenchBase.position.set(0, botY + 0.3, cabRearZ + 0.42);
    const rearBenchBack = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(cabinWid - 0.24, 0.52, 0.12)), seatMat);
    rearBenchBack.position.set(0, botY + 0.58, cabRearZ + 0.22);
    rearBenchBack.rotation.x = -0.14;
    const rearHrL = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.18, 0.13, 0.08)), seatMat);
    rearHrL.position.set(-0.28, botY + 0.9, cabRearZ + 0.17);
    const rearHrR = rearHrL.clone();
    rearHrR.position.x = 0.28;
    const mirrorStem = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.02, 0.09, 0.02)), dashMat);
    mirrorStem.position.set(0, roofY - 0.12, roofFrontZ - 0.16);
    const innerMirror = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.18, 0.055, 0.025)), dashMat);
    innerMirror.position.set(0, roofY - 0.17, roofFrontZ - 0.18);
    // Floor carpet so cabin interior looks grounded through glass & open doors
    const cabinFloor = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(cabinWid - 0.08, 0.04, Math.max(0.8, cabFrontZ - cabRearZ - 0.1))),
      dashMat,
    );
    cabinFloor.position.set(0, botY + 0.14, (cabFrontZ + cabRearZ) / 2);
    interiorGroup.add(rearBenchBase, rearBenchBack, rearHrL, rearHrR, mirrorStem, innerMirror, cabinFloor);

    // Center console armrest + animated gear shifter pivot
    const consoleBox = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.22, 0.24, 0.72)), dashMat);
    consoleBox.position.set(0, botY + 0.26, cabFrontZ - 0.74);
    const shifterPivot = new THREE.Group();
    shifterPivot.position.set(0, botY + 0.36, cabFrontZ - 0.54);
    const shifter = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.015, 0.018, 0.18, 8)), chromeMat);
    shifter.position.set(0, 0.09, 0);
    const shiftKnob = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.028, 10, 8)), caliperRedMat);
    shiftKnob.position.set(0, 0.19, 0);
    shifterPivot.add(shifter, shiftKnob);
    interiorGroup.add(consoleBox, shifterPivot);
    gearShifter = shifterPivot;

    // Warm dome courtesy cabin light (illuminates interior when doors swing open!)
    cabinLightMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xfff7d6,
        emissive: 0xfbbf24,
        emissiveIntensity: 0.08,
        roughness: 0.3,
      }),
    );
    const domeLight = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.18, 0.025, 0.1)), cabinLightMat);
    domeLight.position.set(0, roofY - 0.08, (roofFrontZ + roofRearZ) / 2);
    interiorGroup.add(domeLight);

    // Animated 3-spoke Steering Wheel (left-hand drive Uzbekistan +X, turns smoothly with steerAngle!)
    const swGroup = new THREE.Group();
    swGroup.position.set(0.34, beltY + 0.14, cabFrontZ - 0.52);
    swGroup.rotation.x = 0.34;
    const swRim = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.145, 0.02, 10, 22)), dashMat);
    const swHub = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.048, 0.048, 0.035, 12)), dashMat);
    swHub.rotation.x = Math.PI / 2;
    const swSpoke = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.26, 0.026, 0.02)), alloySilverMat);
    const swSpokeLow = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.026, 0.13, 0.02)), alloySilverMat);
    swSpokeLow.position.set(0, -0.065, 0);
    swGroup.add(swRim, swHub, swSpoke, swSpokeLow);
    interiorGroup.add(swGroup);
    steeringWheel = swGroup;

    // Place interior clearly visible through clear windows & when doors swing open
    interiorGroup.position.y = 0.02;
    bodyGroup.add(interiorGroup);

    // Expanding 3D golden-cyan tuning upgrade aura ring (flashes after paint / rim / engine upgrade!)
    upgradeRingMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    );
    upgradeRing = new THREE.Mesh(
      trackGeo(new THREE.RingGeometry(Math.max(s.bodyWid, s.bodyLen) * 0.36, Math.max(s.bodyWid, s.bodyLen) * 0.48, 40)),
      upgradeRingMat,
    );
    upgradeRing.rotation.x = -Math.PI / 2;
    upgradeRing.position.y = 0.14;
    upgradeRing.visible = false;
    root.add(upgradeRing);

    // Hinged Left & Right Front Doors with sliding power window glass!
    const doorLen = Math.min(1.06, Math.max(0.76, (cabFrontZ - cabRearZ) * 0.48));
    const doorH = s.beltH * 0.78;
    const buildDoorPivot = (side: -1 | 1): { pivot: THREE.Group; winMesh: THREE.Mesh } => {
      const pivot = new THREE.Group();
      pivot.position.set(side * (s.bodyWid / 2 + 0.008), botY + s.beltH * 0.52, cabFrontZ - 0.1);
      const panel = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.06, doorH, doorLen)), paintMat);
      panel.position.set(0, 0, -doorLen / 2);
      const innerCard = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.04, doorH * 0.88, doorLen * 0.9)), seatMat);
      innerCard.position.set(-side * 0.035, 0, -doorLen / 2);
      const winH = s.cabinH * 0.68;
      const winBaseY = doorH / 2 + winH * 0.5;
      const winFrame = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.032, winH, doorLen * 0.86)), carGlassMat);
      winFrame.position.set(-side * 0.036, winBaseY, -doorLen / 2 - 0.03);
      winFrame.userData.baseY = winBaseY;
      winFrame.userData.slideDist = winH * 0.82;
      // Subtle top window edge chrome strip for crisp open/close readability
      const edgeTrim = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.04, 0.022, doorLen * 0.86)), chromeMat);
      edgeTrim.position.set(0, winH / 2, 0);
      winFrame.add(edgeTrim);
      const handle = new THREE.Mesh(trackGeo(new THREE.CapsuleGeometry(0.018, 0.14, 3, 6)), chromeMat);
      handle.rotation.x = Math.PI / 2;
      handle.position.set(side * 0.038, doorH * 0.28, -doorLen + 0.22);
      pivot.add(panel, innerCard, winFrame, handle);
      return { pivot, winMesh: winFrame };
    };
    const leftBuilt = buildDoorPivot(-1);
    const rightBuilt = buildDoorPivot(1);
    leftDoorPivot = leftBuilt.pivot;
    rightDoorPivot = rightBuilt.pivot;
    leftWindowMesh = leftBuilt.winMesh;
    rightWindowMesh = rightBuilt.winMesh;
    bodyGroup.add(leftDoorPivot, rightDoorPivot);

    // Hinged Hood Panel + Engine bay underneath
    const hoodBay = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(s.bodyWid * 0.7, 0.12, Math.max(0.35, s.hoodLen * 0.74))),
      trimBlackMat,
    );
    hoodBay.position.set(0, beltY - 0.01, cabFrontZ + s.hoodLen * 0.42);
    const engineZ = cabFrontZ + s.hoodLen * 0.42;
    const engineBlock = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(s.bodyWid * 0.42, 0.14, Math.max(0.28, s.hoodLen * 0.48))),
      alloySilverMat,
    );
    engineBlock.position.set(0, beltY + 0.04, engineZ);
    bodyGroup.add(hoodBay, engineBlock);

    // Animated mechanical engine bay: 4 reciprocating pistons, chrome intake rails, 2 spinning timing gears
    const pistonMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.92, roughness: 0.2 }));
    const gearMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.85, roughness: 0.28 }));
    const intakeRailMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xdc2626, metalness: 0.65, roughness: 0.3 }));
    const pistonGeo = trackGeo(new THREE.CylinderGeometry(0.052, 0.052, 0.09, 10));
    const pistonSpacing = Math.min(0.16, Math.max(0.1, s.hoodLen * 0.11));
    for (let i = 0; i < 4; i++) {
      const pMesh = new THREE.Mesh(pistonGeo, pistonMat);
      const pzOffset = engineZ + (i - 1.5) * pistonSpacing;
      pMesh.position.set(0, beltY + 0.11, pzOffset);
      pMesh.userData.baseY = beltY + 0.11;
      bodyGroup.add(pMesh);
      enginePistons.push(pMesh);
    }
    for (const side of [-1, 1]) {
      const rail = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(0.055, 0.045, Math.max(0.26, s.hoodLen * 0.42))),
        intakeRailMat,
      );
      rail.position.set(side * (s.bodyWid * 0.16), beltY + 0.125, engineZ);
      bodyGroup.add(rail);
    }
    const gearGeo = trackGeo(new THREE.CylinderGeometry(0.068, 0.068, 0.028, 8));
    gearGeo.rotateX(Math.PI / 2);
    for (let gi = 0; gi < 2; gi++) {
      const gearGroup = new THREE.Group();
      const wheelMesh = new THREE.Mesh(gearGeo, gearMat);
      const crossBar = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.15, 0.018, 0.032)), alloySilverMat);
      gearGroup.add(wheelMesh, crossBar);
      gearGroup.position.set(
        gi === 0 ? -0.075 : 0.075,
        beltY + 0.085,
        engineZ + Math.max(0.16, s.hoodLen * 0.25),
      );
      bodyGroup.add(gearGroup);
      engineGears.push(gearGroup);
    }

    hoodPivot = new THREE.Group();
    hoodPivot.position.set(0, beltY + 0.035, cabFrontZ - 0.02);
    const hoodPanel = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(s.bodyWid * 0.84, 0.045, Math.max(0.4, s.hoodLen * 0.88))),
      paintMat,
    );
    hoodPanel.position.set(0, 0.02, s.hoodLen * 0.44);
    hoodPivot.add(hoodPanel);
    bodyGroup.add(hoodPivot);

    // Hinged Trunk Lid
    trunkPivot = new THREE.Group();
    const lidLen = s.isHatchback ? 0.56 : Math.max(0.42, s.trunkLen * 0.88);
    trunkPivot.position.set(0, beltY + (s.isHatchback ? s.cabinH * 0.86 : 0.04), s.isHatchback ? roofRearZ : cabRearZ + 0.02);
    const trunkPanel = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(s.bodyWid * 0.78, 0.045, lidLen)),
      paintMat,
    );
    trunkPanel.position.set(0, s.isHatchback ? -0.14 : 0.02, -lidLen * 0.48);
    if (s.isHatchback) trunkPanel.rotation.x = 0.95;
    trunkPivot.add(trunkPanel);
    bodyGroup.add(trunkPivot);

    // Visual Tuning Meshes (Spoiler Lip, GT Wing, Sport Front Bumper Splitter)
    const lipWing = new THREE.Mesh(trackGeo(makeRoundedBarGeo(s.bodyWid * 0.76, 0.024, 8)), paintMat);
    lipWing.scale.set(1, 0.65, 2.0);
    lipWing.position.set(0, s.isHatchback ? roofY + 0.04 : beltY + 0.09, s.isHatchback ? roofRearZ - 0.04 : -halfL + 0.14);
    lipWing.visible = false;
    bodyGroup.add(lipWing);

    const gtWingGroup = new THREE.Group();
    const gtBar = new THREE.Mesh(trackGeo(makeRoundedBarGeo(s.bodyWid * 0.96, 0.032, 8)), trimBlackMat);
    gtBar.scale.set(1, 0.55, 2.5);
    const gtY = s.isHatchback ? roofY + 0.16 : beltY + 0.28;
    const gtZ = s.isHatchback ? roofRearZ - 0.12 : -halfL + 0.12;
    gtBar.position.set(0, gtY, gtZ);
    for (const sx of [-0.46, 0.46]) {
      const st = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.05, 0.22, 0.12)), trimBlackMat);
      st.position.set(sx, gtY - 0.1, gtZ + 0.02);
      const endPlate = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.03, 0.16, 0.28)), paintMat);
      endPlate.position.set(sx > 0 ? s.bodyWid * 0.49 : -s.bodyWid * 0.49, gtY + 0.02, gtZ);
      gtWingGroup.add(st, endPlate);
    }
    gtWingGroup.add(gtBar);
    gtWingGroup.visible = false;
    bodyGroup.add(gtWingGroup);

    // High-downforce twin-plane aerodynamic carbon wing spoiler
    const aeroWingGroup = new THREE.Group();
    const aeroY = s.isHatchback ? roofY + 0.22 : beltY + 0.38;
    const aeroZ = s.isHatchback ? roofRearZ - 0.18 : -halfL + 0.08;
    const aeroMain = new THREE.Mesh(trackGeo(makeRoundedBarGeo(s.bodyWid * 1.06, 0.036, 8)), trimBlackMat);
    aeroMain.scale.set(1, 0.52, 2.9);
    aeroMain.position.set(0, aeroY, aeroZ);
    const aeroUpper = new THREE.Mesh(trackGeo(makeRoundedBarGeo(s.bodyWid * 1.02, 0.024, 8)), caliperRedMat);
    aeroUpper.scale.set(1, 0.45, 2.1);
    aeroUpper.position.set(0, aeroY + 0.11, aeroZ - 0.08);
    aeroUpper.rotation.x = 0.18;
    for (const sx of [-0.42, 0.42]) {
      const pylon = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.05, 0.32, 0.14)), trimBlackMat);
      pylon.position.set(sx, aeroY - 0.14, aeroZ + 0.04);
      pylon.rotation.x = 0.14;
      aeroWingGroup.add(pylon);
    }
    for (const sx of [-s.bodyWid * 0.535, s.bodyWid * 0.535]) {
      const endPlate = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.035, 0.24, 0.36)), trimBlackMat);
      endPlate.position.set(sx, aeroY + 0.04, aeroZ - 0.02);
      const endAccent = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.04, 0.045, 0.32)), caliperRedMat);
      endAccent.position.set(sx, aeroY + 0.12, aeroZ - 0.02);
      aeroWingGroup.add(endPlate, endAccent);
    }
    aeroWingGroup.add(aeroMain, aeroUpper);
    aeroWingGroup.visible = false;
    bodyGroup.add(aeroWingGroup);

    const sportBumperGroup = new THREE.Group();
    const splitter = new THREE.Mesh(trackGeo(makeRoundedBarGeo(s.bodyWid * 1.04, 0.048, 8)), trimBlackMat);
    splitter.scale.set(1, 0.45, 2.4);
    splitter.position.set(0, botY - 0.01, frontFaceZ + 0.06);
    const splitterAccent = new THREE.Mesh(trackGeo(makeRoundedBarGeo(s.bodyWid * 0.96, 0.014, 6)), caliperRedMat);
    splitterAccent.position.set(0, botY + 0.01, frontFaceZ + 0.14);
    sportBumperGroup.add(splitter, splitterAccent);
    sportBumperGroup.visible = false;
    bodyGroup.add(sportBumperGroup);

    applyVisualTuning = (t: CarVisualTuning) => {
      // Rims finish
      if (t.rims === 'gold') {
        rimCustomMat.color.setHex(0xeab308);
        rimCustomMat.metalness = 0.94;
        rimCustomMat.roughness = 0.16;
      } else if (t.rims === 'chrome') {
        rimCustomMat.color.setHex(0xf8fafc);
        rimCustomMat.metalness = 1.0;
        rimCustomMat.roughness = 0.06;
      } else if (t.rims === 'bronze') {
        rimCustomMat.color.setHex(0xb45309);
        rimCustomMat.metalness = 0.88;
        rimCustomMat.roughness = 0.22;
      } else if (t.rims === 'carbon') {
        rimCustomMat.color.setHex(0x0b1220);
        rimCustomMat.metalness = 0.55;
        rimCustomMat.roughness = 0.18;
      } else if (t.rims === 'black') {
        rimCustomMat.color.setHex(0x1e293b);
        rimCustomMat.metalness = 0.72;
        rimCustomMat.roughness = 0.26;
      } else if (t.rims === 'sport') {
        rimCustomMat.color.setHex(0x64748b);
        rimCustomMat.metalness = 0.9;
        rimCustomMat.roughness = 0.18;
      } else {
        rimCustomMat.color.setHex(0xe2e8f0);
        rimCustomMat.metalness = 0.88;
        rimCustomMat.roughness = 0.2;
      }

      // Spoiler (none / lip / gt / aero)
      lipWing.visible = t.spoiler === 'lip';
      gtWingGroup.visible = t.spoiler === 'gt';
      aeroWingGroup.visible = t.spoiler === 'aero';

      // Neon underglow
      underglowMode = t.underglow ?? 'none';
      if (underglowMat && underglowPad) {
        if (underglowMode === 'none') {
          underglowPad.visible = false;
          underglowMat.opacity = 0;
          underglowMat.userData.rainbow = false;
        } else {
          const hexMap: Record<string, number> = {
            cyan: 0x22d3ee,
            blue: 0x3b82f6,
            ice: 0xbae6fd,
            emerald: 0x10b981,
            purple: 0xa855f7,
            pink: 0xec4899,
            red: 0xf43f5e,
            orange: 0xf97316,
            gold: 0xfacc15,
            white: 0xf8fafc,
            rainbow: 0x38bdf8,
          };
          underglowMat.color.setHex(hexMap[underglowMode] ?? 0x22d3ee);
          underglowMat.opacity = 0.52;
          underglowMat.userData.rainbow = underglowMode === 'rainbow';
          underglowPad.visible = true;
        }
      }

      // Sport front bumper splitter
      sportBumperGroup.visible = t.bumper === 'sport';

      // Headlights color
      if (t.headlights === 'xenon') {
        headlightMat.color.setHex(0xe0f2fe);
        headlightMat.emissive.setHex(0x38bdf8);
        for (const bm of headlightBeamMats) bm.color.setHex(0xbae6fd);
      } else if (t.headlights === 'amber') {
        headlightMat.color.setHex(0xfef3c7);
        headlightMat.emissive.setHex(0xf59e0b);
        for (const bm of headlightBeamMats) bm.color.setHex(0xfde68a);
      } else {
        headlightMat.color.setHex(0xfffbeb);
        headlightMat.emissive.setHex(0xfff0b3);
        for (const bm of headlightBeamMats) bm.color.setHex(0xfff6d1);
      }

      // Window tint (real physical translucent glass opacity!)
      if (t.tint === 'light') {
        carGlassMat.color.setHex(0x476b8e);
        carGlassMat.opacity = 0.30;
      } else if (t.tint === 'black') {
        carGlassMat.color.setHex(0x070d16);
        carGlassMat.opacity = 0.78;
      } else {
        carGlassMat.color.setHex(0x1e354d);
        carGlassMat.opacity = 0.44;
      }

      // Interior upholstery color
      const intHex =
        t.interior === 'beige'
          ? 0xd6c3a5
          : t.interior === 'red'
            ? 0x991b1b
            : t.interior === 'blue'
              ? 0x1e40af
              : 0x1e293b;
      seatMat.color.setHex(intHex);
    };
  }

  return {
    root,
    bodyGroup,
    wheels,
    frontSteerPivots,
    headlightMats: [headlightMat],
    taillightMats,
    leftSignalMat,
    rightSignalMat,
    headlightBeamMats,
    exhaustGlowMats,
    exhaustFlameMeshes,
    frontWipers,
    underglowMat,
    taxiLampMat,
    taxiHaloMat,
    paintMat,
    leftDoorPivot,
    rightDoorPivot,
    leftWindowMesh,
    rightWindowMesh,
    hoodPivot,
    trunkPivot,
    steeringWheel,
    gearShifter,
    cabinLightMat,
    upgradeRing,
    upgradeRingMat,
    brakeGlowMats,
    salonEyeY,
    salonEyeZ,
    enginePistons,
    engineGears,
    applyVisualTuning,
    dispose: () => {
      for (const g of ownedGeos) g.dispose();
      for (const m of ownedMats) m.dispose();
    },
  };
}

function createV07DecalTexture(text: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, 256, 128);
    ctx.fillStyle = 'rgba(232, 230, 214, 0.94)';
    ctx.font = 'bold 76px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 128, 66);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * 3D V-07 Armored Tactical Police Vehicle (matching all 4 attached reference views!)
 */
export function buildPoliceVehicle(textures: ProceduralTextureSet): VehicleRig {
  const root = new THREE.Group();
  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  const ownedGeos: THREE.BufferGeometry[] = [];
  const ownedMats: THREE.Material[] = [];
  const ownedTex: THREE.Texture[] = [];
  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    ownedGeos.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    ownedMats.push(m);
    return m;
  };

  const oliveMat = trackMat(
    new THREE.MeshPhysicalMaterial({ color: 0x4b4e3c, roughness: 0.72, metalness: 0.16, clearcoat: 0.08 }),
  );
  const oliveDarkMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x35382c, roughness: 0.78, metalness: 0.18 }),
  );
  const gunmetalMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x262926, roughness: 0.54, metalness: 0.62 }),
  );
  const brassMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xc59a38, roughness: 0.34, metalness: 0.85 }),
  );
  const armorGlassMat = trackMat(
    new THREE.MeshPhysicalMaterial({ color: 0x162028, roughness: 0.18, metalness: 0.35, clearcoat: 0.85 }),
  );
  const hlMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xfffbeb, emissive: 0xfef3c7, emissiveIntensity: 1.5, roughness: 0.16 }),
  );
  const tlMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xdc2626, emissive: 0xef4444, emissiveIntensity: 1.25, roughness: 0.18 }),
  );
  const leftSignalMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xf59e0b, emissiveIntensity: 0.15, roughness: 0.25 }),
  );
  const rightSignalMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xf59e0b, emissiveIntensity: 0.15, roughness: 0.25 }),
  );
  const policeRedMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xef4444, emissiveIntensity: 3.0, roughness: 0.12 }),
  );
  const policeBlueMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x3b82f6, emissive: 0x2563eb, emissiveIntensity: 0.35, roughness: 0.12 }),
  );

  const shadowPlane = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(3.2, 6.4)),
    trackMat(
      new THREE.MeshBasicMaterial({ map: textures.contactShadow, transparent: true, depthWrite: false, opacity: 0.82 }),
    ),
  );
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.y = 0.04;
  root.add(shadowPlane);

  const hullShape = new THREE.Shape();
  hullShape.moveTo(-2.38, 0.56);
  hullShape.lineTo(2.44, 0.56);
  hullShape.lineTo(2.58, 0.88);
  hullShape.lineTo(1.76, 1.38);
  hullShape.lineTo(1.42, 1.98);
  hullShape.lineTo(-2.38, 1.98);
  hullShape.closePath();

  const hull = new THREE.Mesh(trackGeo(makeExtrudedSideShape(hullShape, 2.16, 0.04, 2)), oliveMat);
  hull.castShadow = true;
  hull.receiveShadow = true;
  bodyGroup.add(hull);

  const belly = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.86, 0.34, 4.4)), oliveDarkMat);
  belly.position.set(0, 0.48, -0.05);
  const rearBumper = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.38, 0.28, 0.32)), oliveMat);
  rearBumper.position.set(0, 0.62, -2.56);
  const towHitch = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.24, 0.14, 0.22)), gunmetalMat);
  towHitch.position.set(0, 0.46, -2.72);
  const frontBumper = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.38, 0.3, 0.36)), oliveMat);
  frontBumper.position.set(0, 0.66, 2.54);
  const bullbarTop = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.036, 0.036, 1.96, 10)), gunmetalMat);
  bullbarTop.rotation.z = Math.PI / 2;
  bullbarTop.position.set(0, 1.06, 2.66);
  bodyGroup.add(belly, rearBumper, towHitch, frontBumper, bullbarTop);

  const hoodVent = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.76, 0.06, 0.56)), oliveDarkMat);
  hoodVent.position.set(0, 1.22, 2.04);
  hoodVent.rotation.x = 0.52;
  bodyGroup.add(hoodVent);
  const windshieldVisor = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.04, 0.09, 0.18)), oliveMat);
  windshieldVisor.position.set(0, 1.96, 1.54);
  const windshieldGlass = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.78, 0.48, 0.08)), armorGlassMat);
  windshieldGlass.position.set(0, 1.69, 1.59);
  windshieldGlass.rotation.x = -0.5;
  bodyGroup.add(windshieldVisor, windshieldGlass);

  const v07Tex = createV07DecalTexture('V-07');
  ownedTex.push(v07Tex);
  const v07Mat = trackMat(new THREE.MeshBasicMaterial({ map: v07Tex, transparent: true }));
  const v07Geo = trackGeo(new THREE.PlaneGeometry(0.56, 0.28));
  for (const side of [-1, 1]) {
    const decal = new THREE.Mesh(v07Geo, v07Mat);
    decal.rotation.y = side === 1 ? Math.PI / 2 : -Math.PI / 2;
    decal.position.set(side * 1.132, 1.25, 0.96);
    bodyGroup.add(decal);
  }
  const rearDecal = new THREE.Mesh(v07Geo, v07Mat);
  rearDecal.rotation.y = Math.PI;
  rearDecal.position.set(0, 1.18, -2.465);
  bodyGroup.add(rearDecal);

  for (const side of [-1, 1]) {
    const doorWin = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.05, 0.26, 0.44)), armorGlassMat);
    doorWin.position.set(side * 1.115, 1.56, 0.98);
    const mirrorArm = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.24, 0.04, 0.04)), gunmetalMat);
    mirrorArm.position.set(side * 1.24, 1.56, 1.44);
    const mirrorHead = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.1, 0.22, 0.14)), oliveDarkMat);
    mirrorHead.position.set(side * 1.34, 1.56, 1.44);
    const stepFrame = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.32, 0.06, 0.72)), gunmetalMat);
    stepFrame.position.set(side * 1.22, 0.48, 0.46);
    bodyGroup.add(doorWin, mirrorArm, mirrorHead, stepFrame);

    for (const hz of [0.06, -0.84, -1.72]) {
      const hatch = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.07, 0.62, 0.74)), oliveMat);
      hatch.position.set(side * 1.11, 1.42, hz);
      const hatchRim = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.04, 0.68, 0.8)), oliveDarkMat);
      hatchRim.position.set(side * 1.095, 1.42, hz);
      bodyGroup.add(hatchRim, hatch);
    }
    const sideBox = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.22, 0.34, 0.68)), oliveDarkMat);
    sideBox.position.set(side * 1.18, 0.94, -1.96);
    bodyGroup.add(sideBox);

    const spot = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.09, 0.09, 0.12, 12)), hlMat);
    spot.rotation.x = Math.PI / 2;
    spot.position.set(side * 0.56, 1.14, 2.68);
    const hl = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.11, 0.11, 0.08, 12)), hlMat);
    hl.rotation.x = Math.PI / 2;
    hl.position.set(side * 0.88, 0.88, 2.58);
    const tlPod = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.11, 0.11, 0.22, 12)), oliveDarkMat);
    tlPod.rotation.x = Math.PI / 2;
    tlPod.position.set(side * 0.96, 1.06, -2.52);
    const tlLens = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.085, 0.085, 0.04, 12)), tlMat);
    tlLens.rotation.x = Math.PI / 2;
    tlLens.position.set(side * 0.96, 1.06, -2.635);
    const sig = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.055, 8, 8)),
      side === -1 ? leftSignalMat : rightSignalMat,
    );
    sig.position.set(side * 1.06, 0.72, 2.58);
    bodyGroup.add(spot, hl, tlPod, tlLens, sig);

    for (const wz of [1.46, -1.48]) {
      const flare = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.64, 0.08, 8, 18, Math.PI)), oliveMat);
      flare.rotation.y = Math.PI / 2;
      flare.position.set(side * 1.1, 0.56, wz);
      bodyGroup.add(flare);
    }
  }

  const rearDoor = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.16, 1.08, 0.12)), oliveDarkMat);
  rearDoor.position.set(0, 1.32, -2.41);
  const rearWin = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.46, 0.18, 0.04)), armorGlassMat);
  rearWin.position.set(0, 1.66, -2.475);
  bodyGroup.add(rearDoor, rearWin);

  const frontHatch = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.62, 0.08, 0.62)), oliveDarkMat);
  frontHatch.position.set(-0.08, 2.02, 0.94);
  const cupola = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.16, 0.19, 0.14, 14)), oliveDarkMat);
  cupola.position.set(0.56, 2.05, 1.06);
  const midBox = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.48, 0.24, 0.58)), oliveDarkMat);
  midBox.position.set(-0.56, 2.1, 0.26);
  const sideCanister = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.11, 0.11, 1.16, 14)), oliveMat);
  sideCanister.rotation.x = Math.PI / 2;
  sideCanister.position.set(0.84, 2.1, -0.78);
  bodyGroup.add(frontHatch, cupola, midBox, sideCanister);

  for (const bx of [-0.62, 0.62]) {
    const cargoBox = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.38, 0.44, 0.34)), oliveDarkMat);
    cargoBox.position.set(bx, 2.2, -1.96);
    bodyGroup.add(cargoBox);
  }

  const lightBarBase = new THREE.Mesh(trackGeo(makeRoundedBarGeo(1.36, 0.05, 8)), gunmetalMat);
  lightBarBase.position.set(0, 2.04, 1.38);
  const redLamp = new THREE.Mesh(trackGeo(makeRoundedBarGeo(0.54, 0.085, 10)), policeRedMat);
  redLamp.position.set(-0.34, 2.14, 1.38);
  const blueLamp = new THREE.Mesh(trackGeo(makeRoundedBarGeo(0.54, 0.085, 10)), policeBlueMat);
  blueLamp.position.set(0.34, 2.14, 1.38);
  bodyGroup.add(lightBarBase, redLamp, blueLamp);

  const antennas: THREE.Object3D[] = [];
  for (const ax of [-0.94, 0.94]) {
    const antPivot = new THREE.Group();
    antPivot.position.set(ax, 2.0, -2.24);
    const antBase = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.045, 0.06, 0.16, 8)), gunmetalMat);
    antBase.position.y = 0.08;
    const antWhip = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.008, 0.018, 1.24, 6)), gunmetalMat);
    antWhip.position.y = 0.72;
    antWhip.rotation.x = -0.14;
    antPivot.add(antBase, antWhip);
    bodyGroup.add(antPivot);
    antennas.push(antPivot);
  }

  const turretPivot = new THREE.Group();
  turretPivot.position.set(0, 2.02, -0.68);
  const turretRing = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.68, 0.72, 0.12, 20)), gunmetalMat);
  turretRing.position.y = 0.06;
  const turretDeck = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.58, 0.58, 0.14, 18)), oliveMat);
  turretDeck.position.y = 0.14;
  const shieldFront = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.84, 0.36, 0.08)), oliveDarkMat);
  shieldFront.position.set(0, 0.34, 0.42);
  const mountPost = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.075, 0.095, 0.44, 10)), gunmetalMat);
  mountPost.position.set(0, 0.4, 0.05);
  const receiver = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.22, 0.22, 0.66)), gunmetalMat);
  receiver.position.set(0, 0.66, 0.08);
  const barrel = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.028, 0.038, 1.18, 10)), gunmetalMat);
  barrel.rotation.x = Math.PI / 2;
  barrel.position.set(0, 0.67, 0.94);
  const ammoBox = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.32, 0.28, 0.26)), oliveDarkMat);
  ammoBox.position.set(-0.46, 0.46, -0.14);
  const brassBelt = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.34, 0.045, 0.07)), brassMat);
  brassBelt.position.set(-0.26, 0.62, -0.02);
  brassBelt.rotation.z = -0.35;
  turretPivot.add(turretRing, turretDeck, shieldFront, mountPost, receiver, barrel, ammoBox, brassBelt);
  bodyGroup.add(turretPivot);

  const wheels: THREE.Object3D[] = [];
  const frontSteerPivots: THREE.Object3D[] = [];
  const wheelScale = 0.56 / 0.32;
  const wheelPositions: Array<[number, number, boolean]> = [
    [-1.08, 1.46, true],
    [1.08, 1.46, true],
    [-1.08, -1.48, false],
    [1.08, -1.48, false],
  ];

  for (const [wx, wz, isFront] of wheelPositions) {
    const pivot = new THREE.Group();
    pivot.position.set(wx, 0.56, wz);
    const wheelSpin = new THREE.Group();
    wheelSpin.scale.setScalar(wheelScale * 0.94);
    const tread = new THREE.Mesh(tireTreadGeo, tireMat);
    tread.castShadow = true;
    const outerWall = new THREE.Mesh(tireWallGeo, tireMat);
    outerWall.position.x = wx > 0 ? 0.08 : -0.08;
    const rimBarrel = new THREE.Mesh(alloyBarrelGeo, oliveDarkMat);
    const rimHub = new THREE.Mesh(alloyHubGeo, gunmetalMat);
    wheelSpin.add(tread, outerWall, rimBarrel, rimHub);
    for (let k = 0; k < 10; k++) {
      const ang = (k / 10) * Math.PI * 2;
      const lug = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.015, 0.015, 0.05, 6)), oliveMat);
      lug.rotation.z = Math.PI / 2;
      lug.position.set(wx > 0 ? 0.115 : -0.115, Math.sin(ang) * 0.125, Math.cos(ang) * 0.125);
      wheelSpin.add(lug);
    }
    pivot.add(wheelSpin);
    root.add(pivot);
    wheels.push(wheelSpin);
    if (isFront) frontSteerPivots.push(pivot);
  }

  const beamMat = trackMat(
    new THREE.MeshBasicMaterial({
      map: sharedBeamTex,
      color: 0xfff6d1,
      transparent: true,
      opacity: 0.18,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
  );
  const beamPlane = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(2.6, 5.4)), beamMat);
  beamPlane.rotation.x = -Math.PI / 2;
  beamPlane.position.set(0, 0.11, 5.1);
  root.add(beamPlane);

  return {
    root,
    bodyGroup,
    wheels,
    frontSteerPivots,
    headlightMats: [hlMat],
    taillightMats: [tlMat],
    leftSignalMat,
    rightSignalMat,
    headlightBeamMats: [beamMat],
    policeRedMat,
    policeBlueMat,
    turretPivot,
    antennas,
    paintMat: oliveMat,
    dispose: () => {
      for (const g of ownedGeos) g.dispose();
      for (const m of ownedMats) m.dispose();
      for (const t of ownedTex) t.dispose();
    },
  };
}

/**
 * Green electric Toshkent BRT city bus with sculpted rounded edges & domed roof!
 */
export function buildCityBus(textures: ProceduralTextureSet): VehicleRig {
  const root = new THREE.Group();
  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);
  const ownedGeos: THREE.BufferGeometry[] = [];
  const ownedMats: THREE.Material[] = [];
  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    ownedGeos.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    ownedMats.push(m);
    return m;
  };

  const paintMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x059669,
      roughness: 0.28,
      metalness: 0.2,
      clearcoat: 0.78,
      envMapIntensity: 0.4,
    }),
  );
  const roofWhiteMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.48 }));
  const hlMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xfffbeb, emissive: 0xfef3c7, emissiveIntensity: 0.9 }),
  );
  const tlMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xdc2626, emissiveIntensity: 0.85 }),
  );

  const shadowPlane = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(3.3, 10.8)),
    trackMat(new THREE.MeshBasicMaterial({ map: textures.contactShadow, transparent: true, depthWrite: false, opacity: 0.74 })),
  );
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.y = 0.04;
  root.add(shadowPlane);

  const busShape = new THREE.Shape();
  busShape.moveTo(-4.6, 0.4);
  busShape.lineTo(4.6, 0.4);
  busShape.quadraticCurveTo(4.88, 0.48, 4.86, 1.5);
  busShape.quadraticCurveTo(4.84, 3.02, 4.35, 3.16);
  busShape.lineTo(-4.5, 3.16);
  busShape.quadraticCurveTo(-4.85, 3.06, -4.85, 1.75);
  busShape.quadraticCurveTo(-4.85, 0.46, -4.6, 0.4);
  busShape.closePath();

  const hull = new THREE.Mesh(trackGeo(makeExtrudedSideShape(busShape, 2.58, 0.14, 4)), paintMat);
  hull.castShadow = true;
  const roof = new THREE.Mesh(trackGeo(makeRoundedBarGeo(2.38, 0.12, 8)), roofWhiteMat);
  roof.scale.set(1, 0.85, 36);
  roof.position.y = 3.24;
  const acUnit = new THREE.Mesh(trackGeo(makeRoundedBarGeo(1.42, 0.16, 8)), roofWhiteMat);
  acUnit.scale.set(1, 0.9, 8.5);
  acUnit.position.set(0, 3.45, 0.6);

  const winShape = new THREE.Shape();
  winShape.moveTo(-4.4, 1.55);
  winShape.lineTo(4.5, 1.55);
  winShape.quadraticCurveTo(4.65, 2.15, 4.3, 2.72);
  winShape.lineTo(-4.4, 2.72);
  winShape.closePath();
  const windowBand = new THREE.Mesh(trackGeo(makeExtrudedSideShape(winShape, 2.62, 0.05, 3)), glassMat);

  const frontSign = new THREE.Mesh(
    trackGeo(makeRoundedBarGeo(1.56, 0.12, 8)),
    trackMat(new THREE.MeshBasicMaterial({ color: 0xfacc15 })),
  );
  frontSign.position.set(0, 2.86, 4.86);

  for (const side of [-1, 1]) {
    const hl = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.16, 12, 10)), hlMat);
    hl.scale.set(1.4, 0.72, 0.55);
    hl.position.set(side * 0.88, 0.82, 4.88);
    const tl = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.16, 12, 10)), tlMat);
    tl.scale.set(1.3, 0.8, 0.55);
    tl.position.set(side * 0.88, 0.94, -4.88);
    bodyGroup.add(hl, tl);
  }
  bodyGroup.add(hull, roof, acUnit, windowBand, frontSign);

  const wheels: THREE.Object3D[] = [];
  for (const [wx, wz] of [[-1.28, 2.9], [1.28, 2.9], [-1.28, -2.9], [1.28, -2.9]]) {
    const wGroup = new THREE.Group();
    wGroup.position.set(wx, 0.42, wz);
    wGroup.scale.setScalar(1.32);
    wGroup.add(
      new THREE.Mesh(tireTreadGeo, tireMat),
      new THREE.Mesh(alloyBarrelGeo, trimBlackMat),
      new THREE.Mesh(alloyHubGeo, alloySilverMat),
    );
    root.add(wGroup);
    wheels.push(wGroup);
  }

  return {
    root,
    bodyGroup,
    wheels,
    frontSteerPivots: [],
    headlightMats: [hlMat],
    taillightMats: [tlMat],
    paintMat,
    dispose: () => {
      for (const g of ownedGeos) g.dispose();
      for (const m of ownedMats) m.dispose();
    },
  };
}

/**
 * Loads a custom user-supplied GLB/GLTF 3D car model (e.g. matiz_3d_model.glb) via GLTFLoader,
 * auto-centers & scales it to fit Toshkent Taxi 3D physics, and attaches shadow, taxi lamp & beam VFX.
 */
export async function loadCustomGlbVehicle(
  source: File | string,
  carId: CarId,
  textures: ProceduralTextureSet,
  isPlayerTaxi: boolean,
): Promise<VehicleRig> {
  const loader = new GLTFLoader();
  const isFile = typeof source !== 'string';
  const url = isFile ? URL.createObjectURL(source) : source;
  try {
    const gltf = await loader.loadAsync(url);
    const model = gltf.scene;
    const s = getSilhouette(carId);
    const root = new THREE.Group();
    const bodyGroup = new THREE.Group();
    root.add(bodyGroup);

    const ownedGeos: THREE.BufferGeometry[] = [];
    const ownedMats: THREE.Material[] = [];
    const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
      ownedGeos.push(g);
      return g;
    };
    const trackMat = <T extends THREE.Material>(m: T): T => {
      ownedMats.push(m);
      return m;
    };

    // Auto-scale largest horizontal dimension to match target car length
    const rawBox = new THREE.Box3().setFromObject(model);
    const rawSize = rawBox.getSize(new THREE.Vector3());
    const maxHoriz = Math.max(0.01, rawSize.x, rawSize.z);
    const scale = s.bodyLen / maxHoriz;
    model.scale.setScalar(scale);
    // Rotate 90deg if model is authored along X instead of Z
    if (rawSize.x > rawSize.z * 1.15) {
      model.rotation.y = Math.PI / 2;
    }

    // Center X/Z and place bottom cleanly at y = 0
    const scaledBox = new THREE.Box3().setFromObject(model);
    const center = scaledBox.getCenter(new THREE.Vector3());
    model.position.x -= center.x;
    model.position.z -= center.z;
    model.position.y -= scaledBox.min.y;

    const finalBox = new THREE.Box3().setFromObject(model);
    const roofY = finalBox.max.y;

    const wheels: THREE.Object3D[] = [];
    model.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        if (/wheel|tire|tyre|rim|gildirak/i.test(mesh.name)) {
          wheels.push(mesh);
        }
      }
    });
    bodyGroup.add(model);

    // Ground contact shadow
    const shadowPlane = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(s.bodyWid * 1.5, s.bodyLen * 1.26)),
      trackMat(
        new THREE.MeshBasicMaterial({
          map: textures.contactShadow,
          transparent: true,
          depthWrite: false,
          opacity: 0.78,
        }),
      ),
    );
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = 0.03;
    root.add(shadowPlane);

    const headlightBeamMats: THREE.MeshBasicMaterial[] = [];
    for (const side of [-1, 1]) {
      const beamMat = trackMat(
        new THREE.MeshBasicMaterial({
          map: sharedBeamTex,
          color: 0xfff6d1,
          transparent: true,
          opacity: 0.16,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          side: THREE.DoubleSide,
        }),
      );
      headlightBeamMats.push(beamMat);
      const beamPlane = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(1.22, 4.6)), beamMat);
      beamPlane.rotation.x = -Math.PI / 2;
      beamPlane.position.set(side * (s.bodyWid * 0.34), 0.11, s.bodyLen / 2 + 2.25);
      root.add(beamPlane);
    }

    let taxiLampMat: THREE.MeshStandardMaterial | undefined;
    let taxiHaloMat: THREE.MeshBasicMaterial | undefined;
    if (isPlayerTaxi) {
      taxiLampMat = trackMat(
        new THREE.MeshStandardMaterial({
          map: textures.taxiSign,
          color: 0xffffff,
          emissive: 0xfacc15,
          emissiveIntensity: 0.85,
          roughness: 0.22,
        }),
      );
      const signLamp = new THREE.Mesh(trackGeo(makeRoundedBarGeo(0.52, 0.11, 12)), taxiLampMat);
      signLamp.position.set(0, roofY + 0.12, 0);
      bodyGroup.add(signLamp);
      taxiHaloMat = trackMat(
        new THREE.MeshBasicMaterial({
          map: sharedGlowTex,
          color: 0xfacc15,
          transparent: true,
          opacity: 0.25,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        }),
      );
      const haloDisc = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(1.15, 1.15)), taxiHaloMat);
      haloDisc.rotation.x = -Math.PI / 2;
      haloDisc.position.set(0, roofY + 0.06, 0);
      bodyGroup.add(haloDisc);
    }

    const dummyPaintMat = trackMat(new THREE.MeshPhysicalMaterial({ color: 0xf5b700 }));
    const dummyHlMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xfffbeb, emissive: 0xfff0b3, emissiveIntensity: 0.9 }));
    const dummyTlMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xdc2626, emissive: 0xb91c1c, emissiveIntensity: 1.0 }));

    return {
      root,
      bodyGroup,
      wheels,
      frontSteerPivots: [],
      headlightMats: [dummyHlMat],
      taillightMats: [dummyTlMat],
      headlightBeamMats,
      taxiLampMat,
      taxiHaloMat,
      paintMat: dummyPaintMat,
      dispose: () => {
        for (const g of ownedGeos) g.dispose();
        for (const m of ownedMats) m.dispose();
        model.traverse((obj) => {
          if ((obj as THREE.Mesh).isMesh) {
            const m = obj as THREE.Mesh;
            m.geometry?.dispose();
            const mat = m.material;
            if (Array.isArray(mat)) mat.forEach((x) => x.dispose());
            else mat?.dispose();
          }
        });
      },
    };
  } finally {
    if (isFile) URL.revokeObjectURL(url);
  }
}

function createYpxDecalTexture(title: string, subtitle: string): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#0f2544';
  ctx.fillRect(0, 0, 256, 128);
  ctx.fillStyle = '#ef4444';
  ctx.fillRect(0, 0, 256, 14);
  ctx.fillStyle = '#1d4ed8';
  ctx.fillRect(0, 114, 256, 14);
  ctx.fillStyle = '#f8fafc';
  ctx.font = '900 58px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(title, 128, 56);
  ctx.fillStyle = '#facc15';
  ctx.font = 'bold 24px system-ui, sans-serif';
  ctx.fillText(subtitle, 128, 96);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Authentic Uzbek YPX Patrol Chevrolet Cobalt sedan with blue/red livery stripes,
 * flashing LED lightbar, front push-bar bumper, YPX decals, and whip antenna.
 */
export function buildCobaltPoliceVehicle(textures: ProceduralTextureSet): VehicleRig {
  const baseRig = buildVehicle('cobalt', 'white', textures, false);
  const ownedGeos: THREE.BufferGeometry[] = [];
  const ownedMats: THREE.Material[] = [];
  const ownedTex: THREE.Texture[] = [];
  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    ownedGeos.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    ownedMats.push(m);
    return m;
  };

  const blueStripeMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.28, metalness: 0.35 }),
  );
  const redStripeMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.3, metalness: 0.28 }),
  );
  const barMetalMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x181c24, roughness: 0.42, metalness: 0.72 }),
  );
  const lightRedMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xef4444, emissiveIntensity: 3.0, roughness: 0.14 }),
  );
  const lightBlueMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x3b82f6, emissive: 0x2563eb, emissiveIntensity: 0.35, roughness: 0.14 }),
  );

  const ypxTex = createYpxDecalTexture('YPX', 'IIV · O‘ZBEKISTON');
  ownedTex.push(ypxTex);
  const ypxMat = trackMat(new THREE.MeshBasicMaterial({ map: ypxTex }));

  // Side royal blue & red livery stripes + YPX door plaques
  for (const side of [-1, 1]) {
    const bStripe = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.04, 0.18, 3.55)), blueStripeMat);
    bStripe.position.set(side * 0.915, 0.62, -0.02);
    const rStripe = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.045, 0.06, 3.55)), redStripeMat);
    rStripe.position.set(side * 0.918, 0.74, -0.02);
    const doorDecal = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(0.76, 0.38)), ypxMat);
    doorDecal.rotation.y = side === 1 ? Math.PI / 2 : -Math.PI / 2;
    doorDecal.position.set(side * 0.94, 0.65, 0.1);
    baseRig.bodyGroup.add(bStripe, rStripe, doorDecal);
  }

  // Hood YPX badge & stripe
  const hoodStripe = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.95, 0.03, 0.62)), blueStripeMat);
  hoodStripe.position.set(0, 0.915, 1.32);
  hoodStripe.rotation.x = 0.08;
  const hoodDecal = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(0.72, 0.36)), ypxMat);
  hoodDecal.rotation.x = -Math.PI / 2 + 0.08;
  hoodDecal.position.set(0, 0.94, 1.32);
  baseRig.bodyGroup.add(hoodStripe, hoodDecal);

  // Low-profile flashing Red/Blue YPX roof lightbar
  const lbBase = new THREE.Mesh(trackGeo(makeRoundedBarGeo(1.18, 0.055, 8)), barMetalMat);
  lbBase.position.set(0, 1.54, 0.04);
  const redPod = new THREE.Mesh(trackGeo(makeRoundedBarGeo(0.46, 0.095, 10)), lightRedMat);
  redPod.position.set(-0.32, 1.61, 0.04);
  const bluePod = new THREE.Mesh(trackGeo(makeRoundedBarGeo(0.46, 0.095, 10)), lightBlueMat);
  bluePod.position.set(0.32, 1.61, 0.04);
  const centerLed = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.16, 0.08, 0.12)),
    trackMat(new THREE.MeshBasicMaterial({ color: 0xf8fafc })),
  );
  centerLed.position.set(0, 1.61, 0.04);
  baseRig.bodyGroup.add(lbBase, redPod, bluePod, centerLed);

  // Front police push-bar bumper
  const pbLeft = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.08, 0.44, 0.14)), barMetalMat);
  pbLeft.position.set(-0.42, 0.56, 2.28);
  const pbRight = pbLeft.clone();
  pbRight.position.x = 0.42;
  const pbCross = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.98, 0.075, 0.08)), barMetalMat);
  pbCross.position.set(0, 0.72, 2.32);
  const pbLow = pbCross.clone();
  pbLow.position.y = 0.44;
  baseRig.bodyGroup.add(pbLeft, pbRight, pbCross, pbLow);

  // Rear trunk patrol whip antenna
  const ant = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.008, 0.015, 0.92, 6)), barMetalMat);
  ant.position.set(0.68, 1.38, -1.78);
  ant.rotation.x = -0.14;
  baseRig.bodyGroup.add(ant);

  const origDispose = baseRig.dispose;
  return {
    ...baseRig,
    policeRedMat: lightRedMat,
    policeBlueMat: lightBlueMat,
    leftSignalMat: lightRedMat,
    rightSignalMat: lightBlueMat,
    dispose: () => {
      origDispose();
      for (const g of ownedGeos) g.dispose();
      for (const m of ownedMats) m.dispose();
      for (const t of ownedTex) t.dispose();
    },
  };
}


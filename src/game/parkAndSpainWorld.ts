import * as THREE from 'three';

export interface ParkAndSpainWorldHandle {
  group: THREE.Group;
  update: (dt: number, elapsed: number, nightFactor: number) => void;
  dispose: () => void;
}

export const PARK_CENTER = { x: 0, z: 760 };
export const SPAIN_CENTER = { x: 200, z: 1280 };

interface AnimatedHorse {
  root: THREE.Group;
  legs: THREE.Group[];
  headGroup: THREE.Group;
  tail: THREE.Group;
  centerX: number;
  centerZ: number;
  radiusX: number;
  radiusZ: number;
  speed: number;
  phase: number;
}

interface AnimatedVisitor {
  root: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  centerX: number;
  centerZ: number;
  radius: number;
  speed: number;
  phase: number;
}

interface CoasterCar {
  group: THREE.Group;
  offsetT: number;
}

function makeStripedTentTexture(
  stripes = 16,
  colorA = '#c94c4c',
  colorB = '#f7efe1',
): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d');
  if (ctx) {
    const w = c.width / stripes;
    for (let i = 0; i < stripes; i++) {
      ctx.fillStyle = i % 2 === 0 ? colorA : colorB;
      ctx.fillRect(i * w, 0, w + 1, c.height);
    }
    // Subtle vintage canvas shadow near top & bottom scallop
    const grad = ctx.createLinearGradient(0, 0, 0, c.height);
    grad.addColorStop(0, 'rgba(0,0,0,0.12)');
    grad.addColorStop(0.5, 'rgba(255,255,255,0.06)');
    grad.addColorStop(1, 'rgba(0,0,0,0.18)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, c.width, c.height);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  return tex;
}

function makeWoodPlankRadialTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  if (ctx) {
    const cx = 256;
    const cy = 256;
    ctx.fillStyle = '#c98e5b';
    ctx.fillRect(0, 0, 512, 512);
    const slices = 20;
    for (let i = 0; i < slices; i++) {
      const a0 = (i / slices) * Math.PI * 2;
      const a1 = ((i + 1) / slices) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, 260, a0, a1);
      ctx.closePath();
      ctx.fillStyle = i % 2 === 0 ? '#cc9461' : '#be834f';
      ctx.fill();
      ctx.strokeStyle = '#6c4223';
      ctx.lineWidth = 3;
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeMedallionTexture(kind: 'star' | 'heart'): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#f2eadb';
    ctx.beginPath();
    ctx.arc(64, 64, 58, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 6;
    ctx.strokeStyle = '#36585c';
    ctx.stroke();
    ctx.fillStyle = kind === 'star' ? '#c9a63a' : '#c94c4c';
    ctx.beginPath();
    if (kind === 'star') {
      for (let i = 0; i < 10; i++) {
        const r = i % 2 === 0 ? 32 : 14;
        const a = (i * Math.PI) / 5 - Math.PI / 2;
        const x = 64 + Math.cos(a) * r;
        const y = 64 + Math.sin(a) * r;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
    } else {
      ctx.moveTo(64, 92);
      ctx.bezierCurveTo(22, 66, 22, 32, 46, 32);
      ctx.bezierCurveTo(58, 32, 64, 42, 64, 48);
      ctx.bezierCurveTo(64, 42, 70, 32, 82, 32);
      ctx.bezierCurveTo(106, 32, 106, 66, 64, 92);
    }
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeBannerTexture(text: string, bg: string, fg: string): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 128;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.strokeStyle = fg;
    ctx.lineWidth = 8;
    ctx.strokeRect(8, 8, c.width - 16, c.height - 16);
    ctx.fillStyle = fg;
    ctx.font = 'bold 46px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, c.width / 2, c.height / 2 + 2);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeSpanishTileTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#d9b58e';
    ctx.fillRect(0, 0, 256, 256);
    const step = 32;
    for (let y = 0; y < 256; y += step) {
      for (let x = 0; x < 256; x += step) {
        const alt = ((x + y) / step) % 2 === 0;
        ctx.fillStyle = alt ? '#e4c49f' : '#c9885d';
        ctx.fillRect(x + 2, y + 2, step - 4, step - 4);
      }
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(10, 10);
  return tex;
}

/**
 * Detailed 3D bay brown horse matching Horse_front_3q & Horse_side PNGs.
 */
function buildHorseRig(): {
  root: THREE.Group;
  legs: THREE.Group[];
  headGroup: THREE.Group;
  tail: THREE.Group;
} {
  const root = new THREE.Group();
  const coatMat = new THREE.MeshStandardMaterial({ color: 0x6e3a21, roughness: 0.62, metalness: 0.04 });
  const darkCoatMat = new THREE.MeshStandardMaterial({ color: 0x3b1f12, roughness: 0.7 });
  const maneMat = new THREE.MeshStandardMaterial({ color: 0x161414, roughness: 0.85 });
  const hoofMat = new THREE.MeshStandardMaterial({ color: 0x22201d, roughness: 0.5 });

  // Muscular torso
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.38, 1.08, 8, 14), coatMat);
  body.rotation.x = Math.PI / 2;
  body.position.set(0, 1.24, 0);
  body.scale.set(0.95, 1.0, 1.06);
  body.castShadow = true;
  root.add(body);

  // Chest & croup rounding
  const chest = new THREE.Mesh(new THREE.SphereGeometry(0.38, 12, 10), coatMat);
  chest.position.set(0, 1.26, 0.52);
  chest.scale.set(0.92, 1.06, 0.96);
  root.add(chest);

  const croup = new THREE.Mesh(new THREE.SphereGeometry(0.4, 12, 10), coatMat);
  croup.position.set(0, 1.28, -0.52);
  croup.scale.set(0.94, 1.02, 1.0);
  root.add(croup);

  // Sloped neck + mane
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.38, 0.62);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.27, 0.86, 12), coatMat);
  neck.position.set(0, 0.32, 0.24);
  neck.rotation.x = 0.62;
  headGroup.add(neck);

  // Black crest mane along back of neck
  for (let i = 0; i < 6; i++) {
    const tuft = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.14, 0.22), maneMat);
    tuft.position.set(0, 0.12 + i * 0.11, 0.04 + i * 0.07);
    tuft.rotation.x = 0.62;
    headGroup.add(tuft);
  }

  // Sculpted head & snout
  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 10), coatMat);
  skull.position.set(0, 0.68, 0.48);
  skull.scale.set(0.78, 0.95, 1.22);
  headGroup.add(skull);

  const muzzle = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.135, 0.44, 10), darkCoatMat);
  muzzle.position.set(0, 0.52, 0.72);
  muzzle.rotation.x = Math.PI / 2 + 0.58;
  headGroup.add(muzzle);

  // Ears
  for (const sx of [-0.085, 0.085]) {
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.17, 6), coatMat);
    ear.position.set(sx, 0.89, 0.42);
    ear.rotation.x = 0.22;
    headGroup.add(ear);
  }

  // Eyes
  for (const sx of [-0.11, 0.11]) {
    const eye = new THREE.Mesh(
      new THREE.SphereGeometry(0.025, 8, 8),
      new THREE.MeshBasicMaterial({ color: 0x101010 }),
    );
    eye.position.set(sx, 0.7, 0.57);
    headGroup.add(eye);
  }

  root.add(headGroup);

  // Flowing black tail
  const tail = new THREE.Group();
  tail.position.set(0, 1.38, -0.84);
  const tailMain = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.14, 0.82, 8), maneMat);
  tailMain.position.set(0, -0.38, -0.09);
  tailMain.rotation.x = 0.2;
  tail.add(tailMain);
  const tailTip = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.34, 8), maneMat);
  tailTip.position.set(0, -0.86, -0.17);
  tailTip.rotation.x = Math.PI - 0.12;
  tail.add(tailTip);
  root.add(tail);

  // Four articulated legs (dark lower stockings + hooves)
  const legDefs: Array<[number, number]> = [
    [-0.22, 0.48],
    [0.22, 0.48],
    [-0.23, -0.52],
    [0.23, -0.52],
  ];
  const legs: THREE.Group[] = [];
  for (const [lx, lz] of legDefs) {
    const leg = new THREE.Group();
    leg.position.set(lx, 1.08, lz);
    const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.068, 0.52, 8), coatMat);
    upper.position.y = -0.26;
    leg.add(upper);
    const lower = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.044, 0.46, 8), darkCoatMat);
    lower.position.y = -0.74;
    leg.add(lower);
    const hoof = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.072, 0.1, 8), hoofMat);
    hoof.position.set(0, -1.02, 0.02);
    leg.add(hoof);
    root.add(leg);
    legs.push(leg);
  }

  return { root, legs, headGroup, tail };
}

/**
 * Stylized 3D human figure matching Teen_Girl (olive hoodie + backpack + cargo pants)
 * or Man (olive bomber jacket + cream ribbed sweater + navy jeans + white sneakers).
 */
function buildStyledHumanRig(variant: 'teen_kid' | 'man'): {
  root: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
} {
  const root = new THREE.Group();
  const isKid = variant === 'teen_kid';
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xe2b191, roughness: 0.65 });
  const hairMat = new THREE.MeshStandardMaterial({ color: 0x3a2a1e, roughness: 0.8 });
  const jacketMat = new THREE.MeshStandardMaterial({
    color: isKid ? 0x5c684b : 0x4d563c,
    roughness: 0.72,
  });
  const shirtMat = new THREE.MeshStandardMaterial({
    color: isKid ? 0x93a1ab : 0xe8e1d3,
    roughness: 0.78,
  });
  const pantMat = new THREE.MeshStandardMaterial({
    color: isKid ? 0x45494e : 0x223047,
    roughness: 0.82,
  });
  const shoeMat = new THREE.MeshStandardMaterial({
    color: isKid ? 0x9c9893 : 0xf1f3f5,
    roughness: 0.55,
  });
  const accentMat = new THREE.MeshStandardMaterial({ color: 0xd06b57, roughness: 0.7 });

  const s = isKid ? 0.78 : 1.0;
  root.scale.setScalar(s);

  // Torso
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.52, 0.24), jacketMat);
  torso.position.y = 1.18;
  torso.castShadow = true;
  root.add(torso);

  // Inner tee / cream ribbed sweater strip
  const inner = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.44, 0.252), shirtMat);
  inner.position.set(0, 1.2, 0.008);
  root.add(inner);

  if (isKid) {
    // Coral shirt hem trim & backpack
    const hem = new THREE.Mesh(new THREE.BoxGeometry(0.41, 0.055, 0.245), accentMat);
    hem.position.y = 0.91;
    root.add(hem);
    const pack = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 0.36, 0.14),
      new THREE.MeshStandardMaterial({ color: 0x3b3d42, roughness: 0.85 }),
    );
    pack.position.set(0, 1.18, -0.18);
    root.add(pack);
    for (const sx of [-0.14, 0.14]) {
      const strap = new THREE.Mesh(
        new THREE.BoxGeometry(0.05, 0.42, 0.26),
        new THREE.MeshStandardMaterial({ color: 0x35373c, roughness: 0.85 }),
      );
      strap.position.set(sx, 1.22, 0.0);
      root.add(strap);
    }
  }

  // Head & sculpted hair
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.165, 14, 12), skinMat);
  head.position.y = 1.62;
  root.add(head);

  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 10), hairMat);
  hair.position.set(0, 1.69, -0.02);
  hair.scale.set(1.06, 0.86, 1.08);
  root.add(hair);

  // Arms
  const leftArm = new THREE.Group();
  leftArm.position.set(-0.27, 1.38, 0);
  const laMesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.068, 0.42, 4, 8), jacketMat);
  laMesh.position.y = -0.24;
  leftArm.add(laMesh);
  const lh = new THREE.Mesh(new THREE.SphereGeometry(0.058, 8, 8), skinMat);
  lh.position.y = -0.5;
  leftArm.add(lh);
  root.add(leftArm);

  const rightArm = new THREE.Group();
  rightArm.position.set(0.27, 1.38, 0);
  const raMesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.068, 0.42, 4, 8), jacketMat);
  raMesh.position.y = -0.24;
  rightArm.add(raMesh);
  const rh = new THREE.Mesh(new THREE.SphereGeometry(0.058, 8, 8), skinMat);
  rh.position.y = -0.5;
  rightArm.add(rh);
  root.add(rightArm);

  // Legs
  const leftLeg = new THREE.Group();
  leftLeg.position.set(-0.11, 0.9, 0);
  const llMesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.088, 0.62, 4, 8), pantMat);
  llMesh.position.y = -0.4;
  leftLeg.add(llMesh);
  const lShoe = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.1, 0.24), shoeMat);
  lShoe.position.set(0, -0.82, 0.04);
  leftLeg.add(lShoe);
  root.add(leftLeg);

  const rightLeg = new THREE.Group();
  rightLeg.position.set(0.11, 0.9, 0);
  const rlMesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.088, 0.62, 4, 8), pantMat);
  rlMesh.position.y = -0.4;
  rightLeg.add(rlMesh);
  const rShoe = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.1, 0.24), shoeMat);
  rShoe.position.set(0, -0.82, 0.04);
  rightLeg.add(rShoe);
  root.add(rightLeg);

  return { root, leftLeg, rightLeg, leftArm, rightArm };
}

/**
 * Animated Carousel matching Carousel_front_3q & Carousel_side PNGs.
 */
function buildCarousel(): {
  group: THREE.Group;
  rotor: THREE.Group;
  seats: Array<{ mesh: THREE.Object3D; baseY: number; phase: number }>;
  bulbMats: THREE.MeshStandardMaterial[];
} {
  const group = new THREE.Group();
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xc9a642, metalness: 0.72, roughness: 0.28 });
  const creamMat = new THREE.MeshStandardMaterial({ color: 0xf4ede0, roughness: 0.55 });
  const redMat = new THREE.MeshStandardMaterial({ color: 0xc44b4b, roughness: 0.5 });
  const tealMat = new THREE.MeshStandardMaterial({ color: 0x3b7274, roughness: 0.45 });
  const tentTex = makeStripedTentTexture(16, '#c84d4d', '#f7efe1');
  const floorTex = makeWoodPlankRadialTexture();
  const starTex = makeMedallionTexture('star');
  const heartTex = makeMedallionTexture('heart');

  // Stepped circular base plinth
  const outerBase = new THREE.Mesh(new THREE.CylinderGeometry(7.35, 7.65, 0.45, 36), creamMat);
  outerBase.position.y = 0.22;
  group.add(outerBase);
  const redRim = new THREE.Mesh(new THREE.TorusGeometry(7.38, 0.16, 10, 36), redMat);
  redRim.rotation.x = Math.PI / 2;
  redRim.position.y = 0.46;
  group.add(redRim);

  // Rotating platform, poles, carriages, canopy
  const rotor = new THREE.Group();
  group.add(rotor);

  const deck = new THREE.Mesh(
    new THREE.CylinderGeometry(7.05, 7.05, 0.28, 36),
    new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.62 }),
  );
  deck.position.y = 0.55;
  rotor.add(deck);

  // Ornate central octagonal core column
  const centerCore = new THREE.Mesh(new THREE.CylinderGeometry(1.55, 1.55, 5.2, 8), creamMat);
  centerCore.position.y = 3.2;
  rotor.add(centerCore);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const panel = new THREE.Mesh(
      new THREE.BoxGeometry(0.95, 3.8, 0.12),
      new THREE.MeshStandardMaterial({ color: i % 2 === 0 ? 0xd98fa3 : 0x5ca1a3, roughness: 0.4 }),
    );
    panel.position.set(Math.sin(a) * 1.48, 3.25, Math.cos(a) * 1.48);
    panel.rotation.y = a;
    rotor.add(panel);
  }

  // Teal valance cylinder + medallions + blinking fairy bulbs
  const valance = new THREE.Mesh(new THREE.CylinderGeometry(7.0, 7.0, 1.35, 32, 1, true), tealMat);
  valance.material.side = THREE.DoubleSide;
  valance.position.y = 6.15;
  rotor.add(valance);

  const bulbMats: THREE.MeshStandardMaterial[] = [];
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const med = new THREE.Mesh(
      new THREE.CircleGeometry(0.55, 20),
      new THREE.MeshStandardMaterial({ map: i % 2 === 0 ? starTex : heartTex }),
    );
    med.position.set(Math.sin(a) * 7.08, 6.22, Math.cos(a) * 7.08);
    med.rotation.y = a;
    rotor.add(med);
  }

  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    const bMat = new THREE.MeshStandardMaterial({
      color: 0xffe49e,
      emissive: 0xffc642,
      emissiveIntensity: 1.8,
      roughness: 0.2,
    });
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), bMat);
    bulb.position.set(Math.sin(a) * 7.08, 5.56, Math.cos(a) * 7.08);
    rotor.add(bulb);
    bulbMats.push(bMat);
  }

  // Striped scalloped tent roof & gold star finial
  const roof = new THREE.Mesh(
    new THREE.ConeGeometry(7.65, 3.85, 32, 1, true),
    new THREE.MeshStandardMaterial({ map: tentTex, side: THREE.DoubleSide, roughness: 0.55 }),
  );
  roof.position.y = 8.65;
  rotor.add(roof);

  const finialPole = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.28, 1.35, 10), goldMat);
  finialPole.position.y = 10.9;
  rotor.add(finialPole);
  const finialStar = new THREE.Mesh(new THREE.OctahedronGeometry(0.52, 0), goldMat);
  finialStar.position.y = 11.7;
  rotor.add(finialStar);

  // Brass vertical poles & alternating bobbing cloud / star / carriage seats
  const seats: Array<{ mesh: THREE.Object3D; baseY: number; phase: number }> = [];
  const carriageColors = [0x6f5ba5, 0x5c8dc4, 0xd8a93e, 0x5c8dc4];
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const pr = i % 2 === 0 ? 5.65 : 4.25;
    const px = Math.sin(a) * pr;
    const pz = Math.cos(a) * pr;

    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 5.4, 8), goldMat);
    pole.position.set(px, 3.15, pz);
    rotor.add(pole);

    const seatGroup = new THREE.Group();
    const baseY = 1.95 + (i % 2) * 0.35;
    seatGroup.position.set(px, baseY, pz);
    seatGroup.rotation.y = a + Math.PI / 2;

    if (i % 4 === 0) {
      // Sculpted fluffy cloud seat
      const cloudMat = new THREE.MeshStandardMaterial({ color: 0xf4f6f9, roughness: 0.5 });
      for (const [cx, cy, cr] of [
        [-0.45, 0, 0.38],
        [0, 0.16, 0.45],
        [0.45, 0, 0.38],
        [0, -0.18, 0.42],
      ]) {
        const puff = new THREE.Mesh(new THREE.SphereGeometry(cr, 10, 8), cloudMat);
        puff.position.set(cx, cy, 0);
        seatGroup.add(puff);
      }
      const cushion = new THREE.Mesh(
        new THREE.BoxGeometry(0.75, 0.16, 0.6),
        new THREE.MeshStandardMaterial({ color: 0xe37da3, roughness: 0.55 }),
      );
      cushion.position.set(0, 0.12, 0.25);
      seatGroup.add(cushion);
    } else if (i % 4 === 2) {
      // Golden star chair
      const starBack = new THREE.Mesh(new THREE.OctahedronGeometry(0.58, 0), goldMat);
      starBack.position.set(0, 0.38, -0.16);
      starBack.scale.set(1.0, 1.0, 0.38);
      seatGroup.add(starBack);
      const starSeat = new THREE.Mesh(
        new THREE.BoxGeometry(0.78, 0.26, 0.68),
        new THREE.MeshStandardMaterial({ color: 0xc94c4c, roughness: 0.5 }),
      );
      starSeat.position.set(0, -0.05, 0.15);
      seatGroup.add(starSeat);
    } else {
      // Cozy pastel purple / blue carriage
      const tubMat = new THREE.MeshStandardMaterial({ color: carriageColors[i % carriageColors.length], roughness: 0.42 });
      const tub = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.86, 0.92), tubMat);
      seatGroup.add(tub);
      const pad = new THREE.Mesh(
        new THREE.BoxGeometry(0.96, 0.24, 0.72),
        new THREE.MeshStandardMaterial({ color: 0xf08eb2, roughness: 0.55 }),
      );
      pad.position.y = 0.26;
      seatGroup.add(pad);
    }

    rotor.add(seatGroup);
    seats.push({ mesh: seatGroup, baseY, phase: i * 0.85 });
  }

  return { group, rotor, seats, bulbMats };
}

/**
 * Animated Drop Tower matching Drop_Tower_front_3q & Drop_Tower_side PNGs.
 */
function buildDropTower(): {
  group: THREE.Group;
  gondola: THREE.Group;
  bulbMats: THREE.MeshStandardMaterial[];
} {
  const group = new THREE.Group();
  const tealMat = new THREE.MeshStandardMaterial({ color: 0x3b7274, metalness: 0.35, roughness: 0.42 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xc9a642, metalness: 0.7, roughness: 0.3 });
  const creamMat = new THREE.MeshStandardMaterial({ color: 0xf4ede0, roughness: 0.55 });
  const floorTex = makeWoodPlankRadialTexture();
  const tentTex = makeStripedTentTexture(12, '#c84d4d', '#f7efe1');

  // Wooden base deck + brass perimeter railing
  const deck = new THREE.Mesh(
    new THREE.CylinderGeometry(5.6, 5.9, 0.45, 28),
    new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.65 }),
  );
  deck.position.y = 0.22;
  group.add(deck);
  const railRing = new THREE.Mesh(new THREE.TorusGeometry(5.35, 0.08, 8, 32), goldMat);
  railRing.rotation.x = Math.PI / 2;
  railRing.position.y = 1.45;
  group.add(railRing);
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.15, 6), goldMat);
    post.position.set(Math.sin(a) * 5.35, 0.9, Math.cos(a) * 5.35);
    group.add(post);
  }

  // Tall steel lattice truss tower (26m)
  const height = 26;
  const halfW = 1.35;
  const bulbMats: THREE.MeshStandardMaterial[] = [];
  for (const [cx, cz] of [
    [-halfW, -halfW],
    [halfW, -halfW],
    [-halfW, halfW],
    [halfW, halfW],
  ]) {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, height, 8), tealMat);
    col.position.set(cx, height / 2 + 0.4, cz);
    col.castShadow = true;
    group.add(col);
  }

  // Cross X-bracing & warm corner lights
  for (let y = 2.0; y < height - 1; y += 2.6) {
    const hBrace = new THREE.Mesh(new THREE.BoxGeometry(halfW * 2.1, 0.14, 0.14), tealMat);
    hBrace.position.set(0, y, halfW);
    group.add(hBrace);
    const hBraceBack = hBrace.clone();
    hBraceBack.position.z = -halfW;
    group.add(hBraceBack);

    const bMat = new THREE.MeshStandardMaterial({
      color: 0xffea9f,
      emissive: 0xffc642,
      emissiveIntensity: 1.5,
    });
    for (const sx of [-1.52, 1.52]) {
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.13, 6, 6), bMat);
      bulb.position.set(sx, y, halfW + 0.08);
      group.add(bulb);
    }
    bulbMats.push(bMat);

    // X diagonal
    const diag = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 3.6, 6), tealMat);
    diag.position.set(0, y + 1.3, halfW);
    diag.rotation.z = 0.78;
    group.add(diag);
    const diag2 = diag.clone();
    diag2.rotation.z = -0.78;
    group.add(diag2);
  }

  // Top star drum + red/cream striped circus cap
  const drum = new THREE.Mesh(new THREE.CylinderGeometry(2.75, 2.55, 2.1, 20), creamMat);
  drum.position.y = height + 1.1;
  group.add(drum);
  const cap = new THREE.Mesh(
    new THREE.ConeGeometry(3.55, 3.2, 24),
    new THREE.MeshStandardMaterial({ map: tentTex, roughness: 0.5 }),
  );
  cap.position.y = height + 3.65;
  group.add(cap);
  const topFinial = new THREE.Mesh(new THREE.OctahedronGeometry(0.45, 0), goldMat);
  topFinial.position.y = height + 5.5;
  group.add(topFinial);

  // Moving gondola ring with colorful bucket seats
  const gondola = new THREE.Group();
  gondola.position.y = 3.2;
  const gRing = new THREE.Mesh(new THREE.TorusGeometry(2.65, 0.42, 12, 24), goldMat);
  gRing.rotation.x = Math.PI / 2;
  gondola.add(gRing);
  const seatPalette = [0x7e6bb5, 0xe08aa8, 0x568ac9, 0x4ca19c];
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const seat = new THREE.Mesh(
      new THREE.BoxGeometry(0.75, 1.05, 0.72),
      new THREE.MeshStandardMaterial({ color: seatPalette[i % seatPalette.length], roughness: 0.45 }),
    );
    seat.position.set(Math.sin(a) * 3.15, 0.15, Math.cos(a) * 3.15);
    seat.rotation.y = a;
    gondola.add(seat);
  }
  group.add(gondola);

  return { group, gondola, bulbMats };
}

/**
 * Animated Loop Roller Coaster matching Roller_Coaster_front_3q & Roller_Coaster_side PNGs.
 */
function buildRollerCoaster(): {
  group: THREE.Group;
  curve: THREE.CatmullRomCurve3;
  cars: CoasterCar[];
} {
  const group = new THREE.Group();
  const railMat = new THREE.MeshStandardMaterial({ color: 0xa63c38, metalness: 0.55, roughness: 0.35 });
  const tieMat = new THREE.MeshStandardMaterial({ color: 0xeae2d2, metalness: 0.2, roughness: 0.5 });
  const colMat = new THREE.MeshStandardMaterial({ color: 0xd9d2c2, roughness: 0.58 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xc9a642, metalness: 0.75, roughness: 0.25 });
  const padMat = new THREE.MeshStandardMaterial({ color: 0x7c7f82, roughness: 0.9 });

  // Vertical clothoid loop + straight entry & exit runways
  const pts: THREE.Vector3[] = [
    new THREE.Vector3(-22, 3.0, -1.2),
    new THREE.Vector3(-12, 3.0, -1.2),
    new THREE.Vector3(-3, 3.0, -0.9),
  ];
  const loopR = 9.0;
  for (let i = 0; i <= 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    const zShift = -0.9 + (i / 16) * 2.2;
    pts.push(new THREE.Vector3(Math.sin(a) * loopR, 3.0 + loopR - Math.cos(a) * loopR, zShift));
  }
  pts.push(new THREE.Vector3(10, 3.0, 1.3), new THREE.Vector3(22, 3.0, 1.3));

  const curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal');

  // Dual red tubular rails via offset cross-section tubes
  const sampleCount = 120;
  const leftPts: THREE.Vector3[] = [];
  const rightPts: THREE.Vector3[] = [];
  const sideOffset = 0.78;

  for (let i = 0; i <= sampleCount; i++) {
    const t = i / sampleCount;
    const p = curve.getPointAt(t);
    const tangent = curve.getTangentAt(t).normalize();
    const right = new THREE.Vector3(0, 0, 1);
    if (Math.abs(tangent.dot(right)) > 0.95) right.set(1, 0, 0);
    const binorm = right.clone().normalize();
    leftPts.push(p.clone().addScaledVector(binorm, -sideOffset));
    rightPts.push(p.clone().addScaledVector(binorm, sideOffset));

    if (i % 3 === 0) {
      const tie = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.12, sideOffset * 2.05), tieMat);
      tie.position.copy(p);
      tie.lookAt(p.clone().add(tangent));
      group.add(tie);
    }
  }

  const leftCurve = new THREE.CatmullRomCurve3(leftPts);
  const rightCurve = new THREE.CatmullRomCurve3(rightPts);
  group.add(new THREE.Mesh(new THREE.TubeGeometry(leftCurve, 120, 0.22, 8, false), railMat));
  group.add(new THREE.Mesh(new THREE.TubeGeometry(rightCurve, 120, 0.22, 8, false), railMat));

  // Cream support columns with concrete base pads & gold rings
  for (const cx of [-18, -11, -4, 4, 11, 18]) {
    const cz = cx < 0 ? -1.1 : 1.3;
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.44, 3.0, 10), colMat);
    col.position.set(cx, 1.5, cz);
    group.add(col);
    const pad = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.35, 1.7), padMat);
    pad.position.set(cx, 0.17, cz);
    group.add(pad);
  }
  // Tall loop frame pillars
  for (const lx of [-9.4, 9.4]) {
    const tall = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.5, 13.5, 10), colMat);
    tall.position.set(lx, 6.75, 0.2);
    group.add(tall);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.08, 6, 16), goldMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.set(lx, 8.2, 0.2);
    group.add(ring);
    const pad = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.45, 2.1), padMat);
    pad.position.set(lx, 0.22, 0.2);
    group.add(pad);
  }

  // Animated 3-car train (yellow lead, blue mid, maroon rear)
  const carColors = [0xd9ae2e, 0x3b6ea5, 0x6f3241];
  const cars: CoasterCar[] = carColors.map((col, idx) => {
    const cg = new THREE.Group();
    const hull = new THREE.Mesh(
      new THREE.BoxGeometry(2.35, 1.05, 1.58),
      new THREE.MeshStandardMaterial({ color: col, metalness: 0.45, roughness: 0.35 }),
    );
    hull.position.y = 0.65;
    cg.add(hull);
    const seat = new THREE.Mesh(
      new THREE.BoxGeometry(1.6, 0.45, 1.2),
      new THREE.MeshStandardMaterial({ color: 0xf4e8d1, roughness: 0.7 }),
    );
    seat.position.set(-0.15, 0.9, 0);
    cg.add(seat);
    const wheelMat = new THREE.MeshStandardMaterial({ color: 0x1d2026, roughness: 0.4 });
    for (const [wx, wz] of [
      [-0.7, -0.78],
      [0.7, -0.78],
      [-0.7, 0.78],
      [0.7, 0.78],
    ]) {
      const w = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.16, 10), wheelMat);
      w.rotation.x = Math.PI / 2;
      w.position.set(wx, 0.16, wz);
      cg.add(w);
    }
    group.add(cg);
    return { group: cg, offsetT: idx * 0.042 };
  });

  return { group, curve, cars };
}

/**
 * Animated A-frame Park Swings ("Hanchalaylar / Arg‘imchoqlar").
 */
function buildSwingSet(): { group: THREE.Group; pivots: THREE.Group[] } {
  const group = new THREE.Group();
  const frameMat = new THREE.MeshStandardMaterial({ color: 0x2f6d73, metalness: 0.45, roughness: 0.4 });
  const chainMat = new THREE.MeshStandardMaterial({ color: 0xc8cfd6, metalness: 0.85, roughness: 0.2 });
  const seatColors = [0xd94848, 0xf5b700, 0x2563eb, 0x16a34a];

  const topBar = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 9.2, 10), frameMat);
  topBar.rotation.z = Math.PI / 2;
  topBar.position.y = 4.6;
  group.add(topBar);

  for (const sx of [-4.4, 4.4]) {
    for (const sz of [-1.8, 1.8]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 5.1, 8), frameMat);
      leg.position.set(sx, 2.3, sz * 0.52);
      leg.rotation.x = sz > 0 ? 0.36 : -0.36;
      group.add(leg);
    }
  }

  const pivots: THREE.Group[] = [];
  for (let i = 0; i < 4; i++) {
    const px = -2.85 + i * 1.9;
    const pivot = new THREE.Group();
    pivot.position.set(px, 4.55, 0);

    for (const cx of [-0.34, 0.34]) {
      const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 3.25, 6), chainMat);
      chain.position.set(cx, -1.62, 0);
      pivot.add(chain);
    }
    const seat = new THREE.Mesh(
      new THREE.BoxGeometry(0.86, 0.12, 0.46),
      new THREE.MeshStandardMaterial({ color: seatColors[i], roughness: 0.45 }),
    );
    seat.position.set(0, -3.26, 0);
    pivot.add(seat);

    group.add(pivot);
    pivots.push(pivot);
  }

  return { group, pivots };
}

function buildPalmTree(height = 9.5): THREE.Group {
  const g = new THREE.Group();
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x7c5c3e, roughness: 0.88 });
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x3b8a3f, roughness: 0.65, side: THREE.DoubleSide });
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.36, height, 8), trunkMat);
  trunk.position.y = height / 2;
  g.add(trunk);
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2;
    const frond = new THREE.Mesh(new THREE.ConeGeometry(0.75, 4.2, 5), leafMat);
    frond.position.set(Math.sin(a) * 1.65, height - 0.15, Math.cos(a) * 1.65);
    frond.rotation.order = 'YXZ';
    frond.rotation.y = a;
    frond.rotation.x = 1.25;
    g.add(frond);
  }
  return g;
}

export function buildParkAndSpainWorld(): ParkAndSpainWorldHandle {
  const group = new THREE.Group();
  const horses: AnimatedHorse[] = [];
  const visitors: AnimatedVisitor[] = [];
  const swingPivots: THREE.Group[] = [];
  const buntingGroups: THREE.Group[] = [];
  const palmCrowns: THREE.Object3D[] = [];
  let fountainDrops: THREE.Mesh[] = [];

  // =========================================================================
  // 1) ISTIROHAT BOG‘I (Amusement Park) centered at (0, 760)
  // =========================================================================
  const parkGroup = new THREE.Group();
  parkGroup.position.set(PARK_CENTER.x, 0, PARK_CENTER.z);
  group.add(parkGroup);

  // Connecting asphalt avenue from Toshkent south road (z=520) into Park & continuing to Spain
  const roadMat = new THREE.MeshStandardMaterial({ color: 0x2f353f, roughness: 0.88 });
  const parkRoad = new THREE.Mesh(new THREE.PlaneGeometry(18, 220), roadMat);
  parkRoad.rotation.x = -Math.PI / 2;
  parkRoad.position.set(0, 0.03, 625);
  group.add(parkRoad);

  const spainConnector = new THREE.Mesh(new THREE.PlaneGeometry(18, 460), roadMat);
  spainConnector.rotation.x = -Math.PI / 2;
  spainConnector.position.set(100, 0.03, 1020);
  spainConnector.rotation.z = Math.atan2(200, 420);
  group.add(spainConnector);

  // Lush park grass plaza & stone walkways
  const parkLawn = new THREE.Mesh(
    new THREE.PlaneGeometry(210, 175),
    new THREE.MeshStandardMaterial({ color: 0x4b934c, roughness: 0.92 }),
  );
  parkLawn.rotation.x = -Math.PI / 2;
  parkLawn.position.y = 0.015;
  parkGroup.add(parkLawn);

  const stonePlaza = new THREE.Mesh(
    new THREE.CircleGeometry(36, 40),
    new THREE.MeshStandardMaterial({ color: 0xdccbb2, roughness: 0.8 }),
  );
  stonePlaza.rotation.x = -Math.PI / 2;
  stonePlaza.position.y = 0.04;
  parkGroup.add(stonePlaza);

  // Entrance Arch ("ISTIROHAT BOG‘I · TOSHKENT")
  const archMat = new THREE.MeshStandardMaterial({ color: 0xc84d4d, roughness: 0.45 });
  for (const ax of [-8.5, 8.5]) {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.65, 8.2, 10), archMat);
    p.position.set(ax, 4.1, -68);
    parkGroup.add(p);
  }
  const archBeam = new THREE.Mesh(
    new THREE.BoxGeometry(20, 2.4, 0.8),
    new THREE.MeshStandardMaterial({
      map: makeBannerTexture('ISTIROHAT BOG‘I', '#163840', '#facc15'),
    }),
  );
  archBeam.position.set(0, 8.4, -68);
  parkGroup.add(archBeam);

  // Carousel (Karusel)
  const carousel = buildCarousel();
  carousel.group.position.set(-18, 0, -10);
  parkGroup.add(carousel.group);

  // Drop Tower (Tushish minorasi)
  const dropTower = buildDropTower();
  dropTower.group.position.set(22, 0, -14);
  parkGroup.add(dropTower.group);

  // Roller Coaster (Loop Coaster)
  const coaster = buildRollerCoaster();
  coaster.group.position.set(0, 0, 32);
  parkGroup.add(coaster.group);

  // Two Double Swing Sets (Hanchalaylar / Arg‘imchoqlar)
  const swingA = buildSwingSet();
  swingA.group.position.set(-40, 0, -32);
  swingA.group.rotation.y = 0.45;
  parkGroup.add(swingA.group);
  swingPivots.push(...swingA.pivots);

  const swingB = buildSwingSet();
  swingB.group.position.set(40, 0, -32);
  swingB.group.rotation.y = -0.45;
  parkGroup.add(swingB.group);
  swingPivots.push(...swingB.pivots);

  // White wooden horse paddock fence + 3 roaming animated 3D horses
  const fenceMat = new THREE.MeshStandardMaterial({ color: 0xf4ece0, roughness: 0.72 });
  const paddockRing = new THREE.Mesh(new THREE.TorusGeometry(20, 0.16, 6, 36), fenceMat);
  paddockRing.rotation.x = Math.PI / 2;
  paddockRing.position.set(-54, 1.1, 18);
  parkGroup.add(paddockRing);

  for (let i = 0; i < 3; i++) {
    const h = buildHorseRig();
    parkGroup.add(h.root);
    horses.push({
      ...h,
      centerX: -54,
      centerZ: 18,
      radiusX: 10 + i * 3.5,
      radiusZ: 10 + i * 3.5,
      speed: 0.28 + i * 0.08,
      phase: i * 2.1,
    });
  }

  // Park visitors (Teen Girl / Kid & Man models strolling smoothly)
  const visitorSpecs: Array<['teen_kid' | 'man', number, number, number]> = [
    ['teen_kid', -12, -10, 12],
    ['man', 10, -14, 11],
    ['teen_kid', 0, 14, 9],
    ['man', -28, -28, 8],
    ['teen_kid', 34, -26, 7],
  ];
  visitorSpecs.forEach(([variant, cx, cz, rad], idx) => {
    const v = buildStyledHumanRig(variant);
    parkGroup.add(v.root);
    visitors.push({
      ...v,
      centerX: cx,
      centerZ: cz,
      radius: rad,
      speed: 0.34 + idx * 0.06,
      phase: idx * 1.4,
    });
  });

  // =========================================================================
  // 2) ISPANIYA (Madrid / Barselona) centered at (200, 1280)
  // =========================================================================
  const spainGroup = new THREE.Group();
  spainGroup.position.set(SPAIN_CENTER.x, 0, SPAIN_CENTER.z);
  group.add(spainGroup);

  const spainGround = new THREE.Mesh(
    new THREE.PlaneGeometry(360, 290),
    new THREE.MeshStandardMaterial({ map: makeSpanishTileTexture(), roughness: 0.78 }),
  );
  spainGround.rotation.x = -Math.PI / 2;
  spainGround.position.y = 0.02;
  spainGroup.add(spainGround);

  // Welcome banner
  for (const bx of [-12, 12]) {
    const bp = new THREE.Mesh(
      new THREE.CylinderGeometry(0.6, 0.7, 9.5, 10),
      new THREE.MeshStandardMaterial({ color: 0xaa151b, roughness: 0.5 }),
    );
    bp.position.set(bx, 4.75, -102);
    spainGroup.add(bp);
  }
  const spainBanner = new THREE.Mesh(
    new THREE.BoxGeometry(26, 2.8, 0.9),
    new THREE.MeshStandardMaterial({
      map: makeBannerTexture('¡BIENVENIDOS A ESPAÑA!', '#aa151b', '#f1bf00'),
    }),
  );
  spainBanner.position.set(0, 9.4, -102);
  spainGroup.add(spainBanner);

  // Iconic Sagrada-inspired twin-spire cathedral
  const sandstoneMat = new THREE.MeshStandardMaterial({ color: 0xdfc29f, roughness: 0.72 });
  const terracottaMat = new THREE.MeshStandardMaterial({ color: 0xb85233, roughness: 0.65 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xe6b832, metalness: 0.72, roughness: 0.25 });

  const nave = new THREE.Mesh(new THREE.BoxGeometry(36, 18, 28), sandstoneMat);
  nave.position.set(0, 9, 44);
  nave.castShadow = true;
  spainGroup.add(nave);

  for (const sx of [-12, -4, 4, 12]) {
    const spire = new THREE.Mesh(
      new THREE.CylinderGeometry(0.85, 2.6, 28 + (Math.abs(sx) < 6 ? 12 : 0), 10),
      sandstoneMat,
    );
    spire.position.set(sx, 26 + (Math.abs(sx) < 6 ? 6 : 0), 34);
    spainGroup.add(spire);
    const crown = new THREE.Mesh(new THREE.OctahedronGeometry(1.15, 0), goldMat);
    crown.position.set(sx, 40.5 + (Math.abs(sx) < 6 ? 12 : 0), 34);
    spainGroup.add(crown);
  }
  // Glowing amber rose window
  const roseGlow = new THREE.Mesh(
    new THREE.CircleGeometry(4.2, 24),
    new THREE.MeshStandardMaterial({
      color: 0xffd166,
      emissive: 0xf97316,
      emissiveIntensity: 0.85,
    }),
  );
  roseGlow.position.set(0, 12.2, 29.9);
  roseGlow.rotation.y = Math.PI;
  spainGroup.add(roseGlow);

  // Plaza Mayor Grand Animated Fountain
  const basin = new THREE.Mesh(
    new THREE.CylinderGeometry(11.5, 12.2, 1.35, 32),
    new THREE.MeshStandardMaterial({ color: 0xeae0d1, roughness: 0.55 }),
  );
  basin.position.set(0, 0.68, -6);
  spainGroup.add(basin);
  const waterPool = new THREE.Mesh(
    new THREE.CylinderGeometry(10.5, 10.5, 0.4, 32),
    new THREE.MeshStandardMaterial({ color: 0x0ea5e9, metalness: 0.4, roughness: 0.15 }),
  );
  waterPool.position.set(0, 1.25, -6);
  spainGroup.add(waterPool);
  const jetCol = new THREE.Mesh(
    new THREE.CylinderGeometry(0.9, 1.4, 4.2, 12),
    new THREE.MeshStandardMaterial({ color: 0xeae0d1, roughness: 0.5 }),
  );
  jetCol.position.set(0, 2.8, -6);
  spainGroup.add(jetCol);

  fountainDrops = [];
  for (let i = 0; i < 18; i++) {
    const drop = new THREE.Mesh(
      new THREE.SphereGeometry(0.45, 8, 8),
      new THREE.MeshBasicMaterial({ color: 0xbae6fd, transparent: true, opacity: 0.82 }),
    );
    spainGroup.add(drop);
    fountainDrops.push(drop);
  }

  // Mediterranean Terracotta Townhouses framing Plaza Mayor
  const stuccoPalette = [0xf2d0a9, 0xecb176, 0xf6ebd4, 0xe89973, 0xf3d796];
  const buildingSpots: Array<[number, number, number, number, number]> = [
    [-64, -20, 20, 16, 0],
    [-64, 18, 22, 18, 0],
    [64, -20, 20, 16, Math.PI],
    [64, 18, 22, 18, Math.PI],
    [-42, -56, 22, 14, 0],
    [42, -56, 22, 14, 0],
  ];
  buildingSpots.forEach(([bx, bz, bw, bh, rot], idx) => {
    const hGroup = new THREE.Group();
    hGroup.position.set(bx, 0, bz);
    hGroup.rotation.y = rot;
    const body = new THREE.Mesh(
      new THREE.BoxGeometry(bw, bh, 18),
      new THREE.MeshStandardMaterial({ color: stuccoPalette[idx % stuccoPalette.length], roughness: 0.82 }),
    );
    body.position.y = bh / 2;
    body.castShadow = true;
    hGroup.add(body);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(bw * 0.78, 5.2, 4), terracottaMat);
    roof.rotation.y = Math.PI / 4;
    roof.position.y = bh + 2.5;
    hGroup.add(roof);
    spainGroup.add(hGroup);
  });

  // Swaying Mediterranean Palm Trees around Plaza Mayor
  for (const [px, pz] of [
    [-26, -26],
    [26, -26],
    [-26, 16],
    [26, 16],
    [-38, -4],
    [38, -4],
    [-18, -76],
    [18, -76],
  ]) {
    const palm = buildPalmTree(9.2 + (Math.abs(px) % 3));
    palm.position.set(px, 0, pz);
    spainGroup.add(palm);
    palmCrowns.push(palm);
  }

  // Festive Red-Gold-Red Spanish Bunting flags fluttering over plaza
  for (let row = 0; row < 2; row++) {
    const bg = new THREE.Group();
    bg.position.set(0, 11.2, row === 0 ? -36 : 16);
    for (let i = -8; i <= 8; i++) {
      const f = new THREE.Mesh(
        new THREE.ConeGeometry(0.9, 1.8, 3),
        new THREE.MeshStandardMaterial({
          color: Math.abs(i) % 2 === 0 ? 0xaa151b : 0xf1bf00,
          side: THREE.DoubleSide,
        }),
      );
      f.rotation.x = Math.PI;
      f.position.set(i * 3.1, -Math.cos((i / 8) * (Math.PI / 2)) * 1.4 + 1.4, 0);
      bg.add(f);
    }
    spainGroup.add(bg);
    buntingGroups.push(bg);
  }

  // Roaming Spanish Horse & Plaza Visitors
  const spainHorse = buildHorseRig();
  spainGroup.add(spainHorse.root);
  horses.push({
    ...spainHorse,
    centerX: 0,
    centerZ: -6,
    radiusX: 18,
    radiusZ: 18,
    speed: 0.24,
    phase: 0.7,
  });

  const spainMan = buildStyledHumanRig('man');
  spainGroup.add(spainMan.root);
  visitors.push({ ...spainMan, centerX: -12, centerZ: -20, radius: 10, speed: 0.3, phase: 0.3 });
  const spainKid = buildStyledHumanRig('teen_kid');
  spainGroup.add(spainKid.root);
  visitors.push({ ...spainKid, centerX: 14, centerZ: -18, radius: 9, speed: 0.35, phase: 1.9 });

  // Warm floating sunlight / bougainvillea petal particles over Spain
  const petalCount = 120;
  const petalPos = new Float32Array(petalCount * 3);
  for (let i = 0; i < petalCount; i++) {
    petalPos[i * 3] = (Math.random() - 0.5) * 140;
    petalPos[i * 3 + 1] = 2 + Math.random() * 24;
    petalPos[i * 3 + 2] = (Math.random() - 0.5) * 120;
  }
  const petalGeo = new THREE.BufferGeometry();
  petalGeo.setAttribute('position', new THREE.BufferAttribute(petalPos, 3));
  const petalPoints = new THREE.Points(
    petalGeo,
    new THREE.PointsMaterial({ color: 0xf472b6, size: 0.55, transparent: true, opacity: 0.72 }),
  );
  spainGroup.add(petalPoints);

  const tmpPos = new THREE.Vector3();
  const tmpTan = new THREE.Vector3();

  const update = (dt: number, elapsed: number, nightFactor: number) => {
    // 1) Carousel spin + bobbing seats + twinkling bulbs
    carousel.rotor.rotation.y += dt * 0.52;
    for (const s of carousel.seats) {
      s.mesh.position.y = s.baseY + Math.sin(elapsed * 2.1 + s.phase) * 0.34;
    }
    const bulbBoost = 0.8 + nightFactor * 1.9;
    carousel.bulbMats.forEach((m, i) => {
      m.emissiveIntensity = (Math.sin(elapsed * 5 + i * 0.6) * 0.5 + 0.75) * bulbBoost;
    });

    // 2) Drop tower thrilling rise → suspense pause → free fall → spring cushion
    const cycle = elapsed % 12.0;
    let towerY = 2.8;
    if (cycle < 6.0) {
      const t = cycle / 6.0;
      towerY = 2.8 + t * t * 20.5;
    } else if (cycle < 8.0) {
      towerY = 23.3 + Math.sin(elapsed * 12) * 0.08;
    } else if (cycle < 9.15) {
      const t = (cycle - 8.0) / 1.15;
      towerY = Math.max(2.8, 23.3 - t * t * 20.5);
    } else {
      const t = (cycle - 9.15) / 2.85;
      towerY = 2.8 + Math.abs(Math.sin(t * Math.PI * 3)) * Math.exp(-t * 4.5) * 1.2;
    }
    dropTower.gondola.position.y = towerY;
    dropTower.bulbMats.forEach((m, i) => {
      m.emissiveIntensity = (Math.sin(elapsed * 4.5 + i * 0.5) * 0.4 + 0.8) * bulbBoost;
    });

    // 3) Loop Roller Coaster train smoothly looping upside-down
    const baseT = (elapsed * 0.19) % 1.0;
    for (const c of coaster.cars) {
      const t = (baseT - c.offsetT + 1.0) % 1.0;
      coaster.curve.getPointAt(t, tmpPos);
      coaster.curve.getTangentAt(t, tmpTan);
      c.group.position.copy(tmpPos);
      c.group.lookAt(tmpPos.x + tmpTan.x, tmpPos.y + tmpTan.y, tmpPos.z + tmpTan.z);
      // Keep car centered cleanly right on track loop rails
      c.group.rotateY(-Math.PI / 2);
    }

    // 4) Animated Park Swings (Hanchalaylar)
    swingPivots.forEach((p, idx) => {
      p.rotation.x = Math.sin(elapsed * 1.85 + idx * 0.95) * 0.62;
    });

    // 5) Roaming animated 3D Horses (trotting legs, nodding head, swishing tail)
    for (const h of horses) {
      const a = elapsed * h.speed + h.phase;
      const hx = h.centerX + Math.cos(a) * h.radiusX;
      const hz = h.centerZ + Math.sin(a) * h.radiusZ;
      h.root.position.set(hx, 0, hz);
      const dx = -Math.sin(a) * h.radiusX;
      const dz = Math.cos(a) * h.radiusZ;
      h.root.rotation.y = Math.atan2(dx, dz);
      const trot = elapsed * 5.2 + h.phase;
      h.legs[0].rotation.x = Math.sin(trot) * 0.48;
      h.legs[1].rotation.x = -Math.sin(trot) * 0.48;
      h.legs[2].rotation.x = -Math.sin(trot) * 0.48;
      h.legs[3].rotation.x = Math.sin(trot) * 0.48;
      h.headGroup.rotation.x = Math.sin(trot * 0.5) * 0.1;
      h.tail.rotation.z = Math.sin(elapsed * 3.8 + h.phase) * 0.24;
    }

    // 6) Park & Spain strolling visitors
    for (const v of visitors) {
      const a = elapsed * v.speed + v.phase;
      v.root.position.set(v.centerX + Math.cos(a) * v.radius, 0, v.centerZ + Math.sin(a) * v.radius);
      v.root.rotation.y = Math.atan2(-Math.sin(a), Math.cos(a));
      const walk = elapsed * 4.5 + v.phase;
      v.leftLeg.rotation.x = Math.sin(walk) * 0.42;
      v.rightLeg.rotation.x = -Math.sin(walk) * 0.42;
      v.leftArm.rotation.x = -Math.sin(walk) * 0.36;
      v.rightArm.rotation.x = Math.sin(walk) * 0.36;
    }

    // 7) Spain fountain arcing jets, palm breeze sway, fluttering bunting, bougainvillea petals
    fountainDrops.forEach((d, idx) => {
      const t = (elapsed * 1.1 + idx / fountainDrops.length) % 1.0;
      const ang = (idx / fountainDrops.length) * Math.PI * 2;
      const rad = 0.6 + t * 8.2;
      d.position.set(
        Math.cos(ang) * rad,
        4.6 + Math.sin(t * Math.PI) * 5.2 - t * 2.8,
        -6 + Math.sin(ang) * rad,
      );
    });
    palmCrowns.forEach((p, idx) => {
      p.rotation.z = Math.sin(elapsed * 1.4 + idx * 0.7) * 0.045;
    });
    buntingGroups.forEach((b, idx) => {
      b.rotation.x = Math.sin(elapsed * 2.4 + idx) * 0.14;
    });

    const pArr = petalGeo.attributes.position.array as Float32Array;
    for (let i = 0; i < petalCount; i++) {
      pArr[i * 3 + 1] -= dt * (0.9 + (i % 3) * 0.3);
      pArr[i * 3] += Math.sin(elapsed * 1.1 + i) * dt * 1.4;
      if (pArr[i * 3 + 1] < 0.8) pArr[i * 3 + 1] = 24;
    }
    petalGeo.attributes.position.needsUpdate = true;
  };

  const dispose = () => {
    group.traverse((obj) => {
      if (obj instanceof THREE.Mesh || obj instanceof THREE.Points) {
        obj.geometry.dispose();
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        for (const m of mats) {
          if (m && 'map' in m && m.map instanceof THREE.Texture) m.map.dispose();
          m.dispose();
        }
      }
    });
  };

  return { group, update, dispose };
}

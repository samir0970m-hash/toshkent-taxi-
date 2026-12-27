import * as THREE from 'three';
import type { FurnitureId, HouseId, InteriorObjectState, ShopItemId } from './types';
import { HOUSE_INTERIOR_THEMES } from './prisonAndWorldRules';
import { SHOP_LOCATIONS, SHOP_MAP } from './data';

export interface InteriorAnchor {
  type:
    | 'interior_tv'
    | 'interior_lights'
    | 'interior_fridge'
    | 'interior_fridge_stock'
    | 'interior_wardrobe'
    | 'interior_bed'
    | 'interior_shop_counter'
    | 'interior_bank_desk'
    | 'interior_bank_vault'
    | 'interior_cafe_counter'
    | 'interior_clothing_rack'
    | 'interior_clothing_mirror'
    | 'interior_pharmacy_counter'
    | 'interior_exit';
  label: string;
  x: number;
  z: number;
  radius: number;
}

export interface ShopInteriorHandle {
  scene: THREE.Scene;
  bounds: { minX: number; maxX: number; minZ: number; maxZ: number };
  spawn: { x: number; z: number; yaw: number };
  anchors: InteriorAnchor[];
  setShopBrand: (shopId: string) => void;
  setHoveredPickup: (itemId: ShopItemId | null) => void;
  getNearestPickup: (playerX: number, playerZ: number, maxDist?: number) => { itemId: ShopItemId; label: string; price: number } | null;
  pickUpNearestOrItem: (
    playerX: number,
    playerZ: number,
    itemId?: ShopItemId,
  ) => { itemId: ShopItemId; label: string } | null;
  tryRaycastPickup: (
    raycaster: THREE.Raycaster,
    playerX: number,
    playerZ: number,
  ) => { itemId: ShopItemId; label: string } | null;
  tryRaycastHover: (raycaster: THREE.Raycaster) => ShopItemId | null;
  update: (dt: number, elapsed: number, playerX: number, playerZ: number) => void;
  dispose: () => void;
}

export interface HouseInteriorHandle {
  scene: THREE.Scene;
  bounds: { minX: number; maxX: number; minZ: number; maxZ: number };
  spawn: { x: number; z: number; yaw: number };
  anchors: InteriorAnchor[];
  triggerFridgeFlicker: () => void;
  triggerPlaceFoodInFridge: () => void;
  setHouseTheme: (houseId: HouseId) => void;
  update: (
    dt: number,
    elapsed: number,
    state: InteriorObjectState,
    ownedFurniture: FurnitureId[],
    carriedFood?: number,
    playerPos?: { x: number; z: number; yaw: number },
  ) => void;
  getRoomLabel: (x: number, z: number) => string;
  dispose: () => void;
}

function makeCanvasTexture(
  width: number,
  height: number,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (ctx) draw(ctx, width, height);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function makeTileTexture(base: string, line: string, tiles: number): THREE.CanvasTexture {
  const tex = makeCanvasTexture(512, 512, (ctx, w, h) => {
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, w, h);
    const step = w / tiles;
    ctx.strokeStyle = line;
    ctx.lineWidth = 3;
    for (let i = 0; i <= tiles; i++) {
      const p = i * step;
      ctx.beginPath();
      ctx.moveTo(p, 0);
      ctx.lineTo(p, h);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, p);
      ctx.lineTo(w, p);
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    for (let r = 0; r < tiles; r++) {
      for (let c = 0; c < tiles; c++) {
        if ((r + c) % 2 === 0) {
          ctx.fillRect(c * step + 2, r * step + 2, step - 4, step - 4);
        }
      }
    }
  });
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function makeWoodFloorTexture(): THREE.CanvasTexture {
  const tex = makeCanvasTexture(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#9e6b43';
    ctx.fillRect(0, 0, w, h);
    const rows = 8;
    const rh = h / rows;
    for (let r = 0; r < rows; r++) {
      ctx.fillStyle = r % 2 === 0 ? '#a9744a' : '#96633c';
      ctx.fillRect(0, r * rh, w, rh - 2);
      ctx.fillStyle = 'rgba(70,40,20,0.35)';
      ctx.fillRect(0, (r + 1) * rh - 2, w, 2);
      const offset = (r % 2) * 128;
      ctx.fillRect(offset, r * rh, 2, rh);
      ctx.fillRect((offset + 256) % w, r * rh, 2, rh);
    }
  });
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function makeUzbekRugTexture(): THREE.CanvasTexture {
  return makeCanvasTexture(512, 320, (ctx, w, h) => {
    ctx.fillStyle = '#7f1d1d';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 14;
    ctx.strokeRect(18, 18, w - 36, h - 36);
    ctx.strokeStyle = '#fef3c7';
    ctx.lineWidth = 6;
    ctx.strokeRect(38, 38, w - 76, h - 76);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(58, 58, w - 116, h - 116);
    for (let i = 0; i < 3; i++) {
      const cx = 136 + i * 120;
      const cy = h / 2;
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath();
      ctx.moveTo(cx, cy - 52);
      ctx.lineTo(cx + 42, cy);
      ctx.lineTo(cx, cy + 52);
      ctx.lineTo(cx - 42, cy);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#dc2626';
      ctx.beginPath();
      ctx.moveTo(cx, cy - 28);
      ctx.lineTo(cx + 22, cy);
      ctx.lineTo(cx, cy + 28);
      ctx.lineTo(cx - 22, cy);
      ctx.closePath();
      ctx.fill();
    }
  });
}

function createCashierNpc(): { group: THREE.Group; head: THREE.Mesh; rightArm: THREE.Mesh } {
  const g = new THREE.Group();
  const legMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.9 });
  const shirtMat = new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.7 });
  const apronMat = new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.75 });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xe6b89c, roughness: 0.65 });
  const hairMat = new THREE.MeshStandardMaterial({ color: 0x1c1917, roughness: 0.85 });

  const leftLeg = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.72, 0.2), legMat);
  leftLeg.position.set(-0.12, 0.36, 0);
  const rightLeg = leftLeg.clone();
  rightLeg.position.x = 0.12;
  g.add(leftLeg, rightLeg);

  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.68, 0.26), shirtMat);
  torso.position.y = 1.06;
  torso.castShadow = true;
  g.add(torso);

  const apron = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.56, 0.04), apronMat);
  apron.position.set(0, 0.98, 0.145);
  g.add(apron);

  const leftArm = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.56, 0.14), shirtMat);
  leftArm.position.set(-0.32, 1.04, 0);
  const rightArm = leftArm.clone();
  rightArm.position.set(0.32, 1.08, 0.08);
  g.add(leftArm, rightArm);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.19, 16, 14), skinMat);
  head.position.y = 1.6;
  g.add(head);

  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.21, 0.12, 16), apronMat);
  cap.position.y = 1.72;
  g.add(cap);
  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 10, 0, Math.PI * 2, Math.PI * 0.45, Math.PI * 0.55), hairMat);
  hair.position.set(0, 1.6, -0.02);
  g.add(hair);

  return { group: g, head, rightArm };
}

export function buildShopInteriorScene(): ShopInteriorHandle {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xeef2f7);
  scene.fog = new THREE.Fog(0xeef2f7, 26, 52);

  const disposables: Array<{ dispose: () => void }> = [];
  const track = <T extends { dispose: () => void }>(item: T): T => {
    disposables.push(item);
    return item;
  };

  // Bright supermarket lighting
  const hemi = new THREE.HemisphereLight(0xffffff, 0xcbd5e1, 1.35);
  scene.add(hemi);
  const key = new THREE.DirectionalLight(0xfffdf6, 0.85);
  key.position.set(4, 10, 6);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  scene.add(key);

  const W = 20;
  const D = 16;
  const H = 4.6;

  // Floor
  const tileTex = track(makeTileTexture('#f1f5f9', '#cbd5e1', 8));
  tileTex.repeat.set(5, 4);
  const floor = new THREE.Mesh(
    track(new THREE.PlaneGeometry(W, D)),
    track(new THREE.MeshStandardMaterial({ map: tileTex, roughness: 0.42, metalness: 0.05 }))
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  // Walls
  const wallMat = track(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.9 }));
  const stripeMat = track(new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.6 }));

  const backWall = new THREE.Mesh(track(new THREE.BoxGeometry(W, H, 0.3)), wallMat);
  backWall.position.set(0, H / 2, -D / 2);
  scene.add(backWall);

  const leftWall = new THREE.Mesh(track(new THREE.BoxGeometry(0.3, H, D)), wallMat);
  leftWall.position.set(-W / 2, H / 2, 0);
  scene.add(leftWall);

  const rightWall = new THREE.Mesh(track(new THREE.BoxGeometry(0.3, H, D)), wallMat);
  rightWall.position.set(W / 2, H / 2, 0);
  scene.add(rightWall);

  // Front wall cutaway (keeps low threshold curb & glowing exit mat so camera is never blocked!)
  const frontCurb = new THREE.Mesh(track(new THREE.BoxGeometry(W, 0.22, 0.28)), stripeMat);
  frontCurb.position.set(0, 0.11, D / 2);
  scene.add(frontCurb);

  // Brand stripe
  const backStripe = new THREE.Mesh(track(new THREE.BoxGeometry(W - 0.2, 0.42, 0.36)), stripeMat);
  backStripe.position.set(0, 3.82, -D / 2 + 0.05);
  scene.add(backStripe);

  // Ceiling & light panels
  const ceiling = new THREE.Mesh(
    track(new THREE.PlaneGeometry(W, D)),
    track(new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.95 }))
  );
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.y = H;
  scene.add(ceiling);

  const lampMat = track(
    new THREE.MeshBasicMaterial({ color: 0xfffef2 })
  );
  for (let x = -6; x <= 6; x += 4) {
    for (let z = -4; z <= 4; z += 4) {
      const panel = new THREE.Mesh(track(new THREE.BoxGeometry(1.8, 0.08, 0.6)), lampMat);
      panel.position.set(x, H - 0.05, z);
      scene.add(panel);
    }
  }

  // Sliding glass exit doors (low cutaway height so they frame exit cleanly without hiding player)
  const doorGlassMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0xbae6fd,
      transparent: true,
      opacity: 0.42,
      roughness: 0.08,
      metalness: 0.1,
    })
  );
  const frameMat = track(new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.6, roughness: 0.35 }));
  const doorLeft = new THREE.Mesh(track(new THREE.BoxGeometry(1.75, 0.45, 0.08)), doorGlassMat);
  doorLeft.position.set(-0.9, 0.28, D / 2 - 0.16);
  const doorRight = new THREE.Mesh(track(new THREE.BoxGeometry(1.75, 0.45, 0.08)), doorGlassMat);
  doorRight.position.set(0.9, 0.28, D / 2 - 0.16);
  scene.add(doorLeft, doorRight);

  const exitMat = track(new THREE.MeshStandardMaterial({ color: 0x16a34a, emissive: 0x16a34a, emissiveIntensity: 0.65 }));
  const exitSign = new THREE.Mesh(track(new THREE.BoxGeometry(2.8, 0.12, 0.35)), exitMat);
  exitSign.position.set(0, 0.08, D / 2 - 0.25);
  scene.add(exitSign);

  // Welcome mat
  const matMesh = new THREE.Mesh(
    track(new THREE.BoxGeometry(3.4, 0.03, 1.4)),
    track(new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.95 }))
  );
  matMesh.position.set(0, 0.015, D / 2 - 1.1);
  scene.add(matMesh);

  // Product banner sign on back wall
  let signMesh: THREE.Mesh;
  const makeBanner = (name: string, accent: string) =>
    makeCanvasTexture(512, 128, (ctx, w, h) => {
      ctx.fillStyle = accent;
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 54px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(name, w / 2, h / 2);
    });
  const bannerMat = track(
    new THREE.MeshBasicMaterial({ map: track(makeBanner('KORZINKA', '#16a34a')) })
  );
  signMesh = new THREE.Mesh(track(new THREE.PlaneGeometry(6.4, 1.12)), bannerMat);
  signMesh.position.set(0, 3.68, -D / 2 + 0.42);
  scene.add(signMesh);

  // Helper: Crisp double-sided 3D product name & price sign readable from cutaway camera and eye level
  const makeProductSign = (title: string, subtitle: string, accent: string, w = 2.6, h = 0.88) => {
    const tex = track(
      makeCanvasTexture(512, 176, (ctx, cw, ch) => {
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(0, 0, cw, ch);
        ctx.fillStyle = accent;
        ctx.fillRect(0, 0, cw, 26);
        ctx.strokeStyle = accent;
        ctx.lineWidth = 8;
        ctx.strokeRect(4, 4, cw - 8, ch - 8);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 44px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(title, cw / 2, 86);
        ctx.fillStyle = '#facc15';
        ctx.font = 'bold 34px sans-serif';
        ctx.fillText(subtitle, cw / 2, 138);
      }),
    );
    const mat = track(new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide }));
    const sign = new THREE.Mesh(track(new THREE.PlaneGeometry(w, h)), mat);
    return sign;
  };

  // Exit label plaque above threshold mat
  const exitLabelSign = makeProductSign('CHIQISH', 'Ko‘chaga chiqish', '#16a34a', 2.4, 0.68);
  exitLabelSign.position.set(0, 0.92, D / 2 - 0.16);
  exitLabelSign.rotation.x = -0.35;
  scene.add(exitLabelSign);

  // 3 Stocked supermarket aisles with real 3D product name & price labels
  const shelfMat = track(new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.6, metalness: 0.3 }));
  const productColors = [0xef4444, 0xf59e0b, 0x22c55e, 0x3b82f6, 0xec4899, 0xeab308, 0xf8fafc, 0x8b5cf6];
  const productMats = productColors.map((c) =>
    track(new THREE.MeshStandardMaterial({ color: c, roughness: 0.48 }))
  );

  const aisleConfigs: Array<{
    x: number;
    frontTitle: string;
    frontPrice: string;
    frontColor: string;
    backTitle: string;
    backPrice: string;
    backColor: string;
  }> = [
    {
      x: -5.8,
      frontTitle: 'NON VA CHOY',
      frontPrice: '35 000 so‘m',
      frontColor: '#f59e0b',
      backTitle: 'ENERGETIK',
      backPrice: '45 000 so‘m',
      backColor: '#10b981',
    },
    {
      x: -1.6,
      frontTitle: 'AVTO ATIR',
      frontPrice: '65 000 so‘m',
      frontColor: '#06b6d4',
      backTitle: 'ZARYADLOVCHI',
      backPrice: '90 000 so‘m',
      backColor: '#6366f1',
    },
    {
      x: 2.6,
      frontTitle: 'REGISTRATOR',
      frontPrice: '250 000 so‘m',
      frontColor: '#3b82f6',
      backTitle: 'ANTIRADAR PRO',
      backPrice: '450 000 so‘m',
      backColor: '#ef4444',
    },
  ];

  aisleConfigs.forEach((cfg, ai) => {
    const rack = new THREE.Group();
    rack.position.set(cfg.x, 0, -1.2);
    const spine = new THREE.Mesh(track(new THREE.BoxGeometry(0.14, 2.35, 6.2)), shelfMat);
    spine.position.y = 1.175;
    spine.castShadow = true;
    rack.add(spine);

    for (let level = 0; level < 4; level++) {
      const sy = 0.32 + level * 0.56;
      const plank = new THREE.Mesh(track(new THREE.BoxGeometry(1.18, 0.06, 6.2)), frameMat);
      plank.position.y = sy;
      rack.add(plank);

      for (let side of [-1, 1]) {
        for (let slot = -5; slot <= 5; slot++) {
          const pMat = productMats[(ai * 7 + level * 3 + Math.abs(slot) + (side > 0 ? 1 : 0)) % productMats.length];
          const bh = 0.26 + ((slot * slot + level) % 3) * 0.05;
          const bw = 0.32;
          const box = new THREE.Mesh(track(new THREE.BoxGeometry(bw, bh, 0.38)), pMat);
          box.position.set(side * 0.32, sy + 0.03 + bh / 2, slot * 0.52);
          rack.add(box);
        }
      }
    }

    // Overhead angled 3D sign mounted cleanly on top of a shorter center pole (pole stops at sign bottom!)
    const poleMat = track(new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.65, roughness: 0.35 }));
    const pole = new THREE.Mesh(track(new THREE.CylinderGeometry(0.038, 0.038, 0.38, 8)), poleMat);
    pole.position.set(0, 2.54, 1.96);
    rack.add(pole);

    const frontOverhead = makeProductSign(cfg.frontTitle, cfg.frontPrice, cfg.frontColor, 2.38, 0.72);
    frontOverhead.position.set(0, 3.06, 2.02);
    frontOverhead.rotation.x = -0.14;
    rack.add(frontOverhead);

    // Secondary item displayed cleanly on the front end-cap plaque so all 6 products are readable with zero overlap!
    const endCapSign = makeProductSign(cfg.backTitle, cfg.backPrice, cfg.backColor, 1.72, 0.58);
    endCapSign.position.set(0, 2.0, 3.16);
    rack.add(endCapSign);

    scene.add(rack);
  });

  // Cold drinks refrigerator wall on the back
  const fridgeBody = new THREE.Mesh(
    track(new THREE.BoxGeometry(8.4, 2.6, 0.9)),
    track(new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4, metalness: 0.35 }))
  );
  fridgeBody.position.set(-4.2, 1.3, -D / 2 + 0.7);
  scene.add(fridgeBody);
  const fridgeGlow = new THREE.Mesh(
    track(new THREE.PlaneGeometry(7.8, 2.0)),
    track(new THREE.MeshBasicMaterial({ color: 0xe0f2fe }))
  );
  fridgeGlow.position.set(-4.2, 1.4, -D / 2 + 1.16);
  scene.add(fridgeGlow);
  for (let i = 0; i < 10; i++) {
    const bottle = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.11, 0.11, 0.42, 8)),
      productMats[i % productMats.length]
    );
    bottle.position.set(-7.6 + i * 0.72, 1.1, -D / 2 + 1.24);
    scene.add(bottle);
  }
  const fridgeHeaderSign = makeProductSign('ICHIMLIKLAR', 'Muzlatkich · 45 000 so‘m', '#0284c7', 3.65, 0.62);
  fridgeHeaderSign.position.set(-4.2, 2.66, -D / 2 + 1.22);
  scene.add(fridgeHeaderSign);

  // Fresh fruit crates on right
  const crateMat = track(new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.85 }));
  const crateLabels: Array<[string, string, string]> = [
    ['OLMA · ANOR', 'Yangi hosil', '#ef4444'],
    ['UZUM · NOK', 'Toshkent bog‘i', '#22c55e'],
    ['LIMON · APELSIN', 'Vitaminli', '#f59e0b'],
  ];
  for (let i = 0; i < 3; i++) {
    const crate = new THREE.Mesh(track(new THREE.BoxGeometry(1.5, 0.8, 2.2)), crateMat);
    crate.position.set(8.2, 0.4, -4.4 + i * 2.6);
    scene.add(crate);
    const fruitMat = productMats[i === 0 ? 0 : i === 1 ? 2 : 1];
    for (let f = 0; f < 6; f++) {
      const fruit = new THREE.Mesh(track(new THREE.SphereGeometry(0.16, 10, 8)), fruitMat);
      fruit.position.set(
        8.2 + ((f % 2) - 0.5) * 0.45,
        0.92,
        -4.4 + i * 2.6 + (Math.floor(f / 2) - 1) * 0.48
      );
      scene.add(fruit);
    }
    const [ft, fs, fc] = crateLabels[i];
    const crateSign = makeProductSign(ft, fs, fc, 1.85, 0.62);
    crateSign.position.set(7.42, 1.48, -4.4 + i * 2.6);
    crateSign.rotation.y = -Math.PI / 2;
    scene.add(crateSign);
  }
  const fruitWallSign = makeProductSign('MEVALAR BO‘LIMI', 'Har kuni yangi', '#ea580c', 3.4, 0.84);
  fruitWallSign.position.set(8.92, 3.05, -1.8);
  fruitWallSign.rotation.y = -Math.PI / 2;
  scene.add(fruitWallSign);

  // Checkout counter + cashier NPC + 3D POS card payment terminal on right-front
  const counterBase = new THREE.Mesh(
    track(new THREE.BoxGeometry(3.8, 1.05, 1.05)),
    track(new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.5, metalness: 0.2 }))
  );
  counterBase.position.set(5.8, 0.525, 3.2);
  counterBase.castShadow = true;
  scene.add(counterBase);
  const counterTop = new THREE.Mesh(
    track(new THREE.BoxGeometry(4.0, 0.1, 1.2)),
    track(new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.3 }))
  );
  counterTop.position.set(5.8, 1.08, 3.2);
  scene.add(counterTop);
  const register = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.55, 0.45, 0.4)),
    track(new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.4 }))
  );
  register.position.set(5.1, 1.32, 3.2);
  scene.add(register);
  const regScreen = new THREE.Mesh(
    track(new THREE.PlaneGeometry(0.38, 0.22)),
    track(new THREE.MeshBasicMaterial({ color: 0x38bdf8 }))
  );
  regScreen.position.set(5.1, 1.38, 3.41);
  scene.add(regScreen);

  // 3D POS card terminal (Uzcard / Humo contactless reader)
  const posGroup = new THREE.Group();
  posGroup.position.set(6.45, 1.13, 3.48);
  const posStand = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.06, 0.085, 0.14, 10)),
    track(new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4, metalness: 0.5 }))
  );
  posStand.position.y = 0.07;
  posGroup.add(posStand);
  const posBody = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.28, 0.1, 0.42)),
    track(new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.32, metalness: 0.4 }))
  );
  posBody.position.set(0, 0.18, 0.03);
  posBody.rotation.x = 0.52;
  posGroup.add(posBody);
  const posScreenTex = track(
    makeCanvasTexture(256, 180, (ctx, cw, ch) => {
      ctx.fillStyle = '#0ea5e9';
      ctx.fillRect(0, 0, cw, ch);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(10, 10, cw - 20, ch - 20);
      ctx.fillStyle = '#38bdf8';
      ctx.font = 'bold 34px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('KARTA', cw / 2, 68);
      ctx.fillStyle = '#4ade80';
      ctx.font = 'bold 24px sans-serif';
      ctx.fillText('UZCARD · HUMO', cw / 2, 114);
      ctx.fillStyle = '#facc15';
      ctx.font = 'bold 20px sans-serif';
      ctx.fillText('((( TAP )))', cw / 2, 150);
    }),
  );
  const posScreen = new THREE.Mesh(
    track(new THREE.PlaneGeometry(0.23, 0.16)),
    track(new THREE.MeshBasicMaterial({ map: posScreenTex }))
  );
  posScreen.position.set(0, 0.255, 0.015);
  posScreen.rotation.x = -Math.PI / 2 + 0.52;
  posGroup.add(posScreen);
  const posLed = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.18, 0.025, 0.03)),
    track(new THREE.MeshBasicMaterial({ color: 0x22c55e }))
  );
  posLed.position.set(0, 0.17, 0.23);
  posGroup.add(posLed);
  scene.add(posGroup);

  // Hanging checkout sign naming Cash + Card payments (shifted inward to frame cleanly)
  const checkoutSign = makeProductSign('KASSA', 'Naqd · Karta (Uzcard/Humo)', '#10b981', 2.75, 0.82);
  checkoutSign.position.set(5.35, 2.72, 3.2);
  checkoutSign.rotation.x = -0.14;
  scene.add(checkoutSign);

  const cashier = createCashierNpc();
  cashier.group.position.set(5.9, 0, 2.05);
  scene.add(cashier.group);

  // Subtle highlight rings on floor for interactive zones
  const counterRing = new THREE.Mesh(
    track(new THREE.RingGeometry(0.85, 1.05, 28)),
    track(new THREE.MeshBasicMaterial({ color: 0x10b981, side: THREE.DoubleSide }))
  );
  counterRing.rotation.x = -Math.PI / 2;
  counterRing.position.set(5.8, 0.02, 5.05);
  scene.add(counterRing);

  const anchors: InteriorAnchor[] = [
    {
      type: 'interior_shop_counter',
      label: 'Kassa — mahsulotlar sotib olish',
      x: 5.8,
      z: 5.05,
      radius: 2.8,
    },
    {
      type: 'interior_exit',
      label: 'Tashqariga chiqish',
      x: 0,
      z: D / 2 - 1.2,
      radius: 2.3,
    },
  ];

  // Floating/rotating 3D featured product display items with floating name/price badges & pickup arc animation
  const makeFloatingBadgeSprite = (title: string, priceText: string, accent: string) => {
    const tex = track(
      makeCanvasTexture(384, 120, (ctx, cw, ch) => {
        ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
        ctx.beginPath();
        ctx.roundRect(6, 6, cw - 12, ch - 12, 18);
        ctx.fill();
        ctx.strokeStyle = accent;
        ctx.lineWidth = 6;
        ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 30px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(title, cw / 2, 44);
        ctx.fillStyle = '#facc15';
        ctx.font = 'bold 26px sans-serif';
        ctx.fillText(priceText, cw / 2, 86);
      }),
    );
    const mat = track(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: true }));
    const sprite = new THREE.Sprite(mat);
    sprite.scale.set(1.56, 0.49, 1);
    return sprite;
  };

  interface FloatingProductEntry {
    itemId: ShopItemId;
    label: string;
    price: number;
    color: number;
    mesh: THREE.Object3D;
    hitMesh: THREE.Mesh;
    glowMat: THREE.MeshStandardMaterial;
    halo: THREE.Mesh;
    badge: THREE.Sprite;
    baseX: number;
    baseY: number;
    baseZ: number;
    phase: number;
  }

  const floatItems: FloatingProductEntry[] = [];
  const floatSpecs: Array<{
    itemId: ShopItemId;
    x: number;
    y: number;
    z: number;
    color: number;
    shortTitle: string;
    priceLabel: string;
    kind: 'orb' | 'fridge';
  }> = [
    { itemId: 'non_choy', x: -5.8, y: 0.96, z: 4.85, color: 0xf59e0b, shortTitle: 'NON VA CHOY', priceLabel: '35 000 so‘m', kind: 'orb' },
    { itemId: 'air_freshener', x: -1.6, y: 0.96, z: 4.85, color: 0x06b6d4, shortTitle: 'AVTO ATIR', priceLabel: '65 000 so‘m', kind: 'orb' },
    { itemId: 'dashcam', x: 2.6, y: 0.96, z: 4.85, color: 0x3b82f6, shortTitle: 'REGISTRATOR', priceLabel: '250 000 so‘m', kind: 'orb' },
    { itemId: 'energy', x: -5.8, y: 1.05, z: -5.1, color: 0x10b981, shortTitle: 'ENERGETIK', priceLabel: '45 000 so‘m', kind: 'orb' },
    { itemId: 'phone_charger', x: -1.6, y: 1.05, z: -5.1, color: 0x6366f1, shortTitle: 'ZARYADLOVCHI', priceLabel: '90 000 so‘m', kind: 'orb' },
    { itemId: 'radar_detector', x: 2.6, y: 1.05, z: -5.1, color: 0xef4444, shortTitle: 'ANTIRADAR PRO', priceLabel: '450 000 so‘m', kind: 'orb' },
    { itemId: 'fridge', x: 5.2, y: 1.26, z: -5.25, color: 0x38bdf8, shortTitle: 'MUZLATGICH', priceLabel: '380 000 so‘m', kind: 'fridge' },
  ];

  // Pedestal base under smart fridge display
  const fridgeDisplayPedestal = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.9, 1.02, 0.24, 24)),
    track(new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.35, metalness: 0.55 })),
  );
  fridgeDisplayPedestal.position.set(5.2, 0.12, -5.25);
  scene.add(fridgeDisplayPedestal);

  floatSpecs.forEach((spec, idx) => {
    const glowMat = track(
      new THREE.MeshStandardMaterial({
        color: spec.color,
        emissive: spec.color,
        emissiveIntensity: 0.38,
        metalness: spec.kind === 'fridge' ? 0.6 : 0.45,
        roughness: 0.22,
      }),
    );

    let rootObj: THREE.Object3D;
    let hitMesh: THREE.Mesh;

    if (spec.kind === 'fridge') {
      const fGroup = new THREE.Group();
      const body = new THREE.Mesh(
        track(new THREE.BoxGeometry(0.76, 1.28, 0.62)),
        track(new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.65, roughness: 0.2 })),
      );
      fGroup.add(body);
      const trim = new THREE.Mesh(track(new THREE.BoxGeometry(0.78, 0.04, 0.64)), glowMat);
      trim.position.y = 0.08;
      fGroup.add(trim);
      const handleL = new THREE.Mesh(
        track(new THREE.BoxGeometry(0.05, 0.44, 0.06)),
        track(new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.85, roughness: 0.2 })),
      );
      handleL.position.set(-0.08, 0.26, 0.34);
      const handleR = handleL.clone();
      handleR.position.x = 0.08;
      const screen = new THREE.Mesh(
        track(new THREE.PlaneGeometry(0.22, 0.3)),
        track(new THREE.MeshBasicMaterial({ color: 0x38bdf8 })),
      );
      screen.position.set(0.22, 0.34, 0.32);
      fGroup.add(handleL, handleR, screen);
      fGroup.position.set(spec.x, spec.y, spec.z);
      rootObj = fGroup;

      hitMesh = new THREE.Mesh(
        track(new THREE.BoxGeometry(1.1, 1.55, 1.0)),
        track(new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })),
      );
      hitMesh.position.set(spec.x, spec.y, spec.z);
      scene.add(hitMesh);
    } else {
      const itemMesh = new THREE.Mesh(track(new THREE.OctahedronGeometry(0.3, 0)), glowMat);
      itemMesh.position.set(spec.x, spec.y, spec.z);
      rootObj = itemMesh;
      hitMesh = itemMesh;
    }

    hitMesh.userData.pickupItemId = spec.itemId;
    scene.add(rootObj);

    const halo = new THREE.Mesh(
      track(new THREE.RingGeometry(spec.kind === 'fridge' ? 0.72 : 0.34, spec.kind === 'fridge' ? 0.9 : 0.48, 22)),
      track(new THREE.MeshBasicMaterial({ color: spec.color, side: THREE.DoubleSide, transparent: true, opacity: 0.48 })),
    );
    halo.rotation.x = -Math.PI / 2;
    halo.position.set(spec.x, 0.04, spec.z);
    scene.add(halo);

    const badge = makeFloatingBadgeSprite(spec.shortTitle, spec.priceLabel, `#${spec.color.toString(16).padStart(6, '0')}`);
    badge.position.set(spec.x, spec.y + (spec.kind === 'fridge' ? 1.04 : 0.56), spec.z);
    scene.add(badge);

    const shopSpec = SHOP_MAP[spec.itemId];
    floatItems.push({
      itemId: spec.itemId,
      label: shopSpec?.name ?? spec.shortTitle,
      price: shopSpec?.price ?? 0,
      color: spec.color,
      mesh: rootObj,
      hitMesh,
      glowMat,
      halo,
      badge,
      baseX: spec.x,
      baseY: spec.y,
      baseZ: spec.z,
      phase: idx * 1.05,
    });
  });

  // Short-lived 3D pickup arc clones flying from shelf -> player hand -> shrinking into cart!
  interface FlyingPickup {
    mesh: THREE.Mesh;
    startX: number;
    startY: number;
    startZ: number;
    targetX: number;
    targetZ: number;
    progress: number;
  }
  const flyingPickups: FlyingPickup[] = [];
  const pickupGeo = track(new THREE.OctahedronGeometry(0.24, 0));

  const spawnPickupArc = (entry: FloatingProductEntry, targetX: number, targetZ: number) => {
    const mat = new THREE.MeshStandardMaterial({
      color: entry.color,
      emissive: entry.color,
      emissiveIntensity: 0.95,
      metalness: 0.4,
      roughness: 0.2,
    });
    const clone = new THREE.Mesh(pickupGeo, mat);
    clone.position.set(entry.baseX, entry.baseY, entry.baseZ);
    scene.add(clone);
    flyingPickups.push({
      mesh: clone,
      startX: entry.baseX,
      startY: entry.baseY,
      startZ: entry.baseZ,
      targetX,
      targetZ,
      progress: 0,
    });
  };

  let hoveredPickupId: ShopItemId | null = null;

  // Hinged transparent fridge door that swings open smoothly + cold mist particles inside!
  const fridgeDoorPivot = new THREE.Group();
  fridgeDoorPivot.position.set(-0.2, 1.3, -D / 2 + 1.24);
  const fridgeGlassDoor = new THREE.Mesh(
    track(new THREE.BoxGeometry(2.6, 2.1, 0.06)),
    track(new THREE.MeshPhysicalMaterial({ color: 0xbae6fd, transparent: true, opacity: 0.36, roughness: 0.08, metalness: 0.15 })),
  );
  fridgeGlassDoor.position.set(-1.3, 0, 0);
  const fridgeBar = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.08, 0.85, 0.08)),
    track(new THREE.MeshStandardMaterial({ color: 0x0ea5e9, metalness: 0.7, roughness: 0.25 })),
  );
  fridgeBar.position.set(-2.45, 0, 0.08);
  fridgeDoorPivot.add(fridgeGlassDoor, fridgeBar);
  scene.add(fridgeDoorPivot);

  const mistMat = track(new THREE.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.55 }));
  const mistGeo = track(new THREE.SphereGeometry(0.14, 6, 6));
  const mistParticles: Array<{ mesh: THREE.Mesh; phase: number; ox: number }> = [];
  for (let i = 0; i < 16; i++) {
    const m = new THREE.Mesh(mistGeo, mistMat);
    const ox = -1.6 + (i % 8) * 0.26;
    m.position.set(ox - 0.6, 1.8, -D / 2 + 1.35);
    m.visible = false;
    scene.add(m);
    mistParticles.push({ mesh: m, phase: (i * 0.37) % 1, ox });
  }

  let slideOpen = 0;
  let fridgeDoorOpen = 0;

  const findNearest = (playerX: number, playerZ: number, maxDist = 3.2): FloatingProductEntry | null => {
    let best: FloatingProductEntry | null = null;
    let bestD = maxDist;
    for (const fi of floatItems) {
      const d = Math.hypot(playerX - fi.baseX, playerZ - fi.baseZ);
      if (d < bestD) {
        bestD = d;
        best = fi;
      }
    }
    return best;
  };

  return {
    scene,
    bounds: { minX: -9.1, maxX: 9.1, minZ: -6.7, maxZ: 6.4 },
    spawn: { x: 0.4, z: 3.6, yaw: Math.PI },
    anchors,
    setShopBrand: (shopId: string) => {
      const spec = SHOP_LOCATIONS.find((s) => s.id === shopId);
      const brandLabel = spec ? spec.brand.toUpperCase() : 'KORZINKA';
      const hex = spec ? spec.color : '#16a34a';
      stripeMat.color.set(hex);
      const oldMap = bannerMat.map;
      bannerMat.map = track(makeBanner(brandLabel, hex));
      bannerMat.needsUpdate = true;
      if (oldMap) oldMap.dispose();
    },
    setHoveredPickup: (itemId: ShopItemId | null) => {
      hoveredPickupId = itemId;
    },
    getNearestPickup: (playerX: number, playerZ: number, maxDist = 3.2) => {
      const fi = findNearest(playerX, playerZ, maxDist);
      return fi ? { itemId: fi.itemId, label: fi.label, price: fi.price } : null;
    },
    pickUpNearestOrItem: (playerX: number, playerZ: number, itemId?: ShopItemId) => {
      const entry = itemId
        ? floatItems.find((fi) => fi.itemId === itemId) ?? null
        : findNearest(playerX, playerZ, 3.6);
      if (!entry) return null;
      spawnPickupArc(entry, playerX, playerZ);
      return { itemId: entry.itemId, label: entry.label };
    },
    tryRaycastHover: (raycaster: THREE.Raycaster) => {
      const hits = raycaster.intersectObjects(floatItems.map((fi) => fi.hitMesh), false);
      if (hits.length > 0) {
        return (hits[0].object.userData.pickupItemId as ShopItemId) ?? null;
      }
      return null;
    },
    tryRaycastPickup: (raycaster: THREE.Raycaster, playerX: number, playerZ: number) => {
      const hits = raycaster.intersectObjects(floatItems.map((fi) => fi.hitMesh), false);
      if (hits.length === 0) return null;
      const id = hits[0].object.userData.pickupItemId as ShopItemId | undefined;
      if (!id) return null;
      const entry = floatItems.find((fi) => fi.itemId === id);
      if (!entry) return null;
      spawnPickupArc(entry, playerX, playerZ);
      return { itemId: entry.itemId, label: entry.label };
    },
    update: (dt: number, elapsed: number, playerX: number, playerZ: number) => {
      const distDoor = Math.hypot(playerX - 0, playerZ - (D / 2 - 0.6));
      const targetSlide = distDoor < 3.4 ? 1 : 0;
      slideOpen += (targetSlide - slideOpen) * Math.min(1, dt * 6);
      doorLeft.position.x = -0.9 - slideOpen * 1.45;
      doorRight.position.x = 0.9 + slideOpen * 1.45;

      // Proximity + hover glowing & spinning display items
      for (const fi of floatItems) {
        const d = Math.hypot(playerX - fi.baseX, playerZ - fi.baseZ);
        const near = d < 3.6;
        const hovered = hoveredPickupId === fi.itemId;
        const active = near || hovered;
        const speed = active ? 3.4 : 0.9;
        const amp = fi.itemId === 'fridge' ? (active ? 0.08 : 0.025) : active ? 0.24 : 0.06;
        fi.mesh.position.y = fi.baseY + Math.sin(elapsed * speed + fi.phase) * amp + (active ? 0.1 : 0);
        fi.mesh.rotation.y += dt * (fi.itemId === 'fridge' ? (active ? 1.15 : 0.35) : active ? 2.8 : 0.65);
        if (fi.itemId !== 'fridge') {
          fi.mesh.rotation.x = active ? Math.sin(elapsed * 2 + fi.phase) * 0.28 : 0;
        }
        const s = hovered ? 1.28 : near ? 1.18 + Math.sin(elapsed * 4) * 0.06 : 0.96;
        fi.mesh.scale.setScalar(s);
        fi.glowMat.emissiveIntensity = hovered ? 1.45 : near ? 0.95 + Math.sin(elapsed * 5) * 0.25 : 0.34;
        fi.halo.scale.setScalar(active ? 1.32 + Math.sin(elapsed * 4) * 0.1 : 0.94);
        fi.badge.position.y = fi.mesh.position.y + (fi.itemId === 'fridge' ? 1.04 : 0.56);
        fi.badge.scale.set(hovered ? 1.88 : active ? 1.72 : 1.52, hovered ? 0.59 : active ? 0.54 : 0.47, 1);
      }

      // Advance flying pickup arc animations (shelf -> player hand -> shrink into cart)
      for (let i = flyingPickups.length - 1; i >= 0; i--) {
        const fp = flyingPickups[i];
        fp.progress += dt * 1.9;
        const t = Math.min(1, fp.progress);
        const arcY = Math.sin(t * Math.PI) * 1.65;
        fp.mesh.position.set(
          fp.startX + (fp.targetX - fp.startX) * t,
          fp.startY + (1.35 - fp.startY) * t + arcY,
          fp.startZ + (fp.targetZ - fp.startZ) * t,
        );
        fp.mesh.rotation.y += dt * 9;
        fp.mesh.rotation.x += dt * 6;
        const shrink = t < 0.7 ? 1 + Math.sin(t * Math.PI) * 0.28 : Math.max(0.05, 1 - (t - 0.7) / 0.3);
        fp.mesh.scale.setScalar(shrink);
        if (fp.progress >= 1) {
          scene.remove(fp.mesh);
          (fp.mesh.material as THREE.Material).dispose();
          flyingPickups.splice(i, 1);
        }
      }

      // Hinged fridge door opens smoothly when player approaches + cold mist particles drift down!
      const distFridge = Math.hypot(playerX - -2.2, playerZ - (-D / 2 + 2.2));
      const targetFridge = distFridge < 3.8 ? 1 : 0;
      fridgeDoorOpen += (targetFridge - fridgeDoorOpen) * Math.min(1, dt * 3.8);
      fridgeDoorPivot.rotation.y = fridgeDoorOpen * 1.45;
      for (const mp of mistParticles) {
        mp.mesh.visible = fridgeDoorOpen > 0.22;
        if (mp.mesh.visible) {
          mp.phase = (mp.phase + dt * 0.55) % 1;
          mp.mesh.position.set(
            mp.ox - 0.5 + Math.sin(elapsed * 2 + mp.ox * 5) * 0.14,
            2.15 - mp.phase * 1.85,
            -D / 2 + 1.28 + mp.phase * 0.95,
          );
          const ms = 0.5 + mp.phase * 1.45;
          mp.mesh.scale.setScalar(ms * fridgeDoorOpen);
        }
      }

      // Cashier gentle idle animation
      cashier.head.rotation.y = Math.sin(elapsed * 0.9) * 0.25;
      cashier.rightArm.rotation.x = Math.sin(elapsed * 1.4) * 0.16;
      counterRing.rotation.z = elapsed * 0.5;
    },
    dispose: () => {
      for (const fp of flyingPickups) {
        scene.remove(fp.mesh);
        (fp.mesh.material as THREE.Material).dispose();
      }
      disposables.forEach((d) => d.dispose());
    },
  };
}

export function buildHouseInteriorScene(): HouseInteriorHandle {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x1e293b);

  const disposables: Array<{ dispose: () => void }> = [];
  const track = <T extends { dispose: () => void }>(item: T): T => {
    disposables.push(item);
    return item;
  };

  // Ambient + switchable room point lights
  const hemi = new THREE.HemisphereLight(0xfef3c7, 0x334155, 0.85);
  scene.add(hemi);

  const livingLight = new THREE.PointLight(0xfff4d6, 28, 22, 1.3);
  livingLight.position.set(-4.2, 3.6, 2.2);
  scene.add(livingLight);

  const kitchenLight = new THREE.PointLight(0xf8fafc, 22, 18, 1.4);
  kitchenLight.position.set(4.6, 3.6, 2.6);
  scene.add(kitchenLight);

  const bedroomLight = new THREE.PointLight(0xfde68a, 20, 18, 1.4);
  bedroomLight.position.set(-4.2, 3.6, -3.8);
  scene.add(bedroomLight);

  const bathLight = new THREE.PointLight(0xe0f2fe, 18, 16, 1.5);
  bathLight.position.set(5.2, 3.5, -4.2);
  scene.add(bathLight);

  const W = 18;
  const D = 14;
  const H = 4.2;

  // Main warm wood floor
  const woodTex = track(makeWoodFloorTexture());
  woodTex.repeat.set(6, 5);
  const floor = new THREE.Mesh(
    track(new THREE.PlaneGeometry(W, D)),
    track(new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.55 }))
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  // Bathroom tiled zone
  const bathTileTex = track(makeTileTexture('#e0f2fe', '#94a3b8', 6));
  bathTileTex.repeat.set(2, 2);
  const bathFloor = new THREE.Mesh(
    track(new THREE.PlaneGeometry(6.8, 6.2)),
    track(new THREE.MeshStandardMaterial({ map: bathTileTex, roughness: 0.35 }))
  );
  bathFloor.rotation.x = -Math.PI / 2;
  bathFloor.position.set(5.5, 0.015, -3.8);
  scene.add(bathFloor);

  // Kitchen tiled zone
  const kitTileTex = track(makeTileTexture('#f8fafc', '#cbd5e1', 6));
  kitTileTex.repeat.set(2, 2);
  const kitFloor = new THREE.Mesh(
    track(new THREE.PlaneGeometry(7.2, 6.8)),
    track(new THREE.MeshStandardMaterial({ map: kitTileTex, roughness: 0.4 }))
  );
  kitFloor.rotation.x = -Math.PI / 2;
  kitFloor.position.set(5.3, 0.012, 3.4);
  scene.add(kitFloor);

  // Walls
  const wallMat = track(new THREE.MeshStandardMaterial({ color: 0xfef7ed, roughness: 0.92 }));
  const accentWallMat = track(new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.9 }));

  const backWall = new THREE.Mesh(track(new THREE.BoxGeometry(W, H, 0.25)), wallMat);
  backWall.position.set(0, H / 2, -D / 2);
  const leftWall = new THREE.Mesh(track(new THREE.BoxGeometry(0.25, H, D)), wallMat);
  leftWall.position.set(-W / 2, H / 2, 0);
  const rightWall = new THREE.Mesh(track(new THREE.BoxGeometry(0.25, H, D)), wallMat);
  rightWall.position.set(W / 2, H / 2, 0);
  // Diorama cutaway front threshold so camera ALWAYS sees all 4 rooms cleanly!
  const frontCurb = new THREE.Mesh(track(new THREE.BoxGeometry(W, 0.2, 0.25)), accentWallMat);
  frontCurb.position.set(0, 0.1, D / 2);
  scene.add(backWall, leftWall, rightWall, frontCurb);

  // Ceiling + lamps
  const ceiling = new THREE.Mesh(
    track(new THREE.PlaneGeometry(W, D)),
    track(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.95 }))
  );
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.y = H;
  scene.add(ceiling);

  const bulbMat = track(new THREE.MeshBasicMaterial({ color: 0xfef08a }));
  [
    [-4.2, 2.2],
    [4.6, 2.6],
    [-4.2, -3.8],
    [5.2, -4.2],
  ].forEach(([lx, lz]) => {
    const lamp = new THREE.Mesh(track(new THREE.CylinderGeometry(0.32, 0.42, 0.16, 16)), bulbMat);
    lamp.position.set(lx, H - 0.1, lz);
    scene.add(lamp);
  });

  // Low decorative room divider stubs (keeping sightlines clean)
  const divLeft = new THREE.Mesh(track(new THREE.BoxGeometry(4.2, 2.7, 0.18)), accentWallMat);
  divLeft.position.set(-6.8, 1.35, -0.5);
  scene.add(divLeft);
  const divBath = new THREE.Mesh(track(new THREE.BoxGeometry(0.18, 2.7, 3.6)), accentWallMat);
  divBath.position.set(2.0, 1.35, -5.1);
  scene.add(divBath);

  // Window on back wall with sky glow
  const winGlow = new THREE.Mesh(
    track(new THREE.PlaneGeometry(4.2, 1.85)),
    track(new THREE.MeshBasicMaterial({ color: 0x7dd3fc }))
  );
  winGlow.position.set(-4.2, 2.35, -D / 2 + 0.18);
  scene.add(winGlow);

  // Exit welcome mat & glowing threshold (replaces tall front wall door so view is unobstructed)
  const doorMat = track(new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.75 }));
  const exitDoor = new THREE.Mesh(track(new THREE.BoxGeometry(2.6, 0.08, 1.15)), doorMat);
  exitDoor.position.set(0, 0.04, D / 2 - 0.8);
  scene.add(exitDoor);
  const handle = new THREE.Mesh(
    track(new THREE.BoxGeometry(2.2, 0.06, 0.18)),
    track(new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xf59e0b, emissiveIntensity: 0.75 }))
  );
  handle.position.set(0, 0.07, D / 2 - 0.28);
  scene.add(handle);

  // === LIVING ROOM (left-front) ===
  const sofaMat = track(new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.85 }));
  const sofaSeat = new THREE.Mesh(track(new THREE.BoxGeometry(3.4, 0.45, 1.15)), sofaMat);
  sofaSeat.position.set(-4.4, 0.36, 4.35);
  const sofaBack = new THREE.Mesh(track(new THREE.BoxGeometry(3.4, 0.9, 0.28)), sofaMat);
  sofaBack.position.set(-4.4, 0.78, 4.82);
  const sofaArmL = new THREE.Mesh(track(new THREE.BoxGeometry(0.28, 0.7, 1.15)), sofaMat);
  sofaArmL.position.set(-6.05, 0.62, 4.35);
  const sofaArmR = sofaArmL.clone();
  sofaArmR.position.x = -2.75;
  scene.add(sofaSeat, sofaBack, sofaArmL, sofaArmR);

  const woodDarkMat = track(new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.6 }));
  const coffeeTable = new THREE.Mesh(track(new THREE.BoxGeometry(1.8, 0.42, 0.95)), woodDarkMat);
  coffeeTable.position.set(-4.4, 0.21, 2.7);
  scene.add(coffeeTable);

  // TV stand + TV screen (standard & upgradeable Pro)
  const tvStand = new THREE.Mesh(track(new THREE.BoxGeometry(2.6, 0.56, 0.6)), woodDarkMat);
  tvStand.position.set(-4.4, 0.28, 0.25);
  scene.add(tvStand);

  const tvCanvas = document.createElement('canvas');
  tvCanvas.width = 512;
  tvCanvas.height = 256;
  const tvCtx = tvCanvas.getContext('2d');
  const tvTex = track(new THREE.CanvasTexture(tvCanvas));
  tvTex.colorSpace = THREE.SRGBColorSpace;
  const tvFrame = new THREE.Mesh(
    track(new THREE.BoxGeometry(2.25, 1.32, 0.1)),
    track(new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.3, metalness: 0.5 }))
  );
  tvFrame.position.set(-4.4, 1.48, 0.25);
  scene.add(tvFrame);
  const tvScreen = new THREE.Mesh(
    track(new THREE.PlaneGeometry(2.08, 1.16)),
    track(new THREE.MeshBasicMaterial({ map: tvTex }))
  );
  tvScreen.position.set(-4.4, 1.48, 0.31);
  scene.add(tvScreen);

  // Light switch plaque mounted on living-room divider wall
  const switchMat = track(new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xf59e0b, emissiveIntensity: 0.4 }));
  const lightSwitch = new THREE.Mesh(track(new THREE.BoxGeometry(0.28, 0.34, 0.08)), switchMat);
  lightSwitch.position.set(-4.95, 1.35, -0.39);
  scene.add(lightSwitch);

  // === KITCHEN (right-front: Dark Walnut U-shaped modular counter matching attached reference) ===
  const counterMat = track(new THREE.MeshStandardMaterial({ color: 0xe5e0d8, roughness: 0.3 }));
  const walnutMat = track(new THREE.MeshStandardMaterial({ color: 0x3b2c20, roughness: 0.52, metalness: 0.1 }));
  const knobMat = track(new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.2, metalness: 0.9 }));
  const kitCounter = new THREE.Mesh(track(new THREE.BoxGeometry(4.4, 0.92, 0.92)), walnutMat);
  kitCounter.position.set(5.4, 0.46, 5.8);
  const kitTop = new THREE.Mesh(track(new THREE.BoxGeometry(4.5, 0.08, 1.0)), counterMat);
  kitTop.position.set(5.4, 0.95, 5.8);
  // U-shaped return wings
  const kitWingL = new THREE.Mesh(track(new THREE.BoxGeometry(0.92, 0.92, 2.3)), walnutMat);
  kitWingL.position.set(3.66, 0.46, 4.4);
  const kitWingLTop = new THREE.Mesh(track(new THREE.BoxGeometry(1.0, 0.08, 2.36)), counterMat);
  kitWingLTop.position.set(3.66, 0.95, 4.4);
  const kitWingR = new THREE.Mesh(track(new THREE.BoxGeometry(0.92, 0.92, 2.1)), walnutMat);
  kitWingR.position.set(7.14, 0.46, 4.5);
  const kitWingRTop = new THREE.Mesh(track(new THREE.BoxGeometry(1.0, 0.08, 2.16)), counterMat);
  kitWingRTop.position.set(7.14, 0.95, 4.5);
  // Metallic horizontal drawer bars & animated sliding drawer
  const kitDrawers: THREE.Mesh[] = [];
  for (let di = 0; di < 4; di++) {
    const dx = 4.05 + di * 0.9;
    const face = new THREE.Mesh(track(new THREE.BoxGeometry(0.8, 0.34, 0.05)), walnutMat);
    face.position.set(dx, 0.66, 5.32);
    const bar = new THREE.Mesh(track(new THREE.BoxGeometry(0.52, 0.04, 0.06)), knobMat);
    bar.position.set(dx, 0.72, 5.29);
    scene.add(face, bar);
    kitDrawers.push(face);
  }
  scene.add(kitCounter, kitTop, kitWingL, kitWingLTop, kitWingR, kitWingRTop);

  // Hinged Fridge with glowing interior shelves
  const fridgeGroup = new THREE.Group();
  fridgeGroup.position.set(7.6, 0, 2.8);
  const fridgeShell = new THREE.Mesh(
    track(new THREE.BoxGeometry(1.15, 2.25, 1.05)),
    track(new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.55, roughness: 0.25 }))
  );
  fridgeShell.position.y = 1.125;
  fridgeGroup.add(fridgeShell);
  const fridgeInside = new THREE.Mesh(
    track(new THREE.PlaneGeometry(0.96, 1.98)),
    track(new THREE.MeshBasicMaterial({ color: 0xe0f2fe }))
  );
  fridgeInside.position.set(-0.585, 1.125, 0);
  fridgeInside.rotation.y = -Math.PI / 2;
  fridgeGroup.add(fridgeInside);
  const fridgeDoorPivot = new THREE.Group();
  fridgeDoorPivot.position.set(-0.58, 0, -0.5);
  const fridgeDoor = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.1, 2.15, 1.0)),
    track(new THREE.MeshStandardMaterial({ color: 0xf8fafc, metalness: 0.65, roughness: 0.2 }))
  );
  fridgeDoor.position.set(0, 1.1, 0.5);
  fridgeDoorPivot.add(fridgeDoor);
  const fridgeHandle = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.06, 0.65, 0.06)),
    track(new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.85, roughness: 0.2 }))
  );
  fridgeHandle.position.set(-0.08, 1.25, 0.86);
  fridgeDoorPivot.add(fridgeHandle);
  fridgeGroup.add(fridgeDoorPivot);
  scene.add(fridgeGroup);

  // Dining table
  const diningTable = new THREE.Mesh(track(new THREE.BoxGeometry(2.1, 0.78, 1.2)), woodDarkMat);
  diningTable.position.set(4.3, 0.39, 2.8);
  scene.add(diningTable);

  // === BEDROOM (left-back) ===
  const bedFrame = new THREE.Mesh(track(new THREE.BoxGeometry(2.4, 0.45, 2.8)), woodDarkMat);
  bedFrame.position.set(-5.4, 0.225, -4.6);
  const mattress = new THREE.Mesh(
    track(new THREE.BoxGeometry(2.25, 0.32, 2.65)),
    track(new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.8 }))
  );
  mattress.position.set(-5.4, 0.58, -4.6);
  const pillowL = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.85, 0.18, 0.45)),
    track(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.9 }))
  );
  pillowL.position.set(-5.95, 0.82, -5.55);
  const pillowR = pillowL.clone();
  pillowR.position.x = -4.85;
  scene.add(bedFrame, mattress, pillowL, pillowR);

  // Luxury padded headboard + twin nightstands with warm lamps
  const headboard = new THREE.Mesh(
    track(new THREE.BoxGeometry(2.55, 1.35, 0.16)),
    track(new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.78 }))
  );
  headboard.position.set(-5.4, 0.92, -6.02);
  const nightStandMat = track(new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.58 }));
  const lampGlowMat = track(new THREE.MeshBasicMaterial({ color: 0xfef08a }));
  for (const nx of [-7.1, -3.7]) {
    const ns = new THREE.Mesh(track(new THREE.BoxGeometry(0.62, 0.52, 0.48)), nightStandMat);
    ns.position.set(nx, 0.26, -5.7);
    const shade = new THREE.Mesh(track(new THREE.CylinderGeometry(0.16, 0.22, 0.24, 12)), lampGlowMat);
    shade.position.set(nx, 0.72, -5.7);
    scene.add(ns, shade);
  }
  scene.add(headboard);

  // Framed Tashkent Terraprinter 3D architectural relief mural on living-room back wall!
  const artFrame = new THREE.Mesh(
    track(new THREE.BoxGeometry(2.3, 1.48, 0.12)),
    track(new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.38, metalness: 0.45 }))
  );
  artFrame.position.set(1.45, 2.45, -D / 2 + 0.17);
  const reliefLoader = new THREE.TextureLoader();
  const reliefTex = reliefLoader.load('/assets/aistudio/Tashkent_Terraprinter_side_edea9cf5.png');
  reliefTex.colorSpace = THREE.SRGBColorSpace;
  disposables.push(reliefTex);
  const artMesh = new THREE.Mesh(
    track(new THREE.PlaneGeometry(2.08, 1.26)),
    track(new THREE.MeshStandardMaterial({ map: reliefTex, roughness: 0.45, metalness: 0.25 }))
  );
  artMesh.position.set(1.45, 2.45, -D / 2 + 0.24);
  const artLabelCanvas = makeCanvasTexture(256, 48, (ctx, w, h) => {
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#facc15';
    ctx.font = 'bold 20px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('TOSHKENT 3D RELYEF', w / 2, 31);
  });
  const artPlaque = new THREE.Mesh(
    track(new THREE.PlaneGeometry(1.45, 0.26)),
    track(new THREE.MeshBasicMaterial({ map: track(artLabelCanvas) }))
  );
  artPlaque.position.set(1.45, 1.56, -D / 2 + 0.23);
  const artGlowMat = track(
    new THREE.MeshBasicMaterial({ color: 0xfde68a, transparent: true, opacity: 0.22, depthWrite: false })
  );
  const artGlow = new THREE.Mesh(track(new THREE.PlaneGeometry(2.65, 1.82)), artGlowMat);
  artGlow.position.set(1.45, 2.45, -D / 2 + 0.12);
  scene.add(artGlow, artFrame, artMesh, artPlaque);

  // Kitchen stove burners + glowing rings + bubbling pot steam particles + stainless sink
  const stoveTop = new THREE.Mesh(
    track(new THREE.BoxGeometry(1.15, 0.04, 0.72)),
    track(new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.25, metalness: 0.65 }))
  );
  stoveTop.position.set(4.3, 1.0, 5.8);
  const burnerMat = track(
    new THREE.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.85 })
  );
  for (const bx of [4.05, 4.55]) {
    const ring = new THREE.Mesh(track(new THREE.TorusGeometry(0.14, 0.022, 6, 16)), burnerMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.set(bx, 1.03, 5.8);
    scene.add(ring);
  }
  const cookPot = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.18, 0.16, 0.22, 14)),
    track(new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.22, metalness: 0.88 }))
  );
  cookPot.position.set(4.05, 1.13, 5.8);
  const steamMat = track(
    new THREE.MeshBasicMaterial({ color: 0xf8fafc, transparent: true, opacity: 0.42, depthWrite: false })
  );
  const kitSteam: Array<{ mesh: THREE.Mesh; phase: number }> = [];
  for (let si = 0; si < 6; si++) {
    const sm = new THREE.Mesh(track(new THREE.SphereGeometry(0.08, 8, 6)), steamMat);
    sm.position.set(4.05, 1.35 + si * 0.14, 5.8);
    scene.add(sm);
    kitSteam.push({ mesh: sm, phase: si / 6 });
  }
  const sinkMesh = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.95, 0.04, 0.62)),
    track(new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.2, metalness: 0.85 }))
  );
  sinkMesh.position.set(6.4, 1.0, 5.8);
  const kitLedMat = track(
    new THREE.MeshBasicMaterial({ color: 0xfef3c7, transparent: true, opacity: 0.78 })
  );
  const kitLedStrip = new THREE.Mesh(track(new THREE.BoxGeometry(3.9, 0.04, 0.05)), kitLedMat);
  kitLedStrip.position.set(5.2, 1.85, 6.08);
  scene.add(stoveTop, cookPot, sinkMesh, kitLedStrip);

  // Modern Dark Espresso 3-Tier Wide Wardrobe (matching attached Wardrobe reference!)
  const wardrobe = new THREE.Group();
  wardrobe.position.set(-1.3, 0, -5.85);
  const espressoMat = track(new THREE.MeshStandardMaterial({ color: 0x261f1b, roughness: 0.48, metalness: 0.14 }));
  const charcoalDrawerMat = track(new THREE.MeshStandardMaterial({ color: 0x16171a, roughness: 0.36, metalness: 0.32 }));
  const chromeBarMat = track(new THREE.MeshStandardMaterial({ color: 0xd4d4d8, roughness: 0.22, metalness: 0.92 }));
  const wBody = new THREE.Mesh(track(new THREE.BoxGeometry(2.45, 2.45, 0.85)), espressoMat);
  wBody.position.y = 1.225;
  wardrobe.add(wBody);
  const wInside = new THREE.Mesh(
    track(new THREE.PlaneGeometry(2.15, 2.2)),
    track(new THREE.MeshBasicMaterial({ color: 0x1e293b }))
  );
  wInside.position.set(0, 1.225, 0.435);
  wardrobe.add(wInside);
  const wLedMat = track(
    new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.08 })
  );
  const wLedBar = new THREE.Mesh(track(new THREE.BoxGeometry(2.05, 0.035, 0.05)), wLedMat);
  wLedBar.position.set(0, 2.28, 0.42);
  const wRail = new THREE.Mesh(track(new THREE.CylinderGeometry(0.022, 0.022, 2.02, 8)), chromeBarMat);
  wRail.rotation.z = Math.PI / 2;
  wRail.position.set(0, 2.05, 0.40);
  wardrobe.add(wLedBar, wRail);
  // Animated sliding lower drawers with sleek horizontal bar handles (local Y fixed!)
  const wSlideDrawers: THREE.Mesh[] = [];
  for (let row = 0; row < 3; row++) {
    const dy = 0.38 + row * 0.4;
    const dr = new THREE.Mesh(
      track(new THREE.BoxGeometry(2.26, 0.34, 0.08)),
      row === 1 ? charcoalDrawerMat : espressoMat
    );
    dr.position.set(0, dy, 0.45);
    const handle = new THREE.Mesh(track(new THREE.BoxGeometry(0.95, 0.032, 0.045)), chromeBarMat);
    handle.position.set(0.55, 0.08, 0.06);
    dr.add(handle);
    wardrobe.add(dr);
    wSlideDrawers.push(dr);
  }
  const wDoorLPivot = new THREE.Group();
  wDoorLPivot.position.set(-1.14, 0, 0.44);
  const wDoorL = new THREE.Mesh(
    track(new THREE.BoxGeometry(1.13, 1.02, 0.08)),
    espressoMat
  );
  wDoorL.position.set(0.565, 1.9, 0);
  const wHandleL = new THREE.Mesh(track(new THREE.BoxGeometry(0.45, 0.032, 0.045)), chromeBarMat);
  wHandleL.position.set(0.84, 1.56, 0.055);
  wDoorLPivot.add(wDoorL, wHandleL);
  const wDoorRPivot = new THREE.Group();
  wDoorRPivot.position.set(1.14, 0, 0.44);
  const wDoorR = wDoorL.clone();
  wDoorR.position.set(-0.565, 1.9, 0);
  const wHandleR = new THREE.Mesh(track(new THREE.BoxGeometry(0.45, 0.032, 0.045)), chromeBarMat);
  wHandleR.position.set(-0.84, 1.56, 0.055);
  wDoorRPivot.add(wDoorR, wHandleR);
  wardrobe.add(wDoorLPivot, wDoorRPivot);
  scene.add(wardrobe);

  // Subtle animated golden floating motes inside every house room
  const dustGeo = track(new THREE.SphereGeometry(0.032, 6, 5));
  const dustMat = track(
    new THREE.MeshBasicMaterial({ color: 0xfef3c7, transparent: true, opacity: 0.45, depthWrite: false })
  );
  const houseDust: Array<{ mesh: THREE.Mesh; bx: number; by: number; bz: number; phase: number }> = [];
  for (let di = 0; di < 18; di++) {
    const dm = new THREE.Mesh(dustGeo, dustMat);
    const bx = -6.2 + ((di * 3.7) % 12.4);
    const by = 1.0 + ((di * 1.1) % 2.8);
    const bz = -4.2 + ((di * 2.9) % 8.4);
    dm.position.set(bx, by, bz);
    scene.add(dm);
    houseDust.push({ mesh: dm, bx, by, bz, phase: di * 0.65 });
  }

  // === BATHROOM (right-back: vanity sink, toilet, shower/bathtub) ===
  const bathTile = new THREE.Mesh(
    track(new THREE.PlaneGeometry(4.6, 3.2)),
    track(new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.28, metalness: 0.08 }))
  );
  bathTile.rotation.x = -Math.PI / 2;
  bathTile.position.set(6.4, 0.018, -5.1);
  const vanity = new THREE.Mesh(track(new THREE.BoxGeometry(1.6, 0.86, 0.65)), counterMat);
  vanity.position.set(5.4, 0.43, -6.25);
  const basin = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.28, 0.22, 0.14, 16)),
    track(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.12, metalness: 0.1 }))
  );
  basin.position.set(5.4, 0.9, -6.22);
  const faucet = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.025, 0.025, 0.22, 8)),
    track(new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.15, metalness: 0.95 }))
  );
  faucet.position.set(5.4, 1.0, -6.44);
  const mirrorFrame = new THREE.Mesh(
    track(new THREE.BoxGeometry(1.52, 1.27, 0.06)),
    track(new THREE.MeshBasicMaterial({ color: 0xfef9c3 }))
  );
  mirrorFrame.position.set(5.4, 1.85, -6.62);
  const mirror = new THREE.Mesh(
    track(new THREE.PlaneGeometry(1.4, 1.15)),
    track(new THREE.MeshStandardMaterial({ color: 0xe0f2fe, metalness: 0.9, roughness: 0.08 }))
  );
  mirror.position.set(5.4, 1.85, -6.58);

  // Toilet (unitaz)
  const toiletGroup = new THREE.Group();
  const ceramicMat = track(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.15, metalness: 0.06 }));
  const tBase = new THREE.Mesh(track(new THREE.CylinderGeometry(0.18, 0.22, 0.42, 14)), ceramicMat);
  tBase.position.y = 0.21;
  const tBowl = new THREE.Mesh(track(new THREE.CylinderGeometry(0.26, 0.19, 0.24, 16)), ceramicMat);
  tBowl.scale.set(0.9, 1, 1.15);
  tBowl.position.set(0, 0.42, 0.06);
  const tTank = new THREE.Mesh(track(new THREE.BoxGeometry(0.42, 0.5, 0.2)), ceramicMat);
  tTank.position.set(0, 0.66, -0.2);
  const tSeat = new THREE.Mesh(
    track(new THREE.TorusGeometry(0.2, 0.032, 8, 18)),
    track(new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.25 }))
  );
  tSeat.rotation.x = Math.PI / 2;
  tSeat.scale.set(0.92, 1.12, 1);
  tSeat.position.set(0, 0.54, 0.06);
  const flushBtn = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.035, 0.035, 0.02, 10)),
    track(new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.92, roughness: 0.18 }))
  );
  flushBtn.position.set(0, 0.92, -0.2);
  toiletGroup.add(tBase, tBowl, tTank, tSeat, flushBtn);
  toiletGroup.position.set(6.65, 0, -6.12);

  // Glass Shower + Bathtub (dush va vanna)
  const showerGlass = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.08, 2.3, 2.2)),
    track(new THREE.MeshPhysicalMaterial({ color: 0xbae6fd, transparent: true, opacity: 0.42, roughness: 0.05 }))
  );
  showerGlass.position.set(7.2, 1.15, -5.6);
  const tubBody = new THREE.Mesh(track(new THREE.BoxGeometry(1.18, 0.52, 2.0)), ceramicMat);
  tubBody.position.set(7.9, 0.26, -5.65);
  const tubWater = new THREE.Mesh(
    track(new THREE.PlaneGeometry(0.96, 1.72)),
    track(new THREE.MeshStandardMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.45, roughness: 0.1 }))
  );
  tubWater.rotation.x = -Math.PI / 2;
  tubWater.position.set(7.9, 0.48, -5.65);
  const showerPipe = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.022, 0.022, 1.65, 8)),
    track(new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.95, roughness: 0.15 }))
  );
  showerPipe.position.set(8.35, 1.35, -6.35);
  const showerHead = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.14, 0.06, 0.05, 14)),
    track(new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.9, roughness: 0.18 }))
  );
  showerHead.position.set(8.18, 2.15, -6.35);
  showerHead.rotation.z = 0.25;
  scene.add(
    bathTile,
    vanity,
    basin,
    faucet,
    mirrorFrame,
    mirror,
    toiletGroup,
    showerGlass,
    tubBody,
    tubWater,
    showerPipe,
    showerHead,
  );

  // === PURCHASABLE 3D FURNITURE ===
  const furnitureMeshes = new Map<FurnitureId, THREE.Object3D>();

  const rugMesh = new THREE.Mesh(
    track(new THREE.PlaneGeometry(4.2, 2.65)),
    track(new THREE.MeshStandardMaterial({ map: track(makeUzbekRugTexture()), roughness: 0.95 }))
  );
  rugMesh.rotation.x = -Math.PI / 2;
  rugMesh.position.set(-4.4, 0.025, 2.7);
  scene.add(rugMesh);
  furnitureMeshes.set('rug_uzbek', rugMesh);

  const plantGroup = new THREE.Group();
  const pot = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.32, 0.24, 0.48, 12)),
    track(new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.8 }))
  );
  pot.position.y = 0.24;
  const foliage = new THREE.Mesh(
    track(new THREE.DodecahedronGeometry(0.55, 1)),
    track(new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.75 }))
  );
  foliage.position.y = 1.05;
  plantGroup.add(pot, foliage);
  plantGroup.position.set(-7.6, 0, 4.2);
  scene.add(plantGroup);
  furnitureMeshes.set('plant_ficus', plantGroup);

  const lampGroup = new THREE.Group();
  const pole = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.05, 0.06, 1.85, 8)),
    track(new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.8, roughness: 0.25 }))
  );
  pole.position.y = 0.92;
  const shade = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.28, 0.42, 0.36, 14)),
    track(new THREE.MeshBasicMaterial({ color: 0xfef3c7 }))
  );
  shade.position.y = 1.9;
  lampGroup.add(pole, shade);
  lampGroup.position.set(-1.9, 0, 4.3);
  scene.add(lampGroup);
  furnitureMeshes.set('lamp_floor', lampGroup);

  const acUnit = new THREE.Mesh(
    track(new THREE.BoxGeometry(1.45, 0.42, 0.32)),
    track(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.3 }))
  );
  acUnit.position.set(-7.0, 3.25, -0.35);
  scene.add(acUnit);
  furnitureMeshes.set('ac_split', acUnit);

  const massageChair = new THREE.Group();
  const mBase = new THREE.Mesh(
    track(new THREE.BoxGeometry(1.05, 0.55, 1.25)),
    track(new THREE.MeshStandardMaterial({ color: 0x7c2d12, roughness: 0.5 }))
  );
  mBase.position.y = 0.32;
  const mBack = new THREE.Mesh(
    track(new THREE.BoxGeometry(1.0, 1.15, 0.35)),
    track(new THREE.MeshStandardMaterial({ color: 0x9a3412, roughness: 0.45 }))
  );
  mBack.position.set(0, 0.95, 0.42);
  mBack.rotation.x = 0.16;
  massageChair.add(mBase, mBack);
  massageChair.position.set(-7.4, 0, 1.6);
  massageChair.rotation.y = Math.PI * 0.45;
  scene.add(massageChair);
  furnitureMeshes.set('massage_chair', massageChair);

  // === UNIQUE ANIMATED HOUSE DECOR: Ceiling Fan, Fireplace, Aquarium ===
  let activeFanSpeed = 2.2;
  const ceilingFan = new THREE.Group();
  ceilingFan.position.set(-2.0, H - 0.35, 1.0);
  const fanHub = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.28, 0.22, 0.24, 12)),
    track(new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.3, metalness: 0.7 })),
  );
  ceilingFan.add(fanHub);
  for (let b = 0; b < 4; b++) {
    const blade = new THREE.Mesh(
      track(new THREE.BoxGeometry(1.85, 0.04, 0.24)),
      track(new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.6 })),
    );
    blade.rotation.y = (b / 4) * Math.PI * 2;
    blade.position.set(Math.cos(blade.rotation.y) * 1.05, 0, Math.sin(blade.rotation.y) * 1.05);
    blade.rotation.y = -(b / 4) * Math.PI * 2;
    ceilingFan.add(blade);
  }
  scene.add(ceilingFan);

  // Animated Fireplace (visible in themed traditional & luxury homes)
  const fireplaceGroup = new THREE.Group();
  fireplaceGroup.position.set(-8.4, 0, 1.8);
  const fpSurround = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.7, 1.45, 2.2)),
    track(new THREE.MeshStandardMaterial({ color: 0x3f3f46, roughness: 0.78 })),
  );
  fpSurround.position.y = 0.72;
  const fpFlame = new THREE.Mesh(
    track(new THREE.ConeGeometry(0.32, 0.65, 8)),
    track(new THREE.MeshBasicMaterial({ color: 0xf97316 })),
  );
  fpFlame.position.set(0.38, 0.45, 0);
  const fpFlameInner = new THREE.Mesh(
    track(new THREE.ConeGeometry(0.18, 0.42, 8)),
    track(new THREE.MeshBasicMaterial({ color: 0xfde047 })),
  );
  fpFlameInner.position.set(0.4, 0.36, 0);
  fireplaceGroup.add(fpSurround, fpFlame, fpFlameInner);
  fireplaceGroup.visible = false;
  scene.add(fireplaceGroup);

  // Animated Glowing Aquarium (visible in modern/luxury homes)
  const aquariumGroup = new THREE.Group();
  aquariumGroup.position.set(1.2, 0, -6.2);
  const aqStand = new THREE.Mesh(
    track(new THREE.BoxGeometry(2.6, 0.9, 0.75)),
    track(new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.5 })),
  );
  aqStand.position.y = 0.45;
  const aqGlass = new THREE.Mesh(
    track(new THREE.BoxGeometry(2.5, 1.05, 0.65)),
    track(new THREE.MeshStandardMaterial({
      color: 0x0ea5e9,
      emissive: 0x0284c7,
      emissiveIntensity: 0.45,
      transparent: true,
      opacity: 0.78,
      roughness: 0.1,
    })),
  );
  aqGlass.position.y = 1.42;
  const fishList: THREE.Mesh[] = [];
  [0xf97316, 0xfacc15, 0xf43f5e].forEach((fc, idx) => {
    const f = new THREE.Mesh(
      track(new THREE.SphereGeometry(0.09, 8, 6)),
      track(new THREE.MeshBasicMaterial({ color: fc })),
    );
    f.scale.set(1.6, 0.8, 0.6);
    f.position.set(-0.6 + idx * 0.55, 1.3 + (idx % 2) * 0.25, 0.05);
    aquariumGroup.add(f);
    fishList.push(f);
  });
  aquariumGroup.add(aqStand, aqGlass);
  aquariumGroup.visible = false;
  scene.add(aquariumGroup);

  const anchors: InteriorAnchor[] = [
    { type: 'interior_tv', label: 'Televizorni yoqish / o‘chirish', x: -4.4, z: 1.5, radius: 2.3 },
    { type: 'interior_lights', label: 'Chiroqlarni yoqish / o‘chirish', x: -4.95, z: 0.85, radius: 2.2 },
    { type: 'interior_fridge', label: 'Muzlatgichni ochish / yopish', x: 6.1, z: 2.8, radius: 2.3 },
    { type: 'interior_fridge_stock', label: 'Oziq-ovqat solish (yorug‘lik effekti)', x: 6.1, z: 4.3, radius: 2.1 },
    { type: 'interior_wardrobe', label: 'Shkafni ochish / yopish', x: -1.3, z: -4.1, radius: 2.4 },
    { type: 'interior_bed', label: 'Dam olish (energiya tiklash)', x: -4.2, z: -3.2, radius: 2.4 },
    { type: 'interior_exit', label: 'Hovliga chiqish', x: 0, z: D / 2 - 1.15, radius: 2.2 },
  ];

  // Fridge cold-light flicker source & gentle mist particles when opened
  const fridgeLight = new THREE.PointLight(0xe0f2fe, 0, 8, 1.4);
  fridgeLight.position.set(6.7, 1.35, 2.8);
  scene.add(fridgeLight);

  const mistMat = track(new THREE.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.5 }));
  const mistGeo = track(new THREE.SphereGeometry(0.11, 6, 6));
  const houseMist: Array<{ mesh: THREE.Mesh; phase: number }> = [];
  for (let i = 0; i < 8; i++) {
    const m = new THREE.Mesh(mistGeo, mistMat);
    m.visible = false;
    scene.add(m);
    houseMist.push({ mesh: m, phase: i / 8 });
  }

  // 3D Held food item (visible when carrying food) & animated food box placed into fridge!
  const makeFoodBoxGroup = () => {
    const g = new THREE.Group();
    const bag = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.36, 0.28, 0.24)),
      track(new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.7 })),
    );
    g.add(bag);
    const apple = new THREE.Mesh(
      track(new THREE.SphereGeometry(0.085, 10, 8)),
      track(new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.35 })),
    );
    apple.position.set(-0.08, 0.18, 0);
    const milk = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.11, 0.22, 0.09)),
      track(new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.35 })),
    );
    milk.position.set(0.09, 0.21, 0);
    g.add(apple, milk);
    return g;
  };
  const heldFoodBox = makeFoodBoxGroup();
  heldFoodBox.visible = false;
  scene.add(heldFoodBox);
  const placingFoodBox = makeFoodBoxGroup();
  placingFoodBox.visible = false;
  scene.add(placingFoodBox);

  let fridgeAnim = 0;
  let wardrobeAnim = 0;
  let lastTvDraw = -1;
  let flickerTimer = 0;
  // 3-stage fridge placement sequence: idle -> opening -> placing -> closing
  let placeStage: 'idle' | 'opening' | 'placing' | 'closing' = 'idle';
  let placeTimer = 0;

  return {
    scene,
    bounds: { minX: -8.2, maxX: 8.1, minZ: -6.1, maxZ: 5.8 },
    spawn: { x: 0, z: 3.1, yaw: Math.PI },
    anchors,
    triggerFridgeFlicker: () => {
      flickerTimer = 1.6;
    },
    triggerPlaceFoodInFridge: () => {
      placeStage = 'opening';
      placeTimer = 0;
      flickerTimer = 2.0;
    },
    update: (
      dt: number,
      elapsed: number,
      state: InteriorObjectState,
      ownedFurniture: FurnitureId[],
      carriedFood = 0,
      playerPos?: { x: number; z: number; yaw: number },
    ) => {
      // Lighting toggle
      const lMul = state.lightsOn ? 1 : 0.12;
      livingLight.intensity = 28 * lMul;
      kitchenLight.intensity = 22 * lMul;
      bedroomLight.intensity = 20 * lMul;
      bathLight.intensity = 18 * lMul;
      hemi.intensity = state.lightsOn ? 0.85 : 0.25;
      bulbMat.color.setHex(state.lightsOn ? 0xfef08a : 0x475569);

      // Advance 3-stage food placement animation (opening -> placing -> closing)
      let forceFridgeOpen = false;
      if (placeStage !== 'idle') {
        placeTimer += dt;
        if (placeStage === 'opening') {
          forceFridgeOpen = true;
          placingFoodBox.visible = true;
          placingFoodBox.position.set(6.2, 1.15 + Math.sin(elapsed * 6) * 0.03, 2.8);
          if (placeTimer >= 0.45) {
            placeStage = 'placing';
            placeTimer = 0;
          }
        } else if (placeStage === 'placing') {
          forceFridgeOpen = true;
          const t = Math.min(1, placeTimer / 0.72);
          placingFoodBox.visible = true;
          placingFoodBox.position.set(
            6.2 + (7.35 - 6.2) * t,
            1.15 + (1.35 - 1.15) * t + Math.sin(t * Math.PI) * 0.22,
            2.8,
          );
          placingFoodBox.scale.setScalar(1 - t * 0.35);
          if (t >= 1) {
            placeStage = 'closing';
            placeTimer = 0;
            placingFoodBox.visible = false;
            placingFoodBox.scale.setScalar(1);
          }
        } else if (placeStage === 'closing') {
          forceFridgeOpen = false;
          placingFoodBox.visible = false;
          if (placeTimer >= 0.5) {
            placeStage = 'idle';
            placeTimer = 0;
          }
        }
      }

      // Show carried food in player's hand when carrying food & not mid-placement
      if (carriedFood > 0 && playerPos && placeStage === 'idle') {
        heldFoodBox.visible = true;
        heldFoodBox.position.set(
          playerPos.x + Math.sin(playerPos.yaw) * 0.48,
          1.12 + Math.sin(elapsed * 3.5) * 0.03,
          playerPos.z + Math.cos(playerPos.yaw) * 0.48,
        );
        heldFoodBox.rotation.y = playerPos.yaw;
      } else {
        heldFoodBox.visible = false;
      }

      // Door hinges
      const wantFridgeOpen = state.fridgeOpen || forceFridgeOpen;
      fridgeAnim += ((wantFridgeOpen ? 1 : 0) - fridgeAnim) * Math.min(1, dt * 6);
      fridgeDoorPivot.rotation.y = -fridgeAnim * 1.65;

      if (flickerTimer > 0) {
        flickerTimer = Math.max(0, flickerTimer - dt);
        const burst = Math.sin(elapsed * 44) * 0.5 + 0.5;
        fridgeLight.intensity = burst > 0.35 ? 26 : 3;
      } else {
        fridgeLight.intensity = wantFridgeOpen ? 12 : 0;
      }
      houseMist.forEach((mp, idx) => {
        mp.mesh.visible = fridgeAnim > 0.25 || flickerTimer > 0.1;
        if (mp.mesh.visible) {
          mp.phase = (mp.phase + dt * 0.6) % 1;
          mp.mesh.position.set(
            6.85 - mp.phase * 0.85,
            1.75 - mp.phase * 1.4,
            2.45 + (idx % 4) * 0.24,
          );
          mp.mesh.scale.setScalar(0.45 + mp.phase * 1.1);
        }
      });

      wardrobeAnim += ((state.wardrobeOpen ? 1 : 0) - wardrobeAnim) * Math.min(1, dt * 5.5);
      wDoorLPivot.rotation.y = -wardrobeAnim * 1.45;
      wDoorRPivot.rotation.y = wardrobeAnim * 1.45;
      const idleDrawerPulse = Math.max(0, Math.sin(elapsed * 0.55)) * 0.045;
      wSlideDrawers.forEach((dr, idx) => {
        dr.position.z = 0.45 + wardrobeAnim * (idx === 1 ? 0.36 : 0.16) + (idx === 1 ? idleDrawerPulse : 0);
      });
      wLedMat.opacity = (state.lightsOn ? 0.22 : 0.06) + wardrobeAnim * 0.72;
      artGlowMat.opacity = state.lightsOn ? 0.18 + Math.sin(elapsed * 1.6) * 0.08 : 0.05;
      kitLedMat.opacity = state.lightsOn ? 0.72 + Math.sin(elapsed * 1.8) * 0.12 : 0.14;
      // Animated stove glow & gently rising pot steam
      burnerMat.opacity = 0.55 + 0.35 * Math.sin(elapsed * 4.2);
      kitSteam.forEach((st, idx) => {
        st.phase = (st.phase + dt * 0.45) % 1;
        st.mesh.position.set(
          4.05 + Math.sin(elapsed * 2 + idx) * 0.07,
          1.28 + st.phase * 0.95,
          5.8 + Math.cos(elapsed * 1.7 + idx) * 0.05,
        );
        st.mesh.scale.setScalar(0.55 + st.phase * 1.35);
      });
      kitDrawers.forEach((face, idx) => {
        face.position.z = 5.32 - Math.max(0, Math.sin(elapsed * 0.55 + idx * 1.4)) * 0.05;
      });
      houseDust.forEach((d) => {
        d.mesh.position.set(
          d.bx + Math.sin(elapsed * 0.6 + d.phase) * 0.32,
          d.by + Math.cos(elapsed * 0.45 + d.phase * 1.3) * 0.2,
          d.bz + Math.sin(elapsed * 0.5 + d.phase * 0.9) * 0.26,
        );
      });
      dustMat.opacity = state.lightsOn ? 0.36 + 0.16 * Math.sin(elapsed * 1.4) : 0.08;

      // Furniture visibility & TV Pro upgrade scale
      furnitureMeshes.forEach((mesh, id) => {
        mesh.visible = ownedFurniture.includes(id);
      });
      const hasProTv = ownedFurniture.includes('tv_pro');
      tvFrame.scale.set(hasProTv ? 1.48 : 1, hasProTv ? 1.32 : 1, 1);
      tvScreen.scale.set(hasProTv ? 1.48 : 1, hasProTv ? 1.32 : 1, 1);

      // Animated TV screen (throttled ~10fps)
      if (tvCtx && elapsed - lastTvDraw > 0.12) {
        lastTvDraw = elapsed;
        if (!state.tvOn) {
          tvCtx.fillStyle = '#090d16';
          tvCtx.fillRect(0, 0, 512, 256);
          tvCtx.fillStyle = '#334155';
          tvCtx.font = 'bold 28px sans-serif';
          tvCtx.textAlign = 'center';
          tvCtx.fillText('TV O‘CHIQ', 256, 138);
        } else {
          const grad = tvCtx.createLinearGradient(0, 0, 512, 256);
          const hue = (elapsed * 35) % 360;
          grad.addColorStop(0, `hsl(${hue}, 70%, 35%)`);
          grad.addColorStop(1, `hsl(${(hue + 80) % 360}, 75%, 22%)`);
          tvCtx.fillStyle = grad;
          tvCtx.fillRect(0, 0, 512, 256);
          tvCtx.fillStyle = '#fbbf24';
          tvCtx.font = 'bold 42px sans-serif';
          tvCtx.textAlign = 'center';
          tvCtx.fillText(hasProTv ? 'TASHKENT 4K TV' : 'O‘ZBEKISTON TV', 256, 108);
          tvCtx.fillStyle = '#f8fafc';
          tvCtx.font = 'bold 24px sans-serif';
          const ticker = 'Ob-havo: +24°C • Toshkent yo‘llari ochiq • ';
          const shift = Math.floor(elapsed * 85) % 512;
          tvCtx.fillText(ticker + ticker, 256 - shift + 180, 200);
        }
        tvTex.needsUpdate = true;
      }

      // Unique animated interior elements
      ceilingFan.rotation.y += activeFanSpeed * dt;
      if (fireplaceGroup.visible) {
        fpFlame.scale.set(1 + Math.sin(elapsed * 14) * 0.14, 0.9 + Math.cos(elapsed * 18) * 0.22, 1);
        fpFlameInner.scale.set(1 + Math.cos(elapsed * 16) * 0.12, 0.85 + Math.sin(elapsed * 22) * 0.25, 1);
      }
      if (aquariumGroup.visible) {
        fishList.forEach((f, i) => {
          f.position.x = Math.sin(elapsed * (0.9 + i * 0.25) + i * 2.1) * 0.9;
          f.position.y = 1.4 + Math.cos(elapsed * 1.8 + i) * 0.22;
        });
      }
    },
    setHouseTheme: (houseId: HouseId) => {
      const theme = HOUSE_INTERIOR_THEMES[houseId] ?? HOUSE_INTERIOR_THEMES.chilonzor;
      wallMat.color.setHex(theme.wallColor);
      accentWallMat.color.setHex(theme.accentWallColor);
      (floor.material as THREE.MeshStandardMaterial).color.setHex(theme.floorTint);
      livingLight.color.setHex(theme.lightColor);
      bedroomLight.color.setHex(theme.lightColor);
      activeFanSpeed = theme.fanSpeed;
      fireplaceGroup.visible = theme.hasFireplace;
      aquariumGroup.visible = theme.hasAquarium;
    },
    getRoomLabel: (x: number, z: number) => {
      if (z < -0.5) {
        return x < 2 ? 'Yotoqxona' : 'Hammom';
      }
      return x < 1.8 ? 'Mehmonxona' : 'Oshxona';
    },
    dispose: () => {
      disposables.forEach((d) => d.dispose());
    },
  };
}

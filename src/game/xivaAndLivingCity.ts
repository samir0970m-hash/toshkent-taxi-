import * as THREE from 'three';
import { LIFE_HUB_LOCATIONS } from './lifeCatalog';
import { XIVA_CENTER } from './cityExpansionRules';
import type { BuildingCollider, FarmPlotState, TimeOfDay, WeatherMode } from './types';

export interface XivaAndLivingCityHandle {
  group: THREE.Group;
  colliders: BuildingCollider[];
  setWeather: (weather: WeatherMode) => void;
  triggerFarmBurst: (plotIndex: number) => void;
  update: (
    dt: number,
    elapsed: number,
    timeOfDay: TimeOfDay,
    playerX: number,
    playerZ: number,
    farmPlots: FarmPlotState[],
  ) => void;
  dispose: () => void;
}

function makeNeonSignTexture(
  title: string,
  subtitle: string,
  bgHex: string,
  accentHex: string,
  crossBadge = false,
): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 144;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 8;
  ctx.strokeRect(4, 4, c.width - 8, c.height - 8);

  if (crossBadge) {
    // Crisp glowing pharmacy cross inspired by Tashkent street storefronts
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(422, 34, 24, 76);
    ctx.fillRect(396, 60, 76, 24);
    ctx.fillStyle = '#ecfeff';
    ctx.fillRect(428, 40, 12, 64);
    ctx.fillRect(402, 66, 64, 12);
    ctx.textAlign = 'left';
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 60px system-ui, sans-serif';
    ctx.fillText(title, 34, 78);
    ctx.fillStyle = '#bae6fd';
    ctx.font = 'bold 22px system-ui, sans-serif';
    ctx.fillText(subtitle, 36, 118);
  } else {
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 56px system-ui, sans-serif';
    ctx.fillText(title, c.width / 2, 74);
    ctx.fillStyle = accentHex;
    ctx.font = 'bold 24px system-ui, sans-serif';
    ctx.fillText(subtitle, c.width / 2, 118);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeDomFacadeTexture(wallHex: string, trimHex: string): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = wallHex;
  ctx.fillRect(0, 0, 256, 256);

  // Subtle architectural stone panel joints
  ctx.strokeStyle = trimHex;
  ctx.lineWidth = 2;
  for (let y = 0; y <= 256; y += 32) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(256, y);
    ctx.stroke();
  }
  for (let x = 0; x <= 256; x += 64) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 256);
    ctx.stroke();
  }
  // Fine plaster speckles for organic realism
  for (let i = 0; i < 420; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.08)' : 'rgba(60,48,36,0.06)';
    ctx.fillRect(Math.random() * 256, Math.random() * 256, 3, 3);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeXivaTileTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#0ea5e9';
  ctx.fillRect(0, 0, 256, 256);
  const bands = ['#0369a1', '#22d3ee', '#facc15', '#e0f2fe', '#0284c7', '#14b8a6'];
  for (let i = 0; i < 8; i++) {
    ctx.fillStyle = bands[i % bands.length];
    ctx.fillRect(0, i * 32, 256, 12);
    ctx.fillStyle = '#082f49';
    for (let x = 0; x < 256; x += 32) {
      ctx.beginPath();
      ctx.moveTo(x + 16, i * 32 + 12);
      ctx.lineTo(x + 28, i * 32 + 22);
      ctx.lineTo(x + 16, i * 32 + 32);
      ctx.lineTo(x + 4, i * 32 + 22);
      ctx.closePath();
      ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeCityBanner(title: string, subtitle: string, accent: string): THREE.Sprite {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 116;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = 'rgba(10, 20, 38, 0.9)';
  ctx.beginPath();
  ctx.roundRect(10, 10, 492, 96, 22);
  ctx.fill();
  ctx.strokeStyle = accent;
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.font = '900 38px system-ui, sans-serif';
  ctx.fillText(title, 256, 54);
  ctx.fillStyle = accent;
  ctx.font = 'bold 22px system-ui, sans-serif';
  ctx.fillText(subtitle, 256, 86);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }));
}

interface AnimatedShopDoor {
  x: number;
  z: number;
  doorL: THREE.Mesh;
  doorR: THREE.Mesh;
  open: number;
  signMat: THREE.MeshStandardMaterial;
}

interface FarmPlotVisual {
  soilMat: THREE.MeshStandardMaterial;
  seedMesh: THREE.Mesh;
  sproutGroup: THREE.Group;
  ripeGroup: THREE.Group;
  burstPoints: THREE.Points;
  burstTimer: number;
  burstVel: Float32Array;
}

export function buildXivaAndLivingCity(): XivaAndLivingCityHandle {
  const group = new THREE.Group();
  group.name = 'XivaAndLivingCity';
  const colliders: BuildingCollider[] = [];
  const geos: THREE.BufferGeometry[] = [];
  const mats: THREE.Material[] = [];
  const texs: THREE.Texture[] = [];
  const sprites: THREE.Sprite[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geos.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    mats.push(m);
    return m;
  };
  const trackTex = <T extends THREE.Texture>(t: T): T => {
    texs.push(t);
    return t;
  };

  const windowGlowMats: THREE.MeshStandardMaterial[] = [];
  const neonGlowMats: THREE.MeshStandardMaterial[] = [];
  const swayingTrees: Array<{ crown: THREE.Object3D; phase: number }> = [];
  const swayingFlowers: Array<{ stem: THREE.Object3D; phase: number }> = [];
  const slidingDoors: AnimatedShopDoor[] = [];
  const waterPools: THREE.Mesh[] = [];
  const lampBulbs: THREE.MeshStandardMaterial[] = [];

  // Shared materials
  const domTexBeige = trackTex(makeDomFacadeTexture('#dfd4c2', '#c8baa2'));
  const domTexWarm = trackTex(makeDomFacadeTexture('#e2cbb0', '#cca888'));
  const domTexGrey = trackTex(makeDomFacadeTexture('#d5dbe3', '#bcc6d4'));
  const xivaTileTex = trackTex(makeXivaTileTexture());

  const roadMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.88 }));
  const stripeMat = trackMat(new THREE.MeshBasicMaterial({ color: 0xf8fafc }));
  const curbMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xd1d5db, roughness: 0.72 }));
  const ironFenceMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x181c24, roughness: 0.36, metalness: 0.78 }));
  const railMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.42, metalness: 0.65 }));
  const roofMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.75 }));
  const doorDarkMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.45, metalness: 0.2 }));
  const acUnitMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.4, metalness: 0.25 }));
  const glassDoorMat = trackMat(
    new THREE.MeshPhysicalMaterial({ color: 0xbae6fd, transparent: true, opacity: 0.48, roughness: 0.08, metalness: 0.1 }),
  );
  const trunkMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x6b4423, roughness: 0.92 }));
  const leafMatA = trackMat(new THREE.MeshStandardMaterial({ color: 0x2f8541, roughness: 0.8 }));
  const leafMatB = trackMat(new THREE.MeshStandardMaterial({ color: 0x4d9a3e, roughness: 0.78 }));
  const xivaGroundMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xd8be99, roughness: 0.94 }));
  const xivaBrickMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xc49562, roughness: 0.86 }));
  const xivaTileMat = trackMat(
    new THREE.MeshStandardMaterial({ map: xivaTileTex, roughness: 0.18, metalness: 0.38, emissive: 0x0369a1, emissiveIntensity: 0.18 }),
  );
  const poolMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x06b6d4,
      emissive: 0x0284c7,
      emissiveIntensity: 0.22,
      roughness: 0.12,
      metalness: 0.45,
      transparent: true,
      opacity: 0.88,
    }),
  );
  const lampPostMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x1f2937, roughness: 0.5, metalness: 0.65 }));
  const lampBulbMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xfef3c7, emissive: 0xfbbf24, emissiveIntensity: 0.35, roughness: 0.2 }),
  );
  lampBulbs.push(lampBulbMat);
  neonGlowMats.push(xivaTileMat);

  const makeWindowMat = (tint: number) => {
    const m = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x334155,
        emissive: tint,
        emissiveIntensity: 0.12,
        roughness: 0.18,
        metalness: 0.55,
      }),
    );
    windowGlowMats.push(m);
    return m;
  };
  const winWarmA = makeWindowMat(0xfde68a);
  const winWarmB = makeWindowMat(0xfdba74);
  const winCool = makeWindowMat(0x7dd3fc);

  // Shared geometries for instancing/reuse
  const domWindowGeo = trackGeo(new THREE.BoxGeometry(1.55, 1.55, 0.18));
  const balconySlabGeo = trackGeo(new THREE.BoxGeometry(2.6, 0.22, 1.1));
  const balconyRailGeo = trackGeo(new THREE.BoxGeometry(2.6, 0.72, 0.14));
  const acBoxGeo = trackGeo(new THREE.BoxGeometry(0.68, 0.48, 0.34));
  const treeTrunkGeo = trackGeo(new THREE.CylinderGeometry(0.22, 0.34, 3.6, 7));
  const crownSphereGeo = trackGeo(new THREE.DodecahedronGeometry(1.9, 1));
  const flowerStemGeo = trackGeo(new THREE.CylinderGeometry(0.03, 0.04, 0.24, 5));
  const flowerPetalGeo = trackGeo(new THREE.SphereGeometry(0.14, 7, 5));
  const bushBaseGeo = trackGeo(new THREE.DodecahedronGeometry(0.32, 0));
  const stemGreenMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x166534, roughness: 0.88 }));
  const flowerMats = [0xef4444, 0xf97316, 0xfacc15, 0xec4899].map((c) =>
    trackMat(new THREE.MeshStandardMaterial({ color: c, roughness: 0.55 })),
  );

  // Helper: Multi-story Uzbek apartment building ("dom") with balconies, AC units, cornice roof, entry door & night-glow windows
  const addHeroDom = (
    x: number,
    z: number,
    w: number,
    d: number,
    floors: number,
    rotY: number,
    style: 'beige' | 'warm' | 'grey' = 'beige',
  ) => {
    const fh = 3.25;
    const totalH = floors * fh;
    const bGroup = new THREE.Group();
    bGroup.position.set(x, 0, z);
    bGroup.rotation.y = rotY;

    const wallTex = style === 'warm' ? domTexWarm : style === 'grey' ? domTexGrey : domTexBeige;
    const wallMat = trackMat(new THREE.MeshStandardMaterial({ map: wallTex, roughness: 0.76 }));

    // Primary hull
    const hull = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w, totalH, d)), wallMat);
    hull.position.y = totalH * 0.5;
    hull.castShadow = true;
    hull.receiveShadow = true;
    bGroup.add(hull);

    // Granite plinth base + overhanging cornice parapet roof + rooftop elevator penthouse
    const plinth = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w + 0.5, 1.15, d + 0.5)), curbMat);
    plinth.position.y = 0.57;
    const cornice = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w + 0.8, 0.55, d + 0.8)), roofMat);
    cornice.position.y = totalH + 0.25;
    const penthouse = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w * 0.34, 2.2, d * 0.38)), wallMat);
    penthouse.position.set(0, totalH + 1.4, 0);
    bGroup.add(plinth, cornice, penthouse);

    // Recessed entrance porch
    const porch = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.8, 2.75, 0.7)), doorDarkMat);
    porch.position.set(0, 1.38, d * 0.5 + 0.14);
    const awning = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.5, 0.22, 1.4)), roofMat);
    awning.position.set(0, 2.9, d * 0.5 + 0.55);
    bGroup.add(porch, awning);

    // Windows + balconies + AC units across front & back facades
    const cols = Math.max(2, Math.floor(w / 4.2));
    for (let fl = 1; fl < floors; fl++) {
      const wy = fl * fh + 1.6;
      for (const side of [-1, 1]) {
        const fz = side * (d * 0.5 + 0.04);
        for (let col = 0; col < cols; col++) {
          const wx = -w * 0.5 + ((col + 0.5) / cols) * w;
          const wm = (fl + col) % 4 === 0 ? winCool : (fl + col) % 2 === 0 ? winWarmA : winWarmB;
          const win = new THREE.Mesh(domWindowGeo, wm);
          win.position.set(wx, wy, fz);
          bGroup.add(win);

          // Protruding balconies on alternating bays (clean light architectural parapet)
          if ((col + fl) % 2 === 0 && side === 1) {
            const slab = new THREE.Mesh(balconySlabGeo, curbMat);
            slab.position.set(wx, wy - 0.85, fz + 0.52);
            const rail = new THREE.Mesh(balconyRailGeo, acUnitMat);
            rail.position.set(wx, wy - 0.42, fz + 1.0);
            bGroup.add(slab, rail);
          }

          // Subtle split-AC compressor unit
          if ((col + fl) % 3 === 1 && fl >= 2) {
            const ac = new THREE.Mesh(acBoxGeo, acUnitMat);
            ac.position.set(wx + 1.15, wy - 0.45, fz + side * 0.22);
            bGroup.add(ac);
          }
        }
      }
    }

    group.add(bGroup);

    const cos = Math.abs(Math.cos(rotY));
    const sin = Math.abs(Math.sin(rotY));
    const halfX = (w * cos + d * sin) * 0.5 + 0.4;
    const halfZ = (w * sin + d * cos) * 0.5 + 0.4;
    colliders.push({
      minX: x - halfX,
      maxX: x + halfX,
      minZ: z - halfZ,
      maxZ: z + halfZ,
      height: totalH,
      kind: 'dom',
    });
  };

  // Helper: Swaying multi-tier street tree
  const addSwayTree = (x: number, z: number, scale = 1, phase = 0) => {
    const tGroup = new THREE.Group();
    tGroup.position.set(x, 0, z);
    tGroup.scale.setScalar(scale);

    const trunk = new THREE.Mesh(treeTrunkGeo, trunkMat);
    trunk.position.y = 1.8;
    trunk.castShadow = true;
    tGroup.add(trunk);

    const crown = new THREE.Group();
    crown.position.y = 3.4;
    const c1 = new THREE.Mesh(crownSphereGeo, phase % 2 === 0 ? leafMatA : leafMatB);
    c1.position.set(0, 1.0, 0);
    c1.castShadow = true;
    const c2 = new THREE.Mesh(crownSphereGeo, leafMatB);
    c2.scale.setScalar(0.72);
    c2.position.set(1.05, 0.35, 0.5);
    const c3 = new THREE.Mesh(crownSphereGeo, leafMatA);
    c3.scale.setScalar(0.68);
    c3.position.set(-0.95, 0.5, -0.45);
    crown.add(c1, c2, c3);
    tGroup.add(crown);

    group.add(tGroup);
    swayingTrees.push({ crown, phase });
  };

  // Helper: Ornate wrought-iron roadside fence segment with flowerbeds behind it (matches Matiz reference photo!)
  const addOrnateFenceRow = (x: number, zStart: number, zEnd: number, withCollider = true) => {
    const len = Math.abs(zEnd - zStart);
    const zMid = (zStart + zEnd) * 0.5;

    const topBar = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.1, 0.08, len)), ironFenceMat);
    topBar.position.set(x, 0.96, zMid);
    const botBar = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.1, 0.08, len)), ironFenceMat);
    botBar.position.set(x, 0.28, zMid);
    group.add(topBar, botBar);

    const postStep = 2.6;
    const count = Math.floor(len / postStep);
    for (let i = 0; i <= count; i++) {
      const pz = zStart + i * postStep;
      const post = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.12, 1.08, 0.12)), ironFenceMat);
      post.position.set(x, 0.54, pz);
      group.add(post);

      // Lush green shrub cushion with clustered red/orange/yellow flowers tucked behind the iron fence
      if (i < count) {
        const sideOff = x > 0 ? 0.52 : -0.52;
        const bush = new THREE.Mesh(bushBaseGeo, stemGreenMat);
        bush.scale.set(1.15, 0.58, 1.85);
        bush.position.set(x + sideOff, 0.16, pz + 1.25);
        group.add(bush);

        for (let fi = 0; fi < 3; fi++) {
          const fGroup = new THREE.Group();
          fGroup.position.set(x + sideOff + (fi - 1) * 0.22, 0.08, pz + 0.55 + fi * 0.72);
          const stem = new THREE.Mesh(flowerStemGeo, stemGreenMat);
          stem.position.y = 0.14;
          const bloom = new THREE.Mesh(flowerPetalGeo, flowerMats[(i + fi) % flowerMats.length]);
          bloom.position.y = 0.3;
          fGroup.add(stem, bloom);
          group.add(fGroup);
          swayingFlowers.push({ stem: fGroup, phase: (i + fi) * 0.7 });
        }
      }
    }

    if (withCollider) {
      colliders.push({
        minX: x - 0.35,
        maxX: x + 0.35,
        minZ: Math.min(zStart, zEnd),
        maxZ: Math.max(zStart, zEnd),
        height: 1.1,
        kind: 'guardrail',
      });
    }
  };

  // Helper: Glowing modern storefront with animated sliding glass doors
  const addNeonShopfront = (
    x: number,
    z: number,
    rotY: number,
    title: string,
    subtitle: string,
    bgHex: string,
    accentHex: string,
    crossBadge = false,
  ) => {
    const sGroup = new THREE.Group();
    sGroup.position.set(x, 0, z);
    sGroup.rotation.y = rotY;

    const shopBody = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(11.5, 4.4, 7.2)), trackMat(new THREE.MeshStandardMaterial({ map: domTexGrey, roughness: 0.72 })));
    shopBody.position.y = 2.2;
    shopBody.castShadow = true;
    shopBody.receiveShadow = true;
    sGroup.add(shopBody);

    const signTex = trackTex(makeNeonSignTexture(title, subtitle, bgHex, accentHex, crossBadge));
    const signMat = trackMat(
      new THREE.MeshStandardMaterial({
        map: signTex,
        emissive: new THREE.Color(accentHex),
        emissiveMap: signTex,
        emissiveIntensity: 0.72,
        roughness: 0.25,
      }),
    );
    neonGlowMats.push(signMat);

    const fascia = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(11.8, 1.55, 0.5)), signMat);
    fascia.position.set(0, 3.65, 3.68);
    sGroup.add(fascia);

    // Warm interior doorway recess + animated sliding glass panels
    const recess = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.4, 2.7, 0.25)), winWarmA);
    recess.position.set(0, 1.35, 3.55);
    const doorL = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.55, 2.6, 0.09)), glassDoorMat);
    doorL.position.set(-0.78, 1.3, 3.72);
    const doorR = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.55, 2.6, 0.09)), glassDoorMat);
    doorR.position.set(0.78, 1.3, 3.72);
    sGroup.add(recess, doorL, doorR);

    group.add(sGroup);
    slidingDoors.push({ x, z, doorL, doorR, open: 0, signMat });

    const cos = Math.abs(Math.cos(rotY));
    const sin = Math.abs(Math.sin(rotY));
    const halfX = (11.5 * cos + 7.2 * sin) * 0.5 + 0.3;
    const halfZ = (11.5 * sin + 7.2 * cos) * 0.5 + 0.3;
    colliders.push({
      minX: x - halfX,
      maxX: x + halfX,
      minZ: z - halfZ,
      maxZ: z + halfZ,
      height: 4.4,
      kind: 'shopfront',
    });
  };

  // =========================================================================
  // 1. TOSHKENT HERO LIVING BOULEVARD (Inspired by attached Matiz photo!)
  // =========================================================================
  // Ornate wrought-iron roadside fences + lush swaying flowerbeds flanking spawn avenue
  // Placed cleanly at x = ±12.75 between road curb and sidewalk benches
  addOrnateFenceRow(-12.75, 44, 96, true);
  addOrnateFenceRow(12.75, 44, 96, true);

  // Iconic glowing blue DORIXONA + storefront + neighboring beige domlar right off the boulevard
  addNeonShopfront(-24.5, 62, Math.PI / 2, 'DORIXONA', '24/7 Sog‘liq · Toshkent', '#0b4a9a', '#38bdf8', true);
  addNeonShopfront(24.5, 62, -Math.PI / 2, 'KORZINKA', 'Supermarket · 24/7', '#14532d', '#4ade80', false);
  addHeroDom(-36, 78, 18, 12, 5, Math.PI / 2, 'beige');
  addHeroDom(36, 78, 18, 12, 5, -Math.PI / 2, 'warm');
  addHeroDom(-36, 46, 16, 12, 6, Math.PI / 2, 'grey');
  addHeroDom(36, 46, 16, 12, 6, -Math.PI / 2, 'beige');

  // Swaying lush trees along the boulevard framing the Matiz
  addSwayTree(-19.5, 52, 1.08, 0.2);
  addSwayTree(-19.5, 74, 1.15, 1.4);
  addSwayTree(19.5, 52, 1.06, 2.2);
  addSwayTree(19.5, 74, 1.12, 3.1);

  // =========================================================================
  // 2. NEW 3D CITY: XIVA — ICHAN QAL'A (x: -1450, z: 980)
  // =========================================================================
  const cx = XIVA_CENTER.x;
  const cz = XIVA_CENTER.z;

  // Desert/oasis plateau base
  const xivaGround = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(760, 680)), xivaGroundMat);
  xivaGround.rotation.x = -Math.PI / 2;
  xivaGround.position.set(cx, -0.02, cz);
  xivaGround.receiveShadow = true;
  group.add(xivaGround);

  // Scenic Silk-Road Highway connecting Samarqand (z=300) south to Xiva (z=980)
  const hLen = 740;
  const hRoad = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(22, 0.24, hLen)), roadMat);
  hRoad.position.set(cx, 0.04, 650);
  hRoad.receiveShadow = true;
  group.add(hRoad);
  for (let hz = 310; hz <= 980; hz += 28) {
    const dash = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.42, 0.05, 12)), stripeMat);
    dash.position.set(cx, 0.18, hz);
    group.add(dash);
  }
  // Guardrails & glowing lamps along the Samarqand–Xiva highway
  for (const side of [-1, 1]) {
    const rail = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.5, 0.9, hLen - 90)), railMat);
    rail.position.set(cx + side * 11.4, 0.56, 635);
    group.add(rail);
    colliders.push({
      minX: cx + side * 11.4 - 0.5,
      maxX: cx + side * 11.4 + 0.5,
      minZ: 280,
      maxZ: 960,
      height: 1.0,
      kind: 'guardrail',
    });

    for (let lz = 340; lz <= 940; lz += 60) {
      const pole = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.11, 0.14, 7.2, 6)), lampPostMat);
      pole.position.set(cx + side * 12.6, 3.6, lz);
      const bulb = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.32, 8, 6)), lampBulbMat);
      bulb.position.set(cx + side * 11.6, 7.1, lz);
      group.add(pole, bulb);
    }
  }

  // Xiva Internal Roads
  const xRoadH = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(520, 0.24, 22)), roadMat);
  xRoadH.position.set(cx, 0.05, cz);
  const xRoadV = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(22, 0.24, 480)), roadMat);
  xRoadV.position.set(cx, 0.05, cz);
  xRoadH.receiveShadow = true;
  xRoadV.receiveShadow = true;
  group.add(xRoadH, xRoadV);

  // Paved Ichan Qal'a Heritage Plaza with turquoise mosaic borders right beneath arrival point
  const plazaStoneMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xe7d6bd, roughness: 0.85 }));
  const xivaPlaza = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(156, 0.14, 178)), plazaStoneMat);
  xivaPlaza.position.set(cx, 0.02, cz - 46);
  xivaPlaza.receiveShadow = true;
  group.add(xivaPlaza);
  for (const side of [-1, 1]) {
    const mosaicStrip = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.4, 0.18, 168)), xivaTileMat);
    mosaicStrip.position.set(cx + side * 14.5, 0.03, cz - 46);
    group.add(mosaicStrip);

    // Ornate heritage streetlamps framing the arrival vista
    for (let lz = cz - 110; lz <= cz - 12; lz += 24) {
      const lPole = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.11, 0.15, 6.2, 6)), lampPostMat);
      lPole.position.set(cx + side * 16.5, 3.1, lz);
      const lBulb = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.36, 8, 6)), lampBulbMat);
      lBulb.position.set(cx + side * 16.5, 6.3, lz);
      group.add(lPole, lBulb);
    }
  }

  // Welcome banner crowning the Kunya-Ark citadel gate
  const xivaBanner = makeCityBanner('XIVA · ICHAN QAL’A', 'Kalta Minor · Islam Xo‘ja · Kunya-Ark', '#14b8a6');
  xivaBanner.position.set(cx, 22, cz - 134);
  xivaBanner.scale.set(28, 6.4, 1);
  sprites.push(xivaBanner);
  group.add(xivaBanner);

  // ── A. Kalta Minor (iconic wide turquoise glazed minaret, framed cleanly inside arrival view) ──
  const kaltaBase = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(6.8, 8.2, 24, 20)), xivaTileMat);
  kaltaBase.position.set(cx - 34, 12, cz - 62);
  kaltaBase.castShadow = true;
  const kaltaCrown = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(7.1, 6.8, 2.2, 20)), xivaBrickMat);
  kaltaCrown.position.set(cx - 34, 25, cz - 62);
  group.add(kaltaBase, kaltaCrown);
  colliders.push({ minX: cx - 43, maxX: cx - 25, minZ: cz - 71, maxZ: cz - 53, height: 26 });

  // ── B. Islam Khoja Minaret (tall tapered brick + turquoise minaret) ──
  const islamMin = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(2.4, 4.8, 42, 16)), xivaBrickMat);
  islamMin.position.set(cx + 38, 21, cz - 74);
  islamMin.castShadow = true;
  const islamBand1 = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(4.0, 4.3, 2.8, 16)), xivaTileMat);
  islamBand1.position.set(cx + 38, 14, cz - 74);
  const islamBand2 = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(3.1, 3.4, 2.8, 16)), xivaTileMat);
  islamBand2.position.set(cx + 38, 28, cz - 74);
  const islamDome = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(2.4, 14, 10)), xivaTileMat);
  islamDome.position.set(cx + 38, 43, cz - 74);
  group.add(islamMin, islamBand1, islamBand2, islamDome);
  colliders.push({ minX: cx + 32, maxX: cx + 44, minZ: cz - 80, maxZ: cz - 68, height: 45 });

  // ── C. Kunya-Ark Citadel Gate, Arched Darvoza & Crenellated Fortress Walls ──
  const wallLeft = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(82, 10, 6)), xivaBrickMat);
  wallLeft.position.set(cx - 72, 5, cz - 134);
  const wallRight = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(82, 10, 6)), xivaBrickMat);
  wallRight.position.set(cx + 72, 5, cz - 134);
  const gateTowerL = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(6.0, 7.0, 15, 12)), xivaBrickMat);
  gateTowerL.position.set(cx - 18, 7.5, cz - 134);
  const gateTowerR = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(6.0, 7.0, 15, 12)), xivaBrickMat);
  gateTowerR.position.set(cx + 18, 7.5, cz - 134);
  const gateCapL = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(5.9, 12, 8)), xivaTileMat);
  gateCapL.position.set(cx - 18, 15.5, cz - 134);
  const gateCapR = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(5.9, 12, 8)), xivaTileMat);
  gateCapR.position.set(cx + 18, 15.5, cz - 134);
  const gateArchBridge = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(26, 4.2, 6.2)), xivaBrickMat);
  gateArchBridge.position.set(cx, 12.2, cz - 134);
  const gateArchTrim = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(26.4, 0.9, 6.5)), xivaTileMat);
  gateArchTrim.position.set(cx, 14.3, cz - 134);
  group.add(wallLeft, wallRight, gateTowerL, gateTowerR, gateCapL, gateCapR, gateArchBridge, gateArchTrim);

  // Decorative battlements along fortress wall crests
  const merlonGeo = trackGeo(new THREE.BoxGeometry(3.2, 1.8, 6.2));
  for (let mx = -110; mx <= 110; mx += 7.5) {
    if (Math.abs(mx) < 33) continue;
    const m = new THREE.Mesh(merlonGeo, xivaBrickMat);
    m.position.set(cx + mx, 10.9, cz - 134);
    group.add(m);
  }

  // ── D. Tosh-Hovli Oasis Pool + Courtyard Villas + Multi-Story Xiva Domlar ──
  const poolBase = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(36, 0.5, 24)), curbMat);
  poolBase.position.set(cx - 56, 0.2, cz + 56);
  const poolWater = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(32, 20)), poolMat);
  poolWater.rotation.x = -Math.PI / 2;
  poolWater.position.set(cx - 56, 0.52, cz + 56);
  group.add(poolBase, poolWater);
  waterPools.push(poolWater);

  // Multi-story residential domlar framing Xiva avenues
  addHeroDom(cx - 125, cz - 60, 22, 13, 5, 0, 'warm');
  addHeroDom(cx - 125, cz + 60, 22, 13, 4, 0, 'beige');
  addHeroDom(cx + 125, cz - 60, 22, 13, 5, Math.PI, 'beige');
  addHeroDom(cx + 125, cz + 60, 22, 13, 4, Math.PI, 'warm');
  addHeroDom(cx - 60, cz + 125, 20, 12, 4, Math.PI, 'grey');
  addHeroDom(cx + 60, cz + 125, 20, 12, 5, Math.PI, 'beige');

  // Neon modern shops inside Xiva
  addNeonShopfront(cx + 56, cz + 52, Math.PI, 'XIVA CAFE', 'Milliy Osh · Choyxona', '#7c2d12', '#facc15', false);
  addNeonShopfront(cx - 108, cz - 14, Math.PI / 2, 'DORIXONA', 'Xiva · 24/7', '#0b4a9a', '#38bdf8', true);

  // Lush oasis swaying trees around Xiva pool & plaza
  const xivaTreeCoords: Array<[number, number, number]> = [
    [cx - 32, cz + 42, 1.1],
    [cx - 82, cz + 42, 1.18],
    [cx - 32, cz + 72, 1.05],
    [cx - 82, cz + 72, 1.14],
    [cx + 34, cz - 40, 1.12],
    [cx - 34, cz - 40, 1.08],
    [cx + 38, cz + 92, 1.1],
    [cx - 38, cz + 92, 1.04],
  ];
  xivaTreeCoords.forEach(([tx, tz, sc], idx) => addSwayTree(tx, tz, sc, idx * 0.85));

  // =========================================================================
  // 3. PHYSICAL 3×3 INTERACTIVE FARM PLOTS AT AGRO-FERMA (PDF Page 10 Spec!)
  // =========================================================================
  const farmOriginX = LIFE_HUB_LOCATIONS.farm.x;
  const farmOriginZ = LIFE_HUB_LOCATIONS.farm.z;
  const plotVisuals: FarmPlotVisual[] = [];

  const soilGeo = trackGeo(new THREE.BoxGeometry(3.2, 0.28, 3.2));
  const seedGeo = trackGeo(new THREE.SphereGeometry(0.16, 6, 5));
  const ripeGeo = trackGeo(new THREE.ConeGeometry(0.32, 0.95, 7));
  const seedMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xfef08a, roughness: 0.7 }));
  const ripeMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x22c55e, emissive: 0x15803d, emissiveIntensity: 0.25, roughness: 0.55 }));
  const burstPointGeo = trackGeo(new THREE.BufferGeometry());
  const baseBurstPos = new Float32Array(18 * 3);
  burstPointGeo.setAttribute('position', new THREE.BufferAttribute(baseBurstPos, 3));
  const burstMat = trackMat(
    new THREE.PointsMaterial({ color: 0xa16207, size: 0.28, transparent: true, opacity: 0.9 }),
  );

  for (let i = 0; i < 6; i++) {
    const col = i % 3;
    const row = Math.floor(i / 3);
    const px = farmOriginX - 4.2 + col * 4.2;
    const pz = farmOriginZ - 2.2 + row * 4.4;

    const soilMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.96 }));
    const soil = new THREE.Mesh(soilGeo, soilMat);
    soil.position.set(px, 0.14, pz);
    soil.receiveShadow = true;
    group.add(soil);

    const seedMesh = new THREE.Mesh(seedGeo, seedMat);
    seedMesh.position.set(px, 0.36, pz);
    seedMesh.visible = false;
    group.add(seedMesh);

    const sproutGroup = new THREE.Group();
    sproutGroup.position.set(px, 0.28, pz);
    for (let s = -1; s <= 1; s += 2) {
      const stalk = new THREE.Mesh(flowerStemGeo, stemGreenMat);
      stalk.position.set(s * 0.55, 0.22, 0);
      sproutGroup.add(stalk);
    }
    sproutGroup.visible = false;
    group.add(sproutGroup);

    const ripeGroup = new THREE.Group();
    ripeGroup.position.set(px, 0.28, pz);
    for (let r = -1; r <= 1; r++) {
      const crop = new THREE.Mesh(ripeGeo, ripeMat);
      crop.position.set(r * 0.72, 0.48, (r % 2) * 0.4);
      ripeGroup.add(crop);
    }
    ripeGroup.visible = false;
    group.add(ripeGroup);

    const bGeo = burstPointGeo.clone();
    geos.push(bGeo);
    const bPts = new THREE.Points(bGeo, burstMat);
    bPts.position.set(px, 0.45, pz);
    bPts.visible = false;
    group.add(bPts);

    const vel = new Float32Array(18 * 3);
    for (let v = 0; v < 18; v++) {
      vel[v * 3] = (Math.random() - 0.5) * 3.5;
      vel[v * 3 + 1] = 2.0 + Math.random() * 2.8;
      vel[v * 3 + 2] = (Math.random() - 0.5) * 3.5;
    }

    plotVisuals.push({
      soilMat,
      seedMesh,
      sproutGroup,
      ripeGroup,
      burstPoints: bPts,
      burstTimer: 0,
      burstVel: vel,
    });
  }

  const triggerFarmBurst = (plotIndex: number) => {
    const pv = plotVisuals[plotIndex];
    if (!pv) return;
    pv.burstTimer = 0.75;
    pv.burstPoints.visible = true;
  };

  const setWeather = (weather: WeatherMode) => {
    if (weather === 'rain') {
      roadMat.roughness = 0.14;
      xivaGroundMat.color.setHex(0x9b896f);
      xivaBrickMat.roughness = 0.34;
      leafMatA.color.setHex(0x1f6e34);
      leafMatB.color.setHex(0x2f7c33);
    } else if (weather === 'snow') {
      roadMat.roughness = 0.44;
      xivaGroundMat.color.setHex(0xeef5fc);
      xivaBrickMat.roughness = 0.65;
      leafMatA.color.setHex(0xcbe0ee);
      leafMatB.color.setHex(0xdcebf7);
    } else {
      roadMat.roughness = 0.88;
      xivaGroundMat.color.setHex(0xd8be99);
      xivaBrickMat.roughness = 0.86;
      leafMatA.color.setHex(0x2f8541);
      leafMatB.color.setHex(0x4d9a3e);
    }
  };

  const update = (
    dt: number,
    elapsed: number,
    timeOfDay: TimeOfDay,
    playerX: number,
    playerZ: number,
    farmPlots: FarmPlotState[],
  ) => {
    const isNight = timeOfDay === 'night' || timeOfDay === 'sunset';
    const winGlow = isNight ? 1.15 : 0.1;
    for (const m of windowGlowMats) m.emissiveIntensity = winGlow;
    for (const m of neonGlowMats) m.emissiveIntensity = isNight ? 1.15 + Math.sin(elapsed * 2.5) * 0.15 : 0.52;
    for (const m of lampBulbs) m.emissiveIntensity = isNight ? 2.4 : 0.25;

    // Gentle wind sway on trees and roadside flowers
    for (let i = 0; i < swayingTrees.length; i++) {
      const t = swayingTrees[i];
      t.crown.rotation.z = Math.sin(elapsed * 1.45 + t.phase) * 0.048;
      t.crown.rotation.x = Math.cos(elapsed * 1.05 + t.phase) * 0.028;
    }
    for (let i = 0; i < swayingFlowers.length; i++) {
      const f = swayingFlowers[i];
      f.stem.rotation.z = Math.sin(elapsed * 2.4 + f.phase) * 0.09;
    }

    // Animated sliding glass shop doors
    for (const s of slidingDoors) {
      const dist = Math.hypot(playerX - s.x, playerZ - s.z);
      const target = dist < 13 ? 1 : 0;
      s.open += (target - s.open) * Math.min(1, dt * 6);
      s.doorL.position.x = -0.78 - s.open * 1.3;
      s.doorR.position.x = 0.78 + s.open * 1.3;
    }

    // Rippling oasis pool water
    for (let i = 0; i < waterPools.length; i++) {
      waterPools[i].position.y = 0.52 + Math.sin(elapsed * 2.6 + i) * 0.035;
    }

    // Sync physical 3D farm plots
    for (let i = 0; i < plotVisuals.length; i++) {
      const pv = plotVisuals[i];
      const st = farmPlots[i];
      if (st) {
        pv.soilMat.color.setHex(
          st.watered ? 0x451a03 : st.stage === 'empty' ? 0x92400e : 0x5c2d0c,
        );
        pv.seedMesh.visible = st.stage === 'seed';
        pv.sproutGroup.visible = st.stage === 'sprout';
        pv.ripeGroup.visible = st.stage === 'ripe';
        if (st.stage === 'sprout') {
          pv.sproutGroup.scale.setScalar(0.75 + st.progress * 0.45);
        }
        if (st.stage === 'ripe') {
          pv.ripeGroup.rotation.y = Math.sin(elapsed * 1.6 + i) * 0.08;
        }
      }
      if (pv.burstTimer > 0) {
        pv.burstTimer = Math.max(0, pv.burstTimer - dt);
        const t = 1 - pv.burstTimer / 0.75;
        const posAttr = pv.burstPoints.geometry.getAttribute('position') as THREE.BufferAttribute;
        for (let v = 0; v < 18; v++) {
          posAttr.setXYZ(
            v,
            pv.burstVel[v * 3] * t,
            pv.burstVel[v * 3 + 1] * t - 3.6 * t * t,
            pv.burstVel[v * 3 + 2] * t,
          );
        }
        posAttr.needsUpdate = true;
        if (pv.burstTimer <= 0) pv.burstPoints.visible = false;
      }
    }
  };

  const dispose = () => {
    for (const g of geos) g.dispose();
    for (const m of mats) m.dispose();
    for (const t of texs) t.dispose();
    for (const s of sprites) {
      s.material.map?.dispose();
      s.material.dispose();
    }
  };

  return { group, colliders, setWeather, triggerFarmBurst, update, dispose };
}

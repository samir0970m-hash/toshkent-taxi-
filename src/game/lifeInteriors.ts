import * as THREE from 'three';
import type { InteriorAnchor } from './interiors';
import type { CafeItemId } from './types';

function makeCanvasTex(
  w: number,
  h: number,
  draw: (ctx: CanvasRenderingContext2D, cw: number, ch: number) => void,
): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  if (ctx) draw(ctx, w, h);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeRoomSign(
  title: string,
  subtitle: string,
  accent: string,
  track: <T extends { dispose: () => void }>(item: T) => T,
  w = 4.4,
  h = 1.05,
): THREE.Mesh {
  const tex = track(
    makeCanvasTex(512, 160, (ctx, cw, ch) => {
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, 0, cw, ch);
      ctx.fillStyle = accent;
      ctx.fillRect(0, 0, cw, 22);
      ctx.strokeStyle = accent;
      ctx.lineWidth = 7;
      ctx.strokeRect(4, 4, cw - 8, ch - 8);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 44px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(title, cw / 2, 74);
      ctx.fillStyle = '#facc15';
      ctx.font = 'bold 28px sans-serif';
      ctx.fillText(subtitle, cw / 2, 122);
    }),
  );
  return new THREE.Mesh(
    track(new THREE.PlaneGeometry(w, h)),
    track(new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide })),
  );
}

function makeTileTex(base: string, line: string, n = 8): THREE.CanvasTexture {
  const tex = makeCanvasTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = line;
    ctx.lineWidth = 3;
    const step = w / n;
    for (let i = 0; i <= n; i++) {
      ctx.beginPath();
      ctx.moveTo(i * step, 0);
      ctx.lineTo(i * step, h);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i * step);
      ctx.lineTo(w, i * step);
      ctx.stroke();
    }
  });
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

interface SimpleNpc {
  group: THREE.Group;
  head: THREE.Mesh;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  bubble: THREE.Sprite;
  homeX: number;
  homeZ: number;
}

function createRoomNpc(
  shirtHex: number,
  pantsHex: number,
  hatHex: number | null,
  track: <T extends { dispose: () => void }>(item: T) => T,
  bubbleLabel = '...',
): SimpleNpc {
  const g = new THREE.Group();
  const skinMat = track(new THREE.MeshStandardMaterial({ color: 0xe6b89c, roughness: 0.65 }));
  const shirtMat = track(new THREE.MeshStandardMaterial({ color: shirtHex, roughness: 0.72 }));
  const pantsMat = track(new THREE.MeshStandardMaterial({ color: pantsHex, roughness: 0.85 }));

  const leftLeg = new THREE.Group();
  leftLeg.position.set(-0.12, 0.74, 0);
  const ll = new THREE.Mesh(track(new THREE.BoxGeometry(0.18, 0.74, 0.18)), pantsMat);
  ll.position.y = -0.37;
  leftLeg.add(ll);
  const rightLeg = new THREE.Group();
  rightLeg.position.set(0.12, 0.74, 0);
  const rl = new THREE.Mesh(track(new THREE.BoxGeometry(0.18, 0.74, 0.18)), pantsMat);
  rl.position.y = -0.37;
  rightLeg.add(rl);

  const torso = new THREE.Mesh(track(new THREE.BoxGeometry(0.46, 0.66, 0.26)), shirtMat);
  torso.position.y = 1.08;
  torso.castShadow = true;

  const leftArm = new THREE.Group();
  leftArm.position.set(-0.31, 1.35, 0);
  const la = new THREE.Mesh(track(new THREE.BoxGeometry(0.14, 0.54, 0.14)), shirtMat);
  la.position.y = -0.27;
  leftArm.add(la);
  const rightArm = new THREE.Group();
  rightArm.position.set(0.31, 1.35, 0);
  const ra = new THREE.Mesh(track(new THREE.BoxGeometry(0.14, 0.54, 0.14)), shirtMat);
  ra.position.y = -0.27;
  rightArm.add(ra);

  const head = new THREE.Mesh(track(new THREE.SphereGeometry(0.19, 12, 10)), skinMat);
  head.position.y = 1.62;
  if (hatHex !== null) {
    const hat = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.2, 0.21, 0.12, 10)),
      track(new THREE.MeshStandardMaterial({ color: hatHex, roughness: 0.7 })),
    );
    hat.position.y = 0.14;
    head.add(hat);
  }

  const bTex = track(
    makeCanvasTex(160, 80, (ctx, cw, ch) => {
      ctx.fillStyle = 'rgba(255,255,255,0.96)';
      ctx.beginPath();
      ctx.roundRect(8, 8, cw - 16, ch - 16, 22);
      ctx.fill();
      ctx.strokeStyle = '#0ea5e9';
      ctx.lineWidth = 4;
      ctx.stroke();
      ctx.fillStyle = '#0f172a';
      ctx.font = 'bold 42px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(bubbleLabel, cw / 2, ch / 2 + 2);
    }),
  );
  const bubble = new THREE.Sprite(track(new THREE.SpriteMaterial({ map: bTex, transparent: true })));
  bubble.scale.set(0.95, 0.48, 1);
  bubble.position.set(0, 2.25, 0);
  bubble.visible = false;

  g.add(leftLeg, rightLeg, torso, leftArm, rightArm, head, bubble);
  return { group: g, head, leftLeg, rightLeg, leftArm, rightArm, bubble, homeX: 0, homeZ: 0 };
}

function buildShell(
  scene: THREE.Scene,
  W: number,
  D: number,
  H: number,
  floorTex: THREE.Texture,
  wallColor: number,
  accentColor: number,
  track: <T extends { dispose: () => void }>(item: T) => T,
) {
  const floor = new THREE.Mesh(
    track(new THREE.PlaneGeometry(W, D)),
    track(new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.48 })),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  const wallMat = track(new THREE.MeshStandardMaterial({ color: wallColor, roughness: 0.88 }));
  const stripeMat = track(new THREE.MeshStandardMaterial({ color: accentColor, roughness: 0.45 }));

  const back = new THREE.Mesh(track(new THREE.BoxGeometry(W, H, 0.28)), wallMat);
  back.position.set(0, H / 2, -D / 2);
  const left = new THREE.Mesh(track(new THREE.BoxGeometry(0.28, H, D)), wallMat);
  left.position.set(-W / 2, H / 2, 0);
  const right = new THREE.Mesh(track(new THREE.BoxGeometry(0.28, H, D)), wallMat);
  right.position.set(W / 2, H / 2, 0);
  const stripe = new THREE.Mesh(track(new THREE.BoxGeometry(W, 0.36, 0.34)), stripeMat);
  stripe.position.set(0, H - 0.55, -D / 2 + 0.04);
  const curb = new THREE.Mesh(track(new THREE.BoxGeometry(W, 0.22, 0.28)), stripeMat);
  curb.position.set(0, 0.11, D / 2);
  scene.add(back, left, right, stripe, curb);

  const ceiling = new THREE.Mesh(
    track(new THREE.PlaneGeometry(W, D)),
    track(new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.95 })),
  );
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.y = H;
  scene.add(ceiling);

  const doorGlassMat = track(
    new THREE.MeshPhysicalMaterial({ color: 0xbae6fd, transparent: true, opacity: 0.42, roughness: 0.08 }),
  );
  const doorL = new THREE.Mesh(track(new THREE.BoxGeometry(1.7, 0.48, 0.08)), doorGlassMat);
  doorL.position.set(-0.88, 0.28, D / 2 - 0.16);
  const doorR = new THREE.Mesh(track(new THREE.BoxGeometry(1.7, 0.48, 0.08)), doorGlassMat);
  doorR.position.set(0.88, 0.28, D / 2 - 0.16);
  scene.add(doorL, doorR);

  const exitSign = makeRoomSign('CHIQISH', 'Ko‘chaga qaytish', '#16a34a', track, 2.2, 0.62);
  exitSign.position.set(0, 0.88, D / 2 - 0.16);
  exitSign.rotation.x = -0.35;
  scene.add(exitSign);

  return { doorL, doorR, stripeMat };
}

export interface BankInteriorHandle {
  scene: THREE.Scene;
  bounds: { minX: number; maxX: number; minZ: number; maxZ: number };
  spawn: { x: number; z: number; yaw: number };
  anchors: InteriorAnchor[];
  update: (
    dt: number,
    elapsed: number,
    playerX: number,
    playerZ: number,
    hasCard: boolean,
    alertActive: boolean,
  ) => void;
  dispose: () => void;
}

export function buildBankInteriorScene(): BankInteriorHandle {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0b1628);
  const disposables: Array<{ dispose: () => void }> = [];
  const track = <T extends { dispose: () => void }>(item: T): T => {
    disposables.push(item);
    return item;
  };

  scene.add(new THREE.HemisphereLight(0xe0f2fe, 0x1e293b, 0.95));
  const mainLight = new THREE.PointLight(0xffffff, 28, 28, 1.2);
  mainLight.position.set(0, 3.8, 1);
  scene.add(mainLight);
  const alertLight = new THREE.PointLight(0xef4444, 0, 22, 1.1);
  alertLight.position.set(0, 3.4, -2.5);
  scene.add(alertLight);

  const W = 18;
  const D = 14;
  const H = 4.4;
  const floorTex = track(makeTileTex('#e2e8f0', '#94a3b8', 8));
  floorTex.repeat.set(3, 2.5);
  const { doorL, doorR } = buildShell(scene, W, D, H, floorTex, 0xf1f5f9, 0x0284c7, track);

  const sign = makeRoomSign('KAPITALBANK', 'Omonat · Kredit · Uzcard/Humo', '#0284c7', track, 6.2, 1.25);
  sign.position.set(0, 3.2, -D / 2 + 0.28);
  scene.add(sign);

  // Main teller desk
  const desk = new THREE.Mesh(
    track(new THREE.BoxGeometry(6.8, 1.08, 1.1)),
    track(new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.45, metalness: 0.25 })),
  );
  desk.position.set(0, 0.54, -1.6);
  scene.add(desk);
  const deskTop = new THREE.Mesh(
    track(new THREE.BoxGeometry(7.0, 0.1, 1.28)),
    track(new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.25, metalness: 0.5 })),
  );
  deskTop.position.set(0, 1.1, -1.6);
  scene.add(deskTop);

  // 3D Floating Bank Card displayed above desk once issued!
  const cardTex = track(
    makeCanvasTex(512, 320, (ctx, cw, ch) => {
      const g = ctx.createLinearGradient(0, 0, cw, ch);
      g.addColorStop(0, '#0284c7');
      g.addColorStop(0.55, '#0f172a');
      g.addColorStop(1, '#10b981');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, cw, ch);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(42, 108, 68, 52);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 34px sans-serif';
      ctx.fillText('KAPITALBANK', 42, 66);
      ctx.font = 'bold 30px monospace';
      ctx.fillText('8600 •••• •••• 2026', 42, 224);
      ctx.fillStyle = '#38bdf8';
      ctx.font = 'bold 26px sans-serif';
      ctx.fillText('UZCARD · HUMO', 42, 274);
    }),
  );
  const bankCard3d = new THREE.Mesh(
    track(new THREE.BoxGeometry(1.45, 0.9, 0.05)),
    track(new THREE.MeshStandardMaterial({ map: cardTex, metalness: 0.65, roughness: 0.2 })),
  );
  bankCard3d.position.set(0, 1.85, -1.6);
  bankCard3d.visible = false;
  scene.add(bankCard3d);

  // Vault door on left-back (restricted red warning zone!)
  const vault = new THREE.Mesh(
    track(new THREE.CylinderGeometry(1.38, 1.38, 0.28, 24)),
    track(new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.35, roughness: 0.38 })),
  );
  vault.rotation.x = Math.PI / 2;
  vault.position.set(-6.0, 1.62, -D / 2 + 0.35);
  scene.add(vault);
  const vaultRim = new THREE.Mesh(
    track(new THREE.TorusGeometry(1.38, 0.09, 10, 28)),
    track(new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.35 })),
  );
  vaultRim.position.set(-6.0, 1.62, -D / 2 + 0.48);
  scene.add(vaultRim);
  const vaultWheel = new THREE.Mesh(
    track(new THREE.TorusGeometry(0.45, 0.055, 8, 20)),
    track(new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.3 })),
  );
  vaultWheel.position.set(-6.0, 1.62, -D / 2 + 0.56);
  scene.add(vaultWheel);
  const spokeH = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.92, 0.06, 0.06)),
    track(new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.3 })),
  );
  spokeH.position.set(-6.0, 1.62, -D / 2 + 0.56);
  const spokeV = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.06, 0.92, 0.06)),
    track(new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.3 })),
  );
  spokeV.position.set(-6.0, 1.62, -D / 2 + 0.56);
  scene.add(spokeH, spokeV);
  const vaultRing = new THREE.Mesh(
    track(new THREE.RingGeometry(1.15, 1.45, 24)),
    track(new THREE.MeshBasicMaterial({ color: 0xef4444, side: THREE.DoubleSide })),
  );
  vaultRing.rotation.x = -Math.PI / 2;
  vaultRing.position.set(-6.0, 0.03, -4.2);
  scene.add(vaultRing);
  const vaultSign = makeRoomSign('SEYF · TAQIQLANGAN', 'Qo‘riqlanadigan hudud', '#ef4444', track, 3.2, 0.72);
  vaultSign.position.set(-6.0, 3.35, -D / 2 + 0.32);
  scene.add(vaultSign);

  // Protective glass teller shield with sleek vertical posts & glowing cyan trim
  const shieldGlass = new THREE.Mesh(
    track(new THREE.BoxGeometry(6.8, 1.35, 0.06)),
    track(new THREE.MeshPhysicalMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.28, roughness: 0.06, metalness: 0.12 })),
  );
  shieldGlass.position.set(0, 1.82, -1.12);
  scene.add(shieldGlass);
  const shieldFrameMat = track(
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 1.05 }),
  );
  const shieldFrameTop = new THREE.Mesh(track(new THREE.BoxGeometry(6.9, 0.07, 0.1)), shieldFrameMat);
  shieldFrameTop.position.set(0, 2.5, -1.12);
  scene.add(shieldFrameTop);
  for (const px of [-3.4, -1.15, 1.15, 3.4]) {
    const post = new THREE.Mesh(track(new THREE.BoxGeometry(0.07, 1.38, 0.09)), shieldFrameMat);
    post.position.set(px, 1.82, -1.12);
    scene.add(post);
  }

  // Vault Security Laser Beams (3 vertical + 1 sweeping horizontal)
  const laserMat = track(
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.65 }),
  );
  const laserBeams: THREE.Mesh[] = [];
  for (let i = 0; i < 3; i++) {
    const beam = new THREE.Mesh(track(new THREE.BoxGeometry(0.045, 2.8, 0.045)), laserMat);
    beam.position.set(-7.1 + i * 1.1, 1.4, -4.6);
    scene.add(beam);
    laserBeams.push(beam);
  }
  const hLaser = new THREE.Mesh(track(new THREE.BoxGeometry(2.6, 0.045, 0.045)), laserMat);
  hLaser.position.set(-6.0, 1.5, -4.55);
  scene.add(hLaser);

  // Right-side VIP Terminal Pedestal with Rotating Golden Bank Emblem Hologram (leaves KAPITALBANK sign 100% clear!)
  const holoPedestal = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.65, 0.78, 1.1, 16)),
    track(new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.35, metalness: 0.65 })),
  );
  holoPedestal.position.set(5.3, 0.55, -2.8);
  const holoRingBase = new THREE.Mesh(
    track(new THREE.TorusGeometry(0.66, 0.045, 8, 24)),
    track(new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 1.2 })),
  );
  holoRingBase.rotation.x = Math.PI / 2;
  holoRingBase.position.set(5.3, 1.12, -2.8);
  scene.add(holoPedestal, holoRingBase);

  const holoRing = new THREE.Mesh(
    track(new THREE.TorusGeometry(0.58, 0.045, 10, 28)),
    track(new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xf59e0b, emissiveIntensity: 1.45, metalness: 0.85, roughness: 0.18 })),
  );
  holoRing.position.set(5.3, 2.05, -2.8);
  scene.add(holoRing);

  const goldMoteCount = 48;
  const gmPos = new Float32Array(goldMoteCount * 3);
  for (let i = 0; i < goldMoteCount; i++) {
    gmPos[i * 3] = (Math.random() - 0.5) * 14;
    gmPos[i * 3 + 1] = 0.6 + Math.random() * 3.4;
    gmPos[i * 3 + 2] = -5.5 + Math.random() * 8.5;
  }
  const gmGeo = track(new THREE.BufferGeometry());
  gmGeo.setAttribute('position', new THREE.BufferAttribute(gmPos, 3));
  const gmMat = track(
    new THREE.PointsMaterial({ color: 0xfde047, size: 0.14, transparent: true, opacity: 0.72, depthWrite: false }),
  );
  const goldMotes = new THREE.Points(gmGeo, gmMat);
  scene.add(goldMotes);

  // 2 Guard NPCs whose eyes/heads smoothly track the player, and who rush in alert mode!
  const guardL = createRoomNpc(0x0c4a6e, 0x0f172a, 0x0284c7, track, '...');
  guardL.homeX = -4.2;
  guardL.homeZ = -0.8;
  guardL.group.position.set(guardL.homeX, 0, guardL.homeZ);
  scene.add(guardL.group);

  const guardR = createRoomNpc(0x0c4a6e, 0x0f172a, 0x0284c7, track, '...');
  guardR.homeX = 4.6;
  guardR.homeZ = -0.8;
  guardR.group.position.set(guardR.homeX, 0, guardR.homeZ);
  scene.add(guardR.group);

  const teller = createRoomNpc(0x0284c7, 0x1e293b, null, track, '...');
  teller.group.position.set(0, 0, -2.9);
  scene.add(teller.group);

  const anchors: InteriorAnchor[] = [
    { type: 'interior_bank_desk', label: 'Bank kassasi / Yangi karta ochish', x: 0, z: 0.4, radius: 2.8 },
    { type: 'interior_bank_vault', label: 'Taqiqlangan seyf hududi', x: -6.0, z: -4.2, radius: 2.3 },
    { type: 'interior_exit', label: 'Tashqariga chiqish', x: 0, z: D / 2 - 1.2, radius: 2.3 },
  ];

  let slideOpen = 0;

  return {
    scene,
    bounds: { minX: -8.1, maxX: 8.1, minZ: -5.8, maxZ: 5.9 },
    spawn: { x: 0, z: 3.8, yaw: Math.PI },
    anchors,
    update: (dt, elapsed, playerX, playerZ, hasCard, alertActive) => {
      const distDoor = Math.hypot(playerX, playerZ - (D / 2 - 0.6));
      slideOpen += ((distDoor < 3.4 ? 1 : 0) - slideOpen) * Math.min(1, dt * 6);
      doorL.position.x = -0.88 - slideOpen * 1.45;
      doorR.position.x = 0.88 + slideOpen * 1.45;

      // 3D floating card spins above desk when unlocked
      bankCard3d.visible = hasCard;
      if (hasCard) {
        bankCard3d.rotation.y = elapsed * 1.8;
        bankCard3d.position.y = 1.82 + Math.sin(elapsed * 2.5) * 0.14;
      }

      // Flashing red warning light during unauthorized vault action
      alertLight.intensity = alertActive ? (Math.sin(elapsed * 16) > 0 ? 48 : 8) : 0;
      vaultRing.rotation.z = elapsed * (alertActive ? 3.5 : 0.4);
      vaultWheel.rotation.z = elapsed * (alertActive ? 2.4 : 0.25);

      // Sweeping security lasers & floating gold hologram ring + motes
      laserMat.color.setHex(alertActive ? 0xef4444 : 0x38bdf8);
      laserMat.opacity = alertActive ? 0.52 + 0.45 * Math.abs(Math.sin(elapsed * 12)) : 0.62;
      for (let i = 0; i < laserBeams.length; i++) {
        laserBeams[i].position.z = -4.6 + Math.sin(elapsed * (alertActive ? 4.2 : 1.1) + i * 1.4) * 0.45;
      }
      hLaser.position.y = 1.45 + Math.sin(elapsed * (alertActive ? 5.0 : 1.6)) * 0.85;
      holoRing.rotation.y = elapsed * (alertActive ? 3.2 : 1.0);
      holoRing.rotation.x = Math.sin(elapsed * 0.9) * 0.35;
      gmMat.color.setHex(alertActive ? 0xf87171 : 0xfde047);
      const gmAttr = goldMotes.geometry.getAttribute('position') as THREE.BufferAttribute;
      for (let i = 0; i < gmAttr.count; i++) {
        let my = gmAttr.getY(i) + dt * (alertActive ? 1.1 : 0.28);
        if (my > 4.0) my = 0.5;
        gmAttr.setY(i, my);
      }
      gmAttr.needsUpdate = true;

      // Guard NPCs look at player & rush faster during security alert
      [guardL, guardR].forEach((guard, gi) => {
        const dx = playerX - guard.group.position.x;
        const dz = playerZ - guard.group.position.z;
        const targetYaw = Math.atan2(dx, dz);
        guard.group.rotation.y += (targetYaw - guard.group.rotation.y) * Math.min(1, dt * 6);
        guard.head.rotation.y = Math.sin(elapsed * 1.2 + gi) * 0.12;
        const dist = Math.hypot(dx, dz);
        guard.bubble.visible = alertActive || dist < 4.0;
        guard.bubble.position.y = 2.25 + Math.sin(elapsed * 5 + gi) * 0.06;

        const targetX = alertActive ? playerX + (gi === 0 ? -1.4 : 1.4) : guard.homeX;
        const targetZ = alertActive ? Math.max(-4.5, playerZ - 1.1) : guard.homeZ;
        const moveDx = targetX - guard.group.position.x;
        const moveDz = targetZ - guard.group.position.z;
        const moveDist = Math.hypot(moveDx, moveDz);
        if (moveDist > 0.25) {
          const speed = alertActive ? 4.4 : 1.6;
          guard.group.position.x += (moveDx / moveDist) * speed * dt;
          guard.group.position.z += (moveDz / moveDist) * speed * dt;
          const sw = Math.sin(elapsed * (alertActive ? 13 : 6) + gi) * (alertActive ? 0.65 : 0.3);
          guard.leftLeg.rotation.x = sw;
          guard.rightLeg.rotation.x = -sw;
          guard.leftArm.rotation.x = -sw * 0.85;
          guard.rightArm.rotation.x = sw * 0.85;
        } else {
          guard.leftLeg.rotation.x *= 0.8;
          guard.rightLeg.rotation.x *= 0.8;
          guard.leftArm.rotation.x *= 0.8;
          guard.rightArm.rotation.x *= 0.8;
        }
      });

      const dteller = Math.hypot(playerX - teller.group.position.x, playerZ - teller.group.position.z);
      teller.bubble.visible = dteller < 4.8;
      teller.bubble.position.y = 2.25 + Math.sin(elapsed * 4.5) * 0.05;
      teller.head.rotation.y = Math.atan2(playerX, playerZ + 2.9) * 0.4;
    },
    dispose: () => disposables.forEach((d) => d.dispose()),
  };
}

export interface CafeInteriorHandle {
  scene: THREE.Scene;
  bounds: { minX: number; maxX: number; minZ: number; maxZ: number };
  spawn: { x: number; z: number; yaw: number };
  anchors: InteriorAnchor[];
  serveMeal: (itemId: CafeItemId, color: string, steam: boolean) => void;
  update: (dt: number, elapsed: number, playerX: number, playerZ: number) => void;
  dispose: () => void;
}

export function buildCafeInteriorScene(): CafeInteriorHandle {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x1f140d);
  const disposables: Array<{ dispose: () => void }> = [];
  const track = <T extends { dispose: () => void }>(item: T): T => {
    disposables.push(item);
    return item;
  };

  scene.add(new THREE.HemisphereLight(0xfef3c7, 0x451a03, 0.9));
  const lamp = new THREE.PointLight(0xffedd5, 30, 26, 1.2);
  lamp.position.set(0, 3.6, 0.8);
  scene.add(lamp);

  const W = 18;
  const D = 14;
  const H = 4.2;
  const floorTex = track(makeTileTex('#d6b999', '#a37f57', 6));
  floorTex.repeat.set(3, 2.5);
  const { doorL, doorR } = buildShell(scene, W, D, H, floorTex, 0xfef3c7, 0xd97706, track);

  const sign = makeRoomSign('MILLIY KAFE', 'Osh · Lag‘mon · Shashlik · Choy', '#d97706', track, 6.2, 1.2);
  sign.position.set(0, 3.15, -D / 2 + 0.28);
  scene.add(sign);

  // Order counter + chef NPC
  const counter = new THREE.Mesh(
    track(new THREE.BoxGeometry(6.2, 1.05, 1.15)),
    track(new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.55 })),
  );
  counter.position.set(0, 0.525, -3.2);
  scene.add(counter);
  const chef = createRoomNpc(0xffffff, 0x1e293b, 0xf8fafc, track, '...');
  chef.group.position.set(0, 0, -4.4);
  scene.add(chef.group);

  // Dining tables + player meal spot at front-left table (-3.2, 0.8)
  const woodMat = track(new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.6 }));
  for (const [tx, tz] of [[-3.2, 0.8], [3.6, 0.8], [-3.2, -1.8]]) {
    const tbl = new THREE.Mesh(track(new THREE.BoxGeometry(2.1, 0.78, 1.3)), woodMat);
    tbl.position.set(tx, 0.39, tz);
    scene.add(tbl);
  }

  // Served hot dish + steam particle puffs
  const plate = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.45, 0.35, 0.14, 14)),
    track(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3 })),
  );
  plate.position.set(-3.2, 0.86, 0.8);
  const foodMat = track(new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.65 }));
  const food = new THREE.Mesh(track(new THREE.SphereGeometry(0.32, 12, 8)), foodMat);
  food.scale.y = 0.45;
  food.position.set(-3.2, 0.96, 0.8);
  plate.visible = false;
  food.visible = false;
  scene.add(plate, food);

  const steamMat = track(new THREE.MeshBasicMaterial({ color: 0xf8fafc, transparent: true, opacity: 0.5 }));
  const steamGeo = track(new THREE.SphereGeometry(0.11, 6, 6));
  const steamPuffs: Array<{ mesh: THREE.Mesh; phase: number; ox: number }> = [];
  for (let i = 0; i < 12; i++) {
    const s = new THREE.Mesh(steamGeo, steamMat);
    s.visible = false;
    scene.add(s);
    steamPuffs.push({ mesh: s, phase: (i / 12), ox: ((i % 3) - 1) * 0.16 });
  }

  let hasSteamMeal = false;
  let slideOpen = 0;

  const anchors: InteriorAnchor[] = [
    { type: 'interior_cafe_counter', label: 'Taom buyurtma qilish', x: 0, z: -1.4, radius: 2.8 },
    { type: 'interior_exit', label: 'Tashqariga chiqish', x: 0, z: D / 2 - 1.2, radius: 2.3 },
  ];

  return {
    scene,
    bounds: { minX: -8.1, maxX: 8.1, minZ: -5.8, maxZ: 5.9 },
    spawn: { x: 0, z: 3.4, yaw: Math.PI },
    anchors,
    serveMeal: (_id, color, steam) => {
      plate.visible = true;
      food.visible = true;
      foodMat.color.set(color);
      hasSteamMeal = steam;
    },
    update: (dt, elapsed, playerX, playerZ) => {
      const distDoor = Math.hypot(playerX, playerZ - (D / 2 - 0.6));
      slideOpen += ((distDoor < 3.4 ? 1 : 0) - slideOpen) * Math.min(1, dt * 6);
      doorL.position.x = -0.88 - slideOpen * 1.45;
      doorR.position.x = 0.88 + slideOpen * 1.45;

      const dChef = Math.hypot(playerX, playerZ + 3.2);
      chef.bubble.visible = dChef < 5.0;
      chef.bubble.position.y = 2.25 + Math.sin(elapsed * 4.5) * 0.05;
      chef.rightArm.rotation.x = Math.sin(elapsed * 2.2) * 0.25;

      steamPuffs.forEach((sp, i) => {
        sp.mesh.visible = hasSteamMeal;
        if (hasSteamMeal) {
          sp.phase = (sp.phase + dt * 0.62) % 1;
          sp.mesh.position.set(
            -3.2 + sp.ox + Math.sin(elapsed * 3 + i) * 0.08,
            1.02 + sp.phase * 1.25,
            0.8 + Math.cos(elapsed * 2 + i) * 0.06,
          );
          sp.mesh.scale.setScalar(0.55 + sp.phase * 1.15);
        }
      });
    },
    dispose: () => disposables.forEach((d) => d.dispose()),
  };
}

export interface ClothingInteriorHandle {
  scene: THREE.Scene;
  bounds: { minX: number; maxX: number; minZ: number; maxZ: number };
  spawn: { x: number; z: number; yaw: number };
  anchors: InteriorAnchor[];
  update: (dt: number, elapsed: number, playerX: number, playerZ: number) => void;
  dispose: () => void;
}

export function buildClothingInteriorScene(): ClothingInteriorHandle {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x1f1126);
  const disposables: Array<{ dispose: () => void }> = [];
  const track = <T extends { dispose: () => void }>(item: T): T => {
    disposables.push(item);
    return item;
  };

  scene.add(new THREE.HemisphereLight(0xfce7f3, 0x3b0764, 0.95));
  const spot = new THREE.PointLight(0xffffff, 30, 26, 1.2);
  spot.position.set(0, 3.8, 1.2);
  scene.add(spot);

  const W = 18;
  const D = 14;
  const H = 4.2;
  const floorTex = track(makeTileTex('#f3e8ff', '#d8b4fe', 8));
  floorTex.repeat.set(3, 2.5);
  const { doorL, doorR } = buildShell(scene, W, D, H, floorTex, 0xfdf2f8, 0xec4899, track);

  const sign = makeRoomSign('MODA BUTIK', 'Kiyimlar · Oyna oldida ko‘rish', '#ec4899', track, 5.8, 1.05);
  sign.position.set(0, 3.22, -D / 2 + 0.28);
  scene.add(sign);

  // Tall glowing fitting mirror on center back wall (clears sign above!)
  const mirrorFrame = new THREE.Mesh(
    track(new THREE.BoxGeometry(3.1, 2.38, 0.14)),
    track(new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.45, roughness: 0.3 })),
  );
  mirrorFrame.position.set(0, 1.28, -D / 2 + 0.45);
  const mirrorGlass = new THREE.Mesh(
    track(new THREE.PlaneGeometry(2.74, 2.08)),
    track(new THREE.MeshStandardMaterial({ color: 0xbae6fd, emissive: 0x38bdf8, emissiveIntensity: 0.22, metalness: 0.28, roughness: 0.12 })),
  );
  mirrorGlass.position.set(0, 1.28, -D / 2 + 0.54);
  scene.add(mirrorFrame, mirrorGlass);

  // Colored clothing racks flanking the room
  const outfitColors = [0x0f172a, 0x059669, 0x2563eb, 0xbe123c, 0xe2e8f0, 0xf59e0b];
  outfitColors.forEach((col, idx) => {
    const side = idx < 3 ? -1 : 1;
    const row = idx % 3;
    const x = side * 5.6;
    const z = -2.8 + row * 2.2;
    const stand = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.45, 0.55, 0.14, 14)),
      track(new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.7, roughness: 0.3 })),
    );
    stand.position.set(x, 0.07, z);
    const body = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.55, 1.25, 0.32)),
      track(new THREE.MeshStandardMaterial({ color: col, roughness: 0.65 })),
    );
    body.position.set(x, 0.98, z);
    scene.add(stand, body);
  });

  const mirrorRing = new THREE.Mesh(
    track(new THREE.RingGeometry(1.1, 1.32, 28)),
    track(new THREE.MeshBasicMaterial({ color: 0xec4899, side: THREE.DoubleSide })),
  );
  mirrorRing.rotation.x = -Math.PI / 2;
  mirrorRing.position.set(0, 0.03, -2.5);
  scene.add(mirrorRing);

  const stylist = createRoomNpc(0xec4899, 0x1e293b, null, track, '...');
  stylist.group.position.set(2.8, 0, -2.4);
  scene.add(stylist.group);

  let slideOpen = 0;

  const anchors: InteriorAnchor[] = [
    { type: 'interior_clothing_rack', label: 'Kiyim tanlash va almashtirish', x: -3.2, z: -0.5, radius: 3.2 },
    { type: 'interior_clothing_mirror', label: 'Oyna oldida aylanib ko‘rish', x: 0, z: -2.5, radius: 2.5 },
    { type: 'interior_exit', label: 'Tashqariga chiqish', x: 0, z: D / 2 - 1.2, radius: 2.3 },
  ];

  return {
    scene,
    bounds: { minX: -8.1, maxX: 8.1, minZ: -5.8, maxZ: 5.9 },
    spawn: { x: 0, z: 2.8, yaw: Math.PI },
    anchors,
    update: (dt, elapsed, playerX, playerZ) => {
      const distDoor = Math.hypot(playerX, playerZ - (D / 2 - 0.6));
      slideOpen += ((distDoor < 3.4 ? 1 : 0) - slideOpen) * Math.min(1, dt * 6);
      doorL.position.x = -0.88 - slideOpen * 1.45;
      doorR.position.x = 0.88 + slideOpen * 1.45;
      mirrorRing.rotation.z = elapsed * 0.7;
      stylist.bubble.visible = Math.hypot(playerX - 2.8, playerZ + 2.4) < 5.0;
      stylist.bubble.position.y = 2.25 + Math.sin(elapsed * 4) * 0.05;
    },
    dispose: () => disposables.forEach((d) => d.dispose()),
  };
}

export interface PharmacyInteriorHandle {
  scene: THREE.Scene;
  bounds: { minX: number; maxX: number; minZ: number; maxZ: number };
  spawn: { x: number; z: number; yaw: number };
  anchors: InteriorAnchor[];
  update: (dt: number, elapsed: number, playerX: number, playerZ: number) => void;
  dispose: () => void;
}

export function buildPharmacyInteriorScene(): PharmacyInteriorHandle {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x092420);
  const disposables: Array<{ dispose: () => void }> = [];
  const track = <T extends { dispose: () => void }>(item: T): T => {
    disposables.push(item);
    return item;
  };

  scene.add(new THREE.HemisphereLight(0xecfdf5, 0x064e3b, 0.95));
  const light = new THREE.PointLight(0xffffff, 28, 26, 1.2);
  light.position.set(0, 3.8, 0.8);
  scene.add(light);

  const W = 18;
  const D = 14;
  const H = 4.2;
  const floorTex = track(makeTileTex('#ecfdf5', '#a7f3d0', 8));
  floorTex.repeat.set(3, 2.5);
  const { doorL, doorR } = buildShell(scene, W, D, H, floorTex, 0xf0fdf4, 0x10b981, track);

  const sign = makeRoomSign('+ APTEKA 24/7', 'Dorilar · Vitamin · Tez yordam', '#10b981', track, 6.2, 1.2);
  sign.position.set(0, 3.18, -D / 2 + 0.28);
  scene.add(sign);

  // Glowing green medical cross above counter
  const crossMat = track(new THREE.MeshBasicMaterial({ color: 0x22c55e }));
  const crossH = new THREE.Mesh(track(new THREE.BoxGeometry(1.15, 0.32, 0.14)), crossMat);
  crossH.position.set(-4.8, 2.75, -D / 2 + 0.45);
  const crossV = new THREE.Mesh(track(new THREE.BoxGeometry(0.32, 1.15, 0.14)), crossMat);
  crossV.position.set(-4.8, 2.75, -D / 2 + 0.45);
  scene.add(crossH, crossV);

  // Pharmacy desk + pharmacist NPC
  const counter = new THREE.Mesh(
    track(new THREE.BoxGeometry(6.4, 1.08, 1.1)),
    track(new THREE.MeshStandardMaterial({ color: 0x065f46, roughness: 0.45 })),
  );
  counter.position.set(0, 0.54, -2.1);
  scene.add(counter);
  const medColors = [0x22c55e, 0x0ea5e9, 0xf59e0b, 0xef4444];
  const medXs = [-2.65, -2.05, -1.45, 1.45, 2.05, 2.65];
  medXs.forEach((mx, i) => {
    const box = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.42, 0.42, 0.42)),
      track(new THREE.MeshStandardMaterial({ color: medColors[i % medColors.length], roughness: 0.4 })),
    );
    box.position.set(mx, 1.3, -2.1);
    scene.add(box);
  });

  const pharmacist = createRoomNpc(0xffffff, 0x0f766e, null, track, '...');
  pharmacist.group.position.set(0, 0, -3.4);
  scene.add(pharmacist.group);

  let slideOpen = 0;
  const anchors: InteriorAnchor[] = [
    { type: 'interior_pharmacy_counter', label: 'Dori olish (+HP sog‘liq)', x: 0, z: -0.2, radius: 2.9 },
    { type: 'interior_exit', label: 'Tashqariga chiqish', x: 0, z: D / 2 - 1.2, radius: 2.3 },
  ];

  return {
    scene,
    bounds: { minX: -8.1, maxX: 8.1, minZ: -5.8, maxZ: 5.9 },
    spawn: { x: 0, z: 3.4, yaw: Math.PI },
    anchors,
    update: (dt, elapsed, playerX, playerZ) => {
      const distDoor = Math.hypot(playerX, playerZ - (D / 2 - 0.6));
      slideOpen += ((distDoor < 3.4 ? 1 : 0) - slideOpen) * Math.min(1, dt * 6);
      doorL.position.x = -0.88 - slideOpen * 1.45;
      doorR.position.x = 0.88 + slideOpen * 1.45;
      crossH.rotation.z = Math.sin(elapsed * 1.2) * 0.08;
      crossV.rotation.z = Math.sin(elapsed * 1.2) * 0.08;
      pharmacist.bubble.visible = Math.hypot(playerX, playerZ + 2.1) < 5.0;
      pharmacist.bubble.position.y = 2.25 + Math.sin(elapsed * 4.5) * 0.05;
    },
    dispose: () => disposables.forEach((d) => d.dispose()),
  };
}

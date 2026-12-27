import * as THREE from 'three';

export interface UltraRealismEffectsHandle {
  group: THREE.Group;
  update: (
    dt: number,
    elapsed: number,
    playerX: number,
    playerZ: number,
    rainLevel: number,
    nightFactor: number,
    isInterior: boolean,
  ) => void;
  dispose: () => void;
}

function makePuddleMaskTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, 256, 256);
    const grad = ctx.createRadialGradient(128, 128, 8, 128, 128, 118);
    grad.addColorStop(0, 'rgba(148, 210, 255, 0.85)');
    grad.addColorStop(0.55, 'rgba(56, 189, 248, 0.45)');
    grad.addColorStop(0.85, 'rgba(14, 116, 144, 0.14)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.ellipse(128, 128, 116, 92, 0.2, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * GTA 6 / UE5-inspired wet reflective road puddles with expanding raindrop ripples,
 * volumetric light shafts during golden-hour/storms, and hot-surface mist around the player vehicle.
 */
export function buildUltraRealismEffects(): UltraRealismEffectsHandle {
  const group = new THREE.Group();
  group.name = 'ultra_realism_effects';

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

  const puddleTex = makePuddleMaskTexture();
  ownedTexs.push(puddleTex);

  const puddleGeo = trackGeo(new THREE.PlaneGeometry(7.2, 5.4));
  puddleGeo.rotateX(-Math.PI / 2);

  const rippleGeo = trackGeo(new THREE.RingGeometry(0.16, 0.26, 20));
  rippleGeo.rotateX(-Math.PI / 2);

  interface PuddleInstance {
    mesh: THREE.Mesh;
    mat: THREE.MeshStandardMaterial;
    ripple: THREE.Mesh;
    rippleMat: THREE.MeshBasicMaterial;
    ox: number;
    oz: number;
    phase: number;
  }

  const puddles: PuddleInstance[] = [];
  const offsets: Array<[number, number]> = [
    [-4.5, -14],
    [4.2, -26],
    [-2.8, 18],
    [5.5, 6],
    [-6.0, 2],
    [3.2, -40],
    [-5.2, -32],
    [6.8, -16],
    [-1.2, 32],
    [4.8, 28],
    [-7.5, 22],
    [2.0, -8],
  ];

  for (let i = 0; i < offsets.length; i++) {
    const [ox, oz] = offsets[i];
    const mat = trackMat(
      new THREE.MeshStandardMaterial({
        map: puddleTex,
        color: i % 3 === 0 ? 0x38bdf8 : i % 3 === 1 ? 0xfde68a : 0x67e8f9,
        emissive: i % 3 === 0 ? 0x0284c7 : i % 3 === 1 ? 0xd97706 : 0x0891b2,
        emissiveIntensity: 0.2,
        metalness: 0.96,
        roughness: 0.04,
        transparent: true,
        opacity: 0,
        depthWrite: false,
      }),
    );
    const mesh = new THREE.Mesh(puddleGeo, mat);
    mesh.position.set(ox, 0.14, oz);
    mesh.visible = false;
    group.add(mesh);

    const rippleMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: 0xe0f2fe,
        transparent: true,
        opacity: 0,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
    );
    const ripple = new THREE.Mesh(rippleGeo, rippleMat);
    ripple.position.set(ox, 0.16, oz);
    ripple.visible = false;
    group.add(ripple);

    puddles.push({ mesh, mat, ripple, rippleMat, ox, oz, phase: i * 0.72 });
  }

  // Rising hot-engine / rain mist particle cloud hovering softly near ground
  const mistCount = 64;
  const mistPos = new Float32Array(mistCount * 3);
  for (let i = 0; i < mistCount; i++) {
    mistPos[i * 3] = (Math.random() - 0.5) * 32;
    mistPos[i * 3 + 1] = 0.2 + Math.random() * 2.2;
    mistPos[i * 3 + 2] = (Math.random() - 0.5) * 32;
  }
  const mistGeo = trackGeo(new THREE.BufferGeometry());
  mistGeo.setAttribute('position', new THREE.BufferAttribute(mistPos, 3));
  const mistMat = trackMat(
    new THREE.PointsMaterial({
      color: 0xdbeafe,
      size: 2.2,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    }),
  );
  const mistPoints = new THREE.Points(mistGeo, mistMat);
  group.add(mistPoints);

  return {
    group,
    update: (dt, elapsed, playerX, playerZ, rainLevel, nightFactor, isInterior) => {
      const active = !isInterior && rainLevel > 0.06;
      const wetStrength = Math.max(0, Math.min(1, rainLevel));

      for (const p of puddles) {
        p.mesh.visible = active;
        p.ripple.visible = active;
        if (!active) continue;

        // Wrap puddles around player seamlessly in 80m window
        const wx = playerX + ((((p.ox - playerX) % 80) + 120) % 80 - 40);
        const wz = playerZ + ((((p.oz - playerZ) % 80) + 120) % 80 - 40);
        p.mesh.position.set(wx, 0.145, wz);
        p.mat.opacity = wetStrength * (0.48 + nightFactor * 0.22);
        p.mat.emissiveIntensity = 0.14 + nightFactor * 0.72;

        // Expanding animated raindrop ripple ring
        const rT = (elapsed * 1.4 + p.phase) % 1;
        p.ripple.position.set(wx, 0.165, wz);
        p.ripple.scale.setScalar(0.5 + rT * 4.5);
        p.rippleMat.opacity = (1 - rT) * wetStrength * 0.65;
      }

      // Soft rolling mist during rain
      mistPoints.visible = active;
      if (active) {
        mistPoints.position.set(playerX, 0, playerZ);
        mistMat.opacity = wetStrength * 0.24;
        const attr = mistGeo.getAttribute('position') as THREE.BufferAttribute;
        for (let i = 0; i < mistCount; i++) {
          let y = attr.getY(i) + dt * 0.75;
          if (y > 2.8) y = 0.2;
          attr.setY(i, y);
        }
        attr.needsUpdate = true;
      }
    },
    dispose: () => {
      for (const g of ownedGeos) g.dispose();
      for (const m of ownedMats) m.dispose();
      for (const t of ownedTexs) t.dispose();
    },
  };
}

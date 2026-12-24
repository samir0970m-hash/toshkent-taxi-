import * as THREE from 'three';

export type UzbekTreeSpecies = 'terak' | 'tut' | 'orik' | 'olma' | 'buralgan' | 'tol';

export const UZBEK_TREE_SPECIES: UzbekTreeSpecies[] = [
  'terak',
  'tut',
  'orik',
  'olma',
  'buralgan',
  'tol',
];

const cachedLeafTex = new Map<UzbekTreeSpecies, THREE.CanvasTexture>();
let cachedBarkTex: THREE.CanvasTexture | null = null;

function getBarkTexture(): THREE.CanvasTexture {
  if (cachedBarkTex) return cachedBarkTex;
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#5c4632';
  ctx.fillRect(0, 0, c.width, c.height);
  for (let i = 0; i < 42; i++) {
    const x = (i * 19) % c.width;
    const w = 2 + (i % 4);
    ctx.fillStyle = i % 3 === 0 ? '#3e2d1e' : i % 3 === 1 ? '#705842' : '#4d3a29';
    ctx.fillRect(x, 0, w, c.height);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  cachedBarkTex = tex;
  return tex;
}

/**
 * Generates an alpha-cutout leafy branch texture with dozens of crisp individual leaves,
 * sunlit highlights, deep inner shadows, twigs, and species-specific Uzbek fruits.
 */
function getLeafClusterTexture(species: UzbekTreeSpecies): THREE.CanvasTexture {
  const existing = cachedLeafTex.get(species);
  if (existing) return existing;

  const size = 256;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  ctx.clearRect(0, 0, size, size);

  const palette =
    species === 'terak'
      ? ['#2f5a1e', '#40712a', '#538a38', '#68a147']
      : species === 'tut'
        ? ['#243b1b', '#335225', '#446830', '#547b3c']
        : species === 'orik'
          ? ['#345a21', '#48762e', '#5d8e39', '#73a64a']
          : species === 'olma'
            ? ['#27521e', '#386c2a', '#4d8739', '#639f49']
            : species === 'buralgan'
              ? ['#2f4f20', '#41692c', '#558239', '#689948']
              : ['#4b6231', '#627c40', '#799552', '#8fa965'];

  // Deterministic pseudo-random helper so foliage always renders cleanly
  let seed = species.length * 9173 + species.charCodeAt(0) * 131;
  const rnd = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  // Fine interior branching twigs
  ctx.strokeStyle = '#4a3525';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  for (let i = 0; i < 6; i++) {
    const ang = -Math.PI / 2 + (rnd() - 0.5) * 2.2;
    ctx.beginPath();
    ctx.moveTo(size * 0.5, size * 0.62);
    ctx.lineTo(size * 0.5 + Math.cos(ang) * (58 + rnd() * 38), size * 0.52 + Math.sin(ang) * (52 + rnd() * 44));
    ctx.stroke();
  }

  // Paint dense pointed individual leaves radiating into an airy organic sprig
  const leafCount = species === 'tol' ? 95 : species === 'terak' ? 115 : 130;
  for (let i = 0; i < leafCount; i++) {
    const ang = rnd() * Math.PI * 2;
    const rad = Math.pow(rnd(), 0.62) * (species === 'terak' ? 92 : 108);
    const lx = size * 0.5 + Math.cos(ang) * rad * (species === 'terak' ? 0.68 : 1.0);
    const ly = size * 0.5 + Math.sin(ang) * rad * (species === 'terak' ? 1.12 : 0.92);
    const rot = ang + (rnd() - 0.5) * 1.1;
    const lw = species === 'tol' ? 13 + rnd() * 9 : 11 + rnd() * 9;
    const lh = species === 'tol' ? 4.2 + rnd() * 2.5 : 6.2 + rnd() * 4.5;

    ctx.save();
    ctx.translate(lx, ly);
    ctx.rotate(rot);
    // Darker leaves inside, bright sunlit leaves toward upper edge
    const sunBias = (1 - ly / size) * 0.6 + rnd() * 0.4;
    const idx = Math.min(palette.length - 1, Math.floor(sunBias * palette.length));
    ctx.fillStyle = palette[idx];
    ctx.beginPath();
    ctx.moveTo(-lw, 0);
    ctx.quadraticCurveTo(0, -lh, lw, 0);
    ctx.quadraticCurveTo(0, lh, -lw, 0);
    ctx.fill();
    ctx.restore();
  }

  // Authentic Uzbek fruit clusters painted directly onto the leafy canopy cards!
  if (species === 'tut' || species === 'orik' || species === 'olma') {
    const fruitCount = species === 'tut' ? 18 : 14;
    const fruitColor =
      species === 'tut' ? '#2e0854' : species === 'orik' ? '#f59e0b' : '#dc2626';
    const hiColor =
      species === 'tut' ? '#6b21a8' : species === 'orik' ? '#fde68a' : '#fca5a5';
    const fRadius = species === 'tut' ? 4.8 : species === 'orik' ? 6.8 : 7.4;

    for (let i = 0; i < fruitCount; i++) {
      const ang = rnd() * Math.PI * 2;
      const rad = 26 + rnd() * 68;
      const fx = size * 0.5 + Math.cos(ang) * rad;
      const fy = size * 0.52 + Math.sin(ang) * rad * 0.85;
      ctx.fillStyle = fruitColor;
      ctx.beginPath();
      ctx.arc(fx, fy, fRadius, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = hiColor;
      ctx.beginPath();
      ctx.arc(fx - fRadius * 0.3, fy - fRadius * 0.3, fRadius * 0.32, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  cachedLeafTex.set(species, tex);
  return tex;
}

/**
 * Builds a high-detail multi-part Uzbek tree using procedural alpha-cutout leafy branch cards
 * and textured bark trunks (poplar, mulberry, apricot, apple, twisted ornamental, airy willow).
 */
export function buildUzbekTree(
  species: UzbekTreeSpecies,
  scale: number,
  trackGeo: <T extends THREE.BufferGeometry>(g: T) => T,
  trackMat: <T extends THREE.Material>(m: T) => T,
): { group: THREE.Group; crown: THREE.Group } {
  const root = new THREE.Group();
  const crown = new THREE.Group();

  const barkTint =
    species === 'terak'
      ? 0xb5a692
      : species === 'tut' || species === 'buralgan'
        ? 0x998068
        : species === 'tol'
          ? 0xa8957e
          : 0xa6896d;

  const barkMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: barkTint,
      map: getBarkTexture(),
      roughness: 0.94,
      metalness: 0.02,
    }),
  );

  const leafTex = getLeafClusterTexture(species);
  const leafCardMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: leafTex,
      alphaTest: 0.42,
      side: THREE.DoubleSide,
      roughness: 0.84,
      metalness: 0.0,
    }),
  );

  const cardGeo = trackGeo(new THREE.PlaneGeometry(1, 1));
  const addLeafCardCluster = (x: number, y: number, z: number, w: number, h: number) => {
    // Three intersecting angled foliage cards give rich 360-degree leafy depth with sky gaps!
    for (let k = 0; k < 3; k++) {
      const m = new THREE.Mesh(cardGeo, leafCardMat);
      m.position.set(x, y, z);
      m.scale.set(w, h, 1);
      m.rotation.set((k === 2 ? 0.52 : (k - 0.5) * 0.14), (k * Math.PI) / 3 + x * 0.5, (k === 1 ? 0.16 : -0.1));
      m.castShadow = true;
      m.receiveShadow = true;
      crown.add(m);
    }
  };

  // Grounded organic grass soil tuft
  const tuft = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.68, 0.94, 0.09, 12)),
    trackMat(new THREE.MeshStandardMaterial({ color: 0x456e35, roughness: 0.96 })),
  );
  tuft.position.y = 0.045;
  root.add(tuft);

  if (species === 'terak') {
    // Tall columnar Lombardy Poplar (iconic Uzbek avenue tree!)
    const trunk = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.11, 0.25, 8.2, 8)), barkMat);
    trunk.position.y = 4.1;
    trunk.castShadow = true;
    root.add(trunk);

    crown.position.y = 1.6;
    const tiers: Array<[number, number, number]> = [
      [0.9, 1.9, 2.3],
      [2.1, 2.35, 2.6],
      [3.4, 2.55, 2.8],
      [4.7, 2.35, 2.7],
      [5.9, 2.0, 2.45],
      [7.0, 1.5, 2.15],
      [7.9, 1.0, 1.7],
    ];
    tiers.forEach(([ty, w, h], i) => {
      addLeafCardCluster(Math.cos(i * 2.1) * 0.18, ty, Math.sin(i * 2.1) * 0.18, w, h);
    });
  } else if (species === 'buralgan') {
    // Twisted dual braided ornamental trunk + sculpted airy leafy canopy
    for (const offset of [0, Math.PI]) {
      const pts: THREE.Vector3[] = [];
      for (let i = 0; i <= 12; i++) {
        const t = i / 12;
        const angle = offset + t * Math.PI * 2.6;
        const r = 0.28 * Math.sin(t * Math.PI * 0.95) + 0.04;
        pts.push(new THREE.Vector3(Math.cos(angle) * r, t * 2.95, Math.sin(angle) * r));
      }
      const curve = new THREE.CatmullRomCurve3(pts);
      const strand = new THREE.Mesh(trackGeo(new THREE.TubeGeometry(curve, 20, 0.135, 8, false)), barkMat);
      strand.castShadow = true;
      root.add(strand);
    }

    crown.position.y = 2.6;
    addLeafCardCluster(0, 1.55, 0, 3.8, 3.1);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      addLeafCardCluster(Math.cos(a) * 1.15, 1.05 + (i % 2) * 0.45, Math.sin(a) * 1.15, 2.5, 2.2);
    }
    addLeafCardCluster(0, 2.35, 0, 2.6, 2.1);
  } else if (species === 'tol') {
    // Delicate airy slender willow/jiyda tree with feathery cards
    const trunk = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.11, 0.22, 2.6, 8)), barkMat);
    trunk.position.y = 1.3;
    trunk.castShadow = true;
    root.add(trunk);

    for (let b = 0; b < 5; b++) {
      const a = (b / 5) * Math.PI * 2 + 0.3;
      const limb = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.045, 0.09, 2.2, 6)), barkMat);
      limb.position.set(Math.cos(a) * 0.68, 2.9, Math.sin(a) * 0.68);
      limb.rotation.z = -Math.cos(a) * 0.68;
      limb.rotation.x = Math.sin(a) * 0.68;
      root.add(limb);
    }

    crown.position.y = 2.3;
    addLeafCardCluster(0, 1.85, 0, 3.8, 2.9);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      addLeafCardCluster(Math.cos(a) * 1.25, 1.15 + (i % 2) * 0.55, Math.sin(a) * 1.25, 2.6, 2.2);
    }
  } else {
    // Spreading branching fruit trees: tut (mulberry), orik (apricot), olma (apple)
    const trunkH = species === 'tut' ? 2.45 : 2.15;
    const trunkR = species === 'tut' ? 0.32 : 0.24;
    const trunk = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(trunkR * 0.68, trunkR * 1.18, trunkH, 8)), barkMat);
    trunk.position.y = trunkH / 2;
    trunk.rotation.z = species === 'tut' ? 0.07 : 0.025;
    trunk.castShadow = true;
    root.add(trunk);

    for (let b = 0; b < 5; b++) {
      const a = (b / 5) * Math.PI * 2 + 0.2;
      const branch = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.07, 0.14, 2.05, 6)), barkMat);
      branch.position.set(Math.cos(a) * 0.78, trunkH + 0.52, Math.sin(a) * 0.78);
      branch.rotation.z = -Math.cos(a) * 0.72;
      branch.rotation.x = Math.sin(a) * 0.72;
      branch.castShadow = true;
      root.add(branch);
    }

    crown.position.y = trunkH - 0.05;
    const spread = species === 'tut' ? 2.0 : 1.72;
    addLeafCardCluster(0, 1.75, 0, spread * 2.15, spread * 1.75);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + (species === 'orik' ? 0.4 : 0);
      const r = spread * 0.72;
      addLeafCardCluster(
        Math.cos(a) * r,
        1.15 + (i % 2) * 0.5,
        Math.sin(a) * r,
        spread * 1.55,
        spread * 1.32,
      );
    }
    addLeafCardCluster(0, 2.65, 0, spread * 1.48, spread * 1.25);
  }

  root.add(crown);
  root.scale.setScalar(scale);
  return { group: root, crown };
}

import * as THREE from 'three';
import {
  computeChunkLodStates,
  generateDistrictBuildings,
  generateDistrictRoads,
  TASHKENT_12_DISTRICTS,
  type OsmBuildingFootprint,
  type TashkentDistrictId,
  type TashkentDistrictSpec,
} from './tashkentDistrictsCatalog';

export interface TashkentDistrictsWorldHandle {
  group: THREE.Group;
  update: (
    dt: number,
    elapsed: number,
    playerX: number,
    playerZ: number,
    nightFactor: number,
  ) => { activeDistrictName: string; detailChunks: number; lodChunks: number };
  dispose: () => void;
}

function makeWindowFacadeTexture(
  baseHex: string,
  litColor: string,
  rows: number,
  cols: number,
  isGlass: boolean,
): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 256, 256);

    // Subtle concrete/stucco weathering bands
    for (let y = 0; y < 256; y += Math.max(8, Math.floor(256 / rows))) {
      ctx.fillStyle = isGlass ? 'rgba(15,23,42,0.35)' : 'rgba(15,23,42,0.08)';
      ctx.fillRect(0, y, 256, 2);
    }

    const cellW = 256 / cols;
    const cellH = 256 / rows;
    for (let r = 0; r < rows; r++) {
      for (let col = 0; col < cols; col++) {
        const hash = Math.sin(r * 13.7 + col * 29.3) * 43758.5453;
        const lit = hash - Math.floor(hash) > 0.58;
        ctx.fillStyle = lit ? litColor : isGlass ? '#0f2942' : '#1e293b';
        const px = col * cellW + cellW * 0.16;
        const py = r * cellH + cellH * 0.18;
        ctx.fillRect(px, py, cellW * 0.68, cellH * 0.62);

        // Balcony railing strip on alternating residential rows
        if (!isGlass && r % 2 === 0 && col % 2 === 0) {
          ctx.fillStyle = 'rgba(203,213,225,0.65)';
          ctx.fillRect(px - 1, py + cellH * 0.52, cellW * 0.72, 3);
        }
      }
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function makeAsphaltRoadTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#20262e';
    ctx.fillRect(0, 0, 256, 256);
    // Fine grain noise for realistic weathered asphalt
    for (let i = 0; i < 1600; i++) {
      const gx = (Math.sin(i * 19.3) * 0.5 + 0.5) * 256;
      const gy = (Math.cos(i * 37.1) * 0.5 + 0.5) * 256;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.045)' : 'rgba(0,0,0,0.09)';
      ctx.fillRect(gx, gy, 2, 2);
    }
    // Subtle cracks & tire wear tracks
    ctx.fillStyle = 'rgba(15,18,22,0.28)';
    ctx.fillRect(46, 0, 32, 256);
    ctx.fillRect(178, 0, 32, 256);
    // Center dashed lane markings
    ctx.fillStyle = '#facc15';
    for (let y = 12; y < 256; y += 52) {
      ctx.fillRect(125, y, 6, 28);
    }
    // Crisp white edge lines
    ctx.fillStyle = 'rgba(248,250,252,0.72)';
    ctx.fillRect(10, 0, 4, 256);
    ctx.fillRect(242, 0, 4, 256);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function makeDistrictSignTexture(title: string, sub: string, accent: string): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 128;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#09111f';
    ctx.fillRect(0, 0, 512, 128);
    ctx.strokeStyle = accent;
    ctx.lineWidth = 6;
    ctx.strokeRect(6, 6, 500, 116);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 42px sans-serif';
    ctx.fillText(title, 256, 62);
    ctx.fillStyle = accent;
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText(sub, 256, 98);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

interface DistrictChunkEntry {
  spec: TashkentDistrictSpec;
  root: THREE.Group;
  detailGroup: THREE.Group;
  lodGroup: THREE.Group;
  beaconLights: THREE.Mesh[];
  signalLights: Array<{ ewMat: THREE.MeshStandardMaterial; nsMat: THREE.MeshStandardMaterial }>;
  swayingTrees: THREE.Group[];
  builtDetail: boolean;
}

export function buildTashkentDistrictsWorld(): TashkentDistrictsWorldHandle {
  const group = new THREE.Group();
  group.name = 'tashkent_12_districts_world';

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
  const trackTex = <T extends THREE.Texture>(t: T): T => {
    ownedTexs.push(t);
    return t;
  };

  // Shared high-efficiency PBR textures & materials
  const asphaltTex = trackTex(makeAsphaltRoadTexture());
  const glassTex = trackTex(makeWindowFacadeTexture('#1e3a5f', '#7dd3fc', 12, 8, true));
  const panelTex = trackTex(makeWindowFacadeTexture('#e2e8f0', '#fde68a', 8, 6, false));
  const mahallaTex = trackTex(makeWindowFacadeTexture('#f5e6d3', '#fef08a', 3, 4, false));

  const groundGrassMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x3b6e4c, roughness: 0.92, metalness: 0.02 }),
  );
  const sidewalkMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xb8bfc7, roughness: 0.85, metalness: 0.04 }),
  );
  const asphaltMat = trackMat(
    new THREE.MeshStandardMaterial({ map: asphaltTex, roughness: 0.62, metalness: 0.14 }),
  );
  const glassMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: glassTex,
      emissiveMap: glassTex,
      emissive: 0x38bdf8,
      emissiveIntensity: 0.25,
      roughness: 0.14,
      metalness: 0.85,
    }),
  );
  const panelMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: panelTex,
      emissiveMap: panelTex,
      emissive: 0xfde68a,
      emissiveIntensity: 0.18,
      roughness: 0.72,
      metalness: 0.08,
    }),
  );
  const mahallaMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: mahallaTex,
      roughness: 0.8,
      metalness: 0.04,
    }),
  );
  const courtyardWallMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xd9c3a3, roughness: 0.88 }),
  );
  const doorMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x5b3a29, roughness: 0.65, metalness: 0.15 }),
  );
  const trunkMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x6b4f35, roughness: 0.92 }));
  const leafMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x2f855a, roughness: 0.78 }));
  const flowerMats = [
    trackMat(new THREE.MeshStandardMaterial({ color: 0xf43f5e, roughness: 0.6 })),
    trackMat(new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.6 })),
    trackMat(new THREE.MeshStandardMaterial({ color: 0xa855f7, roughness: 0.6 })),
  ];
  const lampPoleMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.75, roughness: 0.35 }));
  const lampGlowMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xfef3c7, emissive: 0xfbbf24, emissiveIntensity: 0.8 }),
  );
  const beaconMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xef4444, emissiveIntensity: 1.8 }),
  );

  // Shared geometries for instancing/reuse across all 12 districts
  const unitBoxGeo = trackGeo(new THREE.BoxGeometry(1, 1, 1));
  const treeTrunkGeo = trackGeo(new THREE.CylinderGeometry(0.28, 0.42, 4.2, 6));
  const treeCrownGeo = trackGeo(new THREE.DodecahedronGeometry(2.6, 0));
  const flowerGeo = trackGeo(new THREE.SphereGeometry(0.42, 6, 5));
  const beaconGeo = trackGeo(new THREE.SphereGeometry(1.1, 10, 10));

  // Build detailed building composite mesh from OSM contour
  const buildDetailedBuilding = (
    b: OsmBuildingFootprint,
    d: TashkentDistrictSpec,
    beacons: THREE.Mesh[],
  ): THREE.Group => {
    const bg = new THREE.Group();
    bg.position.set(b.dx, 0, b.dz);
    bg.rotation.y = b.rotY;

    if (b.kind === 'landmark') {
      if (d.id === 'yunusobod') {
        // Real Tashkent TV Tower silhouette (375m iconic tripod + observation deck + spire!)
        const shaft = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(2.6, 5.2, 82, 12)), glassMat);
        shaft.position.y = 41;
        bg.add(shaft);
        for (let l = 0; l < 3; l++) {
          const ang = (l / 3) * Math.PI * 2;
          const leg = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(1.2, 2.2, 46, 8)), lampPoleMat);
          leg.position.set(Math.cos(ang) * 9, 20, Math.sin(ang) * 9);
          leg.rotation.z = Math.cos(ang) * 0.36;
          leg.rotation.x = -Math.sin(ang) * 0.36;
          bg.add(leg);
        }
        const deck = new THREE.Mesh(
          trackGeo(new THREE.CylinderGeometry(10.5, 9.2, 8.5, 16)),
          trackMat(new THREE.MeshStandardMaterial({ color: 0xe0f2fe, emissive: 0x0ea5e9, emissiveIntensity: 0.4, metalness: 0.8, roughness: 0.15 })),
        );
        deck.position.y = 64;
        bg.add(deck);
        const spire = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.35, 1.4, 34, 8)), lampPoleMat);
        spire.position.y = 99;
        bg.add(spire);
        const topBeacon = new THREE.Mesh(beaconGeo, beaconMat);
        topBeacon.position.y = 117;
        bg.add(topBeacon);
        beacons.push(topBeacon);
      } else {
        const body = new THREE.Mesh(unitBoxGeo, glassMat);
        body.scale.set(b.width, b.height, b.depth);
        body.position.y = b.height / 2;
        bg.add(body);
        const crown = new THREE.Mesh(
          unitBoxGeo,
          trackMat(new THREE.MeshStandardMaterial({ color: d.accent, emissive: d.accent, emissiveIntensity: 0.8 })),
        );
        crown.scale.set(b.width + 1.4, 1.5, b.depth + 1.4);
        crown.position.y = b.height + 0.7;
        bg.add(crown);
        const signTex = trackTex(makeDistrictSignTexture(d.name.replace(' tumani', ''), d.landmarkName.slice(0, 32), d.accent));
        const signMat = trackMat(
          new THREE.MeshStandardMaterial({ map: signTex, emissiveMap: signTex, emissive: 0xffffff, emissiveIntensity: 0.45 }),
        );
        const sign = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(b.width * 0.9, 4.4, 0.5)), signMat);
        sign.position.set(0, b.height * 0.72, b.depth / 2 + 0.4);
        bg.add(sign);
        const topBeacon = new THREE.Mesh(beaconGeo, beaconMat);
        topBeacon.position.set(0, b.height + 2.4, 0);
        bg.add(topBeacon);
        beacons.push(topBeacon);
      }
      return bg;
    }

    if (b.kind === 'mahalla_house') {
      // Authentic Uzbek courtyard (hovli) with perimeter fence, pitched roof, and wooden darvoza gate
      const body = new THREE.Mesh(unitBoxGeo, mahallaMat);
      body.scale.set(b.width, b.height, b.depth * 0.65);
      body.position.set(0, b.height / 2, -b.depth * 0.16);
      bg.add(body);

      const roofMat = trackMat(new THREE.MeshStandardMaterial({ color: b.roofColor, roughness: 0.7 }));
      const roof = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(Math.max(b.width, b.depth * 0.65) * 0.72, 2.8, 4)), roofMat);
      roof.position.set(0, b.height + 1.35, -b.depth * 0.16);
      roof.rotation.y = Math.PI / 4;
      bg.add(roof);

      // Courtyard perimeter wall & gate
      const wallF = new THREE.Mesh(unitBoxGeo, courtyardWallMat);
      wallF.scale.set(b.width + 2.2, 2.1, 0.45);
      wallF.position.set(0, 1.05, b.depth * 0.48);
      bg.add(wallF);

      const gate = new THREE.Mesh(unitBoxGeo, doorMat);
      gate.scale.set(2.8, 2.3, 0.55);
      gate.position.set(0, 1.15, b.depth * 0.48);
      bg.add(gate);
      return bg;
    }

    // Multi-story glass tower or Soviet panel block with balconies, rooftop AC units & entrance door
    const mat = b.kind === 'glass_tower' ? glassMat : panelMat;
    const body = new THREE.Mesh(unitBoxGeo, mat);
    body.scale.set(b.width, b.height, b.depth);
    body.position.y = b.height / 2;
    body.castShadow = false;
    body.receiveShadow = true;
    bg.add(body);

    const roofTrim = new THREE.Mesh(unitBoxGeo, lampPoleMat);
    roofTrim.scale.set(b.width + 0.6, 0.85, b.depth + 0.6);
    roofTrim.position.y = b.height + 0.4;
    bg.add(roofTrim);

    // Rooftop HVAC / elevator penthouse
    const hvac = new THREE.Mesh(unitBoxGeo, sidewalkMat);
    hvac.scale.set(Math.max(2.6, b.width * 0.28), 2.4, Math.max(2.4, b.depth * 0.28));
    hvac.position.set(b.width * 0.15, b.height + 1.8, -b.depth * 0.1);
    bg.add(hvac);

    // Ground-floor entrance door & awning
    const door = new THREE.Mesh(unitBoxGeo, doorMat);
    door.scale.set(2.8, 3.0, 0.4);
    door.position.set(0, 1.5, b.depth / 2 + 0.18);
    bg.add(door);

    if (b.kind === 'glass_tower') {
      const topBeacon = new THREE.Mesh(beaconGeo, beaconMat);
      topBeacon.scale.setScalar(0.55);
      topBeacon.position.set(b.width * 0.35, b.height + 1.8, b.depth * 0.35);
      bg.add(topBeacon);
      beacons.push(topBeacon);
    }

    return bg;
  };

  // Lazy-populate high-detail chunk when player drives within detailRadius
  const populateDetailChunk = (entry: DistrictChunkEntry) => {
    if (entry.builtDetail) return;
    entry.builtDetail = true;
    const d = entry.spec;

    // District ground turf base
    const base = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(d.radius * 2.02, 0.18, d.radius * 2.02)),
      groundGrassMat,
    );
    base.position.y = -0.1;
    base.receiveShadow = true;
    entry.detailGroup.add(base);

    // OSM-inspired road network with raised sidewalks & curbs
    const roads = generateDistrictRoads(d);
    for (const seg of roads) {
      const len = Math.hypot(seg.dx2 - seg.dx1, seg.dz2 - seg.dz1);
      const angle = Math.atan2(seg.dx2 - seg.dx1, seg.dz2 - seg.dz1);
      const mx = (seg.dx1 + seg.dx2) / 2;
      const mz = (seg.dz1 + seg.dz2) / 2;

      const sidewalk = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(seg.width + 5.2, 0.16, len + 2)),
        sidewalkMat,
      );
      sidewalk.position.set(mx, 0.0, mz);
      sidewalk.rotation.y = angle;
      entry.detailGroup.add(sidewalk);

      const road = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(seg.width, 0.14, len)), asphaltMat);
      road.position.set(mx, 0.06, mz);
      road.rotation.y = angle;
      entry.detailGroup.add(road);
    }

    // Central intersection animated traffic lights with black housing & recessed lenses
    const ewMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x22c55e, emissive: 0x22c55e, emissiveIntensity: 1.6 }));
    const nsMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xef4444, emissiveIntensity: 1.6 }));
    const housingMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.45, metalness: 0.6 }));
    const pole = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.14, 0.19, 6.2, 8)), lampPoleMat);
    pole.position.set(11, 3.1, 11);
    const arm = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.8, 0.14, 0.14)), lampPoleMat);
    arm.position.set(9.7, 5.9, 11);
    const boxNS = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.62, 1.48, 0.42)), housingMat);
    boxNS.position.set(8.6, 5.45, 11);
    const sigNS = new THREE.Mesh(trackGeo(new THREE.CircleGeometry(0.21, 14)), nsMat);
    sigNS.position.set(8.6, 5.75, 11.22);
    const sigNSBack = new THREE.Mesh(trackGeo(new THREE.CircleGeometry(0.21, 14)), nsMat);
    sigNSBack.rotation.y = Math.PI;
    sigNSBack.position.set(8.6, 5.75, 10.78);
    const boxEW = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.42, 1.48, 0.62)), housingMat);
    boxEW.position.set(11, 5.45, 11);
    const sigEW = new THREE.Mesh(trackGeo(new THREE.CircleGeometry(0.21, 14)), ewMat);
    sigEW.rotation.y = -Math.PI / 2;
    sigEW.position.set(10.78, 5.15, 11);
    const sigEWBack = new THREE.Mesh(trackGeo(new THREE.CircleGeometry(0.21, 14)), ewMat);
    sigEWBack.rotation.y = Math.PI / 2;
    sigEWBack.position.set(11.22, 5.15, 11);
    entry.detailGroup.add(pole, arm, boxNS, sigNS, sigNSBack, boxEW, sigEW, sigEWBack);
    entry.signalLights.push({ ewMat, nsMat });

    // Streetlamps along primary avenues
    for (let p = -d.radius * 0.72; p <= d.radius * 0.72; p += 52) {
      if (Math.abs(p) < 20) continue;
      for (const [lx, lz] of [
        [p, 11.5],
        [p, -11.5],
      ]) {
        const lp = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.12, 0.18, 7.2, 5)), lampPoleMat);
        lp.position.set(lx, 3.6, lz);
        entry.detailGroup.add(lp);
        const bulb = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.1, 0.3, 0.7)), lampGlowMat);
        bulb.position.set(lx, 7.2, lz);
        entry.detailGroup.add(bulb);
      }
    }

    // Swaying trees & colorful flowerbeds lining boulevards
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * Math.PI * 2;
      const dist = d.radius * (0.34 + (i % 3) * 0.2);
      const tx = Math.cos(a) * dist;
      const tz = Math.sin(a) * dist;
      if (Math.abs(tx) < 16 || Math.abs(tz) < 16) continue;
      const tg = new THREE.Group();
      tg.position.set(tx, 0, tz);
      const tr = new THREE.Mesh(treeTrunkGeo, trunkMat);
      tr.position.y = 2.1;
      const cr = new THREE.Mesh(treeCrownGeo, leafMat);
      cr.position.y = 5.4;
      tg.add(tr, cr);
      entry.detailGroup.add(tg);
      entry.swayingTrees.push(tg);

      const fl = new THREE.Mesh(flowerGeo, flowerMats[i % flowerMats.length]);
      fl.position.set(tx + 1.8, 0.4, tz + 1.4);
      entry.detailGroup.add(fl);
    }

    // Detailed OSM-derived buildings
    const bldgs = generateDistrictBuildings(d);
    for (const b of bldgs) {
      entry.detailGroup.add(buildDetailedBuilding(b, d, entry.beaconLights));
    }
  };

  // Create lightweight LOD silhouette proxy for every district (visible at long distance for high FPS!)
  const chunks: Map<TashkentDistrictId, DistrictChunkEntry> = new Map();
  for (const d of TASHKENT_12_DISTRICTS) {
    const root = new THREE.Group();
    root.name = `district_chunk_${d.id}`;
    root.position.set(d.centerX, 0, d.centerZ);

    const detailGroup = new THREE.Group();
    detailGroup.visible = false;

    const lodGroup = new THREE.Group();
    const lodPad = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(d.radius * 1.9, 0.3, d.radius * 1.9)),
      trackMat(new THREE.MeshStandardMaterial({ color: 0x3f4c59, roughness: 0.9 })),
    );
    lodPad.position.y = -0.15;
    lodGroup.add(lodPad);

    const lodAccentMat = trackMat(
      new THREE.MeshStandardMaterial({ color: d.accent, roughness: 0.55, metalness: 0.25 }),
    );
    const lodBldgMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.7 }));
    // Compact 5-tower horizon skyline silhouette for LOD
    const silhouettes = [
      { x: 0, z: 0, w: 28, h: d.id === 'yunusobod' ? 105 : 46, d: 28, mat: lodAccentMat },
      { x: -65, z: -55, w: 34, h: 28, d: 28, mat: lodBldgMat },
      { x: 65, z: -55, w: 32, h: 32, d: 28, mat: lodBldgMat },
      { x: -60, z: 60, w: 30, h: 22, d: 30, mat: lodBldgMat },
      { x: 60, z: 60, w: 30, h: 26, d: 30, mat: lodBldgMat },
    ];
    for (const s of silhouettes) {
      const m = new THREE.Mesh(unitBoxGeo, s.mat);
      m.scale.set(s.w, s.h, s.d);
      m.position.set(s.x, s.h / 2, s.z);
      lodGroup.add(m);
    }

    root.add(detailGroup, lodGroup);
    group.add(root);

    chunks.set(d.id, {
      spec: d,
      root,
      detailGroup,
      lodGroup,
      beaconLights: [],
      signalLights: [],
      swayingTrees: [],
      builtDetail: false,
    });
  }

  let lastStreamCheck = -10;
  let activeDistrictName = 'Markaz';
  let detailChunks = 0;
  let lodChunks = 0;

  return {
    group,
    update: (_dt, elapsed, playerX, playerZ, nightFactor) => {
      // Throttle chunk streaming checks (~4x/sec) for silky-smooth FPS on mobile & desktop
      if (elapsed - lastStreamCheck > 0.25) {
        lastStreamCheck = elapsed;
        const states = computeChunkLodStates(playerX, playerZ, 940, 2600);
        detailChunks = 0;
        lodChunks = 0;
        let nearestD = Infinity;
        for (const st of states) {
          const entry = chunks.get(st.id);
          if (!entry) continue;
          if (st.distance < nearestD) {
            nearestD = st.distance;
            activeDistrictName = entry.spec.name;
          }
          if (st.mode === 'detail') {
            populateDetailChunk(entry);
            entry.detailGroup.visible = true;
            entry.lodGroup.visible = false;
            detailChunks++;
          } else if (st.mode === 'lod') {
            entry.detailGroup.visible = false;
            entry.lodGroup.visible = true;
            lodChunks++;
          } else {
            entry.detailGroup.visible = false;
            entry.lodGroup.visible = false;
          }
        }
      }

      // Dynamic night window & streetlight glow
      glassMat.emissiveIntensity = 0.14 + nightFactor * 0.72;
      panelMat.emissiveIntensity = 0.08 + nightFactor * 0.56;
      lampGlowMat.emissiveIntensity = 0.45 + nightFactor * 1.45;
      const blinkOn = Math.sin(elapsed * 4.0) > 0.2;
      beaconMat.emissiveIntensity = blinkOn ? 2.4 : 0.3;

      // Animate traffic lights & wind-swaying trees inside loaded detail chunks only
      const phaseEW = Math.floor(elapsed / 8) % 2 === 0;
      for (const entry of chunks.values()) {
        if (!entry.detailGroup.visible) continue;
        for (const s of entry.signalLights) {
          s.ewMat.color.setHex(phaseEW ? 0x22c55e : 0xef4444);
          s.ewMat.emissive.setHex(phaseEW ? 0x22c55e : 0xef4444);
          s.nsMat.color.setHex(phaseEW ? 0xef4444 : 0x22c55e);
          s.nsMat.emissive.setHex(phaseEW ? 0xef4444 : 0x22c55e);
        }
        for (let i = 0; i < entry.swayingTrees.length; i++) {
          entry.swayingTrees[i].rotation.z = Math.sin(elapsed * 1.5 + i * 0.9) * 0.04;
        }
      }

      return { activeDistrictName, detailChunks, lodChunks };
    },
    dispose: () => {
      for (const g of ownedGeos) g.dispose();
      for (const m of ownedMats) m.dispose();
      for (const t of ownedTexs) t.dispose();
    },
  };
}

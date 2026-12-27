import * as THREE from 'three';
import type { ProceduralTextureSet } from './textures';
import type { HouseId } from './types';

export type VillaStyle = 'modern_villa' | 'uzbek_mansion' | 'glass_residence';

const HOUSE_STYLE_MAP: Record<HouseId, VillaStyle> = {
  chilonzor: 'modern_villa',
  yunusobod: 'uzbek_mansion',
  mirzoulugbek: 'modern_villa',
  samarqand_darvoza_hovli: 'uzbek_mansion',
  fargona: 'uzbek_mansion',
  tashkentcity: 'glass_residence',
  qibray: 'modern_villa',
  xalqaro_biznes_loft: 'glass_residence',
  nest_one_penthouse: 'glass_residence',
  hilton_villa: 'modern_villa',
  park_cottage: 'modern_villa',
  park_villa: 'glass_residence',
  madrid_casa: 'uzbek_mansion',
  barcelona_villa: 'modern_villa',
  dubai_marina_penthouse: 'glass_residence',
  palm_jumeirah_villa: 'modern_villa',
};

const POOL_HOUSES = new Set<HouseId>([
  'qibray',
  'hilton_villa',
  'tashkentcity',
  'nest_one_penthouse',
  'park_villa',
  'barcelona_villa',
  'dubai_marina_penthouse',
  'palm_jumeirah_villa',
]);

export interface BuiltVilla {
  group: THREE.Group;
  ownedMarker: THREE.Group;
  windowMat: THREE.MeshStandardMaterial;
  ledMat: THREE.MeshStandardMaterial;
}

export function buildLuxuryVilla(
  houseId: HouseId,
  wallColor: number,
  roofColor: number,
  scale: number,
  textures: ProceduralTextureSet,
  trackGeo: <T extends THREE.BufferGeometry>(g: T) => T,
  trackMat: <T extends THREE.Material>(m: T) => T,
): BuiltVilla {
  const style = HOUSE_STYLE_MAP[houseId] ?? 'modern_villa';
  const hasPool = POOL_HOUSES.has(houseId);
  const g = new THREE.Group();

  // Rich PBR materials with bump & clearcoat/roughness contrast
  const stuccoMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: textures.villaStucco,
      color: wallColor,
      roughness: 0.72,
      metalness: 0.04,
    }),
  );
  const marbleMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: textures.villaMarble,
      color: 0xffffff,
      roughness: 0.42,
      metalness: 0.08,
    }),
  );
  const brickMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: textures.villaBrick,
      bumpMap: textures.brickBump,
      bumpScale: 0.06,
      roughness: 0.84,
      metalness: 0.03,
    }),
  );
  const woodMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: textures.villaWood,
      roughness: 0.62,
      metalness: 0.06,
    }),
  );
  const darkSteelMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      roughness: 0.34,
      metalness: 0.72,
    }),
  );
  const roofTileMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: textures.roofTile,
      color: roofColor,
      roughness: 0.56,
      metalness: 0.14,
    }),
  );
  const glassRailMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xbae6fd,
      transparent: true,
      opacity: 0.42,
      roughness: 0.08,
      metalness: 0.15,
    }),
  );
  const windowMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: textures.villaWindow,
      color: 0xdbeafe,
      emissive: 0xffc864,
      emissiveIntensity: 0.16,
      roughness: 0.14,
      metalness: 0.55,
    }),
  );
  const ledMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfff3c4,
      emissive: 0xfbbf24,
      emissiveIntensity: 0.38,
      roughness: 0.25,
    }),
  );
  const garageDoorMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x334155,
      roughness: 0.48,
      metalness: 0.42,
    }),
  );
  const lawnMat = trackMat(
    new THREE.MeshStandardMaterial({ map: textures.grass, color: 0x86efac, roughness: 0.9 }),
  );
  const pavingMat = trackMat(
    new THREE.MeshStandardMaterial({ map: textures.sidewalk, color: 0xd6d3cb, roughness: 0.8 }),
  );

  // Helper to place recessed framed window cleanly
  const addWindow = (parent: THREE.Object3D, w: number, h: number, x: number, y: number, z: number, ry = 0) => {
    const wg = new THREE.Group();
    wg.position.set(x, y, z);
    wg.rotation.y = ry;
    const frame = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w + 0.18, h + 0.18, 0.14)), darkSteelMat);
    const glass = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w, h, 0.18)), windowMat);
    const sill = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w + 0.32, 0.1, 0.32)), marbleMat);
    sill.position.set(0, -h / 2 - 0.08, 0.08);
    wg.add(frame, glass, sill);
    parent.add(wg);
  };

  // Helper for manicured courtyard cypress tree
  const addCypress = (x: number, z: number, h: number) => {
    const trunk = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.11, 0.15, h * 0.28, 7)), woodMat);
    trunk.position.set(x, h * 0.14, z);
    const foliage = new THREE.Mesh(
      trackGeo(new THREE.ConeGeometry(0.55 * scale, h * 0.85, 8)),
      trackMat(new THREE.MeshStandardMaterial({ color: 0x1e5c31, roughness: 0.86 })),
    );
    foliage.position.set(x, h * 0.56, z);
    foliage.castShadow = true;
    g.add(trunk, foliage);
  };

  // Landscaped estate plot (paving driveway + lush green lawn perimeter)
  const plotW = 14.5 * scale;
  const plotD = 13.0 * scale;
  const lawnBase = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(plotW, 0.12, plotD)), lawnMat);
  lawnBase.position.y = 0.06;
  lawnBase.receiveShadow = true;
  g.add(lawnBase);

  const terrace = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(10.6 * scale, 0.18, 8.6 * scale)),
    pavingMat,
  );
  terrace.position.set(0, 0.1, -0.6 * scale);
  terrace.receiveShadow = true;
  g.add(terrace);

  const driveway = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(4.2 * scale, 0.16, 4.4 * scale)),
    pavingMat,
  );
  driveway.position.set(4.1 * scale, 0.09, 4.1 * scale);
  driveway.receiveShadow = true;
  g.add(driveway);

  // Ornamental stone & iron courtyard perimeter fence + double gate + lantern pillars
  const fenceZ = plotD / 2 - 0.35 * scale;
  const pillarGeo = trackGeo(new THREE.BoxGeometry(0.68 * scale, 2.05 * scale, 0.68 * scale));
  const capGeo = trackGeo(new THREE.BoxGeometry(0.84 * scale, 0.16 * scale, 0.84 * scale));
  const lanternGeo = trackGeo(new THREE.BoxGeometry(0.28 * scale, 0.32 * scale, 0.28 * scale));
  const addPillar = (px: number, pz: number) => {
    const p = new THREE.Mesh(pillarGeo, marbleMat);
    p.position.set(px, 1.02 * scale, pz);
    p.castShadow = true;
    const cap = new THREE.Mesh(capGeo, darkSteelMat);
    cap.position.set(px, 2.12 * scale, pz);
    const lantern = new THREE.Mesh(lanternGeo, ledMat);
    lantern.position.set(px, 2.34 * scale, pz);
    g.add(p, cap, lantern);
  };

  for (const fx of [-6.9, -2.2, 1.9, 6.9]) {
    addPillar(fx * scale, fenceZ);
  }
  const fenceLowL = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(4.4 * scale, 0.9 * scale, 0.32 * scale)), marbleMat);
  fenceLowL.position.set(-4.55 * scale, 0.48 * scale, fenceZ);
  const fenceTopL = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(4.3 * scale, 0.65 * scale, 0.1 * scale)), darkSteelMat);
  fenceTopL.position.set(-4.55 * scale, 1.28 * scale, fenceZ);
  const fenceLowR = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(4.7 * scale, 0.9 * scale, 0.32 * scale)), marbleMat);
  fenceLowR.position.set(4.4 * scale, 0.48 * scale, fenceZ);
  const fenceTopR = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(4.6 * scale, 0.65 * scale, 0.1 * scale)), darkSteelMat);
  fenceTopR.position.set(4.4 * scale, 1.28 * scale, fenceZ);
  g.add(fenceLowL, fenceTopL, fenceLowR, fenceTopR);

  // Side low garden walls
  for (const sx of [-1, 1]) {
    const sideWall = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.32 * scale, 1.55 * scale, plotD - 0.8 * scale)), marbleMat);
    sideWall.position.set(sx * (plotW / 2 - 0.28 * scale), 0.78 * scale, -0.2 * scale);
    sideWall.castShadow = true;
    g.add(sideWall);
  }

  // Wrought-iron double entrance gate
  for (const side of [-1, 1]) {
    const gateLeaf = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(1.78 * scale, 1.78 * scale, 0.12 * scale)),
      darkSteelMat,
    );
    gateLeaf.position.set(-0.15 * scale + side * 0.92 * scale, 0.98 * scale, fenceZ - 0.05 * scale);
    const goldStrip = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(1.4 * scale, 0.08 * scale, 0.16 * scale)),
      ledMat,
    );
    goldStrip.position.set(-0.15 * scale + side * 0.92 * scale, 1.48 * scale, fenceZ - 0.05 * scale);
    g.add(gateLeaf, goldStrip);
  }

  // Luxury Courtyard Swimming Pool (for top villas)
  if (hasPool) {
    const poolFrame = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.8 * scale, 0.26, 2.5 * scale)), marbleMat);
    poolFrame.position.set(-4.3 * scale, 0.16, 3.8 * scale);
    const poolWater = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(3.3 * scale, 0.22, 2.0 * scale)),
      trackMat(
        new THREE.MeshStandardMaterial({
          color: 0x06b6d4,
          emissive: 0x0284c7,
          emissiveIntensity: 0.35,
          roughness: 0.12,
          metalness: 0.3,
        }),
      ),
    );
    poolWater.position.set(-4.3 * scale, 0.19, 3.8 * scale);
    g.add(poolFrame, poolWater);
  } else {
    // Manicured garden flower bed
    const flowerBed = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(3.2 * scale, 0.22, 1.8 * scale)),
      trackMat(new THREE.MeshStandardMaterial({ color: 0x166534, roughness: 0.9 })),
    );
    flowerBed.position.set(-4.4 * scale, 0.18, 3.9 * scale);
    g.add(flowerBed);
    for (let i = 0; i < 4; i++) {
      const bloom = new THREE.Mesh(
        trackGeo(new THREE.SphereGeometry(0.28 * scale, 8, 8)),
        trackMat(new THREE.MeshStandardMaterial({ color: i % 2 === 0 ? 0xf43f5e : 0xfacc15, roughness: 0.7 })),
      );
      bloom.position.set((-5.3 + i * 0.62) * scale, 0.42 * scale, 3.9 * scale);
      g.add(bloom);
    }
  }

  let topY = 7.4 * scale;

  if (style === 'modern_villa') {
    // Stone plinth foundation
    const plinth = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(9.6 * scale, 0.42 * scale, 6.8 * scale)), brickMat);
    plinth.position.set(-0.4 * scale, 0.32 * scale, -1.2 * scale);
    g.add(plinth);

    // Ground floor main living volume (travertine marble)
    const gfH = 3.2 * scale;
    const gf = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(7.2 * scale, gfH, 6.2 * scale)), marbleMat);
    gf.position.set(-1.5 * scale, 0.48 * scale + gfH / 2, -1.2 * scale);
    gf.castShadow = true;
    gf.receiveShadow = true;
    g.add(gf);

    // Cedar wood accent entrance recess
    const woodPanel = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.6 * scale, gfH - 0.1 * scale, 0.28 * scale)), woodMat);
    woodPanel.position.set(-1.5 * scale, 0.48 * scale + gfH / 2, 1.9 * scale);
    g.add(woodPanel);

    // Grand entrance door + steps
    const frontDoor = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.4 * scale, 2.55 * scale, 0.2 * scale)), darkSteelMat);
    frontDoor.position.set(-1.5 * scale, 1.72 * scale, 2.02 * scale);
    const doorLed = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.55 * scale, 0.1 * scale, 0.38 * scale)), ledMat);
    doorLed.position.set(-1.5 * scale, 3.05 * scale, 2.08 * scale);
    g.add(frontDoor, doorLed);

    // Attached Modern Garage on right
    const garH = 2.85 * scale;
    const garage = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.8 * scale, garH, 5.4 * scale)), stuccoMat);
    garage.position.set(3.8 * scale, 0.32 * scale + garH / 2, -0.8 * scale);
    garage.castShadow = true;
    const garDoor = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.1 * scale, 2.2 * scale, 0.18 * scale)), garageDoorMat);
    garDoor.position.set(3.8 * scale, 1.38 * scale, 1.92 * scale);
    const garLed = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.9 * scale, 0.12 * scale, 0.28 * scale)), ledMat);
    garLed.position.set(3.8 * scale, garH + 0.26 * scale, 1.94 * scale);
    g.add(garage, garDoor, garLed);

    // Cantilevered 2nd Floor overhanging terrace & garage
    const f2H = 3.0 * scale;
    const f2 = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(9.4 * scale, f2H, 5.6 * scale)), stuccoMat);
    f2.position.set(0.3 * scale, 0.48 * scale + gfH + f2H / 2, -1.6 * scale);
    f2.castShadow = true;
    g.add(f2);

    // Dark steel fascia roof slab + warm LED soffit strip!
    const slabMid = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(10.0 * scale, 0.34 * scale, 7.2 * scale)), darkSteelMat);
    slabMid.position.set(0.2 * scale, 0.48 * scale + gfH + 0.08 * scale, -0.9 * scale);
    const slabTop = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(10.4 * scale, 0.42 * scale, 7.0 * scale)), darkSteelMat);
    slabTop.position.set(0.3 * scale, 0.48 * scale + gfH + f2H + 0.16 * scale, -1.0 * scale);
    const ledTop = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(9.9 * scale, 0.12 * scale, 0.24 * scale)), ledMat);
    ledTop.position.set(0.3 * scale, 0.48 * scale + gfH + f2H - 0.08 * scale, 2.38 * scale);
    const ledMid = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(9.5 * scale, 0.12 * scale, 0.22 * scale)), ledMat);
    ledMid.position.set(0.2 * scale, 0.48 * scale + gfH - 0.1 * scale, 2.6 * scale);
    g.add(slabMid, slabTop, ledTop, ledMid);

    // Glass balcony railing over garage / cantilevered terrace
    const railFront = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(9.6 * scale, 0.95 * scale, 0.08 * scale)), glassRailMat);
    railFront.position.set(0.2 * scale, 0.48 * scale + gfH + 0.72 * scale, 2.6 * scale);
    const railCap = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(9.7 * scale, 0.08 * scale, 0.14 * scale)), darkSteelMat);
    railCap.position.set(0.2 * scale, 0.48 * scale + gfH + 1.2 * scale, 2.6 * scale);
    g.add(railFront, railCap);

    // Wood slat pergola accent on rooftop edge
    for (let i = 0; i < 6; i++) {
      const slat = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.18 * scale, 0.18 * scale, 2.8 * scale)), woodMat);
      slat.position.set((-3.2 + i * 0.78) * scale, 0.48 * scale + gfH + f2H + 0.48 * scale, 0.7 * scale);
      g.add(slat);
    }

    // Large panoramic framed windows
    addWindow(g, 2.0 * scale, 2.2 * scale, -3.7 * scale, 1.9 * scale, 1.92 * scale);
    addWindow(g, 2.0 * scale, 2.2 * scale, 0.7 * scale, 1.9 * scale, 1.92 * scale);
    addWindow(g, 2.8 * scale, 2.1 * scale, -2.5 * scale, 5.1 * scale, 1.22 * scale);
    addWindow(g, 2.8 * scale, 2.1 * scale, 2.3 * scale, 5.1 * scale, 1.22 * scale);
    // Side windows for 360-degree realism
    addWindow(g, 2.2 * scale, 1.8 * scale, -5.12 * scale, 2.0 * scale, -1.2 * scale, -Math.PI / 2);
    addWindow(g, 2.4 * scale, 1.8 * scale, -4.42 * scale, 5.1 * scale, -1.6 * scale, -Math.PI / 2);
    topY = 7.4 * scale;
  } else if (style === 'uzbek_mansion') {
    // Classic grand Tashkent 2-story courtyard mansion with brick base, arched columns & clay tile hipped roof!
    const plinth = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(10.0 * scale, 0.65 * scale, 7.2 * scale)), brickMat);
    plinth.position.set(0, 0.36 * scale, -1.1 * scale);
    g.add(plinth);

    const gfH = 3.4 * scale;
    const gf = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(9.4 * scale, gfH, 6.4 * scale)), marbleMat);
    gf.position.set(0, 0.65 * scale + gfH / 2, -1.2 * scale);
    gf.castShadow = true;
    gf.receiveShadow = true;
    g.add(gf);

    // Ornate carved front porch (Ayvon) with 4 classic columns
    const porchFloor = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(6.2 * scale, 0.45 * scale, 2.2 * scale)), marbleMat);
    porchFloor.position.set(-0.6 * scale, 0.25 * scale, 2.6 * scale);
    g.add(porchFloor);
    for (const cx of [-3.3, -1.5, 0.3, 2.1]) {
      const col = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.18 * scale, 0.24 * scale, gfH, 10)), marbleMat);
      col.position.set(cx * scale, 0.48 * scale + gfH / 2, 3.35 * scale);
      col.castShadow = true;
      const cap = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.55 * scale, 0.2 * scale, 0.55 * scale)), darkSteelMat);
      cap.position.set(cx * scale, 0.48 * scale + gfH, 3.35 * scale);
      g.add(col, cap);
    }

    // 2nd Floor body + classic horizontal cornice trim
    const f2H = 3.1 * scale;
    const cornice = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(10.0 * scale, 0.36 * scale, 7.6 * scale)), marbleMat);
    cornice.position.set(0, 0.65 * scale + gfH + 0.08 * scale, -0.8 * scale);
    const f2 = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(8.6 * scale, f2H, 5.8 * scale)), stuccoMat);
    f2.position.set(0, 0.65 * scale + gfH + f2H / 2, -1.2 * scale);
    f2.castShadow = true;
    g.add(cornice, f2);

    // Central raised balcony over ayvon
    const balSlab = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(5.6 * scale, 0.28 * scale, 2.2 * scale)), marbleMat);
    balSlab.position.set(-0.6 * scale, 0.65 * scale + gfH + 0.1 * scale, 2.6 * scale);
    const balRail = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(5.5 * scale, 0.85 * scale, 0.14 * scale)), darkSteelMat);
    balRail.position.set(-0.6 * scale, 0.65 * scale + gfH + 0.65 * scale, 3.58 * scale);
    const ledUnder = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(5.6 * scale, 0.1 * scale, 0.18 * scale)), ledMat);
    ledUnder.position.set(-0.6 * scale, 0.65 * scale + gfH - 0.1 * scale, 3.55 * scale);
    g.add(balSlab, balRail, ledUnder);

    // Multi-tiered pitched tiled roof + central dome-cupola dormer!
    const roofBase = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(7.2 * scale, 2.4 * scale, 4)), roofTileMat);
    roofBase.rotation.y = Math.PI / 4;
    roofBase.scale.set(1.18, 1, 0.85);
    roofBase.position.set(0, 0.65 * scale + gfH + f2H + 1.15 * scale, -1.2 * scale);
    roofBase.castShadow = true;
    const roofEaveLed = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(9.1 * scale, 0.1 * scale, 6.2 * scale)), ledMat);
    roofEaveLed.position.set(0, 0.65 * scale + gfH + f2H + 0.04 * scale, -1.2 * scale);
    g.add(roofBase, roofEaveLed);

    // Chimney & carved wooden double entrance door
    const chimney = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.85 * scale, 1.9 * scale, 0.85 * scale)), brickMat);
    chimney.position.set(-3.1 * scale, 0.65 * scale + gfH + f2H + 1.9 * scale, -2.2 * scale);
    const mainDoor = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.7 * scale, 2.7 * scale, 0.22 * scale)), woodMat);
    mainDoor.position.set(-0.6 * scale, 1.9 * scale, 2.02 * scale);
    g.add(chimney, mainDoor);

    // Garage wing on right side
    const garDoor = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.3 * scale, 2.25 * scale, 0.2 * scale)), garageDoorMat);
    garDoor.position.set(3.2 * scale, 1.68 * scale, 2.02 * scale);
    g.add(garDoor);

    addWindow(g, 1.6 * scale, 2.0 * scale, -3.1 * scale, 2.25 * scale, 2.02 * scale);
    addWindow(g, 1.6 * scale, 1.9 * scale, -2.8 * scale, 5.55 * scale, 1.72 * scale);
    addWindow(g, 1.8 * scale, 1.9 * scale, -0.3 * scale, 5.55 * scale, 1.72 * scale);
    addWindow(g, 1.6 * scale, 1.9 * scale, 2.6 * scale, 5.55 * scale, 1.72 * scale);
    addWindow(g, 1.8 * scale, 1.7 * scale, -4.72 * scale, 2.25 * scale, -1.2 * scale, -Math.PI / 2);
    addWindow(g, 1.8 * scale, 1.7 * scale, 4.72 * scale, 2.25 * scale, -1.2 * scale, Math.PI / 2);
    topY = 9.5 * scale;
  } else {
    // Sleek 3-story contemporary Tashkent City Glass Residence / Loft
    const base = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(9.2 * scale, 3.1 * scale, 6.4 * scale)), darkSteelMat);
    base.position.set(0, 1.65 * scale, -1.1 * scale);
    base.castShadow = true;
    g.add(base);

    const f2 = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(9.6 * scale, 2.9 * scale, 6.0 * scale)), marbleMat);
    f2.position.set(-0.3 * scale, 4.65 * scale, -1.2 * scale);
    f2.castShadow = true;
    g.add(f2);

    const f3 = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(6.8 * scale, 2.8 * scale, 5.2 * scale)), woodMat);
    f3.position.set(0.9 * scale, 7.5 * scale, -1.4 * scale);
    f3.castShadow = true;
    g.add(f3);

    // Double-height panoramic curtain windows & glowing horizontal LED bands
    addWindow(g, 3.6 * scale, 2.25 * scale, -2.0 * scale, 1.65 * scale, 2.12 * scale);
    addWindow(g, 3.8 * scale, 2.15 * scale, -2.4 * scale, 4.65 * scale, 1.82 * scale);
    addWindow(g, 3.6 * scale, 2.15 * scale, 2.0 * scale, 4.65 * scale, 1.82 * scale);
    addWindow(g, 4.8 * scale, 2.05 * scale, 0.9 * scale, 7.5 * scale, 1.22 * scale);

    // Attached garage door + glowing perimeter LEDs
    const garDoor = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.2 * scale, 2.2 * scale, 0.18 * scale)), garageDoorMat);
    garDoor.position.set(2.4 * scale, 1.2 * scale, 2.12 * scale);
    g.add(garDoor);

    for (const [ly, lx, lw, lz] of [
      [3.22, -0.1, 9.8, 2.05],
      [6.12, 0.2, 9.8, 1.88],
      [8.92, 0.9, 7.0, 1.28],
    ]) {
      const strip = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(lw * scale, 0.14 * scale, 0.24 * scale)), ledMat);
      strip.position.set(lx * scale, ly * scale, lz * scale);
      g.add(strip);
    }

    // Rooftop glass deck railing
    const deckRail = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.6 * scale, 0.9 * scale, 0.08 * scale)), glassRailMat);
    deckRail.position.set(-3.7 * scale, 6.55 * scale, 1.8 * scale);
    g.add(deckRail);
    topY = 9.4 * scale;
  }

  // Courtyard cypress trees framing the entrance
  addCypress(-5.8 * scale, 2.6 * scale, 4.4 * scale);
  addCypress(6.0 * scale, 2.4 * scale, 4.0 * scale);
  addCypress(-5.8 * scale, -4.4 * scale, 4.8 * scale);

  // Owned house flag + golden rotating crest
  const ownedMarker = new THREE.Group();
  const pole = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.08, 0.08, 4.4, 8)),
    trackMat(new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.85, roughness: 0.2 })),
  );
  pole.position.set(4.5 * scale, topY + 0.6, 1.6 * scale);
  const flag = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(2.3, 1.15)),
    trackMat(new THREE.MeshBasicMaterial({ map: textures.uzFlag, side: THREE.DoubleSide })),
  );
  flag.position.set(4.5 * scale + 1.15, topY + 2.0, 1.6 * scale);
  const crest = new THREE.Mesh(
    trackGeo(new THREE.OctahedronGeometry(0.95, 0)),
    trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xfacc15,
        emissive: 0xf59e0b,
        emissiveIntensity: 0.85,
        roughness: 0.18,
        metalness: 0.85,
      }),
    ),
  );
  crest.position.set(0, topY + 2.8, -0.8 * scale);
  crest.name = 'houseCrest';
  ownedMarker.add(pole, flag, crest);
  ownedMarker.visible = false;
  g.add(ownedMarker);

  return { group: g, ownedMarker, windowMat, ledMat };
}

/**
 * Upgraded neighborhood 2-story villa/cottage replacing plain boxes across Toshkent & Farg‘ona.
 */
export function buildNeighborhoodVilla(
  x: number,
  z: number,
  w: number,
  d: number,
  h: number,
  wallMat: THREE.Material,
  trimMat: THREE.Material,
  roofMat: THREE.Material,
  windowMat: THREE.Material,
  darkMat: THREE.Material,
  lawnMat: THREE.Material,
  woodMat: THREE.Material,
  ledMat: THREE.Material,
  trackGeo: <T extends THREE.BufferGeometry>(g: T) => T,
  hasTwoStories: boolean,
  isOldCity: boolean,
): THREE.Group {
  const g = new THREE.Group();
  g.position.set(x, 0, z);

  // Courtyard lawn + stone curb wall
  const lawn = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w + 6.5, 0.14, d + 6.5)), lawnMat);
  lawn.position.y = 0.07;
  g.add(lawn);

  // Stone plinth foundation
  const plinth = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w + 0.5, 0.55, d + 0.5)), trimMat);
  plinth.position.y = 0.35;
  g.add(plinth);

  // Main ground-floor architectural block
  const gfH = hasTwoStories ? h * 0.56 : h;
  const gf = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w, gfH, d)), wallMat);
  gf.position.y = 0.55 + gfH / 2;
  gf.castShadow = true;
  g.add(gf);

  // Front framed entrance door + small columns + awning
  const door = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(Math.min(2.0, w * 0.18), Math.min(2.8, gfH * 0.6), 0.2)), woodMat);
  door.position.set(0, 0.55 + Math.min(1.4, gfH * 0.3), d / 2 + 0.08);
  const porchAwning = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(Math.min(4.2, w * 0.42), 0.28, 1.9)), darkMat);
  porchAwning.position.set(0, 0.55 + Math.min(2.9, gfH * 0.65), d / 2 + 0.85);
  g.add(door, porchAwning);

  // Warm illuminated windows across front & back
  const winW = Math.min(2.0, w * 0.17);
  const winH = Math.min(1.65, gfH * 0.34);
  const winY = 0.55 + gfH * 0.52;
  for (const sx of [-1, 1]) {
    const wf = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(winW, winH, 0.18)), windowMat);
    wf.position.set(sx * w * 0.3, winY, d / 2 + 0.08);
    const wb = wf.clone();
    wb.position.z = -d / 2 - 0.08;
    g.add(wf, wb);
  }

  let roofY = 0.55 + gfH;
  let topW = w;
  let topD = d;

  if (hasTwoStories) {
    // Stepped 2nd floor + cantilevered balcony + LED strip!
    const f2H = h * 0.44;
    topW = w * 0.86;
    topD = d * 0.82;
    const belt = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w + 0.7, 0.32, d + 0.7)), trimMat);
    belt.position.y = 0.55 + gfH;
    const f2 = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(topW, f2H, topD)), wallMat);
    f2.position.set(0, 0.55 + gfH + f2H / 2, -d * 0.06);
    const rail = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w * 0.72, 0.75, 0.12)), darkMat);
    rail.position.set(0, 0.55 + gfH + 0.52, d / 2 + 0.12);
    const led = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w + 0.2, 0.12, 0.18)), ledMat);
    led.position.set(0, 0.55 + gfH - 0.12, d / 2 + 0.35);
    g.add(belt, f2, rail, led);

    // 2nd floor glowing windows
    for (const sx of [-0.26, 0, 0.26]) {
      const w2 = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(winW * 0.88, winH * 0.86, 0.18)), windowMat);
      w2.position.set(sx * topW, 0.55 + gfH + f2H * 0.52, -d * 0.06 + topD / 2 + 0.08);
      g.add(w2);
    }
    roofY = 0.55 + gfH + f2H;
  }

  // Either modern flat parapet roof with pergola OR pitched tiled hipped roof + chimney!
  if (!isOldCity && hasTwoStories) {
    const cap = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(topW + 1.0, 0.55, topD + 1.0)), darkMat);
    cap.position.set(0, roofY + 0.28, -d * 0.06);
    g.add(cap);
  } else {
    const roofH = 2.4;
    const roofGeo = trackGeo(new THREE.ConeGeometry(0.78, roofH, 4));
    roofGeo.rotateY(Math.PI / 4);
    const roof = new THREE.Mesh(roofGeo, roofMat);
    roof.scale.set(topW * 1.08, 1, topD * 1.08);
    roof.position.set(0, roofY + roofH / 2 - 0.08, hasTwoStories ? -d * 0.06 : 0);
    g.add(roof);
  }

  // Front low yard fence with side gate posts
  const fz = d / 2 + 2.8;
  for (const sx of [-1, 1]) {
    const seg = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w * 0.34, 1.05, 0.28)), trimMat);
    seg.position.set(sx * w * 0.33, 0.55, fz);
    g.add(seg);
  }

  return g;
}

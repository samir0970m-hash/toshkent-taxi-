export type TashkentDistrictId =
  | 'yunusobod'
  | 'olmazor'
  | 'mirzo_ulugbek'
  | 'shayxontohur'
  | 'uchtepa'
  | 'yashnobod'
  | 'mirobod'
  | 'yakkasaroy'
  | 'bektemir'
  | 'chilonzor'
  | 'sergeli'
  | 'yangihayot';

export type BuildingArchKind = 'glass_tower' | 'panel_block' | 'mahalla_house' | 'landmark';

export interface OsmRoadSegment {
  name: string;
  dx1: number;
  dz1: number;
  dx2: number;
  dz2: number;
  width: number;
  kind: 'primary' | 'secondary' | 'residential';
}

export interface OsmBuildingFootprint {
  id: string;
  dx: number;
  dz: number;
  width: number;
  depth: number;
  height: number;
  rotY: number;
  kind: BuildingArchKind;
  levels: number;
  wallColor: number;
  roofColor: number;
  hasCourtyard?: boolean;
  label?: string;
}

export interface TashkentDistrictSpec {
  id: TashkentDistrictId;
  name: string;
  landmarkName: string;
  description: string;
  lat: number;
  lon: number;
  centerX: number;
  centerZ: number;
  radius: number;
  accent: string;
  majorRoads: string[];
  density: 'high' | 'medium' | 'mahalla';
}

export interface ChunkLodState {
  id: TashkentDistrictId;
  distance: number;
  mode: 'detail' | 'lod' | 'culled';
}

export const TASHKENT_ORIGIN_GEO = {
  lat: 41.3111,
  lon: 69.2797,
  label: 'Amir Temur maydoni',
};

/**
 * Projects real geographic latitude/longitude to local game coordinates (meters relative to Amir Temur).
 */
export function latLonToWorld(lat: number, lon: number, scale = 0.085): { x: number; z: number } {
  const metersPerDegLat = 111_320;
  const metersPerDegLon = 111_320 * Math.cos((TASHKENT_ORIGIN_GEO.lat * Math.PI) / 180);
  const dx = (lon - TASHKENT_ORIGIN_GEO.lon) * metersPerDegLon * scale;
  const dz = -(lat - TASHKENT_ORIGIN_GEO.lat) * metersPerDegLat * scale;
  return { x: Math.round(dx * 10) / 10 || 0, z: Math.round(dz * 10) / 10 || 0 };
}

/**
 * All 12 real administrative districts (tumanlar) of Tashkent City with real GPS coordinates
 * positioned non-destructively around the existing downtown & intercity corridors.
 */
export const TASHKENT_12_DISTRICTS: TashkentDistrictSpec[] = [
  {
    id: 'yunusobod',
    name: 'Yunusobod tumani',
    landmarkName: 'Toshkent Teleminorasi (375m) & Mega Planet',
    description: 'Shimoliy poytaxt: Teleminora, Shahriston metro, Yunusobod dahalari va bog‘lar.',
    lat: 41.3672,
    lon: 69.2896,
    centerX: 0,
    centerZ: -960,
    radius: 250,
    accent: '#38bdf8',
    majorRoads: ['Amir Temur shoh ko‘chasi', 'Ahmad Donish ko‘chasi', 'Yunusota ko‘chasi'],
    density: 'high',
  },
  {
    id: 'olmazor',
    name: 'Olmazor tumani',
    landmarkName: 'Hazrati Imom & Talabalar shaharchasi',
    description: 'Shimoli-g‘arb: Beruniy, Qoraqamish, tarixiy mahallalar va universitetlar.',
    lat: 41.3536,
    lon: 69.2089,
    centerX: -610,
    centerZ: -940,
    radius: 240,
    accent: '#10b981',
    majorRoads: ['Beruniy shoh ko‘chasi', 'Qoraqamish ko‘chasi', 'Farobiy ko‘chasi'],
    density: 'mahalla',
  },
  {
    id: 'mirzo_ulugbek',
    name: 'Mirzo Ulug‘bek tumani',
    landmarkName: 'Buyuk Ipak Yo‘li & Ecobozor',
    description: 'Shimoli-sharq: Zamonaviy turar-joy majmualari, Botanika bog‘i va Parkent yo‘li.',
    lat: 41.3374,
    lon: 69.349,
    centerX: 620,
    centerZ: -940,
    radius: 240,
    accent: '#f59e0b',
    majorRoads: ['Buyuk Ipak Yo‘li', 'Mirzo Ulug‘bek shoh ko‘chasi', 'Temur Malik ko‘chasi'],
    density: 'high',
  },
  {
    id: 'shayxontohur',
    name: 'Shayxontohur tumani',
    landmarkName: 'Chorsu Bozori & Tashkent City',
    description: 'Tarixiy g‘arbiy markaz: eski mahalla hovlilari va zamonaviy osmono‘parlar.',
    lat: 41.3208,
    lon: 69.2428,
    centerX: -800,
    centerZ: -420,
    radius: 190,
    accent: '#06b6d4',
    majorRoads: ['Alisher Navoiy shoh ko‘chasi', 'Furqat ko‘chasi', 'Labzak ko‘chasi'],
    density: 'high',
  },
  {
    id: 'uchtepa',
    name: 'Uchtepa tumani',
    landmarkName: 'Farhod bozori & O‘rikzor',
    description: 'G‘arbiy tuman: ko‘p qavatli panel uylar, yashil hovlilar va keng shoh ko‘chalar.',
    lat: 41.2882,
    lon: 69.167,
    centerX: -810,
    centerZ: 360,
    radius: 185,
    accent: '#a855f7',
    majorRoads: ['Lutfiy ko‘chasi', 'Farhod ko‘chasi', 'Katta Halqa Yo‘li'],
    density: 'medium',
  },
  {
    id: 'yashnobod',
    name: 'Yashnobod tumani',
    landmarkName: 'Texnopark & Aviasozlar',
    description: 'Sharqiy tuman: Ohangaron shossesi, Parkent bozori va yangi dahalar.',
    lat: 41.2981,
    lon: 69.3547,
    centerX: 1000,
    centerZ: -500,
    radius: 230,
    accent: '#22c55e',
    majorRoads: ['Ohangaron shossesi', 'Parkent ko‘chasi', 'Maxtumquli ko‘chasi'],
    density: 'medium',
  },
  {
    id: 'mirobod',
    name: 'Mirobod tumani',
    landmarkName: 'Shimoliy Vokzal & Oybek',
    description: 'Markaziy-janub: elchixonalar, zamonaviy ofislar va daraxtli xiyobonlar.',
    lat: 41.2932,
    lon: 69.2869,
    centerX: 480,
    centerZ: 740,
    radius: 180,
    accent: '#eab308',
    majorRoads: ['Afrosiyob ko‘chasi', 'Farg‘ona yo‘li', 'Turkiston ko‘chasi'],
    density: 'high',
  },
  {
    id: 'yakkasaroy',
    name: 'Yakkasaroy tumani',
    landmarkName: 'Bobur bog‘i & Grand Mir',
    description: 'Janubi-g‘arbiy markaz: Shota Rustaveli xiyoboni va qulay mahallalar.',
    lat: 41.2825,
    lon: 69.2571,
    centerX: -440,
    centerZ: 740,
    radius: 180,
    accent: '#ec4899',
    majorRoads: ['Shota Rustaveli ko‘chasi', 'Bobur ko‘chasi', 'Nukus ko‘chasi'],
    density: 'medium',
  },
  {
    id: 'bektemir',
    name: 'Bektemir tumani',
    landmarkName: 'Qo‘yliq & Compass Mall',
    description: 'Janubi-sharq: Chirchiq daryosi bo‘yi, THAY chorrahasi va savdo markazlari.',
    lat: 41.2248,
    lon: 69.3352,
    centerX: 1000,
    centerZ: 460,
    radius: 220,
    accent: '#14b8a6',
    majorRoads: ['Toshkent Halqa Yo‘li', 'Husayn Boyqaro ko‘chasi', 'Bektemir shossesi'],
    density: 'mahalla',
  },
  {
    id: 'chilonzor',
    name: 'Chilonzor tumani',
    landmarkName: 'Bunyodkor stadioni & Qatortol',
    description: 'Janubi-g‘arb: Toshkentning eng yirik turar-joy va savdo dahalari.',
    lat: 41.2756,
    lon: 69.2044,
    centerX: -720,
    centerZ: 1180,
    radius: 235,
    accent: '#f97316',
    majorRoads: ['Bunyodkor shoh ko‘chasi', 'Chilonzor ko‘chasi', 'Qatortol ko‘chasi'],
    density: 'high',
  },
  {
    id: 'sergeli',
    name: 'Sergeli tumani',
    landmarkName: 'Yangi Sergeli & Avto bozor',
    description: 'Janubiy tuman: metro liniyasi, yangi ko‘p qavatli uylar va keng ko‘chalar.',
    lat: 41.2216,
    lon: 69.2179,
    centerX: -180,
    centerZ: 1780,
    radius: 225,
    accent: '#6366f1',
    majorRoads: ['Yangi Sergeli yo‘li', 'Toshkent Halqa Yo‘li', 'Qipchoq ko‘chasi'],
    density: 'medium',
  },
  {
    id: 'yangihayot',
    name: 'Yangihayot tumani',
    landmarkName: 'Index Savdo Markazi & Sputnik',
    description: 'Janubiy yangi tuman: zamonaviy binolar, yashil parklar va keng xiyobonlar.',
    lat: 41.2015,
    lon: 69.2228,
    centerX: 460,
    centerZ: 1780,
    radius: 215,
    accent: '#f43f5e',
    majorRoads: ['Yangihayot shoh ko‘chasi', 'Sputnik yo‘li', 'Choshtepa ko‘chasi'],
    density: 'mahalla',
  },
];

function seededNoise(seed: number): number {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

/**
 * Generates deterministic OSM-inspired road network for a district chunk relative to its center.
 */
export function generateDistrictRoads(d: TashkentDistrictSpec): OsmRoadSegment[] {
  const r = d.radius;
  const segs: OsmRoadSegment[] = [
    { name: d.majorRoads[0], dx1: -r * 0.94, dz1: 0, dx2: r * 0.94, dz2: 0, width: 16, kind: 'primary' },
    { name: d.majorRoads[1], dx1: 0, dz1: -r * 0.94, dx2: 0, dz2: r * 0.94, width: 16, kind: 'primary' },
    { name: d.majorRoads[2], dx1: -r * 0.72, dz1: -r * 0.5, dx2: r * 0.72, dz2: -r * 0.5, width: 10, kind: 'secondary' },
    { name: `${d.name} ichki ko‘chasi`, dx1: -r * 0.72, dz1: r * 0.5, dx2: r * 0.72, dz2: r * 0.5, width: 10, kind: 'secondary' },
    { name: 'Mahalla yo‘li G‘arb', dx1: -r * 0.5, dz1: -r * 0.72, dx2: -r * 0.5, dz2: r * 0.72, width: 8, kind: 'residential' },
    { name: 'Mahalla yo‘li Sharq', dx1: r * 0.5, dz1: -r * 0.72, dx2: r * 0.5, dz2: r * 0.72, width: 8, kind: 'residential' },
  ];
  return segs;
}

/**
 * Generates varied 3D building contours (glass towers, panel blocks, mahalla courtyard houses,
 * and one signature landmark) aligned strictly inside district blocks off the roads.
 */
export function generateDistrictBuildings(d: TashkentDistrictSpec): OsmBuildingFootprint[] {
  const list: OsmBuildingFootprint[] = [];
  const seedBase = d.name.charCodeAt(0) * 17 + d.centerX * 0.1 + d.centerZ * 0.13;
  const wallPalette = [0xf1f5f9, 0xe2e8f0, 0xfef3c7, 0xede9fe, 0xdbeafe, 0xf5e6d3, 0xe7f5ee];
  const roofPalette = [0x475569, 0x64748b, 0xb85233, 0x0f766e, 0x1e3a8a, 0x7c2d12];

  // Signature district landmark positioned near NE plaza quadrant
  list.push({
    id: `${d.id}_landmark`,
    dx: d.radius * 0.25,
    dz: -d.radius * 0.25,
    width: d.id === 'yunusobod' ? 16 : 26,
    depth: d.id === 'yunusobod' ? 16 : 22,
    height: d.id === 'yunusobod' ? 112 : d.id === 'chilonzor' ? 46 : d.id === 'shayxontohur' ? 68 : 42,
    rotY: 0,
    kind: 'landmark',
    levels: d.id === 'yunusobod' ? 28 : 12,
    wallColor: 0xe0f2fe,
    roofColor: 0x0284c7,
    label: d.landmarkName,
  });

  // 4 Quadrant city blocks inside the district grid
  const blockCenters: Array<[number, number]> = [
    [-d.radius * 0.26, -d.radius * 0.26],
    [-d.radius * 0.26, d.radius * 0.26],
    [d.radius * 0.26, d.radius * 0.26],
    [-d.radius * 0.72, -d.radius * 0.24],
    [d.radius * 0.72, -d.radius * 0.24],
    [-d.radius * 0.72, d.radius * 0.24],
    [d.radius * 0.72, d.radius * 0.24],
  ];

  let bIdx = 0;
  for (const [bx, bz] of blockCenters) {
    const count = d.density === 'high' ? 4 : d.density === 'medium' ? 3 : 4;
    for (let i = 0; i < count; i++) {
      const n1 = seededNoise(seedBase + bIdx * 3.1);
      const n2 = seededNoise(seedBase + bIdx * 7.7);
      const n3 = seededNoise(seedBase + bIdx * 11.3);
      const ox = (i % 2 === 0 ? -1 : 1) * (16 + n1 * 10);
      const oz = (i < 2 ? -1 : 1) * (15 + n2 * 10);

      let kind: BuildingArchKind = 'panel_block';
      if (d.density === 'mahalla' && n3 > 0.28) kind = 'mahalla_house';
      else if (d.density === 'high' && n3 > 0.62) kind = 'glass_tower';
      else if (n3 < 0.24) kind = 'mahalla_house';

      const levels =
        kind === 'glass_tower'
          ? 14 + Math.floor(n1 * 14)
          : kind === 'panel_block'
            ? 5 + Math.floor(n2 * 9)
            : 1 + Math.floor(n3 * 2);

      const height = kind === 'mahalla_house' ? levels * 3.4 + 1.4 : levels * 3.2;
      const width = kind === 'mahalla_house' ? 11 + n1 * 5 : 15 + n1 * 12;
      const depth = kind === 'mahalla_house' ? 10 + n2 * 5 : 13 + n2 * 10;

      list.push({
        id: `${d.id}_b_${bIdx}`,
        dx: bx + ox,
        dz: bz + oz,
        width,
        depth,
        height,
        rotY: kind === 'mahalla_house' ? Math.floor(n1 * 4) * (Math.PI / 2) : n3 > 0.5 ? 0 : Math.PI / 2,
        kind,
        levels,
        wallColor: wallPalette[Math.floor(n1 * wallPalette.length)],
        roofColor: roofPalette[Math.floor(n2 * roofPalette.length)],
        hasCourtyard: kind === 'mahalla_house',
      });
      bIdx++;
    }
  }

  return list;
}

/**
 * Finds the nearest of the 12 real Tashkent districts to a given world coordinate.
 */
export function findNearestTashkentDistrict(x: number, z: number): {
  district: TashkentDistrictSpec;
  distance: number;
} {
  let best = TASHKENT_12_DISTRICTS[0];
  let bestDist = Infinity;
  for (const d of TASHKENT_12_DISTRICTS) {
    const dist = Math.hypot(x - d.centerX, z - d.centerZ);
    if (dist < bestDist) {
      bestDist = dist;
      best = d;
    }
  }
  return { district: best, distance: bestDist };
}

/**
 * Pure chunk-streaming & LOD decision function shared by the 3D engine and unit tests.
 */
export function computeChunkLodStates(
  playerX: number,
  playerZ: number,
  detailRadius = 920,
  lodRadius = 2400,
): ChunkLodState[] {
  return TASHKENT_12_DISTRICTS.map((d) => {
    const dist = Math.hypot(playerX - d.centerX, playerZ - d.centerZ);
    const mode: ChunkLodState['mode'] = dist <= detailRadius ? 'detail' : dist <= lodRadius ? 'lod' : 'culled';
    return { id: d.id, distance: Math.round(dist), mode };
  });
}

/**
 * Optional live OpenStreetMap Overpass API metadata check for real street counts near a district.
 * Safely falls back to the bundled geographic dataset when offline or rate-limited.
 */
export async function fetchLiveOsmDistrictSummary(
  district: TashkentDistrictSpec,
  timeoutMs = 3500,
): Promise<{ source: 'overpass' | 'bundled'; roadCount: number; buildingCount: number }> {
  const controller = new AbortController();
  const timer = globalThis.setTimeout(() => controller.abort(), timeoutMs);
  try {
    const q = `[out:json][timeout:4];(way["highway"](around:350,${district.lat},${district.lon});way["building"](around:350,${district.lat},${district.lon}););out ids;`;
    const resp = await fetch(`https://overpass-api.de/api/interpreter?data=${encodeURIComponent(q)}`, {
      signal: controller.signal,
    });
    if (!resp.ok) throw new Error('overpass_http');
    const json = (await resp.json()) as { elements?: Array<{ tags?: Record<string, string> }> };
    const els = json.elements ?? [];
    if (els.length === 0) throw new Error('empty');
    let roads = 0;
    let bldgs = 0;
    for (const el of els) {
      if (el.tags?.highway) roads++;
      if (el.tags?.building) bldgs++;
    }
    return {
      source: 'overpass',
      roadCount: roads || Math.round(els.length * 0.25),
      buildingCount: bldgs || Math.round(els.length * 0.75),
    };
  } catch {
    return {
      source: 'bundled',
      roadCount: generateDistrictRoads(district).length,
      buildingCount: generateDistrictBuildings(district).length,
    };
  } finally {
    globalThis.clearTimeout(timer);
  }
}

export type DubaiDistrictId =
  | 'downtown'
  | 'dubai_mall'
  | 'business_bay'
  | 'difc_future'
  | 'jbr_marina'
  | 'jumeirah_burj_al_arab'
  | 'dubai_frame_zabeel'
  | 'palm_jumeirah'
  | 'deira_old_dubai'
  | 'al_fahidi_creek'
  | 'city_walk'
  | 'dubai_hills'
  | 'emirates_hills'
  | 'arabian_ranches';

export interface DubaiDistrictSpec {
  id: DubaiDistrictId;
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
  buildingSummary: string;
  spawnHeading: number;
  style: 'skyscraper' | 'coastal' | 'heritage' | 'villa_suburb' | 'mixed_urban';
  estimatedBlocks: number;
}

export interface DubaiBuildingSpec {
  dx: number;
  dz: number;
  w: number;
  d: number;
  h: number;
  kind: 'glass_tower' | 'residential_dom' | 'villa_uy' | 'mall' | 'hotel' | 'heritage_windtower';
  colorHex: number;
  trimHex: number;
  hasBalconies?: boolean;
  hasPool?: boolean;
  hasHelipad?: boolean;
}

export interface DubaiRoadSegment {
  dx1: number;
  dz1: number;
  dx2: number;
  dz2: number;
  width: number;
  kind: 'arterial' | 'collector' | 'residential';
}

export interface OsmDubaiBuildingFootprint {
  dx: number;
  dz: number;
  w: number;
  d: number;
  h: number;
  rotY: number;
  kind: 'tower' | 'apartment' | 'villa';
}

export interface OsmDubaiRoadSegment {
  dx1: number;
  dz1: number;
  dx2: number;
  dz2: number;
  width: number;
}

export interface LiveOsmDubaiData {
  source: 'overpass' | 'dense_bundled';
  districtId: DubaiDistrictId;
  buildings: OsmDubaiBuildingFootprint[];
  roads: OsmDubaiRoadSegment[];
  rawBuildingCount: number;
  rawRoadCount: number;
}

/**
 * Full real-map geographic bounds of the ultra-dense 14-district Dubai metropolis in world space.
 * Positioned safely clear of Bektemir (z<=680), Yangihayot (x<=675), Ispaniya (x<=520),
 * and America Metropolis (x>=1680).
 */
export const DUBAI_EXPANDED_BOUNDS = {
  minX: 740,
  maxX: 1560,
  minZ: 880,
  maxZ: 2560,
};

/**
 * 14 real geographic Dubai districts & communities with accurate GPS coordinates (lat/lon)
 * arranged in a continuous zero-gap drivable metropolis.
 */
export const DUBAI_8_DISTRICTS: DubaiDistrictSpec[] = [
  {
    id: 'downtown',
    name: 'Downtown Dubai',
    landmarkName: 'Burj Khalifa & Dancing Fountain',
    description: 'Dunyoning eng baland minorasi, raqsga tushuvchi favvora, osmonko‘prik va Sheikh Zayed shoh ko‘chasi.',
    lat: 25.1972,
    lon: 55.2744,
    centerX: 1080,
    centerZ: 1150,
    radius: 210,
    accent: '#22d3ee',
    majorRoads: ['Sheikh Zayed Road', 'Mohammed Bin Rashid Blvd', 'Al Asayel St'],
    buildingSummary: 'Burj Khalifa, osmono‘parlar, 60+ domlar',
    spawnHeading: Math.PI,
    style: 'skyscraper',
    estimatedBlocks: 68,
  },
  {
    id: 'dubai_mall',
    name: 'Dubai Mall & Souk',
    landmarkName: 'The Dubai Mall & Grand Atrium',
    description: 'Ulkan savdo majmuasi, LED ekranli fasadlar, shisha gumbaz va lyuks mehmonxonalar.',
    lat: 25.1985,
    lon: 55.2796,
    centerX: 1365,
    centerZ: 1150,
    radius: 145,
    accent: '#facc15',
    majorRoads: ['Financial Center Road', 'Fashion Avenue', 'Downtown Blvd'],
    buildingSummary: 'Savdo markazi, butiklar, 64+ bino',
    spawnHeading: -Math.PI / 2,
    style: 'mixed_urban',
    estimatedBlocks: 64,
  },
  {
    id: 'deira_old_dubai',
    name: 'Deira & Gold Souk',
    landmarkName: 'Gold Souk & Deira Clocktower',
    description: 'Eski Dubay savdo mavzesi, oltin bozor ko‘chalari, zich ko‘p qavatli uylar va do‘konlar.',
    lat: 25.2715,
    lon: 55.3075,
    centerX: 895,
    centerZ: 1295,
    radius: 125,
    accent: '#fb923c',
    majorRoads: ['Al Ras Street', 'Baniyas Road', 'Al Maktoum Rd'],
    buildingSummary: 'Eski bozorlar, 76+ zich uylar va do‘konlar',
    spawnHeading: 0,
    style: 'heritage',
    estimatedBlocks: 76,
  },
  {
    id: 'al_fahidi_creek',
    name: 'Al Fahidi & Creek',
    landmarkName: 'Bur Dubai Wind Towers (Barjeel)',
    description: 'Tarixiy qum rangli shamol minorali (barjeel) uylar, tor mahalla ko‘chalari va hovlilar.',
    lat: 25.2636,
    lon: 55.2972,
    centerX: 1385,
    centerZ: 1330,
    radius: 125,
    accent: '#d97706',
    majorRoads: ['Al Fahidi Street', 'Al Seef Creek Rd'],
    buildingSummary: '72+ tarixiy shamol minorali uylar',
    spawnHeading: Math.PI / 2,
    style: 'heritage',
    estimatedBlocks: 72,
  },
  {
    id: 'business_bay',
    name: 'Business Bay & Kanal',
    landmarkName: 'Dubai Water Canal & Yachts',
    description: 'Turkuaz kanal ustidagi kamar ko‘prik, suzayotgan yaxtalar va zich shisha domlar.',
    lat: 25.1856,
    lon: 55.2636,
    centerX: 900,
    centerZ: 1520,
    radius: 145,
    accent: '#38bdf8',
    majorRoads: ['Al Abraj Street', 'Marasi Drive', 'Bay Avenue'],
    buildingSummary: '78+ shisha ofis va turar-joy domlari',
    spawnHeading: Math.PI,
    style: 'skyscraper',
    estimatedBlocks: 78,
  },
  {
    id: 'difc_future',
    name: 'DIFC & Future Museum',
    landmarkName: 'Kelajak Muzeyi & Gate Building',
    description: 'Kumush halqa shaklidagi mashhur Kelajak Muzeyi, moliyaviy osmono‘parlar va metro bekati.',
    lat: 25.2194,
    lon: 55.2816,
    centerX: 1345,
    centerZ: 1520,
    radius: 145,
    accent: '#a78bfa',
    majorRoads: ['Sheikh Zayed Road (E11)', 'Al Mustaqbal Street'],
    buildingSummary: 'Kelajak Muzeyi, 70+ minora va domlar',
    spawnHeading: Math.PI,
    style: 'skyscraper',
    estimatedBlocks: 70,
  },
  {
    id: 'jbr_marina',
    name: 'Dubai Marina & JBR',
    landmarkName: 'Ain Dubai Charxpalagi & Twisted Tower',
    description: 'Aylanuvchi ulkan Ain Dubai charxpalagi, qirg‘oq bo‘yidagi baland domlar va sayilgoh.',
    lat: 25.0789,
    lon: 55.1337,
    centerX: 1120,
    centerZ: 1650,
    radius: 140,
    accent: '#f472b6',
    majorRoads: ['The Walk JBR', 'Al Marsa Street', 'King Salman Blvd'],
    buildingSummary: 'Ain Dubai, 80+ Marina domlari',
    spawnHeading: 0,
    style: 'coastal',
    estimatedBlocks: 80,
  },
  {
    id: 'city_walk',
    name: 'City Walk & Al Wasl',
    landmarkName: 'Coca-Cola Arena & Boulevard',
    description: 'Zamonaviy Yevropa uslubidagi sayilgoh, butik domlar, daraxtli xiyobonlar va hovlilar.',
    lat: 25.2072,
    lon: 55.2625,
    centerX: 900,
    centerZ: 1685,
    radius: 120,
    accent: '#ec4899',
    majorRoads: ['Al Wasl Road', 'Al Safa Street'],
    buildingSummary: '68+ past va o‘rta qavatli domlar',
    spawnHeading: 0,
    style: 'mixed_urban',
    estimatedBlocks: 68,
  },
  {
    id: 'jumeirah_burj_al_arab',
    name: 'Jumeirah & Burj Al Arab',
    landmarkName: 'Burj Al Arab (Yelkan Mehmonxona)',
    description: 'Orol ustidagi mashhur yelkan shaklidagi mehmonxona, oltin plyaj va hovuzli Jumeirah villalari.',
    lat: 25.1412,
    lon: 55.1852,
    centerX: 900,
    centerZ: 1850,
    radius: 145,
    accent: '#0ea5e9',
    majorRoads: ['Jumeirah Beach Road', 'Umm Suqeim Causeway'],
    buildingSummary: 'Burj Al Arab, plyaj, 74+ hashamatli uylar',
    spawnHeading: -Math.PI / 2,
    style: 'coastal',
    estimatedBlocks: 74,
  },
  {
    id: 'dubai_frame_zabeel',
    name: 'Dubai Frame & Zabeel',
    landmarkName: 'Oltin Dubai Frame & Zabeel Park',
    description: '95 metrlik zarhalli ramka minora, yashil park, favvoralar va qulay oilaviy domlar.',
    lat: 25.2355,
    lon: 55.3004,
    centerX: 1345,
    centerZ: 1850,
    radius: 145,
    accent: '#f59e0b',
    majorRoads: ['Zabeel Park Road', 'Sheikh Khalifa Blvd'],
    buildingSummary: 'Dubai Frame, park, 72+ balkonli domlar',
    spawnHeading: Math.PI / 2,
    style: 'mixed_urban',
    estimatedBlocks: 72,
  },
  {
    id: 'palm_jumeirah',
    name: 'Palm Jumeirah',
    landmarkName: 'Atlantis The Palm & Monorels',
    description: 'Palma barglari shaklidagi orol, qirg‘oq bo‘yidagi villalar, suvda yaxtalar va harakatlanuvchi monorels.',
    lat: 25.1124,
    lon: 55.139,
    centerX: 1120,
    centerZ: 2050,
    radius: 165,
    accent: '#14b8a6',
    majorRoads: ['Palm Crescent Road', 'Palm Trunk Avenue'],
    buildingSummary: 'Atlantis saroyi, 54+ dengiz bo‘yi uylari',
    spawnHeading: Math.PI,
    style: 'coastal',
    estimatedBlocks: 54,
  },
  {
    id: 'dubai_hills',
    name: 'Dubai Hills Estate',
    landmarkName: 'Hills Park & Golf Residences',
    description: 'Yashil golf maydonlari, o‘rta qavatli oilaviy domlar va bog‘li zamonaviy villalar.',
    lat: 25.1102,
    lon: 55.2492,
    centerX: 895,
    centerZ: 2330,
    radius: 155,
    accent: '#22c55e',
    majorRoads: ['Al Khail Road', 'Umm Suqeim Rd', 'Hills Blvd'],
    buildingSummary: '84+ bog‘li villalar va oilaviy uylar',
    spawnHeading: Math.PI,
    style: 'villa_suburb',
    estimatedBlocks: 84,
  },
  {
    id: 'emirates_hills',
    name: 'Emirates Hills & Springs',
    landmarkName: 'Luxury Lakes & Villas Community',
    description: 'Ko‘l bo‘yidagi eng qimmat kottedjlar, basseynli hovlilar va keng palmali ko‘chalar.',
    lat: 25.0699,
    lon: 55.1642,
    centerX: 1150,
    centerZ: 2380,
    radius: 145,
    accent: '#10b981',
    majorRoads: ['First Al Khail St', 'Emirates Hills Drive'],
    buildingSummary: '80+ lyuks villalar va hovuzli uylar',
    spawnHeading: Math.PI,
    style: 'villa_suburb',
    estimatedBlocks: 80,
  },
  {
    id: 'arabian_ranches',
    name: 'Arabian Ranches',
    landmarkName: 'Desert Townhouses & Courtyards',
    description: 'Cho‘l uslubidagi sokin mahalla: issiq qum rangli kottedjlar, hovlilar va maktablar.',
    lat: 25.0528,
    lon: 55.2654,
    centerX: 1405,
    centerZ: 2330,
    radius: 145,
    accent: '#eab308',
    majorRoads: ['Sheikh Mohammed Bin Zayed Rd', 'Ranches Way'],
    buildingSummary: '86+ taunxaus va xususiy uylar',
    spawnHeading: Math.PI,
    style: 'villa_suburb',
    estimatedBlocks: 86,
  },
];

export const DUBAI_ALL_DISTRICTS = DUBAI_8_DISTRICTS;

export function findNearestDubaiDistrict(
  x: number,
  z: number,
): { district: DubaiDistrictSpec; distance: number } {
  let best = DUBAI_8_DISTRICTS[0];
  let bestDist = Infinity;
  for (const d of DUBAI_8_DISTRICTS) {
    const dist = Math.hypot(x - d.centerX, z - d.centerZ);
    if (dist < bestDist) {
      bestDist = dist;
      best = d;
    }
  }
  return { district: best, distance: bestDist };
}

export function isInsideDubaiCity(x: number, z: number): boolean {
  return (
    x >= DUBAI_EXPANDED_BOUNDS.minX &&
    x <= DUBAI_EXPANDED_BOUNDS.maxX &&
    z >= DUBAI_EXPANDED_BOUNDS.minZ &&
    z <= DUBAI_EXPANDED_BOUNDS.maxZ
  );
}

/**
 * Generates deterministic high-rise towers, residential apartment blocks (domlar),
 * heritage wind-tower houses, and luxury villas (uylar) around each Dubai district.
 */
export function generateDubaiDistrictBuildings(districtId: DubaiDistrictId): DubaiBuildingSpec[] {
  switch (districtId) {
    case 'business_bay':
      return [
        { dx: -95, dz: -68, w: 24, d: 24, h: 66, kind: 'glass_tower', colorHex: 0x0ea5e9, trimHex: 0x22d3ee, hasHelipad: true },
        { dx: -56, dz: -70, w: 22, d: 20, h: 52, kind: 'residential_dom', colorHex: 0xe2e8f0, trimHex: 0x38bdf8, hasBalconies: true },
        { dx: 54, dz: -68, w: 24, d: 22, h: 74, kind: 'glass_tower', colorHex: 0x1e293b, trimHex: 0xfacc15 },
        { dx: 92, dz: -66, w: 20, d: 22, h: 48, kind: 'residential_dom', colorHex: 0xf1f5f9, trimHex: 0x14b8a6, hasBalconies: true },
        { dx: -92, dz: 68, w: 22, d: 22, h: 58, kind: 'glass_tower', colorHex: 0x0f766e, trimHex: 0x67e8f9 },
        { dx: -52, dz: 72, w: 20, d: 18, h: 42, kind: 'residential_dom', colorHex: 0xf8fafc, trimHex: 0x0ea5e9, hasBalconies: true },
        { dx: 52, dz: 70, w: 22, d: 20, h: 46, kind: 'residential_dom', colorHex: 0xe2e8f0, trimHex: 0x22d3ee, hasBalconies: true },
        { dx: 94, dz: 68, w: 24, d: 22, h: 62, kind: 'glass_tower', colorHex: 0x0284c7, trimHex: 0xf472b6 },
        { dx: -102, dz: -18, w: 22, d: 20, h: 38, kind: 'residential_dom', colorHex: 0xf1f5f9, trimHex: 0xf59e0b, hasBalconies: true },
        { dx: 96, dz: -16, w: 20, d: 20, h: 44, kind: 'hotel', colorHex: 0x334155, trimHex: 0x38bdf8 },
      ];
    case 'difc_future':
      return [
        { dx: -82, dz: -62, w: 26, d: 22, h: 68, kind: 'glass_tower', colorHex: 0x1e293b, trimHex: 0x22d3ee },
        { dx: 82, dz: -62, w: 26, d: 22, h: 82, kind: 'glass_tower', colorHex: 0x0ea5e9, trimHex: 0xa78bfa, hasHelipad: true },
        { dx: -85, dz: 66, w: 22, d: 20, h: 52, kind: 'residential_dom', colorHex: 0xe2e8f0, trimHex: 0x6366f1, hasBalconies: true },
        { dx: -44, dz: 70, w: 20, d: 18, h: 38, kind: 'residential_dom', colorHex: 0xf8fafc, trimHex: 0x38bdf8, hasBalconies: true },
        { dx: 44, dz: 70, w: 22, d: 18, h: 46, kind: 'residential_dom', colorHex: 0xe2e8f0, trimHex: 0xfacc15, hasBalconies: true },
        { dx: 86, dz: 64, w: 24, d: 24, h: 72, kind: 'glass_tower', colorHex: 0x0f172a, trimHex: 0x22d3ee },
        { dx: 96, dz: 8, w: 20, d: 22, h: 44, kind: 'hotel', colorHex: 0x334155, trimHex: 0xf472b6 },
        { dx: -96, dz: 10, w: 20, d: 22, h: 54, kind: 'glass_tower', colorHex: 0x0284c7, trimHex: 0x67e8f9 },
      ];
    case 'jbr_marina':
      return [
        { dx: -82, dz: -52, w: 22, d: 22, h: 78, kind: 'glass_tower', colorHex: 0x0ea5e9, trimHex: 0x22d3ee, hasHelipad: true },
        { dx: -48, dz: -56, w: 20, d: 20, h: 64, kind: 'residential_dom', colorHex: 0xf1f5f9, trimHex: 0xf472b6, hasBalconies: true },
        { dx: 48, dz: -56, w: 20, d: 20, h: 72, kind: 'residential_dom', colorHex: 0xe2e8f0, trimHex: 0x38bdf8, hasBalconies: true },
        { dx: 82, dz: -52, w: 22, d: 22, h: 86, kind: 'glass_tower', colorHex: 0x1e293b, trimHex: 0xfacc15 },
        { dx: -86, dz: 36, w: 22, d: 22, h: 68, kind: 'residential_dom', colorHex: 0xf8fafc, trimHex: 0x22d3ee, hasBalconies: true },
        { dx: 86, dz: 36, w: 22, d: 22, h: 74, kind: 'residential_dom', colorHex: 0xe2e8f0, trimHex: 0xf472b6, hasBalconies: true },
        { dx: -52, dz: 66, w: 20, d: 18, h: 48, kind: 'hotel', colorHex: 0xfde68a, trimHex: 0xf59e0b },
        { dx: 52, dz: 66, w: 20, d: 18, h: 52, kind: 'hotel', colorHex: 0xe0f2fe, trimHex: 0x0ea5e9 },
      ];
    case 'dubai_frame_zabeel':
      return [
        { dx: -86, dz: -58, w: 24, d: 18, h: 32, kind: 'residential_dom', colorHex: 0xfef3c7, trimHex: 0xf59e0b, hasBalconies: true },
        { dx: -44, dz: -62, w: 24, d: 18, h: 38, kind: 'residential_dom', colorHex: 0xf8fafc, trimHex: 0x0ea5e9, hasBalconies: true },
        { dx: 44, dz: -62, w: 24, d: 18, h: 42, kind: 'residential_dom', colorHex: 0xf1f5f9, trimHex: 0x10b981, hasBalconies: true },
        { dx: 88, dz: -58, w: 24, d: 18, h: 36, kind: 'residential_dom', colorHex: 0xfff7ed, trimHex: 0xf97316, hasBalconies: true },
        { dx: -88, dz: 56, w: 22, d: 20, h: 46, kind: 'residential_dom', colorHex: 0xe2e8f0, trimHex: 0x38bdf8, hasBalconies: true },
        { dx: -46, dz: 64, w: 20, d: 18, h: 28, kind: 'villa_uy', colorHex: 0xfffbeb, trimHex: 0xd97706, hasPool: true },
        { dx: 46, dz: 64, w: 20, d: 18, h: 28, kind: 'villa_uy', colorHex: 0xfef2f2, trimHex: 0xea580c, hasPool: true },
        { dx: 88, dz: 56, w: 24, d: 20, h: 52, kind: 'glass_tower', colorHex: 0x0284c7, trimHex: 0xfacc15 },
      ];
    case 'jumeirah_burj_al_arab':
      return [
        { dx: 64, dz: -64, w: 16, d: 14, h: 10.5, kind: 'villa_uy', colorHex: 0xfffbeb, trimHex: 0xc2410c, hasPool: true },
        { dx: 96, dz: -64, w: 16, d: 14, h: 9.5, kind: 'villa_uy', colorHex: 0xf8fafc, trimHex: 0x0284c7, hasPool: true },
        { dx: 64, dz: -28, w: 16, d: 14, h: 10, kind: 'villa_uy', colorHex: 0xfef3c7, trimHex: 0xb45309, hasPool: true },
        { dx: 96, dz: -28, w: 16, d: 14, h: 11, kind: 'villa_uy', colorHex: 0xf1f5f9, trimHex: 0x0f766e, hasPool: true },
        { dx: 64, dz: 34, w: 18, d: 15, h: 11.5, kind: 'villa_uy', colorHex: 0xfff7ed, trimHex: 0xea580c, hasPool: true },
        { dx: 98, dz: 34, w: 18, d: 15, h: 10.5, kind: 'villa_uy', colorHex: 0xf8fafc, trimHex: 0x2563eb, hasPool: true },
        { dx: 64, dz: 68, w: 20, d: 16, h: 14, kind: 'hotel', colorHex: 0xfde68a, trimHex: 0xf59e0b },
        { dx: 98, dz: 68, w: 20, d: 16, h: 24, kind: 'residential_dom', colorHex: 0xf8fafc, trimHex: 0x0ea5e9, hasBalconies: true },
      ];
    case 'dubai_mall':
      return [
        { dx: 60, dz: -68, w: 26, d: 22, h: 58, kind: 'glass_tower', colorHex: 0x1e293b, trimHex: 0xfacc15 },
        { dx: 60, dz: 68, w: 28, d: 22, h: 48, kind: 'hotel', colorHex: 0xe2e8f0, trimHex: 0x38bdf8 },
        { dx: -44, dz: -78, w: 24, d: 18, h: 42, kind: 'residential_dom', colorHex: 0xf1f5f9, trimHex: 0xf59e0b, hasBalconies: true },
        { dx: -44, dz: 78, w: 24, d: 18, h: 40, kind: 'residential_dom', colorHex: 0xf8fafc, trimHex: 0x22d3ee, hasBalconies: true },
      ];
    default:
      return generateDenseDubaiBuildings(
        DUBAI_8_DISTRICTS.find((d) => d.id === districtId) ?? DUBAI_8_DISTRICTS[0],
      ).slice(0, 12);
  }
}

/**
 * Generates a dense, zero-gap residential/urban street grid for any Dubai district.
 */
export function generateDenseDubaiRoadGrid(district: DubaiDistrictSpec): DubaiRoadSegment[] {
  const r = Math.min(district.radius - 10, 128);
  const step = district.style === 'villa_suburb' ? 42 : 48;
  const segs: DubaiRoadSegment[] = [];

  for (let o = -r; o <= r; o += step) {
    const kind: DubaiRoadSegment['kind'] =
      Math.abs(o) < 8 ? 'arterial' : Math.abs(o) <= step ? 'collector' : 'residential';
    const w = kind === 'arterial' ? 14 : kind === 'collector' ? 10 : 7.5;
    segs.push({ dx1: -r, dz1: o, dx2: r, dz2: o, width: w, kind });
    segs.push({ dx1: o, dz1: -r, dx2: o, dz2: r, width: w, kind });
  }
  return segs;
}

/**
 * Generates 50–85+ tightly packed ultra-realistic buildings per district (over 1,000 across Dubai!)
 * filling every single block between roads so no empty lot is left behind.
 */
export function generateDenseDubaiBuildings(district: DubaiDistrictSpec): DubaiBuildingSpec[] {
  const out: DubaiBuildingSpec[] = [];
  const seedBase = district.id.split('').reduce((acc, ch) => acc + ch.charCodeAt(0) * 13, 0);
  const rand = (n: number) => {
    const s = Math.sin(seedBase + n * 78.233) * 43758.5453;
    return s - Math.floor(s);
  };

  const r = Math.min(district.radius - 18, 120);
  const cell = district.style === 'villa_suburb' ? 22 : district.style === 'heritage' ? 19 : 25;
  let idx = 0;

  for (let gx = -r; gx <= r; gx += cell) {
    for (let gz = -r; gz <= r; gz += cell) {
      idx++;
      // Keep central main cross avenues & landmark plazas open for driving!
      if (Math.abs(gx) < 15 || Math.abs(gz) < 15) continue;
      if (district.id === 'downtown' && Math.hypot(gx, gz + 75) < 95) continue;
      if (district.id === 'palm_jumeirah' && Math.hypot(gx, gz) < 105) continue;
      if (district.id === 'jumeirah_burj_al_arab' && gx < 28) continue;
      if (district.id === 'difc_future' && Math.hypot(gx, gz) < 42) continue;
      if (district.id === 'dubai_frame_zabeel' && Math.abs(gx) < 58 && Math.abs(gz) < 48) continue;
      if (district.id === 'dubai_mall' && Math.abs(gx - 20) < 56 && Math.abs(gz) < 72) continue;
      if (district.id === 'business_bay' && Math.abs(gz) < 28) continue;

      const jitterX = (rand(idx * 3) - 0.5) * 3.5;
      const jitterZ = (rand(idx * 5) - 0.5) * 3.5;
      const rv = rand(idx * 7);

      if (district.style === 'villa_suburb') {
        out.push({
          dx: gx + jitterX,
          dz: gz + jitterZ,
          w: 11 + rand(idx * 11) * 3.5,
          d: 10 + rand(idx * 13) * 3.5,
          h: 6.5 + rand(idx * 17) * 3.2,
          kind: 'villa_uy',
          colorHex: rv > 0.5 ? 0xfffbeb : 0xf8fafc,
          trimHex: rv > 0.66 ? 0xc2410c : rv > 0.33 ? 0xb45309 : 0x0f766e,
          hasPool: rv > 0.42,
        });
      } else if (district.style === 'heritage') {
        out.push({
          dx: gx + jitterX,
          dz: gz + jitterZ,
          w: 11 + rand(idx * 11) * 4,
          d: 11 + rand(idx * 13) * 4,
          h: 7.5 + rand(idx * 17) * 11,
          kind: rv > 0.35 ? 'heritage_windtower' : 'residential_dom',
          colorHex: rv > 0.5 ? 0xe7d2b4 : 0xdcc29e,
          trimHex: 0xb45309,
          hasBalconies: true,
        });
      } else if (district.style === 'skyscraper') {
        const isTower = rv > 0.42;
        out.push({
          dx: gx + jitterX,
          dz: gz + jitterZ,
          w: 14 + rand(idx * 11) * 5,
          d: 14 + rand(idx * 13) * 5,
          h: isTower ? 28 + rand(idx * 17) * 54 : 14 + rand(idx * 19) * 20,
          kind: isTower ? 'glass_tower' : 'residential_dom',
          colorHex: isTower ? 0x0ea5e9 : 0xe2e8f0,
          trimHex: rv > 0.7 ? 0x22d3ee : rv > 0.4 ? 0xfacc15 : 0xf472b6,
          hasBalconies: !isTower,
          hasHelipad: rv > 0.9,
        });
      } else {
        const isDom = rv > 0.25;
        out.push({
          dx: gx + jitterX,
          dz: gz + jitterZ,
          w: 12 + rand(idx * 11) * 5,
          d: 12 + rand(idx * 13) * 5,
          h: isDom ? 14 + rand(idx * 17) * 32 : 7.5 + rand(idx * 19) * 3.5,
          kind: rv > 0.8 ? 'glass_tower' : isDom ? 'residential_dom' : 'villa_uy',
          colorHex: isDom ? 0xf1f5f9 : 0xfffbeb,
          trimHex: rv > 0.6 ? 0x38bdf8 : 0xd97706,
          hasBalconies: isDom,
          hasPool: !isDom,
        });
      }
    }
  }
  return out;
}

/**
 * Fetches REAL OpenStreetMap building footprints & road polylines directly from the Overpass API
 * for any Dubai district GPS coordinate, projecting real meters into our 3D world.
 * Falls back cleanly to our dense bundled generator when offline or rate-limited.
 */
export async function fetchLiveOsmDubaiDistrict(
  district: DubaiDistrictSpec,
  timeoutMs = 5500,
): Promise<LiveOsmDubaiData> {
  const controller = new AbortController();
  const timer = globalThis.setTimeout(() => controller.abort(), timeoutMs);
  const metersPerDegLat = 111_320;
  const metersPerDegLon = 111_320 * Math.cos((district.lat * Math.PI) / 180);
  const scale = 0.28; // crisp fit inside district radius

  try {
    const query = `[out:json][timeout:6];(way["building"](around:380,${district.lat},${district.lon});way["highway"](around:380,${district.lat},${district.lon}););out geom 180;`;
    const resp = await fetch(`https://overpass-api.de/api/interpreter?data=${encodeURIComponent(query)}`, {
      signal: controller.signal,
    });
    if (!resp.ok) throw new Error('overpass_http');
    const json = (await resp.json()) as {
      elements?: Array<{
        tags?: Record<string, string>;
        geometry?: Array<{ lat: number; lon: number }>;
      }>;
    };
    const elements = json.elements ?? [];
    const buildings: OsmDubaiBuildingFootprint[] = [];
    const roads: OsmDubaiRoadSegment[] = [];
    let rawBuildingCount = 0;
    let rawRoadCount = 0;

    for (const el of elements) {
      const geom = el.geometry ?? [];
      if (geom.length < 2) continue;

      if (el.tags?.building) {
        rawBuildingCount++;
        let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
        for (const pt of geom) {
          const x = (pt.lon - district.lon) * metersPerDegLon * scale;
          const z = -(pt.lat - district.lat) * metersPerDegLat * scale;
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (z < minZ) minZ = z;
          if (z > maxZ) maxZ = z;
        }
        const dx = (minX + maxX) / 2;
        const dz = (minZ + maxZ) / 2;
        if (Math.hypot(dx, dz) > district.radius * 0.92) continue;
        const w = Math.max(4.5, Math.min(34, maxX - minX));
        const d = Math.max(4.5, Math.min(34, maxZ - minZ));
        const levels = Number(el.tags['building:levels'] ?? 0) || (w > 15 ? 12 : 3);
        const h = Math.max(6, Math.min(82, levels * 3.4));
        buildings.push({
          dx,
          dz,
          w,
          d,
          h,
          rotY: 0,
          kind: levels >= 12 ? 'tower' : levels >= 4 ? 'apartment' : 'villa',
        });
      } else if (el.tags?.highway) {
        rawRoadCount++;
        const hw = el.tags.highway;
        const width =
          hw === 'motorway' || hw === 'trunk' || hw === 'primary'
            ? 11
            : hw === 'secondary' || hw === 'tertiary'
              ? 8
              : 5.5;
        for (let i = 0; i < geom.length - 1; i++) {
          const a = geom[i];
          const b = geom[i + 1];
          const dx1 = (a.lon - district.lon) * metersPerDegLon * scale;
          const dz1 = -(a.lat - district.lat) * metersPerDegLat * scale;
          const dx2 = (b.lon - district.lon) * metersPerDegLon * scale;
          const dz2 = -(b.lat - district.lat) * metersPerDegLat * scale;
          if (Math.hypot(dx1, dz1) > district.radius || Math.hypot(dx2, dz2) > district.radius) continue;
          roads.push({ dx1, dz1, dx2, dz2, width });
        }
      }
    }

    if (buildings.length === 0 && roads.length === 0) throw new Error('empty_overpass');
    return {
      source: 'overpass',
      districtId: district.id,
      buildings,
      roads,
      rawBuildingCount: rawBuildingCount || buildings.length,
      rawRoadCount: rawRoadCount || roads.length,
    };
  } catch {
    const denseB = generateDenseDubaiBuildings(district);
    const denseR = generateDenseDubaiRoadGrid(district);
    return {
      source: 'dense_bundled',
      districtId: district.id,
      buildings: denseB.map((b) => ({
        dx: b.dx,
        dz: b.dz,
        w: b.w,
        d: b.d,
        h: b.h,
        rotY: 0,
        kind: b.kind === 'glass_tower' ? 'tower' : b.kind === 'villa_uy' ? 'villa' : 'apartment',
      })),
      roads: denseR.map((r) => ({ dx1: r.dx1, dz1: r.dz1, dx2: r.dx2, dz2: r.dz2, width: r.width })),
      rawBuildingCount: denseB.length,
      rawRoadCount: denseR.length,
    };
  } finally {
    globalThis.clearTimeout(timer);
  }
}

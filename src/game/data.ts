import type {
  CarId,
  CarPaintId,
  CarSpec,
  DistrictZone,
  HouseSpec,
  LandmarkPoint,
  PaintOption,
  PassengerProfile,
  ShopItemSpec,
  UpgradeKey,
  UpgradeSpec,
} from './types.ts';

export const PAINT_OPTIONS: PaintOption[] = [
  { id: 'white', label: 'Oq', hex: 0xf4f6f8, css: '#f4f6f8', price: 0 },
  { id: 'yellow', label: 'Sariq', hex: 0xf5b700, css: '#f5b700', price: 0 },
  { id: 'silver', label: 'Kumush', hex: 0xbac3cd, css: '#bac3cd', price: 45000 },
  { id: 'bronze', label: 'Bronza', hex: 0x8a7e6e, css: '#8a7e6e', price: 60000 },
  { id: 'blue', label: "Ko'k", hex: 0x1d68c4, css: '#1d68c4', price: 75000 },
  { id: 'red', label: 'Qizil', hex: 0xcf2f3c, css: '#cf2f3c', price: 90000 },
  { id: 'green', label: 'Zumrad yashil', hex: 0x1d6833, css: '#1d6833', price: 95000 },
  { id: 'purple', label: 'Binafsha', hex: 0x3b2c4e, css: '#3b2c4e', price: 105000 },
  { id: 'burgundy', label: 'Bordo', hex: 0x622426, css: '#622426', price: 115000 },
  { id: 'slate', label: 'To‘q ko‘k', hex: 0x24303e, css: '#24303e', price: 115000 },
  { id: 'navy', label: 'Tun ko‘k', hex: 0x1b2b5e, css: '#1b2b5e', price: 135000 },
  { id: 'copper', label: 'Mis bronza', hex: 0x8a4728, css: '#8a4728', price: 145000 },
  { id: 'black', label: 'Qora', hex: 0x1c2028, css: '#1c2028', price: 120000 },
];

export const PAINT_MAP: Record<CarPaintId, PaintOption> = Object.fromEntries(
  PAINT_OPTIONS.map((p) => [p.id, p]),
) as Record<CarPaintId, PaintOption>;

export interface CarPhotoItem {
  src: string;
  label: string;
}

// All 32 verified user-attached car photos displayed in Garage cards & Tyuning gallery!
export const CAR_PHOTO_GALLERY: Partial<Record<CarId, CarPhotoItem[]>> = {
  matiz: [
    { src: '/assets/aistudio/krea-8fe372ca-60bc-496d-a452-16f16815387b_d687fb4a.jpg', label: 'Bronza 3/4' },
    { src: '/assets/aistudio/download_91a297a3.jpg', label: 'Oldi' },
    { src: '/assets/aistudio/download_89398adc.jpg', label: 'Orqa' },
  ],
  spark: [
    { src: '/assets/aistudio/download_9894b430.jpg', label: 'Oldi' },
    { src: '/assets/aistudio/download_3f86b3d0.jpg', label: 'Yon' },
  ],
  gentra: [
    { src: '/assets/aistudio/download_d7b11367.jpg', label: 'Oq' },
    { src: '/assets/aistudio/download_290b8730.jpg', label: 'Kumush' },
  ],
  malibu2: [
    { src: '/assets/aistudio/download_c4284e87.jpg', label: 'Oldi 3/4' },
    { src: '/assets/aistudio/download_ce9631a1.jpg', label: 'Yon' },
    { src: '/assets/aistudio/download_18940598.jpg', label: 'Oldi' },
  ],
  gelik: [
    { src: '/assets/aistudio/download_618f8b3f.jpg', label: 'Oldi 3/4' },
    { src: '/assets/aistudio/download_8ba21a56.jpg', label: 'Yon-oldi' },
    { src: '/assets/aistudio/images_ea58980f.jpg', label: 'Yon' },
  ],
  mini_cooper: [
    { src: '/assets/aistudio/Car_3_front_3q_fec7fcf7.png', label: 'Orqa 3/4' },
    { src: '/assets/aistudio/Car_3_front_3q_658cb7fb.png', label: 'Studio 3/4' },
  ],
  charger_srt: [
    { src: '/assets/aistudio/Car_1_side_cea540a7.png', label: 'Yon' },
    { src: '/assets/aistudio/Car_1_front_3q_b588acba.png', label: 'Orqa 3/4' },
  ],
  porsche_911: [
    { src: '/assets/aistudio/Car_4_front_3q_c068e2ee.png', label: 'Orqa 3/4' },
    { src: '/assets/aistudio/Car_4_side_12ae8be5.png', label: 'Yon' },
    { src: '/assets/aistudio/Car_4_front_3q_612ea7b7.png', label: 'Studio 3/4' },
    { src: '/assets/aistudio/Car_4_side_f4df4e35.png', label: 'Profil' },
  ],
  gtr_r35: [
    { src: '/assets/aistudio/Car_5_front_3q_4eb136a4.png', label: 'Orqa 3/4' },
    { src: '/assets/aistudio/Car_5_front_3q_687f2574.png', label: 'Studio 3/4' },
  ],
  bugatti_chiron: [
    { src: '/assets/aistudio/Car_2_front_3q_010b591e.png', label: 'Orqa 3/4' },
    { src: '/assets/aistudio/Car_2_side_6c49b780.png', label: 'Yon' },
    { src: '/assets/aistudio/Car_2_side_43ace311.png', label: 'Profil' },
  ],
  supra_mk4: [
    { src: '/assets/aistudio/Car_6_front_3q_3e794d32.png', label: 'Orqa 3/4' },
  ],
  ranger_raptor: [
    { src: '/assets/aistudio/Car_7_front_3q_cfddce60.png', label: 'Orqa 3/4' },
    { src: '/assets/aistudio/Car_7_side_a27f6124.png', label: 'Yon' },
  ],
  skyline_r34: [
    { src: '/assets/aistudio/Car_8_front_3q_a43c393e.png', label: 'Orqa 3/4' },
  ],
  cybertruck: [
    { src: '/assets/aistudio/Car_9_side_232b2faa.png', label: 'Yon' },
  ],
  bmw_m5: [
    { src: '/assets/aistudio/Car_10_front_3q_817e75e6.png', label: 'Orqa 3/4' },
  ],
};

// Attached 3D furniture & Tashkent relief art previews used in House Interiors
export const INTERIOR_MEDIA_GALLERY = {
  wardrobe: [
    { src: '/assets/aistudio/Wardrobe_front_3q_eadf3c63.png', label: 'Oldi 3/4' },
    { src: '/assets/aistudio/Wardrobe_side_9cc673c3.png', label: 'Old ko‘rinish' },
  ],
  kitchen: [
    { src: '/assets/aistudio/Kitchen_front_3q_b70b0eaf.png', label: 'Ustki 3/4' },
    { src: '/assets/aistudio/Kitchen_side_eb4da4d7.png', label: 'Yon ko‘rinish' },
  ],
  terraprinter: [
    { src: '/assets/aistudio/Tashkent_Terraprinter_side_edea9cf5.png', label: 'Toshkent 3D relyef' },
  ],
} as const;

// Primary photo lookup for compact references
export const CAR_PHOTOS: Partial<Record<CarId, string>> = Object.fromEntries(
  Object.entries(CAR_PHOTO_GALLERY).map(([id, list]) => [id, list?.[0]?.src]),
) as Partial<Record<CarId, string>>;

export const UPGRADE_MAX_LEVEL = 5;

export const UPGRADE_SPECS: UpgradeSpec[] = [
  {
    key: 'engine',
    label: 'Dvigatel (Tezlanish)',
    subtitle: 'Chip-tyuning va havo filtri · tezkor start va kuchli tortish',
    maxLevel: UPGRADE_MAX_LEVEL,
    basePrice: 120000,
    priceStep: 110000,
    boostPerLevel: 0.11,
  },
  {
    key: 'topSpeed',
    label: 'Turbo (Maks. tezlik)',
    subtitle: 'Yangi uzatmalar va turbina · Qamchiq trassasida yuqori tezlik',
    maxLevel: UPGRADE_MAX_LEVEL,
    basePrice: 150000,
    priceStep: 135000,
    boostPerLevel: 0.08,
  },
  {
    key: 'handling',
    label: 'Podveska (Boshqaruv)',
    subtitle: 'Sport amortizator va tormozlar · burilishda barqarorlik',
    maxLevel: UPGRADE_MAX_LEVEL,
    basePrice: 100000,
    priceStep: 90000,
    boostPerLevel: 0.1,
  },
];

export const UPGRADE_MAP: Record<UpgradeKey, UpgradeSpec> = Object.fromEntries(
  UPGRADE_SPECS.map((u) => [u.key, u]),
) as Record<UpgradeKey, UpgradeSpec>;

// Authentic Uzbekistan car lineup + flagship Mercedes-Benz G63 AMG ("Gelendvagen")!
export const CARS: CarSpec[] = [
  {
    id: 'matiz',
    name: 'Daewoo Matiz',
    brand: 'UzDaewoo',
    subtitle: 'Boshlang‘ich ixcham shahar taksisi',
    price: 0,
    maxSpeed: 24,
    accel: 12.5,
    brake: 20,
    handling: 2.9,
    fareMultiplier: 1.0,
    width: 1.56,
    length: 3.35,
    height: 1.48,
    enginePitch: 1.32,
    defaultPaint: 'yellow',
  },
  {
    id: 'spark',
    name: 'Chevrolet Spark',
    brand: 'UzAuto Motors',
    subtitle: 'Epchil va tejamkor xetchbek',
    price: 115000000,
    maxSpeed: 32,
    accel: 15.8,
    brake: 23,
    handling: 3.15,
    fareMultiplier: 1.45,
    width: 1.66,
    length: 3.65,
    height: 1.5,
    enginePitch: 1.24,
    defaultPaint: 'white',
  },
  {
    id: 'nexia2',
    name: 'Daewoo Nexia 2',
    brand: 'UzDaewoo',
    subtitle: 'Afsonaviy Toshkent sedani',
    price: 95000000,
    maxSpeed: 34,
    accel: 16.8,
    brake: 24,
    handling: 2.75,
    fareMultiplier: 1.35,
    width: 1.72,
    length: 4.35,
    height: 1.42,
    enginePitch: 1.06,
    defaultPaint: 'silver',
  },
  {
    id: 'cobalt',
    name: 'Chevrolet Cobalt',
    brand: 'UzAuto Motors',
    subtitle: 'O‘zbekistonning eng mashhur taksisi',
    price: 165000000,
    maxSpeed: 37,
    accel: 18.5,
    brake: 26,
    handling: 2.88,
    fareMultiplier: 1.75,
    width: 1.78,
    length: 4.48,
    height: 1.5,
    enginePitch: 0.98,
    defaultPaint: 'white',
  },
  {
    id: 'gentra',
    name: 'Chevrolet Gentra / Lacetti',
    brand: 'UzAuto Motors',
    subtitle: 'Qulay komfort klass sedan',
    price: 210000000,
    maxSpeed: 40,
    accel: 20.4,
    brake: 28,
    handling: 2.98,
    fareMultiplier: 2.05,
    width: 1.82,
    length: 4.56,
    height: 1.45,
    enginePitch: 0.92,
    defaultPaint: 'white',
  },
  {
    id: 'tracker',
    name: 'Chevrolet Tracker',
    brand: 'UzAuto Motors',
    subtitle: 'Baland krossover · Oilaviy biznes',
    price: 285000000,
    maxSpeed: 42,
    accel: 22.0,
    brake: 29,
    handling: 2.82,
    fareMultiplier: 2.35,
    width: 1.92,
    length: 4.42,
    height: 1.68,
    enginePitch: 0.84,
    defaultPaint: 'blue',
  },
  {
    id: 'malibu2',
    name: 'Chevrolet Malibu 2',
    brand: 'UzAuto Motors',
    subtitle: 'Premium biznes klass sedan',
    price: 420000000,
    maxSpeed: 46,
    accel: 25.5,
    brake: 32,
    handling: 3.1,
    fareMultiplier: 2.85,
    width: 1.9,
    length: 4.88,
    height: 1.44,
    enginePitch: 0.78,
    defaultPaint: 'white',
  },
  {
    id: 'mini_cooper',
    name: 'Mini Cooper S',
    brand: 'MINI',
    subtitle: 'Ixcham sport xetchbek · Qora tom & spoyler',
    price: 480000000,
    maxSpeed: 45,
    accel: 24.8,
    brake: 31,
    handling: 3.48,
    fareMultiplier: 2.95,
    width: 1.84,
    length: 3.92,
    height: 1.46,
    enginePitch: 1.08,
    defaultPaint: 'purple',
  },
  {
    id: 'kiak5',
    name: 'Kia K5',
    brand: 'Kia Uzbekistan',
    subtitle: 'Flagman sport-premium taksi',
    price: 520000000,
    maxSpeed: 50,
    accel: 28.5,
    brake: 34,
    handling: 3.28,
    fareMultiplier: 3.2,
    width: 1.92,
    length: 4.92,
    height: 1.42,
    enginePitch: 0.72,
    defaultPaint: 'red',
  },
  {
    id: 'charger_srt',
    name: 'Dodge Charger SRT',
    brand: 'Dodge',
    subtitle: 'Yashil V8 muskul sedan · Kuchli tezlanish',
    price: 850000000,
    maxSpeed: 53,
    accel: 31.8,
    brake: 35,
    handling: 3.12,
    fareMultiplier: 3.8,
    width: 2.0,
    length: 5.06,
    height: 1.46,
    enginePitch: 0.62,
    defaultPaint: 'green',
  },
  {
    id: 'ranger_raptor',
    name: 'Ford Ranger Raptor',
    brand: 'Ford',
    subtitle: 'Bordo off-road pikap · Tom bagajnik & keng arkalari',
    price: 980000000,
    maxSpeed: 48,
    accel: 27.5,
    brake: 35,
    handling: 2.95,
    fareMultiplier: 4.1,
    width: 2.08,
    length: 5.26,
    height: 1.88,
    enginePitch: 0.65,
    defaultPaint: 'burgundy',
  },
  {
    id: 'bmw_m5',
    name: 'BMW M5 G30',
    brand: 'BMW M',
    subtitle: 'Mis bronza biznes-sport sedan · Twin-Turbo V8',
    price: 1150000000,
    maxSpeed: 55,
    accel: 33.8,
    brake: 38,
    handling: 3.45,
    fareMultiplier: 4.45,
    width: 1.96,
    length: 4.96,
    height: 1.46,
    enginePitch: 0.66,
    defaultPaint: 'copper',
  },
  {
    id: 'supra_mk4',
    name: 'Toyota Supra MK4',
    brand: 'Toyota GR',
    subtitle: 'Tun ko‘k afsonaviy kupe · Baland GT qanot',
    price: 1250000000,
    maxSpeed: 56,
    accel: 35.0,
    brake: 38,
    handling: 3.56,
    fareMultiplier: 4.6,
    width: 1.96,
    length: 4.54,
    height: 1.3,
    enginePitch: 0.74,
    defaultPaint: 'navy',
  },
  {
    id: 'skyline_r34',
    name: 'Nissan Skyline GT-R R34',
    brand: 'Nissan NISMO',
    subtitle: 'Tun ko‘k JDM afsona · 4 ta dumaloq orqa chiroq',
    price: 1450000000,
    maxSpeed: 57,
    accel: 36.2,
    brake: 39,
    handling: 3.6,
    fareMultiplier: 4.9,
    width: 1.96,
    length: 4.62,
    height: 1.36,
    enginePitch: 0.71,
    defaultPaint: 'navy',
  },
  {
    id: 'cybertruck',
    name: 'Tesla Cybertruck',
    brand: 'Tesla',
    subtitle: 'Qora zirhli elektr pikap · Burchakli futuristik kuzov',
    price: 1650000000,
    maxSpeed: 55,
    accel: 38.5,
    brake: 40,
    handling: 3.22,
    fareMultiplier: 5.2,
    width: 2.1,
    length: 5.24,
    height: 1.82,
    enginePitch: 1.45,
    defaultPaint: 'black',
  },
  {
    id: 'gtr_r35',
    name: 'Nissan GT-R R35 Widebody',
    brand: 'Nissan NISMO',
    subtitle: 'Katta GT qanot · 4 ta qizil halqa chiroq',
    price: 2100000000,
    maxSpeed: 59,
    accel: 38.5,
    brake: 41,
    handling: 3.65,
    fareMultiplier: 5.8,
    width: 2.08,
    length: 4.76,
    height: 1.34,
    enginePitch: 0.7,
    defaultPaint: 'slate',
  },
  {
    id: 'porsche_911',
    name: 'Porsche 911 Carrera',
    brand: 'Porsche',
    subtitle: 'Mat qora sport kupe · LED orqa chiroq',
    price: 2400000000,
    maxSpeed: 60,
    accel: 39.0,
    brake: 42,
    handling: 3.68,
    fareMultiplier: 6.1,
    width: 1.98,
    length: 4.56,
    height: 1.32,
    enginePitch: 0.78,
    defaultPaint: 'black',
  },
  {
    id: 'gelik',
    name: 'Mercedes-Benz G63 AMG',
    brand: 'Mercedes-AMG',
    subtitle: 'Afsonaviy oq Gelendvagen · VIP biznes taksi',
    price: 2800000000,
    maxSpeed: 54,
    accel: 33.0,
    brake: 38,
    handling: 3.18,
    fareMultiplier: 6.4,
    width: 2.02,
    length: 4.82,
    height: 1.96,
    enginePitch: 0.64,
    defaultPaint: 'white',
  },
  {
    id: 'bugatti_chiron',
    name: 'Bugatti Chiron',
    brand: 'Bugatti',
    subtitle: 'Bordo-qora giperkar · Toshkent VIP taksisi',
    price: 4500000000,
    maxSpeed: 68,
    accel: 44.0,
    brake: 46,
    handling: 3.78,
    fareMultiplier: 8.5,
    width: 2.08,
    length: 4.62,
    height: 1.24,
    enginePitch: 0.56,
    defaultPaint: 'burgundy',
  },
];

export const CAR_MAP: Record<string, CarSpec> = Object.fromEntries(
  CARS.map((c) => [c.id, c]),
);

// Buyable homes across ENORMOUS Toshkent & Farg‘ona districts (10 houses!)
export const HOUSES: HouseSpec[] = [
  {
    id: 'chilonzor',
    name: 'Chilonzor shinam kvartira',
    district: 'Chilonzor',
    description: 'Metro yaqinida, shinam 2-xona uy. Har bir safardan +12% daromad.',
    price: 1850000,
    tripBonusPercent: 12,
    x: -205,
    z: 205,
    roofColor: 0x0f766e,
    wallColor: 0xf1e5cf,
    scale: 1.0,
    rotation: 0,
  },
  {
    id: 'yunusobod',
    name: 'Yunusobod milliy hovli',
    district: 'Yunusobod',
    description: 'Keng ayvon va uzumzorli hovli. Har bir safardan +18% daromad.',
    price: 3900000,
    tripBonusPercent: 18,
    x: 195,
    z: -325,
    roofColor: 0xb45309,
    wallColor: 0xf3e4cc,
    scale: 1.18,
    rotation: Math.PI / 2,
  },
  {
    id: 'mirzoulugbek',
    name: 'Mirzo Ulug‘bek kottedji',
    district: 'Mirzo Ulug‘bek',
    description: 'Yashil bog‘li ikki qavatli uy. Har bir safardan +25% daromad.',
    price: 6500000,
    tripBonusPercent: 25,
    x: 335,
    z: -195,
    roofColor: 0x1d4ed8,
    wallColor: 0xf8fafc,
    scale: 1.28,
    rotation: -Math.PI / 2,
  },
  {
    id: 'samarqand_darvoza_hovli',
    name: 'Samarqand Darvoza yangi hovli',
    district: 'Eski Shahar',
    description: 'Milliy naqshli keng darvozali yangi uy. Har bir safardan +28% daromad.',
    price: 7800000,
    tripBonusPercent: 28,
    x: -455,
    z: -65,
    roofColor: 0x0e7490,
    wallColor: 0xf7efe2,
    scale: 1.26,
    rotation: 0,
  },
  {
    id: 'fargona',
    name: 'Farg‘ona bog‘li hovli',
    district: 'Farg‘ona',
    description: 'Anorzor va chinar bog‘li shinam hovli. Har bir safardan +40% daromad.',
    price: 9600000,
    tripBonusPercent: 40,
    x: 1680,
    z: 205,
    roofColor: 0x059669,
    wallColor: 0xf7f1e3,
    scale: 1.32,
    rotation: 0,
  },
  {
    id: 'tashkentcity',
    name: 'Tashkent City rezidensiyasi',
    district: 'Tashkent City',
    description: 'Markazda shisha fasadli elit uy. Har bir safardan +38% daromad.',
    price: 12800000,
    tripBonusPercent: 38,
    x: -195,
    z: -195,
    roofColor: 0x0f172a,
    wallColor: 0xe2e8f0,
    scale: 1.4,
    rotation: 0,
  },
  {
    id: 'qibray',
    name: 'Qibray hashamatli villa',
    district: 'Qibray',
    description: 'Tog‘ havosi va hovuzli villa. Har bir safardan +50% daromad.',
    price: 19500000,
    tripBonusPercent: 50,
    x: 455,
    z: -455,
    roofColor: 0xd97706,
    wallColor: 0xfdfaf3,
    scale: 1.48,
    rotation: -Math.PI / 4,
  },
  {
    id: 'xalqaro_biznes_loft',
    name: 'Xalqaro Biznes Markazi · Loft',
    district: 'Yunusobod',
    description: 'NBC oynali binolari yonidagi zamonaviy loft. Har bir safardan +55% daromad.',
    price: 24000000,
    tripBonusPercent: 55,
    x: 65,
    z: -455,
    roofColor: 0x0284c7,
    wallColor: 0xe0f2fe,
    scale: 1.5,
    rotation: 0,
  },
  {
    id: 'nest_one_penthouse',
    name: 'Nest One · Elit Pentxaus',
    district: 'Tashkent City',
    description: 'Osmono‘par minoraning eng yuqori qavatidagi uy. Har bir safardan +65% daromad.',
    price: 29500000,
    tripBonusPercent: 65,
    x: -325,
    z: -65,
    roofColor: 0x475569,
    wallColor: 0xf8fafc,
    scale: 1.56,
    rotation: 0,
  },
  {
    id: 'hilton_villa',
    name: 'Hilton musiqali favvora villasi',
    district: 'Tashkent City',
    description: 'Tashkent City favvorasi qarshisidagi VIP koshona. Har bir safardan +75% daromad.',
    price: 36000000,
    tripBonusPercent: 75,
    x: -325,
    z: 65,
    roofColor: 0xca8a04,
    wallColor: 0xfefce8,
    scale: 1.62,
    rotation: 0,
  },
  {
    id: 'park_cottage',
    name: 'Istirohat Bog‘i kotteji',
    district: 'Istirohat bog‘i',
    description: 'Karusel va hanchalaylar yonidagi shinam oilaviy uy. Har bir safardan +32% daromad.',
    price: 8500000,
    tripBonusPercent: 32,
    x: -115,
    z: 740,
    roofColor: 0xc84d4d,
    wallColor: 0xfef9f1,
    scale: 1.24,
    rotation: Math.PI / 2,
  },
  {
    id: 'park_villa',
    name: 'Yulduzli Bog‘ villasi',
    district: 'Istirohat bog‘i',
    description: 'Attraksionlar ko‘rinadigan bog‘li villa. Har bir safardan +44% daromad.',
    price: 14500000,
    tripBonusPercent: 44,
    x: 115,
    z: 740,
    roofColor: 0x3b7274,
    wallColor: 0xf8fafc,
    scale: 1.38,
    rotation: -Math.PI / 2,
  },
  {
    id: 'madrid_casa',
    name: 'Madrid Terrakota Casa',
    district: 'Ispaniya',
    description: 'Palmalar va favvora yonidagi issiq ispan uyi. Har bir safardan +58% daromad.',
    price: 22000000,
    tripBonusPercent: 58,
    x: 95,
    z: 1230,
    roofColor: 0xb85233,
    wallColor: 0xf6ebd4,
    scale: 1.44,
    rotation: 0,
  },
  {
    id: 'barcelona_villa',
    name: 'Barselona O‘rta Yer villasi',
    district: 'Ispaniya',
    description: 'Sagrada sobori va Plaza Mayor qarshisidagi hashamatli villa. Har bir safardan +85% daromad.',
    price: 42000000,
    tripBonusPercent: 85,
    x: 310,
    z: 1230,
    roofColor: 0xaa151b,
    wallColor: 0xfdf2e0,
    scale: 1.66,
    rotation: Math.PI,
  },
  {
    id: 'dubai_marina_penthouse',
    name: 'Dubay Marina Pentxaus',
    district: 'Dubay',
    description: 'Burj Khalifa va osmono‘parlar manzarali ultra-lyuks shisha saroy. Har bir safardan +120% daromad.',
    price: 85000000,
    tripBonusPercent: 120,
    x: 945,
    z: 1070,
    roofColor: 0x06b6d4,
    wallColor: 0xe0f2fe,
    scale: 1.72,
    rotation: Math.PI / 2,
  },
  {
    id: 'palm_jumeirah_villa',
    name: 'Palm Jumeirah Hashamatli Villa',
    district: 'Dubay',
    description: 'Raqsga tushuvchi favvora va palmalar yonidagi oltin rezidensiya. Har bir safardan +165% daromad.',
    price: 125000000,
    tripBonusPercent: 165,
    x: 1215,
    z: 1225,
    roofColor: 0xeab308,
    wallColor: 0xfffbeb,
    scale: 1.8,
    rotation: -Math.PI / 2,
  },
];

// MASSIVE ENLARGED WORLD (2775m x 1150m — Toshkent + 960m Qamchiq Highway + Farg‘ona!)
export const ROAD_XS = [-520, -390, -260, -130, 0, 130, 260, 390, 520];
export const ROAD_ZS = [-520, -390, -260, -130, 0, 130, 260, 390, 520];
export const FARGONA_XS = [1480, 1610, 1740, 1870, 2000, 2130];
export const FARGONA_ZS = [-390, -260, -130, 0, 130, 260, 390];
export const ALL_ROAD_XS = [...ROAD_XS, ...FARGONA_XS];
export const HIGHWAY_Z = 0;
export const HIGHWAY_X_START = 520;
export const HIGHWAY_X_END = 1480;

export const ROAD_WIDTH = 18;
export const CITY_HALF_SIZE = 560; // Toshkent 1120m x 1120m!
export const FARGONA_CENTER_X = 1805;
export const FARGONA_HALF_X = 365;
export const FARGONA_HALF_Z = 440;
export const WORLD_MIN_X = -575;
export const WORLD_MAX_X = 2200;
export const WORLD_MIN_Z = -575;
export const WORLD_MAX_Z = 575;

// Traffic light (svetofor) intersections across enlarged Toshkent & Farg‘ona
export const TRAFFIC_LIGHT_INTERSECTIONS: Array<{ id: string; x: number; z: number; city: 'toshkent' | 'fargona' }> = [
  { id: 'tl_t1', x: -130, z: 0, city: 'toshkent' },
  { id: 'tl_t2', x: 130, z: 0, city: 'toshkent' },
  { id: 'tl_t3', x: 0, z: -130, city: 'toshkent' },
  { id: 'tl_t4', x: 0, z: 130, city: 'toshkent' },
  { id: 'tl_t5', x: -130, z: -130, city: 'toshkent' },
  { id: 'tl_t6', x: 130, z: -130, city: 'toshkent' },
  { id: 'tl_t7', x: -260, z: 130, city: 'toshkent' },
  { id: 'tl_t8', x: 260, z: 0, city: 'toshkent' },
  { id: 'tl_t9', x: 130, z: 130, city: 'toshkent' },
  { id: 'tl_t10', x: -130, z: 130, city: 'toshkent' },
  { id: 'tl_t11', x: -260, z: 0, city: 'toshkent' },
  { id: 'tl_t12', x: 260, z: -130, city: 'toshkent' },
  { id: 'tl_t13', x: -260, z: -130, city: 'toshkent' },
  { id: 'tl_t14', x: 0, z: 260, city: 'toshkent' },
  { id: 'tl_t15', x: 0, z: -260, city: 'toshkent' },
  { id: 'tl_t16', x: 390, z: 0, city: 'toshkent' },
  { id: 'tl_t17', x: -390, z: 0, city: 'toshkent' },
  { id: 'tl_f1', x: 1610, z: 0, city: 'fargona' },
  { id: 'tl_f2', x: 1740, z: 0, city: 'fargona' },
  { id: 'tl_f3', x: 1870, z: 0, city: 'fargona' },
  { id: 'tl_f4', x: 1740, z: -130, city: 'fargona' },
  { id: 'tl_f5', x: 1740, z: 130, city: 'fargona' },
  { id: 'tl_f6', x: 2000, z: 0, city: 'fargona' },
];

export const DISTRICTS: DistrictZone[] = [
  { id: 'yunusobod', name: 'Yunusobod', city: 'toshkent', x: 130, z: -380, radius: 170, color: '#0ea5e9' },
  { id: 'eskishahar', name: 'Eski Shahar', city: 'toshkent', x: -325, z: -325, radius: 180, color: '#14b8a6' },
  { id: 'tashkentcity', name: 'Tashkent City', city: 'toshkent', x: -210, z: -35, radius: 150, color: '#38bdf8' },
  { id: 'markaz', name: 'Amir Temur Xiyoboni', city: 'toshkent', x: 0, z: 0, radius: 120, color: '#f59e0b' },
  { id: 'mirzoulugbek', name: 'Mirzo Ulug‘bek', city: 'toshkent', x: 325, z: -65, radius: 170, color: '#22c55e' },
  { id: 'chilonzor', name: 'Chilonzor', city: 'toshkent', x: -325, z: 265, radius: 185, color: '#a855f7' },
  { id: 'yakkasaroy', name: 'Yakkasaroy', city: 'toshkent', x: 0, z: 280, radius: 160, color: '#ec4899' },
  { id: 'sergeli', name: 'Aeroport · Sergeli', city: 'toshkent', x: 270, z: 390, radius: 185, color: '#f97316' },
  { id: 'qibray', name: 'Qibray', city: 'toshkent', x: 455, z: -380, radius: 165, color: '#10b981' },
  { id: 'qamchiq', name: 'Qamchiq dovoni', city: 'qamchiq', x: 1000, z: 0, radius: 320, color: '#eab308' },
  { id: 'fargona_markaz', name: 'Al-Farg‘oniy markazi', city: 'fargona', x: 1740, z: 0, radius: 165, color: '#10b981' },
  { id: 'fargona_bozor', name: 'Farg‘ona Dehqon bozori', city: 'fargona', x: 1610, z: -265, radius: 160, color: '#06b6d4' },
  { id: 'fargona_fardu', name: 'FarDU · Istirohat bog‘i', city: 'fargona', x: 1935, z: 265, radius: 170, color: '#22c55e' },
];

// All famous Tashkent, Qamchiq & Farg‘ona landmarks right along drivable lanes!
export const LANDMARKS: LandmarkPoint[] = [
  { id: 'amir_temur', name: 'Amir Temur xiyoboni', district: 'Markaz', city: 'toshkent', x: 0, z: 36, type: 'monument', color: '#f59e0b' },
  { id: 'hotel_uzbekistan', name: 'O‘zbekiston mehmonxonasi', district: 'Markaz', city: 'toshkent', x: 54, z: -18, type: 'square', color: '#eab308' },
  { id: 'tv_tower', name: 'Toshkent Teleminorasi', district: 'Yunusobod', city: 'toshkent', x: 130, z: -335, type: 'tower', color: '#ef4444' },
  { id: 'nbc_center', name: 'Xalqaro Biznes Markazi (NBC)', district: 'Yunusobod', city: 'toshkent', x: 130, z: -260, type: 'business_center', color: '#06b6d4' },
  { id: 'minor_mosque', name: 'Minor masjidi', district: 'Yunusobod', city: 'toshkent', x: 0, z: -320, type: 'mosque', color: '#14b8a6' },
  { id: 'chorsu', name: 'Chorsu bozori', district: 'Eski Shahar', city: 'toshkent', x: -260, z: -240, type: 'bazaar', color: '#06b6d4' },
  { id: 'circus', name: 'Toshkent Sirki', district: 'Eski Shahar', city: 'toshkent', x: -390, z: -130, type: 'circus', color: '#06b6d4' },
  { id: 'hast_imom', name: 'Hazrati Imom majmuasi', district: 'Eski Shahar', city: 'toshkent', x: -130, z: -355, type: 'mosque', color: '#0ea5e9' },
  { id: 'tashkent_city', name: 'Tashkent City · Nest One', district: 'Tashkent City', city: 'toshkent', x: -130, z: -30, type: 'park', color: '#38bdf8' },
  { id: 'hilton_tashkent', name: 'Hilton · Musiqali favvora', district: 'Tashkent City', city: 'toshkent', x: -260, z: -30, type: 'hilton', color: '#facc15' },
  { id: 'oliy_majlis', name: 'Oliy Majlis (Parlament)', district: 'Markaz', city: 'toshkent', x: -260, z: 0, type: 'parliament', color: '#facc15' },
  { id: 'navoi_theater', name: 'Alisher Navoiy teatri', district: 'Markaz', city: 'toshkent', x: 0, z: 130, type: 'theater', color: '#f59e0b' },
  { id: 'humo_arena', name: 'Humo Arena', district: 'Tashkent City', city: 'toshkent', x: -130, z: 130, type: 'arena', color: '#38bdf8' },
  { id: 'paxtakor', name: 'Paxtakor stadioni', district: 'Markaz', city: 'toshkent', x: -130, z: 65, type: 'stadium', color: '#22c55e' },
  { id: 'bunyodkor', name: 'Bunyodkor (Milliy) stadioni', district: 'Chilonzor', city: 'toshkent', x: -390, z: 260, type: 'stadium', color: '#10b981' },
  { id: 'magic_city', name: 'Magic City', district: 'Chilonzor', city: 'toshkent', x: -260, z: 130, type: 'park', color: '#ec4899' },
  { id: 'ashxobod', name: 'Ashxobod bog‘i · Charxpalak', district: 'Mirzo Ulug‘bek', city: 'toshkent', x: 260, z: -130, type: 'wheel', color: '#f43f5e' },
  { id: 'mega_planet', name: 'Mega Planet · Yunusobod', district: 'Yunusobod', city: 'toshkent', x: 260, z: -390, type: 'mall', color: '#8b5cf6' },
  { id: 'samarqand_darvoza', name: 'Samarqand Darvoza', district: 'Eski Shahar', city: 'toshkent', x: -390, z: 0, type: 'mall', color: '#a855f7' },
  { id: 'oloy', name: 'Oloy bozori', district: 'Mirzo Ulug‘bek', city: 'toshkent', x: 130, z: -130, type: 'bazaar', color: '#f59e0b' },
  { id: 'buyuk_ipak', name: 'Buyuk Ipak Yo‘li', district: 'Mirzo Ulug‘bek', city: 'toshkent', x: 260, z: 0, type: 'station', color: '#10b981' },
  { id: 'shimoliy_vokzal', name: 'Shimoliy vokzal', district: 'Mirobod', city: 'toshkent', x: 130, z: 130, type: 'station', color: '#6366f1' },
  { id: 'aeroport', name: 'Toshkent Aeroporti', district: 'Sergeli', city: 'toshkent', x: 260, z: 390, type: 'airport', color: '#f97316' },
  { id: 'compass', name: 'Qo‘yliq · Compass', district: 'Bektemir', city: 'toshkent', x: 520, z: 130, type: 'mall', color: '#06b6d4' },
  // 960m Qamchiq Dovoni & Farg‘ona Landmarks!
  { id: 'qamchiq_choyxona', name: 'Qamchiq dovoni choyxonasi', district: 'Qamchiq', city: 'qamchiq', x: 1000, z: -15, type: 'park', color: '#eab308' },
  { id: 'fargona_gate', name: 'Farg‘ona darvozasi', district: 'Farg‘ona', city: 'fargona', x: 1480, z: 18, type: 'monument', color: '#10b981' },
  { id: 'al_fargoniy', name: 'Al-Farg‘oniy xiyoboni', district: 'Farg‘ona', city: 'fargona', x: 1740, z: 32, type: 'monument', color: '#22c55e' },
  { id: 'fargona_bozor', name: 'Farg‘ona Dehqon bozori', district: 'Farg‘ona', city: 'fargona', x: 1610, z: -260, type: 'bazaar', color: '#06b6d4' },
  { id: 'fardu', name: 'Farg‘ona Davlat Universiteti', district: 'Farg‘ona', city: 'fargona', x: 2000, z: -130, type: 'university', color: '#38bdf8' },
  { id: 'fargona_park', name: 'Farg‘ona Istirohat bog‘i', district: 'Farg‘ona', city: 'fargona', x: 1870, z: 260, type: 'park', color: '#10b981' },
  { id: 'fargona_city', name: 'Farg‘ona City maydoni', district: 'Farg‘ona', city: 'fargona', x: 2130, z: 0, type: 'square', color: '#f59e0b' },
  { id: 'fargona_station', name: 'Farg‘ona vokzali', district: 'Farg‘ona', city: 'fargona', x: 1610, z: 260, type: 'station', color: '#6366f1' },
];

export const RED_LIGHT_FINE_SOM = 100000;

export const ANGRY_TAXI_DRIVERS: Array<{
  name: string;
  gender: 'male' | 'female';
  voice: 'Puck' | 'Charon' | 'Fenrir';
  style: string;
}> = [
  { name: 'Baxtiyor taksichi', gender: 'male', voice: 'Fenrir', style: 'Impatient funny Tashkent taxi driver shouting through the window in lively Uzbek' },
  { name: 'Sherzod aka (Taksi)', gender: 'male', voice: 'Puck', style: 'Animated exasperated Uzbek cab driver scolding playfully in everyday Tashkent Uzbek' },
  { name: 'Farruh taksichi', gender: 'male', voice: 'Charon', style: 'Loud street-smart Uzbek taxi driver honking and complaining in Uzbek' },
];

export const ANGRY_TAXI_LINES: string[] = [
  'Ey uka, yo‘lni och! Yo‘lovchi kutib qoldi!',
  'Nima qilyapsan aka, mashinani chetga ol!',
  'Voy-ey, pravangni qayerdan olgansan?! Yo‘l ber!',
  'Signalni eshitmayapsanmi, shoshyapman!',
  'Yo‘lning o‘rtasida turib olding-ku, qimirla!',
  'Ey brat, bu seniki emas, Toshkentning yo‘li — o‘tkazib yubor!',
  'Sal qoldi-ku, ehtiyot bo‘l aka!',
  'Tormozni bossang chetroqda bos-da, tirbandlik qilma!',
  'Gazini bos uka, orqada butun qator kutib qoldi!',
  'Ey do‘st, qarab hayda! Bamperingni qirib qo‘yaman!',
];

export const PASSENGERS: PassengerProfile[] = [
  {
    id: 'aziz',
    name: 'Aziz aka',
    gender: 'male',
    voice: 'Puck',
    voiceStyle: 'Friendly, cheerful middle-aged Uzbek man in Tashkent speaking casually',
    shirtColor: 0x2563eb,
    pantsColor: 0x1e293b,
    hatColor: 0x111827,
    pickupLines: [
      'Assalomu alaykum aka! {dest}ga tezroq yetib boraylik, iltimos.',
      'Salom uka! Ishlar yaxshimi? {dest} tomonga haydang.',
      'Assalomu alaykum! {dest}ga shoshilyapman, gazni bosing aka!',
    ],
    chatLines: [
      'Toshkentimiz kundan-kunga chiroyli bo‘lib boryapti-a, aka!',
      'Aka, taksi ishlari zo‘rmi? Bugun yo‘lovchilar ko‘p ekan!',
      'Tushlikka palovga ulgursam zo‘r bo‘lardi!',
    ],
    speedLines: [
      'Voy aka, sekinroq haydang! Uchib ketyapmiz-ku!',
      'Hay-hay, aka, ehtiyot bo‘ling, choy to‘kilmasin!',
    ],
    driftLines: [
      'Ana shunga aytadi Toshkent drifti deb!',
      'Voy-bo‘y, aka zo‘r burildingiz-ku!',
    ],
    dropoffLines: [
      'Rahmat aka, baraka toping! Pulini oling.',
      'Sog‘ bo‘ling uka, zo‘r haydadingiz!',
    ],
  },
  {
    id: 'madina',
    name: 'Madina opa',
    gender: 'female',
    voice: 'Kore',
    voiceStyle: 'Warm, polite Uzbek woman speaking clearly in everyday Tashkent Uzbek',
    shirtColor: 0x0d9488,
    pantsColor: 0x334155,
    pickupLines: [
      'Assalomu alaykum! {dest}ga olib bora olasizmi?',
      'Yaxshimisiz? Menga {dest} tarafga borishim kerak edi.',
      'Salom aka, {dest}ga iltimos, tinch haydab borsak bo‘ldi.',
    ],
    chatLines: [
      'Bugun havo ajoyib ekan, ayniqsa xiyobonda sayr qilishga!',
      'Mashinangiz juda ozoda ekan, rahmat aka.',
      'Chorsuda issiq patir olsam bolalar xursand bo‘ladi.',
    ],
    speedLines: [
      'Iltimos, sal sekinroq haydang, qo‘rqyapman.',
      'Aka, qoidalarga rioya qilib haydasangiz yaxshi bo‘lardi.',
    ],
    driftLines: [
      'Voy! Sekinroq buriling-da, aka!',
      'Aka, choyxona emas-ku, ehtiyot bo‘ling!',
    ],
    dropoffLines: [
      'Katta rahmat, ishingizga baraka bersin!',
      'Rahmat aka, yetib keldik. Salomat bo‘ling!',
    ],
  },
  {
    id: 'jasur',
    name: 'Jasur',
    gender: 'male',
    voice: 'Fenrir',
    voiceStyle: 'Energetic young Uzbek guy in his early 20s excited to go fast',
    shirtColor: 0xea580c,
    pantsColor: 0x0f172a,
    pickupLines: [
      'Assalomu alaykum bratan! {dest}ga uchirib bering, kech qolyapman!',
      'Salom aka! {dest}ga boramiz, mashina zo‘r ekan-a!',
      'Bratan, {dest}ga qisqa yo‘ldan haydaylik!',
    ],
    chatLines: [
      'Bratan, musiqani sal ko‘tarib qo‘ysak bo‘ladimi?',
      'Yaqinda men ham o‘zimga Malibu 2 olaman nasib bo‘lsa!',
      'Toshkent City kechqurun vashshe chiroyli ko‘rinadi!',
    ],
    speedLines: [
      'Zo‘r ketyapti aka, mana buni tezlik desa bo‘ladi!',
      'O‘ho‘! Yana bosavering bratan!',
    ],
    driftLines: [
      'Uraaa! Toshkent drifti! Yana bitta aka!',
      'Vauv, brat, dahshat burilish bo‘ldi!',
    ],
    dropoffLines: [
      'Gap yo‘q aka, besh yulduz! Rahmat!',
      'Malades bratan, vaqtida yetdik!',
    ],
  },
  {
    id: 'dilnoza',
    name: 'Dilnoza',
    gender: 'female',
    voice: 'Zephyr',
    voiceStyle: 'Young polite Uzbek university student speaking gently',
    shirtColor: 0xec4899,
    pantsColor: 0x1e293b,
    pickupLines: [
      'Assalomu alaykum! Iltimos, {dest}ga yetkazib qo‘yasizmi?',
      'Salom aka, darsga shoshilyapman, {dest}ga haydang.',
      'Yaxshimisiz, {dest} oldiga to‘xtatib bering.',
    ],
    chatLines: [
      'Bugun imtihonim bor edi, inshaalloh besh olaman!',
      'Aka, qizil svetoforda to‘xtaylik, YPX turgan bo‘lishi mumkin.',
      'Bu mashina judayam qulay ekan, rahmat!',
    ],
    speedLines: [
      'Aka, sal ehtiyotkorroq haydang, iltimos.',
      'Voy, juda tez ketayapmiz-ku!',
    ],
    driftLines: [
      'Voy, boshim aylanib ketdi-ku!',
      'Aka, ehtiyot bo‘lib buriling iltimos.',
    ],
    dropoffLines: [
      'Katta rahmat aka, kuningiz xayrli o‘tsin!',
      'Rahmat, juda tez yetib keldik!',
    ],
  },
  {
    id: 'rustam',
    name: 'Rustam bobo',
    gender: 'male',
    voice: 'Charon',
    voiceStyle: 'Calm, wise elderly Uzbek grandfather speaking warmly and slowly',
    shirtColor: 0x475569,
    pantsColor: 0x1f2937,
    hatColor: 0x0f172a,
    pickupLines: [
      'Assalomu alaykum bolam. {dest} tarafga olib borib qo‘y.',
      'Baraka top o‘g‘lim, {dest}ga bemalol haydab boraver.',
      'Salomat bo‘l bolam, choyxonaga — {dest}ga boramiz.',
    ],
    chatLines: [
      'Yoshligimda Amir Temur xiyobonida daraxtlar kichkina edi, bolam.',
      'Halol mehnat qil, o‘g‘lim, shunda baraka ko‘p bo‘ladi!',
      'Yo‘l qoidasini hurmat qilgan haydovchi hech qachon yutqazmaydi.',
    ],
    speedLines: [
      'Shoshma bolam, sekinroq hayda, hammamiz yetib olamiz.',
      'O‘g‘lim, Toshkent ko‘chalarida ehtiyot bo‘lish kerak.',
    ],
    driftLines: [
      'Astaghfirulloh bolam, bunaqa keskin burilma.',
      'Shoshma o‘g‘lim, tinchroq hayda.',
    ],
    dropoffLines: [
      'Baraka top bolam, umring uzoq bo‘lsin. Mana puli.',
      'Rahmat o‘g‘lim, ishlaringga omad tilayman.',
    ],
  },
];

export const SHOP_ITEMS: ShopItemSpec[] = [
  {
    id: 'non_choy',
    name: 'Issiq non va ko‘k choy',
    price: 35000,
    description: 'Toshkent tandir noni va choynak choy. Reyting va kayfiyatni ko‘taradi.',
    effectLabel: '+0.2 reyting',
    color: '#f59e0b',
    consumable: true,
  },
  {
    id: 'energy',
    name: 'Energetik ichimlik',
    price: 45000,
    description: 'Keyingi 2 ta safarda dvigatel tezlanishi va maksimal tezlikni oshiradi.',
    effectLabel: '+15% tezlik (2 safar)',
    color: '#10b981',
    consumable: true,
  },
  {
    id: 'air_freshener',
    name: 'Avto atir (Premium)',
    price: 65000,
    description: 'Salon xushbo‘y bo‘ladi va yo‘lovchilar ko‘proq choypul qoldiradi.',
    effectLabel: '+12% daromad',
    color: '#06b6d4',
  },
  {
    id: 'phone_charger',
    name: 'Tez zaryadlovchi',
    price: 90000,
    description: 'Yo‘lovchilar telefonini zaryadlab oladi va doim 5 yulduz qo‘yadi.',
    effectLabel: '+10% choypul',
    color: '#6366f1',
  },
  {
    id: 'dashcam',
    name: 'Videoregistrator',
    price: 250000,
    description: 'Svetofor va to‘qnashuv jarimalarini 40% ga kamaytiradi.',
    effectLabel: '-40% jarima',
    color: '#3b82f6',
  },
  {
    id: 'radar_detector',
    name: 'Antiradar Pro',
    price: 450000,
    description: 'YPX radarlari haqida oldindan ogohlantiradi va jarimani 65% kamaytiradi.',
    effectLabel: '-65% YPX jarima',
    color: '#ef4444',
  },
  {
    id: 'fridge',
    name: 'Uy muzlatgichi (Smart)',
    price: 380000,
    description: 'Katta ikki eshikli muzlatgich — uy oshxonasiga o‘rnatiladi va oziq-ovqat saqlaydi.',
    effectLabel: 'Uy muzlatgichi',
    color: '#38bdf8',
  },
];

export const SHOP_MAP = Object.fromEntries(SHOP_ITEMS.map((i) => [i.id, i])) as Record<
  ShopItemSpec['id'],
  ShopItemSpec
>;

export const SERVICE_LOCATIONS = {
  bank: { id: 'bank', name: 'Kapitalbank', x: 175, z: 0, color: '#38bdf8' },
  shop: { id: 'shop', name: 'Korzinka Magazin', x: -98, z: -20, color: '#22c55e' },
  mafia_boss: { id: 'mafia_boss', name: 'Mafiya uchrashuvi', x: 260, z: -260, color: '#ef4444' },
  mafia_pickup: { id: 'mafia_pickup', name: 'Chamadan (Oka)', x: -260, z: -260, color: '#f59e0b' },
  mafia_dropoff: { id: 'mafia_dropoff', name: 'Maxfiy manzil (2 mln)', x: 390, z: 260, color: '#ec4899' },
  park: { id: 'park', name: 'Istirohat bog‘i (Attraksionlar)', x: 0, z: 730, color: '#f43f5e' },
  ispania: { id: 'ispania', name: 'Ispaniya · Plaza Mayor', x: 200, z: 1250, color: '#f97316' },
  dubai: { id: 'dubai', name: 'Dubay · Burj Khalifa & Marina', x: 1080, z: 1150, color: '#22d3ee' },
};

export const MAFIA_REWARD_SOM = 2000000;
export const MAFIA_CAUGHT_FINE_SOM = 250000;
export const YPX_SPEED_FINE_SOM = 150000;
export const MAX_LOAN_DEBT_SOM = 2000000;

export const MAFIA_OFFER_VOICE = {
  name: 'Mafiya',
  voice: 'Charon' as const,
  voiceStyle: 'Deep, calm, mysterious Uzbek boss speaking low and serious',
  gender: 'male' as const,
  text: 'Men mafiyaman! Bitta yukni olib borib bersang, senga 2 million so‘m beraman. Rozimisan?',
};

export const MAFIA_PICKUP_VOICE = {
  name: 'Sirli oka',
  voice: 'Fenrir' as const,
  voiceStyle: 'Urgent, quiet Uzbek courier handing over a secret briefcase',
  gender: 'male' as const,
  text: 'Mana chamadan! Tezroq manzilga yetkaz, politsiya orqangdan quvyapti!',
};

export const MAFIA_DONE_VOICE = {
  name: 'Mafiya',
  voice: 'Charon' as const,
  voiceStyle: 'Satisfied deep Uzbek boss paying reward',
  gender: 'male' as const,
  text: 'Barakalla uka! Chamadon yetib keldi, mana 2 million so‘mingni ol!',
};

export const YPX_WARN_LINES = [
  'Diqqat! YPX! Tezlikni pasaytiring va yo‘l chetida to‘xtang!',
  'Haydovchi, qoidani buzdingiz! Davlat raqamingiz qayd etildi!',
];

export const UZBEKISTAN_OUTLINE: Array<[number, number]> = [
  [0.06, 0.28],
  [0.18, 0.16],
  [0.29, 0.22],
  [0.37, 0.31],
  [0.49, 0.34],
  [0.64, 0.29],
  [0.74, 0.25],
  [0.82, 0.36],
  [0.95, 0.38],
  [0.92, 0.48],
  [0.81, 0.51],
  [0.73, 0.62],
  [0.68, 0.78],
  [0.62, 0.85],
  [0.54, 0.74],
  [0.44, 0.64],
  [0.34, 0.62],
  [0.23, 0.54],
  [0.12, 0.44],
];

export const UZBEKISTAN_CITIES: Array<{ name: string; x: number; y: number; capital?: boolean }> = [
  { name: 'Nukus', x: 0.18, y: 0.28 },
  { name: 'Xiva', x: 0.26, y: 0.43 },
  { name: 'Buxoro', x: 0.45, y: 0.53 },
  { name: 'Samarqand', x: 0.58, y: 0.51 },
  { name: 'Qarshi', x: 0.57, y: 0.65 },
  { name: 'Termiz', x: 0.63, y: 0.79 },
  { name: 'Toshkent', x: 0.77, y: 0.34, capital: true },
  { name: 'Namangan', x: 0.87, y: 0.36 },
  { name: 'Farg‘ona', x: 0.9, y: 0.43 },
  { name: 'Andijon', x: 0.93, y: 0.39 },
];

export const SAVE_STORAGE_KEY = 'toshkent_taxi_3d_save_v1';
export const SAVE_BACKUP_KEY = 'toshkent_taxi_3d_save_v1_backup';
export const INITIAL_MONEY = 450000;
export const TANK_LITERS = 50;

export const POLICE_OFFICER_GALLERY: Array<{ src: string; label: string }> = [
  { src: '/assets/aistudio/Police_Officer_front_db3dee2d.png', label: 'YPX Inspektori (Oldi)' },
  { src: '/assets/aistudio/Police_Officer_front_3q_v2_3d41bba4.png', label: 'YPX Inspektori (3/4)' },
  { src: '/assets/aistudio/Police_Officer_Mint_front_9852e31d.png', label: 'YPX Patrol (Oldi)' },
  { src: '/assets/aistudio/Police_Officer_Mint_front_3q_v2_99c8fe34.png', label: 'YPX Patrol (3/4)' },
];

export const PARK_AND_CHARACTER_GALLERY: Array<{ src: string; label: string }> = [
  { src: '/assets/aistudio/Carousel_front_3q_c63534af.png', label: 'Karusel (3/4)' },
  { src: '/assets/aistudio/Carousel_side_f253584f.png', label: 'Karusel (Yon)' },
  { src: '/assets/aistudio/Drop_Tower_front_3q_08bb1fb2.png', label: 'Tushish minorasi (3/4)' },
  { src: '/assets/aistudio/Drop_Tower_side_11d47d66.png', label: 'Tushish minorasi (Yon)' },
  { src: '/assets/aistudio/Roller_Coaster_front_3q_46b8e00b.png', label: 'Amerika tepaliklari (3/4)' },
  { src: '/assets/aistudio/Roller_Coaster_side_41193ff3.png', label: 'Amerika tepaliklari (Yon)' },
  { src: '/assets/aistudio/Horse_front_3q_4ed36b0e.png', label: 'Ot (3/4)' },
  { src: '/assets/aistudio/Horse_side_96bd84b4.png', label: 'Ot (Yon)' },
  { src: '/assets/aistudio/Teen_Girl_front_e8367e63.png', label: 'Yosh bola / O‘smir (Oldi)' },
  { src: '/assets/aistudio/Teen_Girl_front_3q_v2_3e4575cf.png', label: 'Yosh bola / O‘smir (3/4)' },
  { src: '/assets/aistudio/Man_front_adcc0b1f.png', label: 'Erkak personaj (Oldi)' },
  { src: '/assets/aistudio/Man_front_3q_v2_66e24e60.png', label: 'Erkak personaj (3/4)' },
];

export const VISUAL_TUNING_OPTIONS = {
  rims: [
    { id: 'classic', label: 'Klassik', price: 0, swatch: '#cbd5e1' },
    { id: 'sport', label: 'Sport Titanium', price: 85000, swatch: '#64748b' },
    { id: 'black', label: 'Matte Qora', price: 110000, swatch: '#1e293b' },
    { id: 'bronze', label: 'Bronza Alloy', price: 135000, swatch: '#b45309' },
    { id: 'gold', label: '24K Oltin', price: 165000, swatch: '#eab308' },
    { id: 'chrome', label: 'Xrom Ko‘zgu', price: 195000, swatch: '#f8fafc' },
    { id: 'carbon', label: 'Karbon Pro', price: 245000, swatch: '#0f172a' },
  ],
  spoiler: [
    { id: 'none', label: 'Yo‘q', price: 0 },
    { id: 'lip', label: 'Lip spoyler', price: 95000 },
    { id: 'gt', label: 'GT Sport', price: 185000 },
    { id: 'aero', label: 'Aerodinamik qanot', price: 290000 },
  ],
  bumper: [
    { id: 'stock', label: 'Standart', price: 0 },
    { id: 'sport', label: 'AMG/Sport', price: 160000 },
  ],
  headlights: [
    { id: 'warm', label: 'Issiq oq', price: 0, swatch: '#fff3c4' },
    { id: 'xenon', label: 'Ksenon ko‘k', price: 75000, swatch: '#7dd3fc' },
    { id: 'amber', label: 'Sariq LED', price: 65000, swatch: '#fbbf24' },
  ],
  tint: [
    { id: 'light', label: 'Yengil', price: 0, swatch: '#334155' },
    { id: 'dark', label: 'Tanirovka', price: 120000, swatch: '#1e293b' },
    { id: 'black', label: '100% Qora', price: 210000, swatch: '#020617' },
  ],
  interior: [
    { id: 'dark', label: 'Qora salon', price: 0, swatch: '#1e293b' },
    { id: 'beige', label: 'Bej koja', price: 130000, swatch: '#d6c3a5' },
    { id: 'red', label: 'Qizil sport', price: 165000, swatch: '#b91c1c' },
    { id: 'blue', label: 'Ko‘k lyuks', price: 155000, swatch: '#1d4ed8' },
  ],
  underglow: [
    { id: 'none', label: 'O‘chirilgan', price: 0, swatch: '#0f172a' },
    { id: 'cyan', label: 'Moviy neon', price: 110000, swatch: '#22d3ee' },
    { id: 'blue', label: 'Elektr ko‘k', price: 115000, swatch: '#3b82f6' },
    { id: 'ice', label: 'Muz havorang', price: 120000, swatch: '#bae6fd' },
    { id: 'emerald', label: 'Yashil neon', price: 120000, swatch: '#10b981' },
    { id: 'purple', label: 'Binafsha neon', price: 125000, swatch: '#a855f7' },
    { id: 'pink', label: 'Pushti (Vice)', price: 135000, swatch: '#ec4899' },
    { id: 'red', label: 'Qizil neon', price: 130000, swatch: '#f43f5e' },
    { id: 'orange', label: 'Olov apelsin', price: 130000, swatch: '#f97316' },
    { id: 'gold', label: 'Oltin neon', price: 145000, swatch: '#facc15' },
    { id: 'white', label: 'Oq LED lyuks', price: 150000, swatch: '#f8fafc' },
    { id: 'rainbow', label: 'RGB Kamalak', price: 260000, swatch: '#38bdf8' },
  ],
} as const;

export const FURNITURE_ITEMS: Array<{
  id: 'rug_uzbek' | 'tv_pro' | 'ac_split' | 'plant_ficus' | 'lamp_floor' | 'massage_chair';
  name: string;
  room: string;
  price: number;
  description: string;
  color: string;
}> = [
  {
    id: 'rug_uzbek',
    name: 'Samarqand gilami',
    room: 'Mehmonxona',
    price: 180000,
    description: 'Naqshli milliy qizil gilam — mehmonxonaga issiqlik beradi.',
    color: '#b91c1c',
  },
  {
    id: 'plant_ficus',
    name: 'Dekorativ fikus',
    room: 'Mehmonxona',
    price: 95000,
    description: 'Xonaga toza havo va yashillik olib kiradi.',
    color: '#16a34a',
  },
  {
    id: 'lamp_floor',
    name: 'Zamonaviy torsher',
    room: 'Mehmonxona',
    price: 140000,
    description: 'Kechki payt shinam issiq yorug‘lik taratadi.',
    color: '#f59e0b',
  },
  {
    id: 'ac_split',
    name: 'Konditsioner (Inverter)',
    room: 'Yotoqxona',
    price: 380000,
    description: 'Yozda salqin, qishda issiq — zamonaviy uy qulayligi.',
    color: '#38bdf8',
  },
  {
    id: 'tv_pro',
    name: '4K Smart TV 75"',
    room: 'Mehmonxona',
    price: 550000,
    description: 'Katta ekranli kinoteatr televizori.',
    color: '#6366f1',
  },
  {
    id: 'massage_chair',
    name: 'Massaj kreslosi',
    room: 'Mehmonxona',
    price: 720000,
    description: 'Og‘ir smenadan keyin charchoqni chiqarish uchun.',
    color: '#d97706',
  },
];

export const GAS_STATIONS: Array<{
  id: string;
  name: string;
  city: 'toshkent' | 'qamchiq' | 'fargona';
  x: number;
  z: number;
  pricePerLiter: number;
}> = [
  { id: 'gs_markaz', name: 'UNG Petro Markaz', city: 'toshkent', x: 34, z: 72, pricePerLiter: 9500 },
  { id: 'gs_chilonzor', name: 'Lukoil Chilonzor', city: 'toshkent', x: -222, z: 102, pricePerLiter: 10200 },
  { id: 'gs_yunusobod', name: 'UzGasOil Yunusobod', city: 'toshkent', x: 222, z: -228, pricePerLiter: 9800 },
  { id: 'gs_qamchiq1', name: 'Qamchiq Metan-1', city: 'qamchiq', x: 740, z: 17, pricePerLiter: 8500 },
  { id: 'gs_qamchiq2', name: 'Qamchiq Metan-2', city: 'qamchiq', x: 1260, z: 17, pricePerLiter: 8500 },
  { id: 'gs_fargona', name: 'Farg‘ona Oil', city: 'fargona', x: 1642, z: 102, pricePerLiter: 9400 },
];

export const SHOP_LOCATIONS: Array<{
  id: string;
  name: string;
  brand: string;
  x: number;
  z: number;
  color: string;
}> = [
  { id: 'korzinka', name: 'Korzinka Magazin', brand: 'Korzinka', x: SERVICE_LOCATIONS.shop.x, z: SERVICE_LOCATIONS.shop.z, color: '#22c55e' },
  { id: 'havas', name: 'Havas Chilonzor', brand: 'Havas', x: -300, z: 162, color: '#f59e0b' },
  { id: 'makro', name: 'Makro Farg‘ona', brand: 'Makro', x: 1698, z: -102, color: '#0ea5e9' },
];

export const CAFE_ITEMS: Array<{
  id: 'osh' | 'lagmon' | 'shashlik' | 'somsa' | 'choy' | 'limonad';
  name: string;
  price: number;
  healthRestore: number;
  color: string;
  steam: boolean;
  description: string;
}> = [
  { id: 'osh', name: 'Toshkent oshi', price: 45000, healthRestore: 38, color: '#f59e0b', steam: true, description: 'Issiq palov, qazi va mayiz bilan — kuch va sog‘liq beradi.' },
  { id: 'lagmon', name: 'Uyg‘ur lag‘mon', price: 38000, healthRestore: 30, color: '#ef4444', steam: true, description: 'Qo‘lda cho‘zilgan xamir va mazali qayla.' },
  { id: 'shashlik', name: 'Qo‘y shashlik (2 six)', price: 52000, healthRestore: 42, color: '#b45309', steam: true, description: 'Ko‘mirda pishirilgan issiq kabob va piyoz.' },
  { id: 'somsa', name: 'Tandir somsa', price: 18000, healthRestore: 16, color: '#d97706', steam: true, description: 'Qarsildoq issiq tandir somsa.' },
  { id: 'choy', name: 'Ko‘k choy (choynak)', price: 15000, healthRestore: 14, color: '#10b981', steam: true, description: 'Limonli xushbo‘y issiq choy.' },
  { id: 'limonad', name: 'Muzdek limonad', price: 20000, healthRestore: 12, color: '#38bdf8', steam: false, description: 'Salqin ichimlik, issiq kunda tetiklashtiradi.' },
];

export const OUTFITS: Array<{
  id: 'classic_dark' | 'toshkent_green' | 'sport_blue' | 'gold_luxury' | 'burgundy_jacket' | 'summer_white';
  name: string;
  price: number;
  jacketHex: number;
  shirtHex: number;
  pantsHex: number;
  cssSwatch: string;
  description: string;
}> = [
  { id: 'classic_dark', name: 'Klassik qora', price: 0, jacketHex: 0x0f172a, shirtHex: 0xfacc15, pantsHex: 0x1e3a8a, cssSwatch: '#0f172a', description: 'Toshkent taksistining klassik uslubi.' },
  { id: 'toshkent_green', name: 'Zumrad yashil', price: 120000, jacketHex: 0x065f46, shirtHex: 0xfef3c7, pantsHex: 0x1e293b, cssSwatch: '#059669', description: 'Zamonaviy shahar kurtkasi va qulay shim.' },
  { id: 'sport_blue', name: 'Sport ko‘k', price: 150000, jacketHex: 0x1d4ed8, shirtHex: 0xffffff, pantsHex: 0x0f172a, cssSwatch: '#2563eb', description: 'Yengil sport uslubidagi kiyim.' },
  { id: 'burgundy_jacket', name: 'Bordo kurtka', price: 190000, jacketHex: 0x881337, shirtHex: 0xfde68a, pantsHex: 0x1c1917, cssSwatch: '#be123c', description: 'Kechki sayr uchun zamonaviy bordo kurtka.' },
  { id: 'summer_white', name: 'Oq yozgi', price: 140000, jacketHex: 0xe2e8f0, shirtHex: 0x0ea5e9, pantsHex: 0x334155, cssSwatch: '#e2e8f0', description: 'Issiq kunlar uchun yorqin yozgi kiyim.' },
  { id: 'gold_luxury', name: 'Lyuks oltin', price: 320000, jacketHex: 0xb45309, shirtHex: 0x0f172a, pantsHex: 0x18181b, cssSwatch: '#f59e0b', description: 'VIP mijozlar uchun hashamatli kostyum.' },
];

export const PHARMACY_ITEMS: Array<{
  id: 'vitamin' | 'painkiller' | 'first_aid' | 'herbal_tea';
  name: string;
  price: number;
  healAmount: number;
  color: string;
  description: string;
}> = [
  { id: 'vitamin', name: 'Vitamin kompleksi', price: 25000, healAmount: 20, color: '#f59e0b', description: 'Kunlik quvvat va immunitet uchun (+20 HP).' },
  { id: 'herbal_tea', name: 'Dorivor o‘tli choy', price: 30000, healAmount: 28, color: '#10b981', description: 'Tinchlantiruvchi va tetiklashtiruvchi (+28 HP).' },
  { id: 'painkiller', name: 'Tez ta’sir qiluvchi dori', price: 55000, healAmount: 45, color: '#0ea5e9', description: 'Charchoq va og‘riqni tez oladi (+45 HP).' },
  { id: 'first_aid', name: 'Birinchi yordam to‘plami', price: 95000, healAmount: 100, color: '#22c55e', description: 'Sog‘liqni to‘liq 100% tiklaydi (+100 HP).' },
];

export const LIFE_LOCATIONS = {
  bank: { id: 'bank', name: 'Kapitalbank', x: 175, z: -20, color: '#38bdf8' },
  cafe: { id: 'cafe', name: 'Milliy Kafe', x: 46, z: -20, color: '#f59e0b' },
  clothing: { id: 'clothing', name: 'Moda Butik', x: -46, z: 22, color: '#ec4899' },
  pharmacy: { id: 'pharmacy', name: 'Apteka 24/7', x: 46, z: 22, color: '#10b981' },
};



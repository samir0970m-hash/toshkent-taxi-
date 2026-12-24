export type YandexTariffId = 'start' | 'comfort' | 'comfort_plus' | 'business' | 'electro' | 'delivery';
export type YandexOrderKind = 'taxi' | 'eats' | 'delivery' | 'market';
export type YandexPaymentMethod = 'cash' | 'card' | 'plus';

export interface YandexTariffSpec {
  id: YandexTariffId;
  name: string;
  subtitle: string;
  baseFare: number;
  perMeter: number;
  etaMin: number;
  carLabel: string;
  previewImg: string;
  accent: string;
}

export interface YandexPlace {
  id: string;
  name: string;
  city: 'toshkent' | 'samarqand' | 'buxoro' | 'xiva' | 'fargona';
  cityLabel: string;
  x: number;
  z: number;
}

export interface YandexEatsItem {
  id: string;
  name: string;
  vendor: string;
  price: number;
  etaMin: number;
  healthRestore: number;
  hungerRestore: number;
  energyRestore: number;
  badge: string;
  emoji: string;
}

export interface YandexLavkaItem {
  id: string;
  name: string;
  category: string;
  price: number;
  fridgeAdd?: number;
  energyRestore?: number;
  description: string;
  emoji: string;
}

export interface YandexIncomingOrder {
  id: string;
  kind: YandexOrderKind;
  tariff: YandexTariffId;
  passengerName: string;
  pickupLabel: string;
  pickupX: number;
  pickupZ: number;
  dropoffLabel: string;
  dropoffX: number;
  dropoffZ: number;
  distanceMeters: number;
  surge: number;
  fare: number;
  xpReward: number;
  payment: YandexPaymentMethod;
  note: string;
}

export interface YandexMediaItem {
  id: string;
  src: string;
  title: string;
  category: 'gif' | 'matiz' | 'city' | 'cars';
  caption: string;
}

export const YANDEX_TARIFFS: YandexTariffSpec[] = [
  {
    id: 'start',
    name: 'Start',
    subtitle: 'Daewoo Matiz · Eng arzon',
    baseFare: 9000,
    perMeter: 45,
    etaMin: 2,
    carLabel: 'Daewoo Matiz (01 777 AAA)',
    previewImg: '/assets/aistudio/_______Matiz____________________e2c3a7bf.png',
    accent: '#ffcc00',
  },
  {
    id: 'comfort',
    name: 'Komfort',
    subtitle: 'Chevrolet Cobalt / Nexia 3',
    baseFare: 14000,
    perMeter: 65,
    etaMin: 3,
    carLabel: 'Chevrolet Cobalt · Konditsioner',
    previewImg: '/assets/aistudio/download_d7b11367.jpg',
    accent: '#22c55e',
  },
  {
    id: 'comfort_plus',
    name: 'Komfort+',
    subtitle: 'Chevrolet Gentra / Malibu',
    baseFare: 21000,
    perMeter: 90,
    etaMin: 4,
    carLabel: 'Chevrolet Gentra · Keng salon',
    previewImg: '/assets/aistudio/download_c4284e87.jpg',
    accent: '#0ea5e9',
  },
  {
    id: 'business',
    name: 'Biznes',
    subtitle: 'Malibu 2 / Kia K5 / G63',
    baseFare: 38000,
    perMeter: 140,
    etaMin: 5,
    carLabel: 'VIP Sedan · Shaxsiy haydovchi',
    previewImg: '/assets/aistudio/download_618f8b3f.jpg',
    accent: '#f59e0b',
  },
  {
    id: 'electro',
    name: 'Elektro',
    subtitle: 'Ekologik jimjit yurish',
    baseFare: 18000,
    perMeter: 72,
    etaMin: 4,
    carLabel: 'EV Elektro Taxi · Nol chiqindi',
    previewImg: '/assets/aistudio/________________________________ef086655.png',
    accent: '#14b8a6',
  },
  {
    id: 'delivery',
    name: 'Dostavka',
    subtitle: 'Tezkor kuryer / posilka',
    baseFare: 12000,
    perMeter: 50,
    etaMin: 2,
    carLabel: 'Yandex Kuryer · Eshikkacha',
    previewImg: '/assets/aistudio/matiz_orqasi_de5a8fb5.png',
    accent: '#fb923c',
  },
];

export const YANDEX_PLACES: YandexPlace[] = [
  { id: 'toshkent_city', name: 'Toshkent City & Boulevard', city: 'toshkent', cityLabel: 'Toshkent', x: -120, z: -40 },
  { id: 'amir_temur', name: 'Amir Temur Xiyoboni', city: 'toshkent', cityLabel: 'Toshkent', x: 0, z: 36 },
  { id: 'chorsu', name: 'Chorsu Bozori', city: 'toshkent', cityLabel: 'Toshkent', x: -240, z: -180 },
  { id: 'airport', name: 'Toshkent Xalqaro Aeroporti', city: 'toshkent', cityLabel: 'Toshkent', x: 180, z: 220 },
  { id: 'korzinka', name: 'Korzinka Supermarket', city: 'toshkent', cityLabel: 'Toshkent', x: 64, z: 28 },
  { id: 'registon', name: 'Registon Maydoni', city: 'samarqand', cityLabel: 'Samarqand', x: 1120, z: -320 },
  { id: 'gur_emir', name: 'Amir Temur Maqbarasi', city: 'samarqand', cityLabel: 'Samarqand', x: 1020, z: -260 },
  { id: 'poi_kalyon', name: 'Poi-Kalyon Majmuasi', city: 'buxoro', cityLabel: 'Buxoro', x: -1120, z: -320 },
  { id: 'ichan_qala', name: 'Ichan Qal’a (Xiva)', city: 'xiva', cityLabel: 'Xiva', x: -1620, z: 420 },
  { id: 'fargona_center', name: 'Farg‘ona Markazi', city: 'fargona', cityLabel: 'Farg‘ona', x: 960, z: 120 },
];

export const YANDEX_EATS_MENU: YandexEatsItem[] = [
  { id: 'eats_osh', name: 'Toshkent Osh (To‘y oshi)', vendor: 'Besh Qozon', price: 38000, etaMin: 18, healthRestore: 18, hungerRestore: 48, energyRestore: 22, badge: 'Hit', emoji: '🍚' },
  { id: 'eats_lagmon', name: 'Uyg‘ur Lag‘mon', vendor: 'Chorsu Oshxona', price: 34000, etaMin: 20, healthRestore: 16, hungerRestore: 44, energyRestore: 18, badge: 'Issiq', emoji: '🍜' },
  { id: 'eats_shashlik', name: 'Jigar & Qiyma Shashlik (4x)', vendor: 'Samarqand Grill', price: 56000, etaMin: 22, healthRestore: 24, hungerRestore: 56, energyRestore: 26, badge: 'Top', emoji: '🍢' },
  { id: 'eats_somsa', name: 'Tandir Somsa (3x)', vendor: 'Milliy Non', price: 24000, etaMin: 12, healthRestore: 10, hungerRestore: 30, energyRestore: 14, badge: 'Tez', emoji: '🥟' },
  { id: 'eats_lavash', name: 'Evos Tandir Lavash', vendor: 'EVOS Express', price: 32000, etaMin: 15, healthRestore: 12, hungerRestore: 40, energyRestore: 16, badge: 'Yangi', emoji: '🌯' },
  { id: 'eats_pizza', name: 'Pepperoni Pizza 32cm', vendor: 'Bellissimo', price: 69000, etaMin: 24, healthRestore: 20, hungerRestore: 62, energyRestore: 25, badge: 'Combo', emoji: '🍕' },
  { id: 'eats_burger', name: 'Black Beef Burger Set', vendor: 'Street 77', price: 49000, etaMin: 19, healthRestore: 15, hungerRestore: 46, energyRestore: 20, badge: 'Chef', emoji: '🍔' },
  { id: 'eats_tea', name: 'Ko‘k Choy + Navvot & Limon', vendor: 'Rayhon Choyxona', price: 14000, etaMin: 10, healthRestore: 12, hungerRestore: 8, energyRestore: 30, badge: '+Energiya', emoji: '🍵' },
];

export const YANDEX_LAVKA_ITEMS: YandexLavkaItem[] = [
  { id: 'lavka_grocery', name: 'Oila oziq-ovqat to‘plami', category: 'Lavka', price: 45000, fridgeAdd: 3, energyRestore: 12, description: 'Uydagi muzlatgichga +3 mahsulot', emoji: '🛒' },
  { id: 'lavka_water', name: 'Gazsiz suv 5L + sharbat', category: 'Ichimlik', price: 18000, energyRestore: 22, description: 'Tez chanqoq va charchoqni oladi', emoji: '💧' },
  { id: 'lavka_energy', name: 'Energy Boost Pack (2x)', category: 'Energiya', price: 28000, energyRestore: 45, description: 'Haydovchi energiyasini +45% tiklaydi', emoji: '⚡' },
  { id: 'lavka_bakery', name: 'Issiq patir & qaymoq', category: 'Nonushta', price: 26000, fridgeAdd: 2, energyRestore: 18, description: 'Ertalabki mazali to‘plam (+2 muzlatgich)', emoji: '🥖' },
  { id: 'lavka_care', name: 'Avto yuvish va salon spreyi', category: 'Avto Market', price: 35000, description: 'Mashina salonini tozalaydi va porlatadi', emoji: '🧴' },
  { id: 'lavka_med', name: 'Uy dori qutisi (Mini)', category: 'Dorixona', price: 32000, energyRestore: 30, description: 'Sog‘liq va kuchga tezkor yordam', emoji: '🩹' },
];

export const YANDEX_PROMO_CODES: Record<string, { discount: number; label: string }> = {
  TOSHKENT: { discount: 0.2, label: 'Toshkent -20%' },
  YANDEX: { discount: 0.15, label: 'Yandex Go -15%' },
  UZB2026: { discount: 0.25, label: 'Maxsus -25%' },
};

export const USER_MEDIA_GALLERY: YandexMediaItem[] = [
  { id: 'gif_1', src: '/assets/aistudio/download_7ade046a.gif', title: 'Personaj animatsiya #1', category: 'gif', caption: 'Yuklangan jonli personaj GIF animatsiyasi' },
  { id: 'gif_2', src: '/assets/aistudio/332ebd23-d30a-45fa-b0ed-54843b435755_4a659a32.gif', title: 'Personaj harakati #2', category: 'gif', caption: 'Yurish va turish harakati namoyishi' },
  { id: 'gif_3', src: '/assets/aistudio/eee5e336-d704-432b-8302-81bdd029f3ae_3011672d.gif', title: 'Personaj harakati #3', category: 'gif', caption: 'Dinamik 3D animatsiya namunasi' },
  { id: 'gif_4', src: '/assets/aistudio/7c751c19-f2d5-4164-81e6-d027d3d828f0_2695cf26.gif', title: 'Personaj harakati #4', category: 'gif', caption: 'Realistik ko‘cha stili animatsiyasi' },
  { id: 'gif_5', src: '/assets/aistudio/5e3d8eff-034a-46c1-b15d-0d1751ed108c_a11f0948.gif', title: 'Personaj harakati #5', category: 'gif', caption: 'Maxsus animatsiya namunasi' },
  { id: 'matiz_4view', src: '/assets/aistudio/256e0e70-c399-4a3e-8961-9a96118d1250_c3074bd9.png', title: 'Daewoo Matiz · 4 tomonlama', category: 'matiz', caption: 'Old, orqa, yon va salon 3D modeli uchun namuna' },
  { id: 'matiz_street', src: '/assets/aistudio/_______Matiz____________________e2c3a7bf.png', title: 'Sariq Matiz ko‘chada', category: 'matiz', caption: 'Toshkent ko‘chasidagi 01 777 AAA UZ Matiz' },
  { id: 'matiz_back', src: '/assets/aistudio/matiz_orqasi_de5a8fb5.png', title: 'Matiz orqa ko‘rinishi', category: 'matiz', caption: 'Orqa faralar, shisha artgich va glushitel' },
  { id: 'matiz_salon', src: '/assets/aistudio/matiz_saloni_d7a2a337.png', title: 'Matiz saloni', category: 'matiz', caption: 'Daewoo rul, panel, magnitola va o‘rindiqlar' },
  { id: 'toshkent_night', src: '/assets/aistudio/________________________________ef086655.png', title: 'Tungi Toshkent City', category: 'city', caption: 'Kechki megapolis yorug‘liklari atmosferasi' },
  { id: 'car_krea_1', src: '/assets/aistudio/krea-8fe372ca-60bc-496d-a452-16f16815387b_d687fb4a.png', title: 'Bronza Matiz 3/4', category: 'cars', caption: 'Garaj va katalog uchun studio render' },
  { id: 'car_krea_2', src: '/assets/aistudio/krea-2e13f955-4c55-4815-9a4c-140b6548f77d_0365b10e.png', title: 'Avto render #2', category: 'cars', caption: 'Yuqori aniqlikdagi avtomobil fotosurati' },
  { id: 'car_krea_3', src: '/assets/aistudio/krea-89215607-08e1-4699-83b2-858e43504954_6c1f1910.png', title: 'Avto render #3', category: 'cars', caption: 'Zamonaviy shahar avtomobili' },
  { id: 'car_krea_4', src: '/assets/aistudio/krea-e4c64efd-4084-4ded-a355-255acea45104_ebd24e36.png', title: 'Avto render #4', category: 'cars', caption: 'Avtosalon uchun premium namuna' },
  { id: 'car_cobalt', src: '/assets/aistudio/download_d7b11367.jpg', title: 'Chevrolet Cobalt (Oq)', category: 'cars', caption: 'Yandex Komfort tarifi avtomobili' },
  { id: 'car_gentra', src: '/assets/aistudio/download_c4284e87.jpg', title: 'Chevrolet Gentra', category: 'cars', caption: 'Yandex Komfort+ tarifi avtomobili' },
  { id: 'car_malibu', src: '/assets/aistudio/download_618f8b3f.jpg', title: 'Chevrolet Malibu 2', category: 'cars', caption: 'Yandex Biznes tarifi avtomobili' },
];

const PASSENGER_NAMES = ['Jasur', 'Dilnoza', 'Azizbek', 'Madina', 'Sardor', 'Sevara', 'Bobur', 'Nodira', 'Islom', 'Laylo'];
const ORDER_NOTES = [
  'Iltimos, shoshilinch!',
  'Eshikkacha olib boring',
  'Karta bilan to‘layman',
  'Kichik posilka bor',
  'Konditsioner yoqilsin',
  'Yandex Eats issiq buyurtma',
];

export function normalizePromoCode(raw: string): string {
  return raw.trim().toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 16);
}

export function calculateYandexFare(
  tariffId: YandexTariffId,
  distanceMeters: number,
  surge = 1.0,
  promoCode = '',
): { base: number; finalFare: number; discount: number; appliedPromo: string | null; cashback: number } {
  const tariff = YANDEX_TARIFFS.find((t) => t.id === tariffId) ?? YANDEX_TARIFFS[0];
  const safeDist = Math.max(80, Math.round(distanceMeters));
  const safeSurge = Math.max(1.0, Math.min(2.5, surge));
  const base = Math.round(((tariff.baseFare + safeDist * tariff.perMeter) * safeSurge) / 500) * 500;
  const code = normalizePromoCode(promoCode);
  const promo = YANDEX_PROMO_CODES[code];
  const discount = promo ? Math.round((base * promo.discount) / 500) * 500 : 0;
  const finalFare = Math.max(5000, base - discount);
  const cashback = Math.round(finalFare * 0.05);
  return {
    base,
    finalFare,
    discount,
    appliedPromo: promo ? promo.label : null,
    cashback,
  };
}

export function generateYandexDriverOrders(
  seed: number,
  currentX = 0,
  currentZ = 36,
  count = 4,
): YandexIncomingOrder[] {
  const orders: YandexIncomingOrder[] = [];
  const kinds: YandexOrderKind[] = ['taxi', 'eats', 'delivery', 'market'];
  const tariffs: YandexTariffId[] = ['start', 'comfort', 'comfort_plus', 'business', 'electro', 'delivery'];
  const payments: YandexPaymentMethod[] = ['cash', 'card', 'plus'];

  for (let i = 0; i < count; i++) {
    const idx = Math.abs(Math.floor(seed * 13 + i * 7));
    const pIdx = idx % YANDEX_PLACES.length;
    const dIdx = (pIdx + 1 + ((idx + i) % (YANDEX_PLACES.length - 2))) % YANDEX_PLACES.length;
    const pickup = YANDEX_PLACES[pIdx];
    const dropoff = YANDEX_PLACES[dIdx];
    const kind = kinds[(Math.abs(Math.floor(seed)) + i) % kinds.length];
    const tariff = kind === 'delivery' ? 'delivery' : tariffs[(Math.abs(Math.floor(seed)) + i * 2) % tariffs.length];
    const dist = Math.round(
      Math.hypot(pickup.x - currentX, pickup.z - currentZ) * 0.25 +
        Math.hypot(dropoff.x - pickup.x, dropoff.z - pickup.z),
    );
    const surge = Math.round((1 + ((idx + i) % 5) * 0.15) * 100) / 100;
    const calc = calculateYandexFare(tariff, Math.max(180, Math.min(2200, dist)), surge);

    orders.push({
      id: `ydx_${seed}_${i}`,
      kind,
      tariff,
      passengerName: PASSENGER_NAMES[idx % PASSENGER_NAMES.length],
      pickupLabel: pickup.name,
      pickupX: pickup.x,
      pickupZ: pickup.z,
      dropoffLabel: dropoff.name,
      dropoffX: dropoff.x,
      dropoffZ: dropoff.z,
      distanceMeters: Math.max(120, dist),
      surge,
      fare: calc.finalFare,
      xpReward: kind === 'taxi' ? 45 : 35,
      payment: payments[(idx + i) % payments.length],
      note: ORDER_NOTES[idx % ORDER_NOTES.length],
    });
  }

  return orders;
}

export function buildProjectIndexManifest(summary: {
  money: number;
  activeCar: string;
  playerName: string;
  cityName: string;
}) {
  return {
    appName: 'Toshkent Taxi 3D (O‘zbekiston Open World Life Sim)',
    version: '2.5.0',
    generatedAt: new Date().toISOString(),
    stack: ['React 19', 'TypeScript', 'Vite', 'Tailwind CSS', 'Three.js', 'Web Audio API', 'Firebase Auth & Firestore', 'Node.js / Socket.io'],
    playerSnapshot: summary,
    cities: ['Toshkent', 'Samarqand', 'Buxoro', 'Xiva (Ichan Qal’a)', 'Farg‘ona', 'Qamchiq dovoni'],
    cars: ['Daewoo Matiz', 'Chevrolet Spark', 'Nexia 2', 'Chevrolet Cobalt', 'Chevrolet Gentra', 'Chevrolet Malibu 2', 'Tracker', 'Kia K5', 'Mercedes-Benz G63 AMG'],
    coreSystems: [
      { path: 'src/game/engine.ts', role: 'Asosiy Three.js dvigatel, haydash fizikasi, piyoda yurish, interyerlar, ob-havo, NPC va multiplayer' },
      { path: 'src/game/yandexRules.ts', role: 'Yandex Go / Pro super-ilovasi: zakaz olish, zakaz berish, Eats, Lavka, Delivery, promo kodlar, media galereya' },
      { path: 'src/game/riggedCharacter.ts', role: 'Rig qilingan O‘g‘il bola / Qiz bola 3D personajlari (24 animatsiya klipi + GLB eksport)' },
      { path: 'src/game/carInteractionFsm.ts', role: 'Mashinaga o‘tirish/tushish realistik holatlar mashinasi' },
      { path: 'src/game/vehicles.ts', role: '3D avtomobil modellari (eshik/kapot/bagaj/oyna/rul/disk/spoyler/neon)' },
      { path: 'src/game/interiors.ts', role: '3D Uy ichi (zal, TV, oshxona, muzlatgich, yotoqxona, hammom: unitaz/rakovina/dush/vanna) va Magazin' },
      { path: 'src/game/lifeInteriors.ts', role: '3D Bank, Kafe, Kiyim do‘koni va Dorixona interyerlari' },
      { path: 'src/game/tashkentWorld.ts', role: 'Toshkent xaritasi, yo‘llar, svetoforlar, Amir Temur xiyoboni, kanallar' },
      { path: 'src/game/xivaAndLivingCity.ts', role: 'Xiva Ichan Qal’a, Toshkent City domlari, Korzinka, Dorixona, gulzorlar va ferma' },
      { path: 'src/game/samarqandBuxoroWorld.ts', role: 'Samarqand (Registon, Gur-Emir, Bibi-Xonim) va Buxoro (Poi-Kalyon, Ark, Chor-Minor)' },
      { path: 'src/game/audio.ts', role: 'Web Audio API dvigatel, turbo, starter, eshik, salon/tashqi filtr, ob-havo, Yandex signal va TTS' },
      { path: 'src/lib/firebase.ts', role: 'Google Auth (signInWithPopup) va Firestore profil (/users/{uid})' },
      { path: 'firestore.rules', role: 'Owner-only Firestore xavfsizlik qoidalari' },
    ],
    uiComponents: [
      'AuthOnboardingModal.tsx',
      'ProfileModal.tsx',
      'YandexAppModal.tsx',
      'GameHud.tsx',
      'GarageModal.tsx',
      'HousesModal.tsx',
      'HouseInteriorOverlay.tsx',
      'ShopModal.tsx',
      'BankModal.tsx',
      'CafeModal.tsx',
      'ClothingModal.tsx',
      'PharmacyModal.tsx',
      'JobCenterModal.tsx',
      'FarmModal.tsx',
      'RoadsideModal.tsx',
      'BusModal.tsx',
      'SalonModal.tsx',
      'FamilyModal.tsx',
      'SchoolModal.tsx',
      'MapModal.tsx',
      'AvatarStudioModal.tsx',
      'AuctionModal.tsx',
      'LuckyWheelModal.tsx',
      'ArtStudioModal.tsx',
      'MusicStudioModal.tsx',
      'SocialModal.tsx',
      'FastTravelOverlay.tsx',
      'WeatherOverlay.tsx',
      'VisualFilterOverlay.tsx',
    ],
    mediaAssetsCount: USER_MEDIA_GALLERY.length,
    mediaAssets: USER_MEDIA_GALLERY,
    controls: {
      drive: 'W/A/S/D — harakat, Space — tormoz/drift, H — signal, G — avariyka, O — eshik, B — kapot, T — bagaj',
      interaction: 'E / F — mashinaga o‘tirish-tushish va interyer, L — 360° qarash, C — kamera, V — ob-havo, N — kun/tun',
      shortcuts: 'Y — Yandex Go ilovasi, Tab — xarita, U — uylar, M — ovoz, P/Esc — pauza',
    },
    nextAiPromptHint:
      'Bu Toshkent Taxi 3D (React + TypeScript + Three.js + Firebase) loyihasi. Yuqoridagi fayl indexiga asoslanib yangi mashinalar, Yandex xaritadagi real-vaqt AI kuryerlar, ko‘proq 3D interyerlar va ovozli navigatsiyani kuchaytirib bering.',
  };
}

export function buildProjectIndexMarkdown(summary: {
  money: number;
  activeCar: string;
  playerName: string;
  cityName: string;
}): string {
  const m = buildProjectIndexManifest(summary);
  const lines = [
    `# ${m.appName} — Loyiha Indexi (AI uchun)`,
    ``,
    `- **Versiya**: ${m.version}`,
    `- **Yaratilgan**: ${m.generatedAt}`,
    `- **Texnologiyalar**: ${m.stack.join(', ')}`,
    `- **O‘yinchi**: ${m.playerSnapshot.playerName} | **Mashina**: ${m.playerSnapshot.activeCar} | **Shahar**: ${m.playerSnapshot.cityName}`,
    ``,
    `## Shaharlar`,
    m.cities.map((c) => `- ${c}`).join('\n'),
    ``,
    `## Avtomobillar`,
    m.cars.map((c) => `- ${c}`).join('\n'),
    ``,
    `## Asosiy Modullar`,
    ...m.coreSystems.map((s) => `- \`${s.path}\` — ${s.role}`),
    ``,
    `## UI Komponentlar (${m.uiComponents.length})`,
    m.uiComponents.map((c) => `- \`src/components/${c}\``).join('\n'),
    ``,
    `## Boshqaruv Tugmalari`,
    `- Haydash: ${m.controls.drive}`,
    `- Harakat: ${m.controls.interaction}`,
    `- Tezkor tugmalar: ${m.controls.shortcuts}`,
    ``,
    `## Media Resurslar (${m.mediaAssetsCount} ta rasm va GIF)`,
    ...m.mediaAssets.map((a) => `- [${a.category.toUpperCase()}] ${a.title}: \`${a.src}\``),
    ``,
    `## Boshqa AI uchun tayyor prompt`,
    `> ${m.nextAiPromptHint}`,
    ``,
  ];
  return lines.join('\n');
}

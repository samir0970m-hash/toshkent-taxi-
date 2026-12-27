import type {
  AuctionLot,
  AvatarCustomization,
  BodyBuildId,
  ClanEmblemId,
  ExtendedLandmarkInfo,
  FaceShapeId,
  FastTravelCityId,
  HairStyleId,
  InstrumentId,
  TattooId,
  TreasureChestSpec,
} from './types.ts';

export const EXPANDED_WORLD_BOUNDS = {
  minX: -2050,
  maxX: 2450,
  minZ: -1580,
  maxZ: 2280,
};

export const FAST_TRAVEL_DESTINATIONS: Array<{
  id: FastTravelCityId;
  name: string;
  subtitle: string;
  x: number;
  z: number;
  heading: number;
  accent: string;
}> = [
  {
    id: 'toshkent',
    name: 'Toshkent',
    subtitle: 'Amir Temur xiyoboni · Markaz',
    x: 0,
    z: 36,
    heading: Math.PI,
    accent: '#facc15',
  },
  {
    id: 'samarqand',
    name: 'Samarqand',
    subtitle: 'Registon va 6 ta tarixiy obida',
    x: -1450,
    z: 20,
    heading: Math.PI,
    accent: '#0ea5e9',
  },
  {
    id: 'buxoro',
    name: 'Buxoro',
    subtitle: 'Ark qal’asi, Poi-Kalyon, Lyabi-xovuz',
    x: -1450,
    z: -1020,
    heading: Math.PI,
    accent: '#f97316',
  },
  {
    id: 'fargona',
    name: 'Farg‘ona',
    subtitle: 'Qamchiq dovoni orqali vodiy',
    x: 1740,
    z: 0,
    heading: -Math.PI / 2,
    accent: '#22c55e',
  },
  {
    id: 'xiva',
    name: 'Xiva',
    subtitle: 'Ichan Qal’a · Kalta Minor · Islam Xo‘ja',
    x: -1450,
    z: 980,
    heading: Math.PI,
    accent: '#14b8a6',
  },
  {
    id: 'amerika',
    name: 'Amerika · Nyu-York',
    subtitle: 'Osmono‘par binolar, Broodway neon va kottejlar',
    x: 1800,
    z: 1080,
    heading: Math.PI,
    accent: '#6366f1',
  },
  {
    id: 'ispania',
    name: 'Ispaniya · Madrid',
    subtitle: 'Plaza Mayor, Sagrada sobori, palmalar va favvora',
    x: 200,
    z: 1220,
    heading: Math.PI,
    accent: '#ef4444',
  },
  {
    id: 'dubai',
    name: 'Dubay · Marina & Burj',
    subtitle: 'Burj Khalifa, raqsga tushuvchi favvora va lyuks villalar',
    x: 1080,
    z: 1150,
    heading: Math.PI,
    accent: '#22d3ee',
  },
];

export const EXTENDED_LANDMARKS: ExtendedLandmarkInfo[] = [
  // ===================== SAMARQAND (6 landmarks) =====================
  {
    id: 'registon_smq',
    region: 'samarqand',
    name: 'Registon maydoni',
    year: 'XV–XVII asrlar',
    city: 'Samarqand',
    description:
      'Ulug‘bek, Sherdor va Tillakori madrasalaridan tashkil topgan Samarqandning bosh maydoni. Kechqurun maxsus zarhalli va moviy chiroqlar bilan yoritiladi.',
    highlights: ['Ulug‘bek madrasasi', 'Sherdor madrasasi', 'Tillakori madrasasi'],
    x: -1450,
    z: -140,
    photoSpotX: -1450,
    photoSpotZ: -90,
    color: '#0ea5e9',
    nightGlow: true,
  },
  {
    id: 'gur_emir_smq',
    region: 'samarqand',
    name: 'Amir Temur maqbarasi (Go‘ri Amir)',
    year: '1403–1404',
    city: 'Samarqand',
    description:
      '64 qirrali firuza gumbazi bilan mashhur Temuriylar sulolasi maqbarasi.',
    highlights: ['Qirrali moviy gumbaz', 'Nefrit qabr toshi', 'Zarhalli ichki bezak'],
    x: -1690,
    z: 140,
    photoSpotX: -1650,
    photoSpotZ: 140,
    color: '#06b6d4',
    nightGlow: true,
  },
  {
    id: 'bibi_xonim_smq',
    region: 'samarqand',
    name: 'Bibi-xonim masjidi',
    year: '1399–1404',
    city: 'Samarqand',
    description:
      'Ulkan peshtoqi va hovlisidagi marmar Qur’on lavhi bilan mashhur tarixiy masjid.',
    highlights: ['40 metrlik bosh peshtoq', 'Moviy gumbaz', 'Marmar lavh'],
    x: -1210,
    z: -140,
    photoSpotX: -1260,
    photoSpotZ: -140,
    color: '#14b8a6',
    nightGlow: true,
  },
  {
    id: 'shohi_zinda',
    region: 'samarqand',
    name: 'Shohi-Zinda majmuasi',
    year: 'XI–XV asrlar',
    city: 'Samarqand',
    description:
      'Zinapoyali ko‘cha bo‘ylab saf tortgan koshinli maqbaralar majmuasi — dunyodagi eng go‘zal ochiq osmon ostidagi muzeylardan biri.',
    highlights: ['Koshin naqshli maqbaralar', 'Zinapoyali yo‘lak', 'Moviy rang uyg‘unligi'],
    x: -1210,
    z: 160,
    photoSpotX: -1260,
    photoSpotZ: 160,
    color: '#38bdf8',
    nightGlow: true,
  },
  {
    id: 'ulugbek_rasadxona',
    region: 'samarqand',
    name: 'Ulug‘bek rasadxonasi',
    year: '1424–1429',
    city: 'Samarqand',
    description:
      'Buyuk astronom Mirzo Ulug‘bek tomonidan qurilgan va yulduzlar jadvalini tuzishda foydalanilgan ulkan sekstantli rasadxona.',
    highlights: ['Ulkan yer osti sekstanti', '1018 yulduz katalogi', 'Tepalik ustidagi panorama'],
    x: -1690,
    z: -160,
    photoSpotX: -1645,
    photoSpotZ: -160,
    color: '#818cf8',
    nightGlow: true,
  },
  {
    id: 'siyob_bozori',
    region: 'samarqand',
    name: 'Siyob bozori',
    year: 'Qadimiy bozor',
    city: 'Samarqand',
    description:
      'Mashhur Samarqand noni, quruq mevalar, ziravorlar va hunarmandchilik buyumlari sotiladigan rang-barang sharqona bozor.',
    highlights: ['Samarqand noni rastalari', 'Issiq ziravorlar', 'Arka darvozalari'],
    x: -1450,
    z: 170,
    photoSpotX: -1450,
    photoSpotZ: 122,
    color: '#f59e0b',
    nightGlow: false,
  },

  // ===================== BUXORO (5 landmarks) =====================
  {
    id: 'ark_qalasi',
    region: 'buxoro',
    name: 'Ark qal’asi',
    year: 'V–XX asrlar',
    city: 'Buxoro',
    description:
      'Buxoroning eng qadimiy hukmdorlik qal’asi. Qalin qiyalik g‘isht devorlari va ulkan darvozasi shahar tarixining ramzi.',
    highlights: ['20 metrlik qal’a devorlari', 'Bosh pandusli darvoza', 'Ichki saroy hovlisi'],
    x: -1680,
    z: -1120,
    photoSpotX: -1630,
    photoSpotZ: -1120,
    color: '#d97706',
    nightGlow: true,
  },
  {
    id: 'poi_kalyon',
    region: 'buxoro',
    name: 'Poi-Kalyon majmuasi',
    year: '1127–1536',
    city: 'Buxoro',
    description:
      '47 metrlik Kalyon minorasi, Kalyon masjidi va Mir Arab madrasasini birlashtirgan Buxoroning yuragi.',
    highlights: ['Kalyon minorasi', 'Mir Arab madrasasi', 'Kechki zarhalli yoritish'],
    x: -1450,
    z: -1150,
    photoSpotX: -1450,
    photoSpotZ: -1090,
    color: '#f59e0b',
    nightGlow: true,
  },
  {
    id: 'lyabi_xovuz',
    region: 'buxoro',
    name: 'Lyabi-xovuz majmuasi',
    year: 'XVI–XVII asrlar',
    city: 'Buxoro',
    description:
      'Katta hovuz atrofidagi Nodir Devonbegi madrasasi va chinorlar soyasidagi eng gavjum dam olish maskani.',
    highlights: ['To‘lqinlanuvchi hovuz', 'Nodir Devonbegi peshtoqi', 'Soya soluvchi daraxtlar'],
    x: -1220,
    z: -1120,
    photoSpotX: -1265,
    photoSpotZ: -1120,
    color: '#0ea5e9',
    nightGlow: true,
  },
  {
    id: 'chor_minor',
    region: 'buxoro',
    name: 'Chor-Minor',
    year: '1807',
    city: 'Buxoro',
    description:
      'To‘rtta moviy gumbazli minorachaga ega Buxoroning eng o‘ziga xos me’moriy yodgorligi.',
    highlights: ['4 ta moviy gumbazli minora', 'Noyob simmetriya', 'Sokin mahalla muhiti'],
    x: -1220,
    z: -880,
    photoSpotX: -1265,
    photoSpotZ: -880,
    color: '#06b6d4',
    nightGlow: true,
  },
  {
    id: 'sitorai_mohi_xosa',
    region: 'buxoro',
    name: 'Sitorai Mohi-xosa saroyi',
    year: 'XIX–XX asrlar',
    city: 'Buxoro',
    description:
      'Buxoro amirlarining yozgi saroyi: oppoq marmar ayvonlar, ko‘zguli zal va bog‘dagi hovuz bilan bezatilgan.',
    highlights: ['Oq marmar fasad', 'Hovuzli bog‘', 'Sharq va Yevropa uyg‘unligi'],
    x: -1680,
    z: -880,
    photoSpotX: -1630,
    photoSpotZ: -880,
    color: '#e2e8f0',
    nightGlow: true,
  },
];

export const TREASURE_CHESTS: TreasureChestSpec[] = [
  { id: 'tr_toshkent_1', region: 'toshkent', x: 96, z: -96, rewardMoney: 180000, rewardXp: 65, label: 'Toshkent xazinasi' },
  { id: 'tr_toshkent_2', region: 'toshkent', x: -195, z: -95, rewardMoney: 220000, rewardXp: 80, label: 'Eski shahar sandig‘i' },
  { id: 'tr_samarqand_1', region: 'samarqand', x: -1560, z: -30, rewardMoney: 280000, rewardXp: 95, label: 'Temuriylar xazinasi' },
  { id: 'tr_samarqand_2', region: 'samarqand', x: -1330, z: 240, rewardMoney: 260000, rewardXp: 90, label: 'Siyob oltin sandig‘i' },
  { id: 'tr_buxoro_1', region: 'buxoro', x: -1560, z: -1040, rewardMoney: 320000, rewardXp: 110, label: 'Amir xazinasi' },
  { id: 'tr_buxoro_2', region: 'buxoro', x: -1330, z: -990, rewardMoney: 300000, rewardXp: 105, label: 'Ipak yo‘li sandig‘i' },
  { id: 'tr_xiva_1', region: 'samarqand', x: -1495, z: 1020, rewardMoney: 350000, rewardXp: 120, label: 'Xiva xon xazinasi' },
];

export const DEFAULT_AVATAR_CUSTOM: AvatarCustomization = {
  faceShape: 'round',
  hairStyle: 'doppi',
  hairColor: '#1c1917',
  skinTone: '#e6b89c',
  bodyBuild: 'normal',
  tattoo: 'none',
};

export const FACE_SHAPES: Array<{ id: FaceShapeId; label: string }> = [
  { id: 'round', label: 'Dumaloq' },
  { id: 'sharp', label: 'Qirrali' },
  { id: 'broad', label: 'Keng' },
];

export const HAIR_STYLES: Array<{ id: HairStyleId; label: string }> = [
  { id: 'short', label: 'Kalta' },
  { id: 'fade', label: 'Zamonaviy' },
  { id: 'curly', label: 'Jingalak' },
  { id: 'doppi', label: 'Milliy do‘ppi' },
];

export const BODY_BUILDS: Array<{ id: BodyBuildId; label: string }> = [
  { id: 'slim', label: 'Ixcham' },
  { id: 'normal', label: 'O‘rtacha' },
  { id: 'athletic', label: 'Baquvvat' },
];

export const TATTOO_OPTIONS: Array<{ id: TattooId; label: string; swatch: string }> = [
  { id: 'none', label: 'Yo‘q', swatch: '#64748b' },
  { id: 'star', label: 'Yulduz', swatch: '#facc15' },
  { id: 'sun', label: 'Quyosh', swatch: '#f97316' },
  { id: 'ornament', label: 'Milliy naqsh', swatch: '#0ea5e9' },
];

export const HAIR_COLORS = ['#1c1917', '#451a03', '#78350f', '#cbd5e1', '#b91c1c', '#1d4ed8'];
export const SKIN_TONES = ['#f5d0b5', '#e6b89c', '#d19971', '#b07850', '#87573a'];

export const CLAN_EMBLEMS: Array<{ id: ClanEmblemId; label: string; symbol: string }> = [
  { id: 'crown', label: 'Toj', symbol: '♛' },
  { id: 'star', label: 'Yulduz', symbol: '★' },
  { id: 'shield', label: 'Qalqon', symbol: '⬟' },
  { id: 'flame', label: 'Alanga', symbol: '▲' },
];

export const CLAN_COLORS = ['#facc15', '#38bdf8', '#22c55e', '#f97316', '#ec4899', '#a78bfa'];

export const AUCTION_LOTS: AuctionLot[] = [
  {
    id: 'lot_gold_doppi',
    title: 'Oltin naqshli noyob do‘ppi',
    description: 'Moda reytingi +120 ball va eksklyuziv status.',
    startPrice: 180000,
    styleBonus: 120,
    accent: '#facc15',
  },
  {
    id: 'lot_bukhara_carpet',
    title: 'Qadimiy Buxoro gilami',
    description: 'Qo‘lda to‘qilgan tarixiy gilam — Moda +160 ball.',
    startPrice: 240000,
    styleBonus: 160,
    accent: '#ef4444',
  },
  {
    id: 'lot_silk_robe',
    title: 'Zarbof chapan (VIP)',
    description: 'Samarqand ustalari ishi — Moda +200 ball.',
    startPrice: 320000,
    styleBonus: 200,
    accent: '#0ea5e9',
  },
];

export const WHEEL_PRIZES: Array<{
  id: string;
  label: string;
  money: number;
  xp: number;
  styleBonus: number;
  color: string;
}> = [
  { id: 'cash_50', label: '+50 000', money: 50000, xp: 15, styleBonus: 0, color: '#0ea5e9' },
  { id: 'xp_80', label: '+80 XP', money: 15000, xp: 80, styleBonus: 15, color: '#8b5cf6' },
  { id: 'cash_150', label: '+150 000', money: 150000, xp: 25, styleBonus: 10, color: '#f59e0b' },
  { id: 'style_60', label: 'Moda +60', money: 25000, xp: 35, styleBonus: 60, color: '#ec4899' },
  { id: 'cash_300', label: 'JACKPOT 300k', money: 300000, xp: 90, styleBonus: 40, color: '#eab308' },
  { id: 'cash_80', label: '+80 000', money: 80000, xp: 20, styleBonus: 5, color: '#10b981' },
];

export const WHEEL_SPIN_COST = 35000;

export const INSTRUMENT_SPECS: Array<{
  id: InstrumentId;
  name: string;
  wave: OscillatorType;
  freqs: number[];
  labels: string[];
  accent: string;
}> = [
  {
    id: 'dutor',
    name: 'Dutor',
    wave: 'triangle',
    freqs: [293.66, 329.63, 392.0, 440.0, 523.25, 587.33],
    labels: ['Re', 'Mi', 'Sol', 'Lya', 'Do', 'Re+'],
    accent: '#f59e0b',
  },
  {
    id: 'doira',
    name: 'Doira',
    wave: 'sine',
    freqs: [92, 130, 175, 220, 260, 320],
    labels: ['Bum', 'Bak', 'Tak', 'Bum+', 'Chik', 'Zar'],
    accent: '#ef4444',
  },
  {
    id: 'piano',
    name: 'Pianino',
    wave: 'sine',
    freqs: [261.63, 293.66, 329.63, 349.23, 392.0, 440.0],
    labels: ['Do', 'Re', 'Mi', 'Fa', 'Sol', 'Lya'],
    accent: '#38bdf8',
  },
  {
    id: 'guitar',
    name: 'Gitara',
    wave: 'sawtooth',
    freqs: [196.0, 246.94, 293.66, 329.63, 392.0, 493.88],
    labels: ['Sol', 'Si', 'Re', 'Mi', 'Sol+', 'Si+'],
    accent: '#22c55e',
  },
];

import type {
  AchievementId,
  CropType,
  JobSpec,
  SamarkandLandmarkInfo,
  SeasonId,
} from './types.ts';

export const LIFE_HUB_LOCATIONS = {
  ypxJobs: {
    id: 'ypx_jobs',
    name: 'YPX · Ish Markazi',
    x: 65,
    z: 195,
    color: '#38bdf8',
  },
  farm: {
    id: 'toshkent_farm',
    name: 'Toshkent Agro-Ferma',
    x: 325,
    z: 195,
    color: '#22c55e',
  },
} as const;

export const SAMARKAND_LANDMARKS: SamarkandLandmarkInfo[] = [
  {
    id: 'registon',
    name: 'Registon maydoni',
    year: 'XV–XVII asrlar',
    city: 'Samarqand',
    description:
      'Samarqandning yuragi va O‘rta Osiyo me’morchiligining durdonasi. Ulug‘bek, Sherdor va Tillakori madrasalaridan iborat majmua o‘zining moviy gumbazlari hamda noyob koshin naqshlari bilan mashhur.',
    highlights: [
      'Ulug‘bek madrasasi (1417–1420)',
      'Sherdor madrasasi (1619–1636)',
      'Tillakori madrasasi (1646–1660)',
    ],
    x: -65,
    z: 325,
    color: '#0ea5e9',
  },
  {
    id: 'gur_emir',
    name: 'Amir Temur maqbarasi (Go‘ri Amir)',
    year: '1403–1404',
    city: 'Samarqand',
    description:
      'Buyuk sarkarda Amir Temur va Temuriylar sulolasi dafn etilgan mashhur maqbara. Qirrali firuza gumbazi va ichki zarhalli bezaklari dunyo me’morchiligida alohida o‘rin tutadi.',
    highlights: [
      '64 qirrali firuza moviy gumbaz',
      'Qora nefritdan yasalgan Amir Temur qabr toshi',
      'O‘zbekistonning eng qadimgi tarixiy obidalaridan biri',
    ],
    x: 65,
    z: 325,
    color: '#06b6d4',
  },
  {
    id: 'bibi_xonim',
    name: 'Bibi-xonim masjidi',
    year: '1399–1404',
    city: 'Samarqand',
    description:
      'Amir Temur buyrug‘i bilan bunyod etilgan va o‘z davrida islom olamidagi eng ulkan masjidlardan biri bo‘lgan yodgorlik. Ulug‘vor peshtoqi va hovlisidagi marmar lavhi bilan tanilgan.',
    highlights: [
      'Balandligi 40 metrdan oshadigan bosh peshtoq',
      'Keng hovli va naqshinkor galereyalar',
      'Marmardan yasalgan tarixiy Qur’on lavhi',
    ],
    x: 195,
    z: 325,
    color: '#14b8a6',
  },
];

export const ALL_NEW_HUB_POINTS: Array<{ x: number; z: number; radius: number }> = [
  { x: LIFE_HUB_LOCATIONS.ypxJobs.x, z: LIFE_HUB_LOCATIONS.ypxJobs.z, radius: 52 },
  { x: LIFE_HUB_LOCATIONS.farm.x, z: LIFE_HUB_LOCATIONS.farm.z, radius: 54 },
  ...SAMARKAND_LANDMARKS.map((lm) => ({ x: lm.x, z: lm.z, radius: 52 })),
];

export const JOB_SPECS: JobSpec[] = [
  {
    id: 'taxi',
    title: 'Taksi haydovchisi',
    department: 'Toshkent Trans',
    salary: 85000,
    xpReward: 40,
    requiresDiploma: false,
    description: 'Shaharning barcha tumanlari bo‘ylab yo‘lovchilarni xavfsiz yetkazish.',
    testType: 'quiz',
    accent: '#facc15',
  },
  {
    id: 'bus_driver',
    title: 'Avtobus haydovchisi',
    department: 'Toshshahartransxizmat',
    salary: 140000,
    xpReward: 90,
    requiresDiploma: false,
    description: 'Belgilangan yo‘lak bo‘ylab to‘siqlarga urilmasdan harakatlanish sinovi.',
    testType: 'bus_drive',
    accent: '#38bdf8',
  },
  {
    id: 'metro_driver',
    title: 'Metro mashinisti',
    department: 'Toshkent Metropoliteni',
    salary: 210000,
    xpReward: 130,
    requiresDiploma: true,
    description: 'Bekatlarga aniq vaqtida to‘xtashni sinovdan o‘tkazing.',
    testType: 'metro_timing',
    accent: '#a78bfa',
  },
  {
    id: 'farmer',
    title: 'Dehqon / Agronom',
    department: 'Agro-Ferma',
    salary: 125000,
    xpReward: 85,
    requiresDiploma: false,
    description: 'Yer haydash, urug‘ ekish va hosil yig‘ish bo‘yicha amaliy topshiriq.',
    testType: 'farm_cycle',
    accent: '#22c55e',
  },
  {
    id: 'police_officer',
    title: 'YPX inspektori',
    department: 'Ichki ishlar vazirligi',
    salary: 240000,
    xpReward: 150,
    requiresDiploma: true,
    description: 'Yo‘l harakati qoidalari bo‘yicha rasmiy nazariy imtihon.',
    testType: 'quiz',
    accent: '#60a5fa',
  },
  {
    id: 'doctor',
    title: 'Shifokor',
    department: 'Sog‘liqni saqlash',
    salary: 280000,
    xpReward: 175,
    requiresDiploma: true,
    description: 'Tez tibbiy yordam va bemor xavfsizligi bo‘yicha imtihon.',
    testType: 'quiz',
    accent: '#34d399',
  },
  {
    id: 'teacher',
    title: 'O‘qituvchi',
    department: 'Ta’lim vazirligi',
    salary: 195000,
    xpReward: 120,
    requiresDiploma: true,
    description: 'O‘zbekiston tarixi va pedagogika bo‘yicha bilimlarni tekshiring.',
    testType: 'quiz',
    accent: '#fb923c',
  },
];

export interface JobQuizQuestion {
  question: string;
  options: string[];
  correctIndex: number;
}

export const JOB_QUIZ_BANK: Record<'taxi' | 'police_officer' | 'doctor' | 'teacher', JobQuizQuestion[]> = {
  taxi: [
    {
      question: 'Svetoforning sariq chirog‘i yonganda haydovchi nima qilishi kerak?',
      options: ['Tezlikni oshirish', 'To‘xtashga tayyorlanish', 'Signallarni bosish'],
      correctIndex: 1,
    },
    {
      question: 'Yo‘lovchi xavfsizligi uchun birinchi navbatda nima muhim?',
      options: ['Xavfsizlik kamari', 'Baland musiqa', 'Tez drift'],
      correctIndex: 0,
    },
  ],
  police_officer: [
    {
      question: 'Aholi yashash punktida ruxsat etilgan odatiy tezlik necha km/soat?',
      options: ['120 km/soat', '60 km/soat', '95 km/soat'],
      correctIndex: 1,
    },
    {
      question: 'Piyodalar o‘tish joyida kim birinchi o‘tishi kerak?',
      options: ['Yuk mashinasi', 'Taksi', 'Piyoda'],
      correctIndex: 2,
    },
  ],
  doctor: [
    {
      question: 'Qon bosimi keskin pasaygan bemorga birinchi yordam qanday boshlanadi?',
      options: ['Qulay yotqizib tinchlantirish', 'Yugurtirish', 'Sovuq suv sepish'],
      correctIndex: 0,
    },
    {
      question: 'Tez tibbiy yordamning qisqa raqami qaysi?',
      options: ['101', '103', '104'],
      correctIndex: 1,
    },
  ],
  teacher: [
    {
      question: 'Registon maydoni qaysi shaharda joylashgan?',
      options: ['Buxoro', 'Samarqand', 'Xiva'],
      correctIndex: 1,
    },
    {
      question: 'Amir Temur maqbarasi yana qanday nomlanadi?',
      options: ['Go‘ri Amir', 'Ark qal’asi', 'Ichan qal’a'],
      correctIndex: 0,
    },
  ],
};

export const DIPLOMA_COST_SOM = 350000;

export const CROP_SPECS: Record<
  CropType,
  {
    name: string;
    seedCost: number;
    sellPrice: number;
    growthRate: number; // progress per second base
    color: string;
    xp: number;
  }
> = {
  paxta: {
    name: 'Paxta',
    seedCost: 15000,
    sellPrice: 65000,
    growthRate: 0.16,
    color: '#f8fafc',
    xp: 20,
  },
  bugdoy: {
    name: 'Bug‘doy',
    seedCost: 12000,
    sellPrice: 52000,
    growthRate: 0.2,
    color: '#facc15',
    xp: 18,
  },
  anor: {
    name: 'Anor',
    seedCost: 28000,
    sellPrice: 120000,
    growthRate: 0.12,
    color: '#ef4444',
    xp: 35,
  },
  qovun: {
    name: 'Qovun',
    seedCost: 22000,
    sellPrice: 95000,
    growthRate: 0.14,
    color: '#fbbf24',
    xp: 28,
  },
};

export const SEASON_SPECS: Record<
  SeasonId,
  {
    label: string;
    farmMultiplier: number;
    fogTint: number;
    description: string;
    accent: string;
  }
> = {
  spring: {
    label: 'Bahor',
    farmMultiplier: 1.35,
    fogTint: 0xbae6fd,
    description: 'Ekinlar 35% tezroq o‘sadi, havoda yumshoq iliqlik.',
    accent: '#4ade80',
  },
  summer: {
    label: 'Yoz',
    farmMultiplier: 1.25,
    fogTint: 0xfef3c7,
    description: 'Qovun va anor uchun ideal quyoshli mavsum (+25%).',
    accent: '#facc15',
  },
  autumn: {
    label: 'Kuz',
    farmMultiplier: 1.0,
    fogTint: 0xfed7aa,
    description: 'Hosil yig‘ish va oltin barglar fasli.',
    accent: '#fb923c',
  },
  winter: {
    label: 'Qish',
    farmMultiplier: 0.55,
    fogTint: 0xe2e8f0,
    description: 'Ekinlar sekinroq o‘sadi, sug‘orish muhim.',
    accent: '#7dd3fc',
  },
};

export const ACHIEVEMENT_SPECS: Array<{
  id: AchievementId;
  title: string;
  description: string;
  rewardMoney: number;
  rewardXp: number;
}> = [
  {
    id: 'first_job',
    title: 'Rasmiy xodim',
    description: 'YPX Ish Markazidan yangi kasb imtihonidan o‘ting.',
    rewardMoney: 120000,
    rewardXp: 60,
  },
  {
    id: 'first_house',
    title: 'Uy egasi',
    description: 'Toshkent yoki Farg‘onadan birinchi uyingizni sotib oling.',
    rewardMoney: 200000,
    rewardXp: 100,
  },
  {
    id: 'millionaire',
    title: 'Millioner',
    description: 'Naqd va bank balansi jami 5 000 000 so‘mga yetsin.',
    rewardMoney: 300000,
    rewardXp: 150,
  },
  {
    id: 'samarkand_tourist',
    title: 'Samarqand sayyohi',
    description: 'Registon, Go‘ri Amir va Bibi-xonim obidalarini ziyorat qiling.',
    rewardMoney: 250000,
    rewardXp: 140,
  },
  {
    id: 'master_farmer',
    title: 'Mohir dehqon',
    description: 'Kamida 3 marta hosil yig‘ib oling.',
    rewardMoney: 160000,
    rewardXp: 90,
  },
  {
    id: 'tuning_king',
    title: 'Tyuning ustasi',
    description: 'Avtomobilingizni biror qism bo‘yicha kuchaytiring.',
    rewardMoney: 150000,
    rewardXp: 75,
  },
];

export const DAILY_QUEST_SPEC = {
  title: 'Kunlik topshiriq',
  description: 'Kamida 2 ta safar bajaring yoki 1 ta hosil yig‘ib oling.',
  rewardMoney: 180000,
  rewardXp: 95,
};

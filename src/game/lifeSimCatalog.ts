import type { BookId, BusStopId, PartnerRelation } from './types.ts';

export interface BusStopSpec {
  id: BusStopId;
  name: string;
  subtitle: string;
  x: number;
  z: number;
  fare: number;
  heading: number;
  color: string;
}

export const BUS_STOPS: BusStopSpec[] = [
  {
    id: 'home',
    name: 'Uy (Chilonzor)',
    subtitle: 'Uyingiz va dam olish maskani',
    x: -54,
    z: 74,
    fare: 2000,
    heading: Math.PI,
    color: '#14b8a6',
  },
  {
    id: 'work',
    name: 'Ish Markazi (YPX)',
    subtitle: 'Kasb tanlash va amaliy sinovlar',
    x: 65,
    z: 180,
    fare: 2000,
    heading: 0,
    color: '#38bdf8',
  },
  {
    id: 'market',
    name: 'Bozor (Korzinka)',
    subtitle: 'Savdo markazi va oziq-ovqat',
    x: 62,
    z: 48,
    fare: 2000,
    heading: -Math.PI / 2,
    color: '#10b981',
  },
  {
    id: 'school',
    name: 'Maktab / Universitet',
    subtitle: 'Darslar, kutubxona va diplom imtihoni',
    x: -66,
    z: -48,
    fare: 2000,
    heading: Math.PI / 2,
    color: '#f59e0b',
  },
  {
    id: 'salon',
    name: 'Sartaroshxona (Salon)',
    subtitle: 'Soch turmagi, rang va yuz parvarishi',
    x: -66,
    z: 14,
    fare: 2000,
    heading: Math.PI / 2,
    color: '#ec4899',
  },
  {
    id: 'samarkand',
    name: 'Samarqand Markazi',
    subtitle: 'Registon maydoni va tarixiy obidalar',
    x: -980,
    z: -240,
    fare: 15000,
    heading: Math.PI,
    color: '#eab308',
  },
];

export const SCHOOL_LOCATION = { x: -78, z: -56, name: 'Toshkent Davlat Universiteti' };
export const SALON_LOCATION = { x: -78, z: 14, name: 'Go‘zallik Saloni va Sartaroshxona' };

export interface BookSpec {
  id: BookId;
  title: string;
  author: string;
  topic: string;
  xpReward: number;
  pages: string[];
  coverColor: string;
}

export const LIBRARY_BOOKS: BookSpec[] = [
  {
    id: 'traffic_rules',
    title: 'Yo‘l harakati qoidalari',
    author: 'YPX Akademiyasi',
    topic: 'Haydash va xavfsizlik',
    xpReward: 45,
    coverColor: '#0284c7',
    pages: [
      'Qizil chiroqda to‘xtash barcha haydovchilar uchun majburiydir.',
      'Piyodalar o‘tish joyida tezlikni kamaytirish hayotni saqlaydi.',
    ],
  },
  {
    id: 'economics',
    title: 'Iqtisodiyot asoslari',
    author: 'Prof. A. Karimov',
    topic: 'Moliya va biznes',
    xpReward: 55,
    coverColor: '#059669',
    pages: [
      'Daromadni oqilona taqsimlash va jamg‘arma yuritish farovonlik kalitidir.',
      'Bank omonati va halol savdo uzoq muddatli barqarorlik beradi.',
    ],
  },
  {
    id: 'medicine',
    title: 'Tibbiyot qo‘llanmasi',
    author: 'Dr. D. Rahimova',
    topic: 'Birinchi yordam',
    xpReward: 60,
    coverColor: '#dc2626',
    pages: [
      'To‘g‘ri ovqatlanish va to‘liq uyqu sog‘liqni mustahkamlaydi.',
      'Shoshilinch holatlarda xotirjamlik va aniq harakat muhim.',
    ],
  },
  {
    id: 'history',
    title: 'Samarqand tarixi',
    author: 'Akad. M. Tursunov',
    topic: 'Me’morchilik va meros',
    xpReward: 50,
    coverColor: '#d97706',
    pages: [
      'Registon maydoni — Ulug‘bek, Sherdor va Tillakori madrasalari majmuasi.',
      'Buyuk Ipak yo‘li shaharlari ilm-fan va hunarmandchilik markazi bo‘lgan.',
    ],
  },
];

export interface DiplomaQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
}

export const DIPLOMA_EXAM_QUESTIONS: DiplomaQuestion[] = [
  {
    id: 'q1',
    question: 'Registon maydonidagi qaysi madrasa birinchi qurilgan?',
    options: ['Ulug‘bek madrasasi', 'Sherdor madrasasi', 'Tillakori madrasasi'],
    correctIndex: 0,
  },
  {
    id: 'q2',
    question: 'Charchoq (energiya) ko‘rsatkichini to‘liq tiklash uchun nima qilish kerak?',
    options: ['Uyda yotib uxlash', 'Tez haydash', 'Bankka borish'],
    correctIndex: 0,
  },
  {
    id: 'q3',
    question: 'Qizil svetoforda haydovchi nima qilishi shart?',
    options: ['To‘xtash chizig‘ida to‘xtash', 'Tezlikni oshirish', 'Signal chalib o‘tish'],
    correctIndex: 0,
  },
  {
    id: 'q4',
    question: 'Bilim va XP oshirishning eng yaxshi usuli nima?',
    options: ['Kitob o‘qish va darsga qatnashish', 'Jarima olish', 'Benzinni tugatish'],
    correctIndex: 0,
  },
];

export const INITIAL_FAMILY_RELATIONS: PartnerRelation[] = [
  {
    npcId: 'madina',
    name: 'Madina',
    role: 'Arxitektor · Toshkent',
    avatarColor: '#ec4899',
    stage: 'stranger',
    affinity: 15,
    datesCount: 0,
    lastAction: 'Hali tanishmagan',
  },
  {
    npcId: 'aziz',
    name: 'Aziz',
    role: 'Dasturchi · Chilonzor',
    avatarColor: '#38bdf8',
    stage: 'stranger',
    affinity: 10,
    datesCount: 0,
    lastAction: 'Hali tanishmagan',
  },
  {
    npcId: 'nilufar',
    name: 'Nilufar',
    role: 'O‘qituvchi · Samarqand',
    avatarColor: '#a855f7',
    stage: 'stranger',
    affinity: 20,
    datesCount: 0,
    lastAction: 'Hali tanishmagan',
  },
];

export const CHILD_NAMES = ['Jasmin', 'Amirbek', 'Laylo', 'Temur', 'Saida', 'Bilol'];

export const SALON_FACE_CARE_COST = 45000;

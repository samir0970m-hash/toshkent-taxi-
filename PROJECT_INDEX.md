# Toshkent Taxi 3D — Loyiha Indexi (AI Handoff Guide)

Bu fayl **Toshkent Taxi 3D (O‘zbekiston 3D Open World Life Simulation)** loyihasini boshqa AI ga uzatib, tezda tushunish va yanada kuchaytirish uchun tayyorlangan to‘liq indexdir.

## Texnologik Stek
- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS
- **3D Engine**: Three.js (`GLTFLoader`, `GLTFExporter`, `RoomEnvironment`)
- **Audio**: Web Audio API (dvigatel, turbo, starter, eshik, salon/tashqi filtr, ob-havo, signal, Yandex chime) + TTS
- **Backend / Realtime**: Node.js (`server.ts`) + Express + Socket.io
- **Auth & Database**: Firebase Authentication (Google `signInWithPopup`) + Cloud Firestore (`/users/{uid}`)

## Shaharlar va Hududlar
1. **Toshkent** — Amir Temur xiyoboni, Toshkent City, Korzinka, Dorixona, Chorsu, Aeroport, Anhor kanali
2. **Samarqand** — Registon maydoni, Amir Temur maqbarasi (Gur-Emir), Bibi-Xonim, Shohi-Zinda
3. **Buxoro** — Poi-Kalyon, Ark qal’asi, Lyabi-Xovuz, Chor-Minor
4. **Xiva** — Ichan Qal’a, Kalta Minor, devorlar va minoralar
5. **Farg‘ona & Qamchiq dovoni** — magistral yo‘l va tog‘ dovoni

## Asosiy Modullar
- `src/game/engine.ts` — asosiy 3D o‘yin dvigateli (fizika, kamera, ob-havo, NPC, interyerlar, multiplayer)
- `src/game/yandexRules.ts` — **Yandex Go / Pro** super-ilovasi (zakaz olish, zakaz berish, Eats, Lavka, Delivery, promo kodlar, media galereya, AI index eksporti)
- `src/components/YandexAppModal.tsx` — Yandex Go / Pro smartfon interfeysi
- `src/game/riggedCharacter.ts` — O‘g‘il bola & Qiz bola 3D personajlari (24 animatsiya + `.glb` eksport)
- `src/game/carInteractionFsm.ts` — mashinaga o‘tirish/tushish realistik holatlar mashinasi
- `src/game/vehicles.ts` — 3D avtomobillar (Daewoo Matiz, Spark, Nexia 2, Cobalt, Gentra, Malibu 2, Tracker, Kia K5, Mercedes G63 AMG)
- `src/game/interiors.ts` — 3D Uy ichi (zal, TV, oshxona, muzlatgich, yotoqxona, hammom: unitaz/rakovina/dush/vanna) va Magazin
- `src/game/lifeInteriors.ts` — 3D Bank, Kafe, Kiyim do‘koni, Dorixona
- `src/game/tashkentWorld.ts`, `src/game/samarqandBuxoroWorld.ts`, `src/game/xivaAndLivingCity.ts` — shahar dunyolari
- `src/game/audio.ts` — Web Audio API ovoz tizimi
- `src/lib/firebase.ts` & `firestore.rules` — Google login va Firestore profil xavfsizlik qoidalari

## Media Resurslar (`/public/assets/aistudio/`)
- **5 ta jonli GIF animatsiya** (personaj harakatlari)
- **Daewoo Matiz 4 tomonlama**, orqasi, saloni va ko‘chada rasmlari
- **Tungi Toshkent City** panoramasi
- **Chevrolet Cobalt, Gentra, Malibu 2** va Krea studio avtomobil renderlari

## Test va Build Buyruqlari
- Unit testlar: `npx tsx --test src/game/*.test.ts`
- Tekshirish: `npm run lint` (`tsc --noEmit`)
- Yig‘ish: `npm run build`
- Ishga tushirish: `npm run dev` (port 3000)

## Boshqa AI ga yuborish uchun tayyor prompt
> "Bu `Toshkent Taxi 3D` (React + TypeScript + Three.js + Firebase) o‘yini. `PROJECT_INDEX.md` ni o‘qib chiqib, Yandex xaritada jonli AI haydovchilar, yangi 3D mashina salonlari va ovozli navigatsiyani qo‘shib kuchaytirib bering."

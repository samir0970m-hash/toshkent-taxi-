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
6. **Amerika · Nyu-York** — 10 ta animatsiyali osmono‘par bino, Times Square/Broadway neon billboardlari, Liberty monumenti va 8 ta Amerika uslubidagi uy (`1800, 1080`)

## Asosiy Modullar
- `src/game/engine.ts` — asosiy 3D o‘yin dvigateli (fizika, kamera, ob-havo, NPC, interyerlar, multiplayer, GPS yo‘nalish, jinoyat/qamoqxona sikli)
- `src/game/prisonAndAmericaWorld.ts` — **Qamoqxona** (6 kamera, 3 soqchi, 4 mahbus, 2 vertolyot, oshxona aravasi), **6 ta YPX chorraha posti** va shlagbaumlar, **Amerika · Nyu-York** shahri, NPC urish effekti va shifokor
- `src/game/prisonAndWorldRules.ts` — jinoyat/qamoq holat mashinasi (`1 daqiqa` yengil / `5 daqiqa` og‘ir jazo, kunlik ovqat, qochish jazosi), YPX postlari va 10 ta uy interyer mavzusi
- `src/components/PrisonOverlay.tsx` — qidiruv, qo‘lga olish, qamoq taymeri, ovqat olish va qochishga urinish interfeysi
- `src/game/yandexRules.ts` — **Yandex Go / Pro** super-ilovasi (zakaz olish, zakaz berish, Eats, Lavka, Delivery, promo kodlar, media galereya, AI index eksporti)
- `src/components/YandexAppModal.tsx` — Yandex Go / Pro smartfon interfeysi
- `src/components/SmartphoneModal.tsx` — `Toshkent OS` smartfon (10 ta ilova, GPS xarita, do‘stlar, ovozli chat signallari)
- `src/components/FarmModal.tsx` — ketma-ket animatsiyali ferma (`Yer haydash → Ekish → 3× Sug‘orish → Yig‘ish`, har biri 2.4 soniyalik animatsiya va namlik nazorati)
- `src/game/cityFacilitiesWorld.ts` — AquaLux avtoyuvish shoxobchasi, Aeroport, Shifoxona, Sport zal va Futbol stadioni
- `src/game/riggedCharacter.ts` — O‘g‘il bola & Qiz bola 3D personajlari (24 animatsiya + `.glb` eksport)
- `src/game/carInteractionFsm.ts` — mashinaga o‘tirish/tushish realistik holatlar mashinasi
- `src/game/vehicles.ts` — 3D avtomobillar (Daewoo Matiz, Spark, Nexia 2, Cobalt, Gentra, Malibu 2, Tracker, Kia K5, Mercedes G63 AMG)
- `src/game/interiors.ts` — 3D Uy ichi (10 ta alohida dizayn mavzusi, aylanuvchi ventilyator, kamin, akvarium, muzlatgich, hammom) va Magazin
- `src/game/lifeInteriors.ts` — 3D Bank, Kafe, Kiyim do‘koni, Dorixona (teleport o‘rniga GPS yo‘nalish orqali boriladi)
- `src/game/tashkentWorld.ts`, `src/game/samarqandBuxoroWorld.ts`, `src/game/xivaAndLivingCity.ts` — shahar dunyolari
- `src/game/audio.ts` — Web Audio API ovoz tizimi (dvigatel, kishan, kamera eshigi, ozodlik ovozi, dehqonchilik ovozlari)
- `server.ts` — Express + Socket.io multiplayer server (50 o‘yinchi, balans sinxronizatsiyasi, `/api/download-zip`)
- `src/lib/firebase.ts` & `firestore.rules` — Google login va Firestore profil xavfsizlik qoidalari

## Media Resurslar (`/public/assets/aistudio/`)
- **5 ta jonli GIF animatsiya** (personaj harakatlari)
- **Daewoo Matiz 4 tomonlama**, orqasi, saloni va ko‘chada rasmlari
- **Tungi Toshkent City** panoramasi
- **Chevrolet Cobalt, Gentra, Malibu 2** va Krea studio avtomobil renderlari

## Test va Build Buyruqlari
- Unit testlar: `npx tsx --test src/game/*.test.ts` (81/81 o‘tgan)
- Tekshirish: `npm run lint` (`tsc --noEmit`)
- Yig‘ish: `npm run build`
- Ishga tushirish: `npm run dev` (port 3000)

## Boshqa AI ga yuborish uchun tayyor prompt
> "Bu `Toshkent Taxi 3D` (React + TypeScript + Three.js + Socket.io + Firebase) o‘yini. `PROJECT_INDEX.md` ni o‘qib chiqib, mavjud shaharlar (Toshkent, Samarqand, Buxoro, Xiva, Farg‘ona, Amerika · Nyu-York), Qamoqxona/YPX, Yandex Go/Pro va ferma tizimlarini buzmasdan yangi funksiyalarni qo‘shib kuchaytirib bering."

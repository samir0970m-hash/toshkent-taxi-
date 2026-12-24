# Toshkent Taxi 3D

Toshkent va Farg‘ona bo‘ylab 3D ochiq dunyo taksi simulyatori (React 19, Vite, Tailwind CSS, Three.js, Express va Google Gemini API).

## Ishga tushirish (Lokal)

1. Kerakli paketlarni o‘rnating:
   ```bash
   npm install
   ```
2. `.env.example` faylidan `.env` nusxa yarating va `GEMINI_API_KEY` qiymatini kiriting (AI NPC ovozli suhbat va TTS ishlashi uchun):
   ```bash
   cp .env.example .env
   ```
3. Dasturni ishga tushiring:
   ```bash
   npm run dev
   ```
   Brauzerda `http://localhost:3000` manzilini oching.

## Tayyor `index.html` yig‘ish (Production Build)

```bash
npm run build
npm start
```

Yig‘ilgan fayllar `dist/` papkasida (`dist/index.html`) hosil bo‘ladi.

## Eslatma

- O‘yin **yakka o‘yinchi (single-player)** rejimida ishlaydi.
- AI NPC suhbatlari va ovoz yaratish server tomonidagi `/api/npc-chat` va `/api/tts` orqali ishlaydi, shuning uchun `GEMINI_API_KEY` hech qachon frontend kodiga yozilmaydi.

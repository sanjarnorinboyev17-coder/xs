# Telegram Campaign Bot

Telegram bot brief qabul qiladi va OpenRouter’dagi bepul AI modellar orqali kampaniya konsepti, 3 ta copy varianti hamda launch checklist yaratadi.

## O‘rnatish

```bash
npm install
cp .env.example .env
```

`.env` ichiga `@BotFather` bergan Telegram tokeni va OpenRouter’dan olingan bepul API key’ni qo‘ying:

```bash
TELEGRAM_BOT_TOKEN=telegram_token
OPENROUTER_API_KEY=openrouter_key
```

## Ishga tushirish

```bash
npm start
```

Botga `/start` yuboring va brief yozing.

## Sozlash

- `src/index.js` ichidagi `instructions` — marketing prompti.
- `OPENROUTER_MODEL` — default `openrouter/free`, bepul modellarni avtomatik tanlaydi.
- Bepul model va API limitlari o‘zgarishi mumkin; OpenRouter free rejasi odatda past rate-limit bilan ishlaydi.
- Rasm prompti beriladi; rasm yaratish uchun keyinchalik ComfyUI yoki boshqa lokal image model ulash mumkin.

## Validation plan

1. `/start` va `/help` javoblarini tekshirish.
2. `OPENAI_API_KEY` bo‘lmaganda tushunarli xato chiqishini tekshirish.
3. Oddiy Uzbek brief bilan JSON kampaniya natijasini tekshirish.
4. Rasm generation call natijasini Telegram photo sifatida tekshirish.
5. Noto‘g‘ri JSON yoki API timeout holatida botning error state’ini tekshirish.

## Deployment

Node.js 20+ server/VPS, Render, Railway yoki Fly.io’da long polling bilan ishlaydi. Production’da `.env` ni git’ga commit qilmang; `TELEGRAM_BOT_TOKEN` va `OPENAI_API_KEY` ni hosting secret/environment variable sifatida kiriting. Ko‘p instance kerak bo‘lsa webhook va persistent session storage qo‘shing.

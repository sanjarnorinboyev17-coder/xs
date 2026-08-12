import 'dotenv/config';
import { Telegraf } from 'telegraf';

const { TELEGRAM_BOT_TOKEN, OPENROUTER_API_KEY } = process.env;
if (!TELEGRAM_BOT_TOKEN) throw new Error('TELEGRAM_BOT_TOKEN is missing');
if (!OPENROUTER_API_KEY) console.warn('OPENROUTER_API_KEY is missing');

const bot = new Telegraf(TELEGRAM_BOT_TOKEN);
const sessions = new Map();
const textModel = process.env.OPENROUTER_MODEL || 'openrouter/free';

const welcome = `Assalomu alaykum! 👋\n\nMen AI Campaign Studio botman. Qisqa brief yuboring — men kampaniya konsepti, 3 ta copy varianti, checklist va rasm yaratib beraman.\n\nMasalan:\nMahsulot: yangi coffee shop\nAuditoriya: 18–30 yosh\nMaqsad: ochilish marosimiga mijoz jalb qilish\nOhang: samimiy va zamonaviy\nKanallar: Instagram, Telegram`;

bot.start((ctx) => ctx.reply(welcome));
bot.help((ctx) => ctx.reply('Briefni oddiy matn ko‘rinishida yuboring. /start — qayta boshlash.'));

bot.on('text', async (ctx) => {
  const brief = ctx.message.text.trim();
  if (brief.startsWith('/')) return;
  if (!OPENROUTER_API_KEY) return ctx.reply('OPENROUTER_API_KEY sozlanmagan. OpenRouter’dan bepul API key olib, .env faylga qo‘shing.');
  await ctx.sendChatAction('typing');
  const progress = await ctx.reply('Brief qabul qilindi. Konsept va copy variantlarini tayyorlayapman… ⏳');
  try {
    const result = await createCampaign(brief);
    sessions.set(ctx.chat.id, result);
    await ctx.telegram.editMessageText(ctx.chat.id, progress.message_id, undefined, formatCampaign(result));
    await ctx.reply('🎨 Rasm uchun prompt tayyorlandi. Rasm generatsiyasi hozircha Ollama’da alohida image model talab qiladi.');
  } catch (error) {
    console.error(error);
    await ctx.telegram.editMessageText(ctx.chat.id, progress.message_id, undefined, 'Xatolik yuz berdi. Briefni tekshirib qayta yuboring yoki server logini ko‘ring.');
  }
});

async function createCampaign(brief) {
  const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers: { 'content-type': 'application/json', Authorization: `Bearer ${OPENROUTER_API_KEY}` },
    body: JSON.stringify({
      model: textModel,
      response_format: { type: 'json_object' },
      messages: [{ role: 'user', content: `You are a senior marketing strategist. Respond in Uzbek. Return valid JSON only with keys: concept, variants (array of 3 objects with headline and body), checklist (array of strings), image_prompt. Keep copy practical and concise.\n\nBrief:\n${brief}` }]
    })
  });
  if (!response.ok) throw new Error(`OpenRouter HTTP ${response.status}`);
  const data = await response.json();
  return JSON.parse(data.choices[0].message.content);
}

function formatCampaign(c) {
  const variants = c.variants.map((v, i) => `\n${i + 1}. ${v.headline}\n${v.body}`).join('\n');
  const checklist = c.checklist.map((x) => `☐ ${x}`).join('\n');
  return `✨ KAMPANIYA KONSEPTI\n\n${c.concept}\n\n📝 COPY VARIANTLARI${variants}\n\n✅ LAUNCH CHECKLIST\n${checklist}\n\n🎨 RASM PROMPTI\n${c.image_prompt}`;
}

bot.catch((error) => console.error('Telegram error:', error));
bot.launch();
console.log('Telegram campaign bot is running');
process.once('SIGINT', () => bot.stop('SIGINT'));
process.once('SIGTERM', () => bot.stop('SIGTERM'));

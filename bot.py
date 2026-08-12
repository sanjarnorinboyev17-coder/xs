import os
import json
import requests
from telegram import Update
from telegram.ext import Application, CommandHandler, MessageHandler, ContextTypes, filters

TELEGRAM_BOT_TOKEN = os.environ["TELEGRAM_BOT_TOKEN"]
OPENROUTER_API_KEY = os.environ["OPENROUTER_API_KEY"]
MODEL = os.getenv("OPENROUTER_MODEL", "openrouter/free")

async def start(update: Update, context: ContextTypes.DEFAULT_TYPE):
    await update.message.reply_text("Assalomu alaykum! Brief yuboring — kampaniya konsepti, copy va checklist yarataman.")

async def generate(update: Update, context: ContextTypes.DEFAULT_TYPE):
    await update.message.reply_text("Brief qabul qilindi, tayyorlayapman… ⏳")
    prompt = f"""Marketing brief uchun Uzbek tilida valid JSON qaytaring.
Kalitlar: concept, variants (headline va body bo‘lgan 3 obyekt), checklist (array), image_prompt.
Brief: {update.message.text}"""
    response = requests.post(
        "https://openrouter.ai/api/v1/chat/completions",
        headers={"Authorization": f"Bearer {OPENROUTER_API_KEY}"},
        json={"model": MODEL, "response_format": {"type": "json_object"}, "messages": [{"role": "user", "content": prompt}]},
        timeout=60,
    )
    if not response.ok:
        await update.message.reply_text("AI servis vaqtincha javob bermadi. Keyinroq qayta urinib ko‘ring.")
        return
    response.raise_for_status()
    campaign = json.loads(response.json()["choices"][0]["message"]["content"])
    variants = "\n".join(f"{i}. {v['headline']}\n{v['body']}" for i, v in enumerate(campaign["variants"], 1))
    checklist = "\n".join(f"☐ {item}" for item in campaign["checklist"])
    await update.message.reply_text(f"✨ KONSEPT\n{campaign['concept']}\n\n📝 COPY\n{variants}\n\n✅ CHECKLIST\n{checklist}\n\n🎨 RASM PROMPTI\n{campaign['image_prompt']}")

def main():
    app = Application.builder().token(TELEGRAM_BOT_TOKEN).build()
    app.add_handler(CommandHandler("start", start))
    app.add_handler(MessageHandler(filters.TEXT & ~filters.COMMAND, generate))
    app.run_polling()

if __name__ == "__main__":
    main()

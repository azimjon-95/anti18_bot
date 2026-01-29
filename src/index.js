require("dotenv").config();
const TelegramBot = require("node-telegram-bot-api");
const { isBadUser, normalizeText } = require("./utils");

const TOKEN = process.env.BOT_TOKEN;
if (!TOKEN) {
  console.error("❌ BOT_TOKEN topilmadi. .env faylni to'ldiring.");
  process.exit(1);
}

const BANNED_WORDS = [
  "sex", "18+", "xxx", "porno", "adult", "onlyfans", "dating", "escort", "nude", "nudes",
  "naked", "nsfw", "hot", "girl", "boy", "hookup", "camgirl", "cam", "gay", "lesbian",
  "bisexual", "trans", "erotic", "erotica", "fetish", "kink", "bdsm", "strip", "striptease",
  "boobs", "tits", "ass", "butt", "anal", "oral", "blowjob", "handjob", "deepfake", "leak",
  "leaked", "private", "premium", "subscription", "fanservice", "webcam", "livecam",
  "sekysix", "sexisix", "sekys", "sexis",
  "profilga", "kiring", "kirmoqchi", "kirmoqchimisiz",
  "kirmoqchisiz", "kirmoqchisan", "otvet", "otveti"
].map(w => w.toLowerCase()); // 🔑 MUHIM

const MODE = (process.env.BOT_MODE || "polling").toLowerCase();
const bannedWords = BANNED_WORDS;

if (bannedWords.length === 0) {
  console.warn("⚠️ BANNED_WORDS bo'sh.");
}


const logChatId = process.env.LOG_CHAT_ID ? Number(process.env.LOG_CHAT_ID) : null;

function safeUserTag(user) {
  const uname = user?.username ? `@${user.username}` : "";
  const name = `${user?.first_name || ""} ${user?.last_name || ""}`.trim();
  return [name, uname].filter(Boolean).join(" ").trim() || String(user?.id || "");
}

async function logAction(bot, chatId, text) {
  if (!logChatId) return;
  try {
    await bot.sendMessage(logChatId, text, { disable_web_page_preview: true });
  } catch {
    // log chat xato bo'lsa jim o'tamiz
  }
}

async function deleteAndBan(bot, chatId, msg, reasonWord) {
  const user = msg.from;
  const who = safeUserTag(user);

  // 1) xabarni o'chirish (har doim ham o'chira olmasligi mumkin)
  try {
    await bot.deleteMessage(chatId, msg.message_id);
  } catch (e) {
    // Ignore (masalan, xabar juda eski bo'lsa yoki huquq yetmasa)
  }

  // 2) userni ban qilish
  try {
    await bot.banChatMember(chatId, user.id);
    await logAction(
      bot,
      chatId,
      `🚫 BAN: ${who}\n📌 So'z: ${reasonWord}\n📝 Matn: ${normalizeText(user)}\n👥 Chat: ${chatId}`
    );
  } catch (e) {
    // huquq yetmasa yoki admin bo'lsa ban bo'lmaydi
  }
}

let bot;
if (MODE === "polling") {
  bot = new TelegramBot(TOKEN, { polling: true });
  console.log("🤖 Bot polling rejimida ishga tushdi.");
} else {
  // Webhook rejimni keyin kerak bo'lsa qo'shib beramiz (domen/https talab qiladi)
  console.error("❌ Hozircha faqat polling rejim tayyor. BOT_MODE=polling qiling.");
  process.exit(1);
}

// Yangi qo'shilganlarni tekshirish
bot.on("new_chat_members", async (msg) => {
  const chatId = msg.chat.id;
  for (const user of msg.new_chat_members || []) {
    const text = normalizeText(user);
    const found = bannedWords.find(w => text.includes(w));
    if (found) {
      try {
        // yangi user uchun xabar bo'lmaydi (join xabari o'chishi mumkin)
        try { await bot.deleteMessage(chatId, msg.message_id); } catch { }
        await bot.banChatMember(chatId, user.id);
        await logAction(
          bot,
          chatId,
          `🚫 BAN (join): ${safeUserTag(user)}\n📌 So'z: ${found}\n📝 Matn: ${text}\n👥 Chat: ${chatId}`
        );
      } catch { }
    }
  }
});

// Har qanday xabar kelganda tekshirish (eski a'zolar ham shu yerda ushlanadi)
bot.on("message", async (msg) => {
  if (!msg?.from || !msg?.chat) return;

  // Adminlarni tekshirmaslik (ixtiyoriy). Agar xohlasangiz olib tashlaymiz.
  // NOTE: Telegram API orqali msg.from adminligini har safar tekshirish qimmat; shuning uchun hozir yo'q.

  const text = normalizeText(msg.from);
  const found = bannedWords.find(w => text.includes(w));
  if (!found) return;

  await deleteAndBan(bot, msg.chat.id, msg, found);
});

// Xatolarni ko'rish uchun
bot.on("polling_error", (e) => console.error("polling_error:", e.message));
bot.on("webhook_error", (e) => console.error("webhook_error:", e.message));

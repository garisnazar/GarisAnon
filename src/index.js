import { Bot, webhookCallback } from "grammy";

const ADMIN_ID = 5151757168;

let bot = null;
let cachedToken = null;

function getBot(token) {
  if (bot && cachedToken === token) return bot;
  cachedToken = token;
  bot = new Bot(token);

  // /start — приветствие с просьбой добавить в контакты
  bot.command("start", async (ctx) => {
    await ctx.reply(
      "👋 Привет! Это бот для связи с @Gwrex.\n\n" +
      "📌 Чтобы @Gwrex смог тебе ответить, добавь его в контакты: " +
      "нажми на @Gwrex → «Добавить в контакты».\n\n" +
      "✍️ После этого просто напиши сюда сообщение — я передам его владельцу, " +
      "а его ответ придёт тебе прямо в этот чат."
    );
  });

  // ---- Сообщения от обычных пользователей → админу ----
  bot.on("message:text", async (ctx, next) => {
    const user = ctx.from;
    if (user.id === ADMIN_ID) return next(); // пропускаем сообщения админа

    const userInfo =
      `👤 От: ${user.first_name || ""} ${user.last_name || ""}` +
      `\n🔗 Юзернейм: @${user.username || "нет"}` +
      `\nID: ${user.id}` +
      `\n\n💬 Сообщение:\n${ctx.message.text}` +
      `\n\n↩️ Ответь реплаем на это сообщение, чтобы написать пользователю.`;

    try {
      await bot.api.sendMessage(ADMIN_ID, userInfo);
      await ctx.reply(
        "✅ Сообщение отправлено @Gwrex.\n\n" +
        "📌 Не забудь добавить @Gwrex в контакты, иначе его ответ может не дойти."
      );
    } catch (err) {
      console.error("Ошибка отправки админу:", err);
      await ctx.reply("⚠️ Не удалось отправить сообщение. Попробуй позже.");
    }
  });

  // ---- Ответ админа пользователю (реплай на пересланное сообщение) ----
  bot.on("message:text", async (ctx) => {
    const user = ctx.from;
    if (user.id !== ADMIN_ID) return;

    const replied = ctx.message.reply_to_message;
    if (!replied) {
      return ctx.reply(
        "ℹ️ Чтобы ответить пользователю, сделай реплай на его сообщение " +
        "(свайп влево / «Ответить») и напиши текст."
      );
    }

    // Достаём ID получателя из текста пересланного сообщения
    const match = replied.text && replied.text.match(/ID:\s*(\d+)/);
    if (!match) {
      return ctx.reply("⚠️ Не удалось определить ID получателя в этом сообщении.");
    }
    const recipientId = Number(match[1]);

    try {
      await bot.api.sendMessage(
        recipientId,
        `💬 Ответ от @Gwrex:\n\n${ctx.message.text}`
      );
      await ctx.reply("✅ Ответ отправлен пользователю.");
    } catch (err) {
      console.error("Ошибка ответа пользователю:", err);
      await ctx.reply(
        "⚠️ Не удалось отправить ответ. Возможно, пользователь не добавил " +
        "@Gwrex в контакты или заблокировал бота."
      );
    }
  });

  bot.catch((err) => console.error("Ошибка бота:", err));
  return bot;
}

export default {
  async fetch(request, env) {
    const b = getBot(env.BOT_TOKEN);
    return webhookCallback(b, "cloudflare-mod")(request);
  },
};
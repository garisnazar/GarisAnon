import { Bot, webhookCallback } from "grammy";

const ADMIN_ID = 5151757168;

let bot = null;
let cachedToken = null;

function getBot(token) {
  if (bot && cachedToken === token) return bot;
  cachedToken = token;
  bot = new Bot(token);

  // Команда /start
  bot.command("start", async (ctx) => {
    await ctx.reply(
      "👋 Привет! Это бот для связи с @Gwrex.\n\n" +
      "Просто напиши сюда сообщение, и я передам его владельцу. " +
      "Он свяжется с тобой, как только сможет."
    );
  });

  // Все текстовые сообщения
  bot.on("message:text", async (ctx) => {
    const user = ctx.from;
    const userInfo =
      `👤 От: ${user.first_name || ""} ${user.last_name || ""}` +
      `\n🔗 Юзернейм: @${user.username || "нет"}` +
      `\nID: ${user.id}` +
      `\n\n💬 Сообщение:\n${ctx.message.text}`;

    try {
      await bot.api.sendMessage(ADMIN_ID, userInfo);
      await ctx.reply("✅ Твоё сообщение отправлено @Gwrex. Ожидай ответа.");
    } catch (err) {
      console.error("Ошибка отправки:", err);
      await ctx.reply("⚠️ Не удалось отправить сообщение. Попробуй позже.");
    }
  });

  bot.catch((err) => console.error("Ошибка бота:", err));
  return bot;
}

export default {
  async fetch(request, env, ctx) {
    const b = getBot(env.BOT_TOKEN);
    return webhookCallback(b, "cloudflare-mod")(request);
  },
};
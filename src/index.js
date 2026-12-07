import { Bot, webhookCallback } from "grammy";

export default {
  async fetch(request, env, ctx) {
    // Инициализируем бота с токеном из секретов Cloudflare
    const bot = new Bot(env.BOT_TOKEN);

    // ID администратора (ваш ID)
    const ADMIN_ID = 5151757168;

    // Обработка команды /start
    bot.command("start", async (ctx) => {
      await ctx.reply(
        "👋 Привет! Это бот для связи с @Gwrex.\n\n" +
        "Просто напиши сюда сообщение, и я передам его владельцу. " +
        "Он свяжется с тобой, как только сможет."
      );
    });

    // Обработка всех остальных текстовых сообщений
    bot.on("message:text", async (ctx) => {
      const user = ctx.from;
      
      // Формируем информацию о пользователе для вас
      const userInfo = `👤 От: ${user.first_name || ""} ${user.last_name || ""}` +
        `\n🔗 Юзернейм: @${user.username || "нет"}` +
        `\nID: ${user.id}` +
        `\n\n💬 Сообщение:\n${ctx.message.text}`;

      try {
        // Отправляем сообщение вам
        await bot.api.sendMessage(ADMIN_ID, userInfo);
        
        // Подтверждаем пользователю, что сообщение отправлено
        await ctx.reply("✅ Твоё сообщение отправлено @Gwrex. Ожидай ответа.");
      } catch (error) {
        console.error("Ошибка отправки:", error);
        await ctx.reply("⚠️ Не удалось отправить сообщение. Попробуй позже.");
      }
    });

    // Обработка ошибок, чтобы бот не падал
    bot.catch((err) => {
      console.error("Ошибка бота:", err);
    });

    // Возвращаем обработчик вебхука для Cloudflare
    return webhookCallback(bot, "cloudflare-mod")(request);
  },
};
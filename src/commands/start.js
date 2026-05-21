import { mainMenuKeyboard } from '../utils/keyboards.js';

export function registerStartCommand(bot) {
  bot.command('start', async (ctx) => {
    const firstName = ctx.from?.first_name || 'there';

    const welcomeText = [
      `👋 <b>Welcome, ${firstName}!</b>`,
      '',
      '🤖 I\'m <b>GramMy Pro Bot</b> — a professional Telegram bot framework demo.',
      '',
      '✨ <b>Features:</b>',
      '  • 📖 Command system with middleware',
      '  • ⌨️ Inline keyboards & callbacks',
      '  • 💾 Persistent sessions (MongoDB)',
      '  • 💳 Payment integration (Stripe + Stars)',
      '  • 📢 Admin broadcast system',
      '  • 🌍 Multi-language support',
      '',
      'Use the buttons below to explore!',
    ].join('\n');

    await ctx.reply(welcomeText, {
      parse_mode: 'HTML',
      reply_markup: mainMenuKeyboard(),
    });
  });
}

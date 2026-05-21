import { settingsKeyboard, languageKeyboard } from '../utils/keyboards.js';

export function registerSettingsCommand(bot) {
  bot.command('settings', async (ctx) => {
    const user = ctx.user;

    const text = [
      '⚙️ <b>Settings</b>',
      '',
      `👤 Name: <b>${user?.fullName || ctx.from?.first_name || 'Unknown'}</b>`,
      `🌐 Language: <b>${(ctx.session.language || 'en').toUpperCase()}</b>`,
      `🔔 Notifications: <b>${ctx.session.notifications !== false ? 'ON' : 'OFF'}</b>`,
      `🆔 ID: <code>${ctx.from?.id}</code>`,
    ].join('\n');

    await ctx.reply(text, {
      parse_mode: 'HTML',
      reply_markup: settingsKeyboard({
        language: ctx.session.language,
        notifications: ctx.session.notifications,
      }),
    });
  });
}

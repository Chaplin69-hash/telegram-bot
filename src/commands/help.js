export function registerHelpCommand(bot) {
  bot.command('help', async (ctx) => {
    const helpText = [
      '📖 <b>Available Commands</b>',
      '',
      '🔹 <b>User Commands</b>',
      '  /start — Welcome message',
      '  /help — This help message',
      '  /settings — User preferences',
      '',
      '🔹 <b>Info</b>',
      '  /stats — Your usage statistics',
      '',
      ctx.isAdmin
        ? [
            '🛡️ <b>Admin Commands</b>',
            '  /admin — Admin panel dashboard',
            '  /broadcast &lt;msg&gt; — Send to all users',
            '  /stats — Bot-wide statistics',
            '  /ban &lt;id&gt; — Ban a user',
            '  /unban &lt;id&gt; — Unban a user',
          ].join('\n')
        : '',
      '',
      '💡 <i>Tip: Use the inline buttons for quick navigation!</i>',
    ]
      .filter(Boolean)
      .join('\n');

    await ctx.reply(helpText, { parse_mode: 'HTML' });
  });
}

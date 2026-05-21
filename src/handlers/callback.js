import { InlineKeyboard } from 'grammy';
import { settingsKeyboard, languageKeyboard, confirmKeyboard, premiumKeyboard, adminKeyboard, mainMenuKeyboard } from '../utils/keyboards.js';
import { User } from '../models/User.js';
import { formatNumber, timeAgo } from '../utils/formatters.js';
import config from '../config/index.js';

export function registerCallbackHandlers(bot) {
  // Main menu
  bot.callbackQuery('main_menu', async (ctx) => {
    await ctx.answerCallbackQuery();
    const firstName = ctx.from?.first_name || 'there';

    const text = [
      `👋 <b>Welcome back, ${firstName}!</b>`,
      '',
      'Use the buttons below to navigate.',
    ].join('\n');

    await ctx.editMessageText(text, {
      parse_mode: 'HTML',
      reply_markup: mainMenuKeyboard(),
    });
  });

  // Help callback
  bot.callbackQuery('help', async (ctx) => {
    await ctx.answerCallbackQuery();
    await ctx.editMessageText(
      '📖 <b>Commands</b>\n\n' +
        '/start — Welcome\n' +
        '/help — Commands list\n' +
        '/settings — Preferences\n' +
        (ctx.isAdmin ? '/admin — Admin panel\n/broadcast — Mass message\n' : ''),
      {
        parse_mode: 'HTML',
        reply_markup: new InlineKeyboard().text('🔙 Menu', 'main_menu'),
      }
    );
  });

  // Settings callback
  bot.callbackQuery('settings', async (ctx) => {
    await ctx.answerCallbackQuery();
    const user = ctx.user;

    const text = [
      '⚙️ <b>Settings</b>',
      '',
      `🌐 Language: <b>${(ctx.session.language || 'en').toUpperCase()}</b>`,
      `🔔 Notifications: <b>${ctx.session.notifications !== false ? 'ON' : 'OFF'}</b>`,
    ].join('\n');

    await ctx.editMessageText(text, {
      parse_mode: 'HTML',
      reply_markup: settingsKeyboard({
        language: ctx.session.language,
        notifications: ctx.session.notifications,
      }),
    });
  });

  // Language setting
  bot.callbackQuery('settings:language', async (ctx) => {
    await ctx.answerCallbackQuery();
    await ctx.editMessageText('🌐 <b>Choose your language:</b>', {
      parse_mode: 'HTML',
      reply_markup: languageKeyboard(),
    });
  });

  // Language selection
  bot.callbackQuery(/^lang:(.+)$/, async (ctx) => {
    const lang = ctx.match[1];
    ctx.session.language = lang;

    if (ctx.user) {
      ctx.user.language = lang;
      await ctx.user.save();
    }

    await ctx.answerCallbackQuery({ text: `✅ Language set to ${lang.toUpperCase()}` });

    await ctx.editMessageText(`🌐 Language set to <b>${lang.toUpperCase()}</b>`, {
      parse_mode: 'HTML',
      reply_markup: new InlineKeyboard().text('🔙 Back', 'settings'),
    });
  });

  // Notifications toggle
  bot.callbackQuery('settings:notifications', async (ctx) => {
    ctx.session.notifications = !ctx.session.notifications;

    if (ctx.user) {
      ctx.user.notifications = ctx.session.notifications;
      await ctx.user.save();
    }

    const status = ctx.session.notifications ? 'ON' : 'OFF';
    await ctx.answerCallbackQuery({ text: `🔔 Notifications ${status}` });

    await ctx.editMessageText(
      '⚙️ <b>Settings</b>\n\n' +
        `🌐 Language: <b>${(ctx.session.language || 'en').toUpperCase()}</b>\n` +
        `🔔 Notifications: <b>${status}</b>`,
      {
        parse_mode: 'HTML',
        reply_markup: settingsKeyboard({
          language: ctx.session.language,
          notifications: ctx.session.notifications,
        }),
      }
    );
  });

  // My Stats
  bot.callbackQuery('mystats', async (ctx) => {
    await ctx.answerCallbackQuery();
    const user = ctx.user;

    if (!user) {
      return ctx.editMessageText('❌ No stats available.', { parse_mode: 'HTML' });
    }

    const text = [
      '📊 <b>Your Statistics</b>',
      '',
      `👤 Name: <b>${user.fullName || 'Unknown'}</b>`,
      `🆔 ID: <code>${user.telegramId}</code>`,
      `📅 Joined: <b>${timeAgo(user.firstSeen)}</b>`,
      `🕐 Last Active: <b>${timeAgo(user.lastActive)}</b>`,
      `📨 Commands Used: <b>${formatNumber(user.totalCommands)}</b>`,
      `⭐ Premium: <b>${user.isPremium ? 'Yes' : 'No'}</b>`,
    ].join('\n');

    await ctx.editMessageText(text, {
      parse_mode: 'HTML',
      reply_markup: new InlineKeyboard().text('🔙 Menu', 'main_menu'),
    });
  });

  // Premium
  bot.callbackQuery('premium', async (ctx) => {
    await ctx.answerCallbackQuery();

    await ctx.editMessageText(
      '⭐ <b>Premium Plan</b>\n\n' +
        'Unlock all features:\n' +
        '  ✅ Unlimited commands\n' +
        '  ✅ Priority support\n' +
        '  ✅ Exclusive features\n' +
        '  ✅ No rate limits\n\n' +
        'Choose your plan:',
      {
        parse_mode: 'HTML',
        reply_markup: premiumKeyboard(),
      }
    );
  });

  // Buy callbacks (payment scaffold)
  bot.callbackQuery(/^buy:(.+)$/, async (ctx) => {
    const plan = ctx.match[1];
    await ctx.answerCallbackQuery({ text: `Processing ${plan} plan...` });

    // This is a scaffold — real payment logic in handlers/payment.js
    await ctx.editMessageText(
      `💳 <b>Checkout — ${plan}</b>\n\n` +
        'Payment processing will be implemented here.\n\n' +
        'Use Stripe for card payments or Telegram Stars for in-app purchase.',
      {
        parse_mode: 'HTML',
        reply_markup: new InlineKeyboard()
          .text('💳 Pay with Card', `stripe:${plan}`)
          .text('⭐ Pay with Stars', `stars:${plan}`)
          .row()
          .text('🔙 Back', 'premium'),
      }
    );
  });

  // Admin callbacks
  bot.callbackQuery('admin:stats', async (ctx) => {
    if (!config.admin.ids.includes(ctx.from.id)) return ctx.answerCallbackQuery();
    await ctx.answerCallbackQuery();

    const stats = await User.getStats();
    const text = [
      '📊 <b>Detailed Stats</b>',
      `👥 Total: ${formatNumber(stats.total)}`,
      `📈 Active (7d): ${formatNumber(stats.active)}`,
      `🚫 Banned: ${formatNumber(stats.banned)}`,
      `⭐ Premium: ${formatNumber(stats.premium)}`,
      `👑 Admins: ${formatNumber(stats.admins)}`,
    ].join('\n');

    await ctx.editMessageText(text, {
      parse_mode: 'HTML',
      reply_markup: new InlineKeyboard().text('🔙 Admin', 'admin:back'),
    });
  });

  bot.callbackQuery('admin:users', async (ctx) => {
    if (!config.admin.ids.includes(ctx.from.id)) return ctx.answerCallbackQuery();
    await ctx.answerCallbackQuery();

    const recentUsers = await User.find().sort({ createdAt: -1 }).limit(10).lean();

    const lines = recentUsers.map(
      (u, i) => `${i + 1}. ${u.firstName || 'Unknown'} (@${u.username || 'none'}) — <code>${u.telegramId}</code>`
    );

    await ctx.editMessageText(
      `👥 <b>Last 10 Users</b>\n\n${lines.join('\n')}`,
      {
        parse_mode: 'HTML',
        reply_markup: new InlineKeyboard().text('🔙 Admin', 'admin:back'),
      }
    );
  });

  bot.callbackQuery('admin:broadcast', async (ctx) => {
    if (!config.admin.ids.includes(ctx.from.id)) return ctx.answerCallbackQuery();
    await ctx.answerCallbackQuery();

    await ctx.editMessageText(
      '📢 <b>Broadcast</b>\n\nUse the command:\n<code>/broadcast Your message here</code>\n\nHTML formatting is supported.',
      {
        parse_mode: 'HTML',
        reply_markup: new InlineKeyboard().text('🔙 Admin', 'admin:back'),
      }
    );
  });

  bot.callbackQuery('admin:banned', async (ctx) => {
    if (!config.admin.ids.includes(ctx.from.id)) return ctx.answerCallbackQuery();
    await ctx.answerCallbackQuery();

    const banned = await User.find({ isBanned: true }).limit(10).lean();

    if (banned.length === 0) {
      return ctx.editMessageText('✅ No banned users.', {
        reply_markup: new InlineKeyboard().text('🔙 Admin', 'admin:back'),
      });
    }

    const lines = banned.map(
      (u, i) => `${i + 1}. ${u.firstName || 'Unknown'} — <code>${u.telegramId}</code>\n   Reason: ${u.banReason || 'N/A'}`
    );

    await ctx.editMessageText(`🚫 <b>Banned Users</b>\n\n${lines.join('\n')}`, {
      parse_mode: 'HTML',
      reply_markup: new InlineKeyboard().text('🔙 Admin', 'admin:back'),
    });
  });

  bot.callbackQuery('admin:revenue', async (ctx) => {
    if (!config.admin.ids.includes(ctx.from.id)) return ctx.answerCallbackQuery();
    await ctx.answerCallbackQuery();

    const { Payment } = await import('../models/Payment.js');
    const revenue = await Payment.getTotalRevenue();

    await ctx.editMessageText(
      `💰 <b>Revenue</b>\n\n` +
        `Total: $${(revenue.total / 100).toFixed(2)}\n` +
        `Transactions: ${revenue.count}`,
      {
        parse_mode: 'HTML',
        reply_markup: new InlineKeyboard().text('🔙 Admin', 'admin:back'),
      }
    );
  });

  bot.callbackQuery('admin:back', async (ctx) => {
    if (!config.admin.ids.includes(ctx.from.id)) return ctx.answerCallbackQuery();
    await ctx.answerCallbackQuery();

    const stats = await User.getStats();
    const text = [
      '🛡️ <b>Admin Panel</b>',
      '',
      `👥 Total Users: <b>${formatNumber(stats.total)}</b>`,
      `📈 Active (7d): <b>${formatNumber(stats.active)}</b>`,
      `🚫 Banned: <b>${formatNumber(stats.banned)}</b>`,
      `⭐ Premium: <b>${formatNumber(stats.premium)}</b>`,
    ].join('\n');

    await ctx.editMessageText(text, {
      parse_mode: 'HTML',
      reply_markup: adminKeyboard(),
    });
  });

  bot.callbackQuery('admin:close', async (ctx) => {
    await ctx.answerCallbackQuery();
    await ctx.deleteMessage();
  });

  // Noop for pagination display
  bot.callbackQuery('noop', async (ctx) => {
    await ctx.answerCallbackQuery();
  });
}

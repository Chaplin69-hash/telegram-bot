import { adminOnly } from '../middleware/auth.js';
import { adminKeyboard } from '../utils/keyboards.js';
import { User } from '../models/User.js';
import { Payment } from '../models/Payment.js';
import { Broadcast } from '../models/Broadcast.js';
import { formatNumber, userMention, progressBar } from '../utils/formatters.js';
import { broadcastService } from '../services/broadcast.js';
import { logger } from '../middleware/logger.js';

export function registerAdminCommands(bot) {
  // Admin panel
  bot.command('admin', adminOnly, async (ctx) => {
    const stats = await User.getStats();

    const text = [
      '🛡️ <b>Admin Panel</b>',
      '',
      `👥 Total Users: <b>${formatNumber(stats.total)}</b>`,
      `📈 Active (7d): <b>${formatNumber(stats.active)}</b>`,
      `🚫 Banned: <b>${formatNumber(stats.banned)}</b>`,
      `⭐ Premium: <b>${formatNumber(stats.premium)}</b>`,
      `👑 Admins: <b>${formatNumber(stats.admins)}</b>`,
    ].join('\n');

    await ctx.reply(text, {
      parse_mode: 'HTML',
      reply_markup: adminKeyboard(),
    });
  });

  // Broadcast command: /broadcast <message>
  bot.command('broadcast', adminOnly, async (ctx) => {
    const message = ctx.match?.trim();

    if (!message) {
      return ctx.reply('📢 Usage: /broadcast <message>\n\nHTML formatting is supported.');
    }

    const users = await User.find({ isBanned: false }).select('telegramId').lean();
    const totalRecipients = users.length;

    if (totalRecipients === 0) {
      return ctx.reply('📢 No users to broadcast to.');
    }

    // Create broadcast record
    const broadcast = await Broadcast.create({
      message,
      sentBy: ctx.from.id,
      totalRecipients,
      status: 'running',
      startedAt: new Date(),
    });

    const statusMsg = await ctx.reply(
      `📢 <b>Broadcasting...</b>\n\n` +
        `📊 Progress: ${progressBar(0, totalRecipients)}\n` +
        `✅ Sent: 0 / ${formatNumber(totalRecipients)}`,
      { parse_mode: 'HTML' }
    );

    // Run broadcast in background
    const result = await broadcastService.execute(
      ctx.api,
      users.map((u) => u.telegramId),
      message,
      ctx.chat.id,
      statusMsg.message_id
    );

    // Update broadcast record
    broadcast.successCount = result.success;
    broadcast.failCount = result.failed;
    broadcast.errors = result.errors;
    broadcast.status = 'completed';
    broadcast.completedAt = new Date();
    await broadcast.save();

    await ctx.api.editMessageText(
      ctx.chat.id,
      statusMsg.message_id,
      `📢 <b>Broadcast Complete!</b>\n\n` +
        `✅ Sent: ${formatNumber(result.success)}\n` +
        `❌ Failed: ${formatNumber(result.failed)}\n` +
        `📊 Total: ${formatNumber(totalRecipients)}`,
      { parse_mode: 'HTML' }
    );
  });

  // Ban user: /ban <userId> [reason]
  bot.command('ban', adminOnly, async (ctx) => {
    const args = (ctx.match || '').split(' ');
    const userId = parseInt(args[0]);
    const reason = args.slice(1).join(' ') || 'No reason specified';

    if (!userId) {
      return ctx.reply('🚫 Usage: /ban <userId> [reason]');
    }

    const user = await User.findOne({ telegramId: userId });
    if (!user) {
      return ctx.reply('❌ User not found.');
    }

    user.isBanned = true;
    user.banReason = reason;
    await user.save();

    await ctx.reply(`🚫 User ${formatNumber(userId)} has been banned.\nReason: ${reason}`);

    // Notify the user
    try {
      await ctx.api.sendMessage(userId, `⛔ You have been banned from using this bot.\nReason: ${reason}`);
    } catch {
      // User might have blocked the bot
    }
  });

  // Unban user: /unban <userId>
  bot.command('unban', adminOnly, async (ctx) => {
    const userId = parseInt(ctx.match);

    if (!userId) {
      return ctx.reply('✅ Usage: /unban <userId>');
    }

    const user = await User.findOne({ telegramId: userId });
    if (!user) {
      return ctx.reply('❌ User not found.');
    }

    user.isBanned = false;
    user.banReason = '';
    await user.save();

    await ctx.reply(`✅ User ${formatNumber(userId)} has been unbanned.`);

    try {
      await ctx.api.sendMessage(userId, '✅ You have been unbanned. You can use the bot again.');
    } catch {
      // User might have blocked the bot
    }
  });

  // Stats: /stats
  bot.command('stats', adminOnly, async (ctx) => {
    const stats = await User.getStats();
    const revenue = await Payment.getTotalRevenue();
    const uptime = process.uptime();
    const uptimeStr = `${Math.floor(uptime / 3600)}h ${Math.floor((uptime % 3600) / 60)}m`;

    const text = [
      '📊 <b>Bot Statistics</b>',
      '',
      '👥 <b>Users</b>',
      `  Total: ${formatNumber(stats.total)}`,
      `  Active (7d): ${formatNumber(stats.active)}`,
      `  Premium: ${formatNumber(stats.premium)}`,
      `  Banned: ${formatNumber(stats.banned)}`,
      '',
      '💰 <b>Revenue</b>',
      `  Total: $${(revenue.total / 100).toFixed(2)}`,
      `  Transactions: ${revenue.count}`,
      '',
      '🤖 <b>System</b>',
      `  Uptime: ${uptimeStr}`,
      `  Memory: ${(process.memoryUsage().heapUsed / 1024 / 1024).toFixed(1)} MB`,
      `  Node: ${process.version}`,
    ].join('\n');

    await ctx.reply(text, { parse_mode: 'HTML' });
  });
}

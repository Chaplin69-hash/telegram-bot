import config from '../config/index.js';
import { User } from '../models/User.js';

export function setupAuth(bot) {
  bot.use(async (ctx, next) => {
    // Load or create user
    if (ctx.from) {
      ctx.user = await User.findOrCreate(ctx);
    }

    // Check if user is admin
    ctx.isAdmin = config.admin.ids.includes(ctx.from?.id);

    // Check if user is banned
    if (ctx.user?.isBanned) {
      await ctx.reply('⛔ You have been banned from using this bot.');
      return;
    }

    return next();
  });
}

// Guard middleware: only allow admins
export function adminOnly(ctx, next) {
  if (!ctx.isAdmin) {
    return ctx.reply('⛔ This command is for administrators only.');
  }
  return next();
}

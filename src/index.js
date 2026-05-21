import { Bot, GrammyError, HttpError } from 'grammy';
import { hydrate } from '@grammyjs/hydrate';
import { limit } from '@grammyjs/runner';
import config from './config/index.js';
import { connectDB } from './services/database.js';
import { logger } from './middleware/logger.js';
import { setupSession } from './middleware/session.js';
import { setupAuth } from './middleware/auth.js';
import { setupRateLimit } from './middleware/rateLimit.js';
import { errorHandler } from './middleware/errorHandler.js';
import { registerStartCommand } from './commands/start.js';
import { registerHelpCommand } from './commands/help.js';
import { registerSettingsCommand } from './commands/settings.js';
import { registerAdminCommands } from './commands/admin.js';
import { registerCallbackHandlers } from './handlers/callback.js';
import { registerPaymentHandlers } from './handlers/payment.js';

export async function createBot() {
  const bot = new Bot(config.bot.token);

  // ── Middleware Pipeline (order matters) ──
  bot.use(hydrate());
  bot.use(errorHandler);
  bot.use(setupRateLimit());
  bot.use(logger);
  await setupSession(bot);
  setupAuth(bot);

  // ── Register Commands ──
  registerStartCommand(bot);
  registerHelpCommand(bot);
  registerSettingsCommand(bot);
  registerAdminCommands(bot);

  // ── Register Handlers ──
  registerCallbackHandlers(bot);
  registerPaymentHandlers(bot);

  // ── Fallback for unknown messages ──
  bot.on('message', async (ctx) => {
    await ctx.reply('🤔 I didn\'t understand that. Try /help to see available commands.');
  });

  // ── Global Error Handling ──
  bot.catch((err) => {
    const ctx = err.ctx;
    const e = err.error;

    logger.error(`Error while handling update ${ctx.update.update_id}:`);

    if (e instanceof GrammyError) {
      logger.error(`Grammy error: ${e.description}`);
    } else if (e instanceof HttpError) {
      logger.error(`HTTP error: ${e}`);
    } else {
      logger.error(`Unknown error: ${e}`);
    }
  });

  return bot;
}

export async function startBot() {
  logger.info('🚀 Starting GramMy Pro Bot...');

  // Connect to MongoDB
  await connectDB();
  logger.info('✅ Database connected');

  const bot = await createBot();

  // Set bot commands for menu
  await bot.api.setMyCommands([
    { command: 'start', description: '🚀 Start the bot' },
    { command: 'help', description: '📖 Show help & commands' },
    { command: 'settings', description: '⚙️ User settings' },
    { command: 'admin', description: '🛡️ Admin panel (admin only)' },
  ]);

  if (config.bot.mode === 'webhook') {
    logger.info('📡 Starting in webhook mode...');
    const { startWebhook } = await import('./webhook.js');
    await startWebhook(bot);
  } else {
    logger.info('🔄 Starting in polling mode...');
    await bot.start({
      onStart: (botInfo) => {
        logger.info(`✅ @${botInfo.username} is running in polling mode`);
      },
    });
  }
}

// Auto-start if run directly
startBot().catch((err) => {
  logger.error('Fatal error:', err);
  process.exit(1);
});

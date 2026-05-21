import express from 'express';
import { webhookCallback } from 'grammy';
import helmet from 'helmet';
import config from './config/index.js';
import { logger } from './middleware/logger.js';

export async function startWebhook(bot) {
  const app = express();

  // Security headers
  app.use(helmet());

  // Health check endpoint
  app.get('/health', (req, res) => {
    res.json({ status: 'ok', uptime: process.uptime() });
  });

  // Stripe webhook needs raw body
  app.post('/stripe/webhook', express.raw({ type: 'application/json' }), async (req, res) => {
    try {
      const { handleStripeWebhook } = await import('./services/payment.js');
      await handleStripeWebhook(req.body, req.headers['stripe-signature']);
      res.json({ received: true });
    } catch (err) {
      logger.error('Stripe webhook error:', err);
      res.status(400).json({ error: err.message });
    }
  });

  // Telegram webhook endpoint
  app.use(express.json());
  app.use(config.webhook.path, webhookCallback(bot, 'express'));

  // Set webhook with Telegram
  await bot.api.setWebhook(`${config.webhook.url}${config.webhook.path}`, {
    allowed_updates: ['message', 'callback_query', 'pre_checkout_query', 'shipping_query'],
  });
  logger.info(`📡 Webhook set to ${config.webhook.url}${config.webhook.path}`);

  // Start server
  app.listen(config.webhook.port, () => {
    logger.info(`🌐 Webhook server listening on port ${config.webhook.port}`);
  });
}

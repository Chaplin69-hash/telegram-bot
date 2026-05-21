import config from '../config/index.js';
import { Payment } from '../models/Payment.js';
import { User } from '../models/User.js';
import { logger } from '../middleware/logger.js';

export function registerPaymentHandlers(bot) {
  // Stripe checkout scaffold
  bot.callbackQuery(/^stripe:(.+)$/, async (ctx) => {
    const plan = ctx.match[1];
    await ctx.answerCallbackQuery();

    if (!config.stripe.secretKey) {
      return ctx.editMessageText(
        '💳 <b>Card Payments</b>\n\n' +
          'Stripe integration is scaffolded but not configured.\n\n' +
          'Set STRIPE_SECRET_KEY in your environment to enable.',
        { parse_mode: 'HTML' }
      );
    }

    try {
      const { paymentService } = await import('../services/payment.js');

      const plans = {
        monthly: { name: 'Premium Monthly', amount: 499, currency: 'usd' },
        yearly: { name: 'Premium Yearly', amount: 2999, currency: 'usd' },
      };

      const selectedPlan = plans[plan];
      if (!selectedPlan) {
        return ctx.answerCallbackQuery({ text: '❌ Invalid plan', show_alert: true });
      }

      const orderId = `order_${ctx.from.id}_${Date.now()}`;

      // Create payment record
      await Payment.create({
        userId: ctx.from.id,
        orderId,
        provider: 'stripe',
        amount: selectedPlan.amount,
        currency: selectedPlan.currency,
        description: selectedPlan.name,
        status: 'pending',
      });

      // Create Stripe checkout session
      const session = await paymentService.createCheckout({
        orderId,
        ...selectedPlan,
        successUrl: `https://t.me/${config.bot.username}`,
        cancelUrl: `https://t.me/${config.bot.username}`,
      });

      await ctx.editMessageText(
        `💳 <b>Checkout</b>\n\n` +
          `Plan: ${selectedPlan.name}\n` +
          `Amount: $${(selectedPlan.amount / 100).toFixed(2)}\n\n` +
          `Click below to complete payment:`,
        {
          parse_mode: 'HTML',
          reply_markup: {
            inline_keyboard: [
              [{ text: '💳 Pay Now', url: session.url }],
              [{ text: '🔙 Back', callback_data: 'premium' }],
            ],
          },
        }
      );
    } catch (err) {
      logger.error('Stripe checkout error:', err);
      await ctx.reply('⚠️ Payment processing error. Please try again later.');
    }
  });

  // Telegram Stars payment scaffold
  bot.callbackQuery(/^stars:(.+)$/, async (ctx) => {
    const plan = ctx.match[1];
    await ctx.answerCallbackQuery();

    // Scaffold for Telegram Stars payment
    // In production, use ctx.replyWithInvoice() for native Telegram payments
    await ctx.editMessageText(
      '⭐ <b>Telegram Stars Payment</b>\n\n' +
        'This integrates with Telegram\'s native Stars payment system.\n\n' +
        'In production, this would send a Telegram invoice using:\n' +
        '<code>ctx.replyWithInvoice()</code>\n\n' +
        'Plan: ' + plan,
      { parse_mode: 'HTML' }
    );
  });

  // Pre-checkout query handler (required for Telegram payments)
  bot.on('pre_checkout_query', async (ctx) => {
    try {
      // Validate the payment
      const orderId = ctx.preCheckoutQuery.invoice_payload;

      // In production: verify order exists, check inventory, etc.
      await ctx.answerPreCheckoutQuery(true);
    } catch (err) {
      logger.error('Pre-checkout error:', err);
      await ctx.answerPreCheckoutQuery(false, {
        error_message: 'Payment could not be processed. Please try again.',
      });
    }
  });

  // Successful payment handler
  bot.on('message:successful_payment', async (ctx) => {
    const payment = ctx.message.successful_payment;

    logger.info('Payment received:', {
      userId: ctx.from.id,
      amount: payment.total_amount,
      currency: payment.currency,
      chargeId: payment.telegram_payment_charge_id,
    });

    // Update payment record
    await Payment.findOneAndUpdate(
      { userId: ctx.from.id, status: 'pending' },
      {
        status: 'completed',
        telegramPaymentChargeId: payment.telegram_payment_charge_id,
      },
      { sort: { createdAt: -1 } }
    );

    // Grant premium access
    const user = await User.findOne({ telegramId: ctx.from.id });
    if (user) {
      user.isPremium = true;
      await user.save();
    }

    await ctx.reply(
      '✅ <b>Payment Successful!</b>\n\n' +
        '🎉 Welcome to Premium! You now have access to all features.\n\n' +
        'Thank you for your support! ❤️',
      { parse_mode: 'HTML' }
    );
  });
}

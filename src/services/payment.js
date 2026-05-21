import config from '../config/index.js';
import { Payment } from '../models/Payment.js';
import { User } from '../models/User.js';
import { logger } from '../middleware/logger.js';

let stripe = null;

function getStripe() {
  if (!stripe && config.stripe.secretKey) {
    import('stripe').then((mod) => {
      stripe = mod.default(config.stripe.secretKey);
    });
  }
  return stripe;
}

export const paymentService = {
  /**
   * Create a Stripe Checkout session
   */
  async createCheckout({ orderId, name, amount, currency, successUrl, cancelUrl }) {
    const stripeInstance = getStripe();
    if (!stripeInstance) throw new Error('Stripe not configured');

    const session = await stripeInstance.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [
        {
          price_data: {
            currency,
            product_data: { name },
            unit_amount: amount,
          },
          quantity: 1,
        },
      ],
      mode: 'payment',
      success_url: `${successUrl}?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: cancelUrl,
      metadata: { orderId },
    });

    // Update payment record with session ID
    await Payment.findOneAndUpdate({ orderId }, { stripeSessionId: session.id });

    return session;
  },

  /**
   * Handle Stripe webhook
   */
  async handleWebhook(payload, signature) {
    const stripeInstance = getStripe();
    if (!stripeInstance) throw new Error('Stripe not configured');

    const event = stripeInstance.webhooks.constructEvent(
      payload,
      signature,
      config.stripe.webhookSecret
    );

    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object;
        const orderId = session.metadata.orderId;

        const payment = await Payment.findOneAndUpdate(
          { orderId },
          { status: 'completed', stripeSessionId: session.id },
          { new: true }
        );

        if (payment) {
          const user = await User.findOne({ telegramId: payment.userId });
          if (user) {
            user.isPremium = true;
            await user.save();
          }

          // Notify user via bot
          logger.info(`Payment completed for user ${payment.userId}`);
        }
        break;
      }

      case 'checkout.session.expired': {
        const session = event.data.object;
        await Payment.findOneAndUpdate(
          { stripeSessionId: session.id },
          { status: 'failed' }
        );
        break;
      }

      case 'charge.refunded': {
        const charge = event.data.object;
        await Payment.findOneAndUpdate(
          { stripeSessionId: charge.payment_intent },
          { status: 'refunded' }
        );
        break;
      }

      default:
        logger.info(`Unhandled Stripe event: ${event.type}`);
    }

    return { received: true };
  },
};

export async function handleStripeWebhook(payload, signature) {
  return paymentService.handleWebhook(payload, signature);
}

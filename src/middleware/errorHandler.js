import { logger } from './logger.js';

export async function errorHandler(ctx, next) {
  try {
    await next();
  } catch (err) {
    logger.error('Unhandled error in middleware:', {
      error: err.message,
      stack: err.stack,
      userId: ctx.from?.id,
      updateId: ctx.update?.update_id,
    });

    // Try to send user-friendly error message
    try {
      await ctx.reply(
        '⚠️ Something went wrong. Our team has been notified. Please try again later.',
        { parse_mode: 'HTML' }
      );
    } catch {
      // If we can't even send the error message, just log it
      logger.error('Failed to send error message to user');
    }
  }
}

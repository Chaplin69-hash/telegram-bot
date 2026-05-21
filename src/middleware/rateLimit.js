import config from '../config/index.js';

// Simple in-memory rate limiter
const userRequests = new Map();

export function setupRateLimit() {
  // Clean up old entries every 5 minutes
  setInterval(() => {
    const now = Date.now();
    for (const [key, data] of userRequests.entries()) {
      if (now - data.windowStart > config.rateLimit.windowMs) {
        userRequests.delete(key);
      }
    }
  }, 5 * 60 * 1000);

  return async function rateLimitMiddleware(ctx, next) {
    if (!ctx.from) return next();

    const userId = ctx.from.id;
    const now = Date.now();

    // Admins bypass rate limiting
    if (config.admin.ids.includes(userId)) return next();

    let userData = userRequests.get(userId);

    if (!userData || now - userData.windowStart > config.rateLimit.windowMs) {
      userData = { count: 0, windowStart: now };
      userRequests.set(userId, userData);
    }

    userData.count++;

    if (userData.count > config.rateLimit.requests) {
      const retryAfter = Math.ceil(
        (config.rateLimit.windowMs - (now - userData.windowStart)) / 1000
      );
      return ctx.reply(
        `⏳ Too many requests. Please wait ${retryAfter} seconds before trying again.`
      );
    }

    return next();
  };
}

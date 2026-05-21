import 'dotenv/config';

const required = ['BOT_TOKEN', 'MONGODB_URI'];

for (const key of required) {
  if (!process.env[key]) {
    console.error(`❌ Missing required env variable: ${key}`);
    process.exit(1);
  }
}

const config = {
  bot: {
    token: process.env.BOT_TOKEN,
    username: process.env.BOT_USERNAME || 'bot',
    mode: process.env.BOT_MODE || 'polling',
  },
  db: {
    uri: process.env.MONGODB_URI,
  },
  admin: {
    ids: (process.env.ADMIN_IDS || '')
      .split(',')
      .map(Number)
      .filter(Boolean),
  },
  webhook: {
    url: process.env.WEBHOOK_URL || '',
    path: process.env.WEBHOOK_PATH || '/webhook',
    port: Number(process.env.PORT) || 3000,
  },
  stripe: {
    secretKey: process.env.STRIPE_SECRET_KEY || '',
    webhookSecret: process.env.STRIPE_WEBHOOK_SECRET || '',
  },
  logging: {
    level: process.env.LOG_LEVEL || 'info',
  },
  rateLimit: {
    requests: Number(process.env.RATE_LIMIT_REQUESTS) || 20,
    windowMs: Number(process.env.RATE_LIMIT_WINDOW_MS) || 60000,
  },
};

export default config;

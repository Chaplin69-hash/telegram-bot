import winston from 'winston';
import config from '../config/index.js';

export const logger = winston.createLogger({
  level: config.logging.level,
  format: winston.format.combine(
    winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  defaultMeta: { service: 'grammy-pro-bot' },
  transports: [
    new winston.transports.Console({
      format: winston.format.combine(
        winston.format.colorize(),
        winston.format.printf(({ timestamp, level, message, ...meta }) => {
          const metaStr = Object.keys(meta).length > 1 ? ` ${JSON.stringify(meta)}` : '';
          return `${timestamp} [${level}]: ${message}${metaStr}`;
        })
      ),
    }),
  ],
});

// grammY middleware: log each incoming update
export async function logMiddleware(ctx, next) {
  const start = Date.now();
  const updateType = Object.keys(ctx.update).filter((k) => k !== 'update_id')[0];

  logger.info(`← ${updateType}`, {
    userId: ctx.from?.id,
    username: ctx.from?.username,
    chatId: ctx.chat?.id,
  });

  await next();

  const ms = Date.now() - start;
  logger.info(`→ ${updateType} (${ms}ms)`);
}

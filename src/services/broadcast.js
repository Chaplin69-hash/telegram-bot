import { logger } from '../middleware/logger.js';
import { progressBar } from '../utils/formatters.js';

// Rate: Telegram allows ~30 messages/second to different chats
const BATCH_SIZE = 25;
const BATCH_DELAY_MS = 1200; // 1.2 seconds between batches

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export const broadcastService = {
  /**
   * Execute broadcast to all users
   */
  async execute(api, userIds, message, chatId, statusMessageId) {
    const total = userIds.length;
    let success = 0;
    let failed = 0;
    const errors = [];

    for (let i = 0; i < total; i += BATCH_SIZE) {
      const batch = userIds.slice(i, i + BATCH_SIZE);

      const results = await Promise.allSettled(
        batch.map(async (userId) => {
          try {
            await api.sendMessage(userId, message, { parse_mode: 'HTML' });
            return { userId, ok: true };
          } catch (err) {
            return { userId, ok: false, error: err.description || err.message };
          }
        })
      );

      for (const result of results) {
        if (result.status === 'fulfilled' && result.value.ok) {
          success++;
        } else {
          failed++;
          const errInfo = result.status === 'fulfilled' ? result.value : { userId: 'unknown', error: result.reason?.message };
          errors.push(errInfo);
        }
      }

      // Update progress every 5 batches
      if (i % (BATCH_SIZE * 5) === 0 && chatId && statusMessageId) {
        try {
          await api.editMessageText(
            chatId,
            statusMessageId,
            `📢 <b>Broadcasting...</b>\n\n` +
              `📊 Progress: ${progressBar(i + batch.length, total)}\n` +
              `✅ Sent: ${success} / ${total}\n` +
              `❌ Failed: ${failed}`,
            { parse_mode: 'HTML' }
          );
        } catch {
          // Ignore edit failures
        }
      }

      // Delay between batches to avoid rate limits
      if (i + BATCH_SIZE < total) {
        await sleep(BATCH_DELAY_MS);
      }
    }

    logger.info(`Broadcast complete: ${success} sent, ${failed} failed out of ${total}`);

    return { success, failed, total, errors };
  },
};

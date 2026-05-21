/**
 * Input validators
 */

/**
 * Validate a Telegram user ID
 */
export function isValidUserId(id) {
  const num = Number(id);
  return Number.isInteger(num) && num > 0;
}

/**
 * Validate message length for Telegram (max 4096 chars)
 */
export function isValidMessage(text) {
  return typeof text === 'string' && text.length > 0 && text.length <= 4096;
}

/**
 * Validate callback data format
 */
export function parseCallbackData(data) {
  if (!data || typeof data !== 'string') return null;
  const parts = data.split(':');
  return { action: parts[0], value: parts.slice(1).join(':'), parts };
}

/**
 * Sanitize text for HTML parse mode
 */
export function sanitizeHtml(text) {
  return String(text)
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/&/g, '&amp;');
}

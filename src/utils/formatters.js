/**
 * Format user mention with link
 */
export function userMention(user) {
  const name = [user.firstName, user.lastName].filter(Boolean).join(' ') || 'Unknown';
  return `<a href="tg://user?id=${user.telegramId}">${escapeHtml(name)}</a>`;
}

/**
 * Escape HTML special characters
 */
export function escapeHtml(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * Format number with commas
 */
export function formatNumber(num) {
  return Number(num).toLocaleString('en-US');
}

/**
 * Format currency amount
 */
export function formatCurrency(amount, currency = 'USD') {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
  }).format(amount / 100);
}

/**
 * Format date relative to now
 */
export function timeAgo(date) {
  const seconds = Math.floor((Date.now() - new Date(date).getTime()) / 1000);

  const intervals = [
    { label: 'year', seconds: 31536000 },
    { label: 'month', seconds: 2592000 },
    { label: 'week', seconds: 604800 },
    { label: 'day', seconds: 86400 },
    { label: 'hour', seconds: 3600 },
    { label: 'minute', seconds: 60 },
  ];

  for (const interval of intervals) {
    const count = Math.floor(seconds / interval.seconds);
    if (count >= 1) {
      return `${count} ${interval.label}${count > 1 ? 's' : ''} ago`;
    }
  }

  return 'just now';
}

/**
 * Progress bar for broadcast
 */
export function progressBar(current, total, length = 20) {
  const fraction = current / total;
  const filled = Math.round(fraction * length);
  const empty = length - filled;
  const bar = '█'.repeat(filled) + '░'.repeat(empty);
  return `${bar} ${Math.round(fraction * 100)}%`;
}

import { InlineKeyboard } from 'grammy';

/**
 * Main menu keyboard
 */
export function mainMenuKeyboard() {
  return new InlineKeyboard()
    .text('📖 Help', 'help')
    .text('⚙️ Settings', 'settings')
    .row()
    .text('💳 Premium', 'premium')
    .text('📊 My Stats', 'mystats')
    .row()
    .url('🌐 GitHub', 'https://github.com/Chaplin69-hash');
}

/**
 * Settings keyboard
 */
export function settingsKeyboard(user) {
  const lang = user?.language || 'en';
  const notif = user?.notifications ?? true;

  return new InlineKeyboard()
    .text(`🌐 Language: ${lang.toUpperCase()}`, 'settings:language')
    .row()
    .text(`${notif ? '🔔' : '🔕'} Notifications: ${notif ? 'ON' : 'OFF'}`, 'settings:notifications')
    .row()
    .text('🔙 Back to Menu', 'main_menu');
}

/**
 * Language selection keyboard
 */
export function languageKeyboard() {
  return new InlineKeyboard()
    .text('🇬🇧 English', 'lang:en')
    .text('🇷🇺 Русский', 'lang:ru')
    .row()
    .text('🔙 Back', 'settings');
}

/**
 * Confirm dialog keyboard
 */
export function confirmKeyboard(action) {
  return new InlineKeyboard()
    .text('✅ Yes', `confirm:${action}`)
    .text('❌ No', `cancel:${action}`);
}

/**
 * Admin panel keyboard
 */
export function adminKeyboard() {
  return new InlineKeyboard()
    .text('📊 Statistics', 'admin:stats')
    .text('👥 Users', 'admin:users')
    .row()
    .text('📢 Broadcast', 'admin:broadcast')
    .text('🚫 Banned', 'admin:banned')
    .row()
    .text('💰 Revenue', 'admin:revenue')
    .text('🔙 Close', 'admin:close');
}

/**
 * Pagination keyboard for lists
 */
export function paginationKeyboard(currentPage, totalPages, prefix) {
  const keyboard = new InlineKeyboard();

  if (currentPage > 1) {
    keyboard.text('◀️', `${prefix}:page:${currentPage - 1}`);
  }

  keyboard.text(`${currentPage}/${totalPages}`, 'noop');

  if (currentPage < totalPages) {
    keyboard.text('▶️', `${prefix}:page:${currentPage + 1}`);
  }

  return keyboard;
}

/**
 * Premium plans keyboard
 */
export function premiumKeyboard() {
  return new InlineKeyboard()
    .text('⭐ Monthly — $4.99', 'buy:monthly')
    .row()
    .text('⭐ Yearly — $29.99 (save 50%)', 'buy:yearly')
    .row()
    .text('🌟 Telegram Stars — 50⭐', 'buy:stars')
    .row()
    .text('🔙 Back', 'main_menu');
}

/**
 * Back button
 */
export function backButton(callbackData) {
  return new InlineKeyboard().text('🔙 Back', callbackData);
}

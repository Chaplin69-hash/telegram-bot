import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import i18next from 'i18next';

const __dirname = dirname(fileURLToPath(import.meta.url));

const en = JSON.parse(readFileSync(join(__dirname, '../locales/en.json'), 'utf-8'));
const ru = JSON.parse(readFileSync(join(__dirname, '../locales/ru.json'), 'utf-8'));

// Initialize i18next
await i18next.init({
  lng: 'en',
  fallbackLng: 'en',
  resources: {
    en: { translation: en },
    ru: { translation: ru },
  },
  interpolation: { escapeValue: false },
});

/**
 * i18n middleware — sets ctx.t() based on user session language
 */
export async function i18nMiddleware(ctx, next) {
  const lang = ctx.session?.language || 'en';
  ctx.t = (key, params) => i18next.t(key, { lng: lang, ...params });
  return next();
}

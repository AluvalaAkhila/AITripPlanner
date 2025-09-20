export const i18n = {
  defaultLocale: 'en',
  locales: ['en', 'es', 'fr', 'hi', 'de', 'it', 'pt'],
} as const;

export type Locale = (typeof i18n)['locales'][number];

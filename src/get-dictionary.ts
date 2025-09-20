
import type { i18n } from '../i18n-config';

// We enumerate all dictionaries here for better linting and typescript support
// We also get the default import for cleaner types
const dictionaries = {
  en: () => import('./dictionaries/en.json').then((module) => module.default),
  es: () => import('./dictionaries/es.json').then((module) => module.default),
  fr: () => import('./dictionaries/fr.json').then((module) => module.default),
  hi: () => import('./dictionaries/hi.json').then((module) => module.default),
  de: () => import('./dictionaries/de.json').then((module) => module.default),
  it: () => import('./dictionaries/it.json').then((module) => module.default),
  pt: () => import('./dictionaries/pt.json').then((module) => module.default),
};

export type Dictionary = Awaited<ReturnType<typeof dictionaries['en']>>;

export const getDictionary = (locale: Locale) =>
  dictionaries[locale]?.() ?? dictionaries.en();

export type Locale = keyof typeof dictionaries;

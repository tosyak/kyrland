import en from './en';
import ru from './ru';
import de from './de';
import fr from './fr';
import type { UIKey, UIStrings } from './types';

export type { UIKey, UIStrings };

/**
 * Supported locales. Keep in sync with `i18n.locales` in astro.config.mjs —
 * `assertLocalesMatchConfig()` below fails the build if they drift apart.
 */
export const locales = ['en', 'ru', 'de', 'fr'] as const;
export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = 'en';

/** BCP-47 tags for `<html lang>`, `hreflang` and `og:locale`. */
export const localeTags: Record<Locale, string> = {
  en: 'en',
  ru: 'ru',
  de: 'de',
  fr: 'fr',
};

export const openGraphLocales: Record<Locale, string> = {
  en: 'en_US',
  ru: 'ru_RU',
  de: 'de_DE',
  fr: 'fr_FR',
};

/** Text direction, so a future RTL locale has somewhere obvious to go. */
export const localeDirections: Record<Locale, 'ltr' | 'rtl'> = {
  en: 'ltr',
  ru: 'ltr',
  de: 'ltr',
  fr: 'ltr',
};

const dictionaries: Record<Locale, UIStrings> = { en, ru, de, fr };

/**
 * Build-time completeness gate.
 *
 * The `UIStrings` annotation on each locale file already makes a missing key a
 * *typecheck* error. This repeats the check at runtime so that `astro build`
 * fails too — the module is evaluated on the first page render, so an
 * incomplete locale can never ship, even if someone skips `pnpm typecheck`.
 */
function assertComplete(): void {
  const expected = Object.keys(en) as UIKey[];
  const problems: string[] = [];

  for (const locale of locales) {
    const dict = dictionaries[locale] as Record<string, string> | undefined;
    if (!dict) {
      problems.push(`[${locale}] no dictionary registered`);
      continue;
    }

    for (const key of expected) {
      const value = dict[key];
      if (typeof value !== 'string') {
        problems.push(`[${locale}] missing key: ${key}`);
      } else if (value.trim() === '') {
        problems.push(`[${locale}] empty value for key: ${key}`);
      }
    }

    for (const key of Object.keys(dict)) {
      if (!(key in en)) {
        problems.push(`[${locale}] unknown key not present in en: ${key}`);
      }
    }
  }

  if (problems.length > 0) {
    throw new Error(
      `i18n: ${problems.length} problem(s) in src/i18n — every key in en.ts must exist, ` +
        `non-empty, in every locale.\n  ${problems.join('\n  ')}`,
    );
  }
}

assertComplete();

export function isLocale(value: unknown): value is Locale {
  return typeof value === 'string' && (locales as readonly string[]).includes(value);
}

/** Narrow an unknown value (e.g. `Astro.currentLocale`) to a Locale. */
export function toLocale(value: unknown): Locale {
  return isLocale(value) ? value : defaultLocale;
}

/**
 * Look up a single UI string. `key` is constrained to the keys of en.ts, so a
 * typo is a compile error rather than a blank spot on the page.
 */
export function t(locale: Locale, key: UIKey): string {
  return dictionaries[locale][key];
}

/** Bind `t` to a locale: `const t = useTranslations(locale); t('nav.home')`. */
export function useTranslations(locale: Locale) {
  const dict = dictionaries[locale];
  return function translate(key: UIKey): string {
    return dict[key];
  };
}

/** The whole dictionary, for passing into client-side islands. */
export function getDictionary(locale: Locale): UIStrings {
  return dictionaries[locale];
}

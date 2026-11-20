import { defaultLocale, isLocale, locales, type Locale } from './index';

/**
 * Routing helpers for the `src/pages/[...lang]/` tree.
 *
 * Every page lives once, under an optional rest parameter. `getStaticPaths`
 * emits `{ lang: undefined }` for English and `{ lang: 'ru' | 'de' | 'fr' }`
 * for the rest, which — with `prefixDefaultLocale: false` — gives `/tours/`
 * and `/ru/tours/` from a single file.
 *
 * Internally we always pass around the *unprefixed* path (`/tours/`) and add
 * the prefix at the last moment with `localizePath`.
 */

/** The `[...lang]` param value for a locale: `undefined` for the default. */
export function langParam(locale: Locale): Locale | undefined {
  return locale === defaultLocale ? undefined : locale;
}

/** `getStaticPaths` entries for a page that exists once per locale. */
export function localePaths() {
  return locales.map((locale) => ({
    params: { lang: langParam(locale) },
    props: { locale },
  }));
}

/** `/tours/` → `/tours/`, `/ru/tours/` → `/tours/`. */
export function stripLocale(pathname: string): string {
  const [, first, ...rest] = pathname.split('/');
  if (!isLocale(first)) return withSlashes(pathname);
  return withSlashes('/' + rest.join('/'));
}

/** Locale implied by a pathname, falling back to the default. */
export function localeFromPath(pathname: string): Locale {
  const first = pathname.split('/')[1];
  return isLocale(first) ? first : defaultLocale;
}

/** `('/tours/', 'ru')` → `/ru/tours/`; the default locale stays unprefixed. */
export function localizePath(path: string, locale: Locale): string {
  const base = stripLocale(path);
  return locale === defaultLocale ? base : withSlashes(`/${locale}${base}`);
}

/**
 * The hreflang cluster for a route: one absolute URL per locale the page
 * actually exists in, plus `x-default`.
 *
 * `available` defaults to every locale, which is right for the static pages —
 * they are generated from `localePaths()` and so always exist everywhere. Pages
 * built from content collections should pass the result of
 * `getAvailableLocales()` instead, so a tour that has not been translated yet is
 * never advertised as an alternate that would 404.
 *
 * x-default points at the default locale when it exists and at the first
 * available locale otherwise, because an x-default that 404s is worse than none.
 */
export function getAlternates(
  pathname: string,
  site: URL | string,
  available: readonly Locale[] = locales,
  routes?: Partial<Record<Locale, string>>,
): { hreflang: string; href: string }[] {
  const route = stripLocale(pathname);
  const present = locales.filter((locale) => available.includes(locale));
  if (present.length === 0) return [];

  const fallback = present.includes(defaultLocale) ? defaultLocale : present[0]!;

  return [
    ...present.map((locale) => ({
      hreflang: locale,
      href: new URL(routes?.[locale] ?? localizePath(route, locale), site).href,
    })),
    {
      hreflang: 'x-default',
      href: new URL(routes?.[fallback] ?? localizePath(route, fallback), site).href,
    },
  ];
}

/** Collapse duplicate slashes and force exactly one leading and trailing `/`. */
function withSlashes(path: string): string {
  const clean = `/${path}/`.replace(/\/+/g, '/');
  return clean;
}

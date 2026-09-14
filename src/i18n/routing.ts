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
 * The full hreflang cluster for a route: one absolute URL per locale plus
 * `x-default`, pointing at the default locale.
 */
export function getAlternates(
  pathname: string,
  site: URL | string,
): { hreflang: string; href: string }[] {
  const route = stripLocale(pathname);
  const alternates = locales.map((locale) => ({
    hreflang: locale,
    href: new URL(localizePath(route, locale), site).href,
  }));

  return [
    ...alternates,
    { hreflang: 'x-default', href: new URL(localizePath(route, defaultLocale), site).href },
  ];
}

/** Collapse duplicate slashes and force exactly one leading and trailing `/`. */
function withSlashes(path: string): string {
  const clean = `/${path}/`.replace(/\/+/g, '/');
  return clean;
}

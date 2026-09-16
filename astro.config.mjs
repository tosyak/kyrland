// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from './src/integrations/sitemap.mjs';
import tailwindcss from '@tailwindcss/vite';
import imageSitemap from './src/integrations/image-sitemap.mjs';
import audit from './src/integrations/audit.mjs';

/**
 * Canonical origin. Required by @astrojs/sitemap and by the absolute URLs the
 * <Head> component emits for canonical/hreflang/OpenGraph tags.
 * Override per environment with SITE_URL.
 */
const site = process.env.SITE_URL ?? 'https://example.com';

export default defineConfig({
  site,
  output: 'static',
  trailingSlash: 'always',
  build: {
    // Emits /tours/index.html, so every URL is directory-shaped and the
    // trailing slashes in canonical + hreflang tags resolve without a redirect.
    format: 'directory',
  },

  i18n: {
    locales: ['en', 'ru', 'de', 'fr'],
    defaultLocale: 'en',
    routing: {
      // English is served from the root: / , /ru/ , /de/ , /fr/
      prefixDefaultLocale: false,
      // A locale missing a page redirects to the English one rather than
      // silently serving English content on a localised URL.
      fallbackType: 'redirect',
    },
    // NOTE: `fallback: { ru: 'en', de: 'en', fr: 'en' }` is deliberately NOT set.
    //
    // Astro builds fallbacks from the *file tree*: it takes every route that has
    // no locale folder and injects a locale-prefixed copy. Our routes live under
    // `src/pages/[...lang]/`, so that injection produced `/ru/[...lang]/tours`,
    // which our own getStaticPaths then expanded into /ru/ru/tours/,
    // /ru/de/tours/, /fr/ru/tours/ and so on — 243 junk pages out of 355.
    //
    // It is also redundant here: every route is generated with
    // `locales.flatMap(...)`, so all four locales exist for every page by
    // construction and there is never a gap for a fallback to fill.
    //
    // If you ever restructure into per-locale page folders (src/pages/ru/, ...),
    // re-enable the map — `fallbackType` above is already set for it.
  },

  image: {
    // Sharp handles the AVIF/WebP derivatives that <Picture> and PhotoGallery
    // request. Masters come from scripts/prepare-photos.mjs; originals never
    // enter the repository. See docs/photo-guide.md.
    service: {
      entrypoint: 'astro/assets/services/sharp',
    },
  },

  integrations: [
    // Split by content type and locale, with lastmod from the content files
    // rather than from the moment of the build. See the integration for why.
    sitemap({ locales: ['en', 'ru', 'de', 'fr'], defaultLocale: 'en' }),
    // Must run after sitemap(): it edits the index that integration writes.
    imageSitemap(),
    // Last, so it sees the finished output including both sitemaps. Fails the
    // build on anything that would silently cost traffic.
    audit(),
  ],

  vite: {
    // Tailwind 4 is configured entirely in src/styles/global.css — there is
    // deliberately no tailwind.config.js.
    plugins: [tailwindcss()],
  },
});

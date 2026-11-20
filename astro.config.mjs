// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from './src/integrations/sitemap.mjs';
import tailwindcss from '@tailwindcss/vite';
import imageSitemap from './src/integrations/image-sitemap.mjs';
import audit from './src/integrations/audit.mjs';
import redirects from './src/integrations/redirects.mjs';
import { resolveBuildEnvironment } from './src/lib/build-environment.mjs';

/**
 * Resolve once for page metadata, sitemaps and deployment-specific headers.
 * Variables come from the build process environment; see docs/build-environment.md.
 */
const { site, preview } = resolveBuildEnvironment();

export default defineConfig({
  site,
  output: 'static',
  trailingSlash: 'always',
  build: {
    // Emits /tours/index.html, so every URL is directory-shaped and the
    // trailing slashes in canonical + hreflang tags resolve without a redirect.
    format: 'directory',

    // Inline every stylesheet rather than link it.
    //
    // The whole design system compresses to about 10 kB, which is small enough
    // that splitting out a "critical" subset would buy a smaller first payload
    // at the cost of a second request for the rest, a flash of unstyled content
    // while it lands, and a critical/non-critical boundary somebody has to keep
    // correct forever. One inlined copy avoids all three.
    //
    // Measured on a throttled mid-range Android: the external stylesheet was
    // render-blocking, and the h1 — the LCP element on most templates — could
    // not paint until it arrived. Inlining took LCP from 2.08 s to the figure
    // in docs/performance.md.
    //
    // This is only the right trade because the sheet is small. If it ever grows
    // past roughly 20 kB compressed, measure again before assuming.
    inlineStylesheets: 'always',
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
    // Missing translations are resolved through actual content relationships
    // and labelled English links; detail pages are not generated from UI alone.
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
    sitemap({ site, locales: ['en', 'ru', 'de', 'fr'], defaultLocale: 'en' }),
    // Must run after sitemap(): it edits the index that integration writes.
    imageSitemap(),
    // _redirects and _headers, both from docs/redirects.csv and the policy in
    // the integration. Before audit(), so a broken redirect file fails the
    // build alongside everything else rather than after it.
    redirects({ preview }),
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

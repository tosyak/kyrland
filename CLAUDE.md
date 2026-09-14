# CLAUDE.md

Guidance for working in this repository.

## What this is

A static, four-locale marketing/catalogue site built with Astro 5.

- **Astro 5**, `output: 'static'`, TypeScript `strict`
- **Tailwind CSS 4** via `@tailwindcss/vite` — configured in CSS, not JS
- **Locales**: `en` (default, unprefixed), `ru`, `de`, `fr`
- **Sharp** image service, AVIF + WebP output

## Commands

```bash
pnpm dev          # dev server
pnpm build        # static build to dist/
pnpm preview      # serve dist/
pnpm typecheck    # astro check
pnpm lint         # eslint
pnpm format       # prettier --write
pnpm check        # format:check + lint + typecheck + build
```

Requires Node >= 20.19. `pnpm` is pinned via `packageManager`.

## Routing: one file per route, four locales

Every page lives **once**, under `src/pages/[...lang]/`. The optional rest
parameter is `undefined` for English and the locale code otherwise, so a single
file produces `/tours/` **and** `/ru/tours/`, `/de/tours/`, `/fr/tours/`.

```ts
import { localePaths } from '../../i18n/routing';
export const getStaticPaths = localePaths; // simple pages

// pages with their own params:
export function getStaticPaths() {
  return locales.flatMap((locale) =>
    tours.map((tour) => ({
      params: { lang: langParam(locale), slug: tour.slug },
      props: { locale, tour },
    })),
  );
}
```

Declare `type Props = InferGetStaticPropsType<typeof getStaticPaths>` and
`Astro.props` is typed automatically — no cast needed.

**Do not** hand-write locale folders (`src/pages/ru/…`). Adding a route means
adding one file; it becomes available in all four locales for free.

**Do not** set `i18n.fallback` while routes live under `[...lang]`. Astro builds
fallbacks from the file tree and will inject a locale-prefixed copy of every
route, producing `/ru/ru/tours/`, `/fr/de/tours/` and so on. See the long comment
in `astro.config.mjs`. The fallback is also redundant: `locales.flatMap(...)`
guarantees every locale exists for every route.

### Links

Never hard-code a locale prefix. Build hrefs with `localizePath`:

```ts
localizePath('/tours/', locale); // /tours/  or  /ru/tours/
localizePath(`/blog/${post.slug}/`, locale);
```

URLs are directory-shaped with a trailing slash (`trailingSlash: 'always'`).

## i18n: interface text

`src/i18n/en.ts` is the **source of truth**. Its keys define the `UIKey` union;
`ru.ts`, `de.ts` and `fr.ts` are annotated `UIStrings`, so a missing or misspelled
key is a typecheck error.

```astro
import {t} from '../i18n';
{t(locale, 'nav.tours')}
```

Every piece of interface text — nav, buttons, labels, form errors, aria-labels —
must resolve through `t()`. A literal English string in a component is a bug.

Adding a key means adding it to **all four** files. Two gates enforce this:

1. `pnpm typecheck` — the `UIStrings` annotation rejects the locale file.
2. `pnpm build` — `assertComplete()` in `src/i18n/index.ts` throws on any missing
   or empty value, so an incomplete locale cannot ship even if typecheck is skipped.

Client-side scripts get their strings from a `data-` attribute rather than
hard-coding them — see `src/pages/[...lang]/contact.astro`.

### Content vs. interface text

`src/i18n/` is **only** for interface text. Catalogue content (tour names,
descriptions) lives in `src/data/catalog.ts` as `Record<Locale, string>`, ready to
be swapped for a content collection or CMS without touching routing.

## Head and SEO

`BaseLayout` takes `title`, `description` and optionally `locale`, `canonical`,
`ogImage`, `noindex`, and passes them to `src/components/Head.astro`.

`Head` derives the **full hreflang cluster from the current route** — all four
locales plus `x-default` — so no page hand-writes alternates. It also emits the
canonical URL, OpenGraph (with `og:locale:alternate`) and Twitter tags.

`@astrojs/sitemap` is configured with the same locale map and emits matching
`xhtml:link` alternates for all 108 URLs. `/404` is filtered out.

Set `SITE_URL` in the environment for real deployments; it defaults to
`https://example.com`.

## Images

Use `src/components/Picture.astro`, not a bare `<img>` or Astro's `<Picture>`:

```astro
<Picture
  src={hero}
  alt={t(locale, 'site.tagline')}
  priority
  widths={[640, 960, 1280, 1600]}
  sizes="(min-width: 72rem) 72rem, 100vw"
/>
```

It emits AVIF + WebP + a raster fallback, sets explicit `width`/`height` from the
source's intrinsic ratio (so nothing shifts as images decode), and defaults to
`loading="lazy"`. **Pass `priority` for anything above the fold** — that switches
it to `eager` + `fetchpriority="high"`.

Images must be imported local assets (`src/assets/`) so Astro can fingerprint and
transform them.

## Styling

Tailwind 4 is configured entirely in `src/styles/global.css` via `@theme`.
There is deliberately **no `tailwind.config.js`** — do not add one. Design tokens
declared in `@theme` become both CSS variables and utilities (`--color-ink-900`
gives `text-ink-900`, `bg-ink-900`, …).

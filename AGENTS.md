# AGENTS.md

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
in `astro.config.mjs`. Only fixed interface pages use every locale. Content detail paths are generated
from actual records; missing translations offer labelled English links.

### Links

Never hard-code a locale prefix. Build hrefs with `localizePath`:

```ts
localizePath('/tours/', locale); // /tours/  or  /ru/tours/
localizePath(`/destinations/${destination.slug}/`, locale);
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

## Content collections

Content lives in `src/content/`, schemas in `src/content.config.ts` with the
shared vocabulary in `src/content/_schemas.ts`, and all typed access in
`src/lib/content.ts`. **`docs/content-guide.md` is the editor-facing reference** —
send that to anyone writing Markdown, not this file.

Eight collections: `tours`, `categories`, `destinations`, `films`, `guides`,
`articles`, `practical`, `reviews`.

The tour catalogue was migrated from kyrgyzland.com — 26 tours in English and
Russian. On 24 September 2026 the user approved all 35 current programmes (70 EN/RU
records), including new product lines: all now have `draft: false`. See
`docs/tour-programme-approval.md`; prices and departure availability retain separate
verification. `docs/content-todo.md` lists every
empty field and why; `docs/redirects.csv` maps every old URL to its new one. The
seven categories (`roadtrip`, `trekking`, `horse-riding`, `cycling`,
`ski-touring`, `mountaineering`, `day-trips`) are the live site's own taxonomy,
not an invented one.

**Drafts.** Editorial permission is explicit `draft: false`, independent of
pricing. `getTours()` filters drafts out of every listing while leaving them
reachable at their own noindex preview URL. Article and practical records also
default to drafts until explicitly approved. Pass `includeDrafts` only in editorial
views. Migrated numeric fields are populated only where the source states an
unambiguous figure; ranges stay verbatim in each day's `notes`.

### Layout

`src/content/<collection>/<locale>/<slug>.md` for anything a reader sees in their
own language; `src/content/<collection>/<slug>.md` for `films`, `guides` and
`reviews`, which are deliberately locale-agnostic.

**Translations normally share a slug and sit in locale folders.** An optional
shared `translationKey` supports different localized URL slugs. Ids are
generated from frontmatter rather than the file path, so two files claiming the
same locale and slug collide into a duplicate-id build error instead of one
silently shadowing the other.

### Reading content

Never call `getCollection` directly. Go through `src/lib/content.ts`, which reads
every collection once per build and runs the cross-entry checks first:

```ts
import { getToursByCategory, getAvailableLocales } from '../lib/content';

const tours = await getToursByCategory('high-passes', locale);
const available = await getAvailableLocales('tours', slug);
```

Query helpers: `getToursByCategory`, `getToursByDestination`, `getToursByMonth`,
`getDestinationsByRegion`, `getRelatedTours`, `getUpcomingDepartures`,
`getFilmsByDestination`, plus per-collection getters and `getCoverageReport`.

### hreflang comes from the content

`getTranslations(collection, slug)` resolves an entry across locales by its
shared `translationKey ?? slug`, and `getAvailableLocales()` narrows that to a list. Pass it into
`BaseLayout`:

```astro
<BaseLayout locale={locale} availableLocales={available} ...>
```

`BaseLayout` resolves actual content routes through `getPageTranslations()`.
`Head` and `LanguageSwitcher` consume the same route map, including translated
slugs. Missing translations offer an explicit `→EN` fallback; they are not
hreflang alternatives for the unavailable language. Approved pages link only to
approved translations. `LanguageContext` preserves allowed query fields and
existing/mapped anchors; contact validation and native POST remain separate.

### The tour detail template

`src/pages/[...lang]/tours/[category]/[slug].astro` is the largest template in
the project. Three things about it are load-bearing:

- **Paths come from `getAllTours`, drafts included.** A draft still
  needs a preview URL for editorial review; it is _listings_ that exclude
  drafts, not the page itself. The page sets `noindex` while a tour is draft.
- **The page must work with JavaScript off.** The itinerary ships as
  `<details open>` and a script only ever _closes_ days, and only below 1024px.
  Fail into readable, never into blank.
- **The sticky enquiry card is `position: sticky` and nothing else.** No scroll
  handler. Below 1024px it falls into normal flow and a fixed bottom bar takes
  over, purely by media query; the page reserves bottom padding for it so its
  appearance costs no layout shift.

Verified on every change: CLS 0 at 1440px and 390px, with and without
JavaScript; no horizontal overflow at 360px; every image carries route-derived
alt text and explicit width/height.

Helpers live in `src/lib/tour.ts`. They return `undefined` rather than a guess —
`elevationDays()` yields nothing unless at least two days state an altitude
(true for only 7 of 30 tours), and `statedTotals()` refuses to sum a column
unless every day states it, because a partial total is a wrong total.

### The catalogue and the category pages

`/tours` renders **approved** tours statically in `TourCatalog.astro`. The shared
`FilterBar.astro` enhances that list with exactly two groups of native toggle
buttons: categories and four seasons. Multiple selections match any option within
a group and both groups together. Seasons match any of their three calendar
months in a tour's `seasonMonths` (winter includes December, January and February).
Repeated `category` and `season` query parameters preserve selections with
`history.replaceState`, including across language changes. Legacy month links
select the corresponding season; retired filters never apply invisibly.

Three rules hold it together:

- **Without JavaScript the full list renders and the filter panel does not.**
  The panel ships with `hidden` and an inline script removes it. Dead controls
  are worse than absent ones; the category grid below is the no-JS way to
  narrow.
- **A filter value only appears if some tour has it.** An axis that can return
  nothing is a trap.
- **Zero results names the culprit.** The empty state works out which single
  filter is excluding everything and offers to clear it, with the count each
  would restore — never a blank box.

`destinations` on a tour are _references_ to pages; **`places` are labels**,
derived from the tour's own route line (`src/data/places.ts`), and carry no
referential check. That split is what lets a tour say it visits Tash-Rabat
without a Tash-Rabat page having to exist.

Category pages are landing pages, not filtered grids: 300–500 words of body
copy, then programmes, then a category FAQ, then the places those programmes
actually go (derived from their `places`, most frequent first). Each targets a
search phrase, so the copy is real and lives in the Markdown body.

**The card contract.** `TourCard` carries image, title, category, duration,
from-price, difficulty, season window, group cap and the places visited —
everything needed to rule a tour in or out before a click. Facts the source
does not state are omitted, never shown blank.

### Two layers of validation

1. **Zod, per entry** — runs on every build via content sync. Required `seo.title`
   and `seo.description`, required `alt` _and_ `caption` on every gallery image,
   length caps, closed enums, and cross-field refinements (itinerary length must
   equal `durationDays`, `bestMonths` must be a subset of `seasonMonths`, every
   itinerary `overnight` must appear in `accommodation`, and so on).
2. **Cross-entry, in `load()`** — broken references and files whose path
   disagrees with their frontmatter. These can only run when something calls the
   helpers, which is why **`src/pages/content-check.astro` exists and must not be
   deleted**: it is the page that keeps those checks part of the build. It is also
   a genuinely useful editorial view of translation coverage.

Prefer a closed enum over a free string. A typo in `category` should fail the
build, not render an empty page.

## Head and SEO

`BaseLayout` takes `title`, `description` and optionally `locale`, `canonical`,
`ogImage`, `noindex`, and passes them to `src/components/Head.astro`.

`Head` derives the **full hreflang cluster from the current route** — all four
locales plus `x-default` — so no page hand-writes alternates. It also emits the
canonical URL, OpenGraph (with `og:locale:alternate`) and Twitter tags.

`@astrojs/sitemap` is configured with the same locale map and emits matching
`xhtml:link` alternates for all 108 URLs. `/404` is filtered out.

Configure the approved production `SITE_URL`; production fails without it.
See `docs/build-environment.md` for local/preview origin rules.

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

### The brand marks

Sources live in `brand/` and are committed: `header_logo.png` (the yurt and the
Kyrgyzland wordmark) and `favicon_icon.png` (the yurt alone). Both are white
line art on transparency at full resolution. **Neither is served.**
`pnpm brand:prepare` derives what ships, and re-running it is the only way to
change a mark.

Two derivations, because the supplied artwork is unusable as-is in two
different ways:

- **The favicon is composited onto a plate.** White on transparency disappears
  against a light browser tab, which is most of them. `scripts/prepare-brand.mjs`
  trims the artwork to its own bounds, pads it to 76% of a square, and lays it
  on `--wool-950` — the same ink the survey strip in the header uses, so the tab
  and the site's darkest surface are the same colour. Out come 16, 32 and 180px
  files; the 290 kB source is never fetched to draw sixteen pixels.
- **The mark is a CSS mask, not an image.** It keeps its transparency because
  `SiteMark.astro` paints the alpha channel with `currentColor`. The file
  supplies the shape and `currentColor` paints it with the site's ink colour on
  the light canvas. An `<img>` would need a separate pre-coloured asset.

`SiteMark.astro` is the only place that rule lives. The header renders it as a
link home and the footer as a plain block — `href` is what decides, because the
footer states the name rather than linking to the page it is already on. The
copyright line beside it keeps the company record’s `tradingName` as **text**.
This is the public brand; the optional `legalName` is a separate, confirmed fact.

The mask rule sits inside `@supports (mask-image: …)`, and the site name stays
in the markup as a clipped `<span>`. That span is the element's accessible name,
and outside the `@supports` block it is simply visible text — a browser with no
mask support gets the wordmark it always had rather than an empty header and an
empty footer. It is deliberately not the `.sr-only` utility: that would clip
unconditionally and make the no-mask path blank.

**The confirmed public brand is Kyrgyzland.** `company.tradingName`, read through
`getCompanyName()`, supplies accessible logo text, titles, footer and public exports.
The company filename/slug remains `ala-too-guides` for compatibility. Structured
publishers/providers share the root `#organisation` identity. `company.founders`
is an explicit list of approved guide slugs; no year-based inference is allowed.
The list is currently empty pending confirmation of conflicting history records.
Production origin still requires explicit approved `SITE_URL` configuration.

Commercial output uses `src/lib/commercial.mjs`: only `priceProvisional: false`
with a finite price exposes amounts; only `departuresVerified: true` exposes
upcoming dates and availability. UTC calendar days determine the cutoff.
These approvals are independent of `draft`; editorial permission is explicit
`draft: false`, and no fixed price or tiers are required.
See `docs/commercial-data.md` for the approval and rebuild rules.

### Photographs and the gallery

Gallery photographs are **content records, not files**: `alt`, `caption`,
`credit` and `licence` are all required and the build refuses an entry missing
any of them. Anything sourced outside our own archive additionally needs
`sourceUrl` and `licenceUrl`, so a licence can be re-checked years later.
`docs/photo-guide.md` is the editor-facing reference — send that to whoever is
adding photographs, not this file.

Originals live in `photos/<slug>/` and are **gitignored**. `pnpm photos:prepare`
turns them into committed masters in `src/assets/gallery/<slug>/`: long edge
capped at 1600 px, metadata stripped except copyright, named from
`photos/<slug>/names.json`. Astro generates AVIF/WebP at 400/800/1200/1600 from
those masters at build time, and the descriptive name survives into the
derivative — which is most of what Google Images has to go on.

`PhotoGallery.astro` holds three structural guarantees:

- **Every cell reserves its own space** from the photograph's real aspect ratio,
  so nothing is normalised to a square and CLS is zero by construction.
- **Past the twelfth photograph, images sit inside a closed `<details>`.** A
  closed `<details>` is `display: none` and a lazy image inside one is never
  fetched, so a forty-picture gallery costs what a twelve-picture one costs. The
  control is native, so it works with no JavaScript.
- **The lightbox is a native `<dialog>`.** `showModal()` provides the focus
  trap, Escape, the inert background and focus return; only the arrow keys are
  ours. Every thumbnail is a plain link to the full-size file underneath, so with
  JavaScript off the gallery is a list of pictures you can click, and the
  captions are on the page either way.

Gallery images are deliberately `fetchpriority="low"`. A gallery is never above
the fold, and letting its first frames race the hero cost 1.2 s of LCP when they
were not.

**Budget, measured rather than assumed**: LCP under 2 s and under 1.5 MB on
first load, on a throttled mid-range Android profile. Note that Chrome's network
throttling does not apply to loopback — measure against the LAN address, or the
numbers are meaningless.

### Guides, the guesthouse and company details

`guides` are locale-agnostic records — a carnet is the same document in every
language. There is no dedicated `/guides/` route any more: every guide's full
profile — portrait, credentials, languages, bio and named summits — renders on
`/about/` via `GuideProfileCard.astro`, one card per guide, each carrying
`id={slug}` so the rest of the site can link precisely to one guide
(`/about/#mikhail`) rather than to a page that doesn't exist. A destination's
first-hand note, a film's cast list, a practical page's author and the
guesthouse's designer all link this way.

**Certifications are structured, not strings.** Each carries a name, the
awarding body, the year and optionally a URL, because IFMGA and UIMLA are
different carnets covering different terrain and a reader is entitled to see
which one is being claimed.

The `guesthouse` collection is a product, not page copy — rooms, meals,
facilities, a season and a price basis, all under the same validation as a tour.
`lodging()` emits it as `LodgingBusiness`. Tours that sleep there are found by
matching each itinerary day's `overnightName`, not by a hand-kept list.

The `company` collection holds registered details, licences and memberships.
**Every field is optional and the About block renders only when something real
is in it.** That is deliberate: an invented registration number on a real
trading company is a fabricated business record, so the schema is built to ship
empty rather than to invite a placeholder.

### Compiler note

The Astro compiler rejects a `\u` escape inside a template literal in a ternary
arrow body in frontmatter — it reports `Unexpected "export"` pointing at an
unrelated line. The same escape in a block-bodied function is fine. See
`travelTime` in `guesthouse.astro`.

### The archive

`docs/archive-guide.md` is the procedure for whoever does the transfers; this is
what the code enforces.

A film is a **tape record first and a video second**. `status: catalogued` is the
honest state for a reel we hold and have logged but not transferred: it gets a
page, a tape log, its stills and its links, and says the footage is not online.
`status: published` requires the full media set, and three gates run on every
build — all negative-tested:

1. A published film needs `videoSrc`, `posterImage`, `durationSeconds`,
   `captionsVtt` and `transcript`.
2. Consent must be `granted` or `not-required`. Most of this footage was shot by
   clients and shows clients.
3. **Every media path must exist on disk.** These are public paths, not imported
   assets, so nothing in the type system can see a missing file — the check in
   `assertReferentialIntegrity` caught two films already shipping `src`
   attributes for `.mp4` and `.webm` files that had never been encoded.

**Video is self-hosted and never embedded.** A YouTube embed costs several
hundred kilobytes of third-party JavaScript before anyone presses anything, ends
our own footage with a competitor's recommendations, and hands the Core Web
Vitals of our best pages to somebody else. Publish to YouTube separately for
reach if wanted.

`ArchiveVideo.astro` is `preload="none"` with the poster as the only initial
payload, no autoplay in any form, captions `default`, and the tape's own aspect
ratio — 4:3 stays 4:3, letterboxed on the archive ground. Measured: **zero media
bytes before play, one file after**. Do not crop to widescreen and do not clean
up the grain; looking like 1997 tape is the reason to show it.

`pnpm films:encode` derives the web versions from a preservation master in
`films/` (gitignored): H.264 MP4 and VP9 WebM capped at 720 px on the long edge,
plus a poster from a nominated frame. It deinterlaces and does nothing else.

### The thread

The archive is not one page. `getFilmsForTour()` matches films to tours on
shared destinations, so a tour through the Karakol valley surfaces the 1998 tape
shot in it with nobody maintaining a list; destination pages carry the stills
shot there; a film's own page names who appears in it, linking each name to
that guide's card on `/about/`. `FoundedMark.astro` is
the only place 1997 is set — header strip, footer, homepage, About and the
archive all use it, always paired with the season count so the figure does work
rather than decorating a corner. Years print through `String()`, never Intl,
which groups them into "1,997".

### Practical pages and the FAQ

Each practical entry is a page, and the field that matters is `answer`: two to
four sentences that stand completely on their own. The schema caps it between
120 and 600 characters for that reason — this is the text a search result quotes
and an assistant lifts, and an answer that only makes sense after the paragraph
above it is useless in that position.

**The format rule is answer first, explain second.** No throat-clearing context
before the answer. There is a check for this in the scratchpad; 55 of 55 answers
currently open with an answer rather than with scene-setting.

The `answer` appears in full in three places — the hub, the page itself and the
FAQ — and is written once. `moreQuestions` carries the shorter follow-ups that
do not deserve a page.

`/faq` is built entirely from the practical collection plus seven questions
about the company, so the two can never disagree. Grouped by `faqGroup`, which
orders by _when_ a reader needs the answer rather than by subject.

Cross-links between tours and practical pages are derived: an entry declares
`relatedCategories`, or `alwaysRelevant` for the ones that apply to every trip.
A new tour picks up the right reading with nobody editing a list.

JSON-LD: `article()` per page with author, `datePublished` and `dateModified`;
`faqPage()` on the page, the hub and `/faq`.

### The enquiry system

There is no online payment, so the enquiry is the conversion and it gets the
care a checkout would. `docs/enquiry-setup.md` is the operational procedure.

**The form works without JavaScript.** It is a real `action`/`method="post"`
with native constraints. The script adds accessible inline errors without
`novalidate`, prevents repeated user submission and resets the button on
`pageshow`, including BFCache. Native validation and POST work without scripting;
query-based tour selection then has an explicit manual fallback.

**One step.** Every extra field costs completions, so anything
that could be asked in the reply is not asked here. `?tour=` pre-selects the
programme when the form is opened from a tour page.

**Spam is a honeypot plus a timing check, never a CAPTCHA.** `company_website`
is off-screen — deliberately _not_ `.sr-only`, which exists to expose things to
screen readers — `aria-hidden` and `tabindex="-1"`. `started_at` stamps the
render time and a submission under three seconds gets a client retry hint.
Neither field proves human/bot status. Server validation and abuse controls must
be configured and verified externally. **An empty `started_at` is a no-JS visitor,
not a bot.**

**Everything about the company is optional and renders only when real.** With
nothing set, the TravelAgency/LocalBusiness JSON-LD is not emitted, the
WhatsApp and Telegram buttons do not appear, and the page says the details are
being added. An invented address in that markup is a business record search
engines index and send people to.

**Maps are images, never iframes.** `StaticMap.astro` uses
`PUBLIC_STATIC_MAP_URL` as a template if set, and otherwise draws its own
locator in the site's survey idiom — inline SVG, no request at all. An embedded
map is hundreds of kilobytes of third-party JavaScript on the page whose whole
job is to convert.

**Browser events do not prove delivery.** `enquiry_submitted` records a native
POST attempt; `enquiry_confirmation_viewed` records a static page view, replacing
`enquiry_completed`. Handler acceptance and company receipt require external
verification. `enquiry_chat_opened` likewise records only opening a chat link.
The form offers email replies only; messenger choices need a verified handler
contract that also collects their identifiers. See `docs/enquiry-setup.md`.

### The build audit

`scripts/audit-build.mjs` crawls `dist/` after every build through
`src/integrations/audit.mjs`. **Errors fail the build**; warnings print.

It exists for the hreflang checks. A non-reciprocal alternate is invisible in a
browser, invisible in review, and makes a search engine discard the whole
cluster — so it is made impossible to ship rather than left to be remembered.
It verifies self-reference, reciprocity in both directions, `x-default`
pointing at English, that every alternate target was actually built, that the
target's `lang` matches what was declared for it, and that canonicals are
absolute and self-referential. All four failure modes were negative-tested by
deliberately breaking them; each one fails the build.

It also checks: titles and descriptions present, unique within a locale and
within length; canonical present; one `h1`; no skipped heading levels; every
`img` with an `alt`; no alt that is a filename; internal links resolving;
orphan pages; vague link text; `<main>` present; and JSON-LD that parses.

Two parser details worth keeping: `alt` with **no value** is valid HTML meaning
decorative, so the check matches `alt` as a bare attribute — requiring `alt=`
reported all 630 correctly-marked decorative images as failures. And attribute
values are read with a back-referenced delimiter, because `[^"']*` truncates a
double-quoted value at the first apostrophe, which silently made every
description containing one look far too short.

`SKIP_AUDIT=1` bypasses it. CI should never set it.

### Structured data

`src/lib/schema-org.ts` builds every type. The organisation is emitted on
**every** page from `BaseLayout` with a stable `@id`, so a trip's provider, an
article's publisher and a person's employer all resolve to one entity.

Two rules run through all of it:

- **Offers only when a tour is actually on sale.** A draft or provisionally
  priced tour gets no `Offer` — a price in structured data is a price a search
  engine displays and a customer holds you to, the same gate that keeps
  modelled figures out of listings.
- **`reviews()` returns undefined when there are none.** No floor, no default.
  A fabricated rating is a lie in a format search engines present as fact.

### Sitemaps, robots and feeds

`src/integrations/sitemap.mjs` replaces `@astrojs/sitemap`, which emits one
flat list with no notion of what a page is. Split by content type and locale,
with `lastmod` from the **content files**, not the build — a build-time
`lastmod` tells a crawler everything changed every deploy, which is false.
Alternates in each entry are read back out of the generated HTML, so head and
sitemap cannot disagree.

`robots.txt` is generated so the sitemap URL follows `SITE_URL`. Every AI
crawler is named and allowed: for a company whose advantage is knowledge nobody
else has, being the source an assistant quotes is the point.

OG cards are drawn at build time from each page's own facts by
`src/pages/og/[...slug].png.ts` — SVG rasterised with Sharp, no browser. Generic
font stacks on purpose: Sharp rasterises through system fonts, and a webfont
that is not installed falls back silently to something worse.

**The site name is appended to `<title>` only when it fits in 65 characters.**
The brand is the least useful part of a title and appending it regardless
pushes the differentiating words past the truncation point.

### Fonts and layout shift

The three faces load from Google Fonts with `display=swap`, so the page paints
in a fallback and repaints in the real face. `global.css` declares three
metric-matched fallback families (`Bitter Fallback`, `Plex Sans Fallback`,
`Plex Mono Fallback`) that re-shape a local font to occupy the same space as
the webfont it stands in for, so the swap changes letterforms and nothing else.

Without them the homepage measured **CLS 0.029 on a throttled phone**, entirely
from one shift as Bitter replaced the serif fallback in the `h1`. With them it
is 0.

The `size-adjust` and ascent/descent numbers are measured, not guessed — a
100px sample string rendered in both faces, width ratio to `size-adjust`,
normal line-height ratio to the overrides. **Re-measure if a face is ever
changed.** Note that a layout-shift measurement against `localhost` will not
show this at all: fonts arrive instantly and there is no swap. Measure over the
LAN address with network throttling, or the number is meaningless.

### The homepage

Ten sections at most, and two of them render only when there is something real
to put in them:

- **Featured programmes** are gated on `getFeaturedTours()`, which is built on
  `getTours()` and therefore excludes drafts. The publish gate applies to the
  homepage exactly as it applies to a listing — a featured slot is a sales
  position, and an unpriced tour is not for sale.
- **Reviews** are gated on a review existing. An empty flagship section is worse
  than no section; a fabricated one is worse than both.

`SeasonStrip.astro` derives its months from the tours' own `seasonMonths` rather
than a hand-kept table, and includes drafts on purpose: a draft is unpriced, not
unreal, and "is the pass open in June" is not a question about price. It renders
for the build month so it is right with no JavaScript, then recalculates
client-side from a small month map in case the site has not been redeployed
since the season turned. The second row shows what _opens_ in the next four
months, or — in high summer, when everything is already running — what is about
to close.

Everything above the fold is static markup and an eager image with explicit
dimensions. No script runs there.

### Image sitemap

`src/pages/sitemap-images.xml.ts` emits one, and `src/integrations/image-sitemap.mjs`
adds it to the index `@astrojs/sitemap` writes — that integration only knows
about HTML pages, so an XML endpoint is invisible to it. Only `<image:loc>` is
emitted; Google deprecated the other tags in 2022, and that information reaches
the crawler through the page and the `ImageObject` JSON-LD instead.

## Design system

Everything below is rendered, with every state, at **`/styleguide`** (noindex,
excluded from the sitemap). Read that page before changing tokens or adding a
component — it is the contract.

Two references run through the system structurally, never as decoration: the
interlocking cut of a **shyrdak** felt carpet, and the conventions of a
**topographic survey document**. A third, the family's **archive back to 1997**,
has its own vocabulary (see below).

### Tokens

Tailwind 4 is configured entirely in `src/styles/global.css`. There is
deliberately **no `tailwind.config.js`** — do not add one.

The file has two layers, in order:

1. **Primitives** — raw ramps in `:root` (`--wool-*`, `--madder-*`,
   `--indigo-*`, `--ochre-*`, `--pine-*`, `--glacier-*`). Unprefixed, so they
   generate no utilities. **Components must never reference these directly.**
2. **Semantic tokens** — in `@theme`, so Tailwind generates `bg-canvas`,
   `text-ink-muted`, `border-rule`, `shadow-raised` and so on. Components use
   only these.

Five saturated values plus one warm neutral ramp. `wool` carries a hue bias at
h≈80, so nothing is a pure grey. **Ochre is the only accent and is spent on
exactly three things: price, primary action, and elevation figures.** Do not
reach for it elsewhere.

All 34 foreground/background pairings are verified against WCAG AA in the light
palette. If you change a colour token, re-check the pair.

### Spacing: a namespace trap

Spacing lives in `:root` as `--space-*`, **not** in `@theme`. Tailwind's
`--spacing-*` namespace also feeds the sizing utilities, so declaring
`--spacing-md` silently redefines `max-w-md` from 28rem to 1.5rem. That cost us
a broken footer once. Markup uses Tailwind's numeric scale, which maps 1:1:

```
--space-3xs 0.25rem p-1   --space-sm 1rem    p-4   --space-2xl 4rem p-16
--space-2xs 0.5rem  p-2   --space-md 1.5rem  p-6   --space-3xl 6rem p-24
--space-xs  0.75rem p-3   --space-lg 2rem    p-8   --space-4xl 8rem p-32
                          --space-xl 3rem    p-12
```

### Type

Bitter (display slab), IBM Plex Sans (body), IBM Plex Mono (every figure). All
three were verified to serve `cyrillic` **and** `cyrillic-ext` — the latter
carries Ө, Ү and Ң, which Kyrgyz place names (Ысык-Көл, Соң-Көл) need and the
basic Cyrillic block lacks. **Check any replacement face against the Google
Fonts API for both subsets before swapping it in.**

`font-variant-numeric: tabular-nums` is applied to the mono face in the base
layer, so no component can forget it. Altitudes, distances, durations, dates and
prices are always mono.

Scale is modular, ratio 1.25; the three display steps are fluid via `clamp()`.

### Shape and elevation

- Exactly **two** elevation levels, both hard-edged offsets (`--shadow-raised`,
  `--shadow-overlay`). No blurred drop shadows anywhere.
- `.horn` / `.horn-flip` carve **two opposite corners** and leave two square.
  Never round all four — uniform rounded cards are the look this system avoids.
- Square corners with a heavy frame are reserved for archive material.

### Components

`src/components/`. Every one is responsive to 360px, keyboard-operable, has a
visible focus ring, correct ARIA, and is readable in the light palette.

**Nothing may rely on colour alone.** `Badge` pairs every tone with an icon and a
word; `DifficultyMeter` encodes level as bar count, staircase height and text;
`SeasonBar` separates running from closed by fill and rule weight, a texture
difference. Links stay underlined.

Other standing rules:

- Prefer native elements. `Accordion` is `details`/`summary`; `FilterBar` uses
  native buttons with `aria-pressed` in labelled fieldsets. All filters use the
  primary button’s ochre fill and hard offset shadow, as approved for catalogue
  filtering. Selected options add a visible checkmark and inset border.
- Charts need a text equivalent. `ElevationProfile` carries an `aria-label`
  summary and repeats every figure in a visually hidden table. Note that table
  is wrapped in a `.sr-only` **div** — `.sr-only` on a `<table>` does not clip,
  because a table box is never narrower than its min-content width.
- Cards use a stretched link on the title, so there is one tab stop and the
  accessible name is the subject, not "read more".
- Icons come from `src/components/icons.ts` and are `aria-hidden` by default.
  **No emoji, ever.**
- Client scripts read their strings from a `data-` attribute. No English string
  literals in any script.

### Archive vocabulary

The family has filmed and photographed every season since 1997, including VHS.
A 4:3, colour-shifted still dropped into a grid of modern photography reads as a
broken image, so `ArchiveFrame` **declares** the difference instead of hiding it:

1. a specimen header with ARCHIVE and a catalogue reference — visibly _filed_,
   not merely old;
2. square corners and a heavy frame, deliberately opposite to the carved corner
   modern cards use (shape, not colour, separates the eras);
3. the media letterboxed onto a dark archive ground at its **true** aspect ratio
   — never cropped or stretched to match neighbours; the pillarbox bars are part
   of the frame and carry the format tab;
4. a format tab naming the capture medium (VHS / Hi8 / 35 mm);
5. a fixed caption convention — date and place in the body face, then
   coordinates and altitude in mono, as a survey slip runs.

`ThenAndNow` pairs a holding with its modern counterpart and states the interval
in words. `TimelineEntry` sets the year in a mono gutter on a drawn spine.

Do not "fix" archive material by cropping it to 16:9. The letterbox is the point.

## Answer-engine work

The site is written to be quoted by an assistant that reads one paragraph and
does not scroll up. Four rules, three of them enforced by the build.

### One spelling per thing

`src/data/glossary.ts` holds `CANONICAL`: for each concept, the spelling we use
and the spellings that are therefore wrong. `scripts/audit-build.mjs` imports
that file directly — Node 24 strips the types, so there is no second copy to
drift — and **fails the build** if a variant reaches a rendered page.

`scope` is load-bearing. `all` means wrong in every language, which is true of a
surname and of the company name. `en` means wrong in our English prose but
correct somewhere else: Tian Shan is standard French, Pamir-Alai standard
German, Bischkek is how German writes Bishkek. Forcing the English spelling onto
those pages would be worse writing in the name of consistency. **Before adding a
rule, check it is not somebody's correct spelling** — this list fails builds.

Place names are not in that file. They live on the destination itself, in
`altNames`, so a place and its spellings cannot separate. That field feeds three
things: `alternateName` in the Place and TouristDestination JSON-LD, the
glossary table, and the `llms-full.txt` corpus.

### Answer first, subject named

The first sentence after a heading answers the heading, and **names its own
subject**. `answer-not-first` warns when that sentence opens with an anaphoric
pronoun — "It is genuinely cold" under a heading that does not say Song-Kul.
Existential `there` is fine ("There is nothing at Chatyr-Kul" names its
subject); `it`, `this`, `these`, `that`, `they` are not.

The check skips `<details>`, because an accordion answer carries its question in
the `<summary>` beside it and is never read without its subject.

`vague-claim` warns on superlatives that make no checkable claim. The fix is a
figure, not a synonym.

### No page claims a date it does not have

`BaseLayout` takes `dateModified`, and it is **never defaulted to the build
time**. A freshness signal that reads "today" on every page of every deploy is
noise, and anything trusting it has been misled. Pages pass the date their
content actually carries — `updatedDate` on a practical page, `lastChecked` on a
comparison, the newest source `retrieved` date on a destination — and pages with
no such date emit no date.

### Nothing empty asks to be indexed

`thin-content` warns below 120 words in `<main>` with scripts stripped, which is
also the check that requirement was really about: content that never reached the
HTML. Pages containing a `<form>` are exempt — their substance is the form.

Where the warning is true, the page gets `noindex` rather than filler: the
tour catalogue in locales with no tours, and the guesthouse page in locales
where it is a signpost to the English one.

Two warnings survive a default build, both on `/de/contact/` and `/ru/contact/`,
and both disappear when `PUBLIC_ENQUIRY_ENDPOINT` is set — without it the form
does not render and the page really is thin. That is the check reporting a
misconfigured deploy, so it is left alone.

### Machine-readable endpoints

- `/llms.txt` — index, credentials, and a **What we do not claim** section.
- `/llms-full.txt` — the full corpus, comparisons and glossary included.
- `/api/tours.json` — the catalogue as data, linked from `<head>`.

All three state plainly that no price on this site is a quote. That is the most
useful thing they do: the failure mode worth preventing is an assistant relaying
a confident figure we never published.

## Cross-locale links: use `contentHref`

Not every collection is translated, and the routes reflect it. Destination pages
exist in English only; tour-category pages in English and Russian; practical
pages and hand-written pages in all four. `localizePath()` cannot know the
difference and will happily emit `/de/destinations/song-kul/`, which has never
been built.

That shipped four times, each caught by the link crawler rather than by a type.
**Any href built from a content slug goes through `contentHref(path, locale)`**
in `src/lib/content.ts`, which falls back to English when the locale has no such
page. Hrefs to fixed pages can keep using `localizePath` directly.

## Performance

Budgets, all measured on a throttled mid-range Android profile (390×844, 4× CPU,
Chrome's slow-4G preset) against the **LAN address** — Chrome does not throttle
loopback, and a localhost measurement will happily tell you everything is fast.

|             | budget           | measured          |
| ----------- | ---------------- | ----------------- |
| LCP         | under 2.0 s      | 0.42–1.33 s       |
| CLS         | under 0.05       | 0                 |
| JS per page | under 50 kB gzip | 2.1 kB worst case |

Those are with throttling _applied_ through the protocol. Lighthouse _models_ a
slow connection instead and is more pessimistic — 1.51–2.42 s LCP, CLS 0.000 on
all 78 runs, performance 98–100, accessibility 100. Both are honest; quote the
pessimistic one. The full table is in `docs/performance.md`.

Four things produce those numbers, and three of them are counter-intuitive
enough to be worth defending.

### The stylesheet is inlined, not split

`build.inlineStylesheets: 'always'`. The whole design system compresses to about
10 kB, so a "critical CSS" split would buy a smaller first payload and cost a
second request, a flash of unstyled content, and a boundary somebody has to keep
correct forever.

This was the single largest win in the pass: the external stylesheet was
render-blocking, the `h1` is the LCP element on the text templates, and it could
not paint until the sheet arrived. **LCP 2.08 s → 0.50 s** on fast 4G.

If the sheet ever grows past roughly 20 kB compressed, measure again.

### Fonts are self-hosted, subset, `optional`, and preloaded

`scripts/subset-fonts.py` cuts Bitter and IBM Plex to the characters four
locales and Kyrgyz place names need, splits them Latin/Cyrillic, pins the width
axis Plex Sans never varies, and emits `src/styles/fonts.css` — including the
`unicode-range` values — from the same constants it subset with, so the ranges
cannot drift from the files. 173 kB across ten files, from 706 kB of Google's
slices.

**`font-display: optional`, not `swap`.** A metric-matched fallback cannot
guarantee identical line breaks. One German paragraph in six wrapped a line
shorter than its fallback, and when the real font landed everything below it
moved 34 px — CLS 0.19 on a text page. That was invisible to applied throttling,
because on a LAN the font arrives before first paint and there is no swap left to
observe; Lighthouse's simulation caught it and named the file. With `optional` a
font that misses the block period is simply not used for that page view, so a
first paint is never re-laid-out. The page went from perf 91 to 99 on that change
alone.

**And therefore the two above-the-fold faces are preloaded.** Under `optional`
the preload is not buying speed — it is buying the difference between a
first-time visitor seeing our typefaces and seeing Arial — and re-measured with
`optional` in place it costs nothing. Measured earlier under `swap` it cost
0.1 s of LCP, which is why an earlier version of this file said not to preload
at all.

If either half changes — the CSS stops being inlined, or `font-display` goes
back to `swap` — measure again rather than trusting this paragraph.

There are **no third-party origins at all**, so there is nothing to `preconnect`
to. Keep it that way.

### Metric-matched fallbacks: measure the weight the page renders

The fallback numbers in `global.css` are measured against the weight that is
actually set, not the family's default instance. An earlier version measured
Bitter at its default 400 while `h1`–`h4` render 700, which is 3.2% wider — so
the fallback was 3.2% narrow and produced exactly the shift it existed to
prevent. CLS 0.029 on slow 4G, and zero on fast 4G, which is how it survived.

Re-measure with `scratchpad/fm2.mjs`; the width ratio should come back 1.00.
Re-subsetting is not a change of face — the outlines are identical.

The fallbacks still matter under `optional`, because a first-time visitor on a
slow link may read a whole page in one. They are no longer what makes CLS zero.

### Gallery images are lazy, not eager

`PhotoGallery` once fetched its first three frames immediately. On every page it
appears, the gallery sits a thousand words below the fold, and those three
fetches delayed the image somebody was actually looking at. Making them lazy
took the Kel-Suu page from 2451 ms to 2118 ms under Lighthouse, and its first
load from 305 kB to 179 kB. They keep `fetchpriority="low"` for the same reason
they got it: a gallery must never race the hero.

### Dead code that looks live

Five components carried `astro:after-swap` listeners. Nothing in this project
renders `<ClientRouter />`, so that event has never fired. Removed. If view
transitions are ever adopted, add them back deliberately.

## Accessibility

WCAG 2.2 AA. `axe-core` runs over every page template in all four locales in
the fixed light colour scheme. Historical results are not a current compliance claim. Stage-five results and
manual/browser limitations are recorded in `audit-evidence/remediation-stage5/README.md`.

One thing about running it:

- **Check the build actually succeeded before believing a green run.** Astro
  clears `dist/` at the start of a build, so a failed build leaves an empty
  directory and every crawl-based tool then reports a perfect score against
  nothing. A run that reports zero problems on a build that did not happen is
  worse than no run.

### Links are underlined in the base layer

`a { text-decoration-line: underline }` in `@layer base`, with `no-underline` as
the opt-out for things that are unmistakably interactive anyway — cards with a
stretched link, nav, buttons.

This was a real failure, not a tidy-up. Every cross-link written into a Markdown
body rendered in exactly the body colour with no decoration: a reader could not
tell there was a link there. axe caught six instances; a browser check found
them in every prose container on the site. Underlining by default and opting out
is the right way round — forgetting the opt-out is cosmetic, forgetting the
underline is a 1.4.1 failure.

### Foreign-script text declares its language

`src/lib/lang.ts` decides, and `Foreign.astro` renders a list with a `lang` per
item. Used for the languages a guide speaks, the languages we reply in, gallery
credits and the alternate spellings on `/glossary/`.

Romanised place names are deliberately **not** marked: "Song-Kul" is the English
exonym in Latin script, and an English voice saying it is the correct outcome.
What needs marking is another _script_ — "Кыргызча" in an English page is read
with English phonetics and comes out as noise.

The Kyrgyz/Russian split is decided by Ө, Ү and Ң, which Kyrgyz adds to the
Russian alphabet and which every Kyrgyz spelling on this site that differs from
its Russian form contains.

## Analytics

Cookieless, provider-agnostic, and **off unless configured**. With no
environment set the site ships no tracking script, no third-party origin and no
consent banner.

Components never name a provider. They dispatch one event:

```js
document.dispatchEvent(new CustomEvent('site:track', { detail: { name: 'phone_clicked' } }));
```

`src/components/Analytics.astro` is the only listener, and it queues until the
provider stub exists — an enquiry submitted in the first second is exactly the
event least worth dropping.

Two shortcuts avoid per-component JavaScript entirely:

- `data-track="name"` on any element, plus any `data-track-*` attributes as
  properties, is picked up by one delegated click listener.
- `trackView={{ name, props }}` on `BaseLayout` puts the same attributes on
  `<main>` for a page that _is_ the event, such as a tour view.

`price_band` on `tour_viewed` reports `unpriced` while the publish gate holds,
because putting a number in a dashboard that exists nowhere else on the site
would be the same fabrication the gate exists to prevent.

`docs/analytics.md` is the operator-facing guide — send that to whoever reads
the numbers, not this file.

## Launch: redirects, hosting, CI

`docs/deploy.md` is the cutover procedure and `docs/launch.md` is the checklist.
Both are written for whoever does the deploy, not for this file.

### Redirects are generated, not written

`docs/redirects.csv` is produced from a **crawl of the live old site**, not by
hand. That matters: the hand-written version had 14 rows pointing at URLs that
never existed — the old category pages are at `/catalog/<slug>`, not
`/tours/<slug>` — and was missing 106 live URLs entirely.

Three facts about the old site shape the map:

1. It is Drupal 7 with Russian as the default language, so **every Russian URL
   exists twice**: `/ru/about-us` and `/about-us`, the second canonicalising to
   the first. Both are indexed, so both need a redirect.
2. English lives under `/en/`, while the new site serves English unprefixed.
3. `/node/<id>` aliases exist and 301 to their path alias. Those are mapped
   straight to the final target, because a redirect to a redirect is two hops.

`src/integrations/redirects.mjs` turns the CSV into `dist/_redirects` and writes
`dist/_headers` beside it. Both use the Netlify format, which Cloudflare Pages
also implements, so one build deploys to either host.

**A redirect that shadows a page in the build makes that page unreachable and
nothing else would notice** — a rule always beats a file. The generator drops
such rules and the checker fails on them. Three were caught this way, including
one that would have swallowed the English contact page.

Anything with no equivalent goes to the nearest relevant category or destination
page, **never to the homepage**: the homepage tells a reader nothing about what
they were looking for and tells Google the page is simply gone.

`scripts/check-redirects.mjs` asserts every row reaches a 200 in **exactly one
hop**, serving `dist/` itself with the same rules the host will apply. All four
failure modes — wrong target, missing target, a two-hop chain, a shadowing rule
— were deliberately triggered to confirm it catches them.

### The CSP hashes every inline script

Every island in this site is an inline `<script>`; there is no external
JavaScript at all. A plain `script-src 'self'` is therefore not "strict", it is
**broken** — it silently kills the mobile nav, the catalogue filter, the
gallery lightbox and the form validation while the page still
renders.

So the integration hashes every inline script in the build and emits those
hashes. `'unsafe-inline'` is refused. Verified in a browser under the real
headers: no violations, the islands run, and an injected script is blocked.

`scripts/check-launch.mjs` re-derives the hashes and fails if any inline script
is uncovered, because that failure is otherwise completely silent.

`style-src` does need `'unsafe-inline'` and there is no way around it — the
stylesheet is inlined deliberately for performance.

### CI blocks a merge on

Typecheck, lint, format, build (which runs the SEO crawler and the hreflang
test), the redirect test, axe over every template and locale in the fixed light
colour scheme, Lighthouse against the budgets, and the technical half of the
launch checklist.

The **business** half of that checklist — no prices, no company registration, no
analytics account — is reported but never gates. Those will be false for weeks,
and a permanently red check is a check everybody learns to ignore. `--ci` splits
the two.

Two Lighthouse audits are skipped in CI (`is-on-https`, `redirects-http`)
because CI serves plain HTTP from localhost and neither can pass there. They are
asserted against the live origin after cutover instead.

## Stage-five content presentation

Journal listings, article pages and RSS have been removed in all four locales.
The articles collection remains internal; changing its publication state does
not create public pages. Demo `posts` are only styleguide examples.

The homepage Planning section and Practical information pages have been removed
in all locales. Practical source records remain for approved FAQ answers; they
do not generate standalone pages, related reading links or text exports. Source
validation retains the practical reference identities in `src/lib/editorial.mjs`.
See `docs/publication-and-languages.md`.

Known scaffold images are excluded through `usablePhoto()` in affected category,
tour, guide, accommodation and destination-card presentations. This does not
certify any new photo's provenance. Keep responsive Picture dimensions and
documented rights; outstanding requests are in `docs/photography-requirements.md`.

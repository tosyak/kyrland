# Performance: the budgets, how they are measured, and what they cost

## Budgets

|                          | Budget           | Measured          |
| ------------------------ | ---------------- | ----------------- |
| LCP                      | under 2.0 s      | 0.28–0.46 s       |
| CLS                      | under 0.05       | 0                 |
| JavaScript per page      | under 50 kB gzip | 2.1 kB worst case |
| First load, gallery page | under 1.5 MB     | 305 kB            |

Profile: 390×844, 4× CPU throttling, Chrome's slow-4G network preset
(1.6 Mbps down, 150 ms RTT).

## How to measure it without fooling yourself

Four ways this measurement goes wrong, all of which it has already gone wrong:

**Measure against the LAN address, never localhost.** Chrome's network
throttling does not apply to loopback. A localhost run reports the site as
instant no matter what is in it.

**Check the build succeeded first.** Astro clears `dist/` when a build starts, so
a failed build leaves an empty directory, and every crawl-based tool then reports
a perfect score against nothing. A green run on a build that did not happen is
worse than no run.

**Do not rebuild while a sweep is running.** Lighthouse takes half an hour over
78 runs; anything that rewrites `dist/` in the middle invalidates the lot.

**A headless browser with no consumer produces no frames**, and a page with no
frames has no paint timings, so LCP comes back as 0. The harness reports
`NOT MEASURED` rather than passing on a zero.

Harnesses live in the scratchpad: `budget.mjs` (LCP/CLS/bytes), `lh/run.mjs`
(Lighthouse, every template × locale), `lh/axe.mjs` (axe, every template ×
locale in the fixed light colour scheme), `focus.mjs`, `fm2.mjs` (font metrics),
`payload.mjs` (static per-page JS/CSS weight).

## What produced the numbers

### Inlining the stylesheet — LCP 2.08 s → 0.50 s

The single largest win. The external stylesheet was render-blocking and the `h1`
is the LCP element on the text templates, so nothing could paint until it
arrived.

The whole design system is about 10 kB compressed, small enough that a
"critical CSS" split would trade a smaller first payload for a second request, a
flash of unstyled content, and a boundary somebody has to maintain. One inlined
copy avoids all three. Set in `astro.config.mjs` as
`build.inlineStylesheets: 'always'`; revisit if the sheet passes ~20 kB.

### Self-hosting and subsetting the fonts

Before: two `preconnect`s and two round trips to `fonts.googleapis.com` and
`fonts.gstatic.com`, and the `@font-face` rules themselves sat behind a
stylesheet on a third origin.

After: 10 files, 173 kB total, first-party.

| Face                             |   Latin | Cyrillic |
| -------------------------------- | ------: | -------: |
| Bitter (variable 400–700)        | 28.8 kB |  18.3 kB |
| IBM Plex Sans (variable 400–600) | 29.2 kB |  17.8 kB |
| IBM Plex Sans italic             | 32.0 kB |  20.1 kB |
| IBM Plex Mono 400                |  8.8 kB |   4.9 kB |
| IBM Plex Mono 600                |  8.8 kB |   5.0 kB |

An English page fetches 75.6 kB of that; a Russian page fetches the Cyrillic cut
plus whatever Latin its own chrome sets. `unicode-range` makes that decision.

Three things made the subset small: cutting to the characters four locales and
Kyrgyz place names actually need, pinning the width axis IBM Plex Sans ships and
this site never varies, and dropping the weights nothing sets. Google was also
serving one identical variable file for Plex Sans 400, 500 and 600 — three
requests for the same 45 kB.

`scripts/subset-fonts.py` does it, and emits `src/styles/fonts.css` with the
`unicode-range` values generated from the same constants, so the declared ranges
cannot drift from what is in the files. Both families are OFL 1.1; the licences
are in `public/fonts/`.

### `font-display: optional`, and preloads that earn their place

This is the part of the pass where the measurement overturned the plan twice,
so the order matters.

**First conclusion — preloading is pure cost.** Preloading is standard advice
because `@font-face` rules normally sit behind a stylesheet download. They do
not here; the stylesheet is inlined, so the rules arrive in the first HTML
chunk. What the preload still did was compete:

```
both faces preloaded   LCP 0.38-0.46 s
display face only      LCP 0.38-0.39 s
no preload             LCP 0.28-0.30 s
/faq/        0.43 s preloaded  ->  0.32 s without
/practical/  0.39 s preloaded  ->  0.35 s without
```

So the preloads came out.

**What that missed.** The applied-throttling harness reported CLS 0 because on a
LAN at 1.6 Mbps a 29 kB font arrives before first paint — there is no swap left
to observe. Lighthouse, which models the network rather than applying it,
reported **CLS 0.1885 on `/de/practical/altitude-and-acclimatisation/`** and
named the cause: `plex-sans-var-latin.woff2`.

Measuring real paragraphs at the real column width showed why. Matching average
advance width is not enough, because line breaks are discrete:

```
paragraph heights, German, 380px column, 20px/34.4px
real font   378.38  240.79  240.79  206.39  206.39  206.39
fallback    378.38  206.39  240.79  206.39  206.39  206.39
                    ^^^^^^ one line fewer
```

One paragraph in six wrapped a line shorter in the fallback. When the real font
arrived, that paragraph grew by one 34.4 px line and everything below it moved.
No amount of `size-adjust` tuning fixes that reliably in every language.

**Second conclusion — `font-display: optional`.** The browser uses the font if
it arrives within the block period and otherwise keeps the fallback _for that
page view_, so a first paint is never re-laid-out. The font still downloads and
caches, so every later page uses it. That page went from **perf 91, CLS 0.1885**
to **perf 99, CLS 0** on the change alone.

**And therefore the preloads came back.** With `optional`, a font that misses
the block period is not used at all, so the preload is no longer buying speed —
it is buying the difference between a first-time visitor seeing our typefaces
and seeing Arial. Re-measured under Lighthouse with `optional` in place, it
costs nothing:

```
                       with preload   without
/destinations/kel-suu/    2118 ms      2120 ms
/                         2143 ms      2111 ms
/de/practical/…           1658 ms      1654 ms
```

If either half of this changes — the CSS stops being inlined, or `font-display`
goes back to `swap` — measure again rather than trusting the conclusion.

### Metric-matched fallbacks, measured at the right weight

CLS was 0.029 on slow 4G and 0 on fast 4G, which is how it survived earlier
review. The fallback metrics had been measured against Bitter's _default_ 400
instance while `h1`–`h4` render **700**, which is 3.2% wider — so the fallback
was 3.2% narrow and produced exactly the reflow it existed to prevent.

Corrected to `size-adjust: 113.5%`, and the width ratio now measures 1.0003.

That was worth doing — it removed the shift on the pages where the wrap happened
to be stable — but it is not what makes CLS zero. `font-display: optional` does,
for the reason above. The fallbacks still matter because `optional` means a
first-time visitor on a slow link may read the whole page in one.

Re-measure with `scratchpad/fm2.mjs` if a face changes. Re-subsetting is not a
change of face — the outlines are identical.

### No third-party origins

There are none left, so there is nothing to `preconnect` to. The check:

```sh
node -e "…scan dist for external src/href…"   # see the pass notes
```

It currently returns `NONE`, and analytics is the only thing that would add one
— it is off unless configured, which is deliberate.

## JavaScript

2.1 kB gzipped on the heaviest page (`/tours/`, which ships the whole catalogue
filter). There is no bundled JS at all; every island is a small inline script
that upgrades markup which already works.

Each island was reviewed in this pass. All of them earn their place — mobile
nav, catalogue filtering, the gallery lightbox, the itinerary collapse, form
validation, the season strip's month correction, and the chat
click event. What came out was five `astro:after-swap` listeners: nothing in this
project renders `<ClientRouter />`, so that event has never fired. Dead code that
reads as live is worse than dead code that looks dead.

## Images

Verified across all 970 images in the build:

- every one carries explicit `width` and `height`
- every `srcset` carries a `sizes`
- no page has more than one `fetchpriority="high"` image

AVIF first, WebP fallback, raster last, through `Picture.astro`.

**Gallery images are lazy and low-priority**, and both halves were measured. They
were once `fetchpriority="high"`, which cost 1.2 s of LCP because the hero and
three gallery frames raced for the same bandwidth. Dropping to `low` fixed that,
but `loading="eager"` still means _fetched immediately_, and on every page this
gallery appears the gallery is a thousand words below the fold. Making the first
three lazy as well took `/destinations/kel-suu/` from 2451 ms to 2118 ms under
Lighthouse, and its first-load weight from 305 kB to 179 kB.

## Lighthouse

Every page template, in all four locales — 78 runs, mobile, slow 4G, 4× CPU.
A dash means that template does not exist in that locale: destination pages are
English-only and tour pages English and Russian, which is content coverage
rather than a fault. Accessibility is 100 on all 78.

| Template           | en  | ru  | de  | fr  | worst LCP |   CLS |
| ------------------ | --- | --- | --- | --- | --------: | ----: |
| home               | 99  | 98  | 99  | 99  |    2.42 s | 0.000 |
| tours index        | 100 | 99  | 100 | 100 |    1.81 s | 0.000 |
| tour category      | 100 | 99  | —   | —   |    1.82 s | 0.000 |
| tour detail        | 100 | 99  | —   | —   |    1.82 s | 0.000 |
| destinations index | 100 | 99  | 100 | 100 |    1.82 s | 0.000 |
| destination detail | 99  | —   | —   | —   |    2.10 s | 0.000 |
| practical hub      | 100 | 99  | 100 | 100 |    1.81 s | 0.000 |
| practical detail   | 100 | 99  | 100 | 100 |    1.81 s | 0.000 |
| faq                | 100 | 99  | 100 | 100 |    1.81 s | 0.000 |
| compare index      | 100 | 99  | 100 | 100 |    1.81 s | 0.000 |
| compare detail     | 100 | 99  | 100 | 100 |    1.81 s | 0.000 |
| glossary           | 99  | 99  | 100 | 99  |    1.81 s | 0.000 |
| about              | 100 | 99  | 100 | 100 |    1.81 s | 0.000 |
| guides index       | 100 | 99  | 100 | 100 |    1.89 s | 0.000 |
| guide detail       | 100 | 99  | 100 | 100 |    1.81 s | 0.000 |
| guesthouse         | 100 | 99  | 100 | 100 |    1.81 s | 0.000 |
| heritage index     | 100 | 99  | 100 | 100 |    1.81 s | 0.000 |
| heritage detail    | 100 | 99  | 100 | 100 |    1.81 s | 0.000 |
| contact            | 100 | 99  | 100 | 100 |    1.82 s | 0.000 |
| reviews            | 100 | 99  | 100 | 100 |    1.81 s | 0.000 |
| blog index         | 100 | 99  | 100 | 100 |    1.96 s | 0.000 |
| 404                | 100 | —   | —   | —   |    1.51 s | 0.000 |

Two audits never reach 100 in this table, and neither is a defect:

- **Best practices scores 78 everywhere**, entirely from `is-on-https` and
  `redirects-http`. The preview server serves plain HTTP on a LAN address. On an
  HTTPS deploy these pass and the category is 100; no other best-practices audit
  fails on any page.
- **SEO scores 66–69 on sixteen runs**, entirely from `is-crawlable` — the pages
  that are deliberately `noindex`: the demo blog, the reviews page with no
  reviews, and the German and French catalogues with no tours. Each is listed
  with its reason in `docs/content-todo.md`.

One caution about reading a sweep like this: a single run can be an outlier. The
first pass recorded `/glossary/` at 85 with 581 ms of blocking time while the
same page in the other three locales, from identical markup, recorded 0. Three
re-runs came back 99, 99 and 100. Re-run anything surprising before acting on it.

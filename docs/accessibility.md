# Accessibility: what is tested, and what was found

Target: WCAG 2.2 AA.

## What runs

`axe-core` over **every page template in all four locales** in the site's fixed
light colour scheme. The current checker covers 54 page/locale combinations.

Results from earlier runs across three appearance modes are historical; use the
latest checker output for the current result.

Lighthouse's accessibility category runs over the same templates and scores 100
everywhere; axe is the stricter of the two and is the one to believe.

## One trap in running it

**Confirm the build succeeded.** A failed Astro build leaves `dist/` empty and
the crawl then reports zero violations against zero pages.

## What was found and fixed

| Finding                                                                     | Where                           | Fix                                                                                                           |
| --------------------------------------------------------------------------- | ------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| Links in prose indistinguishable from body text — same colour, no underline | every Markdown body on the site | `a { text-decoration-line: underline }` in the base layer, with `no-underline` as the opt-out                 |
| Archive format tab: white on ochre, 2.03:1                                  | 13 pages                        | `text-accent-ink`, the token that already means "readable on accent"                                          |
| `<dl>` containing a `div` that was not a `dt`/`dd` group                    | tour detail                     | season chart labelled from `TourFacts` as a real `dt`; `SeasonBar` grew a `hideLabel` prop                    |
| Two `<section>` landmarks with the same accessible name                     | `/de/about/`                    | a German translation reused the story heading verbatim for the timeline                                       |
| Three `<nav>` landmarks all called "Language"                               | every page                      | header, drawer and footer switchers now announce distinct labels                                              |
| Touch targets 16.5 px tall and touching                                     | `/styleguide/` contents list    | `min-h-6` and more row gap                                                                                    |

The first one is the one that mattered. Every cross-link written into a Markdown
body over the previous tasks rendered in exactly the body colour with no
decoration: a reader could not tell there was a link there, and neither could
anyone reviewing the page. axe caught six instances; a browser check found them
in every prose container on the site.

## Keyboard

Checked across ten templates with `:focus-visible` forced through the protocol:

- **753 focusable elements, all with a visible focus indicator.** The base rule
  is a 2 px outline in `--color-focus` at 2 px offset; nothing in the codebase
  sets `outline: none`.
- **No positive `tabindex` anywhere**, so tab order is DOM order.
- The skip link is the first stop and becomes visible when focused.

## The enquiry form

Submitted empty, in the browser:

- `role="alert"` present, visible, carrying a real message
- every invalid field marked `aria-invalid="true"`
- every invalid field's `aria-describedby` resolves to an element that exists
- focus moves to the first invalid field

The timing guard also fires correctly: a submission inside three seconds is
refused with its own message rather than silently accepted.

## Language

Every page declares its own `lang`, and text in another **script** declares its
own — the languages a guide speaks, the languages we reply in, gallery credits,
and the alternate spellings on `/glossary/`.

Romanised place names are deliberately not marked. "Song-Kul" is the English
exonym in Latin script and an English voice saying it is the correct outcome;
"Кыргызча" in an English page is not. The rule and the Kyrgyz/Russian split are
in `src/lib/lang.ts`.

A scan of the built HTML for text in a script that disagrees with its nearest
declared language currently returns nothing.

## Colour is never the only signal

Verified in the built output rather than asserted: every status badge carries an
icon **and** a word — "Departing", "Sold out", "Permit needed". `DifficultyMeter`
encodes level as bar count, staircase height and an `aria-label` that spells it
out ("Difficulty: Demanding, 3 out of 5"). `SeasonBar` separates running from
closed by fill and rule weight, a texture difference, and repeats every month in
visually hidden text.

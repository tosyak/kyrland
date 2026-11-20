# Localization coverage — 26 September 2026

All existing content identities now have English, Russian, German and French
records. This adds 238 translations: 30 RU, 104 DE and 104 FR. Eight existing
English guide/film records moved into locale directories. Existing translations
were retained.

| Collection        |  EN |  RU |  DE |  FR |
| ----------------- | --: | --: | --: | --: |
| Tour programmes   |  35 |  35 |  35 |  35 |
| Tour categories   |   9 |   9 |   9 |   9 |
| Destinations      |  35 |  35 |  35 |  35 |
| Practical guides  |  12 |  12 |  12 |  12 |
| Comparisons       |   4 |   4 |   4 |   4 |
| Guesthouse        |   1 |   1 |   1 |   1 |
| Guide biographies |   6 |   6 |   6 |   6 |
| Archive films     |   2 |   2 |   2 |   2 |
| Journal articles  |   1 |   1 |   1 |   1 |

The glossary includes translated definitions, headings, term labels and link
labels. Original term identifiers keep anchors stable. Media, original-language
names, language autonyms, accreditation identifiers and review quotations retain
their appropriate original forms.

## Routing and publication

Tour routes are generated for all supported locales. Guide queries select the
page language. Archive film, Journal article and practical records are retained internally,
but their public pages, links and feeds have been removed. Language navigation
uses actual records.
Draft previews can switch among translations,
while draft pages remain noindex and excluded from public hreflang clusters and
sitemaps. English fallback remains available for future untranslated records.

Translations of the 35 previously approved programmes preserve `draft: false`.
Practical guides and journal articles retain their existing draft state.
Translation does not verify prices, departures, permits, legal information or
other source claims. All source verification flags remain unchanged.

The English JSON and LLM exports retain their existing English scope. Guide and
film assets are shared, with corrected relative paths after the directory move.
Open Graph images and the establishment-year labels use localized UI strings.

## Editorial method

The new records started with machine translation, followed by manual revisions
of metadata and selected prose, especially motorcycle terminology and glossary
definitions. This is complete language coverage, not a claim that every paragraph
has received professional native-speaker copy editing. Further edits can be made
directly in `src/content/{collection}/{locale}/` and
`src/data/glossary-translations.json`; no translation service runs at build time.

Structured source data was compared with all 238 new records: 8,585 checks of
numbers, booleans, IDs, dates, references and assets passed, and array lengths
were preserved. These checks validate source consistency, not factual accuracy.

## Verification

- `pnpm run typecheck` and targeted ESLint checks.
- `pnpm run build`: includes content validation, internal-link, canonical,
  hreflang and sitemap audits.
- `pnpm run check:localization` after building: complete identity coverage,
  direct language links on built pages, draft/search behavior and glossary IDs.
- Existing commercial, publication, editorial and build-configuration tests.
- Browser checks of 12 page templates in all four languages at a 390 px viewport:
  successful responses, correct document language, no English fallback links and
  no horizontal page overflow.

The local development site is served at `http://127.0.0.1:4324/`. Example pages:
`/de/tours/moto-tours/`, `/fr/tours/moto-tours/`, `/ru/guesthouse/` and
`/fr/about/`.

# Publishing tours and representing languages

`draft` is the existing editorial permission, not a pricing flag. It defaults to
`true`. Complete fields and a successful build only establish technical readiness.
After an editor reviews the itinerary, inclusions/exclusions, logistics, claims,
rights and relevant safety/legal material, the owner must explicitly authorize
publication of that language record. Record who approved it, when and what was
reviewed in the editorial change/PR, then set `draft: false`.

To publish **with price on request**, leave prices missing or unverified and set
only the approved record's `draft: false`. Neither a fixed price nor a tier table
is required. Do not clear `priceProvisional` just to publish; do not confirm
invented departures. [Commercial verification](commercial-data.md) is separate.
The shared policy includes approved programmes in catalogues, categories,
featured/related sections, destination links, inquiry selectors, JSON, llms and
sitemaps. Draft preview pages remain noindex and have no tour inquiry buttons;
noindex is not access control. Preview deployment headers still exclude the
whole environment from indexing. Production HTML eligibility does not prove
actual search indexing.

## Translations and navigation

Localized collection records have a `locale`. Existing translations share a
`slug`. If a translated URL needs a different slug, set the same optional
`translationKey` on the related records (it defaults to `slug`). Each key may
occur once per locale. The target record supplies its own URL slug and tour
category. Categories and place filters currently use stable content IDs; labels
are localized. An approved EN record does not approve its RU translation.

Only actual practical/comparison translations generate detail pages. Shared
English film records have one English detail URL; localized archive hubs remain.
Genuine translations have self-canonicals and reciprocal hreflang. Missing
translations offer an explicitly labelled English link; redundant English-body
copies are not generated. Former localized fallback URLs redirect to the real
translation when available, otherwise English. Intentional English excerpts and
team biographies in localized pages carry language markup and an explanation.
Journal pages and RSS have been removed; article records remain internal and demonstration excerpts are confined to the styleguide. Articles and practical records still require explicit `draft: false`; missing permission defaults to a draft.

The catalog explains missing/partial languages, links to the English catalog and
the local inquiry page. Inquiry options contain approved local tours plus
English fallbacks, deduplicated by translation identity. With no approved tours,
the form still accepts a general inquiry if a compatible handler is configured.

JavaScript preserves only approved tour selection, supported category/place/
month/duration/difficulty filters, sort order, and an anchor that exists on the
destination. It maps option identities to target values. Unavailable context is
omitted with a visible explanation. Arbitrary query parameters and inquiry
personal data are never copied. Basic language/fallback links work without JS;
query selection and anchors must then be selected again (catalog/contact explain
this). A failed context prefetch falls back to plain navigation with the same
notice. No translation is inferred from interface labels.

The JSON feed now includes approved programmes only, with `publication:
"published"` and `bookingMethod: "enquiry"`. The old price-dependent `bookable`
field is removed: editorial publication and fixed pricing must not imply live
availability or immediate booking.

## Current editorial status — explicit tour approval recorded

| Content            | EN          | RU               | DE               | FR               |
| ------------------ | ----------- | ---------------- | ---------------- | ---------------- |
| Tour records       | 35 approved | 35 approved      | none             | none             |
| Categories         | 9           | 9                | none             | none             |
| Destinations       | 35          | 30               | none             | none             |
| Practical articles | 12          | none             | none             | none             |
| Comparisons        | 4           | none             | none             | none             |
| Guesthouse         | 1           | English signpost | English signpost | English signpost |

The two archive-film records and guide biographies are English. Translated
interface labels do not change that. The full file/route inventory, including
missing destination translations, is in
`audit-evidence/remediation-stage4/content-inventory.json` (historical snapshot).
On 24 September 2026 the user approved all 35 programmes in both EN and RU; see
[the approval record](tour-programme-approval.md). Prices and departures retain
their independent verification settings.

Relevant unresolved content dependencies must be reviewed specifically:

- **AUD-17:** `/guesthouse/`, team qualifications on `/about/` and guide cards,
  company FAQ claims, archive records and the affected tour's guides/lodgings.
  Verify the claims used by that programme; do not treat unrelated missing
  company paperwork as proof every route is editorially invalid.
- **AUD-26:** `/practical/visas-and-entry/`, practical/FAQ excerpts, relevant
  comparison links and llms contain the visa advice requiring current legal
  review. The article is `alwaysRelevant`, so English tour reading links can
  expose it even when the tour's own itinerary is sound. Removal of translated
  duplicates does not correct the English source.
- **AUD-27:** `/practical/altitude-and-acclimatisation/`, practical/FAQ excerpts,
  relevant comparison links and llms need qualified review. The article is also
  `alwaysRelevant`; examine recommendations in each high-altitude itinerary,
  rather than equating every low-altitude programme with that medical issue.

This stage does not approve or rewrite those medical/legal/business assertions.
The owner must approve each actual programme and translation, prioritize missing
languages, and assign the appropriate reviewers. Contacts, handler/delivery,
production domain, legal name, founders and commercial facts from earlier stages
remain unresolved independently.

SEO choices were checked against Google Search Central on 23 September 2026:
[localized versions](https://developers.google.com/search/docs/specialty/international/localized-versions)
requires reciprocal, fully qualified alternate links and distinguishes untranslated
main content from genuine translations;
[multilingual sites](https://developers.google.com/search/docs/specialty/international/managing-multi-regional-sites)
explains visible-language and separate-URL considerations. Direct labelled English
fallbacks are the project's chosen navigation policy, not a claim that Google
forbids translating only the interface.

## Stage five: articles and planning

Article and practical schemas use the same explicit `draft` permission as
tours, defaulting to true. Their bodies and specialist advice were not rewritten
or approved. Journal pages and RSS have been removed in all four locales,
including draft preview URLs. Article records remain internal.
Practical information hubs and detail pages have also been removed in all
locales, including preview URLs, related reading links and text exports. Source
records remain unpublished editorial material. The public FAQ now uses the separately
reviewed `faqs` collection in EN/RU/DE/FR; this does not approve old article bodies.
Other content dependencies in AUD-17/26/27 remain.

After the responsible reviewer approves the complete body and metadata of the
particular language record, record the approval in the editorial change and set
`draft: false`. Changing an article or practical record's publication state does
not create a public page. A short body is never approved merely because it can render.

The homepage Planning section has been removed. Source validation still checks
the retained practical reference identities.

Former Journal, article, RSS and Practical information URLs return 404. Legacy
redirects to these removed sections have also been retired.

## FAQ overhaul on 21 November 2026

The user's request to research and completely overhaul the FAQ authorizes the
replacement FAQ content in this change. The dedicated `faqs` collection contains
39 questions across seven topics in all four locales, with `draft: false` scoped
to those FAQ answers. It does not change approval of any other content records,
commercial data, company credentials or original practical article bodies.

The new answers remove the old FAQ's unsupported company promises and replace
visa, altitude and water claims with concise source-based guidance. A source
review is not a qualified medical review or a guarantee that future entry rules
remain valid. Deposits, cancellation, equipment and availability still require
written confirmation for the actual trip. See the research in
[the FAQ report](../reports/Kyrgyzstan%20travel%20FAQ%20redesign.md) and the editing
instructions in [the content guide](content-guide.md).

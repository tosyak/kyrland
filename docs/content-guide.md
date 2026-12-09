# Content guide

Written for whoever writes and edits the Markdown in `src/content/` — you do not
need to read any of the code to use this.

Everything here is enforced by the build. If a required field is missing or a
value is out of range, `pnpm build` stops with the file name, the field name and
what it expected. That is deliberate: it is the only reliable way to stop a tour
shipping without an SEO description, or a photograph shipping without alt text.

---

## How the files are organised

```
src/content/
  tours/         en/  ru/  de/  fr/      one file per tour per language
  categories/    en/  ru/  de/  fr/
  destinations/  en/  ru/  de/  fr/
  articles/      en/  ru/  de/  fr/
  practical/     en/  ru/  de/  fr/
  faqs/          en/  ru/  de/  fr/      one file per FAQ topic per language
  compare/       en/  ru/  de/  fr/
  films/         en/  ru/  de/  fr/
  guides/        en/  ru/  de/  fr/
  reviews/                               no locale folders
```

**Translations of the same thing share a slug and sit in the locale folders side
by side.** `tours/en/ala-kul-traverse.md` and `tours/ru/ala-kul-traverse.md` are
the English and Russian versions of one tour. That shared slug is what makes the
language switcher and the `hreflang` tags work without anyone maintaining a
mapping table.

The **file name must equal the `slug`** in the frontmatter, and the **folder must
equal the `locale`**. If they disagree the build stops and tells you which file.

Reviews retain the reviewer's original language. Films and guides have localized
records: translate biographies, descriptions and transcripts while keeping media
assets, people IDs, certifications and factual details consistent.

### Adding a translation

Copy the English file into the target locale folder, change `locale:`, and
translate the prose. Leave the slug, the numbers, the dates and the enum values
exactly as they are — those are the same fact in every language.

Until a translation exists, it is left out of the `hreflang` cluster. The language
switcher labels an available English fallback with `→EN`; if no equivalent exists,
that language is disabled. A half-translated catalogue is a normal
state, not a broken build. `/content-check` lists exactly what is missing.

---

## Rules that apply everywhere

### `seo` is required on every page

```yaml
seo:
  title: The Ala-Kul traverse — 5 days, Kyrgyzstan # 1–60 characters
  description: >- # 50–160 characters
    Five-day guided traverse from Karakol over the 3 860 m Ala-Kul pass to the
    Altyn-Arashan hot springs. Small groups, pack horses, since 1997.
  keywords: # optional, max 12
    - Ala-Kul trek
```

The length limits are not cosmetic. Past about 60 characters a title is cut off
in search results and past about 160 a description is, so writing a longer one
means a search result ending mid-word. The build rejects both.

`faqs` and `reviews` have no `seo` block because they are fragments inside other
pages. Retained `practical` articles still require their legacy `seo` metadata,
but have no public routes and do not supply the FAQ.

### Editing FAQ answers

The public FAQ reads only `src/content/faqs/<locale>/<topic>.md`. The seven topic
slugs are `trip-fit`, `booking`, `before-you-travel`, `health-and-safety`,
`on-tour`, `money-and-connection` and `our-company`. Do not edit the retained
practical drafts to change an answer on the website.

```yaml
slug: booking
locale: en
draft: false
reviewedDate: 2026-11-21
questions:
  - id: how-to-book
    question: How do I book a trip with Kyrgyzland?
    answer: >-
      Send your dates, group size and interests through the contact page.
      Agree the route, services, availability and price with the team before
      confirming. An enquiry alone is not a confirmed booking or a payment.
    links:
      - label: Discuss your trip
        href: /contact/
```

Keep question `id` values identical in all four languages: they supply public
links such as `#faq-how-to-book`. Every topic must contain the same question IDs
in each language. IDs must be unique across the whole FAQ. Translate questions,
answers and link labels. Interface headings and search labels live in `src/i18n/`.

Answers are plain text, 100–900 characters, with the answer in the first sentence.
Optional `links` use unprefixed directory paths; the template applies the locale.
Optional `sources` contain `label` and an absolute HTTPS `url`. Sources should
support the specific answer and be authoritative for legal or medical guidance.
Never copy another operator's commercial policies.

Set `reviewedDate` when the answers and sources are actually checked, never
automatically at build time. The hub displays the oldest topic review date.
Review entry rules when they change, seasonal access before selling a season,
and commercial/equipment details when the offer changes. A source-review date
does not certify a medical review or guarantee that future rules remain valid.
The 21 November 2026 overhaul covers these FAQ answers only; the older practical
article bodies retain their draft status.

### Every gallery image needs `alt` **and** `caption`

```yaml
gallery:
  - src: ../../../assets/lake.jpg
    alt: >-
      The lake seen from the moraine, with snow on the far ridge.
    caption: >-
      Ala-Kul from the camp on the moraine, an hour before the pass.
    location: Ala-Kul # optional
    elevationM: 3560 # optional
    monthTaken: 7 # optional, 1–12
    photographer: Baktybek Sarybaev # optional
    credit: Kyrgyzland archive # optional
    licence: CC BY-NC 4.0 # optional
    tourSlug: ala-kul-traverse # optional, must be a real tour
```

**These are not the same field and neither substitutes for the other.**

- `alt` describes the picture to someone who cannot see it. Write what is in the
  frame. Do not begin with "Photo of".
- `caption` is printed under the image and says what it _is_ — where, when, who.
  It can assume the reader can see the picture.

An empty string fails too. If an image genuinely carries no information, it does
not belong in a gallery.

### Paths

`heroImage`, `photo`, `posterImage` and gallery `src` are paths to real files,
relative to the Markdown file. From `src/content/tours/en/` that is
`../../../assets/pass.jpg`. A path that does not resolve fails the build.

`videoSrc` and `captionsVtt` are URLs under `public/`, e.g.
`/media/films/ala-kul-1998.mp4`. These are **not** checked — a typo gives a
broken video at runtime, so check them by hand.

### Enum values

Anywhere this guide lists allowed values, those are the only accepted ones.
Writing `category: mountaineering` fails the build rather than quietly producing
an empty category page. To add a value, edit `src/content/_schemas.ts` and add
the matching translation.

---

## `tours`

The fullest schema. `src/content/tours/en/aksuu-traverse.md` is the reference
file — a real migrated tour with a full day-by-day programme in English and
Russian.

**All 70 EN/RU tour records (35 programmes) are approved with `draft: false`** by the user on 24 September 2026. See [the approval record](tour-programme-approval.md); pricing and departure verification remain independent.
See `docs/content-todo.md` for exactly which fields are empty and why.

### Identity

| Field      | Notes                                        |
| ---------- | -------------------------------------------- |
| `slug`     | lowercase-kebab-case, same in every language |
| `locale`   | `en` `ru` `de` `fr`, matching the folder     |
| `title`    | max 80 characters                            |
| `tagline`  | max 120, one line under the title            |
| `category` | one of the seven, below                      |
| `summary`  | **max 200** — see below                      |

The seven categories: `roadtrip`, `trekking`, `horse-riding`, `cycling`,
`ski-touring`, `mountaineering`, `day-trips`.

**`summary` is lifted verbatim into listing cards and search results.** Write it
to stand alone: no "this tour", no sentence that depends on the title above it,
and nothing that needs a trailing "…". If it only makes sense underneath the
title, rewrite it.

### Duration, price and group

`durationDays` is optional, because the catalogue contains add-ons measured in
minutes and expeditions whose length depends on the peak chosen. Anything that is
not a whole number of days goes in `durationNote`, **verbatim**, rather than being
rounded into a lie.

```yaml
durationDays: 5
durationNights: 4
durationNote: 40 minutes # instead of durationDays, for short add-ons

priceFrom: 690
currency: EUR # EUR, USD or KGS
priceNote: >-
  Price falls as the group grows; the tier you pay is set by the final group
  size, not the size at booking. Prices below are per person for these exact
  group sizes.
priceTiers:
  - minPeople: 1
    maxPeople: 1
    pricePerPerson: 1450
  - minPeople: 2
    maxPeople: 2
    pricePerPerson: 890
  - minPeople: 4
    maxPeople: 4
    pricePerPerson: 760
  - minPeople: 6
    maxPeople: 6
    pricePerPerson: 745
  - minPeople: 8
    maxPeople: 8
    pricePerPerson: 720
  - minPeople: 12
    maxPeople: 12
    pricePerPerson: 690

groupSizeMin: 1
groupSizeMax: 12
```

Each price tier is a per-person amount for an exact group size. Repeat
`minPeople` and `maxPeople` with that same value. Enter the available rates
for 1, 2, 4, 6, 8 and 12 people in ascending order. The public table marks
missing rates “Price on request” and labels sizes outside the group limits as
unavailable. Road trips may retain additional sizes in the source record and
use the lowest public tier as `priceFrom`. `groupSizeMax` must be at least
`groupSizeMin`.

Set `priceIndicative: true` for approved estimates and explain the basis in
`priceNote`. The price appears with an estimate label and without an Offer
in structured data.

**Editorial permission is the publication gate.** Set `draft: false` only after
review and explicit approval. A route can be published without `priceFrom` or
`priceTiers`; it then says “Price on request”. Commercial numbers still need
`priceProvisional: false`, and departure dates/statuses need
`departuresVerified: true`. Drafts remain previewable with noindex and without
promotional inquiry buttons; they are excluded from public lists and exports.
See [publication and language rules](publication-and-languages.md).

### Difficulty and season

```yaml
difficulty: 4 # 1–5
difficultyNote: >-
  Four of five. Two long days, one pass at 3 860 m, and a descent of 1 260 m on
  day three that is harder on the knees than the climb is on the lungs.

seasonMonths: [6, 7, 8, 9] # every month the tour runs
bestMonths: [7, 8] # must be a subset of seasonMonths
```

Every month in `bestMonths` must also appear in `seasonMonths`. Claiming a best
month the tour does not run in is a build error.

`difficulty` is rendered as a shape, not a colour, so write `difficultyNote` to
say _what_ is hard — the climb, the descent, the exposure, the length.

### Route figures

```yaml
maxElevationM: 3860 # highest point, including passes crossed mid-day
totalAscentM: 1815
totalDistanceKm: 62

activities: [trekking, hot-springs, photography, wildlife-watching]
destinations: [karakol, ala-kul, altyn-arashan] # must all exist in this locale
startCity: Karakol
endCity: Karakol
accommodation: [tent, guesthouse, hotel]
```

`activities`: `trekking`, `horse-riding`, `ski-touring`, `cycling`,
`cultural-visit`, `craft-workshop`, `wildlife-watching`, `photography`,
`swimming`, `hot-springs`, `yurt-stay`, `archive-screening`.

`accommodation`: `hotel`, `guesthouse`, `yurt`, `tent`, `mountain-hut`.

`maxElevationM` must be at least the highest `elevationM` in the itinerary. It is
usually _higher_, because a pass crossed in the middle of a day is not slept at.

### Itinerary

One entry per day. Day numbers must not go backwards and must not exceed
`durationDays`, but they **need not be consecutive** — the source catalogue has
programmes where one block covers several days. Where a block covers a range, put
the source's own heading in `dayLabel` and the first day of the range in `day`.

```yaml
itinerary:
  - day: 3
    title: Ala-Kul pass → Altyn-Arashan
    description: >-
      The pass at first light, then a long descent to the valley floor. The hot
      springs are the last hour of it, which is the correct order.
    overnight: guesthouse # must appear in `accommodation` above
    meals: [breakfast, lunch, dinner]
    distanceKm: 14 # optional
    hikingHours: 8 # optional
    drivingHours: 0.5 # optional
    elevationM: 2600 # required: the altitude you sleep at
```

`elevationM` is the **sleeping** altitude, not the day's high point. That is what
makes the elevation profile and the acclimatisation figures correct.

Every `overnight` must be listed in the tour's `accommodation`, so the two can
never disagree.

### Lists, departures, references

```yaml
included: [...] # at least one
excluded: [...] # optional
equipment: [...] # optional

departures:
  - startDate: 2026-07-04
    endDate: 2026-07-08
    priceFrom: 690
    status: limited # open | limited | full

guides: [baktybek, emil] # must be real guide slugs
featured: true
order: 1 # lower sorts first

faq:
  - question: >-
      Do I need previous trekking experience?
    answer: >-
      You need to be comfortable walking six to eight hours on rough ground for
      three consecutive days.
```

`endDate` must not be before `startDate`. Sold-out dates stay in the file with
`status: full` — a departure that has filled is information, and the site renders
the status rather than hiding the date.

The Markdown body below the frontmatter is the long editorial description.

---

## `categories`

Seven files per language, one per category. `slug` must be one of the seven.

```yaml
slug: high-passes
locale: en
name: High passes # max 60
intro: >- # max 200, used as the standfirst
  Multi-day crossings above 3 500 metres, on foot and with pack horses.
longDescription: >- # the paragraph under the heading
  These are our oldest routes and our hardest...
heroImage: ../../../assets/pass.jpg
order: 1
seo: { ... }
```

---

## `destinations`

One flat list, one page per place. **There are deliberately no destination
sub-categories** — `region` is a filter, not a hierarchy, and nothing nests.
Records live directly in each locale folder. Nested folders such as `en/new/`
are import source material and are excluded from the collection.

```yaml
slug: ala-kul
locale: en
name: Ala-Kul
region: issyk-kul # issyk-kul naryn chuy talas osh jalal-abad batken
additionalRegions: [naryn] # optional, for places spanning more than one oblast
elevationM: 3560
coordinates:
  lat: 42.4083
  lng: 78.5389

accessDifficulty: 4 # 1–5: how hard it is to reach, not to walk
requiresPermit: false
permitNote: >- # REQUIRED when requiresPermit is true
  ...

seasonOpen: 6 # month the place becomes reachable
seasonClose: 9
bestMonths: [7, 8]

intro: >- # max 200
longDescription: >-

gettingThere: # at least one route in
  - from: Karakol
    hours: 8
    roadSurface: dirt-track # asphalt gravel dirt-track 4wd-track
    vehicle: on-foot # car minibus 4wd on-foot horseback

nearbyDestinations: [karakol, altyn-arashan] # must exist; cannot list itself

caveat: >- # REQUIRED — one honest drawback
  ...

sources: # REQUIRED — at least two, independent of each other and of us
  - label: Wikipedia — Ala-Kul
    url: https://en.wikipedia.org/wiki/Ala-Kul
    confirms: >- # what this source was used for
      Lake elevation and the pass height
    retrieved: 2026-09-15

firstHand: # what we know because we have guided here
  - note: >-
      ...
    guide: baktybek # optional, but attribute it if you can

activities: [trekking, horse-riding] # from the shared activity list
sleeping: [yurt, tent] # hotel guesthouse yurt tent mountain-hut
sleepingNote: >- # free text, including when "nothing" is the answer
  ...

gallery: [...]
heroImage: ../../../assets/lake.jpg
featured: true
order: 2
seo: { ... }
```

Setting `requiresPermit: true` without a `permitNote` fails the build — a permit
requirement with no explanation of how to get one is worse than not mentioning it.

Omit unverified `elevationM`, `coordinates`, `accessDifficulty`, `requiresPermit`,
`seasonOpen`/`seasonClose`, route `hours`/`roadSurface`/`vehicle`, and `heroImage`
rather than setting them to `null` or guessing. An omitted permit flag means
unknown; `false` means confirmed unnecessary. `bestMonths: []` is allowed when
no window is established. `elevationNote`, `coordinateNote` and a route's `note`
preserve qualifications in the page and text exports. Activities, accommodation,
road surfaces and vehicles still use the closed vocabulary. The page template
provides the H1, destination lead and caveat; do not duplicate those in the body.

### The three fields that make a destination page worth having

**`sources` (at least two, or the build fails).** Every number on the page —
elevation, distance, driving hours, permit cost, season window — must be
cross-checked against two independent sources, and those sources go in the
frontmatter so any figure can be re-verified later. Our own site does not count.
Facts are free to use; **sentences and photographs are not** — never copy text or
images from another site. Where a number cannot be confirmed, leave it out and log
it in `docs/content-todo.md` rather than guessing.

**`caveat` (required).** One honest drawback: the road, the altitude, the cold, the
August crowds, the lake that runs low. Every place has one, and a page without it is
an advert. It renders in its own block, not buried in the prose.

**`firstHand`.** Things we know because we have been guiding there, attributed by
name to the guide who knows them. This is the part no desk-written page can copy and
it is the reason the section exists. Do not write one unless it is true.

### Length

600–900 words of body per page, covering, in order: what it is and why it matters
with elevation and geography as actual numbers; best months and exactly when the
road or pass opens and closes; how you get there; any permit and its lead time; what
you do there and where you sleep. The tours that visit, neighbouring places and the
gallery are rendered from the frontmatter — do not repeat them in prose. Source
records stay in frontmatter for editorial verification and are not shown as links
on destination pages.

### The cross-link is bidirectional and derived

A destination page lists every tour whose `destinations` array contains its slug, and
each tour page lists those same places back. Both directions come from the one field,
so adding a slug to a tour's `destinations` updates both pages. The build fails if a
slug has no destination entry **in that tour's locale**, which is why destination
pages must exist before tours can reference them.

---

## `films`

Archive film. One record per language under `films/{locale}/`.

```yaml
slug: ala-kul-1998
locale: en
title: Ala-Kul, second season
year: 1998
description: >- # max 300
videoSrc:
  mp4: /media/films/ala-kul-1998.mp4 # both encodings required
  webm: /media/films/ala-kul-1998.webm
posterImage: ../../../assets/archive-pass.jpg
durationSeconds: 671
captionsVtt: /media/films/ala-kul-1998.en.vtt
transcript: >-
  ...
people: [baktybek] # guide slugs
destinations: [ala-kul, karakol]
sourceFormat:
  medium: vhs # vhs hi8 minidv super8 35mm digital
  year: 1998
restoredDate: 2024-02-11 # optional
seo: { ... }
```

**`captionsVtt` and `transcript` are both required.** A film without captions is
not publishable, so the build treats a missing one as an error rather than a
warning. `sourceFormat.medium` drives the format tag on the archive frame, which
is why it is a fixed list rather than free text like "VHS 1997".

---

## `guides`

```yaml
slug: baktybek
locale: en
name: Baktybek Sarybaev
role: Founder, lead guide
certifications:
  - UIMLA International Mountain Leader
yearsActive:
  from: 1997
  to: 2019 # omit while still guiding
bio: >-
languages: [Кыргызча, Русский, English] # at least one
photo: ../../../assets/portrait-1.jpg
order: 1
seo: { ... }
```

---

## `articles`

This collection retains internal article records. Journal listings, detail
pages and RSS have been removed; these records do not generate public URLs.
`draft` defaults to true; only explicit, recorded editorial approval permits
`draft: false`. Actual current records are short drafts, including material that
needs specialist review. See [publication rules](publication-and-languages.md).

```yaml
slug: acclimatising-properly
locale: en
draft: true # set false only after documented editorial approval
translationKey: acclimatising-properly # optional, for differing localized slugs
title: Acclimatising properly # max 90
excerpt: >- # max 200
publishDate: 2026-08-11
updatedDate: 2026-08-19 # optional, not before publishDate
author: mikhail # must reference an existing guide; approval still required
category: practical # field-notes heritage route-report archive practical
heroImage: ../../../assets/pass.jpg
order: 1
seo: { ... }
```

---

## `practical`

The Practical information hub and detail pages have been removed in all locales,
along with related reading links and text exports. Source records remain available
for approved FAQ answers, without links to standalone pages. `draft` defaults
to true. Set `draft: false` only after the relevant editorial/specialist approval;
translation availability and a date in frontmatter are not approval.

Homepage planning validates three required English identities: `visas-and-entry`,
`when-to-visit`, `money-and-costs`. Use a shared `translationKey` if a translated
slug differs. Missing references fail the build; unapproved references remain
absent from public planning links with a clear empty state.

Use an existing practical record as the schema example, keeping its specialist
claims in draft until reviewed. Do not copy its advice or dates into a new record
as though they had been approved.

---

## `reviews`

The standalone Reviews page has been removed in every locale. This collection
still supports review sections on individual tour pages.

Left in the language the reviewer wrote in, which is why there are no locale
folders. `language` sets the `lang` attribute so a screen reader pronounces it
correctly.

```yaml
slug: marieke-2025
author: Marieke de Vries
country: NL # two-letter ISO code; shown as a localised country name
date: 2025-08-20
rating: 5 # 1–5
tourSlug: ala-kul-traverse # must be a real tour
source: direct # direct google tripadvisor email
language: en
text: >-
  ...                    # max 1200
```

---

## Checking your work

```bash
pnpm build        # fails on any schema or reference error, with the file name
```

Then open **`/content-check`** in the built site. It lists how many entries each
collection has and which translations are missing. If that page renders at all,
every cross-entry check passed — broken references and misfiled locales included.

`/styleguide` shows how each field is rendered.

## Decision pages (`compare`)

A decision page answers "should I do X or Y" and lives in
`src/content/compare/<locale>/<slug>.md`. There are four; they exist because a
reader choosing between two things is further from booking than one reading a
tour page, and because an assistant looking for a comparison will not quote a
brochure.

The frontmatter enforces the part that makes them worth reading.

- **`verdict`** (120–700 chars) — the answer, complete. Somebody who reads only
  this sentence and nothing else should have been answered. Do not restate the
  question; resolve it. Lead with the recommendation, then the numbers.
- **`options`** — at least two. Each needs `summary`, `bestFor` **and
  `notFor`**. `notFor` is not optional: an option with no downside is an
  advertisement, and the build rejects an empty list. `facts` are checkable
  figures — elevation, months, hours, permit lead time — not adjectives.
- **`recommendAgainst`** (80–900 chars) — required. Where the honest answer is
  "not this" or "not us". Nothing can enforce that it is honest; making it
  required at least makes skipping it impossible. It renders above the prose,
  not below it, because it is the part a reader most needs and would otherwise
  never scroll to.
- **`lastChecked`** — when the figures were last verified against a source. It
  becomes the page's `dateModified`, so do not move it unless you checked.

`relatedDestinations` and `relatedPractical` are checked against the real
collections at build time, so a renamed page cannot leave a dead link behind.

Write these so that they sometimes lose us the booking. "Do not go to Kel-Suu on
a first visit" and "do not book an eight-day ride as your first time on a horse"
are both on the site because they are true.

## Alternate place names (`altNames`)

Every destination lists every other spelling a reader might arrive with,
including the Cyrillic and Kyrgyz forms — they are what is on the road signs.

```yaml
name: Song-Kul
altNames: ['Son-Kul', 'Song-Köl', 'Son Kul', 'Songköl', 'Соң-Көл', 'Сон-Куль']
```

This is not decoration. It feeds `alternateName` in the Place JSON-LD so the
entity resolves whichever spelling a search holds, it builds the glossary table
at `/glossary/`, and it is the list the build audit uses to check we are not
writing two spellings ourselves. A place spelled three ways is three places to a
machine.

Pick one spelling for the prose and never vary it. Which one is a judgement
call — Song-Köl is the better Kyrgyz transliteration than the Song-Kul we use —
but having picked, the alternatives belong in `altNames` and nowhere else.

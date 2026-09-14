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
  films/                                 no locale folders
  guides/                                no locale folders
  reviews/                               no locale folders
```

**Translations of the same thing share a slug and sit in the locale folders side
by side.** `tours/en/ala-kul-traverse.md` and `tours/ru/ala-kul-traverse.md` are
the English and Russian versions of one tour. That shared slug is what makes the
language switcher and the `hreflang` tags work without anyone maintaining a
mapping table.

The **file name must equal the `slug`** in the frontmatter, and the **folder must
equal the `locale`**. If they disagree the build stops and tells you which file.

Three collections have no locale folders. Films, guides and reviews are kept in
one language on purpose: a review stays in the words the reviewer wrote, and a
guide's name and certifications are the same in every language.

### Adding a translation

Copy the English file into the target locale folder, change `locale:`, and
translate the prose. Leave the slug, the numbers, the dates and the enum values
exactly as they are — those are the same fact in every language.

Until a translation exists, that language is **not** advertised: it is left out of
the `hreflang` cluster and shown struck through in the language switcher rather
than linking to a page that would 404. A half-translated catalogue is a normal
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

`practical` and `reviews` have no `seo` block, because neither is a page — they
are fragments rendered inside other pages.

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
    credit: Ala-Too Guides archive # optional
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

**All 26 tours are currently `draft: true`** because they have no pricing yet.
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

The seven categories: `classic`, `trekking`, `horse-riding`, `cycling`,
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
  size, not the size at booking.
priceTiers:
  - minPeople: 2
    maxPeople: 3
    pricePerPerson: 890
  - minPeople: 4
    maxPeople: 6
    pricePerPerson: 760
  - minPeople: 7
    maxPeople: 12
    pricePerPerson: 690

groupSizeMin: 4
groupSizeMax: 12
```

`maxPeople` must not be below `minPeople`, and `groupSizeMax` must not be below
`groupSizeMin`.

**Pricing is the publish gate.** A tour with no `priceFrom` or no price tiers must
be `draft: true`; clearing the draft flag without adding pricing fails the build
rather than shipping a blank price. Drafts are filtered out of every listing by
`getTours()`, but stay reachable at their own URL so they can be checked.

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

```yaml
slug: ala-kul
locale: en
name: Ala-Kul
region: issyk-kul # issyk-kul naryn chuy talas osh jalal-abad batken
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
gallery: [...]
heroImage: ../../../assets/lake.jpg
featured: true
order: 2
seo: { ... }
```

Setting `requiresPermit: true` without a `permitNote` fails the build — a permit
requirement with no explanation of how to get one is worse than not mentioning it.

---

## `films`

Archive film. No locale folders.

```yaml
slug: ala-kul-1998
title: Ala-Kul, second season
year: 1998
description: >- # max 300
videoSrc:
  mp4: /media/films/ala-kul-1998.mp4 # both encodings required
  webm: /media/films/ala-kul-1998.webm
posterImage: ../../assets/archive-pass.jpg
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
name: Baktybek Sarybaev
role: Founder, lead guide
certifications:
  - UIMLA International Mountain Leader
yearsActive:
  from: 1997
  to: 2019 # omit while still guiding
bio: >-
languages: [Кыргызча, Русский, English] # at least one
photo: ../../assets/portrait-1.jpg
order: 1
seo: { ... }
```

---

## `articles`

```yaml
slug: acclimatising-properly
locale: en
title: Acclimatising properly # max 90
excerpt: >- # max 200
publishDate: 2026-08-11
updatedDate: 2026-08-19 # optional, not before publishDate
author: baktybek # a guide slug, not a free-text name
category: practical # field-notes heritage route-report archive practical
heroImage: ../../../assets/pass.jpg
order: 1
seo: { ... }
```

---

## `practical`

Question-and-answer fragments grouped onto the practical-information page. No
`seo`, because they are not pages.

```yaml
slug: sleeping-bag
locale: en
title: Sleeping bags
question: >-
  Do you provide a sleeping bag?
answer: >-
  No. We provide tents, mats and all cooking equipment, but not sleeping bags.
category: on-the-trail
order: 1
```

Categories: `before-you-go`, `visas-and-permits`, `health-and-safety`, `money`,
`transport`, `on-the-trail`, `accommodation`, `responsible-travel`.

---

## `reviews`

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

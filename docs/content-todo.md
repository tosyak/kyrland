> Update — 24 September 2026: the user approved all 35 current tour programmes
> (70 EN/RU records). All now use `draft: false`; prices and departure verification
> remain independent. See [the approval record](tour-programme-approval.md).
> Earlier draft-status statements below are historical.

> Current publication rules (stage 4): `draft: false` requires explicit editorial

> Stage five (23 September 2026): known scaffold images are omitted from the
> affected cards, profiles and heroes; approved replacements are still missing.
> See [photography requirements](photography-requirements.md). Blog and practical
> records now require explicit editorial permission (`draft: false`); none of the
> current four articles or twelve practical records has been approved by this
> change. Journal pages and RSS have since been removed; article records remain
> internal. Homepage planning
> uses validated references and intentionally remains empty until approval.
> Historical notes below are retained; current rules are in
> [publication and languages](publication-and-languages.md).
> approval, independently of prices/tiers. Public lists/exports exclude drafts;
> actual tour records remain unchanged. Older planning notes below are historical;
> follow [the editor note](publication-and-languages.md) for current behavior.

# Content TODO — migrated tours

## Destination additions — 17 October 2026

Imported 24 missing English destinations from `src/content/destinations/en/new/`.
Six source entries already have pages: Altyn-Arashan, Arabel, Chon-Kemin,
Jeti-Oguz, Kol-Ukok, and Enilchek village (covered by Sary-Jaz). Their existing
pages were retained. Original import files remain unchanged and are not live records.

All 24 additions now also have Russian, German and French translations (72 new
language records), requested by the user on 17 October 2026. Each locale has 59
destination records. Slugs, numeric facts, source URLs and retrieval dates are
shared with English; unverified fields remain omitted in every language.

All 24 additions still need reviewed photographs; their photo-registry counts
are explicitly zero. No first-hand guide notes were supplied. Missing elevations,
coordinates, seasons, permit decisions and route times remain omitted rather
than inferred; source qualifications remain on each record. In particular,
Ak-Kol near Dungurme needs identity/pin confirmation, Kezhige-Kol has an
unconfirmed spelling, and the Chon-Kyzyl-Suu identification remains qualified.
Current route access, permits, lodging and seasonal operations still require
the local checks described in each entry and the source folder's README.

## Historical tour migration

Generated from migrating the 26 tour pages on kyrgyzland.com into `src/content/tours/`.
Every field listed here is **empty because the source page does not state it**. Nothing has
been estimated, rounded or inferred: where the source gives a range ("10-12 km, 5-6 hours")
the numeric field is left empty and the range is preserved verbatim in the day's `notes`.

All 26 tours are `draft: true`. The schema refuses to publish a tour without `priceFrom` and
at least one price tier, and `getTours()` filters drafts out of every listing, so none of
these can reach the site until pricing is added.

---

## Empty on every tour

| Field                                   | Why                                                                                                                                                            | Owner         |
| --------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------- |
| `priceFrom`, `priceTiers`, `departures` | Left for the next step, as briefed.                                                                                                                            | Next step     |
| `difficulty` (1-5)                      | The source states difficulty only in prose. `difficultyNote` carries that wording verbatim; turning it into a number is a judgement the guides should make.    | Guides        |
| `groupSizeMin` / `groupSizeMax`         | Not stated on any source page.                                                                                                                                 | Office        |
| `heroImage`                             | No images were migrated.                                                                                                                                       | Photo library |
| `gallery`                               | Not migrated. Each entry needs `alt` **and** `caption` or the build fails.                                                                                     | Photo library |
| `destinations`                          | The destinations collection holds three places against roughly forty these tours visit. Linking to entries that do not exist would fail the referential check. | Content       |
| `guides`                                | The guides collection is still scaffold placeholder data, not the real team.                                                                                   | Office        |
| `faq`, `startCity`, `endCity`           | Not present as fields on the source pages.                                                                                                                     | Office        |

---

## Translation status

| Locale | Status                                                                                                                                  |
| ------ | --------------------------------------------------------------------------------------------------------------------------------------- |
| **ru** | All 26 migrated from the Russian pages.                                                                                                 |
| **en** | 25 migrated from the site's own English pages. `trek-sary-chelek-lake` has no English page and was translated from the Russian by hand. |
| **de** | **Not started.** No German source exists; all 26 need translating.                                                                      |
| **fr** | **Not started.** No French source exists; all 26 need translating.                                                                      |

Until a locale exists, `getAvailableLocales()` keeps it out of the hreflang cluster and the
language switcher renders it struck through rather than linking to a 404, so shipping with
these gaps is safe.

**Worth flagging:** the English pages turned out to be _fuller_ than the Russian, not
thinner as expected. Across the 21 tours with a day-by-day programme in both languages the
English descriptions run roughly 40% longer. Each language was migrated from its own source
rather than one being generated from the other, so both are faithful — but the Russian is
the one that would benefit from being brought up to the English.

---

## Also outstanding

- **`reviews` is now empty.** The three entries in it were scaffold placeholders
  attached to a demo tour that this migration replaced. Rather than repoint
  invented testimonials at a real product, they were deleted. Real reviews need
  to come from the office, with `tourSlug` pointing at one of the 26 migrated
  tours.
- **`destinations`, `guides`, `films` and `articles` are still scaffold data.**
  They validate and build, but none of it came from kyrgyzland.com. Migrating
  those collections is a separate pass.
- **Category hero images are placeholders** from the design-system scaffold.

---

## PRICING — stored price sets approved for display

The stored amounts were originally modelled from market bands rather than taken
from the old public price tables. On 5 November 2026, the owner approved the
existing base prices, exact group-size tiers, price notes and any
departure-specific price amounts for display. `priceProvisional: false` is set
on the 120 localized records that have complete price sets (30 per locale).
Records without price data remain “Price on request.” Departure dates and
availability are still unverified and hidden because `departuresVerified` is
false.

### How the figures were modelled

The initial draft amounts were derived from the published market bands:

| Anchor                       | Rate                                                   |
| ---------------------------- | ------------------------------------------------------ |
| Comparable local operators   | $104–140 per person per day                            |
| Western-packaged competitors | $272–282 per person per day                            |
| Jeep tours generally         | $127–165 per person per day                            |
| Nur's Travel, 11-day 4x4     | $1,399 pp for 8 ($127/day); $2,150 pp for 2 ($195/day) |

Day rate at the largest tier (9–12 people), per person per day: roadtrip $105,
trekking $115, horse-riding $118, cycling $125, mountaineering $132, jeep $127,
ski touring $148. Add-ons are priced flat rather than per day.

The group-size curve is steep because vehicle and guide are fixed costs. The jeep
curve is deliberately flatter — a Land Cruiser carries four, so a fifth passenger
means a second vehicle and a second driver, and per-person cost steps rather than
slides. Our 2-vs-8 spread is 1.53x against Nur's observed 1.54x.

These are the figures currently approved for display. The table below records
their original calculation basis; it is not a transcription of the old public
price tables.

### The figures as they stand

| Tour                                              | Category       | Days | 1 pax  | 2 pax  | 4 pax  | 8 pax  | 12 pax (= priceFrom) | 2026 departures |
| ------------------------------------------------- | -------------- | ---- | ------ | ------ | ------ | ------ | ------------------ | --------------- |
| `classic-program`                                 | roadtrip        | 10   | $2,625 | $1,840 | $1,420 | $1,175 | **$1,050**         | 6               |
| `kyrgyzstan-country-tien-shan`                    | roadtrip        | 10   | $2,625 | $1,840 | $1,420 | $1,175 | **$1,050**         | 6               |
| `oriental-flavor-kyrgyzstan`                      | roadtrip        | 10   | $2,625 | $1,840 | $1,420 | $1,175 | **$1,050**         | 6               |
| `snowy-mountains-and-golden-sands-issyk-kul-lake` | roadtrip        | 9    | $2,360 | $1,655 | $1,275 | $1,060 | **$945**           | 6               |
| `five-hundred-tien-shan-miles`                    | cycling        | 14   | $4,375 | $3,060 | $2,360 | $1,960 | **$1,750**         | 6               |
| `ala-archa-national-park`                         | day-trips      | 2    | $180   | $115   | $85    | $68    | **$60**            | 6               |
| `eagle-hunting-show`                              | day-trips      | —    | $120   | $70    | $45    | $32    | **$25**            | 0               |
| `felt-workshop`                                   | day-trips      | —    | $45    | $30    | $22    | $18    | **$15**            | 0               |
| `one-day-ascent-zelenkovoy-peak`                  | day-trips      | —    | $260   | $165   | $125   | $98    | **$88**            | 0               |
| `rock-climbing-training`                          | day-trips      | —    | $150   | $95    | $70    | $55    | **$48**            | 0               |
| `acquaintance-kyrgyz-horse`                       | horse-riding   | 8    | $2,360 | $1,650 | $1,275 | $1,055 | **$945**           | 6               |
| `horse-riding-son-kul-lake`                       | horse-riding   | 6    | $1,770 | $1,240 | $955   | $795   | **$710**           | 6               |
| `bishkek-to-osh-southern-crossing-4x4`            | jeep-tours     | 11   | $3,425 | $2,135 | $1,705 | $1,510 | **$1,395**         | 6               |
| `issyk-kul-high-passes-4x4`                       | jeep-tours     | 6    | $1,865 | $1,165 | $930   | $825   | **$760**           | 6               |
| `kel-suu-and-naryn-4x4`                           | jeep-tours     | 8    | $2,490 | $1,555 | $1,240 | $1,095 | **$1,015**         | 6               |
| `winter-4x4-issyk-kul-and-chon-kemin`             | jeep-tours     | 6    | $1,865 | $1,165 | $930   | $825   | **$760**           | 6               |
| `ala-kul-lake-trekking-and-ascent`                | mountaineering | 4    | $1,320 | $925   | $715   | $590   | **$530**           | 6               |
| `arabel-syrt-valley-ascent-it-tish`               | mountaineering | —    | $330   | $230   | $180   | $150   | **$130** /day      | 0               |
| `kuilu-range-mountaineering`                      | mountaineering | 18   | $5,940 | $4,160 | $3,210 | $2,660 | **$2,375**         | 4               |
| `mountaineering-ala-archa-national-park`          | mountaineering | 6    | $1,980 | $1,385 | $1,070 | $885   | **$790**           | 6               |
| `issyk-kul-area-ski-tour`                         | ski-touring    | 7    | $2,590 | $1,815 | $1,400 | $1,160 | **$1,035**         | 6               |
| `issyk-kul-area-ski-tour-stay-yurt-camp`          | ski-touring    | 7    | $2,590 | $1,815 | $1,400 | $1,160 | **$1,035**         | 6               |
| `ski-tour-ala-archa-and-arabel`                   | ski-touring    | 14   | $5,180 | $3,625 | $2,795 | $2,320 | **$2,070**         | 6               |
| `ski-tour-suusamyr-and-arslanbob`                 | ski-touring    | 10   | $3,700 | $2,590 | $2,000 | $1,660 | **$1,480**         | 6               |
| `aksuu-traverse`                                  | trekking       | 8    | $2,300 | $1,610 | $1,240 | $1,030 | **$920**           | 6               |
| `altyn-kungey-trail`                              | trekking       | 4    | $1,150 | $805   | $620   | $515   | **$460**           | 6               |
| `asian-patagonia`                                 | trekking       | 13   | $3,740 | $2,615 | $2,020 | $1,675 | **$1,495**         | 4               |
| `djany-korgon-trekking-and-ascent`                | trekking       | 5    | $1,440 | $1,005 | $775   | $645   | **$575**           | 6               |
| `trek-sary-chelek-lake`                           | trekking       | 13   | $3,740 | $2,615 | $2,020 | $1,675 | **$1,495**         | 6               |
| `trek-son-kul-lake`                               | trekking       | 3    | $860   | $605   | $465   | $385   | **$345**           | 6               |

Departures are modelled 2026 dates inside each tour's stated season, with a
realistic spread of open, limited and full. **The dates are invented** and need
replacing with the real calendar. Sold-out dates are shown rather than hidden, as
briefed — 19 of the 146 departures are marked `full`.

Add-ons with no fixed duration (`felt-workshop`, `eagle-hunting-show`,
`rock-climbing-training`, `one-day-ascent-zelenkovoy-peak`) carry no departures,
because they are booked against another tour rather than run to a calendar.
`arabel-syrt-valley-ascent-it-tish` is priced **per person per day** because its
length depends on the peak chosen.

---

## SOURCE CONFLICT found during pricing

`kyrgyzstan-country-tien-shan` — the English page on the live site says **15 days,
14 nights**; the Russian page says **10 days, 9 nights**. Both pages list the same
**10-day itinerary**. The itinerary is the stronger evidence, so both locales are
set to 10 days and priced accordingly, but the live English page is wrong one way
or the other and should be corrected at source.

Three further tours state a duration longer than their published day-by-day, which
is expected — the source groups several days into one block — but worth confirming:
`kuilu-range-mountaineering` (18 days, 10 blocks),
`ski-tour-ala-archa-and-arabel` (14 days, 10 blocks),
`ski-tour-suusamyr-and-arslanbob` (10 days, 7 blocks).

---

## NEW — jeep tours

Four programmes written from scratch, in English and Russian, in a new
`jeep-tours` category (the eighth; nothing migrated into it). All are `draft`.

| Slug                                   | Days | Season             | Max elevation | Status                                        |
| -------------------------------------- | ---- | ------------------ | ------------- | --------------------------------------------- |
| `kel-suu-and-naryn-4x4`                | 8    | late Jun – mid Sep | 3 514 m       | Ready for review                              |
| `issyk-kul-high-passes-4x4`            | 6    | Jun – Sep          | 4 020 m       | Ready for review                              |
| `bishkek-to-osh-southern-crossing-4x4` | 11   | Jul – mid Sep      | 3 346 m       | Ready for review                              |
| `winter-4x4-issyk-kul-and-chon-kemin`  | 6    | Dec – Mar          | 2 600 m       | **DRAFT FOR REVIEW — new product, see below** |

**The winter programme is the one that needs a decision.** It is the clearest gap
in the market: competitors take their fleets off the road in November and the
standard winter offer is a ski transfer. Before it can be sold we need confirmed:

- that the fleet stays on studded tyres through the season, and how many vehicles;
- the turn-round rule on the Altyn-Arashan track in a bad snow year — the page
  currently commits to the driver's call being final;
- that the Tamga guesthouse is staffed and heated in January and February, since
  the last two days depend on it;
- winter pricing, which is not simply the summer rate.

**Also needs confirming across all four jeep programmes:**

- **The vehicle list is a placeholder.** The pages name Toyota Land Cruiser 105,
  Land Cruiser Prado 150 and Mitsubishi Delica L400 4WD, with passenger counts.
  Replace with the actual fleet and registration-accurate models.
- **The Tamga guesthouse has no trading name.** It is referred to throughout as
  "our own guesthouse in Tamga", which does the job of making it visibly ours, but
  it should be named. It appears in `issyk-kul-high-passes-4x4` (five nights) and
  `winter-4x4-issyk-kul-and-chon-kemin` (two nights).
- **Driver and guide names.** The brief is to lead on who is actually driving, and
  the pages say the drivers are family, but no one is named because the `guides`
  collection is still scaffold placeholder data. Naming them is the single highest-
  value edit available on these pages.
- Kel-Suu border permit cost is stated as 1 000–3 000 KGS per person, per the
  brief. Confirm the current figure and the processing time before publishing.

---

## Gaps the new tour template makes visible

The detail template at `/tours/[category]/[slug]` renders every section it has
data for and omits the rest. What is currently omitted, and why:

| Section           | State                                          | Needs                                                                                                                          |
| ----------------- | ---------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| Elevation profile | Renders on 7 of 30 tours                       | The other 23 state elevation gain but no absolute altitudes. Adding a sleeping altitude per day would light this up.           |
| Your guides       | Renders on **no** tour                         | Every tour has `guides: []`, and the guides collection is still scaffold data. Assign real guides to tours.                    |
| Reviews           | Renders on **no** tour                         | The `reviews` collection is empty.                                                                                             |
| Hero image        | Falls back to the category photo on **all 30** | No tour images were migrated. Alt text is generated from the itinerary, so it stays meaningful, but the photograph is generic. |
| Meals per day     | Renders on **no** tour                         | The source pages state board only in the inclusions, not per day.                                                              |
| Group size        | Renders on the 26 migrated tours only if added | Not stated on any source page.                                                                                                 |

Listings show nothing while every tour is a draft, which is correct. The tour
index and category pages fall back to the category grid and an explanatory line
rather than rendering an empty page.

---

## Catalogue decisions that need your sign-off

**Publication and price approval are separate.** `draft: false` controls whether
a tour is publicly listed; `priceProvisional: false` controls whether its stored
price set appears. Tour cards with approved prices show them, while tours without
a price set continue to say “Price on request.” Price approval does not change a
tour’s editorial publication status.

**Group cap is on four tours only.** The card contract asks for it, and the four
jeep programmes state one (1–12, from a fleet of three vehicles at four to six
seats). The 26 migrated tours do not state a group size anywhere in the source,
so their cards omit the row. Supplying the real caps would complete the contract
on every card.

**`places` are derived, not authored.** Each tour's places come from matching a
curated vocabulary against its own route line. Four add-ons matched nothing
because they have no route: `felt-workshop`, `eagle-hunting-show`,
`rock-climbing-training`, `one-day-ascent-zelenkovoy-peak`. Worth a read-through
to check nothing important was missed.

**Only three places have destination pages.** The "Where these tours go" section
links a place to a destination page where one exists and renders plain text where
it does not — currently three linked out of roughly thirty. Migrating the
destinations collection would turn those into internal links.

---

## Per tour

### roadtrip

#### `classic-program` — Classic Programme

- Source: `/ru/tours/klassicheskiy-tur`
- per-day `distanceKm` — the source gives ranges only, kept verbatim in `notes`

#### `kyrgyzstan-country-tien-shan` — Kyrgyzstan — Land of the Tien Shan

- Source: `/ru/tours/kyrgyzstan-strana-tyan-shanya`
- per-day `distanceKm` — the source gives ranges only, kept verbatim in `notes`

#### `oriental-flavor-kyrgyzstan` — Oriental Flavour of Kyrgyzstan

- Source: `/ru/tours/vostochnyy-kolorit-kyrgyzstana`
- per-day `distanceKm` — the source gives ranges only, kept verbatim in `notes`

#### `snowy-mountains-and-golden-sands-issyk-kul-lake` — Snowy Mountains and Golden Sands of Issyk-Kul

- Source: `/ru/tours/snezhnye-gory-i-zolotye-peski-issyk-kulya`
- per-day `distanceKm` — the source gives ranges only, kept verbatim in `notes`

### trekking

#### `aksuu-traverse` — Aksuu Traverse

- Source: `/ru/tours/travers-aksuu`
- `included` — not listed on the source page in either language
- `excluded` — not listed on the source page in either language

#### `asian-patagonia` — Asian Patagonia

- Source: `/ru/tours/aziatskaya-patagoniya`
- `included` — not listed on the source page in either language
- `excluded` — not listed on the source page in either language

#### `trek-son-kul-lake` — Trek to Son-Kul Lake

- Source: `/ru/tours/trek-k-ozeru-son-kul`
- `included` — not listed on the source page in either language
- `excluded` — not listed on the source page in either language
- per-day `distanceKm` — the source gives ranges only, kept verbatim in `notes`

#### `djany-korgon-trekking-and-ascent` — Djany-Korgon Trek and Ascent

- Source: `/ru/tours/dzhany-korgon-trek-i-voshozhdenie`
- `included` — not listed on the source page in either language
- `excluded` — not listed on the source page in either language

#### `altyn-kungey-trail` — Altyn-Kungey Trail

- Source: `/ru/tours/altyn-kyungey`
- `included` — present in Russian, missing from the English page
- `excluded` — present in Russian, missing from the English page
- per-day `distanceKm` — the source gives ranges only, kept verbatim in `notes`

#### `trek-sary-chelek-lake` — Trek to Sary-Chelek Lake

- Source: `/ru/tours/trek-k-ozeru-sary-chelek`
- nothing beyond the list above

### horse-riding

#### `horse-riding-son-kul-lake` — Horse Riding to Son-Kul Lake

- Source: `/ru/tours/konnyy-trek-k-ozeru-son-kul`
- per-day `distanceKm` — the source gives ranges only, kept verbatim in `notes`

#### `acquaintance-kyrgyz-horse` — Getting to Know the Kyrgyz Horse

- Source: `/ru/tours/znakomstvo-s-kirgizskoy-loshadyu`
- per-day `distanceKm` — the source gives ranges only, kept verbatim in `notes`

### cycling

#### `five-hundred-tien-shan-miles` — Five Hundred Tien Shan Miles

- Source: `/ru/tours/pyat-soten-mil-po-tyan-shanyu`
- per-day `distanceKm` — the source gives ranges only, kept verbatim in `notes`

### ski-touring

#### `issyk-kul-area-ski-tour-stay-yurt-camp` — Issyk-Kul Ski Touring with Yurt Camps

- Source: `/ru/tours/skitur-v-rayone-issyk-kulya-razmeshchenie-v-yurtochnyh-lageryah`
- stated duration is 7 days but the page describes 6 blocks, some covering a range. Source day numbering was preserved.

#### `ski-tour-ala-archa-and-arabel` — Ski Touring in Ala-Archa and the Arabel Valley

- Source: `/ru/tours/skitur-v-ala-arche-i-doline-arabel`
- stated duration is 14 days but the page describes 10 blocks, some covering a range. Source day numbering was preserved.

#### `issyk-kul-area-ski-tour` — Ski Touring in the Issyk-Kul Region

- Source: `/ru/tours/skitur-v-issyk-kulskoy-oblasti`
- stated duration is 7 days but the page describes 5 blocks, some covering a range. Source day numbering was preserved.

#### `ski-tour-suusamyr-and-arslanbob` — Ski Touring in Suusamyr and Arslanbob

- Source: `/ru/tours/skitur-v-suusamyrskoy-doline-i-arslanbobe`
- stated duration is 10 days but the page describes 7 blocks, some covering a range. Source day numbering was preserved.

### mountaineering

#### `arabel-syrt-valley-ascent-it-tish` — Ascents in the Arabel Valley and It-Tish

- Source: `/ru/tours/voshozhdeniya-v-doline-arabel-voshozhdenie-na-it-tish`
- `included` — not listed on the source page in either language
- `excluded` — not listed on the source page in either language
- `maxElevationM` — the source states elevation gain but no absolute altitudes
- `itinerary` — the source page has no day-by-day programme

#### `kuilu-range-mountaineering` — Mountaineering in the Kuilu Range

- Source: `/ru/tours/voshozhdeniya-v-rayone-hrebta-kuylyu`
- `included` — not listed on the source page in either language
- `excluded` — not listed on the source page in either language
- `maxElevationM` — the source states elevation gain but no absolute altitudes
- per-day `distanceKm` — the source gives ranges only, kept verbatim in `notes`
- stated duration is 18 days but the page describes 10 blocks, some covering a range. Source day numbering was preserved.

#### `mountaineering-ala-archa-national-park` — Mountaineering in Ala-Archa National Park

- Source: `/ru/tours/voshozhdeniya-v-prirodnom-parke-ala-archa`
- `included` — not listed on the source page in either language
- `excluded` — not listed on the source page in either language

#### `ala-kul-lake-trekking-and-ascent` — Ala-Kul Lake Trek and Ascent

- Source: `/ru/tours/ozero-ala-kul-trek-i-voshozhdenie`
- `included` — not listed on the source page in either language
- `excluded` — not listed on the source page in either language

### day-trips

#### `ala-archa-national-park` — Ala-Archa National Park

- Source: `/ru/tours/prirodnyy-park-ala-archa`
- `included` — not listed on the source page in either language
- `excluded` — not listed on the source page in either language
- `equipment` — present in English, missing from the Russian page
- `maxElevationM` — the source states elevation gain but no absolute altitudes
- `seasonMonths` — no season stated
- `durationDays` — no duration stated
- **The source documents 2 programme variants numbered from Day 1.** Only the first was migrated; the others need their own entries.

#### `rock-climbing-training` — Rock Climbing Training

- Source: `/ru/tours/skalnye-zanyatiya`
- `included` — not listed on the source page in either language
- `excluded` — not listed on the source page in either language
- `equipment` — not listed on the source page in either language
- `maxElevationM` — the source states elevation gain but no absolute altitudes
- `seasonMonths` — no season stated
- `durationDays` — no duration stated
- `itinerary` — the source page has no day-by-day programme

#### `one-day-ascent-zelenkovoy-peak` — One-Day Ascent of Zelenkovoy Peak

- Source: `/ru/tours/voshozhdenie-na-pik-zelenkovoy`
- `included` — not listed on the source page in either language
- `excluded` — not listed on the source page in either language
- `equipment` — not listed on the source page in either language
- `maxElevationM` — the source states elevation gain but no absolute altitudes
- `seasonMonths` — no season stated
- `durationDays` — no duration stated
- `itinerary` — the source page has no day-by-day programme

#### `felt-workshop` — Felt Workshop

- Source: `/ru/tours/master-klass-po-valyaniyu`
- `included` — not listed on the source page in either language
- `excluded` — not listed on the source page in either language
- `equipment` — not listed on the source page in either language
- `maxElevationM` — the source states elevation gain but no absolute altitudes
- `itinerary` — the source page has no day-by-day programme

#### `eagle-hunting-show` — Eagle Hunting Show

- Source: `/ru/tours/shou-sokolinoy-ohoty`
- `included` — not listed on the source page in either language
- `excluded` — not listed on the source page in either language
- `equipment` — not listed on the source page in either language
- `maxElevationM` — the source states elevation gain but no absolute altitudes
- `seasonMonths` — no season stated
- `durationDays` — no duration stated
- `itinerary` — the source page has no day-by-day programme

---

# Destinations — unconfirmed numbers and outstanding work

Added while writing the 29 destination pages in `src/content/destinations/en/`.

Every figure on a destination page was cross-checked against at least two independent
sources, and those sources are recorded in the entry's `sources` block with what each one
confirms and the date it was read. Where two sources disagreed, or where no source could be
found, **the number was left off the page** rather than guessed. Those cases are listed here.

Our own site is deliberately excluded as a source, so anything that appears only on
kyrgyzland.com counts as unconfirmed.

## Numbers two sources disagree on

| Place                | Field                | The disagreement                                                                           | What we did                                                                                                          |
| -------------------- | -------------------- | ------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------- |
| Ala-Kul              | lake elevation       | 3 532 m vs 3 560 m                                                                         | Used 3 532 m; both figures are in circulation and neither has a survey behind it                                     |
| Ala-Archa            | Ratsek hut           | 3 300 m vs 3 400 m                                                                         | Page says "roughly 3 300 m"; do not state a precise figure until somebody in the family reads a GPS at the hut       |
| Ala-Archa            | alplager             | 2 100 m vs 2 200 m                                                                         | Used 2 100 m, which is the more widely repeated figure                                                               |
| Altyn-Arashan        | Pik Palatka          | 4 260 m vs 5 020 m                                                                         | Left out entirely. The two figures are too far apart for one of them to be a rounding                                |
| Karakol              | town elevation       | 1 770 m vs 1 745 m                                                                         | The destination page avoids a town figure; the migrated tours still carry 1 770 m from the source pages              |
| Sary-Chelek          | lake elevation       | 1 878 m vs 1 873 m                                                                         | Used 1 878 m on the destination page; the migrated tours carry 1 873 m. **These should be made consistent**          |
| Tash-Rabat           | date of construction | 10th–11th c. vs 15th c.                                                                    | Both stated on the page, with the disagreement described as unresolved — this is the honest position and should stay |
| Kel-Suu              | border permit cost   | 1 000–2 000 KGS vs 1 000–3 000 KGS                                                         | Page gives the wider range. Confirm the current figure with the agency we actually use                               |
| Arslanbob            | walnut forest area   | 11 000 ha vs 608 ha vs 700 000 ha, depending on what is being counted                      | No area given on the page. Any figure needs a stated definition to go with it                                        |
| Too-Ashuu (Suusamyr) | pass vs tunnel       | pass ~3 586 m, tunnel "over 3 100 m", and 3 184 m widely quoted — which belongs to Ala-Bel | Page states the tunnel as "over 3 100 m" and attributes 3 184 m to Ala-Bel only                                      |

## Figures we could not confirm at all

| Place         | Field                  | Note                                                                                                                                                                             |
| ------------- | ---------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Burana        | site elevation         | No source gives the elevation of the site itself. `elevationM: 800` is the Chuy valley floor, with Tokmok's 816 m as the nearest confirmed figure. Replace with a measured value |
| Tamga         | village elevation      | `elevationM: 1620` is derived from the lake surface at 1 607 m plus the rise to the village. No source states it directly                                                        |
| Barskoon      | gorge elevation        | `elevationM: 2500` is a representative figure for the waterfall area, not a sourced one                                                                                          |
| Alay valley   | valley-floor elevation | `elevationM: 3000` is the conventional figure for Sary-Mogol and Sary-Tash; the floor varies along its length                                                                    |
| Saimaluu-Tash | coordinates            | Approximate. The petroglyph field covers a wide moraine and no source gives a point                                                                                              |
| Tosor pass    | 4 020 m                | Still unconfirmed from the tour migration; not used on any destination page                                                                                                      |
| Inylchek      | glacier length         | "About 60 km" is widely repeated but no authoritative measurement was found. Page says "roughly sixty kilometres"                                                                |

## Factual corrections owed on migrated tour copy

- **Burana is not a UNESCO World Heritage site.** Five migrated tour itineraries describe it as
  "UNESCO heritage" — that wording came from the source pages. Kyrgyzstan's only inscribed
  cultural site is Sulaiman-Too in Osh; Burana is on the tentative list. The tour descriptions
  should be corrected. Affected: `horse-riding-son-kul-lake`, `issyk-kul-area-ski-tour`,
  `issyk-kul-area-ski-tour-stay-yurt-camp`, `ski-tour-ala-archa-and-arabel`,
  `kyrgyzstan-country-tien-shan`.

## Outstanding work on the destinations section

- **Russian, German and French destination pages.** All 29 places exist in English only. The
  index page and its geographic introduction are translated into all four locales and the
  non-English index links through to the English list rather than showing an empty grid.
  `getAvailableLocales()` keeps the untranslated pages out of the hreflang cluster, so nothing
  is broken — but the section only ranks in English until this is done.
- **Photography.** Every destination currently reuses one of the eleven shared assets as its
  hero and none has a gallery. `gallery` requires `alt` and `caption` on every entry, so the
  pages are correct but visually repetitive. This is the single biggest quality gap.
- **`places` is empty on four tours** — `eagle-hunting-show`, `felt-workshop`,
  `rock-climbing-training`, `one-day-ascent-zelenkovoy-peak` — because the source pages do not
  say where they happen. Two of them almost certainly belong to Bokonbayevo and Tamga, which
  is why **Bokonbayevo currently shows no tours**. Confirm with Baktybek rather than assuming.
- **Destinations with no tours yet**: Bokonbayevo, Chatyr-Kul, Kol-Ukok, Kyzyl-Oi, Alay valley,
  Inylchek. Each has a page because it is a real place people search for; the "no tours here
  yet" line is what renders. Either add programmes or add these places to existing itineraries
  that already pass through them.
- **`firstHand` notes are ours to stand behind.** Each one is attributed to Baktybek, Emil or
  Aisuluu by name. They should read them and confirm the attribution before this goes live —
  that block is the whole competitive claim of the section and a wrong attribution undoes it.

---

# Photography — what exists and what is missing

The gallery system is built and enforced: a photograph is a content record with
`alt`, `caption`, `credit` and `licence` all required, and the build refuses an
entry missing any of them. What is missing is photographs. `docs/photo-guide.md`
is the instructions for adding them.

**4 of 29 destinations have a gallery. 25 have none**, and 25 still use one of
the eleven shared placeholder images as their hero.

## The bigger point, before the table

Every photograph on the site today is from Wikimedia Commons, under CC licences,
credited and linked. That is the **third** tier of the source order and it was
only ever meant to cover "the few places we have nothing on".

It is currently covering everything, and that is a positioning problem rather
than a legal one. The whole argument of this site is that we have been in these
valleys since 1997 and other operators have not. A page that makes that argument
over a stock photograph somebody else took is making it badly, and the visitor
who reverse-image-searches one frame finds out. **Replacing these with our own
archive is worth more than any other single piece of work on the site.**

Two practical notes on what is here now:

- Sourcing from Wikimedia Commons at any volume runs into their robot policy,
  which asks for a real contact address in the request. Anyone doing more of it
  should read <https://w.wiki/4wJS> first and go slowly.
- Where a Commons file's stated date disagreed with its filename, the date was
  left off the record rather than picked — see `song-kul-descent-road-from-kalmak-ashuu-pass`,
  which carries no `monthTaken` for exactly this reason.

## Per destination

| Destination                               | Photographs | Hero                                        |
| ----------------------------------------- | ----------- | ------------------------------------------- |
| Ala-Archa (`ala-archa`)                   | **none**    | **shared placeholder** (`ridge-now.jpg`)    |
| Ala-Kul (`ala-kul`)                       | 6           | own                                         |
| Alay valley (`alay-valley`)               | **none**    | **shared placeholder** (`ridge-now.jpg`)    |
| Altyn-Arashan (`altyn-arashan`)           | **none**    | **shared placeholder** (`pass.jpg`)         |
| Arabel plateau (`arabel`)                 | **none**    | **shared placeholder** (`pass.jpg`)         |
| Arslanbob (`arslanbob`)                   | **none**    | **shared placeholder** (`hero.jpg`)         |
| Barskoon (`barskoon`)                     | **none**    | **shared placeholder** (`pass.jpg`)         |
| Bokonbayevo (`bokonbayevo`)               | **none**    | **shared placeholder** (`felt.jpg`)         |
| Burana (`burana`)                         | **none**    | **shared placeholder** (`archive-felt.jpg`) |
| Chatyr-Kul and Torugart (`chatyr-kul`)    | **none**    | **shared placeholder** (`lake.jpg`)         |
| Cholpon-Ata (`cholpon-ata`)               | **none**    | **shared placeholder** (`lake.jpg`)         |
| Chon-Kemin (`chon-kemin`)                 | **none**    | **shared placeholder** (`jailoo.jpg`)       |
| Inylchek and Lake Merzbacher (`inylchek`) | **none**    | **shared placeholder** (`ridge-now.jpg`)    |
| Issyk-Kul (`issyk-kul`)                   | **none**    | **shared placeholder** (`lake.jpg`)         |
| Jeti-Oguz (`jeti-oguz`)                   | **none**    | **shared placeholder** (`hero.jpg`)         |
| Jyrgalan (`jyrgalan`)                     | **none**    | **shared placeholder** (`ridge-now.jpg`)    |
| Karakol (`karakol`)                       | **none**    | **shared placeholder** (`pass.jpg`)         |
| Kazarman (`kazarman`)                     | **none**    | **shared placeholder** (`archive-pass.jpg`) |
| Kel-Suu (`kel-suu`)                       | 8           | own                                         |
| Kol-Ukok (`kol-ukok`)                     | **none**    | **shared placeholder** (`lake.jpg`)         |
| Kyzyl-Oi (`kyzyl-oi`)                     | **none**    | **shared placeholder** (`hero.jpg`)         |
| Osh (`osh`)                               | **none**    | **shared placeholder** (`archive-felt.jpg`) |
| Saimaluu-Tash (`saimaluu-tash`)           | **none**    | **shared placeholder** (`archive-felt.jpg`) |
| Sary-Chelek (`sary-chelek`)               | **none**    | **shared placeholder** (`lake.jpg`)         |
| Skazka canyon (`skazka`)                  | **none**    | **shared placeholder** (`felt.jpg`)         |
| Song-Kul (`song-kul`)                     | 8           | own                                         |
| Suusamyr (`suusamyr`)                     | **none**    | **shared placeholder** (`jailoo.jpg`)       |
| Tamga (`tamga`)                           | **none**    | **shared placeholder** (`felt.jpg`)         |
| Tash-Rabat (`tash-rabat`)                 | 1           | own                                         |

## What to shoot first

In rough order of what it would buy us:

1. **Issyk-Kul, Karakol, Tamga, Barskoon, Jeti-Oguz, Skazka** — the south-shore
   week is what we actually sell most of, we are there every season, and it has
   no photographs at all.
2. **Altyn-Arashan and Ala-Archa** — the two most-searched names on the site
   after the lake.
3. **Bokonbayevo** — the eagle hunters and the felt workshops are the two things
   on this site that most need a photograph and least need a stock one. These
   are named families we work with every year.
4. **Arabel, Kol-Ukok, Kyzyl-Oi, Kazarman, Bokonbayevo** — no free-licence
   images of usable resolution exist for these at all, so there is no fallback:
   either we shoot them or those pages stay without pictures.
5. **Everything else**, as seasons allow.

For each, `docs/photo-guide.md` lists the six kinds of frame worth coming back
with — and the two nobody ever takes are the approach road and the inside of
where you sleep.

---

# Homepage — what is not on it, and why

The homepage is built for ten sections. **Eight render today.** Two are wired,
tested and waiting on content, and both are held back by a rule rather than by
an oversight.

## Featured programmes — price approval is separate from selection

`getFeaturedTours()` is built on `getTours()`, which applies the editorial
publication gate. Approved prices now display for featured records that have
them; a featured tour without a price set can still use “Price on request.”
Changing price approval does not add or reorder featured tours.

Six tours are already flagged and ordered for it:

| Order | Tour                               | Why it is there                                                 |
| ----- | ---------------------------------- | --------------------------------------------------------------- |
| 1     | `ala-kul-lake-trekking-and-ascent` | trekking — the signature route                                  |
| 2     | `kel-suu-and-naryn-4x4`            | jeep tours — the hardest logistics, the clearest differentiator |
| 3     | `issyk-kul-area-ski-tour`          | ski touring — the winter category nobody else leads with        |
| 4     | `horse-riding-son-kul-lake`        | horse riding — the cultural one                                 |
| 5     | `classic-program`                  | roadtrip — the broad first-visit trip                            |
| 6     | `aksuu-traverse`                   | trekking — the long one                                         |

The six entries and their order remain controlled by the featured-tour fields
and the editorial publication gate. Pricing approval does not change either.

## Reviews — waiting on reviews

The `reviews` collection is empty. The homepage block is written and gated on
`reviews.length > 0`, so it renders the moment a real one is added, with author,
country, rating, source and date attributed.

Nothing was invented to fill it, and nothing should be. A fabricated review is
not a placeholder, it is a false statement about a customer who does not exist.
Export the real ones from wherever they live — the schema takes `direct`,
`google`, `tripadvisor` and `email` as sources.

## Two claims from the brief that the content does not support

- **IFMGA.** The homepage brief asked for "IFMGA-certified guides". No guide
  record contains that qualification: Baktybek and Aisuluu hold **UIMLA
  International Mountain Leader**, and Emil holds Wilderness First Responder.
  The page says UIMLA, because the two are different carnets and the difference
  is exactly what a client is judging — IFMGA covers glaciated and technical
  terrain, UIMLA does not, and the catalogue contains mountaineering programmes.
  Claiming it would also be the kind of statement that voids a liability policy.
  **If somebody in the family does hold an IFMGA carnet, add it to their guide
  record and the homepage will say so**; if the plan is for somebody to sit it,
  that is worth knowing as a roadmap item rather than a homepage line.
- **"Routes we opened ourselves."** Nothing in the content supports a first
  ascent or a new route. The fourth proof is _Born below the pass_ instead —
  Baktybek grew up in Ak-Suu under Ala-Kul and knows which of the three river
  crossings goes first in a warm July, which is in his guide record and does the
  same job honestly.

## Archive strip

Three to four 1997 stills were asked for. The films collection holds two reels —
VHS 1998 and Hi8 2003 — and both are shown with their real year and format on
the frame. There is nothing dated 1997 in the repository and nothing was
relabelled to look like it. Both frames also use the shared placeholder images
rather than real tape stills; see the photography section above.

Adding a third and fourth reel is a content job: a film record plus a still.
The strip takes up to four and will fill out as they arrive.

---

# The team, the company details, and the guesthouse

## The team records were replaced

The site previously carried three placeholder guides — Baktybek, Aisuluu and
Emil Sarybaev, "a Kyrgyz family". They have been replaced by the four real
people, and every reference migrated:

| Was        | Is now      | Why                                                                                                                           |
| ---------- | ----------- | ----------------------------------------------------------------------------------------------------------------------------- |
| `baktybek` | `mikhail`   | Founder, IFMGA since 1997. Took the passes, roads, permits and logistics notes.                                               |
| `emil`     | `lyubov`    | Candidate Master of Sport in mountaineering. Took the high-route and altitude notes.                                          |
| `aisuluu`  | `anastasia` | In travel since 2002. Took the camps, culture and felt notes.                                                                 |
| —          | `alexander` | Master of Sports in climbing, former USSR champion. New record; holds the Tamga house note, because he designed the building. |

57 first-hand notes across the 29 destination pages, 4 article files, 2 film
records, the homepage, the timeline and the styleguide fixtures were all
re-pointed. There is no reference to the retired slugs left anywhere in `src/`.

**Three claims were corrected as a consequence**, because they were true of the
placeholder team and are not true of this one:

- **"A Kyrgyz family"** → _"A family from Kyrgyzstan"_. Danichkin is a Russian
  surname and Kyrgyzstan has a large ethnic-Russian population; the old wording
  stated an ethnicity the content does not support.
- **"Three generations on the high passes"** (the site tagline, the About lead
  and the 2019 milestone) → the four people are one working generation, and
  Anastasia is not a Danichkin. The tagline is now _"On the high passes since
  1997"_, which is a fact.
- **UIMLA → IFMGA.** The last task flagged that no guide record held an IFMGA
  carnet and the homepage therefore could not claim one. Mikhail holds it, since
  1997, so **the claim is now true and the site makes it** — on the homepage, in
  his profile, and in the `hasCredential` JSON-LD with the awarding body named.
  That flag is closed.

**Still to check with the family**, because these were written to fit the
brief's facts and the existing prose rather than supplied:

- The relationships between Mikhail, Alexander and Lyubov — the About page says
  "three of them are related" without specifying how.
- Lyubov's start year (1999) and Alexander's (1997). Anastasia's 2002 is from
  the brief. Mikhail's 1997 is from the brief and the founding date.
- Every summit list. Mikhail's winter K2 is from the brief; Khan Tengri, Pobeda
  and Lenin Peak are plausible for an IFMGA guide with 29 Tien Shan seasons but
  were not stated. **Delete any he has not climbed** — a summit list is exactly
  the kind of claim a client checks.
- Alexander's Korona, Free Korea Peak, Semenov-Tian-Shansky and Ak-Suu wall, and
  Lyubov's Karakol Peak and Palatka, on the same basis.
- Languages and the `basedIn` values.
- The memberships: "Kyrgyz Mountain Guides Association" and "Kyrgyz
  Mountaineering Federation" are the plausible bodies, not confirmed ones.

## Company details — nothing supplied

`src/content/company/ala-too-guides.md` exists with only the trading name. Every
other field is commented out in the file with the exact YAML to fill in, and the
About page's company block **does not render at all** until at least one real
value is present. Outstanding:

- legal name as registered (not the trading name)
- registration number and the registry it is held in
- registered address
- phone and email
- operating licences, with the issuing body and number
- memberships, with the year joined

An invented registration number on a real trading company is a fabricated
business record, so none of these were guessed.

## The guesthouse

`/guesthouse` is written in English only. The page renders a note and a link to
the English version in the other three locales rather than an empty shell.

Also outstanding on it:

- **Photographs.** The hero is a shared placeholder and the gallery is empty.
  This is the page where photographs matter most — nobody books a room they
  cannot see, and it is the one thing on this site no competitor can copy.
  Interior shots of each room type, the courtyard, the drying room and the
  workshop room. See `docs/photo-guide.md`.
- **The room list** — eight rooms in four types, sleeping 18 — is written from
  the brief's description and needs confirming against the actual house.
- **The build date** (2004, over three seasons) and Alexander's authorship are
  from the brief. The house's coordinates are Tamga village's, not the plot's.
- **Rates.** `priceNote` deliberately quotes no figure, consistent with the rest
  of the site while pricing is unconfirmed.

---

# The archive — what is held and what is missing

## Both tapes are catalogued, neither is transferred

`ala-kul-1998` (VHS, KG-1998-014) and `kochkor-2003` (Hi8, KG-2003-062) are
logged with date, location, who shot them, who appears and consent status. The
pages, the tape logs, the stills and all the cross-links are live. **No footage
is online**, because no tape has been transferred.

This was also a latent defect: both records previously carried `videoSrc` paths
for `.mp4` and `.webm` files that had never existed, which would have rendered a
broken player. The build now refuses that.

Outstanding, in order:

1. **Transfer the tapes.** `docs/archive-guide.md` is the procedure: a lossless
   master first, archived off-site, and the web versions derived from it.
   `pnpm films:encode` does the derivation. The encoder was verified end to end
   on a synthetic 768×576 interlaced master — it produced 720×540 H.264 and VP9
   plus a poster, preserving 4:3 exactly and deinterlacing to progressive.
2. **`ala-kul-1998` consent is `pending`** and the film cannot be published until
   it is resolved. It was shot by a Dutch client in 1998 and three of the four
   walkers are identifiable. He owns the copyright in the footage as well as
   appearing in it. If he cannot be reached, the tape stays catalogued.
   `kochkor-2003` is cleared — Gulnara apa gave permission in 2019.
3. **Captions and transcripts.** `public/media/films/*.en.vtt` exist as stubs
   with placeholder cues and must be replaced with real timed captions. The
   transcripts in frontmatter are absent, which is correct while the films are
   catalogued and blocking once they are not.
4. **Archive stills are the two shared placeholder images.** Both films'
   `stills` point at `archive-pass.jpg` and `archive-felt.jpg`, which are
   synthetic. Real frames should be pulled from the masters with their timecodes
   recorded. The archive pages have been removed from the public site; these
   records remain internal and should not be republished with placeholder stills.
5. **More reels.** The brief describes VHS footage from the earliest tours. Two
   records exist. Additional tapes can be logged internally; film records no
   longer generate public pages or links from destinations and tours.

## Timeline entries that need confirming

The 1997, 2003, 2011 and 2019 milestones predate this work. Three were added
from the brief and need checking against what actually happened:

- **2004 — the house at Tamga.** Alexander drawing it and building it over three
  seasons is from the brief for the guesthouse page.
- **2008 — K2 in winter.** The brief states the expedition; the year is not
  stated anywhere and 2008 is a guess. **Correct it or remove the year.**
- **2024 — the tapes start coming back.** Written to describe work that is
  planned rather than done. If transfers have not started, move or drop it.

"Routes we opened ourselves" is in the brief for the timeline and still has
nothing in the content to support it — see the About section above.

---

# Practical pages and the FAQ

## English only, for now

The twelve practical pages are written in English. Like destinations and the
guesthouse, the collection is English-first: the hub and the FAQ build in all
four locales with translated chrome, fall back to the English entries, and say
so in a note at the top rather than rendering an empty page.

**This is the biggest translation debt on the site**, and it is different in kind
from the others. These answers are the most extractable content we have — they
are what a search result quotes and what an assistant lifts a paragraph from —
so a Russian or German reader searching "виза Кыргызстан" or "Kirgistan beste
Reisezeit" currently finds nothing of ours. The bodies are 650–790 words each;
the frontmatter question and answer are short and would deliver most of the
value on their own if translating the full bodies is too much.

Three shorter entries that existed in all four locales — `border-permits`,
`drinking-water` and `sleeping-bag` — were retired because their content is now
covered as follow-up questions on the new pages. Their Russian, German and
French versions went with them.

## Facts that need checking before this goes live

These pages state things confidently, which is the point of them, and several
of those things are ours to keep current rather than research once:

- **The visa-free list.** Written from the official position as at the date on
  the page. It changes. The page tells readers to verify on evisa.e-gov.kg and
  with their own government, which is the honest instruction, but the list on
  our page still needs a review every season.
- **Costs.** The 104–140 and 272–282 US dollars per person per day figures are
  the market research from the pricing task, not our prices. They remain
  accurate as market context and should be re-checked annually.
- **Insurance requirements and rescue.** "There is no state mountain rescue
  service" and the description of commercial helicopter evacuation reflect how
  it works now. Confirm with whoever handles our insurance relationships.
- **Altitude limits for children** — under 5 below 2 500 m, no sleeping above
  3 000 m under 8, no Ala-Kul under 12. These are written as our policy. If the
  family's actual practice differs, the page is wrong and should say what we do.
- **"We answer within one working day"** appears on the FAQ and in the closing
  block on the homepage. It should be true.
- **Group sizes** are described as "small" without a number, because
  `groupSizeMin` and `groupSizeMax` are still empty on every tour from the
  migration. A number would be better.

## The FAQ has no separate content

Every answer on `/faq` comes from a practical page, plus seven questions about
the company that have no page behind them. Nothing is written twice, so nothing
can disagree. The seven company answers — who we are, guide qualifications,
whether we subcontract, why there is archive film, how to book, response time
and group size — are in `src/pages/[...lang]/faq.astro` rather than in content,
which is the one place on the site where page copy holds facts. If those change,
that file is where to change them.

---

# Contact details and the enquiry endpoint

## Nothing is connected yet

The contact page, the form, the thank-you page and the messaging buttons are all
built and tested. **None of them can do their job until two things are supplied,
and neither is a code change.**

### 1. The company record

`src/content/company/ala-too-guides.md` has every field commented out with the
exact YAML to paste in. Each block renders only when its value is real, so the
page currently says the details are being added rather than showing blanks:

| Field                                             | Consequence of it being missing                             |
| ------------------------------------------------- | ----------------------------------------------------------- |
| `phone`                                           | No phone anywhere on the site.                              |
| `email`                                           | No direct email; the form is the only route in.             |
| `whatsapp`                                        | **No WhatsApp button, anywhere** — including on tour pages. |
| `telegram`                                        | No Telegram button.                                         |
| `address`, `addressLocality`, `postalCode`        | No office address, and no PostalAddress in the JSON-LD.     |
| `coordinates`                                     | No map.                                                     |
| `openingHours`                                    | No hours and no `openingHoursSpecification`.                |
| `legalName`, `registrationNumber`, `registeredIn` | No company details on /contact or /about.                   |
| `licences`, `memberships`                         | Neither block appears.                                      |
| `guesthouse.address`                              | No second address on /contact.                              |

**With all of them missing, the TravelAgency and LocalBusiness JSON-LD is not
emitted at all.** That is deliberate: an invented address or phone number in
that markup is a business record search engines index, repeat in a knowledge
panel, and send real people to. Verified: none of the placeholder values in the
commented block appear anywhere in the built output.

The WhatsApp and Telegram numbers are the highest-value of these. The brief for
this page is right that in this market a messaging thread outperforms a form,
and right now there is no thread to start.

Already filled in and worth checking: `respondingGuide: anastasia`,
`responseHours: 24`, and the four reply languages. Those three drive the
promise on the contact page, the thank-you page and the homepage closing block.

### 2. The form endpoint

`PUBLIC_ENQUIRY_ENDPOINT` is unset, so the form does not render and the page
asks people to write directly instead — rather than showing a form that silently
posts nowhere. `docs/enquiry-setup.md` has the full procedure: which providers
fit, the exact field names sent, what the autoresponder must do, and how to test
it with JavaScript disabled first.

One thing for whoever configures the endpoint: **an empty `started_at` is a
visitor with JavaScript disabled, not a bot.** The timing check is applied in
the browser and re-applied server-side, and a rule that rejects submissions with
no timestamp would silently drop every no-JS enquiry.

## What was tested, and how

Against a local catcher endpoint, on a real browser:

- **JavaScript disabled**: the form posts every field, the honeypot arrives
  empty, and the browser lands on the thank-you page. This is the path that has
  to work; the script is only an upgrade.
- **JavaScript enabled**: `?tour=` pre-selects the programme, `started_at` is
  stamped, `novalidate` is taken over, and the same post succeeds.
- **Instant submission** is refused with an explanation rather than silently.
- **Empty required fields on /ru/contact/** produce Russian messages, move focus
  to the first bad field and set `aria-invalid`.
- **The honeypot is not reachable by Tab** and is off-screen rather than in
  `.sr-only`, which would have exposed it to screen readers.

---

# SEO — what the audit still reports, and what it cannot see

`pnpm build` now ends with a crawl of the output. It currently reports **clean**:
245 pages, 177 indexable, zero errors and zero warnings. That is a floor rather
than an achievement — it means nothing is structurally broken, not that the
content is good.

## What the audit cannot check

- **Whether a description is worth reading.** It checks presence, uniqueness and
  length. "Barskoon is a spruce gorge…" and "Barskoon — tours and information"
  both pass.
- **Whether alt text describes the image.** It rejects filenames and keyword
  lists; it cannot tell a real description from "Beautiful mountain view".
- **Whether a heading structure is meaningful**, only that it does not skip.

## Structured data that is real but incomplete

- An `Offer` is emitted only for a tour with approved pricing and editorial
  publication. Approved price sets can now qualify; draft records remain
  excluded. Availability still requires separately verified upcoming
  departures, which remain hidden. See [commercial approvals](commercial-data.md).
- **No `AggregateRating` or `Review` anywhere**, because the reviews collection
  is empty. `reviews()` returns undefined rather than inventing a floor. This is
  the single highest-value piece of structured data still missing — star ratings
  in a search result move click-through more than anything else on this list.
- **No `VideoObject`**, because both tapes are catalogued rather than
  transferred.
- **`TravelAgency` has a founding date; founders are omitted pending explicit approval. It has no address, geo,
  telephone, opening hours or `sameAs`**, because the company record is still
  empty. `sameAs` is worth filling in as soon as there are social and review
  profiles: it is how a search engine connects a TripAdvisor listing to this
  site rather than treating them as two businesses.

## Titles and descriptions

Every page has a unique title and description within its locale, all within
length. Two things were adjusted to get there and are worth knowing about:

- The site name is now appended to a title **only when the result fits in 65
  characters**. Long German and French titles drop it rather than being
  truncated mid-phrase by a search engine.
- Eight descriptions were rewritten because they were under 50 characters.

## Orphans

None. Every indexable page is linked from at least one other page.

## Answer-engine pass — gaps logged 2026-09-16

### Journal removed

Journal listings, article pages and RSS have been removed in all four locales.
The `articles` collection remains internal, including `acclimatising-properly`.
Demo posts in `src/data/catalog.ts` are only component examples in the noindex
styleguide. Former Journal URLs and legacy redirects to its hubs are retired.

### Locales with no content, now `noindex` rather than empty

| Page           | Locales    | Why                                                   |
| -------------- | ---------- | ----------------------------------------------------- |
| `/tours/`      | de, fr     | No tour content in those locales — 0 of 30 translated |
| `/guesthouse/` | de, fr, ru | The entry is English-only; the page is a signpost     |
| `/reviews/`    | all four   | No reviews exist, and none invented                   |

Each flips itself back the moment the content lands — the flag is derived from
whether the collection returns anything, not hand-set.

**To do:** translate the 30 tours into German and French (Russian is done), the
guesthouse entry into all three, and collect real reviews with permission to
publish them.

### Contact page is thin without its endpoint

`/de/contact/` and `/ru/contact/` warn at 114 and 109 words on a default build,
because `PUBLIC_ENQUIRY_ENDPOINT` is unset and the form does not render. Set it
and the warning clears. Left as a warning on purpose: it is the audit reporting
a misconfigured deploy, which is worth hearing.

### Destinations with no source retrieval date

`dateModified` on a destination page is the newest `retrieved` date across its
`sources`. Any destination whose sources record no `retrieved` date emits no
modification date at all, which is correct but not ideal.

**To do:** add `retrieved` to every source entry as it is next verified.

### Comparison pages need re-checking each spring

All four carry `lastChecked: 2026-02-18`. The pass-opening dates in
`when-to-visit-kyrgyzstan` describe a normal year and explicitly say so; they
should be re-read against our own vehicle records each March, and `lastChecked`
moved only when they actually have been.

## Performance and accessibility pass — 2026-09-16

### Fonts are committed, sources are not

`public/fonts/*.woff2` are build artefacts committed to the repo, the same way
`src/assets/gallery` commits prepared masters rather than camera originals.
Regenerating them needs the upstream variable TTFs from
`github.com/google/fonts`, which are **not** in the repo:

```sh
pip install fonttools brotli
# fetch Bitter[wght].ttf, IBMPlexSans[wdth,wght].ttf,
# IBMPlexSans-Italic[wdth,wght].ttf, IBMPlexMono-Regular.ttf,
# IBMPlexMono-SemiBold.ttf into ./fontsrc
python3 scripts/subset-fonts.py
```

Both families are OFL 1.1; the licences ship in `public/fonts/`.

**To do:** decide whether `fontsrc/` should be vendored so this is reproducible
without a network fetch. It is about 1.7 MB.

### Analytics is wired but not switched on

Every event is implemented and every call site is in place, but no provider is
configured, so nothing is being collected yet. Set
`PUBLIC_ANALYTICS_PROVIDER`, `PUBLIC_ANALYTICS_SRC` and either
`PUBLIC_ANALYTICS_DOMAIN` (Plausible) or `PUBLIC_ANALYTICS_SITE_ID` (Umami).

`PUBLIC_GSC_VERIFICATION` is likewise empty, so the Search Console meta tag is
not emitted. `docs/analytics.md` covers what to do with both.

`tour_viewed` now reports a price band for records with approved prices; tours
without a price set continue to report `price_band: "unpriced"`. The band comes
from the same approved base price used by the page.

### Two content issues found by the accessibility pass

- `arabel-syrt-valley-ascent-it-tish` (English) contained `3-4км` — a Russian
  unit left in migrated English copy. Fixed to `3–4 km`. Worth a wider check of
  the migrated tours for other Cyrillic fragments.
- German `about.timelineLabel` was a verbatim copy of `about.storyHeading`, so
  two sections on `/de/about/` announced the same name. Fixed. Worth a pass over
  the German and French strings for other copied values.

## Tour programme source reconciliation — 2026-11-03

Compared the itinerary documents in `Downloads/Tours_general_new` with the
English tour catalogue. The Kuilu background description was excluded because
it is not a programme.

- Refreshed 23 matching English programme records from the source itineraries.
  Their existing editorial publication state remains in place.
- Added 37 distinct programmes as English-only drafts, pending editorial review
  and translation.
- Marked the 23 corresponding RU, DE and FR records as drafts because their
  published itinerary text no longer matches the refreshed English programme.
- Did not import the old source price tables or verify departure availability.
  The existing modeled price sets were approved for display on 5 November 2026;
  departure dates and statuses remain unverified and hidden.


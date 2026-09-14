# Content TODO — migrated tours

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

## Per tour

### classic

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

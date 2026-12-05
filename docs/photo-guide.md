# Photo guide

Written for whoever is adding photographs to the site — a guide back from a
season with a full card, or whoever is filling the gaps listed at the bottom of
`docs/content-todo.md`.

You do not need to know Astro to do this. You need to put files in the right
folder, name them, run one command, and write two sentences per picture.

---

## Supplied archive preparation — November 2026

Destination galleries now use the folder-based local archive selection in
`src/data/archive-photo-selection.json`, applied by
`src/lib/archive-destination-photos.ts`. The old external-photo registry is retained
for provenance and the homepage photograph; it is not assigned to destinations.
After changing the selection, run `pnpm photos:sync-selection` to update the static
asset allowlist. Unassigned photographs are excluded from public build assets.
See [the assignment review and clarification list](archive-photo-assignment-review.md).

Prepare the supplied local archive with:

```bash
pnpm photos:prepare-archive
# Optional alternate source directory, or rebuild every master:
pnpm photos:prepare-archive --source=/absolute/path --force
```

The default source is `/Users/tosyak/Documents/kyrland_web`. Originals are read
only. Optimized JPEG masters go to `src/assets/archive/<source-folder>/`, capped
at 1600 px on the long edge without upscaling, at quality 82. EXIF orientation is
baked into pixels, full framing is retained, and output is converted to sRGB.
Only supplied EXIF Artist and Copyright notices are carried forward; GPS and
camera metadata are omitted. The originals retain all their metadata.

`src/data/archive-photos.json` inventories every source and master, including
SHA-256 hashes, dimensions, byte counts and existing copyright notices. Output
names use normalized source names and a content hash to avoid collisions. These
are technical filenames, not approved subject descriptions. The preparation inventory keeps destination mapping,
alt text, captions, credit and licence unset; reviewed publication decisions live
separately in `src/data/archive-photo-selection.json`.
No photo is published by this preparation command.

The command verifies unchanged outputs before skipping them. Changed sources get
new hashed paths; old masters are not deleted automatically. When publishing,
import the master through `Picture.astro` for responsive AVIF/WebP/JPEG variants,
explicit dimensions and lazy loading. Do not serve the camera originals or load
all 424 masters on one page.

The earlier external registry remains at `src/data/destination-photos.json`.
`pnpm photos:prepare-destinations` operates on that older registry, not this archive.

## The short version

### Homepage banner

The homepage uses the selected third photograph, supplied `main_peak.jpg` from
`/Users/tosyak/Documents/123/`. Its optimized master is
`src/assets/home-heroes/kyrgyzland-glacier-valley.jpg`. The master retains the
full panorama, applies EXIF orientation, converts to sRGB, and caps the width
at 2400 px without upscaling (JPEG quality 88, MozJPEG, camera/GPS metadata
omitted). The supplied originals are unchanged.

The homepage's shared Picture wrapper generates AVIF/WebP/JPEG derivatives at
640/960/1440/1920/2400 px, with eager loading and high fetch priority. The same
selected photograph supplies the homepage's social preview. The comparison
banners, their spacing and the two unused optimized masters have been removed.

### Tour category cards

The eight supplied category photographs are used on the homepage, tour catalogue
and every other `CategoryCard` in all four locales. Keep originals in the
gitignored `categories/photos/` directory and run `pnpm photos:prepare-categories`.
An alternate source folder can be supplied with `--source=/absolute/path`.
The command preserves the originals and writes sRGB JPEG masters, capped at
1200 × 800 px without upscaling, to `src/assets/categories/`. Framing matches
the cards' 3:2 ratio; the horse-riding, trekking and skiing crops favour the
lower part of the frame to keep the riders and walkers visible. GPS and camera
metadata are removed; any readable EXIF Artist/Copyright notices are retained.
Only the masters and the inventory `src/data/category-photos.json` are committed.
The inventory records source filenames/hashes, dimensions, sizes and crops.

Road and culture tours uses the updated `roadtrip.jpg` supplied in Downloads.
Its master, `src/assets/categories/kyrgyzland-roadtrip-yurts-mountain-valley.jpg`,
keeps the yurts and the mountain backdrop in a 3:2 frame. The previous archived
source is retained in `categories/photos/previous/`.

Trekking uses the updated `tracking.jpg` supplied in Downloads. Its master,
`src/assets/categories/kyrgyzland-trekking-camp-glacier-valley.jpg`, uses the
lower part of the frame to keep the walkers and tents visible below the glacier.
The previous archived source is retained in `categories/photos/previous/`.

Day trips and add-ons uses the supplied `eagle-hunting.jpg`, copied unchanged
from Downloads to `categories/photos/`. Its explicit crop in the preparation
script keeps the eagle's head and the handler's full hat in the horizontal
card. Its master is `src/assets/categories/kyrgyzland-day-trips-eagle-hunting.jpg`;
the inventory records that source-pixel crop as `sourceCrop`. When replacing a
photograph, use a distinct asset filename and update the import: local Astro
image responses allow year-long browser caching, so overwriting the same path
can leave a reader seeing the previous image after an ordinary page reload.

`src/data/category-images.ts` maps category slugs to these assets. The supplied
`bike-tour.jpg` shows bicycles and belongs to `cycling`; the legacy motorcycle
artwork is retained only for the currently unused `moto-tours` key.
`CategoryCard.astro` uses the shared Picture wrapper for lazy AVIF/WebP/JPEG
images at 180/280/360/560/760/1200 px, with sizes matched to each grid. Small
homepage cards can load a small image instead of downloading a desktop-sized
candidate. Explicit dimensions reserve space before decoding. Each photograph
is decorative alongside its linked category name and is separate from tour
and category hero photographs.

Tour cards also use these category images as a fallback, selected by their `categorySlug`.
A usable tour or category photograph passed as `image` takes precedence. Both
card components share the same responsive derivatives, so browsers can reuse
an image already loaded for that category.

### Destination photographs

```bash
# 1. put the originals somewhere the repository ignores
photos/kel-suu/DSC_4412.jpg

# 2. give each one a descriptive name
photos/kel-suu/names.json     →  { "DSC_4412": "kel-suu-lake-full-granite-walls-september" }

# 3. process them
pnpm photos:prepare

# 4. add the record to the destination's Markdown file
src/content/destinations/en/kel-suu.md   →  a gallery: entry

# 5. check it
pnpm build
```

Step 4 is the one that matters. Steps 1–3 move pixels around; step 4 is the
part that earns the page its place in a search result.

---

## Where files go

|                              |                                                                                                                                                           |
| ---------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `photos/<slug>/`             | **Originals.** Camera files, scans, anything. Git ignores this folder entirely — nothing here is ever committed.                                          |
| `src/assets/gallery/<slug>/` | **Masters.** What `pnpm photos:prepare` writes: long edge capped at 1600 px, metadata stripped except copyright, ~200–400 kB each. These _are_ committed. |
| `dist/_astro/`               | **Derivatives.** AVIF and WebP at 400 / 800 / 1200 / 1600, generated at build time. Never committed, never edited.                                        |

`<slug>` is the destination's slug — the last part of its URL. `kel-suu`,
`song-kul`, `ala-archa`. It has to match, or the images will not be found.

Keep the originals. Back them up somewhere that is not this repository. They are
the only copy at full resolution, and if we ever need a print or a wider crop
the master will not be enough.

## Minimum resolution

**1600 px on the long edge, and 2400 px is better.** Below 1600 the build cannot
produce the largest derivative and the lightbox will show a soft picture on a
laptop screen.

Anything from a phone made in the last ten years clears this comfortably. A
scanned print needs to be scanned at 300 dpi or more. A frame grab from video
almost never clears it — if it is archive footage it belongs in `ArchiveFrame`
with its real aspect ratio, not in a photo gallery.

Do not upscale anything to reach the threshold. A 900 px file stretched to 1600
is worse than a 900 px file, and the build will not stop you.

## Naming

Names are not admin. The name survives all the way into the built file —
`kel-suu-lake-north-shore-july.Cuiod0oz_2YjAC.avif` — and that filename is one
of the few things Google Images has to go on.

Put the names in `photos/<slug>/names.json`, keyed by the original filename
without its extension:

```json
{
  "DSC_4412": "kel-suu-lake-full-granite-walls-september",
  "DSC_4418": "kel-suu-low-water-rock-arch-east-bank",
  "IMG_2034": "song-kul-yurt-camp-with-wooden-swing"
}
```

The rules:

- lower case, digits and hyphens only — nothing else will pass
- **place first**, then what is in the frame, then when if it matters
- describe the _subject_, not the camera: `kel-suu-low-water-from-moraine-above`,
  never `DSC_4412`, never `kel-suu-1`, never `IMG_2034-final-v2-EDIT`
- four to eight words is the right length

`pnpm photos:prepare` prints a list of every file you have not named and keeps
the original basename for those. A gallery of `00.jpg`, `01.jpg` is not a
gallery anyone will find.

## Writing `alt`

`alt` is read aloud to someone who cannot see the picture. It is not a caption,
it is not keywords, and it is not the place name.

**Describe what is in the frame.** If you closed your eyes and someone read the
alt text to you, you should be able to picture roughly what is there.

> Deep green water filling the floor of a canyon from wall to wall, with grey
> granite ridges rising steeply on both sides and snow lying on the peaks at the
> far end.

Not:

> Kel-Suu lake Kyrgyzstan mountain trekking tour ← keyword list
> kel-suu-lake-full-granite-walls-september.jpg ← the filename
> Beautiful view ← says nothing

The build rejects an `alt` that ends in an image extension or that reads as a
comma-separated keyword list. It cannot catch "Beautiful view", which is why
this section exists.

## Writing `caption`

The caption is **visible on the page and indexed**. It is the whole reason a
gallery is worth having rather than being decoration: a page with twelve
pictures and twelve real captions is a page about a place, and a page with
twelve pictures and no captions is a slideshow.

Every caption names four things:

1. **the place** — specifically; "the eastern end", not "the lake"
2. **the elevation**, as a number
3. **the month**
4. **one concrete thing worth knowing** that the picture makes true

> Kel-Suu from the north shore, 3 514 m, late July — the lake only fills once
> the snowmelt peaks, and it is low or empty by September.

> Ala-Kul still under ice at the end of June, 3 532 m — the lake holds ice into
> July in a heavy year and the pass above it is a winter proposition well after
> the calendar says summer.

Not:

> Beautiful mountain lake.
> Kel-Suu, one of the most stunning places in Kyrgyzstan.

The fourth part is the hard one and it is the only part that is actually ours.
It should be something a person who has been there knows and a person writing
from a desk does not. If you cannot think of one, that is usually a sign the
photograph is not worth including.

The build rejects a caption under 40 characters. That catches the worst of it
and nothing else — no validator can tell "Beautiful mountain lake" from a fact.

## The record itself

One block per photograph, in the destination's Markdown file, under `gallery:`:

```yaml
gallery:
  - src: ../../../assets/gallery/kel-suu/kel-suu-low-water-rock-arch-east-bank.jpg
    alt: >-
      A bend in the lake with a wide band of bare pale rock between the
      waterline and the dry grass above it, and a dark cave mouth opening in
      the cliff on the left.
    caption: >-
      The shallow eastern end of Kel-Suu, 3 514 m, late September — the pale
      band above the waterline is rock the lake covers when it is full. The dam
      is soil and pebbles and it leaks.
    location: Eastern end # where the camera was, in words
    elevationM: 3514
    monthTaken: 9
    yearTaken: 2013
    photographer: Baktybek Sarybaev
    source: archive # archive | guide | client | wikimedia | unsplash
    credit: Kyrgyzland archive # required, always
    licence: © Confirmed rights holder # required, always
    tourSlug: kel-suu-and-naryn-4x4 # optional; links the photo to the tour
```

`location`, `elevationM`, `monthTaken`, `yearTaken`, `photographer` and
`tourSlug` are all optional — **leave one out rather than guessing it.** A month
you are not sure of is worse than no month, because it goes on the page as a
fact. The same rule as everywhere else in this repository.

`tourSlug` is worth filling in wherever you can: it puts a link from the
photograph back to the programme it was taken on, which is another edge in the
graph that connects tours and places.

## Where photographs come from, in order

1. **Our own archive.** Twenty-nine years of seasons. This should be nearly all
   of it, and it is the only tier that is actually a competitive advantage —
   nobody else has these frames.
2. **A guide's or a client's own photographs**, with written permission and a
   credit. Written means an email you can find again, not a conversation.
3. **Wikimedia Commons or Unsplash**, for places we genuinely have nothing on.
   Check the licence on the file page itself, record it exactly, and link to it.

**Never a search-result image.** An image that turns up in a web search has no
licence attached to it; the licence lives on the page it came from, and if you
did not read that page you do not have one.

`credit` and `licence` are required on every entry including our own, so that
provenance can never be lost by somebody forgetting to add it. For anything from
tier 3 the build additionally requires `sourceUrl` and `licenceUrl`, so the
licence can be re-checked years later by somebody who was not there when it was
chosen.

Facts are free to use. **Sentences and photographs are not.** Do not copy a
caption from wherever the picture came from — write your own.

## What to shoot, per destination

The aim is a gallery that answers a question, not one that repeats the same view
eight times at different exposures. For any destination, try to come back with:

- **the establishing frame** — the thing people came to see, from the angle the
  page describes. One is enough.
- **the approach** — the road, the track, the pass, the trailhead. This is the
  part that decides whether somebody can actually go, and almost nobody
  photographs it.
- **where you sleep** — the yurt camp, the guesthouse, the tent pitch. Inside as
  well as outside. People want to know what the bed is like and no operator ever
  shows them.
- **the season, honestly** — the same place with snow on it, or in the mud of
  late May. A gallery that is all blue skies is a gallery nobody believes.
- **the caveat made visible** — the low waterline, the queue on the path, the
  drawdown band, the cloud that comes in at two. Every destination page carries
  one honest drawback; a photograph of it is worth more than the paragraph.
- **something at human scale** — a person on the moraine, a horse, a vehicle on
  the track. Without one, nobody can tell whether the wall is 40 m or 400 m.

Six to twelve photographs per destination is right. The first twelve are shown
and everything beyond them goes behind a "show the remaining N" control, so a
big gallery costs nothing on first load — but twelve good ones beat thirty.

## What the build enforces, and what it cannot

| Enforced                                                          | Not enforced                                    |
| ----------------------------------------------------------------- | ----------------------------------------------- |
| `alt` present, not a filename, not a keyword list                 | whether `alt` actually describes the picture    |
| `caption` present and at least 40 characters                      | whether the caption says anything worth knowing |
| `credit` and `licence` on every image                             | whether the credit is correct                   |
| `sourceUrl` and `licenceUrl` on anything from outside our archive | whether the licence permits commercial use      |
| minimum resolution, through the pipeline                          | whether the photograph is any good              |

The right-hand column is the reason a person reads this file.

## Performance

The page budget is **LCP under 2 s on a mid-range Android over 4G**, and **under
1.5 MB on first load**. You do not have to think about it if you follow the
steps above — the pipeline caps the master at 1600 px, the build serves AVIF at
the size the screen actually needs, and everything past the twelfth photograph
is held back until asked for.

There is one thing you can do that breaks it: making a destination's
`heroImage` point at an unprocessed file. The hero is the largest thing on the
page and the measurement that matters. Point it at a master in
`src/assets/gallery/`, like the rest.

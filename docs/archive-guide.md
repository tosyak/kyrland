# Archive guide

How a tape gets from a shelf to the website, and what has to be recorded on the
way. Written for whoever is doing the transfers.

The short version: **capture once, at the highest quality the machine will
give, and archive that master off-site before anything else happens.** Tape
degrades, decks are getting rarer, and there is no second chance at a capture.
Everything on the website is derived from the master and can be regenerated at
any time; the master cannot.

---

## 1. Before you capture

Log the tape first. A tape with no log cannot be published, because there is no
way to answer the two questions that matter — _where is this_ and _may we show
it_ — once the label has faded.

For each tape, write down:

|                 |                                                                                                              |
| --------------- | ------------------------------------------------------------------------------------------------------------ |
| **Reference**   | The shelf reference. `KG-1998-014`. Put it on the box and in the record.                                     |
| **Date**        | When it was shot. If the tape says only a year, record the year and leave the day out — do not guess a date. |
| **Location**    | Where. Valleys and passes by name, not "Kyrgyzstan".                                                         |
| **Who shot it** | Often a client. This matters for the next section.                                                           |
| **Who appears** | Everyone identifiable. Names where you have them, a description where you do not.                            |
| **Format**      | VHS, Hi8, MiniDV, Super 8, 35 mm.                                                                            |
| **Condition**   | Mould, shedding, creasing, a snapped leader. Note it before you play it.                                     |

A tape in poor condition goes to somebody who does this professionally. Playing
a shedding tape once can finish it, and it will also coat the heads of the deck
and damage the next tape you put in.

## 2. Consent

Most of this footage was shot by clients and much of it shows clients. Nothing
identifiable goes online without permission.

- **If a person is identifiable and contactable**, ask. In writing, and keep the
  reply. Record `consent.status: granted` with who gave it and when.
- **If nobody is identifiable** — long shots, backs of heads, hands — record
  `consent.status: not-required` and say why.
- **If you cannot reach them**, the status stays `pending` and the film stays
  `catalogued`. The record can be public; the footage cannot.
- **If they say no**, `refused`. It stays in the archive and off the website.

The build enforces this. A film cannot be set to `published` unless consent is
`granted` or `not-required`.

The same applies to the people who shot the tapes: a client who filmed four days
in 1998 owns the copyright in that footage. Permission to publish is permission
from them as well as from anyone in frame.

## 3. Capture

**Capture to a lossless or near-lossless master.** Not to MP4, not to "web
quality", not to whatever the capture card suggests by default. The web versions
are derived from the master later and can be redone; a lossy capture throws away
detail you will never get back.

- **Format**: FFV1 in Matroska, or 10-bit ProRes 422 HQ. Both are effectively
  lossless for this material and both are readable in twenty years.
- **Resolution**: whatever the deck outputs at its native rate. Do not upscale
  and do not deinterlace at capture — capture the interlaced signal as it is and
  deal with it in the derivative.
- **Audio**: uncompressed PCM, 48 kHz.
- **Do not clean anything up at capture.** No denoise, no time-base correction
  beyond what the deck needs to lock, no colour correction. Those are decisions
  and decisions belong in the derivative, where they can be undone.

Capture the whole tape in one pass, including the leader, the bars and the blue
at the end. Trimming is a derivative decision.

**Then get the master off-site before you do anything else.** Two copies in two
places, one of them not in the same building as the tapes. The website is not a
backup.

## 4. The web versions

```bash
pnpm films:encode                 # anything not already encoded
pnpm films:encode -- --force      # redo everything
pnpm films:encode -- --slug ala-kul-1998
```

Masters live in `films/`, which git ignores. The script writes:

- `public/media/films/<slug>.mp4` — H.264, for compatibility
- `public/media/films/<slug>.webm` — VP9, smaller, preferred by browsers that take it
- `src/assets/films/<slug>-poster.jpg` — the poster frame

What it does, and why:

- **Caps the long edge at 720 px.** A domestic VHS tape carries around 240 lines
  of useful vertical resolution. Anything above 720 is bytes with no picture in
  them. A master smaller than the cap is left alone — it never upscales.
- **Keeps the aspect ratio exactly.** 4:3 stays 4:3. Cropping tape to widescreen
  throws away a quarter of the frame to make it look like something it is not.
- **Deinterlaces, and nothing else.** `yadif` is the minimum needed to make an
  interlaced signal play on a progressive screen. No denoise, no sharpen, no
  colour correction. The grain, the chroma bleed and the head-switching noise at
  the bottom of the frame are what make it obviously 1997, which is the reason
  to show it at all.

Per-film settings go in `films/<slug>.json`:

```json
{ "posterAt": "00:01:12", "crf": 23, "vp9Crf": 34, "deinterlace": true }
```

`posterAt` matters: second zero of a tape is usually blue, bars or leader.

## 5. Captions and the transcript

Both are required and the build refuses a published film without them.

- **Captions** go in `public/media/films/<slug>.en.vtt` as WebVTT, timed.
- **The transcript** goes in the film's frontmatter as `transcript` and is
  rendered in full on the page.

The transcript is not an accessibility afterthought — it is the only way a
search engine or an assistant can know what is in the file. A video is opaque to
both. Where there is no speech, describe what happens and when: _"4:12 — she
chalks the curve and cuts both colours in one pass."_ That is still indexable
and still useful.

## 6. Publishing

In `src/content/films/<slug>.md`:

```yaml
status: published
videoSrc:
  mp4: /media/films/<slug>.mp4
  webm: /media/films/<slug>.webm
posterImage: ../../assets/films/<slug>-poster.jpg
durationSeconds: 671 # the encoder prints this
captionsVtt: /media/films/<slug>.en.vtt
transcript: >-
  ...
consent:
  status: granted
  obtainedOn: 2026-03-04
```

Three gates run on every build and all three have been tested:

1. A `published` film needs `videoSrc`, `posterImage`, `durationSeconds`,
   `captionsVtt` and `transcript`. Half a player is worse than an honest record.
2. Consent must be `granted` or `not-required`.
3. **Every media path must exist on disk.** This one caught two films already
   shipping `src` attributes for `.mp4` and `.webm` files that had never been
   encoded — a broken player on a live page that nothing in the type system
   could see.

Leave `status: catalogued` until all of that is true. A catalogued film still
gets a page, a tape log, its stills and its links to the destinations and tours
it covers. It simply says the tape has not been transferred yet, which is
honest and is more than any competitor can show.

## 7. Stills, and then-and-now

Pull stills from the master, not from the web encode, and record the timecode
they came from. Where a still shows a place we have a modern photograph of, pair
them:

```yaml
stills:
  - src: ../../assets/archive/<slug>-0741.jpg
    alt: What is in the frame, for someone who cannot see it.
    caption: Where, when, and one thing worth knowing.
    timecode: '7:41'
    nowImage: ../../assets/gallery/ala-kul/ala-kul-panorama-from-the-pass.jpg
    nowYear: 2019
    nowAlt: What is in the modern frame.
```

The pairing is the point: the same valley, decades apart, both dated. Do not
crop one to match the other and do not colour-match them. They are different
media from different decades and the difference is the content.

## 8. What not to do

- **Do not put the films on YouTube and embed them.** Publish to YouTube
  separately if you want the reach; the copy on our own pages is self-hosted.
  An embed costs several hundred kilobytes of third-party JavaScript before
  anyone presses anything, ends our own footage with a competitor's
  recommendations, and hands the Core Web Vitals of our best pages to somebody
  else.
- **Do not autoplay anything, with or without sound.**
- **Do not "restore" the picture.** No upscaling, no AI interpolation, no
  denoise, no recolouring. It is a 1997 tape and looking like one is the entire
  value.
- **Do not crop to 16:9.**
- **Do not publish a tape you have not logged**, however good the footage is.

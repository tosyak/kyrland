import { z } from 'astro/zod';
import type { SchemaContext } from 'astro:content';

/**
 * Shared vocabulary for every content collection.
 *
 * Underscore-prefixed so it is obviously not a collection directory; the glob
 * loaders only ever match `**\/*.md`, so it is never picked up as an entry.
 *
 * The guiding principle here is that a closed set beats a free string. Every
 * enum below is a list an editor must choose from, which means a typo in
 * frontmatter is a build failure rather than a category page that silently
 * renders empty. Extending a list is a one-line change plus a translation.
 */

/* ---------------------------------------------------------------- locales */

/**
 * Kept in step with `locales` in src/i18n by `assertLocalesInSync()` in
 * src/lib/content.ts, which fails the build if the two ever drift. It is
 * duplicated rather than imported so the content config stays loadable
 * without pulling in the UI dictionary.
 */
export const CONTENT_LOCALES = ['en', 'ru', 'de', 'fr'] as const;
export type ContentLocale = (typeof CONTENT_LOCALES)[number];
export const localeSchema = z.enum(CONTENT_LOCALES);

/* ------------------------------------------------------------ closed sets */

/**
 * Tour categories. Seven come from the live kyrgyzland.com catalogue; the
 * additional `jeep-tours` and `moto-tours` categories are new product lines
 * with no equivalent on the old site, so nothing migrated into them.
 */
export const CATEGORIES = [
  'roadtrip',
  'trekking',
  'horse-riding',
  'cycling',
  'ski-touring',
  'mountaineering',
  'jeep-tours',
  'moto-tours',
  'day-trips',
] as const;
export type Category = (typeof CATEGORIES)[number];

/** Kyrgyz oblasts. Destinations are a flat list; region is for filtering only. */
export const REGIONS = [
  'issyk-kul',
  'naryn',
  'chuy',
  'talas',
  'osh',
  'jalal-abad',
  'batken',
] as const;
export type Region = (typeof REGIONS)[number];

export const ACTIVITIES = [
  'motorcycle-riding',
  'trekking',
  'horse-riding',
  'ski-touring',
  'cycling',
  'cultural-visit',
  'craft-workshop',
  'wildlife-watching',
  'photography',
  'swimming',
  'hot-springs',
  'yurt-stay',
  'archive-screening',
  'mountaineering',
  'rock-climbing',
  'eagle-hunting',
] as const;

export const ACCOMMODATION = ['hotel', 'guesthouse', 'yurt', 'tent', 'mountain-hut'] as const;
export type Accommodation = (typeof ACCOMMODATION)[number];

export const MEALS = ['breakfast', 'lunch', 'dinner'] as const;

export const DEPARTURE_STATUS = ['open', 'limited', 'full'] as const;

export const ROAD_SURFACES = ['asphalt', 'gravel', 'dirt-track', '4wd-track'] as const;
export const VEHICLES = ['car', 'minibus', '4wd', 'on-foot', 'horseback'] as const;

export const ARTICLE_CATEGORIES = [
  'field-notes',
  'heritage',
  'route-report',
  'archive',
  'practical',
] as const;

export const PRACTICAL_CATEGORIES = [
  'before-you-go',
  'visas-and-permits',
  'health-and-safety',
  'money',
  'transport',
  'on-the-trail',
  'accommodation',
  'responsible-travel',
] as const;

/** Capture medium for archive film, which drives ArchiveFrame's format tab. */
export const FILM_MEDIA = ['vhs', 'hi8', 'minidv', 'super8', '35mm', 'digital'] as const;
export type FilmMedium = (typeof FILM_MEDIA)[number];

export const REVIEW_SOURCES = ['direct', 'google', 'tripadvisor', 'email'] as const;

/**
 * FAQ grouping — organised by when a reader needs the answer rather than by
 * subject, because the same person asks these in this order.
 */
export const FAQ_GROUPS = ['booking', 'before-you-travel', 'on-tour', 'our-company'] as const;
export type FaqGroup = (typeof FAQ_GROUPS)[number];

/** Public FAQ topics; legacy practical records retain their own grouping. */
export const FAQ_TOPICS = [
  'trip-fit',
  'booking',
  'before-you-travel',
  'health-and-safety',
  'on-tour',
  'money-and-connection',
  'our-company',
] as const;
export type FaqTopic = (typeof FAQ_TOPICS)[number];

/* --------------------------------------------------------- shared pieces */

/** Lowercase kebab-case, the shape every slug and cross-reference takes. */
export const slugSchema = z
  .string()
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Must be lowercase kebab-case, e.g. "ala-kul-traverse"');

export const monthSchema = z.number().int().min(1).max(12);

/** A duplicate-free list of months, which may be empty. */
export const monthListOrEmptySchema = z
  .array(monthSchema)
  .refine((months) => new Set(months).size === months.length, 'Months must not repeat');

/** A non-empty, duplicate-free list of months. */
export const monthListSchema = monthListOrEmptySchema.refine(
  (months) => months.length > 0,
  'At least one month is required',
);

export const yearSchema = z.number().int().min(1990).max(2100);

/**
 * Required on every collection that produces a page.
 *
 * The length caps are not cosmetic: past roughly 60 characters a title is
 * truncated in results, and past roughly 160 a description is. Failing the
 * build is the only reliable way to stop those being written.
 */
export const seoSchema = z.object({
  title: z.string().min(1).max(60),
  description: z.string().min(50).max(160),
  keywords: z.array(z.string().min(1)).max(12).default([]),
});

/**
 * Where a photograph came from, in the order we prefer to use them.
 *
 * The family has filmed and photographed every season since 1997, so `archive`
 * should be the overwhelming majority. `guide` and `client` are contributed
 * images we hold written permission for. `wikimedia` and `unsplash` are the
 * last resort, for places we genuinely have nothing on — licence checked and
 * attributed. A search-result image is not a source and has no value here.
 */
export const PHOTO_SOURCES = ['archive', 'guide', 'client', 'wikimedia', 'unsplash'] as const;
export type PhotoSource = (typeof PHOTO_SOURCES)[number];

/** Sources whose licence lives somewhere else and must stay traceable. */
const EXTERNAL_SOURCES: readonly PhotoSource[] = ['wikimedia', 'unsplash'];

/**
 * One gallery image, as a content record rather than a file.
 *
 * `alt` and `caption` are both required and both non-empty. They are not the
 * same thing and neither substitutes for the other: `alt` describes the
 * picture for someone who cannot see it, `caption` is visible, indexable text
 * saying what it *is* — where, how high, which month, and one concrete thing
 * worth knowing. A missing one fails the build.
 *
 * `credit` and `licence` are required on every entry, including our own, so
 * provenance can never be lost by omission. An archive photograph records
 * "Kyrgyzland archive" and our own terms exactly as an external one records
 * its author and CC licence.
 */
export const galleryEntrySchema = ({ image }: SchemaContext) =>
  z
    .object({
      src: image(),
      /**
       * What is in the frame, for someone who cannot see it. Never the
       * filename, never a list of keywords.
       */
      alt: z
        .string()
        .min(1, 'alt is required: describe what is in the frame for a screen reader')
        .max(300)
        .refine((value) => !/\.(jpe?g|png|webp|avif|gif|tiff?)\b/i.test(value), {
          message: 'alt looks like a filename. Describe the picture instead.',
        })
        /*
         * A keyword list is several short comma-separated fragments with no
         * sentence anywhere in it. A real description of a photograph has
         * commas too, so the test is the shape of the fragments rather than
         * the presence of a comma.
         */
        .refine(
          (value) => {
            const parts = value.trim().split(',');
            if (parts.length < 4) return true;
            const longest = Math.max(...parts.map((part) => part.trim().split(/\s+/).length));
            return longest > 4;
          },
          {
            message:
              'alt looks like a keyword list. Describe the picture in a sentence instead.',
          },
        ),
      /**
       * Visible on the page and indexed. Long enough to carry the place, the
       * altitude, the month and one fact — which is the whole reason a gallery
       * earns its place on a page rather than decorating it.
       */
      caption: z
        .string()
        .min(
          40,
          'caption is too short to be worth having: name the place, the elevation, the month, and one concrete thing worth knowing',
        )
        .max(400),
      /** Where the photographer was standing, in words. */
      location: z.string().min(1).optional(),
      elevationM: z.number().int().min(0).max(9000).optional(),
      monthTaken: monthSchema.optional(),
      yearTaken: z.number().int().min(1900).max(2100).optional(),
      photographer: z.string().min(1).optional(),

      source: z.enum(PHOTO_SOURCES).default('archive'),
      /** Attribution line, rendered wherever the image is. Always required. */
      credit: z.string().min(1, 'credit is required so provenance is never lost'),
      /** Licence name, e.g. "CC BY-SA 4.0" or "© Confirmed rights holder, all rights reserved". */
      licence: z.string().min(1, 'licence is required so provenance is never lost'),
      licenceUrl: z.string().url().optional(),
      /** The page the file came from, so the licence can be re-checked. */
      sourceUrl: z.string().url().optional(),

      /** Original work title and visible notices for licensed derivatives. */
      title: z.string().optional(),
      changes: z.string().optional(),
      rightsNotice: z.string().optional(),
      attributionRequired: z.boolean().optional(),

      /** Links the image back to the tour it was taken on. */
      tourSlug: slugSchema.optional(),
    })
    .refine((entry) => !EXTERNAL_SOURCES.includes(entry.source) || Boolean(entry.sourceUrl), {
      message:
        'an image from outside our own archive needs a sourceUrl so the licence can be re-checked',
      path: ['sourceUrl'],
    })
    .refine((entry) => !EXTERNAL_SOURCES.includes(entry.source) || Boolean(entry.licenceUrl), {
      message:
        'an image from outside our own archive needs a licenceUrl naming the exact licence',
      path: ['licenceUrl'],
    });

export const gallerySchema = (context: SchemaContext) => z.array(galleryEntrySchema(context));

/** Decimal degrees. Kyrgyzstan sits around 39–43 N, 69–81 E. */
export const coordinatesSchema = z.object({
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
});

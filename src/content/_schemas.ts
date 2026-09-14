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
 * The seven tour categories, taken from the live kyrgyzland.com catalogue
 * rather than invented — these are the groupings the business actually sells
 * under, and the migrated tours map onto them one to one.
 */
export const CATEGORIES = [
  'classic',
  'trekking',
  'horse-riding',
  'cycling',
  'ski-touring',
  'mountaineering',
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

export const REVIEW_SOURCES = ['direct', 'google', 'tripadvisor', 'email'] as const;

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
 * One gallery image.
 *
 * `alt` and `caption` are both required and both non-empty. They are not the
 * same thing and neither substitutes for the other: `alt` describes the
 * picture for someone who cannot see it, `caption` says what it *is* — where,
 * when, who. A missing one fails the build.
 */
export const galleryEntrySchema = ({ image }: SchemaContext) =>
  z.object({
    src: image(),
    alt: z.string().min(1, 'alt is required: describe the image for a screen reader'),
    caption: z.string().min(1, 'caption is required: say where and when this was taken'),
    location: z.string().min(1).optional(),
    elevationM: z.number().int().optional(),
    monthTaken: monthSchema.optional(),
    photographer: z.string().min(1).optional(),
    credit: z.string().min(1).optional(),
    licence: z.string().min(1).optional(),
    /** Links the image back to the tour it was taken on. */
    tourSlug: slugSchema.optional(),
  });

export const gallerySchema = (context: SchemaContext) => z.array(galleryEntrySchema(context));

/** Decimal degrees. Kyrgyzstan sits around 39–43 N, 69–81 E. */
export const coordinatesSchema = z.object({
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
});

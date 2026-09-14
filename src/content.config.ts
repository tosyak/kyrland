import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

import {
  ACCOMMODATION,
  ACTIVITIES,
  ARTICLE_CATEGORIES,
  CATEGORIES,
  DEPARTURE_STATUS,
  FILM_MEDIA,
  MEALS,
  PRACTICAL_CATEGORIES,
  REGIONS,
  REVIEW_SOURCES,
  ROAD_SURFACES,
  VEHICLES,
  coordinatesSchema,
  gallerySchema,
  localeSchema,
  monthListSchema,
  monthSchema,
  seoSchema,
  slugSchema,
  yearSchema,
} from './content/_schemas';

/**
 * Content collections.
 *
 * Layout: `src/content/<collection>/<locale>/<slug>.md` for anything a reader
 * sees in their own language, and `src/content/<collection>/<slug>.md` for the
 * collections that carry no prose worth translating.
 *
 * Translations of one thing share a slug and sit side by side in the locale
 * folders, which is what lets `getTranslations()` in src/lib/content.ts resolve
 * an entry across locales — and therefore what makes hreflang and the language
 * switcher automatic rather than hand-maintained.
 *
 * Ids are generated from frontmatter, not from the file path. Two consequences,
 * both wanted: the id is stable if a file is renamed, and two files claiming the
 * same locale and slug collide into a duplicate-id build error instead of one
 * silently shadowing the other.
 */

const localizedId = ({ data }: { data: Record<string, unknown> }) =>
  `${String(data.locale)}/${String(data.slug)}`;

const flatId = ({ data }: { data: Record<string, unknown> }) => String(data.slug);

/* ------------------------------------------------------------------ tours */

const tours = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/tours', generateId: localizedId }),
  schema: (context) =>
    z
      .object({
        slug: slugSchema,
        locale: localeSchema,

        title: z.string().min(1).max(80),
        tagline: z.string().min(1).max(120),
        category: z.enum(CATEGORIES),

        /**
         * Written to stand alone as a search snippet — it is lifted verbatim
         * into listing cards and result pages, so it must make sense with no
         * surrounding context and no trailing ellipsis.
         */
        summary: z.string().min(1).max(200),

        durationDays: z.number().int().min(1).max(30),
        durationNights: z.number().int().min(0).max(30),

        priceFrom: z.number().nonnegative(),
        currency: z.enum(['EUR', 'USD', 'KGS']).default('EUR'),
        priceNote: z.string().min(1).optional(),
        priceTiers: z
          .array(
            z
              .object({
                minPeople: z.number().int().min(1),
                maxPeople: z.number().int().min(1),
                pricePerPerson: z.number().nonnegative(),
              })
              .refine((tier) => tier.maxPeople >= tier.minPeople, {
                message: 'maxPeople must be greater than or equal to minPeople',
                path: ['maxPeople'],
              }),
          )
          .min(1),

        groupSizeMin: z.number().int().min(1),
        groupSizeMax: z.number().int().min(1),

        difficulty: z.number().int().min(1).max(5),
        difficultyNote: z.string().min(1).optional(),

        seasonMonths: monthListSchema,
        bestMonths: monthListSchema,

        maxElevationM: z.number().int().min(0).max(9000),
        totalAscentM: z.number().int().min(0),
        totalDistanceKm: z.number().nonnegative(),

        activities: z.array(z.enum(ACTIVITIES)).min(1),
        destinations: z.array(slugSchema).min(1),
        startCity: z.string().min(1),
        endCity: z.string().min(1),
        accommodation: z.array(z.enum(ACCOMMODATION)).min(1),

        itinerary: z
          .array(
            z.object({
              day: z.number().int().min(1),
              title: z.string().min(1),
              description: z.string().min(1),
              overnight: z.enum(ACCOMMODATION),
              meals: z.array(z.enum(MEALS)).default([]),
              distanceKm: z.number().nonnegative().optional(),
              drivingHours: z.number().nonnegative().optional(),
              hikingHours: z.number().nonnegative().optional(),
              /** Altitude slept at, in metres. */
              elevationM: z.number().int().min(0).max(9000),
            }),
          )
          .min(1),

        included: z.array(z.string().min(1)).min(1),
        excluded: z.array(z.string().min(1)).default([]),
        equipment: z.array(z.string().min(1)).default([]),

        departures: z
          .array(
            z
              .object({
                startDate: z.coerce.date(),
                endDate: z.coerce.date(),
                priceFrom: z.number().nonnegative(),
                status: z.enum(DEPARTURE_STATUS),
              })
              .refine((departure) => departure.endDate >= departure.startDate, {
                message: 'endDate must not be before startDate',
                path: ['endDate'],
              }),
          )
          .default([]),

        guides: z.array(slugSchema).default([]),
        gallery: gallerySchema(context).default([]),
        heroImage: context.image(),
        featured: z.boolean().default(false),
        order: z.number().int().default(0),

        faq: z
          .array(z.object({ question: z.string().min(1), answer: z.string().min(1) }))
          .default([]),

        seo: seoSchema,
      })
      /* Cross-field rules. Each of these is a mistake we would otherwise only
         notice by reading the rendered page. */
      .refine((tour) => tour.groupSizeMax >= tour.groupSizeMin, {
        message: 'groupSizeMax must be greater than or equal to groupSizeMin',
        path: ['groupSizeMax'],
      })
      .refine((tour) => tour.itinerary.length === tour.durationDays, {
        message: 'itinerary must have exactly durationDays entries',
        path: ['itinerary'],
      })
      .refine((tour) => tour.itinerary.every((day, index) => day.day === index + 1), {
        message: 'itinerary days must be numbered 1..n with no gaps',
        path: ['itinerary'],
      })
      .refine((tour) => tour.bestMonths.every((month) => tour.seasonMonths.includes(month)), {
        message: 'every bestMonths value must also appear in seasonMonths',
        path: ['bestMonths'],
      })
      .refine(
        (tour) => tour.itinerary.every((day) => tour.accommodation.includes(day.overnight)),
        {
          message: 'every itinerary overnight must be listed in accommodation',
          path: ['accommodation'],
        },
      )
      .refine(
        (tour) =>
          Math.max(...tour.itinerary.map((day) => day.elevationM)) <= tour.maxElevationM,
        {
          message: 'maxElevationM must be at least the highest itinerary elevationM',
          path: ['maxElevationM'],
        },
      ),
});

/* ------------------------------------------------------------- categories */

const categories = defineCollection({
  loader: glob({
    pattern: '**/*.md',
    base: './src/content/categories',
    generateId: localizedId,
  }),
  schema: ({ image }) =>
    z.object({
      slug: z.enum(CATEGORIES),
      locale: localeSchema,
      name: z.string().min(1).max(60),
      intro: z.string().min(1).max(200),
      longDescription: z.string().min(1),
      heroImage: image(),
      order: z.number().int().default(0),
      seo: seoSchema,
    }),
});

/* ----------------------------------------------------------- destinations */

const destinations = defineCollection({
  loader: glob({
    pattern: '**/*.md',
    base: './src/content/destinations',
    generateId: localizedId,
  }),
  schema: (context) =>
    z
      .object({
        slug: slugSchema,
        locale: localeSchema,
        name: z.string().min(1).max(60),
        region: z.enum(REGIONS),
        elevationM: z.number().int().min(0).max(9000),
        coordinates: coordinatesSchema,

        accessDifficulty: z.number().int().min(1).max(5),
        requiresPermit: z.boolean().default(false),
        permitNote: z.string().min(1).optional(),

        seasonOpen: monthSchema,
        seasonClose: monthSchema,
        bestMonths: monthListSchema,

        intro: z.string().min(1).max(200),
        longDescription: z.string().min(1),

        gettingThere: z
          .array(
            z.object({
              from: z.string().min(1),
              hours: z.number().positive(),
              roadSurface: z.enum(ROAD_SURFACES),
              vehicle: z.enum(VEHICLES),
            }),
          )
          .min(1),

        /** Flat list — there are deliberately no destination sub-categories. */
        nearbyDestinations: z.array(slugSchema).default([]),

        gallery: gallerySchema(context).default([]),
        heroImage: context.image(),
        featured: z.boolean().default(false),
        order: z.number().int().default(0),
        seo: seoSchema,
      })
      .refine((place) => !place.requiresPermit || Boolean(place.permitNote), {
        message: 'permitNote is required when requiresPermit is true',
        path: ['permitNote'],
      })
      .refine((place) => !place.nearbyDestinations.includes(place.slug), {
        message: 'a destination cannot list itself in nearbyDestinations',
        path: ['nearbyDestinations'],
      }),
});

/* ------------------------------------------------------------------ films */

const films = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/films', generateId: flatId }),
  schema: ({ image }) =>
    z.object({
      slug: slugSchema,
      title: z.string().min(1).max(80),
      year: yearSchema,
      description: z.string().min(1).max(300),

      /** Both encodings are required: one format is not a fallback strategy. */
      videoSrc: z.object({
        mp4: z.string().min(1),
        webm: z.string().min(1),
      }),
      posterImage: image(),
      durationSeconds: z.number().int().positive(),

      /** Captions and a transcript are required — this is archive material
          people rely on, and a film without either is not publishable. */
      captionsVtt: z.string().min(1),
      transcript: z.string().min(1),

      people: z.array(slugSchema).default([]),
      destinations: z.array(slugSchema).default([]),

      /** Drives ArchiveFrame's format tab, hence a closed set plus a year. */
      sourceFormat: z.object({
        medium: z.enum(FILM_MEDIA),
        year: yearSchema,
      }),
      restoredDate: z.coerce.date().optional(),
      seo: seoSchema,
    }),
});

/* ----------------------------------------------------------------- guides */

const guides = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/guides', generateId: flatId }),
  schema: ({ image }) =>
    z
      .object({
        slug: slugSchema,
        name: z.string().min(1).max(60),
        role: z.string().min(1).max(80),
        certifications: z.array(z.string().min(1)).default([]),
        yearsActive: z.object({
          from: yearSchema,
          /** Omitted while still guiding. */
          to: yearSchema.optional(),
        }),
        bio: z.string().min(1),
        languages: z.array(z.string().min(1)).min(1),
        photo: image(),
        order: z.number().int().default(0),
        seo: seoSchema,
      })
      .refine(
        (guide) =>
          guide.yearsActive.to === undefined || guide.yearsActive.to >= guide.yearsActive.from,
        {
          message: 'yearsActive.to must not be before yearsActive.from',
          path: ['yearsActive', 'to'],
        },
      ),
});

/* --------------------------------------------------------------- articles */

const articles = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/articles', generateId: localizedId }),
  schema: ({ image }) =>
    z
      .object({
        slug: slugSchema,
        locale: localeSchema,
        title: z.string().min(1).max(90),
        excerpt: z.string().min(1).max(200),
        publishDate: z.coerce.date(),
        updatedDate: z.coerce.date().optional(),
        /** Guide slug — articles are written by the family, not by bylines. */
        author: slugSchema,
        category: z.enum(ARTICLE_CATEGORIES),
        heroImage: image(),
        order: z.number().int().default(0),
        seo: seoSchema,
      })
      .refine(
        (article) =>
          article.updatedDate === undefined || article.updatedDate >= article.publishDate,
        { message: 'updatedDate must not be before publishDate', path: ['updatedDate'] },
      ),
});

/* -------------------------------------------------------------- practical */

const practical = defineCollection({
  loader: glob({
    pattern: '**/*.md',
    base: './src/content/practical',
    generateId: localizedId,
  }),
  /* No seo block: these are question-and-answer fragments grouped onto the
     practical-information page, not pages of their own. */
  schema: () =>
    z.object({
      slug: slugSchema,
      locale: localeSchema,
      title: z.string().min(1).max(90),
      question: z.string().min(1),
      answer: z.string().min(1),
      category: z.enum(PRACTICAL_CATEGORIES),
      order: z.number().int().default(0),
    }),
});

/* ---------------------------------------------------------------- reviews */

const reviews = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/reviews', generateId: flatId }),
  /* No seo block: a review is a quotation rendered inside another page. Left
     in the reviewer's own language on purpose, hence no locale either. */
  schema: () =>
    z.object({
      slug: slugSchema,
      author: z.string().min(1).max(80),
      /** ISO 3166-1 alpha-2, so country names can be localised through Intl. */
      country: z.string().regex(/^[A-Z]{2}$/, 'Use a two-letter ISO country code, e.g. "NL"'),
      date: z.coerce.date(),
      rating: z.number().int().min(1).max(5),
      tourSlug: slugSchema,
      text: z.string().min(1).max(1200),
      source: z.enum(REVIEW_SOURCES),
      /** Language the review was written in, for `lang` on the blockquote. */
      language: localeSchema.default('en'),
    }),
});

export const collections = {
  tours,
  categories,
  destinations,
  films,
  guides,
  articles,
  practical,
  reviews,
};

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
  monthListOrEmptySchema,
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

        title: z.string().min(1).max(120),
        tagline: z.string().min(1).max(160).optional(),
        category: z.enum(CATEGORIES),

        /**
         * Written to stand alone as a search snippet — it is lifted verbatim
         * into listing cards, search results and assistant answers, so it must
         * make sense with no surrounding context and no trailing ellipsis.
         */
        summary: z.string().min(120).max(200),

        /**
         * Optional because the catalogue contains add-ons measured in minutes
         * ("40 минут") and expedition programmes whose length depends on the
         * peak chosen. Anything not a whole number of days goes in
         * `durationNote`, verbatim, rather than being rounded into a lie.
         */
        durationDays: z.number().int().min(1).max(40).optional(),
        durationNights: z.number().int().min(0).max(40).optional(),
        durationNote: z.string().min(1).optional(),

        /* Pricing is filled in separately; see the publish gate at the bottom. */
        priceFrom: z.number().nonnegative().optional(),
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
          .default([]),

        groupSizeMin: z.number().int().min(1).optional(),
        groupSizeMax: z.number().int().min(1).optional(),

        /** 1–5. The source states difficulty in prose only, so the number is
            optional and `difficultyNote` carries the original wording. */
        difficulty: z.number().int().min(1).max(5).optional(),
        difficultyNote: z.string().min(1).optional(),

        seasonMonths: monthListOrEmptySchema.default([]),
        bestMonths: monthListOrEmptySchema.default([]),
        seasonNote: z.string().min(1).optional(),

        maxElevationM: z.number().int().min(0).max(9000).optional(),
        totalAscentM: z.number().int().min(0).optional(),
        totalDistanceKm: z.number().nonnegative().optional(),

        activities: z.array(z.enum(ACTIVITIES)).default([]),
        destinations: z.array(slugSchema).default([]),
        /**
         * Places the route passes through, derived from the tour's own route
         * line. Unlike `destinations` these are labels and filter values only,
         * not references to pages, so they carry no referential check.
         */
        places: z.array(slugSchema).default([]),
        startCity: z.string().min(1).optional(),
        endCity: z.string().min(1).optional(),
        /** The route line as the source states it, place by place. */
        routeNote: z.string().min(1).optional(),
        accommodation: z.array(z.enum(ACCOMMODATION)).default([]),

        itinerary: z
          .array(
            z.object({
              /** First day of the block. Source day numbers are not always
                  consecutive — some blocks cover a range. */
              day: z.number().int().min(1),
              /** The source's own label when the block covers a range, e.g.
                  "Дни 2-3-4". Rendered instead of a bare day number. */
              dayLabel: z.string().min(1).optional(),
              title: z.string().min(1),
              description: z.string().min(1),
              overnight: z.enum(ACCOMMODATION).optional(),
              /** The specific place slept at, where naming it matters. */
              overnightName: z.string().min(1).optional(),
              meals: z.array(z.enum(MEALS)).default([]),
              /** What the driving surface actually is on this day. */
              roadSurface: z.enum(ROAD_SURFACES).optional(),
              /** Plain note on the state of the road — ruts, fords, washboard. */
              roadNote: z.string().min(1).optional(),
              /** Set only when the source states one unambiguous number.
                  Ranges such as "10-12 km" stay verbatim in `notes`. */
              distanceKm: z.number().nonnegative().optional(),
              drivingHours: z.number().nonnegative().optional(),
              hikingHours: z.number().nonnegative().optional(),
              elevationM: z.number().int().min(0).max(9000).optional(),
              /** Verbatim altitude, ascent and distance lines from the source,
                  kept because the ranges they contain are the real figures. */
              notes: z.array(z.string().min(1)).default([]),
            }),
          )
          .default([]),

        included: z.array(z.string().min(1)).default([]),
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
        /** Vehicles used on this programme, named. */
        vehicles: z.array(z.string().min(1)).default([]),
        gallery: gallerySchema(context).default([]),
        heroImage: context.image().optional(),
        featured: z.boolean().default(false),
        order: z.number().int().default(0),

        /**
         * Keeps an unfinished tour out of every listing. Migrated tours land
         * here with no price, so they are all drafts until pricing is added.
         */
        draft: z.boolean().default(false),

        /**
         * The figures in `priceFrom`, `priceTiers` and `departures` are
         * modelled placeholders awaiting confirmation, not quoted prices.
         * A tour carrying this cannot be published — see the gate below — so a
         * placeholder cannot reach a customer by accident.
         */
        priceProvisional: z.boolean().default(false),

        /** Provenance: the page this entry was migrated from. */
        sourceUrl: z.string().url().optional(),

        faq: z
          .array(z.object({ question: z.string().min(1), answer: z.string().min(1) }))
          .default([]),

        seo: seoSchema,
      })
      /* Cross-field rules. Each is a mistake we would otherwise only notice by
         reading the rendered page. */
      .refine(
        (tour) =>
          tour.groupSizeMin === undefined ||
          tour.groupSizeMax === undefined ||
          tour.groupSizeMax >= tour.groupSizeMin,
        { message: 'groupSizeMax must be at least groupSizeMin', path: ['groupSizeMax'] },
      )
      .refine(
        (tour) =>
          tour.itinerary.every(
            (day, index) => index === 0 || day.day >= (tour.itinerary[index - 1]?.day ?? 0),
          ),
        { message: 'itinerary days must not go backwards', path: ['itinerary'] },
      )
      .refine(
        (tour) =>
          tour.durationDays === undefined ||
          tour.itinerary.every((day) => day.day <= tour.durationDays!),
        { message: 'an itinerary day number exceeds durationDays', path: ['itinerary'] },
      )
      .refine((tour) => tour.bestMonths.every((month) => tour.seasonMonths.includes(month)), {
        message: 'every bestMonths value must also appear in seasonMonths',
        path: ['bestMonths'],
      })
      .refine(
        (tour) =>
          tour.accommodation.length === 0 ||
          tour.itinerary.every(
            (day) => day.overnight === undefined || tour.accommodation.includes(day.overnight),
          ),
        {
          message: 'every itinerary overnight must be listed in accommodation',
          path: ['accommodation'],
        },
      )
      .refine(
        (tour) => {
          const stated = tour.itinerary
            .map((day) => day.elevationM)
            .filter((value): value is number => value !== undefined);
          return (
            tour.maxElevationM === undefined ||
            stated.length === 0 ||
            Math.max(...stated) <= tour.maxElevationM
          );
        },
        {
          message: 'maxElevationM must be at least the highest itinerary elevationM',
          path: ['maxElevationM'],
        },
      )
      /**
       * The publish gate. A tour without a price must never reach a listing, so
       * it has to be marked draft; conversely, clearing the draft flag without
       * adding pricing fails the build rather than shipping a blank price.
       */
      .refine(
        (tour) => tour.draft || (tour.priceFrom !== undefined && tour.priceTiers.length > 0),
        {
          message:
            'A published tour needs priceFrom and at least one price tier. Set draft: true until pricing is filled in.',
          path: ['priceFrom'],
        },
      )
      /**
       * Provisional pricing must never reach a customer. These figures are
       * modelled from published market rates, not quoted, so clearing `draft`
       * while `priceProvisional` is still set fails the build — the only
       * reliable way to stop a placeholder being read as a quote.
       */
      .refine((tour) => tour.draft || !tour.priceProvisional, {
        message:
          'priceProvisional is still true — these figures are modelled placeholders, not quoted prices. Confirm them with the office and set priceProvisional: false before publishing.',
        path: ['priceProvisional'],
      }),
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
      /** Category-level questions, distinct from any single tour's FAQ. */
      faq: z
        .array(z.object({ question: z.string().min(1), answer: z.string().min(1) }))
        .default([]),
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

        /**
         * Where the numbers on this page came from. At least two independent
         * sources are required so any figure can be re-verified later — this
         * is the whole reason the page can claim to be factual rather than
         * marketing. Our own site does not count as a source.
         */
        sources: z
          .array(
            z.object({
              label: z.string().min(1),
              url: z.string().url(),
              /** What this source was used to confirm. */
              confirms: z.string().min(1).optional(),
              retrieved: z.coerce.date().optional(),
            }),
          )
          .min(2, 'Every destination needs at least two independent sources'),

        /**
         * Things we know because we have been guiding here, attributed to the
         * guide who knows them. This is the part no desk-written page can
         * copy, so it is a first-class field rather than a line of prose.
         */
        firstHand: z
          .array(z.object({ note: z.string().min(1), guide: slugSchema.optional() }))
          .default([]),

        /**
         * One honest drawback, required. Every destination has one — the road,
         * the altitude, the cold, the August crowds, the lake that runs low —
         * and a page without it is an advert.
         */
        caveat: z.string().min(1),

        /** What there is to do, and what you can sleep in. */
        activities: z.array(z.enum(ACTIVITIES)).default([]),
        sleeping: z.array(z.enum(ACCOMMODATION)).default([]),
        /** Free text where "nothing" is the honest answer. */
        sleepingNote: z.string().min(1).optional(),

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

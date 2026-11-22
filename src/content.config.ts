import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

import {
  ACCOMMODATION,
  ACTIVITIES,
  ARTICLE_CATEGORIES,
  CATEGORIES,
  FAQ_GROUPS,
  FAQ_TOPICS,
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

const TOUR_PRICE_GROUP_SIZES = [1, 2, 4, 8, 12] as const;

/* ------------------------------------------------------------------ tours */

const tours = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/tours', generateId: localizedId }),
  schema: (context) =>
    z
      .object({
        slug: slugSchema,
        locale: localeSchema,
        /** Shared identity when translated URL slugs differ; defaults to slug. */
        translationKey: slugSchema.optional(),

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

        /* Pricing verification is separate from editorial permission. */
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
              .refine((tier) => tier.minPeople === tier.maxPeople, {
                message: 'price tiers must use one exact group size',
                path: ['maxPeople'],
              })
              .refine(
                (tier) => TOUR_PRICE_GROUP_SIZES.some((size) => size === tier.minPeople),
                {
                  message: 'group size must be 1, 2, 4, 8, or 12 people',
                  path: ['minPeople'],
                },
              ),
          )
          .refine(
            (tiers) =>
              tiers.length === 0 ||
              (tiers.length === TOUR_PRICE_GROUP_SIZES.length &&
                TOUR_PRICE_GROUP_SIZES.every(
                  (size, index) => tiers[index]?.minPeople === size,
                )),
            {
              message: 'price tiers must list 1, 2, 4, 8, and 12 people in that order',
            },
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
                priceFrom: z.number().nonnegative().optional(),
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
         * Explicit permission to publish after editorial review. Defaults closed.
         * A complete record, price, or translation does not constitute approval.
         */
        draft: z.boolean().default(true),

        /** Explicit approval of the complete price set; defaults to provisional. */
        priceProvisional: z.boolean().default(true),
        /** Explicit office confirmation of departure dates and availability, independent of prices. */
        departuresVerified: z.boolean().default(false),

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
      /** Shared identity when translated URL slugs differ; defaults to slug. */
      translationKey: slugSchema.optional(),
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
    // Only locale/slug records are live; nested import folders are source material.
    pattern: '*/*.md',
    base: './src/content/destinations',
    generateId: localizedId,
  }),
  schema: (context) =>
    z
      .object({
        slug: slugSchema,
        locale: localeSchema,
        /** Shared identity when translated URL slugs differ; defaults to slug. */
        translationKey: slugSchema.optional(),
        name: z.string().min(1).max(60),

        /**
         * Every other spelling of this place a reader might arrive with.
         *
         * Kyrgyz place names reach English through Russian, through the Kyrgyz
         * Latin conventions and through the Cyrillic directly, so one lake has
         * four plausible spellings and nobody agrees which is right. We pick one,
         * use it everywhere, and list the rest here — which does three jobs:
         * it feeds `alternateName` in the Place JSON-LD so the entity resolves
         * whichever spelling a search or an assistant holds, it builds the
         * glossary, and it gives the build audit the list of variants that must
         * NOT appear in prose. Consistency is only enforceable once the
         * alternatives are written down.
         *
         * Include the Cyrillic and Kyrgyz forms — they are how the name is
         * written on the road signs.
         */
        altNames: z.array(z.string().min(1).max(60)).default([]),
        region: z.enum(REGIONS),
        additionalRegions: z.array(z.enum(REGIONS)).default([]),
        // Broad areas and unverified facts must not require invented numbers.
        elevationM: z.number().int().min(0).max(9000).optional(),
        elevationNote: z.string().min(1).optional(),
        coordinates: coordinatesSchema.optional(),
        coordinateNote: z.string().min(1).optional(),

        accessDifficulty: z.number().int().min(1).max(5).optional(),
        requiresPermit: z.boolean().optional(),
        permitNote: z.string().min(1).optional(),

        seasonOpen: monthSchema.optional(),
        seasonClose: monthSchema.optional(),
        bestMonths: monthListOrEmptySchema,

        intro: z.string().min(1).max(200),
        longDescription: z.string().min(1),

        gettingThere: z
          .array(
            z.object({
              from: z.string().min(1),
              hours: z.number().positive().optional(),
              roadSurface: z.enum(ROAD_SURFACES).optional(),
              vehicle: z.enum(VEHICLES).optional(),
              note: z.string().min(1).optional(),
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
        heroImage: context.image().optional(),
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
  loader: glob({ pattern: '**/*.md', base: './src/content/films', generateId: localizedId }),
  schema: ({ image }) =>
    z
      .object({
        slug: slugSchema,
        locale: localeSchema,
        translationKey: slugSchema.optional(),
        title: z.string().min(1).max(80),
        year: yearSchema,
        description: z.string().min(1).max(300),

        /**
         * A tape is catalogued long before it is on the web.
         *
         * `catalogued` is the honest state for a reel we hold and have logged
         * but not yet transferred: the record is real, the footage is not
         * online, and the page says so. `published` requires the full media
         * set, and the build refuses it without one — see the media check in
         * `src/lib/content.ts`, which also confirms the files exist on disk.
         */
        status: z.enum(['catalogued', 'published']).default('catalogued'),

        /* -- The tape log -------------------------------------------------
           Everything here is about the physical reel rather than the web
           version. docs/archive-guide.md is the procedure; this is where its
           output lands. A tape with no log is a tape nobody can publish. */

        /** Shelf reference for the physical tape. */
        tapeRef: z.string().min(1).optional(),
        /** Who held the camera. Often a client, which is why consent matters. */
        shotBy: z.string().min(1).optional(),
        /** Capture date, where the tape or the log records one. */
        shotOn: z.coerce.date().optional(),
        /** Where it was shot, in words. */
        location: z.string().min(1).optional(),

        /**
         * Consent to publish.
         *
         * Much of this footage was shot by clients and shows clients. Nothing
         * identifiable goes online without permission, and `published` requires
         * this to be resolved — either permission given, or nobody in the frame
         * is identifiable.
         */
        consent: z
          .object({
            status: z.enum(['granted', 'not-required', 'pending', 'refused']),
            /** Who gave it, or why it is not required. */
            note: z.string().min(1).optional(),
            obtainedOn: z.coerce.date().optional(),
          })
          .default({ status: 'pending' }),

        /* -- The web versions --------------------------------------------- */

        /**
         * Both encodings, because one format is not a fallback strategy.
         * Produced by `pnpm films:encode` from the preservation master; never
         * hand-made, never a YouTube embed.
         */
        videoSrc: z
          .object({
            mp4: z.string().min(1),
            webm: z.string().min(1),
          })
          .optional(),
        posterImage: image().optional(),
        durationSeconds: z.number().int().positive().optional(),

        /**
         * Captions and a transcript. The transcript is the indexable content —
         * it is how a search engine and an assistant know what is in a file
         * that is otherwise opaque to both — so a published film cannot ship
         * without one.
         */
        captionsVtt: z.string().min(1).optional(),
        transcript: z.string().min(1).optional(),

        people: z.array(slugSchema).default([]),
        destinations: z.array(slugSchema).default([]),

        /**
         * Archive stills pulled from this tape, each optionally paired with a
         * modern photograph of the same place. The pairing is the point: a
         * valley in 1998 beside the same valley now.
         */
        stills: z
          .array(
            z.object({
              src: image(),
              alt: z.string().min(1),
              caption: z.string().min(1),
              /** Timecode into the tape, where the still came from a frame. */
              timecode: z
                .string()
                .regex(/^\d{1,2}:\d{2}(:\d{2})?$/, 'Use m:ss or h:mm:ss')
                .optional(),
              /** The modern counterpart, for a then-and-now pairing. */
              nowImage: image().optional(),
              nowYear: yearSchema.optional(),
              nowAlt: z.string().min(1).optional(),
            }),
          )
          .default([]),

        /** Drives ArchiveFrame's format tab, hence a closed set plus a year. */
        sourceFormat: z.object({
          medium: z.enum(FILM_MEDIA),
          year: yearSchema,
        }),
        restoredDate: z.coerce.date().optional(),
        seo: seoSchema,
      })
      /* A published film needs every part of the media set. Half a player is
         worse than a record that says the tape is not transferred yet. */
      .refine(
        (film) =>
          film.status !== 'published' ||
          (film.videoSrc !== undefined &&
            film.posterImage !== undefined &&
            film.durationSeconds !== undefined &&
            film.captionsVtt !== undefined &&
            film.transcript !== undefined),
        {
          message:
            'A published film needs videoSrc, posterImage, durationSeconds, captionsVtt and a transcript. Leave status as "catalogued" until the tape has been transferred.',
          path: ['status'],
        },
      )
      /* Nothing identifiable goes online without permission. */
      .refine(
        (film) =>
          film.status !== 'published' ||
          film.consent.status === 'granted' ||
          film.consent.status === 'not-required',
        {
          message:
            'This film cannot be published until consent is granted or recorded as not required. See docs/archive-guide.md.',
          path: ['consent'],
        },
      )
      .refine((film) => film.stills.every((still) => !still.nowImage || still.nowYear), {
        message: 'a then-and-now pairing needs nowYear so the interval can be stated',
        path: ['stills'],
      }),
});

/* ----------------------------------------------------------------- guides */

const guides = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/guides', generateId: localizedId }),
  schema: ({ image }) =>
    z
      .object({
        slug: slugSchema,
        locale: localeSchema,
        translationKey: slugSchema.optional(),
        name: z.string().min(1).max(60),
        role: z.string().min(1).max(80),
        /**
         * Named exactly as the awarding body writes them, because the
         * difference between carnets is the whole point of listing one. IFMGA
         * and UIMLA are not interchangeable: one covers glaciated and technical
         * ground, the other does not.
         */
        certifications: z
          .array(
            z.object({
              name: z.string().min(1),
              /** Awarding body, so a reader can check it. */
              body: z.string().min(1).optional(),
              since: yearSchema.optional(),
              url: z.string().url().optional(),
            }),
          )
          .default([]),
        yearsActive: z.object({
          from: yearSchema,
          /** Omitted while still guiding. */
          to: yearSchema.optional(),
        }),
        bio: z.string().min(1),
        languages: z.array(z.string().min(1)).min(1),

        /** Ranges this guide works in, as they are named on a map. */
        ranges: z.array(z.string().min(1)).default([]),
        /** Summits climbed, with the altitude, because that is the fact. */
        peaks: z
          .array(
            z.object({
              name: z.string().min(1),
              elevationM: z.number().int().min(0).max(9000).optional(),
              /** Country or range, where the name alone is ambiguous. */
              where: z.string().min(1).optional(),
              /** One line on what the ascent was, if it is worth saying. */
              note: z.string().min(1).optional(),
            }),
          )
          .default([]),
        /** Clubs, federations and associations, for the About page. */
        memberships: z.array(z.string().min(1)).default([]),
        /** Where this guide is based, in words. */
        basedIn: z.string().min(1).optional(),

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
        /** Shared identity when translated URL slugs differ; defaults to slug. */
        translationKey: slugSchema.optional(),
        /** Explicit editorial permission; file presence does not approve publication. */
        draft: z.boolean().default(true),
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
  schema: () =>
    z
      .object({
        slug: slugSchema,
        locale: localeSchema,
        /** Shared identity when translated URL slugs differ; defaults to slug. */
        translationKey: slugSchema.optional(),
        /** Explicit editorial permission; file presence does not approve publication. */
        draft: z.boolean().default(true),
        title: z.string().min(1).max(90),

        /** The question as somebody would actually type it. */
        question: z.string().min(1).max(200),

        /**
         * The answer, and the most important field on the page.
         *
         * It has to stand on its own: lifted out of here with no surrounding
         * page it should still answer the question completely. That is what a
         * search snippet shows and what an assistant quotes, and it is why the
         * first sentence must answer rather than introduce.
         *
         * Long enough to be a real answer, short enough to be extractable.
         */
        answer: z
          .string()
          .min(120, 'too short to answer anything on its own')
          .max(600, 'too long to be extracted as a single answer — put the detail in the body'),

        /** Grouping on the practical hub. */
        category: z.enum(PRACTICAL_CATEGORIES),
        /** Grouping on the FAQ page, which is organised by when you need it. */
        faqGroup: z.enum(FAQ_GROUPS),

        /**
         * Shorter questions that belong to this subject but do not need a page.
         * They appear on the FAQ and in the page's own FAQ block, and they are
         * what the FAQPage JSON-LD is built from along with the main answer.
         */
        moreQuestions: z
          .array(
            z.object({
              question: z.string().min(1).max(200),
              answer: z.string().min(60).max(600),
              faqGroup: z.enum(FAQ_GROUPS).optional(),
            }),
          )
          .default([]),

        /* Article JSON-LD needs all three, and a reader deserves to know who
         wrote it and when it was last checked. */
        author: slugSchema.optional(),
        /** Keep a named byline when the author is not in the guide roster. */
        authorName: z.string().min(1).max(80).optional(),
        publishDate: z.coerce.date(),
        updatedDate: z.coerce.date().optional(),

        /**
         * Which kinds of programme this is relevant to, so the cross-link between
         * a tour and its practical reading is derived rather than hand-kept.
         * `alwaysRelevant` covers the ones that apply to every trip.
         */
        relatedCategories: z.array(z.enum(CATEGORIES)).default([]),
        relatedTours: z.array(slugSchema).default([]),
        alwaysRelevant: z.boolean().default(false),

        order: z.number().int().default(0),
        seo: seoSchema,
      })
      .refine((entry) => Boolean(entry.author || entry.authorName), {
        message: 'author or authorName is required',
        path: ['author'],
      }),
});

/* ------------------------------------------------------------------ faqs */

// FAQ approval is independent of the retained, unpublished practical articles.
const faqs = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/faqs', generateId: localizedId }),
  schema: z.object({
    slug: z.enum(FAQ_TOPICS),
    locale: localeSchema,
    draft: z.boolean().default(true),
    reviewedDate: z.coerce.date(),
    questions: z
      .array(
        z.object({
          id: slugSchema,
          question: z.string().min(10).max(200),
          answer: z.string().min(100).max(900),
          links: z
            .array(
              z.object({
                label: z.string().min(1).max(100),
                href: z.string().regex(/^\/(?!\/)[^?#]*\/(?:#[a-z0-9-]+)?$/),
              }),
            )
            .default([]),
          sources: z
            .array(
              z.object({
                label: z.string().min(1).max(100),
                url: z.string().url().startsWith('https://'),
              }),
            )
            .default([]),
        }),
      )
      .min(1),
  }),
});

/* ------------------------------------------------------------- guesthouse */

/**
 * The Tamga house. One entry per locale.
 *
 * A collection rather than page copy because it is a product: it has rooms, a
 * season, a location and a price basis, and every one of those is a fact that
 * belongs under the same validation as a tour. No competitor in this market
 * owns their accommodation, so it is not a footnote on the About page.
 */
const guesthouse = defineCollection({
  loader: glob({
    pattern: '**/*.md',
    base: './src/content/guesthouse',
    generateId: localizedId,
  }),
  schema: (context) =>
    z
      .object({
        slug: slugSchema,
        locale: localeSchema,
        /** Shared identity when translated URL slugs differ; defaults to slug. */
        translationKey: slugSchema.optional(),
        name: z.string().min(1).max(80),
        /** The place it stands in, as a destination slug, so the two link up. */
        destination: slugSchema,
        coordinates: coordinatesSchema,
        elevationM: z.number().int().min(0).max(9000),

        intro: z.string().min(1).max(200),

        /** Guide slug of whoever designed or built it. */
        designedBy: slugSchema.optional(),
        builtYear: yearSchema.optional(),

        rooms: z
          .array(
            z.object({
              name: z.string().min(1),
              sleeps: z.number().int().min(1).max(12),
              /** How many rooms of this kind there are. */
              count: z.number().int().min(1).default(1),
              beds: z.string().min(1).optional(),
              ensuite: z.boolean().default(false),
              note: z.string().min(1).optional(),
            }),
          )
          .min(1),

        facilities: z.array(z.string().min(1)).default([]),
        meals: z.array(z.enum(MEALS)).default([]),
        mealsNote: z.string().min(1).optional(),

        /** What is within reach, with how long it takes to get there. */
        nearby: z
          .array(
            z.object({
              name: z.string().min(1),
              /** Destination slug where one exists, so the card can link. */
              destination: slugSchema.optional(),
              minutes: z.number().int().min(0).optional(),
              note: z.string().min(1).optional(),
            }),
          )
          .default([]),

        seasonOpen: monthSchema,
        seasonClose: monthSchema,

        /** Standalone booking, separate from any tour. */
        standalone: z.boolean().default(true),
        priceNote: z.string().min(1).optional(),

        /** The one honest drawback, same rule as a destination page. */
        caveat: z.string().min(1),

        gallery: gallerySchema(context).default([]),
        heroImage: context.image(),
        seo: seoSchema,
      })
      .refine((house) => house.rooms.length > 0, {
        message: 'a guesthouse needs at least one room',
        path: ['rooms'],
      }),
});

/* ---------------------------------------------------------------- company */

/**
 * Registered company details, licences and memberships. One entry, no locale —
 * a registration number is the same in every language.
 *
 * Legal/contact fields are optional; public chrome requires tradingName.
 * The About details block renders only the confirmed fields that are filled in.
 * An invented registration number on a real trading company is a fabricated
 * business record, so the schema is built to let the block ship empty and be
 * completed later rather than to invite a placeholder.
 */
const company = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/company', generateId: flatId }),
  schema: () =>
    z.object({
      slug: slugSchema,

      /* -- Identity ------------------------------------------------------ */
      /** Registered legal name, which is not the trading name. */
      legalName: z.string().min(1).optional(),
      tradingName: z.string().min(1).optional(),
      /** Approved founder guide slugs only; an empty list emits no founder claim. */
      founders: z.array(slugSchema).default([]),
      registrationNumber: z.string().min(1).optional(),
      registeredIn: z.string().min(1).optional(),
      vatNumber: z.string().min(1).optional(),

      /* -- How to reach us ----------------------------------------------- */
      /**
       * Every channel is optional and every block on the contact page renders
       * only when its value is real. A wrong phone number sends real enquiries
       * nowhere, and an invented address in LocalBusiness JSON-LD is a
       * fabricated business record that search engines index — so the schema is
       * built to ship empty and be completed later, not to invite a placeholder.
       */
      phone: z
        .string()
        .regex(/^\+[0-9 ]{7,20}$/, 'Use full international format, e.g. +996 700 123 456')
        .optional(),
      phoneNote: z.string().min(1).optional(),
      email: z.string().email().optional(),
      /** Digits only, no plus and no spaces — this goes into a wa.me URL. */
      whatsapp: z
        .string()
        .regex(/^[0-9]{8,15}$/, 'Digits only, country code first, no + and no spaces')
        .optional(),
      /**
       * Every profile of ours elsewhere: social accounts, and the review
       * profiles on TripAdvisor or Google. This is what lets a search engine
       * connect them to us rather than treating each as a separate business.
       */
      sameAs: z.array(z.string().url()).default([]),

      /** Username without the @ — this goes into a t.me URL. */
      telegram: z
        .string()
        .regex(/^[A-Za-z][A-Za-z0-9_]{4,31}$/, 'Telegram username without the @')
        .optional(),

      /* -- Where we are --------------------------------------------------- */
      address: z.array(z.string().min(1)).default([]),
      addressLocality: z.string().min(1).optional(),
      addressRegion: z.string().min(1).optional(),
      postalCode: z.string().min(1).optional(),
      coordinates: coordinatesSchema.optional(),

      /** A second address for the guesthouse, which is not the office. */
      guesthouse: z
        .object({
          label: z.string().min(1),
          address: z.array(z.string().min(1)).default([]),
          coordinates: coordinatesSchema.optional(),
        })
        .optional(),

      /* -- When we are there ---------------------------------------------- */
      /**
       * Opening hours in Kyrgyzstan time. `utcOffset` is stated separately
       * because a visitor in Amsterdam needs to know that "09:00" is six hours
       * before their own morning, and Kyrgyzstan does not observe daylight
       * saving so the offset is constant.
       */
      openingHours: z
        .array(
          z.object({
            days: z.array(z.enum(['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'])).min(1),
            opens: z.string().regex(/^\d{2}:\d{2}$/),
            closes: z.string().regex(/^\d{2}:\d{2}$/),
          }),
        )
        .default([]),
      timeZone: z.string().min(1).default('Asia/Bishkek'),
      utcOffset: z.string().min(1).default('UTC+6'),

      /* -- What we promise ------------------------------------------------ */
      /** Guide slug of the person who actually answers enquiries. */
      respondingGuide: slugSchema.optional(),
      /** Hours, not days: the promise on the page is built from this number. */
      responseHours: z.number().int().min(1).max(168).default(24),
      /** Languages an enquiry can be written in and answered in. */
      replyLanguages: z.array(z.string().min(1)).default([]),

      /* -- Paperwork ------------------------------------------------------ */
      licences: z
        .array(
          z.object({
            name: z.string().min(1),
            body: z.string().min(1).optional(),
            number: z.string().min(1).optional(),
            since: yearSchema.optional(),
          }),
        )
        .default([]),
      memberships: z
        .array(
          z.object({
            name: z.string().min(1),
            body: z.string().min(1).optional(),
            since: yearSchema.optional(),
            url: z.string().url().optional(),
          }),
        )
        .default([]),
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

/* --------------------------------------------------------------- compare */

/**
 * Decision pages: "X or Y", "is Kyrgyzstan right for this", "when to go".
 *
 * These exist because a visitor deciding between two things is further from
 * booking than one reading a tour page, and because an answer engine looking
 * for a comparison will not quote a brochure. The schema enforces the part
 * that makes them worth reading:
 *
 * - `verdict` is a standalone answer. It must resolve the question, not
 *   restate it, and it must survive being lifted out of the page.
 * - `options` must contain at least two, and each must carry `notFor` — who
 *   should choose the other thing. A comparison with no downside on either
 *   side is an advertisement.
 * - `recommendAgainst` is required and must be non-trivial. It is where the
 *   page says plainly when the answer is "not us" or "not this". Nothing
 *   enforces that it is honest; making it required at least makes skipping it
 *   impossible.
 * - `lastChecked` dates the facts, because seasons and prices move.
 */
const compare = defineCollection({
  loader: glob({
    pattern: '**/*.md',
    base: './src/content/compare',
    generateId: localizedId,
  }),
  schema: () =>
    z
      .object({
        slug: slugSchema,
        locale: localeSchema,
        /** Shared identity when translated URL slugs differ; defaults to slug. */
        translationKey: slugSchema.optional(),
        title: z.string().min(1).max(90),

        /** The question as somebody would type it into a search box. */
        question: z.string().min(1).max(200),

        /** The answer, complete, extractable, and first on the page. */
        verdict: z
          .string()
          .min(120, 'too short to settle anything')
          .max(700, 'too long to be quoted as one answer — move the detail into the body'),

        /** The things being compared. At least two, or it is not a comparison. */
        options: z
          .array(
            z.object({
              name: z.string().min(1).max(80),
              /** One line: what this option actually is. */
              summary: z.string().min(20).max(300),
              bestFor: z.array(z.string().min(3).max(160)).min(1),
              /** Required. Who should not choose this. */
              notFor: z.array(z.string().min(3).max(160)).min(1),
              /** Checkable figures: months, altitude, hours, cost band. */
              facts: z
                .array(
                  z.object({
                    label: z.string().min(1).max(40),
                    value: z.string().min(1).max(120),
                  }),
                )
                .default([]),
              /** Where to read more, if we have a page for it. */
              href: z.string().startsWith('/').optional(),
            }),
          )
          .min(2, 'a comparison needs at least two options'),

        /**
         * When the honest answer is "not this" or "not us". Required.
         */
        recommendAgainst: z
          .string()
          .min(80, 'name a real case where the answer is no — one clause is not an answer')
          /* Generous, deliberately. This is the field the page exists for, and a
           cap tight enough to force a summary would produce the hedged
           one-liner it is here to prevent. */
          .max(900),

        /** Short related questions, rendered as an FAQ block and as FAQPage. */
        moreQuestions: z
          .array(
            z.object({
              question: z.string().min(1).max(200),
              answer: z.string().min(60).max(600),
            }),
          )
          .default([]),

        author: slugSchema.optional(),
        /** Keep a named byline when the author is not in the guide roster. */
        authorName: z.string().min(1).max(80).optional(),
        publishDate: z.coerce.date(),
        updatedDate: z.coerce.date().optional(),
        /** When the figures on this page were last verified against a source. */
        lastChecked: z.coerce.date(),

        relatedDestinations: z.array(slugSchema).default([]),
        relatedCategories: z.array(z.enum(CATEGORIES)).default([]),
        relatedPractical: z.array(slugSchema).default([]),

        order: z.number().int().default(0),
        seo: seoSchema,
      })
      .refine((entry) => Boolean(entry.author || entry.authorName), {
        message: 'author or authorName is required',
        path: ['author'],
      }),
});

export const collections = {
  tours,
  categories,
  destinations,
  guesthouse,
  company,
  films,
  guides,
  articles,
  practical,
  faqs,
  compare,
  reviews,
};

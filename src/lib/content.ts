import { getCollection, type CollectionEntry } from 'astro:content';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { locales as uiLocales, type Locale } from '../i18n';
import { localizePath } from '../i18n/routing';
import {
  CONTENT_LOCALES,
  type Category,
  type ContentLocale,
  type Region,
} from '../content/_schemas';

/**
 * Typed access to the content collections.
 *
 * Everything goes through `load()`, which reads every collection once per build
 * and runs the integrity checks below before handing anything back. Zod can only
 * see one entry at a time, so the rules that span entries — a tour pointing at a
 * destination that does not exist, a translation missing in one locale — have to
 * live here. They throw, which fails the build, which is the point.
 */

export type TourEntry = CollectionEntry<'tours'>;
export type CategoryEntry = CollectionEntry<'categories'>;
export type DestinationEntry = CollectionEntry<'destinations'>;
export type FilmEntry = CollectionEntry<'films'>;
export type GuideEntry = CollectionEntry<'guides'>;
export type ArticleEntry = CollectionEntry<'articles'>;
export type PracticalEntry = CollectionEntry<'practical'>;
export type CompareEntry = CollectionEntry<'compare'>;
export type ReviewEntry = CollectionEntry<'reviews'>;
export type GuesthouseEntry = CollectionEntry<'guesthouse'>;
export type CompanyEntry = CollectionEntry<'company'>;

export type Departure = TourEntry['data']['departures'][number];

/**
 * One gallery photograph, as the schema validated it. Taken from the
 * destination collection because both collections share `gallerySchema`, so
 * this is the same record either way.
 */
export type GalleryImage = DestinationEntry['data']['gallery'][number];

/** A departure with the tour it belongs to, which is how they are always shown. */
export interface UpcomingDeparture {
  tour: TourEntry;
  departure: Departure;
}

interface ContentStore {
  tours: TourEntry[];
  categories: CategoryEntry[];
  destinations: DestinationEntry[];
  films: FilmEntry[];
  guides: GuideEntry[];
  articles: ArticleEntry[];
  practical: PracticalEntry[];
  compare: CompareEntry[];
  reviews: ReviewEntry[];
  guesthouse: GuesthouseEntry[];
  company: CompanyEntry[];
}

/* ------------------------------------------------------------ integrity */

/**
 * The content config duplicates the locale list rather than importing it from
 * src/i18n, so that it stays loadable on its own. This is the guard that stops
 * the two drifting.
 */
function assertLocalesInSync(): void {
  const ui = [...uiLocales].sort().join(',');
  const content = [...CONTENT_LOCALES].sort().join(',');
  if (ui !== content) {
    throw new Error(
      `content: locale lists have drifted — src/i18n has [${ui}] but ` +
        `src/content/_schemas.ts has [${content}]. Make them match.`,
    );
  }
}

function assertReferentialIntegrity(store: ContentStore): void {
  const problems: string[] = [];

  const guideSlugs = new Set(store.guides.map((guide) => guide.data.slug));
  const tourSlugs = new Set(store.tours.map((tour) => tour.data.slug));
  const destinationSlugs = new Set(store.destinations.map((place) => place.data.slug));

  /** Slugs that exist in a specific locale, for the localised collections. */
  const inLocale = <T extends { data: { slug: string; locale: ContentLocale } }>(
    entries: T[],
  ) => {
    const map = new Map<string, Set<string>>();
    for (const entry of entries) {
      const set = map.get(entry.data.locale) ?? new Set<string>();
      set.add(entry.data.slug);
      map.set(entry.data.locale, set);
    }
    return map;
  };

  const destinationsByLocale = inLocale(store.destinations);
  const categoriesByLocale = inLocale(store.categories);

  for (const tour of store.tours) {
    const where = `tours/${tour.data.locale}/${tour.data.slug}`;

    if (!categoriesByLocale.get(tour.data.locale)?.has(tour.data.category)) {
      problems.push(`${where}: category "${tour.data.category}" has no entry in this locale`);
    }
    for (const slug of tour.data.destinations) {
      if (!destinationsByLocale.get(tour.data.locale)?.has(slug)) {
        problems.push(`${where}: destination "${slug}" has no entry in this locale`);
      }
    }
    for (const slug of tour.data.guides) {
      if (!guideSlugs.has(slug)) problems.push(`${where}: guide "${slug}" does not exist`);
    }
    for (const image of tour.data.gallery) {
      if (image.tourSlug && !tourSlugs.has(image.tourSlug)) {
        problems.push(`${where}: gallery tourSlug "${image.tourSlug}" does not exist`);
      }
    }
  }

  for (const place of store.destinations) {
    const where = `destinations/${place.data.locale}/${place.data.slug}`;
    for (const slug of place.data.nearbyDestinations) {
      if (!destinationsByLocale.get(place.data.locale)?.has(slug)) {
        problems.push(`${where}: nearbyDestination "${slug}" has no entry in this locale`);
      }
    }
  }

  for (const article of store.articles) {
    if (!guideSlugs.has(article.data.author)) {
      problems.push(
        `articles/${article.data.locale}/${article.data.slug}: author "${article.data.author}" is not a guide`,
      );
    }
  }

  /* A decision page links outward more than any other kind, and a comparison
     that points at a destination we do not have a page for is worse than one
     that points nowhere. */
  for (const entry of store.compare) {
    const where = `compare/${entry.data.locale}/${entry.data.slug}`;
    if (!guideSlugs.has(entry.data.author)) {
      problems.push(`${where}: author "${entry.data.author}" is not a guide`);
    }
    for (const slug of entry.data.relatedDestinations) {
      if (!destinationSlugs.has(slug)) {
        problems.push(`${where}: relatedDestination "${slug}" does not exist`);
      }
    }
    const practicalSlugs = new Set(
      store.practical
        .filter((item) => item.data.locale === entry.data.locale)
        .map((item) => item.data.slug),
    );
    for (const slug of entry.data.relatedPractical) {
      if (!practicalSlugs.has(slug)) {
        problems.push(`${where}: relatedPractical "${slug}" has no entry in this locale`);
      }
    }
  }

  for (const film of store.films) {
    const filmWhere = `films/${film.data.slug}`;
    for (const slug of film.data.people) {
      if (!guideSlugs.has(slug)) problems.push(`${filmWhere}: person "${slug}" is not a guide`);
    }
    for (const slug of film.data.destinations) {
      if (!destinationSlugs.has(slug)) {
        problems.push(`${filmWhere}: destination "${slug}" does not exist`);
      }
    }

    /*
     * A <video> pointing at a file that is not there is a broken player on a
     * live page, and nothing in the type system can see it: these are public
     * paths, not imported assets. So check the disk.
     *
     * This caught two films shipping src attributes for .mp4 and .webm files
     * that had never been encoded.
     */
    if (film.data.status === 'published') {
      const media = [
        film.data.videoSrc?.mp4,
        film.data.videoSrc?.webm,
        film.data.captionsVtt,
      ].filter((path): path is string => typeof path === 'string');

      for (const path of media) {
        if (!path.startsWith('/')) {
          problems.push(
            `${filmWhere}: media path "${path}" must be site-absolute, starting with /`,
          );
          continue;
        }
        if (!existsSync(join(process.cwd(), 'public', path))) {
          problems.push(
            `${filmWhere}: "${path}" is referenced but not in public/. Run pnpm films:encode, or set status: catalogued until the tape is transferred.`,
          );
        }
      }
    }
  }

  for (const house of store.guesthouse) {
    const where = `guesthouse/${house.data.locale}/${house.data.slug}`;
    if (!destinationsByLocale.get(house.data.locale)?.has(house.data.destination)) {
      problems.push(
        `${where}: destination "${house.data.destination}" has no entry in this locale`,
      );
    }
    if (house.data.designedBy && !guideSlugs.has(house.data.designedBy)) {
      problems.push(`${where}: designedBy "${house.data.designedBy}" is not a guide`);
    }
    for (const place of house.data.nearby) {
      if (
        place.destination &&
        !destinationsByLocale.get(house.data.locale)?.has(place.destination)
      ) {
        problems.push(`${where}: nearby "${place.destination}" has no entry in this locale`);
      }
    }
  }

  for (const review of store.reviews) {
    if (!tourSlugs.has(review.data.tourSlug)) {
      problems.push(
        `reviews/${review.data.slug}: tourSlug "${review.data.tourSlug}" does not exist`,
      );
    }
  }

  if (problems.length > 0) {
    throw new Error(
      `content: ${problems.length} broken reference(s).\n  ${problems.join('\n  ')}`,
    );
  }
}

/**
 * Ids are built from frontmatter, so a file filed under the wrong locale folder
 * would still load — it would just be wrong. This catches that.
 */
function assertFilesMatchFrontmatter(store: ContentStore): void {
  const problems: string[] = [];
  const localized: [string, { filePath?: string; data: { slug: string; locale: string } }[]][] =
    [
      ['tours', store.tours],
      ['categories', store.categories],
      ['destinations', store.destinations],
      ['articles', store.articles],
      ['practical', store.practical],
    ];

  for (const [name, entries] of localized) {
    for (const entry of entries) {
      const path = entry.filePath;
      if (!path) continue;
      const expected = `${name}/${entry.data.locale}/${entry.data.slug}.md`;
      if (!path.endsWith(expected)) {
        problems.push(
          `${path} declares ${entry.data.locale}/${entry.data.slug} — expected ${expected}`,
        );
      }
    }
  }

  if (problems.length > 0) {
    throw new Error(
      `content: ${problems.length} file(s) whose path disagrees with their frontmatter.\n  ` +
        problems.join('\n  '),
    );
  }
}

/* ---------------------------------------------------------------- loader */

let cached: Promise<ContentStore> | undefined;

/** Reads every collection once per build, then validates across entries. */
export function load(): Promise<ContentStore> {
  cached ??= (async () => {
    assertLocalesInSync();

    const [
      tours,
      categories,
      destinations,
      films,
      guides,
      articles,
      practical,
      compare,
      reviews,
      guesthouse,
      company,
    ] = await Promise.all([
      getCollection('tours'),
      getCollection('categories'),
      getCollection('destinations'),
      getCollection('films'),
      getCollection('guides'),
      getCollection('articles'),
      getCollection('practical'),
      getCollection('compare'),
      getCollection('reviews'),
      getCollection('guesthouse'),
      getCollection('company'),
    ]);

    const store: ContentStore = {
      tours,
      categories,
      destinations,
      films,
      guides,
      articles,
      practical,
      compare,
      reviews,
      guesthouse,
      company,
    };

    assertFilesMatchFrontmatter(store);
    assertReferentialIntegrity(store);
    return store;
  })();

  return cached;
}

const byOrderThenTitle = <T extends { data: { order: number } }>(a: T, b: T) =>
  a.data.order - b.data.order;

/* ----------------------------------------------------- cross-locale resolve */

type LocalizedCollection = 'tours' | 'categories' | 'destinations' | 'articles' | 'practical';

type LocalizedEntry<C extends LocalizedCollection> = C extends 'tours'
  ? TourEntry
  : C extends 'categories'
    ? CategoryEntry
    : C extends 'destinations'
      ? DestinationEntry
      : C extends 'articles'
        ? ArticleEntry
        : PracticalEntry;

/**
 * Every translation of one thing, keyed by locale.
 *
 * This is the helper the whole locale story rests on. Because translations share
 * a slug, resolving an entry across locales is a lookup rather than a mapping
 * table someone has to maintain — which is what lets `getAvailableLocales()`
 * feed both the hreflang cluster and the language switcher automatically. A
 * locale that has not been translated yet simply does not appear, so we never
 * advertise an alternate that would 404.
 */
export async function getTranslations<C extends LocalizedCollection>(
  collection: C,
  slug: string,
): Promise<Partial<Record<Locale, LocalizedEntry<C>>>> {
  const store = await load();
  const entries = store[collection] as unknown as LocalizedEntry<C>[];
  const found: Partial<Record<Locale, LocalizedEntry<C>>> = {};

  for (const entry of entries) {
    const data = entry.data as { slug: string; locale: Locale };
    if (data.slug === slug) found[data.locale] = entry;
  }
  return found;
}

/** The locales an entry actually exists in, in the site's canonical order. */
export async function getAvailableLocales(
  collection: LocalizedCollection,
  slug: string,
): Promise<Locale[]> {
  const translations = await getTranslations(collection, slug);
  return uiLocales.filter((locale) => translations[locale] !== undefined);
}

/* ------------------------------------------------------------ collections */

/**
 * Tours for a locale, **drafts excluded by default**.
 *
 * A draft is a tour without pricing. The schema refuses to let one be marked
 * published, and this is the other half of that guarantee: nothing that reaches
 * a listing, a related-tours rail or a departure board can be unpriced. Pass
 * `includeDrafts` only where showing unfinished entries is the point — the
 * editorial views at /content-check and /styleguide.
 */
export async function getTours(
  locale: Locale,
  options: { includeDrafts?: boolean } = {},
): Promise<TourEntry[]> {
  const { tours } = await load();
  return tours
    .filter((tour) => tour.data.locale === locale)
    .filter((tour) => options.includeDrafts === true || tour.data.draft !== true)
    .sort(byOrderThenTitle);
}

/** Every tour including drafts — for editorial views only. */
export async function getAllTours(locale: Locale): Promise<TourEntry[]> {
  return getTours(locale, { includeDrafts: true });
}

/**
 * One tour by slug. Returns drafts too — a draft still needs to be viewable at
 * its own URL so it can be checked before pricing goes in; it is listings that
 * must exclude it.
 */
export async function getTour(slug: string, locale: Locale): Promise<TourEntry | undefined> {
  const { tours } = await load();
  return tours.find((tour) => tour.data.slug === slug && tour.data.locale === locale);
}

export async function getCategories(locale: Locale): Promise<CategoryEntry[]> {
  const { categories } = await load();
  return categories.filter((entry) => entry.data.locale === locale).sort(byOrderThenTitle);
}

export async function getCategory(
  slug: Category,
  locale: Locale,
): Promise<CategoryEntry | undefined> {
  const { categories } = await load();
  return categories.find((entry) => entry.data.slug === slug && entry.data.locale === locale);
}

export async function getDestinations(locale: Locale): Promise<DestinationEntry[]> {
  const { destinations } = await load();
  return destinations.filter((entry) => entry.data.locale === locale).sort(byOrderThenTitle);
}

export async function getDestination(
  slug: string,
  locale: Locale,
): Promise<DestinationEntry | undefined> {
  const { destinations } = await load();
  return destinations.find((entry) => entry.data.slug === slug && entry.data.locale === locale);
}

export async function getGuides(): Promise<GuideEntry[]> {
  const { guides } = await load();
  return [...guides].sort(byOrderThenTitle);
}

export async function getGuide(slug: string): Promise<GuideEntry | undefined> {
  const { guides } = await load();
  return guides.find((guide) => guide.data.slug === slug);
}

export async function getFilms(): Promise<FilmEntry[]> {
  const { films } = await load();
  return [...films].sort((a, b) => b.data.year - a.data.year);
}

export async function getArticles(locale: Locale): Promise<ArticleEntry[]> {
  const { articles } = await load();
  return articles
    .filter((entry) => entry.data.locale === locale)
    .sort((a, b) => b.data.publishDate.getTime() - a.data.publishDate.getTime());
}

export async function getPractical(locale: Locale): Promise<PracticalEntry[]> {
  const { practical } = await load();
  return practical.filter((entry) => entry.data.locale === locale).sort(byOrderThenTitle);
}

/**
 * Decision pages, in editorial order.
 *
 * English-first like `practical` and `destinations`: a comparison that has to
 * say honestly when the answer is "not us" is worth translating properly or
 * not at all, so the pages fall back to English rather than shipping machine
 * prose in the other three.
 */
export async function getCompare(locale: Locale): Promise<CompareEntry[]> {
  const { compare } = await load();
  return compare.filter((entry) => entry.data.locale === locale).sort(byOrderThenTitle);
}

export async function getCompareEntry(
  slug: string,
  locale: Locale,
): Promise<CompareEntry | undefined> {
  const entries = await getCompare(locale);
  return entries.find((entry) => entry.data.slug === slug);
}

/**
 * A link to a content page, in the best locale that actually exists.
 *
 * Not every collection is translated, and the routes reflect that. Destination
 * and tour-category detail pages are generated only for the locales that have
 * the content — English for destinations, English and Russian for categories —
 * while practical pages, guides, tours and every hand-written page exist in all
 * four. `localizePath()` cannot know the difference: it happily produces
 * `/de/destinations/song-kul/`, which has never been built.
 *
 * That has broken the site four separate times, each caught by the link crawler
 * rather than by a type, so it is now one function. Anything building an href
 * from a content slug goes through here; anything building an href to a fixed
 * page can keep using `localizePath` directly.
 *
 * Falls back to English rather than to the section hub, because a reader
 * following a link to Song-Kul wants Song-Kul, and on these pages they are
 * already reading English prose.
 */
export async function contentHref(path: string, locale: Locale): Promise<string> {
  const store = await load();

  const has = (entries: { data: { slug: string; locale: string } }[], slug: string) =>
    entries.some((entry) => entry.data.locale === locale && entry.data.slug === slug);

  const destination = /^\/destinations\/([^/]+)\/$/.exec(path);
  if (destination) {
    return localizePath(path, has(store.destinations, destination[1]!) ? locale : 'en');
  }

  /* /tours/<category>/ is a category page; /tours/<category>/<slug>/ is a tour,
     and tours are translated everywhere the category is, so both cases are
     answered by the category. */
  const category = /^\/tours\/([^/]+)\//.exec(path);
  if (category) {
    return localizePath(path, has(store.categories, category[1]!) ? locale : 'en');
  }

  return localizePath(path, locale);
}

export async function getReviews(tourSlug?: string): Promise<ReviewEntry[]> {
  const { reviews } = await load();
  return reviews
    .filter((review) => tourSlug === undefined || review.data.tourSlug === tourSlug)
    .sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
}

/* --------------------------------------------------------------- queries */

/**
 * Tours marked for the homepage.
 *
 * Deliberately built on `getTours`, which excludes drafts — so the publish gate
 * applies here too. While the catalogue is unpriced this returns nothing and
 * the homepage section does not render at all, which is the correct behaviour:
 * a featured slot is a sales position, and an unpriced tour is not for sale.
 */
export async function getFeaturedTours(locale: Locale, limit = 6): Promise<TourEntry[]> {
  const tours = await getTours(locale);
  return tours
    .filter((tour) => tour.data.featured)
    .sort((a, b) => a.data.order - b.data.order)
    .slice(0, limit);
}

/** Destinations marked for the homepage, in their own order. */
export async function getFeaturedDestinations(
  locale: Locale,
  limit = 4,
): Promise<DestinationEntry[]> {
  const destinations = await getDestinations(locale);
  const featured = destinations.filter((entry) => entry.data.featured);
  return (featured.length > 0 ? featured : destinations).slice(0, limit);
}

/** The guesthouse entry for a locale, if one has been written in it. */
export async function getGuesthouse(locale: Locale): Promise<GuesthouseEntry | undefined> {
  const store = await load();
  return store.guesthouse.find((house) => house.data.locale === locale);
}

/**
 * The registered company details.
 *
 * Every field is optional, so this can return an entry that is almost empty —
 * which is the point. The About page renders only what is filled in rather than
 * printing a placeholder where a registration number should be.
 */
export async function getCompany(): Promise<CompanyEntry | undefined> {
  const store = await load();
  return store.company[0];
}

/**
 * Tours a guide leads.
 *
 * Drafts are excluded by default, because a guide's page is a listing and the
 * publish gate applies to listings. Pass `includeDrafts` for an editorial view.
 */
export async function getToursByGuide(
  guideSlug: string,
  locale: Locale,
  options: { includeDrafts?: boolean } = {},
): Promise<TourEntry[]> {
  const tours = options.includeDrafts ? await getAllTours(locale) : await getTours(locale);
  return tours.filter((tour) => tour.data.guides.includes(guideSlug));
}

/** One practical page by slug. */
export async function getPracticalEntry(
  slug: string,
  locale: Locale,
): Promise<PracticalEntry | undefined> {
  const entries = await getPractical(locale);
  return entries.find((entry) => entry.data.slug === slug);
}

/**
 * Practical reading relevant to a tour, derived rather than hand-listed.
 *
 * An entry declares which kinds of programme it applies to, or marks itself
 * `alwaysRelevant` for the ones that apply to every trip — visas, money,
 * safety. That way a new tour picks up the right reading without anybody
 * editing a list, and a new practical page reaches every tour it should.
 */
export async function getPracticalForTour(
  tour: TourEntry,
  locale: Locale,
): Promise<PracticalEntry[]> {
  const entries = await getPractical(locale);
  return entries
    .filter(
      (entry) =>
        entry.data.relatedTours.includes(tour.data.slug) ||
        entry.data.relatedCategories.includes(tour.data.category) ||
        entry.data.alwaysRelevant,
    )
    .sort((a, b) => a.data.order - b.data.order);
}

/** Tours a practical page is relevant to — the other direction of the same link. */
export async function getToursForPractical(
  entry: PracticalEntry,
  locale: Locale,
): Promise<TourEntry[]> {
  if (entry.data.alwaysRelevant && entry.data.relatedCategories.length === 0) return [];
  const tours = await getAllTours(locale);
  return tours.filter(
    (tour) =>
      entry.data.relatedTours.includes(tour.data.slug) ||
      entry.data.relatedCategories.includes(tour.data.category),
  );
}

export async function getToursByCategory(
  category: Category,
  locale: Locale,
): Promise<TourEntry[]> {
  const tours = await getTours(locale);
  return tours.filter((tour) => tour.data.category === category);
}

export async function getToursByDestination(
  destinationSlug: string,
  locale: Locale,
): Promise<TourEntry[]> {
  const tours = await getTours(locale);
  return tours.filter((tour) => tour.data.destinations.includes(destinationSlug));
}

/** Tours that depart in a given month, 1 = January. */
export async function getToursByMonth(month: number, locale: Locale): Promise<TourEntry[]> {
  const tours = await getTours(locale);
  return tours.filter((tour) => tour.data.seasonMonths.includes(month));
}

export async function getDestinationsByRegion(
  region: Region,
  locale: Locale,
): Promise<DestinationEntry[]> {
  const destinations = await getDestinations(locale);
  return destinations.filter((entry) => entry.data.region === region);
}

/**
 * Tours a reader looking at this one would plausibly want next.
 *
 * Ranked rather than filtered: same category counts for more than a shared
 * destination, and a shared destination for more than nothing, so a small
 * catalogue still returns something sensible instead of an empty rail.
 */
export async function getRelatedTours(
  tour: TourEntry,
  locale: Locale,
  options: { limit?: number; includeDrafts?: boolean } = {},
): Promise<TourEntry[]> {
  const { limit = 3, includeDrafts = false } = options;
  const tours = await getTours(locale, { includeDrafts });
  const shared = new Set(tour.data.destinations);

  return tours
    .filter((candidate) => candidate.data.slug !== tour.data.slug)
    .map((candidate) => {
      const overlap = candidate.data.destinations.filter((slug) => shared.has(slug)).length;
      /* Shared destinations rank above a shared category: two tours that visit
         the same valley are a closer match than two that merely share a label. */
      const score =
        overlap * 20 +
        (candidate.data.category === tour.data.category ? 10 : 0) +
        (candidate.data.difficulty === tour.data.difficulty ? 1 : 0);
      return { candidate, score };
    })
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score || a.candidate.data.order - b.candidate.data.order)
    .slice(0, limit)
    .map((entry) => entry.candidate);
}

/**
 * Every departure still in the future, soonest first, paired with its tour.
 * `full` departures are included — a sold-out date is information, and the
 * status is rendered rather than hidden.
 */
export async function getUpcomingDepartures(
  locale: Locale,
  options: { from?: Date; limit?: number } = {},
): Promise<UpcomingDeparture[]> {
  const { from = new Date(), limit } = options;
  const tours = await getTours(locale);

  const upcoming = tours
    .flatMap((tour) => tour.data.departures.map((departure) => ({ tour, departure })))
    .filter((entry) => entry.departure.startDate >= from)
    .sort((a, b) => a.departure.startDate.getTime() - b.departure.startDate.getTime());

  return limit === undefined ? upcoming : upcoming.slice(0, limit);
}

/** Archive films shot at a given place. Films carry no locale. */
/**
 * Films whose route overlaps a tour's.
 *
 * Matched on the destinations they share, so a tour through the Karakol valley
 * finds the 1998 tape shot in it without anyone maintaining a list. This is the
 * cheapest link on the site and the one nobody else can make: a clip of the
 * valley in 1998 on the page selling that valley today.
 */
export async function getFilmsForTour(tour: TourEntry): Promise<FilmEntry[]> {
  const store = await load();
  if (tour.data.destinations.length === 0) return [];
  return store.films
    .filter((film) =>
      film.data.destinations.some((slug) => tour.data.destinations.includes(slug)),
    )
    .sort((a, b) => a.data.year - b.data.year);
}

export async function getFilmsByDestination(destinationSlug: string): Promise<FilmEntry[]> {
  const films = await getFilms();
  return films.filter((film) => film.data.destinations.includes(destinationSlug));
}

/* -------------------------------------------------------------- coverage */

export interface CoverageRow {
  slug: string;
  present: Locale[];
  missing: Locale[];
}

export interface CoverageReport {
  counts: Record<string, number>;
  localized: Record<LocalizedCollection, CoverageRow[]>;
}

/**
 * Which translations exist and which do not, per localized collection.
 *
 * Deliberately a report rather than an error: a half-translated catalogue is a
 * normal working state, not a broken build. The gaps it lists are exactly the
 * locales `getAvailableLocales()` will keep out of the hreflang cluster, so
 * this page and the rendered markup can never disagree.
 */
export async function getCoverageReport(): Promise<CoverageReport> {
  const store = await load();

  const build = (entries: { data: { slug: string; locale: string } }[]): CoverageRow[] => {
    const seen = new Map<string, Set<string>>();
    for (const entry of entries) {
      const set = seen.get(entry.data.slug) ?? new Set<string>();
      set.add(entry.data.locale);
      seen.set(entry.data.slug, set);
    }
    return [...seen.entries()]
      .map(([slug, present]) => ({
        slug,
        present: uiLocales.filter((locale) => present.has(locale)),
        missing: uiLocales.filter((locale) => !present.has(locale)),
      }))
      .sort((a, b) => a.slug.localeCompare(b.slug));
  };

  return {
    counts: {
      tours: store.tours.length,
      categories: store.categories.length,
      destinations: store.destinations.length,
      films: store.films.length,
      guides: store.guides.length,
      articles: store.articles.length,
      practical: store.practical.length,
      reviews: store.reviews.length,
    },
    localized: {
      tours: build(store.tours),
      categories: build(store.categories),
      destinations: build(store.destinations),
      articles: build(store.articles),
      practical: build(store.practical),
    },
  };
}

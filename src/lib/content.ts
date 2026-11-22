import { withArchiveDestinationPhotos } from './archive-destination-photos';
import { isPublished, translationKey } from './publication.mjs';
import { planningEntries } from './editorial.mjs';
import { commercial } from './commercial.mjs';
import { getCollection, type CollectionEntry } from 'astro:content';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { locales as uiLocales, type Locale } from '../i18n';
import { localizePath, stripLocale, localeFromPath } from '../i18n/routing';
import {
  CONTENT_LOCALES,
  FAQ_TOPICS,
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
export type FaqEntry = CollectionEntry<'faqs'>;
export type CompareEntry = CollectionEntry<'compare'>;
export type ReviewEntry = CollectionEntry<'reviews'>;
export type GuesthouseEntry = CollectionEntry<'guesthouse'>;
export type CompanyEntry = CollectionEntry<'company'>;

export type Departure = ReturnType<typeof commercial>['departures'][number];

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
  faqs: FaqEntry[];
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
    if (entry.data.author && !guideSlugs.has(entry.data.author)) {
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

  for (const name of [
    'tours',
    'categories',
    'destinations',
    'practical',
    'faqs',
    'compare',
    'articles',
    'guesthouse',
    'films',
    'guides',
  ] as const) {
    const keys = new Set<string>();
    for (const entry of store[name]) {
      const key = `${entry.data.locale}/${translationKey(entry.data)}`;
      if (keys.has(key)) problems.push(`${name}: duplicate translation relationship ${key}`);
      keys.add(key);
    }
  }

  for (const company of store.company) {
    for (const slug of company.data.founders) {
      if (!guideSlugs.has(slug))
        problems.push(`company/${company.data.slug}: founder "${slug}" is not a guide`);
    }
  }

  planningEntries(store.practical, 'en');

  // Fixed FAQ hubs have fully translated content and stable question anchors.
  for (const topic of FAQ_TOPICS) {
    const versions = store.faqs.filter(
      (entry) => entry.data.slug === topic && isPublished(entry.data),
    );
    const english = versions.find((entry) => entry.data.locale === 'en');
    const expected = english?.data.questions
      .map((item) => item.id)
      .sort()
      .join(',');
    for (const locale of uiLocales) {
      const local = versions.find((entry) => entry.data.locale === locale);
      if (
        !local ||
        local.data.questions
          .map((item) => item.id)
          .sort()
          .join(',') !== expected
      ) {
        problems.push(`faqs/${locale}/${topic}: missing topic or translated question identity`);
      }
    }
  }
  for (const locale of uiLocales) {
    const ids = new Set<string>();
    for (const entry of store.faqs.filter((entry) => entry.data.locale === locale)) {
      for (const item of entry.data.questions) {
        if (ids.has(item.id))
          problems.push(`faqs/${locale}: duplicate question id "${item.id}"`);
        ids.add(item.id);
      }
    }
  }

  if (problems.length > 0) {
    throw new Error(
      `content: ${problems.length} broken reference(s).\n  ${problems.join('\n  ')}`,
    );
  }
}

/**
 * Destination templates own the page title and render it as the one h1. A
 * level-one heading in the Markdown body would therefore create an invalid
 * document outline that is easy to miss in editorial review but visible to
 * crawlers and assistive technology.
 */
function assertDestinationHeadingHierarchy(destinations: DestinationEntry[]): void {
  const problems: string[] = [];

  for (const destination of destinations) {
    const lines = destination.body?.split('\n') ?? [];
    for (const [index, line] of lines.entries()) {
      if (/^#\s+/.test(line)) {
        problems.push(
          `destinations/${destination.data.locale}/${destination.data.slug}:${index + 1} ` +
            'uses a level-one Markdown heading; start body sections with ## because the page template owns h1',
        );
      }
    }
  }

  if (problems.length > 0) {
    throw new Error(
      `content: ${problems.length} destination body heading error(s).\n  ${problems.join('\n  ')}`,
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
      ['faqs', store.faqs],
      ['compare', store.compare],
      ['guesthouse', store.guesthouse],
      ['films', store.films],
      ['guides', store.guides],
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

/** Cache validated content during builds; dev must see live collection updates. */
export function load(): Promise<ContentStore> {
  const read = async () => {
    assertLocalesInSync();

    const [
      tours,
      categories,
      destinations,
      films,
      guides,
      articles,
      practical,
      faqs,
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
      getCollection('faqs'),
      getCollection('compare'),
      getCollection('reviews'),
      getCollection('guesthouse'),
      getCollection('company'),
    ]);

    const store: ContentStore = {
      tours,
      categories,
      destinations: destinations.map(withArchiveDestinationPhotos),
      films,
      guides,
      articles,
      practical,
      faqs,
      compare,
      reviews,
      guesthouse,
      company,
    };

    assertFilesMatchFrontmatter(store);
    assertDestinationHeadingHierarchy(store.destinations);
    assertReferentialIntegrity(store);
    return store;
  };

  return import.meta.env.DEV ? read() : (cached ??= read());
}

const byOrderThenTitle = <T extends { data: { order: number } }>(a: T, b: T) =>
  a.data.order - b.data.order;

/* ----------------------------------------------------- cross-locale resolve */

type LocalizedCollection =
  | 'tours'
  | 'categories'
  | 'destinations'
  | 'articles'
  | 'practical'
  | 'faqs'
  | 'compare'
  | 'guesthouse'
  | 'films'
  | 'guides';

type LocalizedEntry<C extends LocalizedCollection> = CollectionEntry<C>;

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

  const key = entries.find((item) => item.data.slug === slug)?.data;
  for (const entry of entries) {
    const data = entry.data as { slug: string; locale: Locale; translationKey?: string };
    if (translationKey(data) === (key ? translationKey(key) : slug)) found[data.locale] = entry;
  }
  return found;
}

/** The locales an entry actually exists in, in the site's canonical order. */
export async function getAvailableLocales(
  collection: LocalizedCollection,
  slug: string,
): Promise<Locale[]> {
  const translations = await getTranslations(collection, slug);
  return uiLocales.filter((locale) => {
    const entry = translations[locale];
    return entry !== undefined && (!('draft' in entry.data) || isPublished(entry.data));
  });
}

/* ------------------------------------------------------------ collections */

/**
 * Tours for a locale, **drafts excluded by default**.
 *
 * Only explicit `draft: false` permits public promotion. Prices and translations
 * never grant permission. `includeDrafts` is for diagnostic/preview pages only.
 */
export async function getTours(
  locale: Locale,
  options: { includeDrafts?: boolean } = {},
): Promise<TourEntry[]> {
  const { tours } = await load();
  return tours
    .filter((tour) => tour.data.locale === locale)
    .filter((tour) => options.includeDrafts === true || isPublished(tour.data))
    .sort(byOrderThenTitle);
}

/** Every tour including drafts — for editorial views only. */
export async function getAllTours(locale: Locale): Promise<TourEntry[]> {
  return getTours(locale, { includeDrafts: true });
}

/**
 * One tour by slug. Returns drafts too — a draft still needs to be viewable at
 * its own URL so it can be checked before editorial approval; it is listings that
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

export async function getGuides(locale: Locale = 'en'): Promise<GuideEntry[]> {
  const { guides } = await load();
  return guides.filter((guide) => guide.data.locale === locale).sort(byOrderThenTitle);
}

export async function getGuide(
  slug: string,
  locale: Locale = 'en',
): Promise<GuideEntry | undefined> {
  const { guides } = await load();
  return guides.find((guide) => guide.data.slug === slug && guide.data.locale === locale);
}

export async function getFilms(locale: Locale = 'en'): Promise<FilmEntry[]> {
  const { films } = await load();
  return films
    .filter((film) => film.data.locale === locale)
    .sort((a, b) => b.data.year - a.data.year);
}

export async function getAllArticles(locale: Locale): Promise<ArticleEntry[]> {
  const { articles } = await load();
  return articles
    .filter((entry) => entry.data.locale === locale)
    .sort((a, b) => b.data.publishDate.getTime() - a.data.publishDate.getTime());
}

export async function getArticles(locale: Locale): Promise<ArticleEntry[]> {
  return (await getAllArticles(locale)).filter((entry) => isPublished(entry.data));
}

export async function getPlanningEntries(locale: Locale): Promise<PracticalEntry[]> {
  return planningEntries((await load()).practical, locale);
}

export async function getAllPractical(locale: Locale): Promise<PracticalEntry[]> {
  const { practical } = await load();
  return practical.filter((entry) => entry.data.locale === locale).sort(byOrderThenTitle);
}

export async function getPractical(locale: Locale): Promise<PracticalEntry[]> {
  return (await getAllPractical(locale)).filter((entry) => isPublished(entry.data));
}

export async function getFaqs(locale: Locale): Promise<FaqEntry[]> {
  return (await load()).faqs
    .filter((entry) => entry.data.locale === locale && isPublished(entry.data))
    .sort((a, b) => FAQ_TOPICS.indexOf(a.data.slug) - FAQ_TOPICS.indexOf(b.data.slug));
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
 * Missing translations resolve to a real English equivalent. Content-based
 * paths come from relationship keys and the target entry's own slug/category.
 * Callers label English fallback links and any embedded English content.
 */
/** Routes are derived from actual records, including translated slugs/categories. */
export async function getPageTranslations(
  pathname: string,
  available: readonly Locale[] = uiLocales,
  includeDrafts = false,
): Promise<Partial<Record<Locale, string>>> {
  const store = await load();
  const locale = localeFromPath(pathname);
  const path = stripLocale(pathname);
  const routes: Partial<Record<Locale, string>> = {};
  const match = /^\/(tours|destinations|compare)\/(.+)\/$/.exec(path);
  if (match) {
    const parts = match[2]!.split('/');
    const collection =
      match[1] === 'tours'
        ? parts.length === 2
          ? 'tours'
          : 'categories'
        : (match[1] as 'destinations' | 'compare');
    const entries = store[collection];
    const current = entries.find(
      (entry) => entry.data.locale === locale && entry.data.slug === parts.at(-1),
    );
    if (!current) return {};
    if (!includeDrafts && 'draft' in current.data && !isPublished(current.data))
      return { [locale]: pathname };
    for (const entry of entries) {
      if (translationKey(entry.data) !== translationKey(current.data)) continue;
      if (!includeDrafts && 'draft' in entry.data && !isPublished(entry.data)) continue;
      const route =
        collection === 'tours'
          ? `/tours/${(entry as TourEntry).data.category}/${entry.data.slug}/`
          : collection === 'categories'
            ? `/tours/${entry.data.slug}/`
            : `/${collection}/${entry.data.slug}/`;
      routes[entry.data.locale] = localizePath(route, entry.data.locale);
    }
    return routes;
  }
  if (path === '/guesthouse/') {
    for (const entry of store.guesthouse)
      routes[entry.data.locale] = localizePath(path, entry.data.locale);
    return routes;
  }
  for (const language of available) routes[language] = localizePath(path, language);
  return routes;
}

export async function contentHref(path: string, locale: Locale): Promise<string> {
  const routes = await getPageTranslations(path);
  return routes[locale] ?? routes.en ?? Object.values(routes)[0] ?? localizePath(path, locale);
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
 * Built on `getTours`: an approved price-on-request route is eligible;
 * an unapproved route is not, regardless of how complete its pricing looks.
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

/** Public trading name comes from the company record, never a guessed legal name/domain. */
export async function getCompanyName(): Promise<string> {
  const name = (await getCompany())?.data.tradingName;
  if (!name) throw new Error('company.tradingName is required for public identity.');
  return name;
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
  const tours = await getTours(locale);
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
  return destinations.filter(
    (entry) => entry.data.region === region || entry.data.additionalRegions.includes(region),
  );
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
  options: { limit?: number } = {},
): Promise<TourEntry[]> {
  const { limit = 3 } = options;
  const tours = await getTours(locale);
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
    .flatMap((tour) =>
      commercial(tour.data, from).departures.map((departure) => ({ tour, departure })),
    )
    .sort((a, b) => a.departure.startDate.getTime() - b.departure.startDate.getTime());

  return limit === undefined ? upcoming : upcoming.slice(0, limit);
}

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
    .filter((film) => film.data.locale === tour.data.locale)
    .filter((film) =>
      film.data.destinations.some((slug) => tour.data.destinations.includes(slug)),
    )
    .sort((a, b) => a.data.year - b.data.year);
}

export async function getFilmsByDestination(
  destinationSlug: string,
  locale: Locale = 'en',
): Promise<FilmEntry[]> {
  const films = await getFilms(locale);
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

  const build = (
    entries: { data: { slug: string; locale: string; translationKey?: string } }[],
  ): CoverageRow[] => {
    const seen = new Map<string, Set<string>>();
    for (const entry of entries) {
      const set = seen.get(translationKey(entry.data)) ?? new Set<string>();
      set.add(entry.data.locale);
      seen.set(translationKey(entry.data), set);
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
      faqs: store.faqs.length,
      compare: store.compare.length,
      guesthouse: store.guesthouse.length,
      reviews: store.reviews.length,
    },
    localized: {
      tours: build(store.tours),
      categories: build(store.categories),
      destinations: build(store.destinations),
      articles: build(store.articles),
      practical: build(store.practical),
      faqs: build(store.faqs),
      compare: build(store.compare),
      guesthouse: build(store.guesthouse),
      films: build(store.films),
      guides: build(store.guides),
    },
  };
}

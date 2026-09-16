import type {
  CategoryEntry,
  CompanyEntry,
  CompareEntry,
  DestinationEntry,
  FilmEntry,
  GalleryImage,
  GuesthouseEntry,
  GuideEntry,
  PracticalEntry,
  ReviewEntry,
  TourEntry,
} from './content';

/**
 * schema.org builders.
 *
 * Each returns a plain object for <JsonLd>. Only fields we can actually fill
 * from the content are emitted — an empty `geo` or a guessed `elevation` is
 * worse than its absence, because structured data that disagrees with the page
 * is a liability rather than a signal.
 */

export interface Crumb {
  name: string;
  url: string;
}

/** BreadcrumbList, emitted on every page that shows a breadcrumb. */
export function breadcrumbList(crumbs: Crumb[], site: URL | string) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((crumb, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: crumb.name,
      item: new URL(crumb.url, site).href,
    })),
  };
}

/**
 * A destination as both Place and TouristDestination.
 *
 * TouristDestination is the more specific type and carries `includesAttraction`
 * and `touristType`; Place carries the geography. Emitting the pair, linked by
 * `@id`, lets a consumer pick whichever it understands.
 */
export function touristDestination(
  destination: DestinationEntry,
  options: { site: URL | string; url: string; tours: TourEntry[]; localeTag: string },
) {
  const d = destination.data;
  const id = new URL(options.url, options.site).href;

  const geo = {
    '@type': 'GeoCoordinates',
    latitude: d.coordinates.lat,
    longitude: d.coordinates.lng,
    elevation: `${d.elevationM} m`,
  };

  return [
    {
      '@type': 'TouristDestination',
      '@id': `${id}#destination`,
      name: d.name,
      /* The other spellings the same place is searched and written under, so
         the entity resolves whichever one a reader or an assistant holds. */
      ...(d.altNames.length > 0 ? { alternateName: d.altNames } : {}),
      description: d.intro,
      url: id,
      inLanguage: options.localeTag,
      geo,
      address: {
        '@type': 'PostalAddress',
        addressRegion: d.region,
        addressCountry: 'KG',
      },
      ...(d.activities.length > 0 ? { touristType: d.activities } : {}),
      ...(options.tours.length > 0
        ? {
            includesAttraction: options.tours.map((tour) => ({
              '@type': 'TouristAttraction',
              name: tour.data.title,
              url: new URL(
                `${options.url.replace(/\/destinations\/.*$/, '')}/tours/${tour.data.category}/${tour.data.slug}/`,
                options.site,
              ).href,
            })),
          }
        : {}),
    },
    {
      '@type': 'Place',
      '@id': `${id}#place`,
      name: d.name,
      ...(d.altNames.length > 0 ? { alternateName: d.altNames } : {}),
      url: id,
      geo,
      ...(d.elevationM ? { elevation: `${d.elevationM} m` } : {}),
    },
  ];
}

/** The destinations index as an ItemList of places. */
export function destinationItemList(
  destinations: DestinationEntry[],
  options: { site: URL | string; href: (slug: string) => string },
) {
  return {
    '@type': 'ItemList',
    numberOfItems: destinations.length,
    itemListElement: destinations.map((destination, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      item: {
        '@type': 'Place',
        name: destination.data.name,
        url: new URL(options.href(destination.data.slug), options.site).href,
        geo: {
          '@type': 'GeoCoordinates',
          latitude: destination.data.coordinates.lat,
          longitude: destination.data.coordinates.lng,
          elevation: `${destination.data.elevationM} m`,
        },
      },
    })),
  };
}

/**
 * One photograph as an ImageObject.
 *
 * `contentUrl` has to be the built derivative, not the source asset, so the
 * caller passes the URL it actually rendered. `contentLocation` is the place
 * the photograph is filed under, which is what makes a destination gallery
 * worth indexing: an image of Kel-Suu that says so, with coordinates, is a
 * different object from a JPEG on a page about Kel-Suu.
 */
export function imageObject(
  image: GalleryImage,
  options: {
    site: URL | string;
    contentUrl: string;
    pageUrl: string;
    width: number;
    height: number;
    place: { name: string; lat: number; lng: number; elevationM: number };
  },
) {
  const { site, contentUrl, pageUrl, width, height, place } = options;
  const absolute = new URL(contentUrl, site).href;
  return {
    '@type': 'ImageObject',
    '@id': `${absolute}#image`,
    contentUrl: absolute,
    url: absolute,
    width,
    height,
    caption: image.caption,
    /* `description` is the accessible description; `caption` is the visible
       one. They are different strings here on purpose. */
    description: image.alt,
    representativeOfPage: false,
    isPartOf: new URL(pageUrl, site).href,
    creator: { '@type': 'Person', name: image.photographer ?? image.credit },
    creditText: image.credit,
    copyrightNotice: image.credit,
    license: image.licenceUrl,
    acquireLicensePage: image.sourceUrl,
    contentLocation: {
      '@type': 'Place',
      name: image.location ?? place.name,
      geo: {
        '@type': 'GeoCoordinates',
        latitude: place.lat,
        longitude: place.lng,
        elevation: `${image.elevationM ?? place.elevationM} m`,
      },
    },
  };
}

/**
 * A guide as a Person, with the carnets as `hasCredential`.
 *
 * `EducationalOccupationalCredential` is the type search engines read for a
 * professional qualification, and `recognizedBy` carries the awarding body —
 * which is the part that matters here, because IFMGA and UIMLA are different
 * documents covering different terrain and a reader is entitled to see which
 * one is being claimed.
 */
export function person(guide: GuideEntry, options: { site: URL | string; url: string }) {
  const { site, url } = options;
  const d = guide.data;
  const absolute = new URL(url, site).href;

  return {
    '@type': 'Person',
    '@id': `${absolute}#person`,
    name: d.name,
    jobTitle: d.role,
    description: d.bio,
    url: absolute,
    ...(d.basedIn ? { homeLocation: { '@type': 'Place', name: d.basedIn } } : {}),
    knowsLanguage: d.languages,
    worksFor: {
      '@type': 'Organization',
      name: 'Ala-Too Guides',
      url: new URL('/', site).href,
    },
    ...(d.certifications.length > 0
      ? {
          hasCredential: d.certifications.map((cert) => ({
            '@type': 'EducationalOccupationalCredential',
            name: cert.name,
            credentialCategory: 'certification',
            ...(cert.body
              ? { recognizedBy: { '@type': 'Organization', name: cert.body } }
              : {}),
            ...(cert.since ? { dateCreated: String(cert.since) } : {}),
            ...(cert.url ? { url: cert.url } : {}),
          })),
        }
      : {}),
    ...(d.memberships.length > 0
      ? {
          memberOf: d.memberships.map((name) => ({ '@type': 'Organization', name })),
        }
      : {}),
    /* Summits are the closest schema.org gets to "ground this person knows". */
    ...(d.peaks.length > 0
      ? {
          knowsAbout: d.peaks.map((peak) => ({
            '@type': 'Place',
            name: peak.name,
            ...(peak.elevationM !== undefined
              ? { geo: { '@type': 'GeoCoordinates', elevation: `${peak.elevationM} m` } }
              : {}),
          })),
        }
      : {}),
  };
}

/** The guesthouse as a LodgingBusiness — it is a product, not a page section. */
export function lodging(
  house: GuesthouseEntry,
  options: { site: URL | string; url: string; placeName: string },
) {
  const { site, url, placeName } = options;
  const d = house.data;
  const absolute = new URL(url, site).href;
  const beds = d.rooms.reduce((total, room) => total + room.sleeps * room.count, 0);

  return {
    '@type': 'LodgingBusiness',
    '@id': `${absolute}#lodging`,
    name: d.name,
    description: d.intro,
    url: absolute,
    address: { '@type': 'PostalAddress', addressLocality: placeName, addressCountry: 'KG' },
    geo: {
      '@type': 'GeoCoordinates',
      latitude: d.coordinates.lat,
      longitude: d.coordinates.lng,
      elevation: `${d.elevationM} m`,
    },
    numberOfRooms: d.rooms.reduce((total, room) => total + room.count, 0),
    occupancy: { '@type': 'QuantitativeValue', maxValue: beds, unitText: 'guests' },
    amenityFeature: d.facilities.map((name) => ({
      '@type': 'LocationFeatureSpecification',
      name,
      value: true,
    })),
    petsAllowed: false,
  };
}

/**
 * A film as a VideoObject.
 *
 * `transcript` is the field that makes a silent-looking file legible to a
 * search engine and to an assistant, so it is emitted in full rather than
 * truncated. `contentUrl` points at the MP4 because that is the encoding every
 * consumer can read.
 *
 * A film that has not been transferred yet emits no VideoObject at all — there
 * is no video to describe, and claiming one that 404s is worse than silence.
 */
export function videoObject(
  film: FilmEntry,
  options: { site: URL | string; url: string; thumbnailUrl: string },
) {
  const d = film.data;
  if (d.status !== 'published' || !d.videoSrc || d.durationSeconds === undefined)
    return undefined;

  const { site, url, thumbnailUrl } = options;
  const absolute = new URL(url, site).href;
  const minutes = Math.floor(d.durationSeconds / 60);
  const seconds = d.durationSeconds % 60;

  return {
    '@type': 'VideoObject',
    '@id': `${absolute}#video`,
    name: d.title,
    description: d.description,
    thumbnailUrl: new URL(thumbnailUrl, site).href,
    /* The date the transfer was published, not the date the tape was shot —
       uploadDate means when it became available. `shotOn` is separate. */
    uploadDate: (d.restoredDate ?? new Date(Date.UTC(d.year, 0, 1))).toISOString(),
    duration: `PT${minutes}M${seconds}S`,
    contentUrl: new URL(d.videoSrc.mp4, site).href,
    encodingFormat: ['video/mp4', 'video/webm'],
    transcript: d.transcript,
    inLanguage: 'en',
    isFamilyFriendly: true,
    ...(d.shotOn ? { dateCreated: d.shotOn.toISOString().slice(0, 10) } : {}),
    ...(d.location ? { contentLocation: { '@type': 'Place', name: d.location } } : {}),
    ...(d.captionsVtt
      ? {
          caption: {
            '@type': 'MediaObject',
            encodingFormat: 'text/vtt',
            contentUrl: new URL(d.captionsVtt, site).href,
          },
        }
      : {}),
    publisher: {
      '@type': 'Organization',
      name: 'Ala-Too Guides',
      url: new URL('/', site).href,
    },
  };
}

/**
 * A practical page as an Article.
 *
 * `dateModified` is the field that matters most here: this is reference
 * material about visas, seasons and safety, and a reader deciding whether to
 * trust it needs to know when it was last checked rather than when it was
 * first written.
 */
/**
 * Article for a practical page or a decision page.
 *
 * Both carry a standalone answer — `answer` on practical, `verdict` on compare
 * — and that answer is what `abstract` exists for: the sentence worth quoting
 * without the page around it.
 */
export function article(
  entry: PracticalEntry | CompareEntry,
  options: { site: URL | string; url: string; author: GuideEntry | undefined },
) {
  const { site, url, author } = options;
  const d = entry.data;
  const absolute = new URL(url, site).href;
  const standalone = 'answer' in d ? d.answer : d.verdict;

  return {
    '@type': 'Article',
    '@id': `${absolute}#article`,
    headline: d.title,
    name: d.seo.title,
    description: d.seo.description,
    /* The standalone answer, which is the part worth quoting. */
    abstract: standalone,
    url: absolute,
    mainEntityOfPage: absolute,
    datePublished: d.publishDate.toISOString().slice(0, 10),
    dateModified: (d.updatedDate ?? d.publishDate).toISOString().slice(0, 10),
    inLanguage: entry.data.locale,
    author: author
      ? {
          '@type': 'Person',
          name: author.data.name,
          jobTitle: author.data.role,
          url: new URL(`/guides/${author.data.slug}/`, site).href,
        }
      : { '@type': 'Organization', name: 'Ala-Too Guides' },
    publisher: {
      '@type': 'Organization',
      name: 'Ala-Too Guides',
      url: new URL('/', site).href,
    },
    ...(d.seo.keywords.length > 0 ? { keywords: d.seo.keywords.join(', ') } : {}),
  };
}

/**
 * FAQPage, built from question-and-answer pairs.
 *
 * Every answer here is written to stand alone, because this is precisely the
 * markup a search engine or an assistant lifts a single paragraph out of. An
 * answer that only makes sense after the paragraph above it is useless in this
 * position, which is why the schema caps the length and the house rule is to
 * answer in the first sentence.
 */
export function faqPage(entries: { question: string; answer: string }[]) {
  return {
    '@type': 'FAQPage',
    mainEntity: entries.map((entry) => ({
      '@type': 'Question',
      name: entry.question,
      acceptedAnswer: { '@type': 'Answer', text: entry.answer },
    })),
  };
}

/**
 * The company as a TravelAgency, which is also a LocalBusiness.
 *
 * Emitted as a `[TravelAgency, LocalBusiness]` pair so a consumer that only
 * understands the general type still gets the address and the hours.
 *
 * **Every field is omitted when the company record does not have it.** An
 * invented address or phone number here is not a placeholder — it is a business
 * record that search engines index, repeat in a knowledge panel and send real
 * people to. Returns undefined entirely if there is nothing real to say.
 */
export function travelAgency(
  company: CompanyEntry | undefined,
  options: {
    site: URL | string;
    url: string;
    /** Guides who founded the company — those active from the founding year. */
    founders?: GuideEntry[];
  },
) {
  const d = company?.data;
  if (!d) return undefined;

  /*
   * The founding year and the founders are facts we have regardless of whether
   * the office paperwork has been filled in, so the organisation is worth
   * emitting on those alone. Everything else is added only when it is real.
   */
  const { site, url, founders = [] } = options;
  const sameAs = d.sameAs;

  /* Nothing to say at all — no name, no founders, no details — is the one case
     where emitting an organisation is worse than emitting none. */
  if (!d.tradingName && !d.legalName && founders.length === 0) return undefined;
  const absolute = new URL(url, site).href;

  const address =
    d.address.length > 0 || d.addressLocality
      ? {
          '@type': 'PostalAddress',
          ...(d.address.length > 0 ? { streetAddress: d.address.join(', ') } : {}),
          ...(d.addressLocality ? { addressLocality: d.addressLocality } : {}),
          ...(d.addressRegion ? { addressRegion: d.addressRegion } : {}),
          ...(d.postalCode ? { postalCode: d.postalCode } : {}),
          addressCountry: 'KG',
        }
      : undefined;

  return {
    '@type': ['TravelAgency', 'LocalBusiness'],
    '@id': `${new URL('/', site).href}#organisation`,
    name: d.tradingName ?? d.legalName ?? 'Ala-Too Guides',
    ...(d.legalName && d.legalName !== d.tradingName ? { legalName: d.legalName } : {}),
    url: new URL('/', site).href,
    ...(d.email ? { email: d.email } : {}),
    ...(d.phone ? { telephone: d.phone } : {}),
    ...(address ? { address } : {}),
    ...(d.coordinates
      ? {
          geo: {
            '@type': 'GeoCoordinates',
            latitude: d.coordinates.lat,
            longitude: d.coordinates.lng,
          },
        }
      : {}),
    ...(d.openingHours.length > 0
      ? {
          openingHoursSpecification: d.openingHours.map((slot) => ({
            '@type': 'OpeningHoursSpecification',
            dayOfWeek: slot.days.map((day) => `https://schema.org/${DAY_NAMES[day]}`),
            opens: slot.opens,
            closes: slot.closes,
          })),
        }
      : {}),
    ...(d.registrationNumber
      ? {
          identifier: {
            '@type': 'PropertyValue',
            name: 'Company registration',
            value: d.registrationNumber,
          },
        }
      : {}),
    ...(d.vatNumber ? { vatID: d.vatNumber } : {}),
    areaServed: { '@type': 'Country', name: 'Kyrgyzstan' },
    foundingDate: String(FOUNDED),
    ...(founders.length > 0
      ? {
          founder: founders.map((guide) => ({
            '@type': 'Person',
            name: guide.data.name,
            url: new URL(`/guides/${guide.data.slug}/`, site).href,
          })),
        }
      : {}),
    knowsLanguage: d.replyLanguages,
    /* One contact point per language, which is what the brief asks for and
       what tells a consumer it can be approached in that language at all. */
    ...(d.email || d.phone
      ? {
          contactPoint: (d.replyLanguages.length > 0 ? d.replyLanguages : ['English']).map(
            (language) => ({
              '@type': 'ContactPoint',
              contactType: 'reservations',
              ...(d.email ? { email: d.email } : {}),
              ...(d.phone ? { telephone: d.phone } : {}),
              availableLanguage: language,
              areaServed: 'Worldwide',
            }),
          ),
        }
      : {}),
    ...(sameAs.length > 0 ? { sameAs } : {}),
    mainEntityOfPage: absolute,
  };
}

/** The year the company started guiding. The one hard-coded fact in this file. */
const FOUNDED = 1997;

/** schema.org spells the days out in full; the content record abbreviates. */
const DAY_NAMES = {
  Mon: 'Monday',
  Tue: 'Tuesday',
  Wed: 'Wednesday',
  Thu: 'Thursday',
  Fri: 'Friday',
  Sat: 'Saturday',
  Sun: 'Sunday',
} as const;

/**
 * A tour as a TouristTrip.
 *
 * The itinerary becomes an ItemList of Places, which is the part that makes a
 * trip legible to a machine: a day-by-day list of named locations rather than
 * an opaque description.
 *
 * **`offers` is emitted only when the tour is actually on sale.** A draft or
 * provisionally-priced tour gets no Offer at all, because a price in structured
 * data is a price a search engine will show and a customer will hold us to.
 * The same rule that keeps modelled figures out of listings keeps them out of
 * here.
 */
export function touristTrip(
  tour: TourEntry,
  options: {
    site: URL | string;
    url: string;
    places: DestinationEntry[];
    category: CategoryEntry | undefined;
    guides: GuideEntry[];
    image?: string;
  },
) {
  const d = tour.data;
  const { site, url, places, category, guides, image } = options;
  const absolute = new URL(url, site).href;

  /* Every named stop, in order, as a Place. Destinations we have a page for
     carry their coordinates and link to it; the rest are named only. */
  const bySlug = new Map(places.map((place) => [place.data.slug, place]));
  /*
   * A day's title is a sentence — "Karakol city – Jergalan village (60 km by
   * car), start trekking". A Place name is not. Prefer the overnight, and
   * otherwise take the last leg of the route line with the parentheticals and
   * the trailing instructions stripped off.
   */
  const placeName = (title: string) =>
    title
      .split(/\s+[–—-]\s+/)
      .at(-1)!
      .replace(/\([^)]*\)/g, '')
      .split(',')[0]!
      .trim();

  const stops = d.itinerary.flatMap((day, index) => {
    const place = day.overnightName ?? placeName(day.title);
    if (!place) return [];
    const known = d.destinations
      .map((slug) => bySlug.get(slug))
      .find((entry) => entry !== undefined);
    return [
      {
        '@type': 'ListItem',
        position: index + 1,
        item: {
          '@type': 'Place',
          name: place,
          ...(day.elevationM !== undefined
            ? {
                geo: {
                  '@type': 'GeoCoordinates',
                  elevation: `${day.elevationM} m`,
                  ...(index === 0 && known
                    ? {
                        latitude: known.data.coordinates.lat,
                        longitude: known.data.coordinates.lng,
                      }
                    : {}),
                },
              }
            : {}),
        },
      },
    ];
  });

  /* On sale means: published, not draft, not provisional, and priced. */
  const onSale =
    !d.draft && !d.priceProvisional && d.priceFrom !== undefined && d.priceTiers.length > 0;

  /* Valid until the end of the season we are currently selling. */
  const lastDeparture = [...d.departures].sort(
    (a, b) => b.startDate.getTime() - a.startDate.getTime(),
  )[0];
  const validThrough = lastDeparture
    ? lastDeparture.endDate.toISOString().slice(0, 10)
    : `${new Date().getUTCFullYear()}-12-31`;

  const anyOpen = d.departures.some((departure) => departure.status === 'open');

  return {
    '@type': 'TouristTrip',
    '@id': `${absolute}#trip`,
    name: d.title,
    description: d.summary,
    url: absolute,
    ...(image ? { image: new URL(image, site).href } : {}),
    ...(d.durationDays !== undefined ? { duration: `P${d.durationDays}D` } : {}),
    /* Who the trip is for, in schema.org's own vocabulary plus our own words. */
    touristType: [
      ...(d.difficulty !== undefined && d.difficulty >= 4 ? ['Experienced hikers'] : []),
      ...(category ? [category.data.name] : []),
      ...d.activities.map((activity) => activity.replace(/-/g, ' ')),
    ],
    ...(stops.length > 0
      ? {
          itinerary: {
            '@type': 'ItemList',
            numberOfItems: stops.length,
            itemListOrder: 'https://schema.org/ItemListOrderAscending',
            itemListElement: stops,
          },
        }
      : {}),
    ...(guides.length > 0
      ? {
          provider: {
            '@type': 'Organization',
            name: 'Ala-Too Guides',
            url: new URL('/', site).href,
            employee: guides.map((guide) => ({
              '@type': 'Person',
              name: guide.data.name,
              url: new URL(`/guides/${guide.data.slug}/`, site).href,
            })),
          },
        }
      : {}),
    ...(onSale
      ? {
          offers: {
            '@type': 'Offer',
            price: d.priceFrom,
            priceCurrency: d.currency,
            availability: anyOpen
              ? 'https://schema.org/InStock'
              : 'https://schema.org/PreOrder',
            validThrough,
            url: absolute,
            ...(d.groupSizeMax !== undefined
              ? { eligibleQuantity: { '@type': 'QuantitativeValue', maxValue: d.groupSizeMax } }
              : {}),
          },
        }
      : {}),
  };
}

/**
 * AggregateRating and Review, from real reviews only.
 *
 * Returns undefined when there are none. There is no floor, no default, no
 * "4.8 out of 5 based on our happy customers" — a fabricated rating is a lie
 * told in a format search engines display as a fact, and it is the single most
 * commonly faked piece of structured data on travel sites.
 */
export function reviews(
  entries: ReviewEntry[],
  options: { site: URL | string; itemName: string; itemUrl: string },
) {
  if (entries.length === 0) return undefined;

  const { site, itemName, itemUrl } = options;
  const total = entries.reduce((sum, review) => sum + review.data.rating, 0);

  return {
    aggregateRating: {
      '@type': 'AggregateRating',
      ratingValue: Math.round((total / entries.length) * 10) / 10,
      reviewCount: entries.length,
      bestRating: 5,
      worstRating: 1,
      itemReviewed: {
        '@type': 'Organization',
        name: itemName,
        url: new URL(itemUrl, site).href,
      },
    },
    review: entries.map((entry) => ({
      '@type': 'Review',
      author: { '@type': 'Person', name: entry.data.author },
      datePublished: entry.data.date.toISOString().slice(0, 10),
      reviewBody: entry.data.text,
      inLanguage: entry.data.language,
      reviewRating: {
        '@type': 'Rating',
        ratingValue: entry.data.rating,
        bestRating: 5,
        worstRating: 1,
      },
      ...(entry.data.source !== 'direct'
        ? { publisher: { '@type': 'Organization', name: entry.data.source } }
        : {}),
    })),
  };
}

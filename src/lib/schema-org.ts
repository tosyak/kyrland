import type {
  DestinationEntry,
  FilmEntry,
  GalleryImage,
  GuesthouseEntry,
  GuideEntry,
  PracticalEntry,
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
export function article(
  entry: PracticalEntry,
  options: { site: URL | string; url: string; author: GuideEntry | undefined },
) {
  const { site, url, author } = options;
  const d = entry.data;
  const absolute = new URL(url, site).href;

  return {
    '@type': 'Article',
    '@id': `${absolute}#article`,
    headline: d.title,
    name: d.seo.title,
    description: d.seo.description,
    /* The standalone answer, which is the part worth quoting. */
    abstract: d.answer,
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

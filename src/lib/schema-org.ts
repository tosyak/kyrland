import type { DestinationEntry, GalleryImage, TourEntry } from './content';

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

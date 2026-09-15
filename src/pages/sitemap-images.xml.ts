import type { APIRoute } from 'astro';
import { getImage } from 'astro:assets';
import { getAllTours, getDestinations, type GalleryImage } from '../lib/content';
import { locales } from '../i18n';
import { localizePath } from '../i18n/routing';

/**
 * Image sitemap.
 *
 * Google Images is a real entry point for "places to visit in Kyrgyzstan"
 * queries and most operators never submit one. The crawler will find these
 * files eventually from the pages themselves; a sitemap is how they get found
 * this month rather than next year.
 *
 * Only `<image:loc>` is emitted. Google deprecated `image:title`,
 * `image:caption`, `image:license` and `image:geo_location` in 2022 and ignores
 * them — that information now has to reach the crawler through the page and
 * through the ImageObject JSON-LD, which is where we put it. Emitting the dead
 * tags would only make the file larger and imply they still do something.
 *
 * The widest derivative is listed, because that is the file worth ranking.
 */

/** Matches the widest size PhotoGallery builds. */
const LARGEST = 1600;

const xmlEscape = (value: string) =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');

export const GET: APIRoute = async ({ site }) => {
  const origin = site ?? new URL('https://example.com');
  const entries: { page: string; images: string[] }[] = [];

  const collect = async (gallery: GalleryImage[]) => {
    const urls: string[] = [];
    for (const image of gallery) {
      const built = await getImage({
        src: image.src,
        format: 'avif',
        width: Math.min(LARGEST, image.src.width),
      });
      urls.push(new URL(built.src, origin).href);
    }
    return urls;
  };

  for (const locale of locales) {
    for (const destination of await getDestinations(locale)) {
      if (destination.data.gallery.length === 0) continue;
      entries.push({
        page: new URL(localizePath(`/destinations/${destination.data.slug}/`, locale), origin)
          .href,
        images: await collect(destination.data.gallery),
      });
    }
  }

  /* Tours carry galleries too. Drafts are left out: their pages carry noindex,
     and listing an image against a URL we are asking the crawler not to index
     is a mixed signal rather than a helpful one. */
  for (const locale of locales) {
    for (const tour of await getAllTours(locale)) {
      if (tour.data.draft || tour.data.gallery.length === 0) continue;
      entries.push({
        page: new URL(
          localizePath(`/tours/${tour.data.category}/${tour.data.slug}/`, locale),
          origin,
        ).href,
        images: await collect(tour.data.gallery),
      });
    }
  }

  const body =
    `<?xml version="1.0" encoding="UTF-8"?>\n` +
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"\n` +
    `        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n` +
    entries
      .map(
        (entry) =>
          `  <url>\n    <loc>${xmlEscape(entry.page)}</loc>\n` +
          entry.images
            .map(
              (url) =>
                `    <image:image>\n      <image:loc>${xmlEscape(url)}</image:loc>\n    </image:image>\n`,
            )
            .join('') +
          `  </url>\n`,
      )
      .join('') +
    `</urlset>\n`;

  return new Response(body, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
};

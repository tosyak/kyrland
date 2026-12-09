import { commercial } from '../../lib/commercial.mjs';
import type { APIRoute } from 'astro';
import { createRequire } from 'node:module';
import { getAllTours, getCategories, getDestinations, getCompanyName } from '../../lib/content';
import { locales, localeTags, t, type Locale } from '../../i18n';
import { seasonWindow } from '../../lib/tour';

const require = createRequire(import.meta.url);
const sharp = require('sharp');

/**
 * Open Graph images, drawn at build time.
 *
 * A share card is the only part of this site many people will ever see — it is
 * what appears in a WhatsApp thread, a Slack channel or a search preview — so
 * it carries the facts rather than a logo: the title, the duration, the
 * altitude, the season and, where a price is explicitly verified, that price.
 *
 * Drawn as SVG and rasterised with Sharp. No headless browser, no font service,
 * no runtime cost.
 *
 * The typeface is deliberately a generic serif/sans stack rather than Bitter:
 * Sharp rasterises SVG text through the system fonts, and a webfont that is not
 * installed on the build machine falls back silently to something worse. A card
 * that renders identically everywhere beats one that matches the site on one
 * laptop.
 */
export async function getStaticPaths() {
  const paths: { params: { slug: string }; props: Record<string, unknown> }[] = [];

  for (const locale of locales) {
    const categories = await getCategories(locale);
    const tag = localeTags[locale];

    for (const tour of await getAllTours(locale)) {
      const d = tour.data;
      const { price } = commercial(d);
      const category = categories.find((entry) => entry.data.slug === d.category);
      const facts = [
        d.durationDays !== undefined
          ? `${d.durationDays} ${t(locale, 'units.days')}`
          : undefined,
        d.maxElevationM !== undefined
          ? `${new Intl.NumberFormat(tag).format(d.maxElevationM)} m`
          : undefined,
        seasonWindow(d.seasonMonths, tag),
        /* Verification is independent of editorial draft status. */
        price !== undefined
          ? `${t(locale, d.priceIndicative ? 'price.estimateFrom' : 'price.from')} ${d.currency} ${new Intl.NumberFormat(tag).format(price)}`
          : undefined,
      ].filter(Boolean) as string[];

      paths.push({
        params: { slug: `${locale}/tours/${d.slug}` },
        props: {
          locale,
          kind: category?.data.name ?? t(locale, 'nav.tours'),
          title: d.title,
          facts,
        },
      });
    }

    for (const destination of await getDestinations(locale)) {
      const d = destination.data;
      paths.push({
        params: { slug: `${locale}/destinations/${d.slug}` },
        props: {
          locale,
          kind: t(locale, 'nav.destinations'),
          title: d.name,
          facts: [
            d.elevationM !== undefined
              ? `${new Intl.NumberFormat(tag).format(d.elevationM)} m`
              : undefined,
            seasonWindow(d.bestMonths, tag),
          ].filter(Boolean) as string[],
        },
      });
    }
  }

  /* One default card per locale, for every page without a subject of its own —
     the homepage and hub pages. A page with no og:image at all
     shares as a bare link. */
  for (const locale of locales) {
    paths.push({
      params: { slug: `${locale}/default` },
      props: {
        locale,
        kind: t(locale, 'og.country'),
        title: await getCompanyName(),
        facts: [`${t(locale, 'guide.since')} 1997`, 'IFMGA', 'Tien Shan · Pamir'],
      },
    });
  }

  return paths;
}

const escape = (value: string) =>
  value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** Break a title onto lines that fit, measured roughly by character count. */
function wrap(text: string, perLine: number, maxLines: number): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = '';
  for (const word of words) {
    if (current && `${current} ${word}`.length > perLine) {
      lines.push(current);
      current = word;
      if (lines.length === maxLines) break;
    } else {
      current = current ? `${current} ${word}` : word;
    }
  }
  if (lines.length < maxLines && current) lines.push(current);
  const kept = lines.join(' ').length;
  if (lines.length === maxLines && text.length > kept) {
    lines[maxLines - 1] = `${lines[maxLines - 1]!.replace(/[,;:]$/, '')}…`;
  }
  return lines;
}

export const GET: APIRoute = async ({ props }) => {
  const { locale, kind, title, facts } = props as {
    locale: Locale;
    kind: string;
    title: string;
    facts: string[];
  };

  const W = 1200;
  const H = 630;
  const lines = wrap(title, 26, 3);
  const size = lines.length >= 3 ? 68 : lines.length === 2 ? 80 : 92;

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
  <rect width="${W}" height="${H}" fill="#14171f"/>
  <g stroke="#2a2f3d" stroke-width="1">
    ${[1, 2, 3, 4, 5].map((i) => `<line x1="0" y1="${i * 105}" x2="${W}" y2="${i * 105}"/>`).join('')}
    ${[1, 2, 3, 4, 5].map((i) => `<line x1="${i * 200}" y1="0" x2="${i * 200}" y2="${H}"/>`).join('')}
  </g>
  <rect x="0" y="0" width="${W}" height="8" fill="#d8a13f"/>
  <text x="72" y="118" font-family="Helvetica,Arial,sans-serif" font-size="24" fill="#d8a13f" letter-spacing="3">${escape(kind.toUpperCase())}</text>
  ${lines
    .map(
      (line, i) =>
        `<text x="72" y="${228 + i * (size + 14)}" font-family="Georgia,'Times New Roman',serif" font-size="${size}" font-weight="700" fill="#f4f1ea">${escape(line)}</text>`,
    )
    .join('')}
  <line x1="72" y1="${H - 132}" x2="${W - 72}" y2="${H - 132}" stroke="#2a2f3d" stroke-width="2"/>
  <text x="72" y="${H - 88}" font-family="'Courier New',monospace" font-size="28" fill="#b9b3a6" letter-spacing="1">${escape(facts.join('   ·   '))}</text>
  <text x="72" y="${H - 42}" font-family="Helvetica,Arial,sans-serif" font-size="22" fill="#6f6a60" letter-spacing="2">${escape((await getCompanyName()).toUpperCase())}  ·  ${escape(t(locale, 'og.since').toUpperCase())} 1997</text>
</svg>`;

  const png = await sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toBuffer();

  return new Response(png, {
    headers: {
      'Content-Type': 'image/png',
      'Cache-Control': 'public, max-age=31536000, immutable',
    },
  });
};

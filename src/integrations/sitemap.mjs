import { readdirSync, readFileSync, writeFileSync, statSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

/**
 * Sitemaps, split by content type and locale.
 *
 * Replaces @astrojs/sitemap, which emits one flat list in chunks of 45 000 and
 * has no notion of what a page *is*. Splitting by type and locale means a
 * crawler error report says "the Russian destination pages" rather than
 * "sitemap-0.xml", and it means `lastmod` can come from the content file each
 * page was built from rather than from the moment of the build.
 *
 * That last point is the one that matters. A build-time `lastmod` tells a
 * crawler every page changed every deploy, which is false, and being caught
 * lying about it is worse than omitting the field.
 *
 * Emits, under dist/:
 *   sitemap-index.xml          references every file below
 *   sitemap-<type>-<locale>.xml
 *   sitemap-images.xml         from src/pages/sitemap-images.xml.ts
 */

/** Route prefix → sitemap group. First match wins, so order is significant. */
const GROUPS = [
  { name: 'tours', test: (route) => route.startsWith('tours/') },
  { name: 'destinations', test: (route) => route.startsWith('destinations/') },
  { name: 'practical', test: (route) => route.startsWith('practical/') },
  { name: 'compare', test: (route) => route.startsWith('compare/') },
  { name: 'heritage', test: (route) => route.startsWith('heritage/') },
  { name: 'guides', test: (route) => route.startsWith('guides/') },
  { name: 'blog', test: (route) => route.startsWith('blog/') },
  { name: 'pages', test: () => true },
];

/** How often each kind of page actually changes, as a hint rather than a claim. */
const FREQUENCY = {
  tours: 'monthly',
  destinations: 'monthly',
  practical: 'monthly',
  compare: 'monthly',
  heritage: 'yearly',
  guides: 'yearly',
  blog: 'weekly',
  pages: 'monthly',
};

const PRIORITY = {
  tours: '0.9',
  destinations: '0.8',
  practical: '0.7',
  compare: '0.7',
  guides: '0.6',
  heritage: '0.5',
  blog: '0.5',
  pages: '0.6',
};

const xml = (value) =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

export default function sitemap({ locales, defaultLocale }) {
  return {
    name: 'ala-too:sitemap',
    hooks: {
      'astro:build:done': async ({ dir, pages, logger }) => {
        const out = fileURLToPath(dir);
        const site = process.env.SITE_URL ?? 'https://example.com';
        const origin = site.replace(/\/$/, '');

        /*
         * `lastmod` comes from the newest content file that could have produced
         * the page. Cheap and honest: the exact source file is not knowable
         * from here, but the collection directory is, and a page cannot be
         * older than the content it was built from.
         */
        const newestIn = (dirPath) => {
          if (!existsSync(dirPath)) return undefined;
          let newest = 0;
          const walk = (d) => {
            for (const entry of readdirSync(d, { withFileTypes: true })) {
              const full = join(d, entry.name);
              if (entry.isDirectory()) walk(full);
              else newest = Math.max(newest, statSync(full).mtimeMs);
            }
          };
          walk(dirPath);
          return newest > 0 ? new Date(newest).toISOString().slice(0, 10) : undefined;
        };

        const contentDates = Object.fromEntries(
          ['tours', 'destinations', 'practical', 'compare', 'films', 'guides', 'articles'].map(
            (name) => [name, newestIn(join(process.cwd(), 'src', 'content', name))],
          ),
        );
        const dateFor = (group) =>
          ({
            tours: contentDates.tours,
            destinations: contentDates.destinations,
            practical: contentDates.practical,
            compare: contentDates.compare,
            heritage: contentDates.films,
            guides: contentDates.guides,
            blog: contentDates.articles,
          })[group];

        /* Which pages exist, and which of them asked not to be indexed. */
        const entries = [];
        for (const page of pages) {
          const route = page.pathname.replace(/^\//, '');
          const file = join(out, route, 'index.html');
          if (!existsSync(file)) continue;

          const html = readFileSync(file, 'utf8');
          if (/<meta[^>]+name=["']robots["'][^>]*noindex/i.test(html)) continue;

          const withoutLocale = locales.reduce(
            (value, locale) =>
              value === `${locale}/` || value === locale
                ? ''
                : value.startsWith(`${locale}/`)
                  ? value.slice(locale.length + 1)
                  : value,
            route,
          );
          const locale =
            locales.find(
              (l) => route === `${l}/` || route === l || route.startsWith(`${l}/`),
            ) ?? defaultLocale;
          const group = GROUPS.find((g) => g.test(withoutLocale)).name;

          /* The alternates the page itself emits, so the sitemap and the head
             cannot disagree — one source of truth, checked by the audit. */
          const alternates = [...html.matchAll(/<link[^>]+rel=["']alternate["'][^>]*>/gi)]
            .map((tag) => ({
              hreflang: tag[0].match(/hreflang=["']([^"']+)["']/i)?.[1],
              href: tag[0].match(/href=["']([^"']+)["']/i)?.[1],
            }))
            .filter((a) => a.hreflang && a.href);

          entries.push({
            loc: `${origin}/${route}`,
            group,
            locale,
            alternates,
            lastmod: dateFor(group),
          });
        }

        const files = [];
        const byFile = new Map();
        for (const entry of entries) {
          const key = `sitemap-${entry.group}-${entry.locale}.xml`;
          byFile.set(key, [...(byFile.get(key) ?? []), entry]);
        }

        for (const [name, list] of [...byFile].sort()) {
          const body =
            `<?xml version="1.0" encoding="UTF-8"?>\n` +
            `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"\n` +
            `        xmlns:xhtml="http://www.w3.org/1999/xhtml">\n` +
            list
              .map(
                (entry) =>
                  `  <url>\n    <loc>${xml(entry.loc)}</loc>\n` +
                  (entry.lastmod ? `    <lastmod>${entry.lastmod}</lastmod>\n` : '') +
                  `    <changefreq>${FREQUENCY[entry.group]}</changefreq>\n` +
                  `    <priority>${PRIORITY[entry.group]}</priority>\n` +
                  entry.alternates
                    .map(
                      (a) =>
                        `    <xhtml:link rel="alternate" hreflang="${xml(a.hreflang)}" href="${xml(a.href)}"/>\n`,
                    )
                    .join('') +
                  `  </url>\n`,
              )
              .join('') +
            `</urlset>\n`;
          writeFileSync(join(out, name), body);
          files.push(name);
        }

        if (existsSync(join(out, 'sitemap-images.xml'))) files.push('sitemap-images.xml');

        const index =
          `<?xml version="1.0" encoding="UTF-8"?>\n` +
          `<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
          files
            .map((name) => `  <sitemap>\n    <loc>${origin}/${name}</loc>\n  </sitemap>\n`)
            .join('') +
          `</sitemapindex>\n`;
        writeFileSync(join(out, 'sitemap-index.xml'), index);

        logger.info(
          `${files.length} sitemaps, ${entries.length} indexable URLs — ` +
            [...byFile.keys()].map((n) => n.replace(/^sitemap-|\.xml$/g, '')).join(', '),
        );
      },
    },
  };
}

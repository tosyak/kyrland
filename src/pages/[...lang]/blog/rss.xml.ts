import type { APIRoute } from 'astro';
import { getArticles, getGuide } from '../../../lib/content';
import { locales, localeTags, t, type Locale } from '../../../i18n';
import { langParam, localizePath } from '../../../i18n/routing';

/**
 * The journal feed, one per locale.
 *
 * Per locale rather than one mixed feed, because a reader who subscribes in
 * German does not want four languages in their reader — and because a feed
 * that mixes languages has no honest value for `<language>`.
 */
export async function getStaticPaths() {
  return locales.map((locale) => ({ params: { lang: langParam(locale) }, props: { locale } }));
}

const xml = (value: string) =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

export const GET: APIRoute = async ({ props, site }) => {
  const { locale } = props as { locale: Locale };
  const origin = site ?? new URL('https://example.com');
  const articles = (await getArticles(locale)).sort(
    (a, b) => b.data.publishDate.getTime() - a.data.publishDate.getTime(),
  );

  /* A feed is a file, not a directory-shaped route, so strip the trailing
     slash the site-wide `trailingSlash: 'always'` adds. */
  const self = new URL(localizePath('/blog/rss.xml', locale), origin).href.replace(/\/$/, '');
  const home = new URL(localizePath('/blog/', locale), origin).href;

  const items = await Promise.all(
    articles.map(async (article) => {
      const author = await getGuide(article.data.author);
      const url = new URL(localizePath(`/blog/${article.data.slug}/`, locale), origin).href;
      return (
        `    <item>\n` +
        `      <title>${xml(article.data.title)}</title>\n` +
        `      <link>${url}</link>\n` +
        `      <guid isPermaLink="true">${url}</guid>\n` +
        `      <description>${xml(article.data.excerpt)}</description>\n` +
        `      <pubDate>${article.data.publishDate.toUTCString()}</pubDate>\n` +
        (author ? `      <dc:creator>${xml(author.data.name)}</dc:creator>\n` : '') +
        `      <category>${xml(article.data.category)}</category>\n` +
        `    </item>\n`
      );
    }),
  );

  const body =
    `<?xml version="1.0" encoding="UTF-8"?>\n` +
    `<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"\n` +
    `     xmlns:dc="http://purl.org/dc/elements/1.1/">\n` +
    `  <channel>\n` +
    `    <title>${xml(`${t(locale, 'feed.title')} · ${t(locale, 'site.name')}`)}</title>\n` +
    `    <link>${home}</link>\n` +
    `    <atom:link href="${self}" rel="self" type="application/rss+xml"/>\n` +
    `    <description>${xml(t(locale, 'feed.description'))}</description>\n` +
    `    <language>${localeTags[locale]}</language>\n` +
    `    <lastBuildDate>${(articles[0]?.data.publishDate ?? new Date()).toUTCString()}</lastBuildDate>\n` +
    items.join('') +
    `  </channel>\n` +
    `</rss>\n`;

  return new Response(body, {
    headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' },
  });
};

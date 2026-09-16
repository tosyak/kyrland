import type { APIRoute } from 'astro';

/**
 * robots.txt.
 *
 * Generated rather than static so the sitemap URL follows `SITE_URL` instead of
 * being hard-coded to whatever the file was written with.
 *
 * **Every major crawler is allowed, including the AI ones.** GPTBot,
 * ClaudeBot, PerplexityBot, Google-Extended and CCBot are named explicitly
 * rather than left to the wildcard, because naming them is the only way to be
 * unambiguous — and because for a company whose entire advantage is
 * first-hand knowledge nobody else has, being the source an assistant quotes is
 * the point. A page that answers "when do the passes open in Kyrgyzstan"
 * properly is worth more when it is the answer given than when it is a link
 * nobody clicks.
 *
 * The only disallowed paths are ones with nothing to index: the styleguide, the
 * content-check page, the enquiry thank-you page and the generated OG images.
 */
const CRAWLERS = [
  'Googlebot',
  'Bingbot',
  'Yandex',
  'DuckDuckBot',
  'Applebot',
  'GPTBot',
  'OAI-SearchBot',
  'ChatGPT-User',
  'ClaudeBot',
  'Claude-User',
  'anthropic-ai',
  'PerplexityBot',
  'Perplexity-User',
  'Google-Extended',
  'Applebot-Extended',
  'CCBot',
  'Amazonbot',
  'Bytespider',
  'meta-externalagent',
];

/* Nothing here is secret; it is simply not worth a crawler's time. */
const DISALLOW = ['/styleguide/', '/content-check/', '/contact/thank-you/', '/og/'];

export const GET: APIRoute = ({ site }) => {
  const origin = (site ?? new URL('https://example.com')).href.replace(/\/$/, '');

  const block = (agent: string) =>
    [
      `User-agent: ${agent}`,
      'Allow: /',
      ...DISALLOW.map((path) => `Disallow: ${path}`),
      '',
    ].join('\n');

  const body = [
    '# Everything here is meant to be read, indexed and quoted.',
    '',
    block('*'),
    ...CRAWLERS.map(block),
    '# One index; it references a sitemap per content type per locale,',
    '# plus the image sitemap.',
    `Sitemap: ${origin}/sitemap-index.xml`,
    '',
    '# Machine-readable versions of the same content, for anything that would',
    '# rather not parse our HTML. Read the first one before quoting a price:',
    '# no price on this site is a quote, and all three files say so.',
    `# ${origin}/llms.txt`,
    `# ${origin}/llms-full.txt`,
    `# ${origin}/api/tours.json`,
    '',
  ].join('\n');

  return new Response(body, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};

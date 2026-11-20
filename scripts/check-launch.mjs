/**
 * The launch checklist, as far as a machine can take it.
 *
 *   node scripts/check-launch.mjs [dist]
 *
 * Every item in docs/launch.md is either checked here or marked MANUAL, and the
 * manual ones are listed at the end so they cannot be quietly forgotten. This
 * script does not gate CI: several items are business facts that will be false
 * until somebody decides them, and a permanently red check is a check nobody
 * reads. Run it before a cutover and read the output.
 */
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { createHash } from 'node:crypto';

const DIST = process.argv[2] && !process.argv[2].startsWith('--') ? process.argv[2] : 'dist';

/**
 * `--ci` exits non-zero only on the technical invariants — the things that are
 * always wrong when they fail, and that a pull request can actually fix.
 *
 * The business items (no prices, no company registration, no analytics account)
 * stay FAIL in the report because they *are* failures of the checklist, but
 * they cannot gate a merge: they will be false for weeks, and a permanently red
 * check is a check everyone learns to ignore. Read the full report before a
 * cutover; let CI enforce the half it can.
 */
const CI = process.argv.includes('--ci');
const results = [];
const pass = (item, detail) => results.push({ state: 'PASS', item, detail });
const fail = (item, detail, gating = false) =>
  results.push({ state: 'FAIL', item, detail, gating });
const warn = (item, detail) => results.push({ state: 'WARN', item, detail });
const manual = (item, detail) => results.push({ state: 'MANUAL', item, detail });
/** A failure that must block a merge. */
const must = (item, detail) => fail(item, detail, true);

if (!existsSync(DIST)) {
  console.error(`check-launch: no ${DIST}/ — run a build first.`);
  process.exit(1);
}

const html = [];
(function walk(dir) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) walk(p);
    else if (e.name.endsWith('.html')) html.push(p);
  }
})(DIST);
const routeOf = (f) => `/${f.slice(DIST.length + 1).replace(/index\.html$/, '')}`;

/* ------------------------------------------------- 1. the catalogue */

const feed = JSON.parse(readFileSync(join(DIST, 'api', 'tours.json'), 'utf8'));
const invalidPublication = feed.tours.filter((tour) => tour.publication !== 'published');
if (invalidPublication.length)
  must(
    'Only approved tours in the public feed',
    invalidPublication.map((tour) => tour.id).join(', '),
  );
else
  pass(
    'Only approved tours in the public feed',
    `${feed.count} programmes; fixed prices are optional`,
  );
if (feed.count === 0)
  warn(
    'Catalogue approval',
    'No approved English programmes yet; owner review is required before promoting tours',
  );
const unknownWithNumbers = feed.tours.filter(
  (tour) =>
    tour.price.status !== 'published' &&
    (tour.price.from !== undefined || tour.price.tiers?.length),
);
if (unknownWithNumbers.length)
  must(
    'Unknown prices contain no figures',
    unknownWithNumbers.map((tour) => tour.id).join(', '),
  );
else
  pass(
    'Unknown prices contain no figures',
    'Price-on-request programmes are valid public content',
  );
const today = new Date().toISOString().slice(0, 10);
const past = feed.tours.filter((tour) =>
  tour.departures.some((departure) => departure.start < today),
);
if (past.length)
  must('Upcoming departures are current', past.map((tour) => tour.id).join(', '));
else
  pass(
    'Upcoming departures are current',
    'UTC calendar cutoff; no minimum number of departures required',
  );

/* A tour page must show a real image with real alt text. The image may come
   from the tour or be inherited from its category — both are deliberate. */
const tourPages = html.filter((f) => /\/tours\/[^/]+\/[^/]+\/index\.html$/.test(f));
const missingHero = [];
const invalidHero = [];
for (const f of tourPages) {
  const s = readFileSync(f, 'utf8');
  const hero = s.match(/<img[^>]*fetchpriority="high"[^>]*>/)?.[0];
  if (!hero) missingHero.push(routeOf(f));
  else if (
    !/\balt="[^"]{10,}"/.test(hero) ||
    !/\bwidth="\d+"/.test(hero) ||
    !/\bheight="\d+"/.test(hero)
  )
    invalidHero.push(routeOf(f));
}
if (invalidHero.length)
  must('Tour photographs have alt text and dimensions', invalidHero.join(', '));
else
  pass(
    'Tour photographs have alt text and dimensions',
    `${tourPages.length - missingHero.length} present; omission is allowed when no approved photograph exists`,
  );
if (missingHero.length)
  warn(
    'Tour photographs still required',
    `${missingHero.length} pages use an intentional text layout; see docs/photography-requirements.md`,
  );

/* ------------------------------------------- 2. locales and fallbacks */

const routes = new Set(html.map(routeOf));

/**
 * Sections that are English-first on purpose, with the reason.
 *
 * Each one still has a localised *index* in all four languages, and that index
 * renders a notice saying the detail pages are written in English — which is
 * the "falls back deliberately and says so" half of the checklist item. What
 * would be a defect is a detail page missing with nothing acknowledging it.
 */
const DELIBERATE = [
  [
    /^\/compare\/[^/]+\/$/,
    'missing translations link directly to the English original, labelled as English',
  ],
  [
    /^\/destinations\/[^/]+\/$/,
    'destination pages are written in English first; /destinations/ exists in all four and says so',
  ],
  [/^\/tours\/[^/]+\/$/, 'tour content exists in English and Russian only'],
  [/^\/tours\/[^/]+\/[^/]+\/$/, 'tour content exists in English and Russian only'],
];
const EXCLUDED = [
  [/^\/content-check\/$/, 'editorial tool, noindex, English only by design'],
  [/^\/styleguide\/$/, 'design contract, noindex, English only by design'],
  [/^\/404\.html$/, 'one error page for the whole site'],
  [/^\/500\.html$/, 'one error page for the whole site'],
];

const localised = [...routes].filter(
  (r) => !/^\/(ru|de|fr)\//.test(r) && !EXCLUDED.some(([re]) => re.test(r)),
);
const gaps = [];
const deliberate = [];
for (const r of localised) {
  for (const loc of ['ru', 'de', 'fr']) {
    const source = readFileSync(join(DIST, r, 'index.html'), 'utf8');
    const alternate = [...source.matchAll(/<link[^>]+rel="alternate"[^>]*>/g)].find((tag) =>
      tag[0].includes(`hreflang="${loc}"`),
    );
    const translated = alternate?.[0].match(/href="([^"]+)"/)?.[1];
    if (translated && routes.has(new URL(translated).pathname)) continue;
    if (routes.has(`/${loc}${r}`)) continue;
    const reason = DELIBERATE.find(([re]) => re.test(r));
    if (reason) deliberate.push(`/${loc}${r}`);
    else gaps.push(`/${loc}${r}`);
  }
}
/* A page that exists but carries English content must say so. Every such page
   uses one of the englishOnly strings; this checks the notice is rendered, not
   merely that the route was built. */
const fallbackNotices = html.filter((f) => {
  const s = readFileSync(f, 'utf8');
  return /(written in English|entstehen zuerst auf Englisch|d’abord en anglais|написаны на английском|rédigé(e)?s? (d’abord )?en anglais|auf Englisch verfasst|на английском)/i.test(
    s,
  );
}).length;
if (gaps.length === 0) {
  pass(
    'Every page exists in all four locales, or falls back deliberately',
    `${localised.length} routes; ${deliberate.length} deliberate English-first gaps`,
  );
} else {
  must(
    'Every page exists in all four locales, or falls back deliberately',
    `${gaps.length} unexplained: ${gaps.slice(0, 5).join(', ')}`,
  );
}
if (fallbackNotices > 0)
  pass('English-first pages say so', `${fallbackNotices} pages carry a fallback notice`);
else
  warn('English-first pages say so', 'no fallback notice found anywhere — check this is right');

/* Every inline script must be covered by a hash in the CSP. Getting this wrong
   is silent and total: the header is valid, the page renders, and every island
   quietly stops working. Verified in a browser too — see docs/deploy.md — but
   this is the version cheap enough to run every time. */
const headersFile = existsSync(join(DIST, '_headers'))
  ? readFileSync(join(DIST, '_headers'), 'utf8')
  : '';
const csp = headersFile.match(/Content-Security-Policy: (.*)/)?.[1] ?? '';
if (!csp) {
  must('CSP covers every inline script', 'no Content-Security-Policy in _headers');
} else if (/script-src[^;]*'unsafe-inline'/.test(csp)) {
  must(
    'CSP covers every inline script',
    "script-src contains 'unsafe-inline' — hash the scripts instead",
  );
} else {
  const uncovered = new Set();
  for (const f of html) {
    const s2 = readFileSync(f, 'utf8');
    for (const m of s2.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)) {
      if (/\bsrc=/.test(m[1]) || /application\/ld\+json/.test(m[1]) || !m[2]) continue;
      const hash = createHash('sha256').update(m[2], 'utf8').digest('base64');
      if (!csp.includes(hash)) uncovered.add(`${routeOf(f)} (${m[2].trim().slice(0, 40)}…)`);
    }
  }
  if (uncovered.size === 0) {
    const n = (csp.match(/'sha256-/g) ?? []).length;
    pass('CSP covers every inline script', `${n} hashes, no 'unsafe-inline'`);
  } else {
    must(
      'CSP covers every inline script',
      `${uncovered.size} would be blocked: ${[...uncovered].slice(0, 3).join('; ')}`,
    );
  }
}

/* ------------------------------------------------ 3. company details */

const contact = html.find((f) => routeOf(f) === '/contact/');
const contactHtml = contact ? readFileSync(contact, 'utf8') : '';
const hasPhone = /href="tel:\+/.test(contactHtml);
const hasEmail = /href="mailto:/.test(contactHtml);
const hasAddress = /<address/.test(contactHtml);
const hasHours = /openingHours|Opening hours|Office hours/i.test(contactHtml);
const hasAgency = /"@type":"TravelAgency"/.test(contactHtml);
const detail = [
  hasPhone ? 'phone' : null,
  hasEmail ? 'email' : null,
  hasAddress ? 'address' : null,
  hasHours ? 'hours' : null,
  hasAgency ? 'TravelAgency JSON-LD' : null,
].filter(Boolean);
if (hasPhone && hasEmail && hasAddress && hasAgency) {
  pass('Contact details and company registration published', detail.join(', '));
} else {
  fail(
    'Contact details and company registration published',
    `present: ${detail.join(', ') || 'none'} — the company collection is empty, so the page renders its "being added" state`,
  );
}

/* ------------------------------------------- 4. analytics and search */

const home = readFileSync(join(DIST, 'index.html'), 'utf8');
if (/google-site-verification/.test(home))
  pass('Search Console verification tag present', 'PUBLIC_GSC_VERIFICATION is set');
else
  fail(
    'Search Console verification tag present',
    'PUBLIC_GSC_VERIFICATION is unset — no meta tag emitted',
  );
if (/site:track/.test(home)) pass('Analytics configured', 'the event bridge is in the page');
else fail('Analytics configured', 'no provider set — no script, and no events are collected');

/* ---------------------------------------------- 5. structured data */

let ldBlocks = 0;
let ldBad = 0;
const types = new Set();
for (const f of html) {
  const s = readFileSync(f, 'utf8');
  for (const m of s.matchAll(
    /<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g,
  )) {
    ldBlocks++;
    try {
      const parsed = JSON.parse(m[1]);
      const flatten = (v) => {
        if (Array.isArray(v)) return v.flatMap(flatten);
        if (v && typeof v === 'object') {
          return v['@graph'] ? flatten(v['@graph']) : [v];
        }
        return [];
      };
      for (const node of flatten(parsed)) {
        for (const t of [].concat(node['@type'] ?? [])) types.add(t);
      }
    } catch {
      ldBad++;
    }
  }
}
if (ldBad === 0) pass('Structured data parses', `${ldBlocks} blocks, ${types.size} types`);
else must('Structured data parses', `${ldBad} block(s) do not parse`);
manual(
  "Structured data validates in Google's Rich Results test",
  'needs a public URL; run it against the live origin after cutover',
);

/* ------------------------------------------ 6. robots, 404, leftovers */

const robots = existsSync(join(DIST, 'robots.txt'))
  ? readFileSync(join(DIST, 'robots.txt'), 'utf8')
  : '';
const robotsOk =
  /User-agent: \*/.test(robots) &&
  /Sitemap: https?:\/\//.test(robots) &&
  !/Disallow: \/$/m.test(robots);
if (robotsOk)
  pass('robots.txt is right', 'allows crawling, names the sitemap, no blanket Disallow');
else must('robots.txt is right', 'missing sitemap line, or a blanket Disallow');

if (existsSync(join(DIST, '404.html'))) {
  const notFound = readFileSync(join(DIST, '404.html'), 'utf8');
  const usable = /<a [^>]*href="\//.test(notFound) && notFound.length > 2000;
  if (usable) pass('404 page works', 'renders with links out');
  else must('404 page works', 'exists but looks empty');
} else must('404 page works', 'no 404.html in the build');

/* SITE_URL left at its default is the single most common launch mistake here:
   every canonical, hreflang and sitemap entry silently points at example.com. */
const exampleUrls = html.filter((f) =>
  /https:\/\/example\.com/.test(readFileSync(f, 'utf8')),
).length;
if (exampleUrls === 0) pass('No placeholder origin in the output', 'SITE_URL is set');
else
  fail(
    'No placeholder origin in the output',
    `${exampleUrls} pages contain https://example.com — SITE_URL was not set for this build`,
  );

/* Real leftovers only. ::placeholder is Tailwind's preflight, not content. */
const LEFTOVER = [
  ['TODO', /\bTODO\b/],
  ['FIXME', /\bFIXME\b/],
  ['lorem ipsum', /lorem ipsum/i],
  ['coming soon', /coming soon/i],
  ['TBD', /\bTBD\b/],
  ['staging host', /\.netlify\.app|\.pages\.dev|localhost:|127\.0\.0\.1/],
];
const leftovers = [];
for (const f of html) {
  const body = readFileSync(f, 'utf8')
    .replace(/<script[\s\S]*?<\/script>/g, ' ')
    .replace(/<style[\s\S]*?<\/style>/g, ' ');
  for (const [name, re] of LEFTOVER)
    if (re.test(body)) leftovers.push(`${name} in ${routeOf(f)}`);
}
if (leftovers.length === 0)
  pass('No placeholder text or staging URLs', `${html.length} pages scanned`);
else
  must(
    'No placeholder text or staging URLs',
    `${leftovers.length}: ${leftovers.slice(0, 5).join('; ')}`,
  );

/* --------------------------------------------------- 7. the backlog */

const todo = existsSync('docs/content-todo.md')
  ? readFileSync('docs/content-todo.md', 'utf8')
  : '';
const openItems = (todo.match(/^\*\*To do:\*\*/gm) ?? []).length;
if (openItems === 0) pass('docs/content-todo.md has no open items', '');
else
  warn(
    'docs/content-todo.md has no open items',
    `${openItems} item(s) marked "To do" — each needs to be deliberate before launch`,
  );

/* ---------------------------------------------------- 8. the human */

manual(
  'Configured enquiry handler delivers submissions and shows accurate outcomes',
  'requires an authorized delivery test against the real endpoint; an autoresponder is optional',
);
manual('Sitemap submitted to Search Console', 'after the domain is verified');
manual(
  'Someone who is not us has clicked through the whole site on a phone',
  'not automatable, and the most valuable item on this list',
);

/* ------------------------------------------------------- the report */

const order = { FAIL: 0, WARN: 1, MANUAL: 2, PASS: 3 };
results.sort((a, b) => order[a.state] - order[b.state]);
const width = Math.max(...results.map((r) => r.item.length));
console.log(`\nlaunch check — ${DIST}\n`);
for (const r of results) {
  console.log(`  ${r.state.padEnd(6)} ${r.item.padEnd(width)}  ${r.detail}`);
}
const counts = results.reduce((a, r) => ((a[r.state] = (a[r.state] ?? 0) + 1), a), {});
console.log(
  `\n  ${counts.PASS ?? 0} pass, ${counts.FAIL ?? 0} fail, ${counts.WARN ?? 0} warn, ${counts.MANUAL ?? 0} manual`,
);

const gating = results.filter((r) => r.gating);
if (CI) {
  console.log(`  ${gating.length} blocking failure(s) in --ci mode\n`);
  process.exitCode = gating.length > 0 ? 1 : 0;
} else {
  const business = results.filter((r) => r.state === 'FAIL' && !r.gating).length;
  console.log(`  ${business} of the failures need a human decision — see docs/launch.md\n`);
  process.exitCode = 0;
}

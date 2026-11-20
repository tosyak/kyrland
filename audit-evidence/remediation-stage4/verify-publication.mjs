import assert from 'node:assert/strict';
import { readFileSync, writeFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, extname, resolve } from 'node:path';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
const evidence = resolve('audit-evidence/remediation-stage4');
const config = JSON.parse(readFileSync(join(evidence, 'workspaces.json'), 'utf8'));
const production = join(config.production, 'dist');
const preview = join(config.preview, 'dist');
const baseline = process.env.STAGE4_BASELINE ?? join(config.baseline, 'dist');
const read = (root, path) => readFileSync(join(root, path), 'utf8');
const walk = (dir) =>
  readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
const html = (root, route) => read(root, route.replace(/^\//, '') + 'index.html');
const noindex = (s) => /<meta name="robots" content="[^"]*noindex/.test(s);
const schemas = (s) =>
  [...s.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>(.*?)<\/script>/gs)].map((m) =>
    JSON.parse(m[1]),
  );
const nodes = (v) =>
  v && typeof v === 'object' ? [v, ...Object.values(v).flatMap(nodes)] : [];
const catalogue = (root) => JSON.parse(read(root, 'api/tours.json'));
const report = {};
const trip = '/tours/trekking/aksuu-traverse/';
const translated = '/ru/tours/trekking/perekhod-aksuu/';
const verified = '/tours/mountaineering/ala-kul-lake-trekking-and-ascent/';
const draftFile = walk(production).find((p) =>
  p.endsWith('/tours/classic/classic-program/index.html'),
);
assert.ok(draftFile);
assert.ok(noindex(readFileSync(draftFile, 'utf8')));
const prodFeed = catalogue(production);
assert.equal(prodFeed.count, 3);
assert.ok(
  prodFeed.tours.every((t) => t.publication === 'published' && t.bookingMethod === 'enquiry'),
);
assert.equal(
  prodFeed.tours.find((t) => t.id === 'aksuu-traverse').price.status,
  'not_published',
);
assert.equal(
  prodFeed.tours.find((t) => t.id === 'ala-kul-lake-trekking-and-ascent').price.from,
  65432,
);
assert.ok(prodFeed.tours.every((t) => t.departures.length === 0));
const sitemaps = walk(production)
  .filter((p) => /sitemap-.*\.xml$/.test(p))
  .map((p) => readFileSync(p, 'utf8'))
  .join('\n');
for (const route of [trip, translated, verified]) {
  const s = html(production, route);
  assert.ok(!noindex(s), route);
  assert.ok(s.includes(`rel="canonical" href="https://stage4-production.netlify.app${route}"`));
  assert.ok(sitemaps.includes(`<loc>https://stage4-production.netlify.app${route}</loc>`));
}
assert.ok(
  html(production, trip).includes(
    'href="https://stage4-production.netlify.app' + translated + '"',
  ),
);
assert.ok(
  html(production, translated).includes(
    'href="https://stage4-production.netlify.app' + trip + '"',
  ),
);
assert.ok(
  !schemas(html(production, trip))
    .flatMap(nodes)
    .some((n) => n['@type'] === 'Offer'),
);
const offer = schemas(html(production, verified))
  .flatMap(nodes)
  .find((n) => n['@type'] === 'Offer');
assert.equal(offer.price, 65432);
assert.equal(offer.availability, undefined);
assert.ok(!read(production, '_headers').includes('X-Robots-Tag: noindex'));
assert.ok(read(preview, '_headers').includes('X-Robots-Tag: noindex, nofollow'));
assert.ok(html(preview, trip).includes('https://stage4-preview.netlify.app' + trip));
assert.equal(catalogue(baseline).count, 0);
assert.equal((html(baseline, '/tours/').match(/data-tour\b/g) ?? []).length, 0);
assert.ok(noindex(html(baseline, trip)));
assert.ok(!html(baseline, trip).includes('data-tour-bar'));
assert.ok(!html(baseline, trip).includes('/contact/?tour=aksuu-traverse'));
for (const lang of ['ru', 'de', 'fr']) {
  for (const section of ['practical', 'compare', 'heritage']) {
    for (const file of walk(join(baseline, section)).filter(
      (p) => p.endsWith('/index.html') && p !== join(baseline, section, 'index.html'),
    )) {
      const route = '/' + file.slice(baseline.length + 1).replace(/index.html$/, '');
      assert.ok(!existsSync(join(baseline, lang, route, 'index.html')));
      assert.ok(read(baseline, '_redirects').includes(`/${lang}${route}  ${route}  301`));
    }
  }
}
// The synthetic translated practical route is reciprocal and canonical to itself.
assert.ok(html(production, '/practical/when-to-visit/').includes('/ru/practical/kogda-ekhat/'));
assert.ok(
  html(production, '/ru/practical/kogda-ekhat/').includes(
    'rel="canonical" href="https://stage4-production.netlify.app/ru/practical/kogda-ekhat/"',
  ),
);
report.artifacts = {
  baselinePages: walk(baseline).filter((p) => p.endsWith('.html')).length,
  approvedEnglishTours: prodFeed.count,
  approvedWithoutPrice: true,
  verifiedOffer: true,
  draftExcluded: true,
  reciprocalLocalizedSlugs: true,
  productionAndPreviewPolicies: true,
};

let require = createRequire(import.meta.url);
for (const name of ['@lhci/cli', '@lhci/utils', 'lighthouse'])
  require = createRequire(require.resolve(`${name}/package.json`));
const { default: puppeteer } = await import(require.resolve('puppeteer-core'));
let active = production;
const base = 'http://127.0.0.1:4360';
const server = createServer((req, res) => {
  if (req.method !== 'GET') {
    res.writeHead(405);
    res.end();
    return;
  }
  const path = new URL(req.url, base).pathname;
  const rule = read(active, '_redirects')
    .split('\n')
    .map((line) => line.trim().split(/\s+/))
    .find((row) => row[0] === path);
  if (rule) {
    res.writeHead(Number(rule[2]), { Location: rule[1] });
    res.end();
    return;
  }
  let file = resolve(active, '.' + decodeURIComponent(path));
  if (!file.startsWith(active + '/')) file = join(active, 'index.html');
  try {
    if (statSync(file).isDirectory()) file = join(file, 'index.html');
    res.writeHead(200, {
      'Content-Type':
        {
          '.html': 'text/html; charset=utf-8',
          '.js': 'text/javascript',
          '.css': 'text/css',
          '.svg': 'image/svg+xml',
          '.woff2': 'font/woff2',
        }[extname(file)] ?? 'application/octet-stream',
    });
    res.end(readFileSync(file));
  } catch {
    res.writeHead(404);
    res.end();
  }
});
await new Promise((resolve) => server.listen(4360, '127.0.0.1', resolve));
const browser = await puppeteer.launch({
  executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  headless: true,
  args: ['--no-sandbox', '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1'],
});
try {
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(String(error)));
  const go = (path) => page.goto(base + path, { waitUntil: 'networkidle0' });
  const link = (lang) => `header a[data-track-to="${lang}"]`;
  const href = (lang) => page.$eval(link(lang), (a) => a.getAttribute('href'));
  for (const width of [390, 1440]) {
    await page.setViewport({ width, height: 900 });
    await go('/tours/?category=trekking&month=7&sort=price-desc&email=private#programmes');
    const ru = new URL(await href('ru'), base);
    assert.equal(ru.pathname, '/ru/tours/');
    assert.equal(ru.search, '?category=trekking&month=7&sort=price-desc');
    assert.equal(ru.hash, '#programmes');
    await go(ru.pathname + ru.search + ru.hash);
    assert.equal(await page.$eval('#f-category', (el) => el.value), 'trekking');
    assert.equal(await page.$eval('#f-sort', (el) => el.value), 'price-desc');
    await page.screenshot({
      path: join(evidence, `catalogue-ru-${width}.png`),
      fullPage: false,
    });
    assert.ok(!(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)));
    const de = new URL(await href('de'), base);
    assert.equal(de.searchParams.get('context'), 'adjusted');
    assert.ok(!de.searchParams.has('category'));
    await go(de.pathname + de.search + de.hash);
    assert.ok(await page.$('a[href="/tours/"]'));
    assert.equal(await page.$eval('[data-language-context-notice]', (el) => el.hidden), false);
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.screenshot({
      path: join(evidence, `catalogue-de-${width}.png`),
      fullPage: false,
    });
  }
  await page.setViewport({ width: 390, height: 900 });
  await go(trip);
  await page.click('[data-menu-toggle]');
  await page.screenshot({
    path: join(evidence, 'language-fallback-menu-390.png'),
    fullPage: false,
  });
  await Promise.all([
    page.waitForNavigation({ waitUntil: 'networkidle0' }),
    page.click('[data-menu-panel] a[data-track-to="ru"]'),
  ]);
  assert.equal(new URL(page.url()).pathname, translated);
  await go(trip + '#overview');
  const ruTrip = new URL(await href('ru'), base);
  assert.equal(ruTrip.pathname, translated);
  assert.equal(ruTrip.hash, '#overview');
  const deTrip = new URL(await href('de'), base);
  assert.equal(deTrip.pathname, trip);
  assert.ok((await page.$eval(link('de'), (el) => el.textContent)).includes('→EN'));
  await go(translated + '#missing-section');
  assert.equal(new URL(await href('en'), base).searchParams.get('context'), 'adjusted');
  assert.equal(new URL(await href('en'), base).hash, '');
  await go('/contact/?tour=aksuu-traverse&email=private&message=private');
  assert.equal(await page.$eval('#enq-tour', (el) => el.value), 'aksuu-traverse');
  const ruContact = new URL(await href('ru'), base);
  assert.equal(ruContact.search, '?tour=perekhod-aksuu');
  await go(ruContact.pathname + ruContact.search);
  assert.equal(await page.$eval('#enq-tour', (el) => el.value), 'perekhod-aksuu');
  const frContact = new URL(await href('fr'), base);
  assert.equal(frContact.search, '?tour=aksuu-traverse');
  await go(frContact.pathname + frContact.search);
  assert.equal(await page.$eval('#enq-tour', (el) => el.value), 'aksuu-traverse');
  assert.equal(await page.$eval('#enq-tour option:checked', (el) => el.lang), 'en');
  await page.screenshot({ path: join(evidence, 'contact-fr.png'), fullPage: false });
  await go('/practical/#when-to-visit');
  assert.equal(new URL(await href('ru'), base).hash, '#kogda-ekhat');
  await go('/ru/practical/');
  assert.ok(await page.$('a[href="/practical/visas-and-entry/"][hreflang="en"]'));
  assert.ok(await page.$('a[href="/ru/practical/kogda-ekhat/"]'));
  await page.screenshot({ path: join(evidence, 'practical-ru.png'), fullPage: false });
  await go('/practical/visas-and-entry/');
  assert.equal(new URL(await href('ru'), base).pathname, '/practical/visas-and-entry/');
  await go('/ru/practical/visas-and-entry/');
  assert.equal(new URL(page.url()).pathname, '/practical/visas-and-entry/');
  const nojs = await browser.newPage();
  await nojs.setJavaScriptEnabled(false);
  await nojs.goto(base + translated);
  assert.equal(new URL(await nojs.$eval(link('en'), (el) => el.href)).pathname, trip);
  await nojs.goto(base + '/de/tours/');
  assert.ok(await nojs.$('a[href="/tours/"]'));
  assert.ok(await nojs.$('a[href="/de/contact/"]'));
  await nojs.close();
  active = baseline;
  await go('/de/tours/');
  assert.equal((await page.$$('[data-tour]')).length, 0);
  await page.screenshot({ path: join(evidence, 'baseline-empty-de.png'), fullPage: false });
  assert.deepEqual(errors, []);
  report.browser = {
    mobileAndDesktop: true,
    catalogueFiltersAndSort: true,
    existingAndMissingAnchors: true,
    localizedTourSlug: true,
    englishFallback: true,
    contactContext: true,
    noJavaScriptNavigation: true,
    errors,
  };
} finally {
  await browser.close();
  await new Promise((resolve) => server.close(resolve));
}
writeFileSync(
  join(evidence, 'verification-results.json'),
  JSON.stringify(report, null, 2) + '\n',
);
console.log(JSON.stringify(report, null, 2));

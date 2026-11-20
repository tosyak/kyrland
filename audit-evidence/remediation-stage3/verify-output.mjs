import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join, extname, relative, resolve } from 'node:path';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
const ROOT = process.cwd();
const EVIDENCE = join(ROOT, 'audit-evidence/remediation-stage3');
const config = JSON.parse(readFileSync(join(EVIDENCE, 'workspaces.json'), 'utf8'));
const baseline = process.env.STAGE3_DIST ?? join(config.baseline, 'dist');
const verified = join(config.verified, 'dist');
const previous = join(
  JSON.parse(readFileSync('audit-evidence/remediation-stage2/workspaces.json', 'utf8')).base,
  'unavailable/dist',
);
const origin = 'https://stage3-check.invalid';
const report = {
  pages: 0,
  tourPages: 0,
  staleBrandFiles: [],
  amountContexts: [],
  locales: [],
  fixture: {},
};
const walk = (dir) =>
  readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
const schemas = (html) =>
  [...html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>(.*?)<\/script>/gs)].map(
    (m) => JSON.parse(m[1]),
  );
const nodes = (value) =>
  value && typeof value === 'object' ? [value, ...Object.values(value).flatMap(nodes)] : [];
const noindex = (html) => /<meta name="robots" content="[^"]*noindex/.test(html);
for (const file of walk(baseline)) {
  if (!/\.(html|json|txt|xml|js|css)$/.test(file)) continue;
  const body = readFileSync(file, 'utf8');
  const path = relative(baseline, file);
  if (/Ala[- ]?Too Guides|alatooguides\.com/i.test(body)) report.staleBrandFiles.push(path);
  if (!file.endsWith('.html')) continue;
  report.pages++;
  const all = schemas(body).flatMap(nodes);
  const agency = all.find(
    (n) => Array.isArray(n['@type']) && n['@type'].includes('TravelAgency'),
  );
  assert.equal(agency.name, 'Kyrgyzland', path);
  assert.equal(agency['@id'], origin + '/#organisation', path);
  assert.equal(agency.founder, undefined, path);
  for (const obj of all) {
    for (const key of ['publisher', 'provider'])
      if (obj[key]?.['@type'] === 'Organization')
        assert.equal(obj[key]['@id'], origin + '/#organisation', path);
  }
  assert.ok(body.includes('>Kyrgyzland</span>'), path);
  assert.ok(!all.some((n) => n['@type'] === 'Offer'), path);
  const canonical = body.match(/<link rel="canonical" href="([^"]+)"/);
  assert.ok(canonical?.[1].startsWith(origin + '/'), path);
  const og = body.match(/<meta property="og:url" content="([^"]+)"/);
  assert.ok(og?.[1].startsWith(origin + '/'), path);
  assert.equal(noindex(body), noindex(readFileSync(join(previous, path), 'utf8')), path);
  assert.ok(!/\bdata-price=/.test(body), path);
  if (all.some((n) => n['@type'] === 'TouristTrip')) {
    report.tourPages++;
    const expected = path.startsWith('ru/') ? 'Стоимость по запросу' : 'Price on request';
    assert.ok(body.includes(expected), path);
    assert.ok(!/<time datetime="2026-/.test(body), path);
    assert.ok(
      !/(?:€|\$|USD|EUR)\s*[\d]|[\d]\s*(?:€|USD|EUR)/.test(
        body.replace(/<script[\s\S]*?<\/script>/g, ''),
      ),
      path,
    );
  }
  // Known demo numeric matches are logged with context; altitude and specimen figures are not offers.
  for (const match of body
    .replace(/<script[\s\S]*?<\/script>/g, '')
    .matchAll(/(?:€|\$)\s*(?:690|1[,. ]180)|(?:690|1[,. ]180)\s*€/g)) {
    report.amountContexts.push({
      path,
      context: body
        .replace(/<script[\s\S]*?<\/script>/g, '')
        .slice(Math.max(0, match.index - 65), match.index + 90),
    });
  }
}
assert.deepEqual(report.staleBrandFiles, []);
const feed = JSON.parse(readFileSync(join(baseline, 'api/tours.json'), 'utf8'));
assert.equal(feed.publisher.name, 'Kyrgyzland');
assert.equal(feed.publisher.url, origin + '/');
for (const tour of feed.tours) {
  assert.equal(tour.price.status, 'not_published');
  assert.equal(tour.price.from, undefined);
  assert.deepEqual(tour.departures, []);
  assert.equal(tour.bookable, false);
}
report.feedTours = feed.tours.length;
for (const file of ['llms.txt', 'llms-full.txt'])
  assert.ok(readFileSync(join(baseline, file), 'utf8').startsWith('# Kyrgyzland'));
const fixtureFeed = JSON.parse(readFileSync(join(verified, 'api/tours.json'), 'utf8'));
const trip = fixtureFeed.tours.find((t) => t.id === 'aksuu-traverse');
assert.equal(trip.price.from, 54321);
assert.equal(trip.price.tiers[0].perPerson, 54322);
assert.equal(trip.bookable, false);
assert.equal(trip.departures.length, 5);
assert.ok(trip.departures.every((d) => d.start.startsWith('2100-') && d.priceFrom === 54323));
assert.ok(readFileSync(join(verified, 'llms-full.txt'), 'utf8').includes('54321'));
const fixtureHtml = readFileSync(
  join(verified, 'tours/trekking/aksuu-traverse/index.html'),
  'utf8',
);
assert.ok(noindex(fixtureHtml));
assert.ok(
  !schemas(fixtureHtml)
    .flatMap(nodes)
    .some((n) => n['@type'] === 'Offer'),
);
const agency = schemas(fixtureHtml)
  .flatMap(nodes)
  .find((n) => Array.isArray(n['@type']) && n['@type'].includes('TravelAgency'));
assert.deepEqual(agency.founder, [
  { '@type': 'Person', '@id': origin + '/about/#alexander', name: 'Alexander Danichkin' },
]);
assert.ok(readFileSync(join(verified, 'about/index.html'), 'utf8').includes('id="alexander"'));
report.fixture = {
  price: trip.price.from,
  tier: trip.price.tiers[0].perPerson,
  upcomingDepartures: trip.departures.length,
  draftNoindex: true,
  offerOmitted: true,
  explicitFounder: agency.founder,
};

let require = createRequire(import.meta.url);
for (const name of ['@lhci/cli', '@lhci/utils', 'lighthouse'])
  require = createRequire(require.resolve(`${name}/package.json`));
const { default: puppeteer } = await import(require.resolve('puppeteer-core'));
let active = baseline;
const server = createServer((req, res) => {
  const pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
  let file = resolve(active, '.' + pathname);
  if (!file.startsWith(active + '/')) file = join(active, 'index.html');
  try {
    if (statSync(file).isDirectory()) file = join(file, 'index.html');
    const type =
      {
        '.html': 'text/html',
        '.css': 'text/css',
        '.js': 'text/javascript',
        '.png': 'image/png',
        '.jpg': 'image/jpeg',
        '.svg': 'image/svg+xml',
        '.woff2': 'font/woff2',
      }[extname(file)] ?? 'application/octet-stream';
    res.writeHead(200, { 'Content-Type': type });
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
  for (const locale of ['en', 'ru', 'de', 'fr']) {
    const prefix = locale === 'en' ? '' : `/${locale}`;
    await page.goto(`http://127.0.0.1:4360${prefix}/`, { waitUntil: 'networkidle0' });
    const identity = await page.evaluate(() => ({
      title: document.title,
      logo: document.querySelector('header .site-mark')?.textContent.trim(),
      og: document.querySelector('meta[property="og:site_name"]')?.content,
      footer: document.querySelector('footer')?.textContent.includes('Kyrgyzland'),
    }));
    assert.equal(identity.logo, 'Kyrgyzland');
    assert.ok(identity.title.includes('Kyrgyzland'));
    assert.ok(identity.footer);
    report.locales.push({ locale, ...identity });
  }
  const route = '/tours/trekking/aksuu-traverse/';
  for (const width of [390, 1440]) {
    await page.setViewport({ width, height: 900 });
    await page.goto('http://127.0.0.1:4360' + route, { waitUntil: 'networkidle0' });
    const visible = await page.evaluate(() => ({
      text: document.querySelector('main').innerText,
      overflow: document.documentElement.scrollWidth > innerWidth,
    }));
    assert.ok(visible.text.includes('Price on request'));
    assert.ok(!visible.overflow);
    await page.screenshot({ path: join(EVIDENCE, `tour-${width}.png`), fullPage: true });
  }
  active = verified;
  await page.goto('http://127.0.0.1:4360' + route, { waitUntil: 'networkidle0' });
  const text = await page.$eval('main', (el) => el.innerText);
  for (const value of ['54,321', '54,322', '54,323']) assert.ok(text.includes(value), value);
  assert.ok(!(await page.$('time[datetime="2000-01-01"]')));
  assert.ok(await page.$('time[datetime="2100-02-01"]'));
  await page.screenshot({ path: join(EVIDENCE, 'verified-fixture.png'), fullPage: true });
  await page.goto('http://127.0.0.1:4360/tours/', { waitUntil: 'networkidle0' });
  const select = '[data-catalog-filters] select[data-filter="sort"]';
  for (const order of ['price-asc', 'price-desc']) {
    await page.select(select, order);
    const values = await page.$$eval('[data-catalog-grid] [data-tour]', (els) =>
      els.filter((el) => !el.hidden).map((el) => el.getAttribute('data-price')),
    );
    assert.equal(values[0], '54321');
    assert.ok(values.slice(1).every((v) => v === null));
  }
  report.fixture.browserSorting = 'verified first, unknown last in both directions';
} finally {
  await browser.close();
  await new Promise((resolve) => server.close(resolve));
}
writeFileSync(join(EVIDENCE, 'output-results.json'), JSON.stringify(report, null, 2) + '\n');
console.log(JSON.stringify(report, null, 2));

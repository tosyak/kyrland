import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
const c = JSON.parse(readFileSync('audit-evidence/remediation-stage5/workspaces.json', 'utf8'));
const read = (name, path) => readFileSync(join(c[name], 'dist', path), 'utf8');
const walk = (dir) =>
  readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
for (const locale of ['', 'ru/', 'de/', 'fr/']) {
  const page = read('after', locale + 'blog/acclimatising-properly/index.html');
  assert.match(page, /noindex/);
  assert.match(page, /data-article-body/);
  assert.doesNotMatch(
    read('after', locale + 'blog/index.html'),
    /href="[^"]*blog\/acclimatising-properly/,
  );
  assert.doesNotMatch(read('after', locale + 'blog/rss.xml'), /<item>/);
  const home = read('after', locale + 'index.html');
  assert.doesNotMatch(
    home,
    /href="[^"]*practical\/(visas-and-entry|when-to-visit|money-and-costs)\//,
  );
  assert.match(home, /href="[^"]*contact\//);
}
const actualBody = read('after', 'blog/acclimatising-properly/index.html');
assert.match(actualBody, /Our route breaks that rule/);
assert.doesNotMatch(actualBody, /6 min read/);
const paths = ['blog/journey-notes-test/', 'ru/blog/zametki-test/'];
for (const route of paths) {
  const page = read('fixture', route + 'index.html');
  assert.doesNotMatch(page, /<meta name="robots" content="[^"]*noindex/);
  assert.match(page, /A body heading absent from the excerpt/);
  assert.match(page, /This second paragraph proves/);
  assert.match(page, /<li>Second detail from the body<\/li>/);
  assert.ok(
    page.includes(`rel="canonical" href="https://stage5-production.netlify.app/${route}"`),
  );
  for (const alt of paths)
    assert.ok(page.includes(`href="https://stage5-production.netlify.app/${alt}"`));
}
for (const locale of ['', 'ru/']) {
  assert.match(read('fixture', locale + 'blog/rss.xml'), /<item>/);
  assert.match(read('fixture', locale + 'blog/index.html'), /Editorial fixture journey notes/);
}
for (const locale of ['de/', 'fr/']) {
  const index = read('fixture', locale + 'blog/index.html');
  assert.match(index, /href="\/blog\/journey-notes-test\/"/);
  assert.match(index, /\(English\)/);
}
for (const locale of ['', 'ru/', 'de/', 'fr/']) {
  const home = read('fixture', locale + 'index.html');
  for (const slug of ['visas-and-entry', 'when-to-visit', 'money-and-costs'])
    assert.ok(home.includes(`href="/practical/${slug}/"`));
  if (locale) assert.match(home, /\(English\)/);
}
const maps = walk(join(c.fixture, 'dist'))
  .filter((p) => /sitemap.*\.xml$/.test(p))
  .map((p) => readFileSync(p, 'utf8'))
  .join('');
assert.ok(maps.includes('/blog/journey-notes-test/'));
assert.ok(!maps.includes('/blog/acclimatising-properly/'));
const feed = JSON.parse(read('fixture', 'api/tours.json'));
assert.equal(feed.count, 1);
assert.equal(feed.tours[0].price.status, 'not_published');
for (const route of [
  'index.html',
  'about/index.html',
  'guesthouse/index.html',
  'tours/trekking/index.html',
  'tours/trekking/aksuu-traverse/index.html',
]) {
  const page = read('after', route);
  assert.doesNotMatch(
    page,
    /<img[^>]+\/(?:pass\.|portrait-[1-4]|portrait-olga|portrait-vitali|felt\.|jailoo\.|ridge-now\.)/,
  );
}
console.log(
  'Full article body, approval, RSS, localized slugs, labelled fallbacks, planning references, sitemap, commercial rules and photograph exclusions: passed.',
);

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const locales = ['en', 'ru', 'de', 'fr'];
const collections = [
  'tours',
  'categories',
  'destinations',
  'practical',
  'compare',
  'guesthouse',
  'guides',
  'films',
  'articles',
];
// Retired sections retain their source records, without public pages.
const pageCollections = collections.filter(
  (collection) => !['films', 'articles', 'practical'].includes(collection),
);
const field = (text, key) => text.match(new RegExp(`^${key}:\\s*([^\\n]+)`, 'm'))?.[1]?.trim();
const entries = (collection, locale) =>
  readdirSync(`src/content/${collection}/${locale}`)
    .filter((name) => name.endsWith('.md'))
    .map((name) => {
      const source = readFileSync(`src/content/${collection}/${locale}/${name}`, 'utf8');
      return {
        slug: field(source, 'slug'),
        category: field(source, 'category'),
        draft: field(source, 'draft') !== 'false',
        source,
      };
    });
const route = (collection, entry) => {
  if (collection === 'tours') return `tours/${entry.category}/${entry.slug}/`;
  if (collection === 'categories') return `tours/${entry.slug}/`;
  if (collection === 'guesthouse') return 'guesthouse/';
  if (collection === 'guides') return 'about/';
  return `${collection}/${entry.slug}/`;
};
const path = (locale, suffix) => `/${locale === 'en' ? '' : locale + '/'}${suffix}`;
const html = (pathname) => readFileSync(join('dist', pathname, 'index.html'), 'utf8');

test('every content identity has all four language records', () => {
  for (const collection of collections) {
    const expected = entries(collection, 'en')
      .map((entry) => entry.slug)
      .sort();
    for (const locale of locales) {
      const translated = entries(collection, locale);
      assert.deepEqual(
        translated.map((entry) => entry.slug).sort(),
        expected,
        `${collection}/${locale}`,
      );
      for (const entry of translated) {
        assert.equal(field(entry.source, 'locale'), locale);
        assert.doesNotMatch(
          entry.source,
          /ZX(?:Q|URL)\d+ZX/,
          `${collection}/${locale}/${entry.slug}`,
        );
      }
    }
  }
});

test('built content pages provide direct language links without English fallback', () => {
  for (const collection of pageCollections)
    for (const locale of locales)
      for (const entry of entries(collection, locale)) {
        const suffix = route(collection, entry),
          page = path(locale, suffix),
          body = html(page);
        assert.match(body, new RegExp(`<html[^>]+lang="${locale}"`), page);
        assert.doesNotMatch(body, /data-language-fallback="en"/, page);
        for (const sibling of locales)
          assert.ok(body.includes(`href="${path(sibling, suffix)}"`), `${page} → ${sibling}`);
      }
});

test('translations preserve publication state and exclude drafts from search', () => {
  const sitemap = readdirSync('dist')
    .filter((name) => /^sitemap.*\.xml$/.test(name))
    .map((name) => readFileSync(join('dist', name), 'utf8'))
    .join('\n');
  for (const collection of ['tours', 'practical', 'articles'])
    for (const source of entries(collection, 'en')) {
      for (const locale of locales) {
        const translated = entries(collection, locale).find(
          (entry) => entry.slug === source.slug,
        );
        assert.equal(translated.draft, source.draft, `${collection}/${locale}/${source.slug}`);
        if (!pageCollections.includes(collection)) continue;
        const page = path(locale, route(collection, translated)),
          body = html(page);
        if (source.draft) {
          assert.match(body, /name="robots" content="[^"]*noindex/, page);
          assert.ok(!sitemap.includes(page + '</loc>'), `${page} must not be indexed`);
        } else {
          assert.doesNotMatch(body, /name="robots" content="[^"]*noindex/, page);
        }
      }
    }
});

test('all glossary definitions and groups are translated with stable identifiers', async () => {
  const { TERMS, GLOSSARY_GROUPS } = await import('../src/data/glossary.ts');
  const translations = JSON.parse(readFileSync('src/data/glossary-translations.json', 'utf8'));
  for (const locale of locales.filter((locale) => locale !== 'en')) {
    const vocabulary = translations[locale];
    assert.deepEqual(
      vocabulary.terms.map((term) => term.term),
      TERMS.map((term) => term.term),
    );
    assert.deepEqual(
      vocabulary.groups.map((group) => group.id),
      GLOSSARY_GROUPS.map((group) => group.id),
    );
    for (const [index, term] of vocabulary.terms.entries()) {
      assert.equal(term.group, TERMS[index].group);
      assert.notEqual(term.definition, TERMS[index].definition);
    }
  }
});

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { isPublished, translationKey } from '../src/lib/publication.mjs';
import { commercial } from '../src/lib/commercial.mjs';
import { contextUrl } from '../src/lib/navigation-context.mjs';

test('editorial permission is independent of price verification and translation', () => {
  for (const priceProvisional of [true, false]) {
    assert.equal(isPublished({ draft: false, priceProvisional }), true);
    assert.equal(isPublished({ draft: true, priceProvisional }), false);
  }
  assert.equal(isPublished({ priceFrom: 100, locale: 'ru' }), false);
  assert.equal(
    commercial({ draft: false, priceProvisional: true, priceFrom: 100 }).price,
    undefined,
  );
  assert.equal(
    commercial({ draft: false, priceProvisional: false, priceFrom: 100 }).price,
    100,
  );
  assert.equal(isPublished({ draft: false }), true);
});

test('translation relationships allow localized slugs without changing legacy identities', () => {
  assert.equal(translationKey({ slug: 'aksuu' }), 'aksuu');
  assert.equal(translationKey({ slug: 'aksuu-ru', translationKey: 'aksuu' }), 'aksuu');
});
const en = {
  values: {
    tour: { aksuu: 'trip-1' },
    category: { trekking: 'walking' },
    month: { 7: '7' },
    sort: { 'price-desc': 'price-desc' },
  },
  anchors: ['programmes', 'overview'],
};
const ru = {
  values: {
    tour: { 'aksuu-ru': 'trip-1' },
    category: { pokhody: 'walking' },
    month: { 7: '7' },
    sort: { 'price-desc': 'price-desc' },
  },
  anchors: ['programmes', 'overview'],
};
test('approved tour and supported filter identities map between locales; no arbitrary parameters', () => {
  assert.equal(
    contextUrl('/contact/?tour=aksuu&email=private&token=secret', '/ru/contact/', en, ru),
    '/ru/contact/?tour=aksuu-ru',
  );
  assert.equal(
    contextUrl(
      '/tours/?category=trekking&month=7&sort=price-desc#programmes',
      '/ru/tours/',
      en,
      ru,
    ),
    '/ru/tours/?category=pokhody&month=7&sort=price-desc#programmes',
  );
  assert.equal(
    contextUrl('/ru/contact/?tour=aksuu-ru', '/contact/', ru, en),
    '/contact/?tour=aksuu',
  );
});
test('missing translated context is omitted with an explicit adjustment message', () => {
  assert.equal(
    contextUrl('/tours/?category=trekking&month=7#programmes', '/de/tours/', en, {
      values: {},
      anchors: ['programmes'],
    }),
    '/de/tours/?context=adjusted#programmes',
  );
  assert.equal(
    contextUrl('/about/#absent', '/ru/about/', en, ru),
    '/ru/about/?context=adjusted',
  );
  assert.equal(contextUrl('/about/#overview', '/ru/about/', en, ru), '/ru/about/#overview');
});
test('invalid values and personal data never become language-link parameters', () => {
  assert.equal(
    contextUrl(
      '/contact/?tour=not-approved&name=private&message=private',
      '/fr/contact/',
      en,
      ru,
    ),
    '/fr/contact/',
  );
  assert.equal(
    contextUrl('/tours/?category=bogus&sort=bogus&tracking=x', '/ru/tours/', en, ru),
    '/ru/tours/',
  );
});
test('English fallback preserves supported context using English values', () => {
  assert.equal(
    contextUrl('/ru/contact/?tour=aksuu-ru', '/de/contact/', ru, en),
    '/de/contact/?tour=aksuu',
  );
});

test('multiple category and season toggles survive language changes without duplicates', () => {
  const source = {
    values: {
      category: { trekking: 'walking', cycling: 'cycling' },
      season: { winter: 'winter', summer: 'summer' },
    },
    anchors: ['programmes'],
  };
  const target = {
    values: {
      category: { pokhody: 'walking', velo: 'cycling' },
      season: { winter: 'winter', summer: 'summer' },
    },
    anchors: ['programmes'],
  };
  assert.equal(
    contextUrl(
      '/tours/?category=trekking&category=cycling&category=trekking&season=winter&season=summer&season=bogus&email=private#programmes',
      '/ru/tours/',
      source,
      target,
    ),
    '/ru/tours/?category=pokhody&category=velo&season=winter&season=summer#programmes',
  );
  assert.equal(
    contextUrl(
      '/tours/?category=trekking&category=cycling&season=winter',
      '/fr/tours/',
      source,
      {
        values: { category: { randonnee: 'walking' }, season: { winter: 'winter' } },
        anchors: [],
      },
    ),
    '/fr/tours/?category=randonnee&season=winter&context=adjusted',
  );
});

test('localized section IDs map by explicit content relationship when present', () => {
  assert.equal(
    contextUrl(
      '/practical/#when-to-visit',
      '/ru/practical/',
      {
        values: {},
        anchors: ['when-to-visit'],
        anchorKeys: { 'when-to-visit': 'practical:when-to-visit' },
      },
      {
        values: {},
        anchors: ['kogda-ekhat'],
        anchorKeys: { 'kogda-ekhat': 'practical:when-to-visit' },
      },
    ),
    '/ru/practical/#kogda-ekhat',
  );
});

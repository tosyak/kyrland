import test from 'node:test';
import assert from 'node:assert/strict';
import { planningEntries, PLANNING_KEYS, readingMinutes } from '../src/lib/editorial.mjs';
const records = () =>
  PLANNING_KEYS.map((slug) => ({ data: { slug, locale: 'en', draft: true } }));
test('required planning references fail visibly even before approval', () => {
  assert.throws(
    () => planningEntries(records().slice(1), 'en'),
    /missing required practical reference "visas-and-entry"/,
  );
});
test('file presence and translation do not approve planning links', () => {
  assert.deepEqual(planningEntries(records(), 'en'), []);
  assert.deepEqual(
    planningEntries(
      [
        ...records(),
        { data: { slug: 'kogda', translationKey: 'when-to-visit', locale: 'ru', draft: true } },
      ],
      'ru',
    ),
    [],
  );
});
test('approved planning references use an approved localized slug or the approved English source', () => {
  const entries = records();
  entries[1].data.draft = false;
  assert.equal(planningEntries(entries, 'fr')[0].data.slug, 'when-to-visit');
  entries.push({
    data: { slug: 'kogda', translationKey: 'when-to-visit', locale: 'ru', draft: false },
  });
  assert.equal(planningEntries(entries, 'ru')[0].data.slug, 'kogda');
  assert.equal(planningEntries(entries, 'en').length, 1);
});
test('reading estimate uses body prose and labels short text as under one minute', () => {
  assert.equal(readingMinutes('One sentence, not a six-minute article.'), 0);
  assert.equal(readingMinutes('слово '.repeat(401)), 3);
  assert.equal(
    readingMinutes(
      '![image](/large-file.jpg)\n```js\n' + 'word '.repeat(500) + '\n```\nShort body.',
    ),
    0,
  );
});

/** Local rights/asset gate. --originals additionally checks the separate source archive. */
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import sharp from 'sharp';

const registry = JSON.parse(readFileSync('src/data/destination-photos.json', 'utf8'));
const hash = (bytes) => createHash('sha256').update(bytes).digest('hex');
const slugs = readdirSync('src/content/destinations/en')
  .filter((p) => p.endsWith('.md'))
  .map((p) => p.slice(0, -3))
  .sort();
assert.deepEqual(
  registry.destinations.map((d) => d.slug).sort(),
  slugs,
  'Registry must cover the actual destination collection',
);
const ids = new Set();
const hashes = new Set();
const allowed =
  /^(CC BY(?:-SA)? (?:2\.0|2\.5|3\.0|4\.0)(?: de)?|CC0 1\.0|Public domain — author dedication|Unsplash License|Free Art License 1\.3)$/;
for (const photo of registry.photos) {
  const fail = (condition, message) => assert.ok(condition, `${photo.id}: ${message}`);
  fail(!ids.has(photo.id), 'duplicate id');
  ids.add(photo.id);
  fail(!hashes.has(photo.originalSha256), 'duplicate source image');
  hashes.add(photo.originalSha256);
  fail(slugs.includes(photo.destinationSlug), 'unknown destination');
  fail(allowed.test(photo.license.name), 'licence is outside the reviewed allowlist');
  fail(
    photo.sourceUrl.startsWith('https://') && photo.license.url.startsWith('https://'),
    'missing HTTPS source/licence',
  );
  fail(
    photo.localPath.startsWith(`src/assets/destinations/${photo.destinationSlug}/`),
    'web asset outside destination',
  );
  fail(
    photo.originalPath.startsWith(`photos/verified/${photo.destinationSlug}/`),
    'original archive must be separate',
  );
  for (const field of [
    'title',
    'author',
    'credit',
    'checkedAt',
    'commercialUseBasis',
    'fullAttribution',
    'description',
  ])
    fail(photo[field]?.trim(), `missing ${field}`);
  fail(
    photo.locationEvidence.description && photo.locationEvidence.sourceUrl,
    'missing location evidence',
  );
  fail(photo.visualReview.result && photo.changes.length, 'missing review or changes');
  fail(
    photo.attributionRequired === Boolean(photo.watermarkText),
    'watermark/attribution mismatch',
  );
  if (photo.watermarkText)
    fail(
      photo.watermarkText.includes(photo.author) &&
        photo.watermarkText.includes(photo.license.name),
      'watermark must identify author and exact licence',
    );
  for (const locale of ['en', 'ru', 'de', 'fr']) {
    const text = photo.text[locale];
    fail(
      text?.alt?.length > 20 && text?.caption?.length > 20 && text?.changes,
      `missing ${locale} text`,
    );
    if (photo.shareAlike)
      fail(
        text.rightsNotice.includes(photo.license.name),
        `missing ${locale} derivative licence`,
      );
  }
  const evidence = JSON.parse(readFileSync(photo.evidencePath, 'utf8'));
  fail(evidence.sourceUrl === photo.sourceUrl, 'source evidence mismatch');
  if (photo.source === 'wikimedia') {
    fail(evidence.sha256 === photo.originalSha256, 'original does not match source evidence');
  }
  fail(
    evidence.filePageLicenseExcerpt || evidence.fileMetadata?.license,
    'missing file-specific licence evidence',
  );
  const output = readFileSync(photo.localPath);
  fail(
    hash(output) === photo.webSha256 && output.length === photo.webBytes,
    'web master changed; re-review/rebuild it',
  );
  const meta = await sharp(output).metadata();
  fail(
    meta.width === photo.dimensions.web.width && meta.height === photo.dimensions.web.height,
    'web dimensions mismatch',
  );
  fail(Math.max(meta.width, meta.height) <= 1600, 'oversized web master');
  fail(
    Math.max(photo.dimensions.original.width, photo.dimensions.original.height) >= 1200,
    'source below selected quality threshold',
  );
  if (process.argv.includes('--originals')) {
    fail(existsSync(photo.originalPath), 'original archive missing');
    fail(hash(readFileSync(photo.originalPath)) === photo.originalSha256, 'original changed');
  }
}
for (const destination of registry.destinations) {
  const photos = registry.photos.filter((p) => p.destinationSlug === destination.slug);
  assert.equal(photos.length, destination.count, `${destination.slug}: stale count`);
  assert.ok(photos.length <= 8, `${destination.slug}: selection exceeds target`);
  if (photos.length)
    assert.ok(
      Math.max(...Object.values(photos[0].dimensions.original)) >= 1600,
      `${destination.slug}: undersized main photo`,
    );
}
console.log(
  `Verified ${registry.photos.length} photographs across ${slugs.length} destination records, four locales, evidence and web hashes${process.argv.includes('--originals') ? ', plus original hashes' : ''}.`,
);

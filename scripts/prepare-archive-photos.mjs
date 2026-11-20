/** Prepare the supplied archive without publishing it or changing originals.
 * Usage: pnpm photos:prepare-archive [--source=/absolute/path] [--force]
 * Astro's Picture component generates responsive AVIF/WebP when used on a page.
 */
import { readdir, readFile, writeFile, mkdir } from 'node:fs/promises';
import { join, relative, extname, basename } from 'node:path';
import { createHash } from 'node:crypto';
import sharp from 'sharp';

const source =
  process.argv.find((arg) => arg.startsWith('--source='))?.slice(9) ??
  '/Users/tosyak/Documents/kyrland_web';
const output = 'src/assets/archive';
const manifestPath = 'src/data/archive-photos.json';
const force = process.argv.includes('--force');
const settings = { maxEdge: 1600, jpegQuality: 82, version: 1 };
const hash = (data) => createHash('sha256').update(data).digest('hex');
const slug = (value) =>
  value
    .normalize('NFKD')
    .toLowerCase()
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
let previous;
try {
  previous = JSON.parse(await readFile(manifestPath, 'utf8'));
} catch (error) {
  if (error.code !== 'ENOENT') throw error;
}
const prior = new Map((previous?.photos ?? []).map((photo) => [photo.sourcePath, photo]));
const files = [];
async function walk(directory) {
  for (const item of (await readdir(directory, { withFileTypes: true })).sort((a, b) =>
    a.name.localeCompare(b.name, 'en'),
  )) {
    if (item.name.startsWith('.')) continue;
    const path = join(directory, item.name);
    if (item.isDirectory()) await walk(path);
    else if (/\.(jpe?g|png|tiff?|webp)$/i.test(item.name)) files.push(path);
  }
}
// Read only the supplied copyright/artist tags; no GPS or camera EXIF is copied.
function notices(exif) {
  if (!exif) return {};
  const start = exif.subarray(0, 6).toString('binary') === 'Exif\0\0' ? 6 : 0;
  const buffer = exif.subarray(start);
  if (buffer.length < 8) return {};
  const little = buffer.toString('ascii', 0, 2) === 'II';
  const u16 = (offset) => (little ? buffer.readUInt16LE(offset) : buffer.readUInt16BE(offset));
  const u32 = (offset) => (little ? buffer.readUInt32LE(offset) : buffer.readUInt32BE(offset));
  const result = {};
  try {
    const offset = u32(4);
    for (let i = 0; i < u16(offset); i++) {
      const at = offset + 2 + i * 12;
      const tag = u16(at);
      if (![315, 33432].includes(tag) || u16(at + 2) !== 2) continue;
      const length = u32(at + 4);
      const begin = length <= 4 ? at + 8 : u32(at + 8);
      const value = buffer
        .subarray(begin, begin + length)
        .toString('utf8')
        .replace(/\0/g, ' ')
        .trim();
      if (value) result[tag === 315 ? 'Artist' : 'Copyright'] = value;
    }
  } catch {
    /* Unreadable notices remain in the untouched source file. */
  }
  return result;
}
await walk(source);
const photos = [];
let written = 0;
for (const file of files) {
  const sourcePath = relative(source, file);
  const original = await readFile(file);
  const sourceSha256 = hash(original);
  const folder = sourcePath.split('/').slice(0, -1).join('/');
  const folderSlug = slug(folder) || 'unidentified-location';
  const stem = slug(basename(file, extname(file))) || 'photo';
  const localPath = join(
    output,
    folderSlug,
    `${folderSlug}-${stem}-${sourceSha256.slice(0, 12)}.jpg`,
  );
  const old = prior.get(sourcePath);
  if (
    !force &&
    JSON.stringify(previous?.settings) === JSON.stringify(settings) &&
    old?.sourceSha256 === sourceSha256 &&
    old.localPath === localPath
  ) {
    try {
      if (hash(await readFile(localPath)) === old.webSha256) {
        photos.push(old);
        continue;
      }
    } catch (error) {
      if (error.code !== 'ENOENT') throw error;
    }
  }
  const meta = await sharp(original, { failOn: 'error' }).metadata();
  const copyright = notices(meta.exif);
  let image = sharp(original, { failOn: 'error' })
    .rotate()
    .resize({
      width: settings.maxEdge,
      height: settings.maxEdge,
      fit: 'inside',
      withoutEnlargement: true,
    })
    .toColourspace('srgb');
  if (Object.keys(copyright).length) image = image.withExif({ IFD0: copyright });
  const { data, info } = await image
    .jpeg({ quality: settings.jpegQuality, mozjpeg: true, progressive: true })
    .toBuffer({ resolveWithObject: true });
  await mkdir(join(output, folderSlug), { recursive: true });
  await writeFile(localPath, data);
  const checked = await sharp(data).metadata();
  if (checked.orientation && checked.orientation !== 1)
    throw new Error(`Unnormalized orientation: ${localPath}`);
  if (checked.width > settings.maxEdge || checked.height > settings.maxEdge)
    throw new Error(`Oversize: ${localPath}`);
  if (Object.keys(notices(checked.exif)).length !== Object.keys(copyright).length)
    throw new Error(`Lost copyright: ${localPath}`);
  photos.push({
    sourcePath,
    sourceFolder: folder,
    sourceSha256,
    sourceBytes: original.length,
    originalWidth: meta.width,
    originalHeight: meta.height,
    originalOrientation: meta.orientation ?? 1,
    localPath,
    width: info.width,
    height: info.height,
    webBytes: data.length,
    webSha256: hash(data),
    copyright,
    below1600: Math.max(info.width, info.height) < settings.maxEdge,
    destinationSlug: null,
    alt: null,
    caption: null,
    credit: null,
    licence: null,
  });
  written++;
  if (written % 25 === 0) console.log(`${written} masters prepared`);
}
const summary = {
  photos: photos.length,
  folders: new Set(photos.map((p) => p.sourceFolder)).size,
  sourceBytes: photos.reduce((sum, p) => sum + p.sourceBytes, 0),
  webBytes: photos.reduce((sum, p) => sum + p.webBytes, 0),
  below1600: photos.filter((p) => p.below1600).length,
};
await mkdir('src/data', { recursive: true });
await writeFile(
  manifestPath,
  JSON.stringify({ schemaVersion: 1, settings, summary, photos }, null, 2) + '\n',
);
console.log(
  JSON.stringify({ ...summary, written, unchanged: photos.length - written }, null, 2),
);

/**
 * Prepare supplied category photographs; keep originals in categories/photos/.
 * Run `pnpm photos:prepare-categories [--source=/absolute/path]` after replacing them.
 * Astro's Picture wrapper generates responsive AVIF/WebP derivatives at build time.
 */
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = new URL('../', import.meta.url);
const output = new URL('src/assets/categories/', root);
const inventory = new URL('src/data/category-photos.json', root);
const sourceDirectory = resolve(
  process.argv.find((arg) => arg.startsWith('--source='))?.slice(9) ??
    fileURLToPath(new URL('categories/photos/', root)),
);
const sources = {
  roadtrip: {
    file: 'roadtrip.jpg',
    outputFile: 'kyrgyzland-roadtrip-yurts-mountain-valley.jpg',
    position: 'centre',
  },
  trekking: {
    file: 'tracking.jpg',
    outputFile: 'kyrgyzland-trekking-camp-glacier-valley.jpg',
    position: 'south',
  },
  mountaineering: { file: 'moutaneering.jpg', position: 'centre' },
  'ski-touring': { file: 'skitour.jpg', position: 'south' },
  'jeep-tours': { file: 'jeep_tour.JPG', position: 'centre' },
  cycling: { file: 'bike-tour.jpg', position: 'centre' },
  'horse-riding': { file: 'horseriding.jpg', position: 'south' },
  'day-trips': {
    file: 'eagle-hunting.jpg',
    outputFile: 'kyrgyzland-day-trips-eagle-hunting.jpg',
    position: 'centre',
    // Source-pixel crop: retain the eagle's head and the handler's entire hat.
    crop: { left: 0, top: 714, width: 4284, height: 2856 },
  },
};
const settings = { width: 1200, height: 800, jpegQuality: 86, colourSpace: 'srgb' };
const hash = (bytes) => createHash('sha256').update(bytes).digest('hex');

// Preserve only supplied author/copyright notices, never camera or GPS metadata.
function copyrightNotices(exif) {
  if (!exif) return {};
  const start = exif.subarray(0, 6).toString('binary') === 'Exif\0\0' ? 6 : 0;
  const buffer = exif.subarray(start);
  const result = {};
  try {
    const little = buffer.toString('ascii', 0, 2) === 'II';
    const u16 = (at) => (little ? buffer.readUInt16LE(at) : buffer.readUInt16BE(at));
    const u32 = (at) => (little ? buffer.readUInt32LE(at) : buffer.readUInt32BE(at));
    const offset = u32(4);
    for (let index = 0; index < u16(offset); index++) {
      const at = offset + 2 + index * 12;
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
    // Unreadable notices remain in the untouched originals.
  }
  return result;
}

// Validate the complete selection before replacing any published master.
const inputs = await Promise.all(
  Object.entries(sources).map(async ([slug, source]) => {
    const bytes = await readFile(resolve(sourceDirectory, source.file));
    const metadata = await sharp(bytes).metadata();
    if (!metadata.width || !metadata.height) throw new Error(`Invalid image: ${source.file}`);
    if (source.crop) {
      const { width, height } = metadata.autoOrient ?? metadata;
      const crop = source.crop;
      if (crop.left + crop.width > width || crop.top + crop.height > height) {
        throw new Error(`Crop exceeds source dimensions: ${source.file}`);
      }
    }
    return { slug, ...source, bytes, metadata };
  }),
);

await mkdir(output, { recursive: true });
let originalBytes = 0;
let optimizedBytes = 0;
const photos = [];

for (const { slug, file, outputFile, position, crop, bytes, metadata } of inputs) {
  const filename = outputFile ?? `kyrgyzland-${slug}.jpg`;
  const destination = new URL(filename, output);
  const notices = copyrightNotices(metadata.exif);
  let pipeline = sharp(bytes).rotate().toColourspace(settings.colourSpace);
  if (crop) pipeline = pipeline.extract(crop);
  pipeline = pipeline.resize({
    width: settings.width,
    height: settings.height,
    fit: 'cover',
    position,
    withoutEnlargement: true,
  });
  if (Object.keys(notices).length > 0) pipeline = pipeline.withExif({ IFD0: notices });
  const { data, info } = await pipeline
    .jpeg({ quality: settings.jpegQuality, mozjpeg: true })
    .toBuffer({ resolveWithObject: true });
  // Identical input/settings produce identical bytes; avoid invalidating Astro's cache.
  let unchanged = false;
  try {
    unchanged = hash(await readFile(destination)) === hash(data);
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }
  if (!unchanged) await writeFile(destination, data);

  originalBytes += bytes.length;
  optimizedBytes += info.size;
  photos.push({
    category: slug,
    originalFilename: file,
    originalSha256: hash(bytes),
    originalBytes: bytes.length,
    originalWidth: metadata.width,
    originalHeight: metadata.height,
    cropPosition: position,
    ...(crop ? { sourceCrop: crop } : {}),
    localPath: `src/assets/categories/${filename}`,
    width: info.width,
    height: info.height,
    bytes: info.size,
    sha256: hash(data),
    ...(Object.keys(notices).length > 0 ? { copyrightNotices: notices } : {}),
  });
  console.log(
    `${slug}: ${info.width}×${info.height}, ${Math.round(info.size / 1024)} KiB${unchanged ? ' (unchanged)' : ''}`,
  );
}

await writeFile(inventory, `${JSON.stringify({ settings, photos }, null, 2)}\n`);

console.log(
  `Category masters: ${(originalBytes / 1024 / 1024).toFixed(2)} MiB → ` +
    `${(optimizedBytes / 1024 / 1024).toFixed(2)} MiB ` +
    `(${(100 * (1 - optimizedBytes / originalBytes)).toFixed(1)}% smaller).`,
);

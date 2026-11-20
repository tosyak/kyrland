/**
 * Prepare the supplied category artwork for cards; keep originals in categories/.
 * Run `pnpm photos:prepare-categories` after replacing a source PNG.
 * Astro's Picture wrapper generates responsive AVIF/WebP derivatives at build time.
 */
import { mkdir, stat } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = new URL('../', import.meta.url);
const output = new URL('src/assets/categories/', root);
const sources = {
  roadtrip: 'kyrgyzland_classic_tours.png',
  trekking: 'kyrgyzland_trekking_tours.png',
  mountaineering: 'kyrgyzland_mountaneering.png',
  'ski-touring': 'kyrgyzland_backcountry.png',
  'jeep-tours': 'kyrgyzland_jeep_tours.png',
  cycling: 'kyrgyzland_cycling.png',
  'horse-riding': 'kyrgyzland_horseriding_tours.png',
  'day-trips': 'kyrgyzland_addons.png',
  'moto-tours': 'kyrgyzland_bike_tours.png',
};

await mkdir(output, { recursive: true });
let originalBytes = 0;
let optimizedBytes = 0;

for (const [slug, source] of Object.entries(sources)) {
  const input = new URL(`categories/${source}`, root);
  const destination = new URL(`kyrgyzland-${slug}.jpg`, output);
  const { size } = await stat(input);
  const result = await sharp(fileURLToPath(input))
    .rotate()
    .resize({ width: 1200, withoutEnlargement: true })
    .jpeg({ quality: 86, mozjpeg: true })
    .toFile(fileURLToPath(destination));

  originalBytes += size;
  optimizedBytes += result.size;
  console.log(
    `${slug}: ${result.width}×${result.height}, ${Math.round(result.size / 1024)} KiB`,
  );
}

console.log(
  `Category masters: ${(originalBytes / 1024 / 1024).toFixed(2)} MiB → ` +
    `${(optimizedBytes / 1024 / 1024).toFixed(2)} MiB ` +
    `(${(100 * (1 - optimizedBytes / originalBytes)).toFixed(1)}% smaller).`,
);

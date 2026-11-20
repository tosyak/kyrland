/** Rebuild reviewed web masters from separately preserved source downloads.
 * Usage: node scripts/prepare-destination-photos.mjs [--force]
 * No network requests and no generative edits. The registry is the allowlist.
 */
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { createHash } from 'node:crypto';
import sharp from 'sharp';

const registryPath = 'src/data/destination-photos.json';
const registry = JSON.parse(readFileSync(registryPath, 'utf8'));
const hash = (bytes) => createHash('sha256').update(bytes).digest('hex');
const escape = (text) =>
  text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
let written = 0;
for (const photo of registry.photos) {
  if (existsSync(photo.localPath) && !process.argv.includes('--force')) {
    const output = readFileSync(photo.localPath);
    const info = await sharp(output).metadata();
    photo.dimensions.web = { width: info.width, height: info.height };
    photo.webSha256 = hash(output);
    photo.webBytes = output.length;
    continue;
  }
  const original = readFileSync(photo.originalPath);
  if (hash(original) !== photo.originalSha256) {
    throw new Error(
      `Source download changed: ${photo.originalPath}. Recheck its licence and content.`,
    );
  }
  const { data: resized, info } = await sharp(original)
    .rotate()
    .resize({ width: 1600, height: 1600, fit: 'inside', withoutEnlargement: true })
    .keepMetadata()
    .toBuffer({ resolveWithObject: true });
  let processed = sharp(resized);
  if (photo.attributionRequired) {
    if (!photo.watermarkText) throw new Error(`Missing watermark: ${photo.id}`);
    const { data: text, info: textSize } = await sharp({
      text: {
        text: `<span foreground="white">${escape(photo.watermarkText)}</span>`,
        font: 'Arial 32',
        rgba: true,
        width: Math.floor(info.width * 0.92) - 24,
        align: 'right',
      },
    })
      .png()
      .toBuffer({ resolveWithObject: true });
    const label = await sharp({
      create: {
        width: textSize.width + 24,
        height: textSize.height + 20,
        channels: 4,
        background: { r: 0, g: 0, b: 0, alpha: 0.76 },
      },
    })
      .composite([{ input: text, left: 12, top: 10 }])
      .png()
      .toBuffer();
    processed = processed.composite([
      {
        input: label,
        left: info.width - textSize.width - 40,
        top: info.height - textSize.height - 36,
      },
    ]);
  }
  mkdirSync(dirname(photo.localPath), { recursive: true });
  const output = await processed
    // Preserve supplied EXIF notices in addition to the visible attribution.
    .keepMetadata()
    .jpeg({ quality: 84, mozjpeg: true })
    .toBuffer();
  writeFileSync(photo.localPath, output);
  photo.dimensions.web = { width: info.width, height: info.height };
  photo.webSha256 = hash(output);
  photo.webBytes = output.length;
  written += 1;
}
writeFileSync(registryPath, JSON.stringify(registry, null, 2) + '\n');
console.log(`${written} reviewed web masters prepared; originals preserved.`);

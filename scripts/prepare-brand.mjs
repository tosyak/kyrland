/**
 * Derive the brand assets the site actually ships from the two source files.
 *
 * Sources live in `brand/` and are the full-resolution artwork as supplied:
 * white line art on transparency, generous empty margins, a third of a
 * megabyte each. Neither is servable as-is — a 1254px favicon is downloaded in
 * full to draw sixteen pixels, and white-on-transparent disappears against a
 * light browser tab and against `--color-canvas` in the light theme.
 *
 * So two derivations, each solving one of those:
 *
 * 1. The favicon is trimmed to its artwork, padded, and composited onto the
 *    site's own ink colour (`--wool-950`, the same value the survey strip in
 *    the header uses). A plate, not transparency, because a tab bar may be any
 *    colour and only a plate is legible on all of them.
 *
 * 2. The header mark is trimmed and resized, and keeps its transparency,
 *    because it is consumed as a CSS mask rather than as an image — the alpha
 *    channel is the shape and `currentColor` supplies the colour, so one file
 *    renders ink-on-canvas in the light theme and canvas-on-ink in the dark.
 *    Nothing here needs to know which theme is active.
 *
 * Run after replacing anything in `brand/`:  pnpm brand:prepare
 */
import { mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import sharp from 'sharp';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const src = (f) => join(root, 'brand', f);

/** `--wool-950`: oklch(0.19 0.01 70), the ink of the light theme. */
const PLATE = { r: 23, g: 19, b: 15, alpha: 1 };

/** Trim an image to its opaque artwork, ignoring near-transparent noise. */
const trimmed = (file) => sharp(file).trim({ threshold: 12 });

async function favicons() {
  const art = await trimmed(src('favicon_icon.png')).toBuffer();
  const { width, height } = await sharp(art).metadata();

  // Square plate sized so the artwork occupies 76% of it on its long edge. The
  // art is composited at its own size and the plate grown around it, rather
  // than the art also being scaled down — doing both pads it twice.
  const side = Math.round(Math.max(width, height) / 0.76);
  const plated = await sharp({
    create: { width: side, height: side, channels: 4, background: PLATE },
  })
    .composite([{ input: art, gravity: 'centre' }])
    .png()
    .toBuffer();

  for (const [name, size] of [
    ['favicon-16.png', 16],
    ['favicon-32.png', 32],
    ['favicon-180.png', 180], // apple-touch-icon
  ]) {
    await sharp(plated)
      .resize(size, size, { fit: 'cover' })
      .png({ compressionLevel: 9, palette: true })
      .toFile(join(root, 'public', name));
  }
}

async function headerMark() {
  const out = join(root, 'src/assets/brand');
  await mkdir(out, { recursive: true });

  // 400px wide covers the ~140px render at 2x on the densest screens we serve.
  await trimmed(src('header_logo.png'))
    .resize({ width: 400 })
    .png({ compressionLevel: 9 })
    .toFile(join(out, 'header-mark.png'));
}

await favicons();
await headerMark();
console.log('brand assets written to public/ and src/assets/brand/');

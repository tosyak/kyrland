/**
 * Turn originals in `photos/` into committed masters in `src/assets/gallery/`.
 *
 * Originals — camera files, scans, downloaded Commons files — stay out of the
 * repository. They are often 5-30 MB each and nothing in the build needs them.
 * What gets committed is one master per photograph: long edge capped at the
 * widest size we ever serve, metadata stripped except the copyright fields, and
 * named descriptively so the derivatives Astro generates from it are named
 * descriptively too.
 *
 * Astro's Sharp service does the rest at build time — AVIF and WebP at
 * 400/800/1200/1600 — so this step deliberately does not fan out formats. Doing
 * it here as well would mean two sets of derivatives and two chances to drift.
 *
 *   photos/kel-suu/00.jpg                        (ignored, never committed)
 *     -> src/assets/gallery/kel-suu/<name>.jpg   (committed, ~200-400 kB)
 *
 * Usage:
 *   pnpm photos:prepare            # process anything new
 *   pnpm photos:prepare --force    # rebuild every master
 *
 * Names come from photos/<slug>/names.json when present:
 *   { "00": "kel-suu-lake-north-shore-july" }
 * A file with no entry keeps its own basename, and the script says so, because
 * `00.jpg` is not a filename anyone should ship.
 */
import sharp from 'sharp';
import { readdirSync, existsSync, mkdirSync, readFileSync, statSync } from 'node:fs';
import { join, extname, basename } from 'node:path';

const SOURCE = 'photos';
const OUT = 'src/assets/gallery';

/** The widest derivative we ever serve. A master larger than this is waste. */
const MAX_EDGE = 1600;
/** High enough that the AVIF and WebP derivatives are not resampling artefacts. */
const QUALITY = 82;

const force = process.argv.includes('--force');
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

if (!existsSync(SOURCE)) {
  console.error(`No ${SOURCE}/ directory. Put originals in ${SOURCE}/<destination-slug>/.`);
  process.exit(1);
}

let written = 0;
let skipped = 0;
const unnamed = [];

for (const slug of readdirSync(SOURCE).filter((d) => statSync(join(SOURCE, d)).isDirectory())) {
  const names = existsSync(join(SOURCE, slug, 'names.json'))
    ? JSON.parse(readFileSync(join(SOURCE, slug, 'names.json'), 'utf8'))
    : {};
  mkdirSync(join(OUT, slug), { recursive: true });

  for (const file of readdirSync(join(SOURCE, slug)).sort()) {
    if (!/\.(jpe?g|png|tiff?|webp)$/i.test(file)) continue;
    const stem = basename(file, extname(file));
    const name = names[stem];
    if (!name) unnamed.push(`${slug}/${file}`);
    if (name && !SLUG.test(name)) {
      console.error(
        `  ${slug}/${file}: "${name}" is not a usable filename — lower case, digits and hyphens only`,
      );
      process.exitCode = 1;
      continue;
    }

    const from = join(SOURCE, slug, file);
    const to = join(OUT, slug, `${name ?? stem}.jpg`);
    if (!force && existsSync(to) && statSync(to).mtimeMs >= statSync(from).mtimeMs) {
      skipped += 1;
      continue;
    }

    const image = sharp(from, { failOn: 'error' });
    const meta = await image.metadata();
    const longest = Math.max(meta.width ?? 0, meta.height ?? 0);
    const copyright = readCopyright(meta);

    await image
      .rotate() // bake in the EXIF orientation before we throw the EXIF away
      .resize({
        width: meta.width >= meta.height ? Math.min(MAX_EDGE, meta.width) : undefined,
        height: meta.height > meta.width ? Math.min(MAX_EDGE, meta.height) : undefined,
        withoutEnlargement: true,
      })
      // keepMetadata would carry GPS, serial numbers and the owner's name into a
      // public file. Copyright and the colour profile are the only parts worth
      // keeping: one is the photographer's claim, the other stops the colours
      // shifting.
      .withMetadata({
        exif: copyright ? { IFD0: { Copyright: copyright } } : undefined,
        icc: 'srgb',
        orientation: undefined,
      })
      .jpeg({ quality: QUALITY, mozjpeg: true })
      .toFile(to);

    const after = statSync(to).size;
    console.log(
      `  ${slug}/${(name ?? stem).padEnd(46)} ${String(longest).padStart(5)}px -> ${String(Math.min(MAX_EDGE, longest)).padStart(4)}px  ${String((after / 1024).toFixed(0)).padStart(4)} kB${copyright ? '  © kept' : ''}`,
    );
    written += 1;
  }
}

/** Sharp hands EXIF back as a buffer; pull just the copyright string out of it. */
function readCopyright(meta) {
  const raw = meta.exif?.toString('latin1') ?? '';
  const match = raw.match(/(?:©|\(c\)|Copyright)[^\0]{0,120}/i);
  return match ? match[0].trim() : '';
}

console.log(`\n${written} written, ${skipped} up to date`);
if (unnamed.length > 0) {
  console.log(
    `\n${unnamed.length} file(s) have no descriptive name and kept their own basename:\n  ` +
      unnamed.join('\n  ') +
      `\nAdd them to photos/<slug>/names.json — see docs/photo-guide.md. ` +
      `Descriptive names survive into the built derivatives and are what Google Images reads.`,
  );
}

/**
 * Turn preservation masters into the two web encodings plus a poster frame.
 *
 *   films/<slug>.<ext>              (ignored — the master never enters the repo)
 *     -> public/media/films/<slug>.mp4      H.264, for compatibility
 *     -> public/media/films/<slug>.webm     VP9, for size
 *     -> src/assets/films/<slug>-poster.jpg poster frame
 *
 * Rules, all of them deliberate:
 *
 * - **720p cap on the long edge.** This is VHS. The useful vertical resolution
 *   of a domestic tape is around 240 lines; upscaling past 720p adds bytes and
 *   no detail. If a master is smaller than the cap it is left alone — we never
 *   upscale.
 * - **The aspect ratio is preserved exactly.** 4:3 stays 4:3. Cropping tape to
 *   widescreen throws away a quarter of the frame to make it look like
 *   something it is not.
 * - **No denoise, no sharpen, no deinterlace beyond what is needed to make the
 *   file playable.** The grain, the chroma bleed and the head-switching noise
 *   at the bottom of the frame are what makes it obviously 1997, which is the
 *   entire reason to show it.
 * - **No audio normalisation.** Camcorder mic audio is what it is.
 *
 * The poster is pulled from a frame you nominate rather than from 00:00, which
 * on tape is usually blue or a leader.
 *
 * Usage:
 *   pnpm films:encode                 # anything not already encoded
 *   pnpm films:encode -- --force      # redo everything
 *   pnpm films:encode -- --slug ala-kul-1998
 *
 * Per-film settings live in films/<slug>.json next to the master:
 *   { "posterAt": "00:01:12", "crf": 30, "deinterlace": true }
 */
import { execFileSync } from 'node:child_process';
import { readdirSync, existsSync, mkdirSync, statSync, readFileSync } from 'node:fs';
import { join, basename, extname } from 'node:path';

const MASTERS = 'films';
const VIDEO_OUT = 'public/media/films';
const POSTER_OUT = 'src/assets/films';

/** Long edge cap. VHS has nothing above this to give. */
const MAX_EDGE = 720;
/** Constant-quality targets. Higher is smaller; tape hides compression well. */
const H264_CRF = 23;
const VP9_CRF = 34;

const args = process.argv.slice(2);
const force = args.includes('--force');
const only = args.includes('--slug') ? args[args.indexOf('--slug') + 1] : undefined;

const ffmpeg = process.env.FFMPEG ?? 'ffmpeg';
const ffprobe = process.env.FFPROBE ?? 'ffprobe';

const run = (bin, argv) =>
  execFileSync(bin, argv, { stdio: ['ignore', 'pipe', 'pipe'] }).toString();

try {
  run(ffmpeg, ['-version']);
} catch {
  console.error(
    `Cannot find ffmpeg. Install it, or point FFMPEG and FFPROBE at a static build:\n` +
      `  FFMPEG=/path/to/ffmpeg FFPROBE=/path/to/ffprobe pnpm films:encode`,
  );
  process.exit(1);
}

if (!existsSync(MASTERS)) {
  console.error(
    `No ${MASTERS}/ directory. Put preservation masters in ${MASTERS}/<film-slug>.mov.\n` +
      `See docs/archive-guide.md — the master is captured first and archived off-site;\n` +
      `these web versions are derived from it and are never the only copy.`,
  );
  process.exit(1);
}

mkdirSync(VIDEO_OUT, { recursive: true });
mkdirSync(POSTER_OUT, { recursive: true });

const probe = (file) =>
  JSON.parse(
    run(ffprobe, [
      '-v',
      'error',
      '-select_streams',
      'v:0',
      '-show_entries',
      'stream=width,height,display_aspect_ratio,field_order',
      '-show_entries',
      'format=duration',
      '-of',
      'json',
      file,
    ]),
  );

const masters = readdirSync(MASTERS).filter((f) => /\.(mov|mkv|avi|mp4|dv|mxf)$/i.test(f));
if (masters.length === 0) {
  console.error(`No masters found in ${MASTERS}/.`);
  process.exit(1);
}

let done = 0;
let skipped = 0;

for (const file of masters.sort()) {
  const slug = basename(file, extname(file));
  if (only && slug !== only) continue;

  const master = join(MASTERS, file);
  const settingsPath = join(MASTERS, `${slug}.json`);
  const settings = existsSync(settingsPath)
    ? JSON.parse(readFileSync(settingsPath, 'utf8'))
    : {};

  const mp4 = join(VIDEO_OUT, `${slug}.mp4`);
  const webm = join(VIDEO_OUT, `${slug}.webm`);
  const poster = join(POSTER_OUT, `${slug}-poster.jpg`);

  const fresh = (out) => existsSync(out) && statSync(out).mtimeMs >= statSync(master).mtimeMs;
  if (!force && fresh(mp4) && fresh(webm) && fresh(poster)) {
    skipped += 1;
    continue;
  }

  const info = probe(master);
  const stream = info.streams[0];
  const { width, height } = stream;
  const duration = Math.round(Number(info.format.duration));

  /* Scale the long edge down to the cap and let the other side follow, so the
     source aspect survives whatever it is. -2 keeps the result even, which
     H.264 requires. Never upscale. */
  const longEdge = Math.max(width, height);
  const scale =
    longEdge <= MAX_EDGE
      ? null
      : width >= height
        ? `scale=${MAX_EDGE}:-2`
        : `scale=-2:${MAX_EDGE}`;

  /* Tape is interlaced. yadif is the minimum needed to make it play cleanly on
     a progressive screen; it is not a restoration filter and nothing else is
     applied. */
  const interlaced = settings.deinterlace ?? /interlaced|tt|bb/i.test(stream.field_order ?? '');
  const filters = [interlaced ? 'yadif=mode=0' : null, scale].filter(Boolean).join(',');
  const vf = filters ? ['-vf', filters] : [];

  process.stdout.write(`  ${slug}  ${width}x${height}`);
  if (scale) process.stdout.write(` -> ${MAX_EDGE} long edge`);
  if (interlaced) process.stdout.write('  deinterlaced');
  process.stdout.write('\n');

  run(ffmpeg, [
    '-y',
    '-i',
    master,
    ...vf,
    '-c:v',
    'libx264',
    '-crf',
    String(settings.crf ?? H264_CRF),
    '-preset',
    'slow',
    '-profile:v',
    'high',
    '-level',
    '4.0',
    '-pix_fmt',
    'yuv420p',
    /* Puts the index at the front so the browser can start without the whole
       file — which matters because these are served as static assets. */
    '-movflags',
    '+faststart',
    '-c:a',
    'aac',
    '-b:a',
    '128k',
    '-ac',
    '2',
    mp4,
  ]);

  run(ffmpeg, [
    '-y',
    '-i',
    master,
    ...vf,
    '-c:v',
    'libvpx-vp9',
    '-crf',
    String(settings.vp9Crf ?? VP9_CRF),
    '-b:v',
    '0',
    '-row-mt',
    '1',
    '-pix_fmt',
    'yuv420p',
    '-c:a',
    'libopus',
    '-b:a',
    '96k',
    webm,
  ]);

  /* Poster from a nominated frame: 00:00 on a tape is usually blue or leader. */
  run(ffmpeg, [
    '-y',
    '-ss',
    settings.posterAt ?? '00:00:03',
    '-i',
    master,
    ...vf,
    '-frames:v',
    '1',
    '-q:v',
    '3',
    poster,
  ]);

  const kb = (p) => (statSync(p).size / 1024).toFixed(0);
  console.log(
    `     mp4 ${kb(mp4)} kB · webm ${kb(webm)} kB · poster ${kb(poster)} kB · ${duration}s`,
  );
  console.log(
    `     durationSeconds: ${duration}   ` +
      `videoSrc.mp4: /media/films/${slug}.mp4   videoSrc.webm: /media/films/${slug}.webm`,
  );
  done += 1;
}

console.log(`\n${done} encoded, ${skipped} up to date`);
if (done > 0) {
  console.log(
    `\nPut the paths above into src/content/films/<slug>.md, add the poster from\n` +
      `${POSTER_OUT}/, write the captions to ${VIDEO_OUT}/<slug>.en.vtt and the\n` +
      `transcript into the frontmatter, then set status: published.\n` +
      `The build refuses a published film that is missing any of those.`,
  );
}

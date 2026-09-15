import type { ImageMetadata } from 'astro';

import pass from '../assets/pass.jpg';
import lake from '../assets/lake.jpg';
import jailoo from '../assets/jailoo.jpg';
import felt from '../assets/felt.jpg';
import ridgeNow from '../assets/ridge-now.jpg';
import archivePass from '../assets/archive-pass.jpg';
import archiveFelt from '../assets/archive-felt.jpg';
import portrait1 from '../assets/portrait-1.jpg';
import portrait2 from '../assets/portrait-2.jpg';
import portrait3 from '../assets/portrait-3.jpg';
import portrait4 from '../assets/portrait-4.jpg';

/**
 * Slug-to-asset mapping, kept out of catalog.ts so that module stays plain
 * data and could be swapped for a CMS response without carrying imports.
 *
 * Every asset is a local import, so Astro fingerprints it and the Sharp
 * service can derive the AVIF and WebP variants at build time.
 */
export const tourImages: Record<string, ImageMetadata> = {
  'ala-kul-traverse': pass,
  'kel-suu-basin': lake,
  'song-kol-jailoo': jailoo,
  'jyrgalan-ridges': ridgeNow,
  'shyrdak-workshop': felt,
  'ysyk-kol-south-shore': lake,
};

export const destinationImages: Record<string, ImageMetadata> = {
  karakol: pass,
  'song-kol': jailoo,
  'kel-suu': lake,
  jyrgalan: ridgeNow,
};

export const postImages: Record<string, ImageMetadata> = {
  'reading-a-shyrdak': felt,
  'first-season-1997': archivePass,
  'acclimatising-properly': pass,
};

export const guidePortraits: Record<string, ImageMetadata> = {
  mikhail: portrait1,
  lyubov: portrait2,
  alexander: portrait3,
  anastasia: portrait4,
};

/** 4:3 holdings — these are letterboxed by ArchiveFrame, never cropped. */
export const archiveImages: Record<string, ImageMetadata> = {
  'ala-kul-1998': archivePass,
  'kochkor-2003': archiveFelt,
  'song-kol-1999': archivePass,
};

export { pass, lake, jailoo, felt, ridgeNow, archivePass, archiveFelt };

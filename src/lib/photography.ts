import type { ImageMetadata } from 'astro';

/** Known design-scaffold illustrations, visually inspected during AUD-15.
 * This exclusion is not a rights approval for new images: see docs/photo-guide.md.
 */
export function usablePhoto(image: ImageMetadata | undefined): ImageMetadata | undefined {
  if (!image) return undefined;
  const scaffold =
    /\/(?:hero|pass|lake|jailoo|felt|ridge-now|archive-pass|archive-felt|portrait-[1-4]|portrait-vitali|portrait-olga)(?:\.|_)/;
  return scaffold.test(image.src) ? undefined : image;
}

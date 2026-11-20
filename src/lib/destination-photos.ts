import type { ImageMetadata } from 'astro';
import type { DestinationEntry, GalleryImage } from './content';
import type { Locale } from '../i18n';
import registry from '../data/destination-photos.json';

const assets = import.meta.glob<{ default: ImageMetadata }>('../assets/destinations/**/*.jpg', {
  eager: true,
});

/** One reviewed source record, shared by all translations and placements. */
export function destinationPhotos(slug: string, locale: Locale): GalleryImage[] {
  return registry.photos
    .filter((photo) => photo.destinationSlug === slug)
    .map((photo) => {
      const src = assets[photo.localPath.replace('src/', '../')]?.default;
      if (!src) throw new Error(`Missing reviewed destination photograph: ${photo.localPath}`);
      const text = photo.text[locale];
      return {
        src,
        alt: text.alt,
        caption: text.caption,
        photographer: photo.author,
        source: photo.source === 'unsplash' ? 'unsplash' : 'wikimedia',
        credit: photo.credit,
        licence: photo.license.name,
        licenceUrl: photo.license.url,
        sourceUrl: photo.sourceUrl,
        title: photo.title,
        changes: text.changes,
        rightsNotice: text.rightsNotice,
        attributionRequired: photo.attributionRequired,
      };
    });
}

export function withDestinationPhotos(entry: DestinationEntry): DestinationEntry {
  const gallery = destinationPhotos(entry.data.slug, entry.data.locale);
  return {
    ...entry,
    data: {
      ...entry.data,
      gallery,
      heroImage: gallery[0]?.src ?? entry.data.heroImage,
    },
  };
}

export function destinationPhotoCredit(src: ImageMetadata, locale: Locale) {
  const record = registry.photos.find(
    (photo) => assets[photo.localPath.replace('src/', '../')]?.default.src === src.src,
  );
  return record
    ? destinationPhotos(record.destinationSlug, locale).find(
        (image) => image.src.src === src.src,
      )
    : undefined;
}

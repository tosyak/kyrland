import type { DestinationEntry, GalleryImage } from './content';
import selection from '../data/archive-photo-selection.json';
import { archivePhotoAssets as assets } from '../data/archive-photo-assets';

// Only the visually reviewed selection is eligible for publication. The full
// preparation inventory also contains explicitly unassigned photographs.
const credit = {
  en: 'Kyrgyzland photo collection',
  ru: 'Фотоколлекция Kyrgyzland',
  de: 'Fotosammlung Kyrgyzland',
  fr: 'Collection photographique Kyrgyzland',
};
const permission = {
  en: 'Supplied for publication on this website',
  ru: 'Предоставлено для публикации на этом сайте',
  de: 'Zur Veröffentlichung auf dieser Website bereitgestellt',
  fr: 'Fourni pour publication sur ce site',
};

export function withArchiveDestinationPhotos(entry: DestinationEntry): DestinationEntry {
  const { locale, slug, name } = entry.data;
  const gallery: GalleryImage[] = selection.photos
    .filter((photo) => photo.destinationSlug === slug)
    .sort((a, b) => Number(b.hero) - Number(a.hero))
    .map((photo) => {
      const src = assets[photo.localPath.replace('src/', '../')]?.default;
      if (!src) throw new Error(`Missing archive photograph: ${photo.localPath}`);
      const description = photo.description[locale];
      const location = photo.location?.[locale];
      const subject = location ? `${name} — ${location}` : name;
      return {
        src,
        alt: `${subject}: ${description}`,
        caption: `${subject} — ${description}`,
        location,
        source: 'archive',
        credit: photo.photographer ?? credit[locale],
        photographer: photo.photographer ?? undefined,
        // Records the supplied permission, without asserting a public licence
        // or inventing a copyright owner for images without an embedded notice.
        licence: permission[locale],
        rightsNotice: photo.originalCopyright ?? undefined,
      };
    });
  return { ...entry, data: { ...entry.data, gallery, heroImage: gallery[0]?.src } };
}

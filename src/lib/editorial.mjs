import { isPublished, translationKey } from './publication.mjs';

export const PLANNING_KEYS = ['visas-and-entry', 'when-to-visit', 'money-and-costs'];

/** Required references must exist even while their editorial approval is pending. */
export function planningEntries(entries, locale) {
  return PLANNING_KEYS.flatMap((key) => {
    const versions = entries.filter((entry) => translationKey(entry.data) === key);
    const english = versions.find((entry) => entry.data.locale === 'en');
    if (!english)
      throw new Error(`home planning: missing required practical reference "${key}" (en)`);
    const local = versions.find(
      (entry) => entry.data.locale === locale && isPublished(entry.data),
    );
    return local ? [local] : isPublished(english.data) ? [english] : [];
  });
}

/** A reading estimate from the actual Markdown body, not its teaser metadata.
 * Zero represents less than a minute; UI labels it explicitly.
 */
export function readingMinutes(body = '') {
  const prose = body
    .replace(/```[\s\S]*?```/g, '')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/<[^>]*>/g, '');
  const words = prose.match(/[\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+)*/gu) ?? [];
  return words.length < 200 ? 0 : Math.ceil(words.length / 200);
}

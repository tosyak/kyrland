/** Only these public, non-sensitive catalogue fields may cross language links. */
export const CONTEXT_FIELDS = [
  'tour',
  'category',
  'season',
  'place',
  'month',
  'duration',
  'difficulty',
  'sort',
];

/** Models map each allowed local value to its stable content identity. */
export function contextUrl(source, target, sourceModel, targetModel) {
  const from = new URL(source, 'https://local.invalid');
  const to = new URL(target, from);
  to.search = '';
  to.hash = '';
  let adjusted = false;
  for (const field of CONTEXT_FIELDS) {
    const values = from.searchParams.getAll(field);
    // Catalogue toggles allow multiple values; enquiry selection remains singular.
    const allowed = field === 'category' || field === 'season' ? values : values.slice(0, 1);
    for (const value of new Set(allowed)) {
      if (!value) continue;
      const identity = sourceModel.values[field]?.[value];
      if (identity === undefined) continue;
      const mapped = Object.entries(targetModel.values[field] ?? {}).find(
        ([, key]) => key === identity,
      )?.[0];
      if (mapped !== undefined) to.searchParams.append(field, mapped);
      else adjusted = true;
    }
  }
  if (from.hash) {
    let anchor;
    try {
      anchor = decodeURIComponent(from.hash.slice(1));
    } catch {
      anchor = '';
    }
    // Keep a fragment only when it exists on the destination. Never forward arbitrary text.
    const identity = sourceModel.anchorKeys?.[anchor];
    const translatedAnchor =
      identity &&
      Object.entries(targetModel.anchorKeys ?? {}).find(([, key]) => key === identity)?.[0];
    if (translatedAnchor && targetModel.anchors.includes(translatedAnchor))
      to.hash = translatedAnchor;
    else if (anchor && targetModel.anchors.includes(anchor)) to.hash = anchor;
    else adjusted = true;
  }
  if (adjusted) to.searchParams.set('context', 'adjusted');
  return to.pathname + to.search + to.hash;
}

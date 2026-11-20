/** Editorial permission only. Commercial verification is a separate policy. */
export function isPublished(data) {
  return data.draft === false;
}

/** Stable translation relationship; existing records use their shared slug. */
export function translationKey(data) {
  return data.translationKey ?? data.slug;
}

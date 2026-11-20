/** Explicit company relationships only. Participation dates never imply founding.
 * @template {{ data: { slug: string } }} T
 * @param {string[]} approvedSlugs
 * @param {T[]} guides
 * @returns {T[]}
 */
export function approvedFounders(approvedSlugs, guides) {
  return guides.filter((guide) => approvedSlugs.includes(guide.data.slug));
}

/** One entity identifier shared by publishers, providers and the company record. */
export function organisationId(site) {
  return `${new URL('/', site).href}#organisation`;
}

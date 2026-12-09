/**
 * Public commercial data. Approval is independent of editorial `draft` status.
 * Dates are calendar days in UTC; today's departures remain upcoming for that day.
 * Rebuild to advance this cutoff on a static deployment.
 *
 * @typedef {{ minPeople: number, maxPeople: number, pricePerPerson: number }} PriceTier
 * @typedef {{ priceFrom?: number, priceProvisional?: boolean,
 * priceTiers?: PriceTier[],
 * departuresVerified?: boolean,
 * departures?: { startDate: Date, endDate: Date, priceFrom?: number,
 * status: 'open' | 'limited' | 'full' }[] }} CommercialData
 */

/** @type {readonly number[]} */
export const TOUR_PRICE_GROUP_SIZES = Object.freeze([1, 2, 4, 6, 8, 12]);

/** @param {PriceTier} tier */
export function isPublicPriceTier(tier) {
  return tier.minPeople === tier.maxPeople && TOUR_PRICE_GROUP_SIZES.includes(tier.minPeople);
}

/** @param {unknown} value */
const isPrice = (value) => typeof value === 'number' && Number.isFinite(value) && value >= 0;

/** @param {CommercialData} data */
export function commercial(data, now = new Date()) {
  const price =
    data.priceProvisional === false && isPrice(data.priceFrom) ? data.priceFrom : undefined;
  const day = now.toISOString().slice(0, 10);
  return {
    price,
    tiers:
      price === undefined
        ? []
        : (data.priceTiers ?? []).filter(
            (tier) => isPublicPriceTier(tier) && isPrice(tier.pricePerPerson),
          ),
    departures:
      data.departuresVerified === true
        ? (data.departures ?? [])
            .filter((departure) => departure.startDate.toISOString().slice(0, 10) >= day)
            .sort((a, b) => a.startDate.getTime() - b.startDate.getTime())
            .map((departure) => ({
              ...departure,
              priceFrom:
                price !== undefined && isPrice(departure.priceFrom)
                  ? departure.priceFrom
                  : undefined,
            }))
        : [],
  };
}

/** Unknown prices remain unknown, never zero or Infinity. @param {string | undefined} value */
export function parsePrice(value) {
  if (value === undefined || value.trim() === '') return undefined;
  const number = Number(value);
  return isPrice(number) ? number : undefined;
}

/** Unknowns sort last in both directions; callers retain their stable tie order.
 * @param {number | undefined} a
 * @param {number | undefined} b
 */
export function comparePrices(a, b, descending = false) {
  if (a === undefined) return b === undefined ? 0 : 1;
  if (b === undefined) return -1;
  return descending ? b - a : a - b;
}

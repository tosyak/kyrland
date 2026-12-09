# Company identity and commercial approvals

The confirmed public brand is **Kyrgyzland**. Its authoritative value is
`tradingName` in `src/content/company/ala-too-guides.md`. The existing filename
and slug remain stable identifiers. `getCompanyName()` supplies public chrome,
metadata and exports. `legalName` is separate and remains unset until confirmed.
The approved domain is still unknown: configure `SITE_URL` using
[build environment rules](build-environment.md), never infer it from the brand.

`founders` is an explicit list of approved guide slugs in the company record.
An empty list omits the optional JSON-LD relationship. Years of participation do
not imply founding. Current records conflict (guide SEO names Alexander/Lyubov,
while the old FAQ named Mikhail), so no founders are asserted pending owner
confirmation. The FAQ now describes Mikhail as company head, consistent with his
profile; biographies and participation dates are preserved. Approved founder,
author and employee references share Person IDs `/about/#<guide-slug>`.

## Commercial output

`src/lib/commercial.mjs` is the shared rule for components, sorting, JSON-LD,
Open Graph and exports. It does not decide editorial publication:

| Source data                                                    | Public result                                                                      |
| -------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| `priceProvisional: true` or omitted, or missing price          | Localized “Price on request”; no numeric price, tier, price note or sort attribute |
| `priceProvisional: false` and a finite nonnegative `priceFrom` | Owner-approved price set, valid tiers and price note can display even on a draft   |
| `priceIndicative: true` with an approved amount                | The estimate is labelled across the site and exports. The trip emits no Offer      |
| `departuresVerified: false` or omitted                         | No departure dates or availability; invite discussion of preferred dates           |
| `departuresVerified: true`                                     | Upcoming dates/statuses can display; monetary amounts still require price approval |
| Verified price on a published tour                             | Offer may be emitted; availability only from verified upcoming departures          |
| Any draft                                                      | Existing noindex and no-Offer protections remain                                   |

`priceProvisional: false` approves the entire price set (base, tiers, departure
prices and note) for display. `departuresVerified: true` approves the dates and
statuses in that record. Set the price flag after the operator verifies the data
or explicitly approves an estimate for display; any displayed estimate must be
labelled as indicative in `priceNote`. If only part is approved, keep the group
unapproved until the remainder is corrected. Approval applies separately to each
language record.

Tour price tiers are exact per-person prices. The public table and feed show
amounts for **1, 2, 4, 6, 8 and 12** people. The table is always visible and
shows “Price on request” for a missing amount or marks the size unavailable
when it falls outside the declared group limits. Keep programmes without an
approved tier schedule on the regular pricing display. Road trips may retain
additional calculated tiers in the source record. Their from-price is the
lowest amount among the public tiers. Quote only the rate for the exact group
size listed.

On 5 November 2026, the owner approved the stored base prices, five group-size
prices, price notes and any departure-specific price amounts for display. The
120 localized tour records with a complete price set now have
`priceProvisional: false`. This approval does not approve departure dates or
availability: `departuresVerified` remains false, so those details stay hidden.
Records without a price set remain “Price on request.”

On 7 November 2026, the user requested display of indicative 2026 route-modelled
prices for 14 additional programmes (56 localized records). They use proxy 2026
supplier costs, a 30% markup and nearest-$25 rounding; they are estimates rather
than supplier-confirmed 2027 quotes. Their localized `priceNote` explains this
basis and says final prices depend on confirmed services and current supplier
rates. Recalculate against current supplier costs before replacing them with
2027 prices. Departure dates and availability remain unapproved and hidden.

On 8 December 2026, the owner approved display of the 2027 road-trip prices.
The workbook in `outputs/road-culture-2027/` supplies the euro prices by
group size. The Heart of Kyrgyzstan keeps its previously published rate
schedule. The other programmes use `priceIndicative: true` and identify
services still to be priced in their localized notes.

Upcoming means start date on or after **today’s UTC calendar date**. Today's
departures remain for the entire UTC day; past departures are excluded. Date
formatting uses UTC. This is a static build: rebuild daily while publishing
scheduled departures, and rebuild promptly after price/availability changes.
No remaining-place count or availability is inferred from an empty schedule.
Unknown prices have no `data-price` value and sort last in both price directions.

Publication now requires explicit editorial permission (`draft: false`), not a
fixed price or tiers. See [publication and languages](publication-and-languages.md).
Tests: `pnpm run check:commercial`; full builds also validate content references,
HTML and reciprocal language links. Owner decisions still needed: legal name,
production domain, founders, real prices/terms, and dates/availability.

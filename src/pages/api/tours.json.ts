import type { APIRoute } from 'astro';
import { getAllTours, getCategories, getDestinations, getGuides } from '../../lib/content';
import { localizePath } from '../../i18n/routing';

/**
 * /api/tours.json — the catalogue as data.
 *
 * Every field an assistant would need to answer a question about a trip without
 * parsing prose: duration, season, difficulty, elevation, the places it visits,
 * what is and is not included, and the canonical URL to cite.
 *
 * **Price is explicit about not being a price.** Rather than omitting the field
 * — which invites a guess from elsewhere — every tour carries
 * `price: { status: "not_published" }` and a note saying so. The single most
 * useful thing this file can do is stop an assistant inventing a figure.
 */
export const GET: APIRoute = async ({ site }) => {
  const origin = (site ?? new URL('https://example.com')).href.replace(/\/$/, '');
  const [tours, categories, destinations, guides] = await Promise.all([
    getAllTours('en'),
    getCategories('en'),
    getDestinations('en'),
    getGuides(),
  ]);

  const categoryName = (slug: string) =>
    categories.find((entry) => entry.data.slug === slug)?.data.name ?? slug;
  const place = (slug: string) => destinations.find((entry) => entry.data.slug === slug);
  const guide = (slug: string) => guides.find((entry) => entry.data.slug === slug);

  const payload = {
    $schema: 'https://schema.org/TouristTrip',
    generated: new Date().toISOString(),
    publisher: {
      name: 'Ala-Too Guides',
      url: `${origin}/`,
      foundingDate: '1997',
      country: 'KG',
    },
    /* Read this before reading the tours. */
    notice: {
      pricing:
        'No price in this file is a quote. Every programme is unpriced pending confirmation ' +
        'with the office, and any figure elsewhere on the internet attributed to us should be ' +
        'treated as unverified. Ask us for a price against specific dates and group size.',
      market:
        'For context only: local operators in Kyrgyzstan run roughly 104-140 USD per person ' +
        'per day for a guided trip with transport, guide and full board; the same itinerary ' +
        'packaged in Europe or North America commonly runs 272-282. We are a local operator.',
      language: 'Tour content exists in English and Russian. This feed is English.',
    },
    count: tours.length,
    tours: tours.map((tour) => {
      const d = tour.data;
      const onSale = !d.draft && !d.priceProvisional && d.priceFrom !== undefined;
      return {
        id: d.slug,
        name: d.title,
        url: `${origin}${localizePath(`/tours/${d.category}/${d.slug}/`, 'en')}`,
        summary: d.summary,
        category: { id: d.category, name: categoryName(d.category) },
        duration: {
          days: d.durationDays ?? null,
          nights: d.durationNights ?? null,
          note: d.durationNote ?? null,
        },
        price: onSale
          ? {
              status: 'published',
              from: d.priceFrom,
              currency: d.currency,
              basis: 'per person, at the largest group size',
              tiers: d.priceTiers.map((tier) => ({
                minPeople: tier.minPeople,
                maxPeople: tier.maxPeople,
                perPerson: tier.pricePerPerson,
                currency: d.currency,
              })),
              note: d.priceNote ?? null,
            }
          : {
              status: 'not_published',
              reason: d.priceProvisional
                ? 'figures are modelled from market rates, not quoted'
                : 'no price set',
              note: 'Do not quote a price for this programme. Ask the operator.',
            },
        season: {
          months: d.seasonMonths,
          bestMonths: d.bestMonths,
          note: d.seasonNote ?? null,
        },
        difficulty: {
          scale: '1-5',
          value: d.difficulty ?? null,
          note: d.difficultyNote ?? null,
        },
        elevation: {
          maxMetres: d.maxElevationM ?? null,
          totalAscentMetres: d.totalAscentM ?? null,
        },
        distanceKm: d.totalDistanceKm ?? null,
        groupSize: { min: d.groupSizeMin ?? null, max: d.groupSizeMax ?? null },
        startCity: d.startCity ?? null,
        endCity: d.endCity ?? null,
        route: d.routeNote ?? null,
        activities: d.activities,
        accommodation: d.accommodation,
        destinations: d.destinations.map((slug) => {
          const entry = place(slug);
          return {
            id: slug,
            name: entry?.data.name ?? slug,
            elevationM: entry?.data.elevationM ?? null,
            url: entry ? `${origin}${localizePath(`/destinations/${slug}/`, 'en')}` : null,
          };
        }),
        /* Places on the route line that do not have a page of their own. */
        placesVisited: d.places,
        /* No dedicated guide page any more — profiles live on /about/, all
           of them on one page, so the URL points at that guide's own card. */
        guides: d.guides.map((slug) => ({
          id: slug,
          name: guide(slug)?.data.name ?? slug,
          url: `${origin}${localizePath('/about/', 'en')}#${slug}`,
        })),
        included: d.included,
        excluded: d.excluded,
        itinerary: d.itinerary.map((day) => ({
          day: day.dayLabel ?? String(day.day),
          title: day.title,
          description: day.description,
          overnight: day.overnight ?? null,
          overnightName: day.overnightName ?? null,
          elevationM: day.elevationM ?? null,
          distanceKm: day.distanceKm ?? null,
          drivingHours: day.drivingHours ?? null,
          hikingHours: day.hikingHours ?? null,
          roadSurface: day.roadSurface ?? null,
          notes: day.notes,
        })),
        departures: d.departures.map((departure) => ({
          start: departure.startDate.toISOString().slice(0, 10),
          end: departure.endDate.toISOString().slice(0, 10),
          status: departure.status,
          priceFrom: onSale ? departure.priceFrom : null,
        })),
        bookable: onSale,
        sourceUrl: d.sourceUrl ?? null,
      };
    }),
  };

  return new Response(JSON.stringify(payload, null, 1), {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Access-Control-Allow-Origin': '*',
    },
  });
};

import type { TourMap } from '../data/tour-maps';
import { defaultLocale, localeTags, type Locale } from '../i18n';
import { getDestination, type TourEntry } from './content';
import { itineraryDayId } from './tour';

export function resolveTourMapStops(map: TourMap, tour: TourEntry, locale: Locale) {
  const format = new Intl.NumberFormat(localeTags[locale]);
  return Promise.all(
    map.stops.map(async (stop) => {
      const fallback =
        'destination' in stop
          ? await getDestination(stop.destination, defaultLocale)
          : undefined;
      const local =
        'destination' in stop && locale !== defaultLocale
          ? await getDestination(stop.destination, locale)
          : fallback;
      const name = 'name' in stop ? stop.name[locale] : (local ?? fallback)?.data.name;
      const coordinates = stop.coordinates ?? fallback?.data.coordinates;
      if (!name || !coordinates) {
        throw new Error(`${tour.id}: route map point is missing a name or coordinates`);
      }
      const days = stop.days.map((day) => {
        const index = tour.data.itinerary.findIndex((entry) => entry.day === day);
        if (
          index === -1 ||
          (stop.kind === 'overnight' && !tour.data.itinerary[index]?.overnight)
        ) {
          throw new Error(`${tour.id}: invalid route map day ${day} for ${name}`);
        }
        return { number: day, label: format.format(day), id: itineraryDayId(index) };
      });
      const consecutive =
        days.length > 1 && stop.days.every((day, index) => day === stop.days[0]! + index);
      const dayLabel = consecutive
        ? `${days[0]!.label}–${days.at(-1)!.label}`
        : days.map(({ label }) => label).join(',');
      return { ...stop, name, coordinates, days, dayLabel };
    }),
  );
}

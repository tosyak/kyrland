import type { TourMapRoute } from '../data/tour-maps';
import { cyclingLines } from '../data/maps/cycling-lines';
import { cyclingPoints, cyclingProgrammes } from '../data/maps/cycling-programmes';
import { jeepLines } from '../data/maps/jeep-lines';
import { jeepPoints, jeepProgrammes } from '../data/maps/jeep-programmes';
import source from '../data/maps/road-culture-programmes.json';
import { roadCultureLines } from '../data/maps/road-culture-lines';
import { defaultLocale, type Locale } from '../i18n';
import { getDestination, type TourEntry } from './content';

export type ProgrammeMapPoint = {
  coordinates: { lat: number; lng: number };
} & ({ destination: string } | { names: Record<Locale, string> });

export type ProgrammeMapDay = {
  points: readonly string[];
  overnight?: string;
  lines: readonly string[];
};

export type ProgrammeMapRoute = Omit<TourMapRoute, 'mode'> & {
  mode: TourMapRoute['mode'] | 'bike';
};

type Programmes = Readonly<Partial<Record<string, readonly ProgrammeMapDay[]>>>;
const programmes: Readonly<Partial<Record<TourEntry['data']['category'], Programmes>>> = {
  roadtrip: source.programmes,
  'jeep-tours': jeepProgrammes,
  cycling: cyclingProgrammes,
};
const points: Readonly<Partial<Record<string, ProgrammeMapPoint>>> = {
  ...source.points,
  ...jeepPoints,
  ...cyclingPoints,
};
const lines: Readonly<Partial<Record<string, TourMapRoute['coordinates']>>> = {
  ...roadCultureLines,
  ...jeepLines,
  ...cyclingLines,
};

export async function getTourProgrammeMap(slug: string, tour: TourEntry, locale: Locale) {
  const category = tour.data.category;
  const programme = programmes[category]?.[slug];
  if (!programme) return;
  const itinerary = tour.data.itinerary;
  if (programme.length !== itinerary.length || itinerary.some(({ day }, i) => day !== i + 1)) {
    throw new Error(`${tour.id}: map days differ from itinerary`);
  }

  const stops = await Promise.all(
    [...new Set(programme.flatMap((day) => [...day.points]))].map(async (id) => {
      const point = points[id];
      if (!point) throw new Error(`${tour.id}: unknown map point ${id}`);
      const destination =
        'destination' in point
          ? ((await getDestination(point.destination, locale)) ??
            (await getDestination(point.destination, defaultLocale)))
          : undefined;
      const name = 'names' in point ? point.names[locale] : destination?.data.name;
      if (!name) throw new Error(`${tour.id}: no name for map point ${id}`);
      const days = programme.flatMap((day, index) =>
        day.points.includes(id) ? [index + 1] : [],
      );
      const overnightDays = programme.flatMap((day, index) =>
        day.overnight === id ? [index + 1] : [],
      );
      const dayLabel =
        days.every((day, index) => day === (days[0] ?? 0) + index) && days.length > 1
          ? `${days[0]}–${days.at(-1)}`
          : days.join(',');
      return { id, name, days, dayLabel, overnightDays, coordinates: point.coordinates };
    }),
  );
  const stopNames = new Map(stops.map(({ id, name }) => [id, name]));
  const days = programme.map(({ points, overnight }, index) => ({
    day: index + 1,
    points: points.map((id, i) => ({
      name: stopNames.get(id)!,
      overnight: id === overnight && points.lastIndexOf(id) === i,
    })),
  }));
  const routes = programme.flatMap(({ lines: refs }, index) =>
    refs.map((ref): ProgrammeMapRoute => {
      const coordinates = lines[ref];
      if (!coordinates || coordinates.length < 2) {
        throw new Error(`${tour.id}: missing route geometry ${ref}`);
      }
      const prefix = ref.split(':', 1)[0];
      if (prefix !== 'road' && prefix !== 'walk' && prefix !== 'bike') {
        throw new Error(`${tour.id}: unknown route mode ${ref}`);
      }
      return { day: index + 1, mode: prefix, coordinates };
    }),
  );

  const extraCredit = stopNames.has('kaldama')
    ? { name: 'GeoNames', href: 'https://www.geonames.org/15402108/pereval-kaldama.html' }
    : undefined;
  return { days, stops, routes, extraCredit };
}

export type ProgrammeMap = NonNullable<Awaited<ReturnType<typeof getTourProgrammeMap>>>;

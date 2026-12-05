import { usablePhoto } from './photography';
import { commercial } from './commercial.mjs';
import type { ImageMetadata } from 'astro';
import type { ElevationDay } from '../components/ElevationProfile.astro';
import type { CategoryEntry, TourEntry } from './content';

/**
 * Presentation helpers for a tour entry.
 *
 * These exist because the migrated catalogue is uneven: some tours state an
 * altitude for every night, most state none, and a few state distances only as
 * ranges. Nothing here invents a figure — each helper returns undefined when
 * the source is silent, and the template omits that piece rather than filling
 * it with a guess.
 */

type Itinerary = TourEntry['data']['itinerary'];

/** The itinerary index also distinguishes blocks that share a day number. */
export function itineraryDayId(index: number): string {
  return `itinerary-day-${index + 1}`;
}

/**
 * Convert an itinerary into points the elevation chart can plot.
 *
 * Only days that actually state an altitude are plotted, and the x-axis step is
 * the gap in day numbers, so a tour that states altitudes on days 1, 4 and 8
 * draws them three and four apart rather than evenly. Returns undefined when
 * fewer than two days carry an altitude, which is the case for most of the
 * migrated catalogue — the template then omits the chart entirely.
 */
export function elevationDays(itinerary: Itinerary): ElevationDay[] | undefined {
  const stated = itinerary.filter(
    (day): day is (typeof itinerary)[number] & { elevationM: number } =>
      day.elevationM !== undefined,
  );
  if (stated.length < 2) return undefined;

  return stated.map((day, index) => {
    const previous = stated[index - 1];
    return {
      day: day.day,
      label: day.title,
      startM: previous?.elevationM ?? day.elevationM,
      endM: day.elevationM,
      /* Spacing by day number keeps the horizontal axis honest when a tour
         states altitude for only some of its days. */
      km: previous ? Math.max(1, day.day - previous.day) : 1,
    };
  });
}

/** Totals, but only when every day states the figure. A partial sum is a lie. */
export function statedTotals(itinerary: Itinerary): {
  distanceKm?: number;
  hikingHours?: number;
  drivingHours?: number;
} {
  const sumIfComplete = (pick: (day: Itinerary[number]) => number | undefined) => {
    const values = itinerary.map(pick);
    if (values.length === 0 || values.some((value) => value === undefined)) return undefined;
    return (values as number[]).reduce((total, value) => total + value, 0);
  };

  return {
    distanceKm: sumIfComplete((day) => day.distanceKm),
    hikingHours: sumIfComplete((day) => day.hikingHours),
    drivingHours: sumIfComplete((day) => day.drivingHours),
  };
}

/**
 * Alt text built from the route rather than the file name.
 *
 * A hero image labelled "pass.jpg" tells a screen-reader user nothing. This
 * describes where the picture was taken from the itinerary's own place names,
 * which is the closest honest description available without a human captioning
 * each photograph.
 */
export function heroAlt(tour: TourEntry): string {
  const days = tour.data.itinerary;
  const first = days[0]?.title;
  const last = days.at(-1)?.title;

  if (first && last && first !== last) {
    return `${tour.data.title}: ${first} to ${last}`;
  }
  if (tour.data.routeNote) {
    return `${tour.data.title}: ${tour.data.routeNote}`;
  }
  return tour.data.tagline ?? tour.data.title;
}

/**
 * The tour's own photograph, falling back to its category's.
 *
 * No images were migrated, so every tour currently falls back. Flagged in
 * docs/content-todo.md; the fallback keeps the layout stable meanwhile.
 */
export function heroImage(
  tour: TourEntry,
  category: CategoryEntry | undefined,
): ImageMetadata | undefined {
  return usablePhoto(tour.data.heroImage) ?? usablePhoto(category?.data.heroImage);
}

/** Departures still ahead of `from`, soonest first. Sold-out dates are kept. */
export function upcomingDepartures(tour: TourEntry, from: Date = new Date()) {
  return commercial(tour.data, from).departures;
}

/**
 * A compact season window, e.g. "Jun – Sep", for the card.
 *
 * The full SeasonBar is twelve cells and too heavy for a card, but the season
 * is part of the card contract, so this collapses the month list to its range.
 * A list with a gap in it (a tour that runs in spring and again in autumn) is
 * rendered as the outer bounds with an ellipsis, rather than pretending it is
 * continuous.
 */
export function seasonWindow(months: number[], localeTag: string): string | undefined {
  if (months.length === 0) return undefined;
  const sorted = [...months].sort((a, b) => a - b);
  const format = new Intl.DateTimeFormat(localeTag, { month: 'short' });
  const name = (month: number) => format.format(new Date(Date.UTC(2024, month - 1, 1)));

  if (sorted.length === 12) return undefined;

  const contiguous = sorted.every(
    (month, index) => index === 0 || month === (sorted[index - 1] ?? 0) + 1,
  );
  const first = sorted[0]!;
  const last = sorted.at(-1)!;
  if (sorted.length === 1) return name(first);
  return contiguous ? `${name(first)} – ${name(last)}` : `${name(first)} … ${name(last)}`;
}

/** Which duration band a tour falls in, for the catalogue filter. */
export type DurationBand = '1-3' | '4-7' | '8-14' | '15';

export function durationBand(days: number | undefined): DurationBand | undefined {
  if (days === undefined) return undefined;
  if (days <= 3) return '1-3';
  if (days <= 7) return '4-7';
  if (days <= 14) return '8-14';
  return '15';
}

import type { ImageMetadata } from 'astro';
import classicBasemap from '../assets/maps/classic-program.webp';
import type { Locale } from '../i18n';
import { classicProgramRoutes } from './maps/classic-program-routes';

type Coordinates = { lat: number; lng: number };

export interface TourMapRoute {
  day: number;
  mode: 'road' | 'walk';
  coordinates: readonly (readonly [lat: number, lng: number])[];
}

export type TourMapStop = {
  days: readonly number[];
  kind: 'visit' | 'overnight';
  labelSide?: 'left' | 'right' | 'above' | 'below';
  /** Move the marker away from nearby points, with a leader back to its position. */
  offset?: readonly [number, number];
} & (
  | { destination: string; coordinates?: Coordinates }
  | { name: Record<Locale, string>; coordinates: Coordinates }
);

export interface TourMap {
  basemap: ImageMetadata;
  /** Web Mercator crop. The image ratio determines the south edge. */
  west: number;
  east: number;
  north: number;
  lakeLabel: { destination: string; coordinates: Coordinates };
  credits: readonly { name: string; href: string }[];
  stops: readonly TourMapStop[];
  routes?: readonly TourMapRoute[];
  roadLabels?: readonly { ref: string; coordinates: Coordinates }[];
}

export const openStreetMapCredit = {
  name: '© OpenStreetMap · ODbL',
  href: 'https://www.openstreetmap.org/copyright',
};

/** Shared by all translations of the programme. Visit days follow the itinerary. */
export const tourMaps: Readonly<Partial<Record<string, TourMap>>> = {
  'classic-program': {
    // SRTM hillshade from Mapzen Terrarium z9. Issyk-Kul is from Natural Earth
    // 1:10m lakes v5.1.2, and Song-Kul (r15576907) and Orto-Tokoy (w23489201) from OSM.
    basemap: classicBasemap,
    west: 74.02,
    east: 79.07,
    north: 43.29,
    lakeLabel: { destination: 'issyk-kul', coordinates: { lat: 42.43, lng: 76.98 } },
    routes: classicProgramRoutes,
    roadLabels: [
      { ref: 'ЭМ-09', coordinates: { lat: 42.73765, lng: 77.74444 } },
      { ref: 'ЭМ-10', coordinates: { lat: 42.30704, lng: 77.8699 } },
      { ref: 'ЭМ-23', coordinates: { lat: 42.31846, lng: 75.89258 } },
      { ref: 'М-048', coordinates: { lat: 41.95179, lng: 77.65022 } },
      { ref: 'М-067', coordinates: { lat: 41.95376, lng: 75.53828 } },
    ],
    credits: [
      {
        name: 'USGS SRTM / Mapzen',
        href: 'https://github.com/tilezen/joerd/blob/master/docs/attribution.md#srtm',
      },
      {
        name: 'Natural Earth',
        href: 'https://www.naturalearthdata.com/downloads/10m-physical-vectors/',
      },
      openStreetMapCredit,
    ],
    stops: [
      {
        name: {
          en: 'Manas Airport',
          ru: 'Аэропорт «Манас»',
          de: 'Flughafen Manas',
          fr: 'Aéroport de Manas',
        },
        // Passenger terminal access road rather than the aerodrome centre.
        coordinates: { lat: 43.05308, lng: 74.47077 },
        days: [1, 10],
        kind: 'visit',
      },
      { destination: 'bishkek', days: [1, 9], kind: 'overnight' },
      { destination: 'ala-archa', days: [1], kind: 'visit' },
      { destination: 'burana', days: [2], kind: 'visit' },
      {
        destination: 'konorchek-canyons',
        coordinates: { lat: 42.5944, lng: 75.78372 },
        days: [2],
        kind: 'visit',
        labelSide: 'below',
        offset: [-11, 5],
      },
      { destination: 'cholpon-ata', days: [2], kind: 'overnight', labelSide: 'left' },
      {
        destination: 'chon-ak-suu-gorge',
        // The gorge marker from the destination's Trip to Kyrgyzstan source.
        coordinates: { lat: 42.7722, lng: 77.4728 },
        days: [3],
        kind: 'visit',
      },
      { destination: 'karakol', days: [3, 4], kind: 'overnight', labelSide: 'left' },
      {
        destination: 'altyn-arashan',
        coordinates: { lat: 42.3728, lng: 78.61173 },
        days: [4],
        kind: 'visit',
        labelSide: 'below',
      },
      { destination: 'jeti-oguz', days: [5], kind: 'visit', labelSide: 'left' },
      { destination: 'tamga', days: [5, 6], kind: 'overnight' },
      {
        destination: 'barskoon',
        coordinates: { lat: 42.01038, lng: 77.61321 },
        days: [6],
        kind: 'visit',
        labelSide: 'left',
        offset: [5, 13],
      },
      {
        destination: 'arabel',
        coordinates: { lat: 41.82401, lng: 77.6937 },
        days: [6],
        kind: 'visit',
      },
      {
        destination: 'skazka',
        coordinates: { lat: 42.15665, lng: 77.35402 },
        days: [6],
        kind: 'visit',
        labelSide: 'left',
        offset: [-17, 1],
      },
      { destination: 'kochkor', days: [7], kind: 'visit', labelSide: 'left' },
      // This is the Lake Song-Kul area. The programme does not name the yurt camp.
      { destination: 'song-kul', days: [7, 8], kind: 'overnight' },
      {
        destination: 'orto-tokoy-water-reservoir',
        // Location from the destination's Trip to Kyrgyzstan source.
        coordinates: { lat: 42.3129, lng: 75.9183 },
        days: [9],
        kind: 'visit',
        labelSide: 'left',
        offset: [22, 0],
      },
      {
        destination: 'boom-gorge',
        // Location from the destination's Trip to Kyrgyzstan source.
        coordinates: { lat: 42.676, lng: 75.8918 },
        days: [9],
        kind: 'visit',
        labelSide: 'above',
        offset: [13, -13],
      },
    ],
  },
};

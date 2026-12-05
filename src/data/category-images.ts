import type { ImageMetadata } from 'astro';
import type { Category } from '../content/_schemas';
import roadtrip from '../assets/categories/kyrgyzland-roadtrip-yurts-mountain-valley.jpg';
import trekking from '../assets/categories/kyrgyzland-trekking-camp-glacier-valley.jpg';
import mountaineering from '../assets/categories/kyrgyzland-mountaineering.jpg';
import skiTouring from '../assets/categories/kyrgyzland-ski-touring.jpg';
import jeepTours from '../assets/categories/kyrgyzland-jeep-tours.jpg';
import cycling from '../assets/categories/kyrgyzland-cycling.jpg';
import horseRiding from '../assets/categories/kyrgyzland-horse-riding.jpg';
import dayTrips from '../assets/categories/kyrgyzland-day-trips-eagle-hunting.jpg';
import motoTours from '../assets/categories/kyrgyzland-moto-tours.jpg';

/** Shared category photographs for cards in every locale. */
export const categoryImages: Record<Category, ImageMetadata> = {
  roadtrip,
  trekking,
  mountaineering,
  'ski-touring': skiTouring,
  'jeep-tours': jeepTours,
  cycling,
  'horse-riding': horseRiding,
  'day-trips': dayTrips,
  'moto-tours': motoTours,
};

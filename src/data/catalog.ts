import type { Locale } from '../i18n';
import type { ElevationDay } from '../components/ElevationProfile.astro';

/**
 * Placeholder catalogue for a family guiding outfit in the Kyrgyz Tien Shan.
 *
 * This is *content*, not interface text, so it does not live in src/i18n —
 * that directory is reserved for UI strings. Swap this module for a content
 * collection or a CMS client without touching the routes.
 *
 * Note which fields are and are not localised. Place names (Ala-Kul, Song-Köl,
 * Karakol) are proper nouns and stay in one form across every locale; only
 * prose is an `L10n`. That is also why itinerary day labels are plain strings.
 */

/** A string that exists in every locale. */
export type L10n = Record<Locale, string>;

export interface TourCategory {
  slug: string;
  name: L10n;
  summary: L10n;
}

export interface Tour {
  slug: string;
  category: string;
  destination: string;
  days: number;
  priceFrom: number;
  /** 1–5, rendered by DifficultyMeter as a shape, never as a colour. */
  difficulty: 1 | 2 | 3 | 4 | 5;
  maxAltitudeM: number;
  /** Months the tour departs, 1 = January. */
  months: number[];
  title: L10n;
  summary: L10n;
  itinerary: ElevationDay[];
}

export interface Destination {
  slug: string;
  name: L10n;
  summary: L10n;
  bestTime: L10n;
  coordinates: string;
  altitudeM: number;
}

export interface Post {
  slug: string;
  title: L10n;
  excerpt: L10n;
  date: string;
  readingMinutes: number;
  /** Drawn from the 1997-onward archive; rendered with the analogue treatment. */
  fromArchive?: boolean;
}

export interface Guide {
  slug: string;
  name: string;
  role: L10n;
  since: number;
  languages: string[];
  certifications: string[];
}

export interface ArchiveItem {
  id: string;
  date: string;
  reference: string;
  format: 'vhs' | 'hi8' | '35mm' | 'digital';
  caption: L10n;
  place: string;
  coordinates: string;
  altitudeM: number;
}

export const tourCategories: TourCategory[] = [
  {
    slug: 'high-passes',
    name: {
      en: 'High passes',
      ru: 'Высокие перевалы',
      de: 'Hohe Pässe',
      fr: 'Hauts cols',
    },
    summary: {
      en: 'Multi-day crossings above 3 500 m, on foot, with pack horses.',
      ru: 'Многодневные переходы выше 3 500 м пешком, с вьючными лошадьми.',
      de: 'Mehrtägige Übergänge über 3 500 m, zu Fuß, mit Packpferden.',
      fr: 'Traversées de plusieurs jours au-dessus de 3 500 m, à pied, avec chevaux de bât.',
    },
  },
  {
    slug: 'lakes-and-jailoo',
    name: {
      en: 'Lakes and jailoo',
      ru: 'Озёра и джайлоо',
      de: 'Seen und Jailoo',
      fr: 'Lacs et jailoo',
    },
    summary: {
      en: 'Summer pasture, herders’ camps and the lakes they move between.',
      ru: 'Летние пастбища, стоянки чабанов и озёра, между которыми они кочуют.',
      de: 'Sommerweiden, Hirtenlager und die Seen dazwischen.',
      fr: 'Pâturages d’été, campements de bergers et les lacs qu’ils relient.',
    },
  },
  {
    slug: 'felt-and-craft',
    name: {
      en: 'Felt and craft',
      ru: 'Войлок и ремесло',
      de: 'Filz und Handwerk',
      fr: 'Feutre et artisanat',
    },
    summary: {
      en: 'Shyrdak workshops in Kochkor, with the women who still cut them.',
      ru: 'Мастерские ширдаков в Кочкоре с мастерицами, которые их кроят.',
      de: 'Schyrdak-Werkstätten in Kotschkor, mit den Frauen, die sie schneiden.',
      fr: 'Ateliers de shyrdak à Kotchkor, avec les femmes qui les découpent.',
    },
  },
];

export const tours: Tour[] = [
  {
    slug: 'ala-kul-traverse',
    category: 'high-passes',
    destination: 'karakol',
    days: 5,
    priceFrom: 690,
    difficulty: 4,
    maxAltitudeM: 3860,
    months: [6, 7, 8, 9],
    title: {
      en: 'The Ala-Kul traverse',
      ru: 'Траверс Ала-Көл',
      de: 'Die Ala-Köl-Überschreitung',
      fr: 'La traversée d’Ala-Köl',
    },
    summary: {
      en: 'Five days over the pass to the hot springs, the route the family has walked since 1997.',
      ru: 'Пять дней через перевал к горячим источникам — маршрут, который семья ходит с 1997 года.',
      de: 'Fünf Tage über den Pass zu den heißen Quellen — die Route der Familie seit 1997.',
      fr: 'Cinq jours par le col jusqu’aux sources chaudes, l’itinéraire familial depuis 1997.',
    },
    itinerary: [
      { day: 1, label: 'Karakol → Sirota', startM: 1745, endM: 2540, km: 12 },
      { day: 2, label: 'Sirota → Ala-Kul lake', startM: 2540, endM: 3560, km: 9 },
      {
        day: 3,
        label: 'Ala-Kul pass → Altyn-Arashan',
        startM: 3560,
        endM: 2600,
        km: 14,
        peakM: 3860,
      },
      { day: 4, label: 'Altyn-Arashan → Ak-Suu', startM: 2600, endM: 1980, km: 16 },
      { day: 5, label: 'Ak-Suu → Karakol', startM: 1980, endM: 1745, km: 11 },
    ],
  },
  {
    slug: 'kel-suu-basin',
    category: 'high-passes',
    destination: 'kel-suu',
    days: 7,
    priceFrom: 1180,
    difficulty: 4,
    maxAltitudeM: 3930,
    months: [7, 8, 9],
    title: {
      en: 'Kel-Suu and the closed basin',
      ru: 'Кел-Суу и закрытая котловина',
      de: 'Kel-Suu und das abflusslose Becken',
      fr: 'Kel-Suu et le bassin fermé',
    },
    summary: {
      en: 'A week in the Naryn highlands, ending at a lake that drains underground.',
      ru: 'Неделя в нарынском высокогорье и озеро, которое уходит под землю.',
      de: 'Eine Woche im Hochland von Naryn, am Ende ein See, der unterirdisch abfließt.',
      fr: 'Une semaine dans les hauts plateaux de Naryn, jusqu’à un lac qui s’écoule sous terre.',
    },
    itinerary: [
      { day: 1, label: 'Naryn → Ak-Tal', startM: 2040, endM: 2310, km: 8 },
      { day: 2, label: 'Ak-Tal → Kurtka', startM: 2310, endM: 2880, km: 13 },
      { day: 3, label: 'Kurtka → Jaman-Echki', startM: 2880, endM: 3420, km: 11 },
      { day: 4, label: 'Jaman-Echki pass', startM: 3420, endM: 3930, km: 9 },
      { day: 5, label: 'Descent to Kel-Suu', startM: 3930, endM: 3514, km: 12 },
      { day: 6, label: 'Kel-Suu shore', startM: 3514, endM: 3514, km: 7 },
      { day: 7, label: 'Kel-Suu → Naryn', startM: 3514, endM: 2040, km: 15 },
    ],
  },
  {
    slug: 'song-kol-jailoo',
    category: 'lakes-and-jailoo',
    destination: 'song-kol',
    days: 4,
    priceFrom: 460,
    difficulty: 2,
    maxAltitudeM: 3446,
    months: [6, 7, 8, 9],
    title: {
      en: 'Song-Köl summer pasture',
      ru: 'Летовка на Сон-Көл',
      de: 'Sommerweide am Song-Köl',
      fr: 'Les estives de Song-Köl',
    },
    summary: {
      en: 'Four days on the jailoo, sleeping in the yurts of families we have known for decades.',
      ru: 'Четыре дня на джайлоо, с ночёвками в юртах семей, которых мы знаем десятилетиями.',
      de: 'Vier Tage auf dem Jailoo, in den Jurten von Familien, die wir seit Jahrzehnten kennen.',
      fr: 'Quatre jours sur le jailoo, sous la yourte de familles connues depuis des décennies.',
    },
    itinerary: [
      { day: 1, label: 'Kochkor → Kalmak-Ashuu', startM: 1800, endM: 3446, km: 10 },
      { day: 2, label: 'Kalmak-Ashuu → Song-Köl north', startM: 3446, endM: 3016, km: 14 },
      { day: 3, label: 'Song-Köl north → south shore', startM: 3016, endM: 3016, km: 16 },
      { day: 4, label: 'Song-Köl → Kochkor', startM: 3016, endM: 1800, km: 12 },
    ],
  },
  {
    slug: 'jyrgalan-ridges',
    category: 'high-passes',
    destination: 'jyrgalan',
    days: 6,
    priceFrom: 940,
    difficulty: 5,
    maxAltitudeM: 3800,
    months: [7, 8],
    title: {
      en: 'The Jyrgalan ridges',
      ru: 'Хребты Жыргалана',
      de: 'Die Grate von Dschyrgalan',
      fr: 'Les crêtes de Jyrgalan',
    },
    summary: {
      en: 'Our hardest route: six days of ridge walking out of a former coal village.',
      ru: 'Наш самый трудный маршрут: шесть дней по хребтам из бывшего шахтёрского посёлка.',
      de: 'Unsere härteste Route: sechs Tage Gratwandern ab einem früheren Bergarbeiterdorf.',
      fr: 'Notre itinéraire le plus dur : six jours de crêtes au départ d’un ancien village minier.',
    },
    itinerary: [
      { day: 1, label: 'Jyrgalan → Turnaly', startM: 2200, endM: 2650, km: 9 },
      { day: 2, label: 'Turnaly → Boz-Uchuk lakes', startM: 2650, endM: 3200, km: 12 },
      { day: 3, label: 'Boz-Uchuk → Terim-Tor', startM: 3200, endM: 3620, km: 11 },
      { day: 4, label: 'Terim-Tor ridge', startM: 3620, endM: 3800, km: 8 },
      { day: 5, label: 'Descent to Eki-Chat', startM: 3800, endM: 2800, km: 14 },
      { day: 6, label: 'Eki-Chat → Jyrgalan', startM: 2800, endM: 2200, km: 10 },
    ],
  },
  {
    slug: 'shyrdak-workshop',
    category: 'felt-and-craft',
    destination: 'song-kol',
    days: 3,
    priceFrom: 320,
    difficulty: 1,
    maxAltitudeM: 1840,
    months: [4, 5, 6, 7, 8, 9, 10],
    title: {
      en: 'Cutting a shyrdak',
      ru: 'Как кроят ширдак',
      de: 'Einen Schyrdak schneiden',
      fr: 'Découper un shyrdak',
    },
    summary: {
      en: 'Three days in Kochkor learning the interlocking cut, from wool to finished border.',
      ru: 'Три дня в Кочкоре: учимся встречному крою — от шерсти до готовой каймы.',
      de: 'Drei Tage in Kotschkor: der ineinandergreifende Schnitt, von der Wolle bis zur Bordüre.',
      fr: 'Trois jours à Kotchkor pour apprendre la découpe imbriquée, de la laine à la bordure.',
    },
    itinerary: [
      { day: 1, label: 'Kochkor — wool and dye', startM: 1800, endM: 1800, km: 2 },
      { day: 2, label: 'Kochkor — cutting the pattern', startM: 1800, endM: 1840, km: 3 },
      { day: 3, label: 'Kochkor — stitching the border', startM: 1840, endM: 1800, km: 2 },
    ],
  },
  {
    slug: 'ysyk-kol-south-shore',
    category: 'lakes-and-jailoo',
    destination: 'karakol',
    days: 5,
    priceFrom: 580,
    difficulty: 2,
    maxAltitudeM: 2480,
    months: [5, 6, 7, 8, 9, 10],
    title: {
      en: 'The south shore of Ysyk-Köl',
      ru: 'Южный берег Ысык-Көл',
      de: 'Das Südufer des Ysyk-Köl',
      fr: 'La rive sud d’Ysyk-Köl',
    },
    summary: {
      en: 'Petroglyphs, red canyons and a lake that has never frozen.',
      ru: 'Петроглифы, красные каньоны и озеро, которое никогда не замерзает.',
      de: 'Petroglyphen, rote Schluchten und ein See, der nie zufriert.',
      fr: 'Pétroglyphes, canyons rouges et un lac qui ne gèle jamais.',
    },
    itinerary: [
      { day: 1, label: 'Balykchy → Tamga', startM: 1607, endM: 1620, km: 6 },
      { day: 2, label: 'Tamga → Barskoon', startM: 1620, endM: 2100, km: 14 },
      { day: 3, label: 'Barskoon valley', startM: 2100, endM: 2480, km: 12 },
      { day: 4, label: 'Barskoon → Jeti-Ögüz', startM: 2480, endM: 1900, km: 15 },
      { day: 5, label: 'Jeti-Ögüz → Karakol', startM: 1900, endM: 1745, km: 9 },
    ],
  },
];

export const destinations: Destination[] = [
  {
    slug: 'karakol',
    coordinates: '42.4907° N 78.3956° E',
    altitudeM: 1745,
    name: { en: 'Karakol', ru: 'Каракол', de: 'Karakol', fr: 'Karakol' },
    summary: {
      en: 'Our base at the east end of the lake, under the Terskey Ala-Too.',
      ru: 'Наша база в восточной части озера, под Терскей Ала-Тоо.',
      de: 'Unsere Basis am Ostufer des Sees, unter dem Terskej Ala-Too.',
      fr: 'Notre base à l’est du lac, sous le Terskeï Ala-Too.',
    },
    bestTime: {
      en: 'June to September',
      ru: 'Июнь — сентябрь',
      de: 'Juni bis September',
      fr: 'De juin à septembre',
    },
  },
  {
    slug: 'song-kol',
    coordinates: '41.8383° N 75.1361° E',
    altitudeM: 3016,
    name: { en: 'Song-Köl', ru: 'Сон-Көл', de: 'Song-Köl', fr: 'Song-Köl' },
    summary: {
      en: 'A high lake ringed by summer pasture, empty for eight months of the year.',
      ru: 'Высокогорное озеро в кольце пастбищ, пустое восемь месяцев в году.',
      de: 'Ein Hochsee im Ring der Sommerweiden, acht Monate im Jahr leer.',
      fr: 'Un lac d’altitude cerné d’estives, désert huit mois par an.',
    },
    bestTime: {
      en: 'Late June to September',
      ru: 'Конец июня — сентябрь',
      de: 'Ende Juni bis September',
      fr: 'De fin juin à septembre',
    },
  },
  {
    slug: 'kel-suu',
    coordinates: '40.7500° N 76.2500° E',
    altitudeM: 3514,
    name: { en: 'Kel-Suu', ru: 'Кел-Суу', de: 'Kel-Suu', fr: 'Kel-Suu' },
    summary: {
      en: 'A drowned gorge on the Chinese border, reachable for ten weeks a year.',
      ru: 'Затопленное ущелье у китайской границы, доступное десять недель в году.',
      de: 'Eine geflutete Schlucht an der chinesischen Grenze, zehn Wochen im Jahr erreichbar.',
      fr: 'Une gorge noyée à la frontière chinoise, accessible dix semaines par an.',
    },
    bestTime: {
      en: 'July to early September',
      ru: 'Июль — начало сентября',
      de: 'Juli bis Anfang September',
      fr: 'De juillet à début septembre',
    },
  },
  {
    slug: 'jyrgalan',
    coordinates: '42.5500° N 78.9500° E',
    altitudeM: 2200,
    name: { en: 'Jyrgalan', ru: 'Жыргалан', de: 'Dschyrgalan', fr: 'Jyrgalan' },
    summary: {
      en: 'A coal village that ran out of coal and turned to its ridges instead.',
      ru: 'Шахтёрский посёлок, где кончился уголь — и остались хребты.',
      de: 'Ein Bergarbeiterdorf ohne Kohle, das sich seinen Graten zuwandte.',
      fr: 'Un village minier à court de charbon, reconverti vers ses crêtes.',
    },
    bestTime: {
      en: 'July and August',
      ru: 'Июль и август',
      de: 'Juli und August',
      fr: 'Juillet et août',
    },
  },
];

/**
 * Demo posts, carried over from the first scaffold of this site.
 *
 * These are one-paragraph placeholders, not articles, and the real editorial
 * collection is `articles` in src/content. Until the blog is rewired onto that
 * collection and the posts are actually written, every blog page renders about
 * fifty words — thin content, and thin content asking to be indexed is worse
 * than thin content that is not. The blog pages therefore ship `noindex`; it is
 * one line in each of the two templates, and it comes off the moment there is
 * something to read. Logged in docs/content-todo.md.
 */
export const posts: Post[] = [
  {
    slug: 'reading-a-shyrdak',
    date: '2026-06-18',
    readingMinutes: 8,
    title: {
      en: 'How to read a shyrdak',
      ru: 'Как читать ширдак',
      de: 'Wie man einen Schyrdak liest',
      fr: 'Comment lire un shyrdak',
    },
    excerpt: {
      en: 'The border tells you the workshop, the horns tell you the family.',
      ru: 'Кайма говорит о мастерской, рога — о семье, а порядок цветов — о том, в каком десятилетии войлок был свалян.',
      de: 'Die Bordüre nennt die Werkstatt, die Hörner die Familie.',
      fr: 'La bordure indique l’atelier, les cornes la famille.',
    },
  },
  {
    slug: 'first-season-1997',
    date: '2026-07-02',
    readingMinutes: 11,
    fromArchive: true,
    title: {
      en: 'The first season, 1997',
      ru: 'Первый сезон, 1997',
      de: 'Die erste Saison, 1997',
      fr: 'La première saison, 1997',
    },
    excerpt: {
      en: 'Four clients, one borrowed tent and a camcorder that ate batteries.',
      ru: 'Четыре клиента, одна одолженная палатка и камера, жравшая батарейки.',
      de: 'Vier Gäste, ein geliehenes Zelt und ein Camcorder, der Batterien fraß.',
      fr: 'Quatre clients, une tente empruntée et un caméscope avide de piles.',
    },
  },
  {
    slug: 'acclimatising-properly',
    date: '2026-08-11',
    readingMinutes: 6,
    title: {
      en: 'Acclimatising properly',
      ru: 'Как правильно акклиматизироваться',
      de: 'Richtig akklimatisieren',
      fr: 'S’acclimater correctement',
    },
    excerpt: {
      en: 'Why our Ala-Kul itinerary spends a night at 2 540 m that it does not need to.',
      ru: 'Почему на Ала-Көл мы ночуем на 2 540 м, хотя могли бы не ночевать.',
      de: 'Warum unsere Ala-Köl-Route eine Nacht auf 2 540 m einlegt, die sie nicht bräuchte.',
      fr: 'Pourquoi notre itinéraire d’Ala-Köl dort à 2 540 m sans nécessité.',
    },
  },
];

export const guides: Guide[] = [
  {
    slug: 'mikhail',
    name: 'Mikhail Danichkin',
    since: 1997,
    languages: ['Русский', 'English', 'Кыргызча'],
    certifications: ['IFMGA', 'WFR'],
    role: {
      en: 'Founder, IFMGA mountain guide',
      ru: 'Основатель, горный гид IFMGA',
      de: 'Gründer, IFMGA-Bergführer',
      fr: 'Fondateur, guide de haute montagne IFMGA',
    },
  },
  {
    slug: 'lyubov',
    name: 'Lyubov Danichkina',
    since: 1999,
    languages: ['Русский', 'English', 'Deutsch'],
    certifications: ['CMS', 'WFR'],
    role: {
      en: 'Mountaineering and high routes',
      ru: 'Альпинизм и высокогорные маршруты',
      de: 'Bergsteigen und Hochrouten',
      fr: 'Alpinisme et hautes routes',
    },
  },
  {
    slug: 'alexander',
    name: 'Alexander Danichkin',
    since: 1997,
    languages: ['Русский', 'English'],
    certifications: ['MS climbing', 'WFR'],
    role: {
      en: 'Climbing, and the house at Tamga',
      ru: 'Скалолазание и дом в Тамге',
      de: 'Klettern und das Haus in Tamga',
      fr: 'Escalade, et la maison de Tamga',
    },
  },
];

/** Holdings from the 1997-onward archive, used by the archive components. */
export const archive: ArchiveItem[] = [
  {
    id: 'ala-kul-1998',
    date: '1998-08-12',
    reference: 'KG-1998-014',
    format: 'vhs',
    place: 'Ala-Kul pass',
    coordinates: '42.4083° N 78.5389° E',
    altitudeM: 3860,
    caption: {
      en: 'The second season on the pass. Shot on a Panasonic M9 the clients had brought.',
      ru: 'Второй сезон на перевале. Снято на Panasonic M9, который привезли клиенты.',
      de: 'Die zweite Saison am Pass. Gefilmt mit einer Panasonic M9 der Gäste.',
      fr: 'La deuxième saison au col. Filmé avec le Panasonic M9 des clients.',
    },
  },
  {
    id: 'kochkor-2003',
    date: '2003-05-04',
    reference: 'KG-2003-062',
    format: 'hi8',
    place: 'Kochkor',
    coordinates: '42.2139° N 75.7500° E',
    altitudeM: 1800,
    caption: {
      en: 'Gulnara apa cutting a border pattern, the year we started the felt workshops.',
      ru: 'Гүлнара апа кроит кайму — в тот год мы начали войлочные мастерские.',
      de: 'Gulnara apa schneidet eine Bordüre, im Jahr unserer ersten Filzwerkstätten.',
      fr: 'Gulnara apa découpe une bordure, l’année de nos premiers ateliers de feutre.',
    },
  },
  {
    id: 'song-kol-1999',
    date: '1999-07-21',
    reference: 'KG-1999-031',
    format: '35mm',
    place: 'Song-Köl',
    coordinates: '41.8383° N 75.1361° E',
    altitudeM: 3016,
    caption: {
      en: 'First night on the jailoo. The yurt belonged to the Osmonov family.',
      ru: 'Первая ночь на джайлоо. Юрта семьи Осмоновых.',
      de: 'Erste Nacht auf dem Jailoo. Die Jurte gehörte der Familie Osmonow.',
      fr: 'Première nuit sur le jailoo. La yourte de la famille Osmonov.',
    },
  },
];

export function toursInCategory(category: string): Tour[] {
  return tours.filter((tour) => tour.category === category);
}

export function toursInDestination(destination: string): Tour[] {
  return tours.filter((tour) => tour.destination === destination);
}

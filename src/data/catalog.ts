import type { Locale } from '../i18n';

/**
 * Placeholder catalogue driving the dynamic routes.
 *
 * This is *content*, not interface text, so it does not live in src/i18n —
 * that directory is reserved for UI strings. Swap this module for a content
 * collection or a CMS client without touching the routes.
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
  title: L10n;
  summary: L10n;
  days: number;
  priceFrom: number;
  destination: string;
}

export interface Destination {
  slug: string;
  name: L10n;
  summary: L10n;
  bestTime: L10n;
}

export interface Post {
  slug: string;
  title: L10n;
  excerpt: L10n;
  date: string;
  readingMinutes: number;
}

export const tourCategories: TourCategory[] = [
  {
    slug: 'heritage-walks',
    name: {
      en: 'Heritage walks',
      ru: 'Прогулки по наследию',
      de: 'Kulturerbe-Spaziergänge',
      fr: 'Promenades patrimoniales',
    },
    summary: {
      en: 'Old towns, workshops and the people still keeping them going.',
      ru: 'Старые города, мастерские и люди, которые их сохраняют.',
      de: 'Altstädte, Werkstätten und die Menschen, die sie erhalten.',
      fr: 'Vieilles villes, ateliers et celles et ceux qui les font vivre.',
    },
  },
  {
    slug: 'food-and-wine',
    name: {
      en: 'Food and wine',
      ru: 'Еда и вино',
      de: 'Kulinarik und Wein',
      fr: 'Gastronomie et vin',
    },
    summary: {
      en: 'Markets, cellars and long lunches with the growers.',
      ru: 'Рынки, погреба и долгие обеды с виноделами.',
      de: 'Märkte, Keller und lange Mittagessen mit den Erzeugern.',
      fr: 'Marchés, caves et longs déjeuners chez les producteurs.',
    },
  },
  {
    slug: 'landscape',
    name: {
      en: 'Landscape',
      ru: 'Ландшафты',
      de: 'Landschaft',
      fr: 'Paysages',
    },
    summary: {
      en: 'Ridge lines, river valleys and the routes that cross them.',
      ru: 'Горные хребты, речные долины и маршруты через них.',
      de: 'Bergkämme, Flusstäler und die Wege, die sie queren.',
      fr: 'Crêtes, vallées fluviales et les chemins qui les traversent.',
    },
  },
];

export const tours: Tour[] = [
  {
    slug: 'old-town-stonecutters',
    category: 'heritage-walks',
    destination: 'north-coast',
    days: 3,
    priceFrom: 640,
    title: {
      en: 'The stonecutters of the old town',
      ru: 'Каменотёсы старого города',
      de: 'Die Steinmetze der Altstadt',
      fr: 'Les tailleurs de pierre de la vieille ville',
    },
    summary: {
      en: 'Three days tracing a masonry tradition through courtyards and quarries.',
      ru: 'Три дня по следам каменного ремесла — от дворов до каменоломен.',
      de: 'Drei Tage auf den Spuren einer Steinmetztradition durch Höfe und Brüche.',
      fr: 'Trois jours sur les traces d’une tradition de la pierre, des cours aux carrières.',
    },
  },
  {
    slug: 'monastery-libraries',
    category: 'heritage-walks',
    destination: 'high-valley',
    days: 4,
    priceFrom: 890,
    title: {
      en: 'Monastery libraries',
      ru: 'Монастырские библиотеки',
      de: 'Klosterbibliotheken',
      fr: 'Bibliothèques monastiques',
    },
    summary: {
      en: 'Four days among manuscripts, with the archivists who catalogue them.',
      ru: 'Четыре дня среди рукописей вместе с архивистами, которые их описывают.',
      de: 'Vier Tage zwischen Handschriften, mit den Archivarinnen, die sie erfassen.',
      fr: 'Quatre jours parmi les manuscrits, avec les archivistes qui les cataloguent.',
    },
  },
  {
    slug: 'cellar-to-cellar',
    category: 'food-and-wine',
    destination: 'river-plain',
    days: 5,
    priceFrom: 1180,
    title: {
      en: 'Cellar to cellar',
      ru: 'От погреба к погребу',
      de: 'Von Keller zu Keller',
      fr: 'De cave en cave',
    },
    summary: {
      en: 'Five days along a single valley, one grower at a time.',
      ru: 'Пять дней по одной долине — от винодела к виноделу.',
      de: 'Fünf Tage entlang eines Tals, ein Winzer nach dem anderen.',
      fr: 'Cinq jours le long d’une vallée, un vigneron après l’autre.',
    },
  },
  {
    slug: 'market-mornings',
    category: 'food-and-wine',
    destination: 'north-coast',
    days: 2,
    priceFrom: 380,
    title: {
      en: 'Market mornings',
      ru: 'Утро на рынке',
      de: 'Marktmorgen',
      fr: 'Matins de marché',
    },
    summary: {
      en: 'A weekend of early starts, coastal produce and a cooking table.',
      ru: 'Выходные с ранними подъёмами, местными продуктами и общим столом.',
      de: 'Ein Wochenende mit frühem Start, Küstenprodukten und Kochtisch.',
      fr: 'Un week-end de départs matinaux, de produits côtiers et de cuisine partagée.',
    },
  },
  {
    slug: 'ridge-traverse',
    category: 'landscape',
    destination: 'high-valley',
    days: 6,
    priceFrom: 1340,
    title: {
      en: 'The ridge traverse',
      ru: 'Траверс по хребту',
      de: 'Die Gratüberschreitung',
      fr: 'La traversée des crêtes',
    },
    summary: {
      en: 'Six days on the high route, sleeping in staffed mountain huts.',
      ru: 'Шесть дней по высокогорному маршруту с ночёвками в приютах.',
      de: 'Sechs Tage auf der Höhenroute, mit Nächten in bewirtschafteten Hütten.',
      fr: 'Six jours sur la haute route, en refuges gardés.',
    },
  },
  {
    slug: 'river-mouth-to-source',
    category: 'landscape',
    destination: 'river-plain',
    days: 7,
    priceFrom: 1520,
    title: {
      en: 'River mouth to source',
      ru: 'От устья к истоку',
      de: 'Von der Mündung zur Quelle',
      fr: 'De l’embouchure à la source',
    },
    summary: {
      en: 'A week following one river upstream, on foot and by boat.',
      ru: 'Неделя вверх по течению одной реки — пешком и на лодке.',
      de: 'Eine Woche flussaufwärts, zu Fuß und mit dem Boot.',
      fr: 'Une semaine à remonter une rivière, à pied et en bateau.',
    },
  },
];

export const destinations: Destination[] = [
  {
    slug: 'north-coast',
    name: {
      en: 'The north coast',
      ru: 'Северное побережье',
      de: 'Die Nordküste',
      fr: 'La côte nord',
    },
    summary: {
      en: 'Fishing towns, limestone cliffs and a working harbour.',
      ru: 'Рыбацкие городки, известняковые скалы и живой порт.',
      de: 'Fischerorte, Kalksteinklippen und ein arbeitender Hafen.',
      fr: 'Villages de pêcheurs, falaises calcaires et un port en activité.',
    },
    bestTime: {
      en: 'May to early October',
      ru: 'С мая по начало октября',
      de: 'Mai bis Anfang Oktober',
      fr: 'De mai à début octobre',
    },
  },
  {
    slug: 'high-valley',
    name: {
      en: 'The high valley',
      ru: 'Высокогорная долина',
      de: 'Das Hochtal',
      fr: 'La haute vallée',
    },
    summary: {
      en: 'Alpine pasture, monastic archives and very good bread.',
      ru: 'Альпийские пастбища, монастырские архивы и очень хороший хлеб.',
      de: 'Almwiesen, Klosterarchive und sehr gutes Brot.',
      fr: 'Alpages, archives monastiques et un très bon pain.',
    },
    bestTime: {
      en: 'June to September',
      ru: 'С июня по сентябрь',
      de: 'Juni bis September',
      fr: 'De juin à septembre',
    },
  },
  {
    slug: 'river-plain',
    name: {
      en: 'The river plain',
      ru: 'Речная долина',
      de: 'Die Flussebene',
      fr: 'La plaine fluviale',
    },
    summary: {
      en: 'Vineyards, water meadows and towns built on the trade.',
      ru: 'Виноградники, заливные луга и города, выросшие на торговле.',
      de: 'Weinberge, Auenwiesen und Städte, die vom Handel leben.',
      fr: 'Vignobles, prairies inondables et villes bâties sur le commerce.',
    },
    bestTime: {
      en: 'April to June, then September',
      ru: 'С апреля по июнь и в сентябре',
      de: 'April bis Juni, dann September',
      fr: 'D’avril à juin, puis septembre',
    },
  },
  {
    slug: 'eastern-steppe',
    name: {
      en: 'The eastern steppe',
      ru: 'Восточная степь',
      de: 'Die Oststeppe',
      fr: 'La steppe orientale',
    },
    summary: {
      en: 'Long horizons, burial mounds and a horse-breeding tradition.',
      ru: 'Далёкие горизонты, курганы и традиция коневодства.',
      de: 'Weite Horizonte, Grabhügel und eine Pferdezuchttradition.',
      fr: 'Horizons lointains, tumulus et une tradition d’élevage équin.',
    },
    bestTime: {
      en: 'Late April to June',
      ru: 'С конца апреля по июнь',
      de: 'Ende April bis Juni',
      fr: 'De fin avril à juin',
    },
  },
];

export const posts: Post[] = [
  {
    slug: 'what-a-guide-carries',
    date: '2026-06-18',
    readingMinutes: 6,
    title: {
      en: 'What a guide carries',
      ru: 'Что носит с собой гид',
      de: 'Was ein Guide mit sich trägt',
      fr: 'Ce qu’un guide emporte',
    },
    excerpt: {
      en: 'An inventory of the rucksack that follows every group, and why.',
      ru: 'Опись рюкзака, который идёт за каждой группой, и объяснение зачем.',
      de: 'Eine Inventur des Rucksacks, der jede Gruppe begleitet — und warum.',
      fr: 'L’inventaire du sac qui suit chaque groupe, et pourquoi.',
    },
  },
  {
    slug: 'reading-a-facade',
    date: '2026-07-02',
    readingMinutes: 9,
    title: {
      en: 'How to read a facade',
      ru: 'Как читать фасад',
      de: 'Wie man eine Fassade liest',
      fr: 'Comment lire une façade',
    },
    excerpt: {
      en: 'Window order, brick bonds and the seams where a building was rebuilt.',
      ru: 'Ритм окон, кладка и швы там, где здание перестраивали.',
      de: 'Fensterachsen, Mauerverbände und die Nähte späterer Umbauten.',
      fr: 'Rythme des fenêtres, appareillage et coutures des remaniements.',
    },
  },
  {
    slug: 'shoulder-season-argument',
    date: '2026-08-11',
    readingMinutes: 5,
    title: {
      en: 'The case for the shoulder season',
      ru: 'В защиту межсезонья',
      de: 'Ein Plädoyer für die Nebensaison',
      fr: 'Plaidoyer pour l’entre-saison',
    },
    excerpt: {
      en: 'Fewer people, better light, and the reason we schedule the way we do.',
      ru: 'Меньше людей, лучше свет — и почему мы строим расписание именно так.',
      de: 'Weniger Menschen, besseres Licht — und warum wir so planen.',
      fr: 'Moins de monde, une meilleure lumière, et notre logique de calendrier.',
    },
  },
];

export function toursInCategory(category: string): Tour[] {
  return tours.filter((tour) => tour.category === category);
}

export function toursInDestination(destination: string): Tour[] {
  return tours.filter((tour) => tour.destination === destination);
}

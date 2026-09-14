import type { Locale } from '../i18n';

/**
 * Place vocabulary for the catalogue filter and the tour cards.
 *
 * These are *not* the `destinations` collection. A destination is a place with
 * its own landing page and editorial; a place here is only a label and a filter
 * value, derived from each tour's own route line rather than invented. Keeping
 * them separate means a tour can say it visits Tash-Rabat without us having to
 * pretend there is a Tash-Rabat page.
 *
 * `match` holds every spelling the source pages use, in both languages — the
 * catalogue writes Song-Kul, Son-Kul and Сон-Куль for the same lake.
 */
export interface Place {
  slug: string;
  label: Record<Locale, string>;
  /** Lowercased substrings that identify this place in a route line. */
  match: string[];
}

export const PLACES: Place[] = [
  {
    slug: 'bishkek',
    label: { en: 'Bishkek', ru: 'Бишкек', de: 'Bischkek', fr: 'Bichkek' },
    match: ['bishkek', 'бишкек'],
  },
  {
    slug: 'ala-archa',
    label: { en: 'Ala-Archa', ru: 'Ала-Арча', de: 'Ala-Archa', fr: 'Ala-Artcha' },
    match: ['ala archa', 'ala-archa', 'ала-арча', 'ала арча'],
  },
  {
    slug: 'chon-kemin',
    label: { en: 'Chon-Kemin', ru: 'Чон-Кемин', de: 'Tschon-Kemin', fr: 'Tchon-Kemin' },
    match: ['chon kemin', 'chon-kemin', 'чон-кемин'],
  },
  {
    slug: 'issyk-kul',
    label: { en: 'Issyk-Kul', ru: 'Иссык-Куль', de: 'Yssykköl', fr: 'Issyk-Koul' },
    match: ['issyk kul', 'issyk-kul', 'иссык-куль', 'ысык-көл'],
  },
  {
    slug: 'cholpon-ata',
    label: { en: 'Cholpon-Ata', ru: 'Чолпон-Ата', de: 'Tscholpon-Ata', fr: 'Tcholpon-Ata' },
    match: ['cholpon ata', 'cholpon-ata', 'чолпон-ата'],
  },
  {
    slug: 'karakol',
    label: { en: 'Karakol', ru: 'Каракол', de: 'Karakol', fr: 'Karakol' },
    match: ['karakol', 'каракол'],
  },
  {
    slug: 'altyn-arashan',
    label: {
      en: 'Altyn-Arashan',
      ru: 'Алтын-Арашан',
      de: 'Altyn-Araschan',
      fr: 'Altyn-Arachan',
    },
    match: ['altyn arashan', 'altyn-arashan', 'алтын-арашан', 'арашан'],
  },
  {
    slug: 'ala-kul',
    label: { en: 'Ala-Kul', ru: 'Ала-Куль', de: 'Ala-Köl', fr: 'Ala-Köl' },
    match: ['ala kul', 'ala-kul', 'ала-куль', 'ала-көл'],
  },
  {
    slug: 'jyrgalan',
    label: { en: 'Jyrgalan', ru: 'Жыргалан', de: 'Dschyrgalan', fr: 'Jyrgalan' },
    match: ['jyrgalan', 'jergalan', 'джергалан', 'жыргалан'],
  },
  {
    slug: 'jeti-oguz',
    label: { en: 'Jeti-Oguz', ru: 'Джети-Огуз', de: 'Jeti-Ogus', fr: 'Jeti-Oguz' },
    match: [
      'jety oguz',
      'jety-oguz',
      'jeti-oguz',
      'djety oguz',
      'djety-oguz',
      'джеты-огуз',
      'джети-огуз',
    ],
  },
  {
    slug: 'tamga',
    label: { en: 'Tamga', ru: 'Тамга', de: 'Tamga', fr: 'Tamga' },
    match: ['tamga', 'тамга', 'тамги'],
  },
  {
    slug: 'barskoon',
    label: { en: 'Barskoon', ru: 'Барскоон', de: 'Barskoon', fr: 'Barskoon' },
    match: ['barskoon', 'барскоон', 'барскаун'],
  },
  {
    slug: 'arabel',
    label: {
      en: 'Arabel plateau',
      ru: 'Плато Арабель',
      de: 'Arabel-Hochebene',
      fr: 'Plateau d’Arabel',
    },
    match: ['arabel', 'арабель'],
  },
  {
    slug: 'tosor',
    label: { en: 'Tosor pass', ru: 'Перевал Тосор', de: 'Tosor-Pass', fr: 'Col de Tosor' },
    match: ['tosor', 'тосор'],
  },
  {
    slug: 'skazka',
    label: {
      en: 'Skazka canyon',
      ru: 'Каньон Сказка',
      de: 'Skazka-Canyon',
      fr: 'Canyon de Skazka',
    },
    match: ['skazka', 'сказка'],
  },
  {
    slug: 'song-kul',
    label: { en: 'Song-Kul', ru: 'Сон-Куль', de: 'Song-Köl', fr: 'Song-Köl' },
    match: ['song kul', 'song-kul', 'son kul', 'son-kul', 'сон-куль', 'соң-көл'],
  },
  {
    slug: 'kochkor',
    label: { en: 'Kochkor', ru: 'Кочкор', de: 'Kotschkor', fr: 'Kotchkor' },
    match: ['kochkor', 'кочкор'],
  },
  {
    slug: 'naryn',
    label: { en: 'Naryn', ru: 'Нарын', de: 'Naryn', fr: 'Naryn' },
    match: ['naryn', 'нарын'],
  },
  {
    slug: 'tash-rabat',
    label: { en: 'Tash-Rabat', ru: 'Таш-Рабат', de: 'Tasch-Rabat', fr: 'Tach-Rabat' },
    match: ['tash rabat', 'tash-rabat', 'таш-рабат'],
  },
  {
    slug: 'kel-suu',
    label: { en: 'Kel-Suu', ru: 'Кел-Суу', de: 'Kel-Suu', fr: 'Kel-Suu' },
    match: ['kel suu', 'kel-suu', 'кел-суу'],
  },
  {
    slug: 'suusamyr',
    label: { en: 'Suusamyr', ru: 'Суусамыр', de: 'Suusamyr', fr: 'Suusamyr' },
    match: ['suusamyr', 'суусамыр'],
  },
  {
    slug: 'kazarman',
    label: { en: 'Kazarman', ru: 'Казарман', de: 'Kasarman', fr: 'Kazarman' },
    match: ['kazarman', 'казарман'],
  },
  {
    slug: 'saimaluu-tash',
    label: {
      en: 'Saimaluu-Tash',
      ru: 'Саймалуу-Таш',
      de: 'Saimaluu-Tasch',
      fr: 'Saïmalouou-Tach',
    },
    match: ['saimaluu', 'саймалуу'],
  },
  {
    slug: 'jalal-abad',
    label: { en: 'Jalal-Abad', ru: 'Джалал-Абад', de: 'Dschalal-Abad', fr: 'Djalal-Abad' },
    match: ['jalal abad', 'jalal-abad', 'djalal abad', 'джалал-абад', 'джалалабад'],
  },
  {
    slug: 'arslanbob',
    label: { en: 'Arslanbob', ru: 'Арсланбоб', de: 'Arslanbob', fr: 'Arslanbob' },
    match: ['arslanbob', 'арсланбоб'],
  },
  {
    slug: 'osh',
    label: { en: 'Osh', ru: 'Ош', de: 'Osch', fr: 'Och' },
    match: ['osh city', 'osh region', ' osh', 'ош ', 'оша', 'ошская'],
  },
  {
    slug: 'sary-chelek',
    label: { en: 'Sary-Chelek', ru: 'Сары-Челек', de: 'Sary-Tschelek', fr: 'Sary-Tchelek' },
    match: ['sary chelek', 'sary-chelek', 'сары-челек', 'сары челек'],
  },
  {
    slug: 'kuilu',
    label: { en: 'Kuilu range', ru: 'Хребет Куйлю', de: 'Kuilu-Kette', fr: 'Chaîne de Kuilu' },
    match: ['kuilu', 'куйлю'],
  },
  {
    slug: 'turkestan-range',
    label: {
      en: 'Turkestan range',
      ru: 'Туркестанский хребет',
      de: 'Turkestankette',
      fr: 'Chaîne du Turkestan',
    },
    match: ['batken', 'баткен', 'karavshin', 'каравшин', 'ak su valley', 'ак-су'],
  },
  {
    slug: 'uzgen',
    label: { en: 'Uzgen', ru: 'Узген', de: 'Usgen', fr: 'Ouzgen' },
    match: ['uzgen', 'узген'],
  },
];

const BY_SLUG = new Map(PLACES.map((place) => [place.slug, place]));

export function placeLabel(slug: string, locale: Locale): string {
  return BY_SLUG.get(slug)?.label[locale] ?? slug;
}

export function knownPlace(slug: string): boolean {
  return BY_SLUG.has(slug);
}

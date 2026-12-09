import type { ProgrammeMapDay, ProgrammeMapPoint } from '../../lib/road-culture-map';

// Pins are on the OpenStreetMap route where possible. Camp and pickup pins represent areas.
export const cyclingPoints = {
  'airport-manas': {
    names: {
      en: 'Manas Airport',
      ru: 'Аэропорт «Манас»',
      de: 'Flughafen Manas',
      fr: 'Aéroport de Manas',
    },
    coordinates: { lat: 43.05308, lng: 74.47077 },
  },
  'kashka-suu': {
    names: { en: 'Kashka-Suu', ru: 'Кашка-Суу', de: 'Kaschka-Suu', fr: 'Kachka-Sou' },
    coordinates: { lat: 42.69949, lng: 74.53138 },
  },
  tokmok: {
    names: { en: 'Tokmok', ru: 'Токмок', de: 'Tokmok', fr: 'Tokmok' },
    coordinates: { lat: 42.837655, lng: 75.295152 },
  },
  'kegety-camp': {
    destination: 'kegety-gorge',
    coordinates: { lat: 42.52519, lng: 75.09692 },
  },
  'kegety-pass': {
    names: {
      en: 'Kegety Pass',
      ru: 'Перевал Кегети',
      de: 'Kegety-Pass',
      fr: 'Col de Kegety',
    },
    coordinates: { lat: 42.42709, lng: 75.03306 },
  },
  'kegety-south': {
    names: {
      en: 'Kochkor valley pickup area',
      ru: 'Район встречи с машиной в Кочкорской долине',
      de: 'Abholbereich im Tal von Kochkor',
      fr: 'Secteur de prise en charge dans la vallée de Kochkor',
    },
    coordinates: { lat: 42.24158, lng: 75.31715 },
  },
  balykchy: {
    names: {
      en: 'Balykchy (support vehicle route)',
      ru: 'Балыкчы (маршрут машины сопровождения)',
      de: 'Balyktschy (Route des Begleitfahrzeugs)',
      fr: 'Balykchy (trajet du véhicule d’assistance)',
    },
    coordinates: { lat: 42.4577, lng: 76.16731 },
  },
  'kyzart-pass': {
    destination: 'kyzart-pass',
    coordinates: { lat: 42.093565, lng: 75.138171 },
  },
  kilemche: {
    destination: 'kilemche-jailoo',
    coordinates: { lat: 41.98979, lng: 75.16004 },
  },
  'tuz-ashuu': {
    names: {
      en: 'Tuz-Ashuu Pass',
      ru: 'Перевал Туз-Ашуу',
      de: 'Tuz-Aschuu-Pass',
      fr: 'Col de Tuz-Ashuu',
    },
    coordinates: { lat: 41.96021, lng: 75.11328 },
  },
  'son-kul-mtb-camp': {
    names: {
      en: 'Song-Kul north shore',
      ru: 'Северный берег Сон-Куля',
      de: 'Nordufer des Song-Kul',
      fr: 'Rive nord du Song-Kul',
    },
    coordinates: { lat: 41.90432, lng: 75.04222 },
  },
  kurtka: {
    names: {
      en: 'Kurtka valley',
      ru: 'Долина Куртка',
      de: 'Kurtka-Tal',
      fr: 'Vallée de Kurtka',
    },
    coordinates: { lat: 41.41244, lng: 75.03246 },
  },
  baetovo: {
    names: { en: 'Baetovo', ru: 'Баетово', de: 'Baetovo', fr: 'Baetovo' },
    coordinates: { lat: 41.26639, lng: 74.96047 },
  },
  'mels-pass': {
    names: { en: 'MELS Pass', ru: 'Перевал МЭЛС', de: 'MELS-Pass', fr: 'Col de MELS' },
    coordinates: { lat: 41.07783, lng: 75.07217 },
  },
  'kulak-ashuu': {
    names: {
      en: 'Kulak-Ashuu Pass',
      ru: 'Перевал Кулак-Ашуу',
      de: 'Kulak-Aschuu-Pass',
      fr: 'Col de Kulak-Ashuu',
    },
    // Saddle cross-checked against the route group's GPS coordinates.
    // https://argonautics.narod.ru/reports/kirgiz_2011.htm (Appendix 10)
    coordinates: { lat: 40.98164, lng: 75.17328 },
  },
  'ak-sai-mtb': {
    destination: 'ak-sai-valley',
    coordinates: { lat: 40.71334, lng: 75.86857 },
  },
  'kichi-sary-beles': {
    names: {
      en: 'Kichi-Sary-Beles Pass',
      ru: 'Перевал Кичи-Сары-Белес',
      de: 'Kichi-Sary-Beles-Pass',
      fr: 'Col de Kichi-Sary-Beles',
    },
    // https://www.dangerousroads.org/asia/kyrgyzstan/9289-pereval-kitjine-sarybeles.html
    coordinates: { lat: 40.75841, lng: 76.35141 },
  },
  'kyndy-pass': {
    names: { en: 'Kyndy Pass', ru: 'Перевал Кынды', de: 'Kyndy-Pass', fr: 'Col de Kyndy' },
    // GeoNames 8066317, near Bosogo. The same name appears on a pass elsewhere in Naryn.
    coordinates: { lat: 41.14962, lng: 76.44505 },
  },
  'kichinaryn-mtb': {
    names: {
      en: 'Kichi-Naryn canyon',
      ru: 'Каньон Кичи-Нарын',
      de: 'Kichi-Naryn-Schlucht',
      fr: 'Canyon de Kichi-Naryn',
    },
    coordinates: { lat: 41.58252, lng: 76.44756 },
  },
  'jili-suu-mtb': {
    names: {
      en: 'Jili-Suu hot springs area',
      ru: 'Район горячих источников Джили-Суу',
      de: 'Thermalquellen von Jili-Suu',
      fr: 'Secteur des sources chaudes de Jili-Suu',
    },
    // Same route-group GPS report as Kulak-Ashuu. The pin is on the adjacent track.
    coordinates: { lat: 41.86595, lng: 77.03891 },
  },
} satisfies Record<string, ProgrammeMapPoint>;

export const cyclingProgrammes = {
  'kegety-kel-suu-tosor-mtb-12-day': [
    {
      points: ['airport-manas', 'bishkek', 'kashka-suu', 'ala-archa', 'bishkek'],
      overnight: 'bishkek',
      lines: [
        'road:airport-manas:bishkek',
        'road:bishkek:kashka-suu',
        'bike:kashka-suu:ala-archa',
      ],
    },
    {
      points: ['bishkek', 'tokmok', 'kegety-camp'],
      overnight: 'kegety-camp',
      lines: ['road:bishkek:tokmok', 'bike:tokmok:kegety-camp'],
    },
    {
      points: ['kegety-camp', 'kegety-pass', 'kegety-south', 'balykchy', 'kochkor'],
      overnight: 'kochkor',
      lines: [
        'bike:kegety-camp:kegety-pass',
        'bike:kegety-pass:kegety-south',
        'road:kegety-camp:kochkor-via-balykchy',
        'road:kegety-south:kochkor',
      ],
    },
    {
      points: [
        'kochkor',
        'kyzart-pass',
        'kilemche',
        'tuz-ashuu',
        'kalmak-ashuu',
        'son-kul-mtb-camp',
      ],
      overnight: 'son-kul-mtb-camp',
      lines: [
        'road:kochkor:kyzart-pass',
        'bike:kyzart-pass:son-kul-mtb-camp',
        'road:kochkor:kalmak-approach',
        'bike:kalmak-ashuu:son-kul-mtb-camp',
      ],
    },
    {
      points: ['son-kul-mtb-camp', 'moldo-ashuu', 'kurtka', 'baetovo'],
      overnight: 'baetovo',
      lines: [
        'bike:son-kul-mtb-camp:moldo-ashuu',
        'bike:moldo-ashuu:kurtka',
        'road:kurtka:baetovo',
      ],
    },
    {
      points: ['baetovo', 'mels-pass', 'kulak-ashuu', 'tash-rabat'],
      overnight: 'tash-rabat',
      lines: ['bike:baetovo:tash-rabat'],
    },
    {
      points: [
        'tash-rabat',
        'chatyr-kul-approach',
        'ak-sai-mtb',
        'kichi-sary-beles',
        'kel-suu-camp',
      ],
      overnight: 'kel-suu-camp',
      lines: [
        'road:tash-rabat:chatyr-kul-approach',
        'road:chatyr-kul-approach:ak-sai-mtb',
        'bike:ak-sai-mtb:kichi-sary-beles',
        'bike:kichi-sary-beles:kel-suu-camp',
      ],
    },
    {
      points: ['kel-suu-camp', 'kel-suu', 'kel-suu-camp', 'kyndy-pass', 'bosogo', 'naryn'],
      overnight: 'naryn',
      lines: [
        'walk:kel-suu-camp:kel-suu',
        'road:kel-suu-camp:kyndy-pass',
        'bike:kyndy-pass:bosogo',
        'road:bosogo:naryn',
      ],
    },
    {
      points: ['naryn', 'kichinaryn-mtb', 'jili-suu-mtb'],
      overnight: 'jili-suu-mtb',
      lines: ['road:naryn:kichinaryn-mtb', 'bike:kichinaryn-mtb:jili-suu-mtb'],
    },
    {
      points: ['jili-suu-mtb', 'tosor-pass', 'tosor', 'tamga'],
      overnight: 'tamga',
      lines: ['bike:jili-suu-mtb:tosor-pass', 'bike:tosor-pass:tosor', 'road:tamga:tosor'],
    },
    {
      points: ['tamga', 'boom', 'bishkek'],
      overnight: 'bishkek',
      lines: ['road:boom:tamga', 'road:bishkek:boom'],
    },
    {
      points: ['bishkek', 'airport-manas'],
      lines: ['road:airport-manas:bishkek'],
    },
  ],
} satisfies Record<string, readonly ProgrammeMapDay[]>;

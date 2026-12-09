import type { ProgrammeMapDay, ProgrammeMapPoint } from '../../lib/road-culture-map';

// Unless credited otherwise, pins come from the OSM extract used for the lines.
// The two Song-Kul pins mark shore areas where the itinerary describes a stay.
export const jeepPoints = {
  tosor: {
    names: { en: 'Tosor', ru: 'Тосор', de: 'Tosor', fr: 'Tosor' },
    coordinates: { lat: 42.16788, lng: 77.44176 },
  },
  'tosor-pass': {
    destination: 'tosor-pass',
    coordinates: { lat: 41.94745, lng: 77.36774 },
  },
  saruu: {
    names: {
      en: 'Saruu (Juuku)',
      ru: 'Саруу (Джууку)',
      de: 'Saruu (Juuku)',
      fr: 'Sarou (Djoukou)',
    },
    coordinates: { lat: 42.32036, lng: 77.92252 },
  },
  dolon: {
    names: { en: 'Dolon Pass', ru: 'Перевал Долон', de: 'Dolon-Pass', fr: 'Col de Dolon' },
    coordinates: { lat: 41.84022, lng: 75.74156 },
  },
  'kok-kiya-checkpoint': {
    names: {
      en: 'Ak-Sai checkpoint',
      ru: 'КПП Ак-Сай',
      de: 'Kontrollposten Ak-Sai',
      fr: 'Poste de contrôle d’Ak-Saï',
    },
    coordinates: { lat: 41.15041, lng: 76.44541 },
  },
  'kel-suu-view': {
    names: {
      en: 'Kel-Suu lakeshore',
      ru: 'Берег Кель-Суу',
      de: 'Ufer des Kel-Suu',
      fr: 'Rive du Kel-Suu',
    },
    coordinates: { lat: 40.70217, lng: 76.38999 },
  },
  'song-kul-south': {
    names: {
      en: 'Song-Kul south shore',
      ru: 'Южный берег Сон-Куля',
      de: 'Südufer des Song-Kul',
      fr: 'Rive sud du Song-Koul',
    },
    coordinates: { lat: 41.76219, lng: 75.14279 },
  },
  suusamyr: {
    destination: 'suusamyr',
    coordinates: { lat: 42.18151, lng: 73.95896 },
  },
  kyzart: {
    names: { en: 'Kyzart', ru: 'Кызарт', de: 'Kysart', fr: 'Kyzart' },
    coordinates: { lat: 41.97759, lng: 74.94923 },
  },
  'song-kul-north': {
    names: {
      en: 'Song-Kul north shore',
      ru: 'Северный берег Сон-Куля',
      de: 'Nordufer des Song-Kul',
      fr: 'Rive nord du Song-Koul',
    },
    coordinates: { lat: 41.90432, lng: 75.04222 },
  },
  'saimaluu-tash': {
    destination: 'saimaluu-tash',
    coordinates: { lat: 41.18047, lng: 73.81511 },
  },
  kaldama: {
    names: {
      en: 'Kaldama Pass',
      ru: 'Перевал Калдама',
      de: 'Kaldama-Pass',
      fr: 'Col de Kaldama',
    },
    // GeoNames 15402108, a pass marker. The local road graph routes via the Kok-Art tunnel.
    coordinates: { lat: 41.22125, lng: 73.72819 },
  },
} satisfies Record<string, ProgrammeMapPoint>;

export const jeepProgrammes = {
  'issyk-kul-high-passes-4x4': [
    {
      points: ['bishkek', 'cholpon-petroglyphs', 'tamga'],
      overnight: 'tamga',
      lines: [
        'road:bishkek:cholpon-petroglyphs',
        'road:cholpon-petroglyphs:karakol',
        'road:karakol:tamga',
      ],
    },
    {
      points: ['tamga', 'barskoon', 'barskoon-falls', 'arabel', 'tamga'],
      overnight: 'tamga',
      lines: [
        'road:tamga:barskoon',
        'walk:barskoon:barskoon-falls',
        'road:barskoon:arabel',
        'road:arabel:tamga',
      ],
    },
    {
      points: ['tamga', 'tosor', 'tosor-pass', 'tamga'],
      overnight: 'tamga',
      lines: ['road:tamga:tosor', 'road:tosor:tosor-pass'],
    },
    {
      points: ['tamga', 'skazka', 'jeti-oguz', 'tamga'],
      overnight: 'tamga',
      lines: ['road:tamga:skazka', 'walk:skazka:skazka-view', 'road:tamga:jeti-oguz'],
    },
    {
      points: ['tamga', 'saruu', 'tamga'],
      overnight: 'tamga',
      lines: ['road:tamga:saruu'],
    },
    {
      points: ['tamga', 'bokonbayevo', 'boom', 'bishkek'],
      lines: ['road:tamga:bokonbayevo', 'road:boom:bokonbayevo', 'road:bishkek:boom'],
    },
  ],
  'kel-suu-and-naryn-4x4': [
    {
      points: ['bishkek', 'boom', 'orto-tokoy', 'kochkor'],
      overnight: 'kochkor',
      lines: ['road:bishkek:boom', 'road:boom:orto-tokoy', 'road:orto-tokoy:kochkor'],
    },
    {
      points: ['kochkor', 'dolon', 'naryn'],
      overnight: 'naryn',
      lines: ['road:kochkor:dolon:naryn'],
    },
    {
      points: ['naryn', 'at-bashy', 'tash-rabat'],
      overnight: 'tash-rabat',
      lines: ['road:naryn:at-bashy', 'road:at-bashy:tash-rabat'],
    },
    {
      points: ['tash-rabat', 'at-bashy', 'kok-kiya-checkpoint', 'kel-suu-camp'],
      overnight: 'kel-suu-camp',
      lines: ['road:at-bashy:tash-rabat', 'road:at-bashy:bosogo', 'road:bosogo:kel-suu-camp'],
    },
    {
      points: ['kel-suu-camp', 'kel-suu-view', 'kel-suu-camp'],
      overnight: 'kel-suu-camp',
      lines: ['walk:kel-suu-trail'],
    },
    {
      points: ['kel-suu-camp', 'kok-kiya-checkpoint', 'at-bashy', 'naryn'],
      overnight: 'naryn',
      lines: ['road:bosogo:kel-suu-camp', 'road:at-bashy:bosogo', 'road:naryn:at-bashy'],
    },
    {
      points: ['naryn', 'moldo-ashuu', 'song-kul-south'],
      overnight: 'song-kul-south',
      lines: ['road:moldo-ashuu:naryn', 'road:song-kul-south:moldo-ashuu'],
    },
    {
      points: ['song-kul-south', 'kalmak-ashuu', 'kochkor', 'bishkek'],
      lines: [
        'road:song-kul-south:kalmak-ashuu',
        'road:kalmak-ashuu:kochkor',
        'road:orto-tokoy:kochkor',
        'road:boom:orto-tokoy',
        'road:bishkek:boom',
      ],
    },
  ],
  'bishkek-to-osh-southern-crossing-4x4': [
    {
      points: ['bishkek', 'too-ashuu', 'suusamyr'],
      overnight: 'suusamyr',
      lines: ['road:bishkek:too-ashuu', 'road:too-ashuu:suusamyr'],
    },
    {
      points: ['suusamyr', 'kyzart', 'song-kul-north'],
      overnight: 'song-kul-north',
      lines: ['road:suusamyr:kyzart', 'road:kyzart:song-kul-north'],
    },
    {
      points: ['song-kul-north'],
      overnight: 'song-kul-north',
      lines: [],
    },
    {
      points: ['song-kul-north', 'moldo-ashuu', 'kazarman'],
      overnight: 'kazarman',
      lines: [
        'road:song-kul-north:moldo-ashuu',
        'road:moldo-ashuu:jangy-talap',
        'road:jangy-talap:kazarman',
      ],
    },
    {
      points: ['kazarman', 'saimaluu-tash', 'kazarman'],
      overnight: 'kazarman',
      lines: [],
    },
    {
      points: ['kazarman', 'kaldama', 'jalal-abad'],
      overnight: 'jalal-abad',
      lines: [],
    },
    {
      points: ['jalal-abad', 'arslanbob'],
      overnight: 'arslanbob',
      lines: ['road:jalal-abad:arslanbob'],
    },
    {
      points: ['arslanbob', 'arslanbob-small-falls', 'arslanbob-big-falls', 'arslanbob'],
      overnight: 'arslanbob',
      lines: [
        'walk:arslanbob:arslanbob-small-falls',
        'road:arslanbob:arslanbob-trailhead',
        'walk:arslanbob-trailhead:arslanbob-big-falls',
      ],
    },
    {
      points: ['arslanbob', 'uzgen', 'osh'],
      overnight: 'osh',
      lines: ['road:arslanbob:uzgen', 'road:uzgen:osh'],
    },
    {
      points: ['osh', 'sulaiman-museum', 'sulaiman-too', 'osh-jayma-market', 'osh'],
      overnight: 'osh',
      lines: [
        'road:osh:sulaiman-museum',
        'walk:sulaiman-museum:sulaiman-too',
        'walk:sulaiman-too:osh-jayma-market',
      ],
    },
    {
      points: ['osh', 'osh-airport'],
      lines: ['road:osh:osh-airport'],
    },
  ],
} satisfies Record<string, readonly ProgrammeMapDay[]>;

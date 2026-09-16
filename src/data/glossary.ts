/**
 * The vocabulary this site uses, defined once.
 *
 * Two things live here. `TERMS` are the words — Kyrgyz, Russian, mountaineering
 * and trade terms — that appear in our tour descriptions and would otherwise
 * need explaining in every page that uses them. `CANONICAL` is the enforcement
 * list: for each concept we have picked one spelling, and every other spelling
 * is a variant that must not appear in our prose.
 *
 * The place names are not here. They live on the destinations themselves, in
 * `altNames`, so a place and its spellings cannot drift apart. The glossary page
 * reads both and prints one list.
 *
 * `scripts/audit-build.mjs` reads `CANONICAL` and fails the build if a variant
 * reaches a rendered page outside the glossary. That is the whole point of
 * writing the alternatives down: an entity that is spelled three ways is three
 * entities to a machine, and the only way to hold one spelling across 245 pages
 * and four locales is to make the other spellings a build error.
 */

export type GlossaryGroup = 'kyrgyz' | 'mountain' | 'trade' | 'geography';

export interface Term {
  /** The spelling we use. */
  term: string;
  /** Other spellings and the original-script form. */
  altNames?: string[];
  group: GlossaryGroup;
  /**
   * The definition, written to stand alone. Somebody quoting this sentence with
   * no surrounding page should have been answered.
   */
  definition: string;
  /** Where the word actually appears on this site, if it is worth pointing at. */
  seeAlso?: { label: string; href: string }[];
}

export const GLOSSARY_GROUPS: { id: GlossaryGroup; title: string; blurb: string }[] = [
  {
    id: 'kyrgyz',
    title: 'Kyrgyz and Russian words',
    blurb:
      'Words with no English equivalent that we use untranslated, because the translation would be wrong.',
  },
  {
    id: 'geography',
    title: 'Geography and place-name elements',
    blurb:
      'The recurring parts of Kyrgyz place names. Knowing four of them makes most of the map readable.',
  },
  {
    id: 'mountain',
    title: 'Mountain terms',
    blurb: 'Terms from trekking, mountaineering and ski touring, as we use them.',
  },
  {
    id: 'trade',
    title: 'Trade and qualification terms',
    blurb: 'What the certifications and the industry words mean, and what they do not mean.',
  },
];

export const TERMS: Term[] = [
  /* ---- Kyrgyz and Russian ---- */
  {
    term: 'jailoo',
    altNames: ['jailoo', 'jayloo', 'zhailoo', 'жайлоо'],
    group: 'kyrgyz',
    definition:
      'A jailoo is a Kyrgyz summer pasture, typically between 2,000 and 3,500 m, occupied by herding families from roughly June to September and empty the rest of the year. It is a working place, not a settlement: the yurts go up when the grass is ready and come down before the snow.',
    seeAlso: [
      { label: 'Song-Kul', href: '/destinations/song-kul/' },
      { label: 'Suusamyr', href: '/destinations/suusamyr/' },
    ],
  },
  {
    term: 'yurt',
    altNames: ['boz üy', 'boz uy', 'yurta', 'бозүй', 'юрта'],
    group: 'kyrgyz',
    definition:
      'A yurt is a portable round felt dwelling on a collapsible wooden frame, called boz üy in Kyrgyz. A herding family takes about two hours to raise one. A tourist yurt camp uses the same structure with beds and thick quilts instead of floor bedding, and is generally unheated after the stove goes out around midnight.',
    seeAlso: [{ label: 'Where you sleep', href: '/practical/what-to-pack/' }],
  },
  {
    term: 'shyrdak',
    altNames: ['shirdak', 'sirdak', 'шырдак'],
    group: 'kyrgyz',
    definition:
      'A shyrdak is a Kyrgyz felt carpet made by cutting two contrasting sheets of felt to the same pattern and inlaying each into the other, so nothing is wasted and the design reads twice. UNESCO listed Kyrgyz felt-carpet making as intangible cultural heritage in need of urgent safeguarding in 2012.',
  },
  {
    term: 'kumys',
    altNames: ['kymyz', 'kumiss', 'кымыз', 'кумыс'],
    group: 'kyrgyz',
    definition:
      'Kumys is fermented mare’s milk, slightly alcoholic and sharply sour, drunk on the jailoo from late spring to early autumn. It is offered to guests and refusing it is not rude, but a first glass upsets a fair number of stomachs unused to it — take a small one.',
  },
  {
    term: 'marshrutka',
    altNames: ['marshrutki', 'маршрутка'],
    group: 'kyrgyz',
    definition:
      'A marshrutka is a shared minibus running a fixed route without a fixed timetable, leaving when it is full. It is the cheapest way to move between Kyrgyz towns and the reason independent travel here is slow rather than expensive.',
    seeAlso: [{ label: 'Getting there', href: '/practical/getting-there/' }],
  },
  {
    term: 'ak-sakal',
    altNames: ['aksakal', 'ак сакал'],
    group: 'kyrgyz',
    definition:
      'An ak-sakal — literally "white beard" — is a village elder whose authority is social rather than official. In herding areas he is often the person who decides where visitors camp.',
  },

  /* ---- Geography ---- */
  {
    term: 'kul',
    altNames: ['köl', 'kol', 'kul', 'куль', 'көл'],
    group: 'geography',
    definition:
      'Kul (Kyrgyz köl) means lake. It ends most Kyrgyz lake names: Issyk-Kul, Song-Kul, Chatyr-Kul, Kel-Suu. We spell it -Kul throughout, which is the Russian-derived form most maps and visas use, and list the Kyrgyz -Köl spelling as an alternate.',
  },
  {
    term: 'suu',
    altNames: ['su', 'суу'],
    group: 'geography',
    definition: 'Suu means water or river in Kyrgyz — as in Kel-Suu and Ak-Suu.',
  },
  {
    term: 'too',
    altNames: ['tau', 'тоо'],
    group: 'geography',
    definition:
      'Too means mountain in Kyrgyz, tau in Kazakh — as in Ala-Too, the range on Bishkek’s southern horizon and the name this company took.',
  },
  {
    term: 'ashuu',
    altNames: ['ashu', 'ашуу'],
    group: 'geography',
    definition:
      'Ashuu means mountain pass. It appears in the names of most of the crossings a trek uses: Ala-Kul Ashuu, Tosor Ashuu.',
  },
  {
    term: 'syrt',
    altNames: ['syrts', 'сырт'],
    group: 'geography',
    definition:
      'A syrt is a high, flat, treeless plateau between ranges, typically 3,000–4,000 m in the Central Tien Shan. Syrts are the winter grazing that is too cold for summer use and too exposed for trees; the Arabel is the one most visitors see.',
    seeAlso: [{ label: 'Arabel plateau', href: '/destinations/arabel/' }],
  },
  {
    term: 'Tien Shan',
    altNames: ['Tian Shan', 'Tengri Tagh', 'Тянь-Шань', 'Теңир-Тоо'],
    group: 'geography',
    definition:
      'The Tien Shan is the 2,500 km mountain system running from Uzbekistan through Kyrgyzstan into China, and it covers most of Kyrgyzstan. Its high point is Jengish Chokusu (Pik Pobeda) at 7,439 m on the Chinese border. We spell it Tien Shan; Tian Shan is the more common Chinese-derived transliteration and means the same range.',
  },
  {
    term: 'Pamir-Alay',
    altNames: ['Pamir-Alai', 'Alai', 'Памиро-Алай'],
    group: 'geography',
    definition:
      'The Pamir-Alay is the mountain system in south-west Kyrgyzstan, separate from the Tien Shan and separated from it by the Fergana valley. Its best-known Kyrgyz feature is the Alay valley, which runs east–west below the 7,134 m Pik Lenin.',
    seeAlso: [{ label: 'Alay valley', href: '/destinations/alay-valley/' }],
  },

  /* ---- Mountain terms ---- */
  {
    term: 'acclimatisation',
    altNames: ['acclimatization'],
    group: 'mountain',
    definition:
      'Acclimatisation is the physiological adjustment to reduced oxygen at altitude, and it takes days rather than hours. The working rule above 3,000 m is to raise the sleeping altitude by no more than 500 m a day and take a rest day every 1,000 m; going higher during the day and returning to sleep low is how a trek buys altitude safely.',
    seeAlso: [
      {
        label: 'Altitude and acclimatisation',
        href: '/practical/altitude-and-acclimatisation/',
      },
    ],
  },
  {
    term: 'scree',
    group: 'mountain',
    definition:
      'Scree is loose broken rock on a slope. Kyrgyz passes are frequently scree on one side, which makes the descent slower and harder on the knees than the ascent — poles matter more than boots on it.',
  },
  {
    term: 'moraine',
    group: 'mountain',
    definition:
      'A moraine is the rubble a glacier has bulldozed into ridges and left behind. Walking a lateral moraine is the standard approach to a Tien Shan glacier and is rough, unstable ground rather than a path.',
  },
  {
    term: 'ski touring',
    altNames: ['ski-touring', 'skitouring'],
    group: 'mountain',
    definition:
      'Ski touring is climbing under your own power with skins on the skis and descending off-piste, with no lift involved. In Kyrgyzstan the season runs roughly January to March; a touring day is typically 800–1,200 m of ascent.',
    seeAlso: [{ label: 'Ski touring programmes', href: '/tours/ski-touring/' }],
  },
  {
    term: 'skins',
    altNames: ['climbing skins'],
    group: 'mountain',
    definition:
      'Skins are strips of directional plush stuck to the base of a touring ski so it grips going up and glides going down. They are removed at the top of the climb.',
  },
  {
    term: 'via ferrata',
    group: 'mountain',
    definition:
      'A via ferrata is a protected climbing route with fixed cable and rungs, climbed in a harness clipped to the cable. Kyrgyzstan has very few; where our programmes use fixed rope it is a guide-placed safety line, not a via ferrata.',
  },
  {
    term: 'grade',
    altNames: ['Russian grade', 'alpine grade'],
    group: 'mountain',
    definition:
      'Kyrgyz peaks are graded on the Russian system, 1B to 6B, which is not interchangeable with the French or alpine grades. As a rough orientation, Russian 2A is comparable to alpine PD and 4B to alpine TD, but the systems weigh altitude and remoteness differently and the comparison should not be used to choose a route.',
  },

  /* ---- Trade ---- */
  {
    term: 'IFMGA',
    altNames: ['UIAGM', 'IVBV', 'IFMGA/UIAGM'],
    group: 'trade',
    definition:
      'IFMGA is the International Federation of Mountain Guides Associations, the body whose carnet is the international standard for a mountain guide qualified on rock, ice and ski. The same qualification is called UIAGM in French and IVBV in German. It takes several years to obtain and is the only guiding qualification recognised across all member countries. Mikhail Danichkin has held it since 1997.',
    seeAlso: [{ label: 'Our guides', href: '/guides/' }],
  },
  {
    term: 'Master of Sports',
    altNames: ['Master of Sport', 'MS', 'мастер спорта'],
    group: 'trade',
    definition:
      'Master of Sports is a title in the Soviet and post-Soviet sports classification, awarded for competitive results rather than for instruction. It is evidence of a high personal standard in the discipline, not a guiding licence, and the two should not be confused. Alexander Danichkin holds it in climbing; Lyubov Danichkina holds the lower Candidate Master of Sport in mountaineering.',
    seeAlso: [{ label: 'Our guides', href: '/guides/' }],
  },
  {
    term: 'CBT',
    altNames: ['Community Based Tourism'],
    group: 'trade',
    definition:
      'CBT — Community Based Tourism — is a Kyrgyz network of village-level tourism associations that arranges homestays, horses and drivers directly with local families. It is a common alternative to a tour operator and a genuinely good option for an independent traveller; we use CBT families ourselves for horses in some valleys.',
  },
  {
    term: 'full board',
    altNames: ['fullboard', 'FB'],
    group: 'trade',
    definition:
      'Full board means all three meals are provided. On our trekking and jeep programmes it means the cook travels with the group; in guesthouses it means the house cooks. Where a programme says full board, no meal is at your own cost except in a town restaurant on a free evening.',
  },
  {
    term: 'border permit',
    altNames: ['border zone permit', 'frontier permit'],
    group: 'trade',
    definition:
      'A border permit is a document issued by the Kyrgyz border service required to enter the restricted zone near the Chinese and Tajik frontiers — including Kel-Suu, Chatyr-Kul, Inylchek and the Torugart road. It needs passport details, takes ten to fourteen working days, and cannot be obtained on arrival. We apply for it as part of any programme that enters the zone.',
    seeAlso: [
      { label: 'Kel-Suu', href: '/destinations/kel-suu/' },
      { label: 'Visas and entry', href: '/practical/visas-and-entry/' },
    ],
  },
];

/**
 * One spelling per concept, and the spellings that are therefore wrong in our
 * own prose. Consumed by the build audit.
 *
 * `scope` matters more than it looks. Most of these rules are about our own
 * inconsistency and apply to every locale — a person's surname does not change
 * between the English and German pages. But several "wrong" spellings are the
 * correct ones in another language: Tian Shan is standard French, Pamir-Alai is
 * standard German, Bischkek is how German writes Bishkek. Forcing the English
 * spelling onto those pages would be worse writing in the name of consistency,
 * so those rules are scoped to `en`.
 *
 * `variants` are matched case-insensitively on whole words. Keep anything
 * genuinely ambiguous off this list — it fails builds.
 */
export interface SpellingRule {
  /** The spelling we use. */
  use: string;
  /** Spellings that must not appear. */
  instead: string[];
  /**
   * `all` — wrong in every language, usually a proper name.
   * `en` — wrong in our English prose, but the correct form somewhere else.
   */
  scope: 'all' | 'en';
}

export const CANONICAL: SpellingRule[] = [
  /* The company and the family. A surname does not translate. */
  {
    use: 'Ala-Too Guides',
    instead: ['Ala Too Guides', 'AlaToo Guides', 'Alatoo Guides'],
    scope: 'all',
  },
  { use: 'Danichkin', instead: ['Danichkine', 'Danitchkin', 'Danychkin'], scope: 'all' },
  {
    use: 'Mikhail Danichkin',
    instead: ['Michael Danichkin', 'Mihail Danichkin'],
    scope: 'all',
  },
  {
    use: 'Alexander Danichkin',
    instead: ['Aleksandr Danichkin', 'Alexandr Danichkin'],
    scope: 'all',
  },
  {
    use: 'Lyubov Danichkina',
    instead: ['Liubov Danichkina', 'Lubov Danichkina'],
    scope: 'all',
  },
  { use: 'Anastasia Yahno', instead: ['Anastasiya Yahno', 'Anastasia Yakhno'], scope: 'all' },
  { use: 'IFMGA', instead: ['I.F.M.G.A.'], scope: 'all' },

  /* English prose only — each of these variants is somebody else's correct
     spelling, and the other locales use them deliberately. */
  { use: 'Kyrgyzstan', instead: ['Kirghizia', 'Kirgizia'], scope: 'en' },
  { use: 'Tien Shan', instead: ['Tian Shan', 'Tien-Shan', 'Tianshan'], scope: 'en' },
  { use: 'Pamir-Alay', instead: ['Pamir Alai', 'Pamir-Alai'], scope: 'en' },
  { use: 'acclimatisation', instead: ['acclimatization'], scope: 'en' },
  /* Not listed at all: Bischkek (correct German) and Frunze (the city's real
     name until 1991, which the heritage pages use deliberately). A variant that
     is right in some context does not belong on a list that fails builds. */
];

/**
 * English UI strings — the source of truth.
 *
 * `keyof typeof en` defines `UIKey`, so every other locale file is type-checked
 * against this object: a missing or misspelled key is a typecheck error, and
 * `assertComplete()` in ./index.ts turns it into a build error too.
 *
 * Keys are flat and dot-namespaced. Only *interface* text belongs here —
 * catalogue content lives in src/data/.
 */
const en = {
  // Site
  'site.name': 'Ala-Too Guides',
  'site.tagline': 'On the high passes since 1997',
  'site.description':
    'A family guiding outfit in the Kyrgyz Tien Shan. High passes, summer pasture and felt workshops, led by the people who live there. Since 1997.',

  // Navigation
  'nav.home': 'Home',
  'nav.tours': 'Tours',
  'nav.destinations': 'Destinations',
  'nav.about': 'About',
  'nav.heritage': 'Heritage',
  'nav.guides': 'Guides',
  'nav.practical': 'Practical info',
  'nav.faq': 'FAQ',
  'nav.reviews': 'Reviews',
  'nav.contact': 'Contact',
  'nav.blog': 'Journal',
  'nav.primary': 'Primary navigation',
  'nav.menu': 'Menu',
  'nav.close': 'Close',
  'nav.skipToContent': 'Skip to content',

  // Language switcher
  'lang.labelMenu': 'Language, in the menu',
  'lang.labelFooter': 'Language, in the footer',
  'lang.label': 'Language',
  'lang.en': 'English',
  'lang.ru': 'Русский',
  'lang.de': 'Deutsch',
  'lang.fr': 'Français',

  // Shared actions
  'action.readMore': 'Read more',
  'action.viewAll': 'View all',
  'action.bookNow': 'Book now',
  'action.enquire': 'Enquire',
  'action.backTo': 'Back to',
  'action.explore': 'Explore',

  // Page: home
  'home.title': 'Guided treks in the Kyrgyz Tien Shan',
  'home.description':
    'High passes, summer pasture and felt workshops in Kyrgyzstan, led by a family that has guided here since 1997.',
  'home.heroHeading': 'We have walked this pass since 1997',
  'home.heroLead':
    'A family of guides from Karakol. Small groups, pack horses, and routes we know in every season.',
  'home.featuredTours': 'Featured tours',
  'home.popularDestinations': 'Popular destinations',
  'home.fromTheJournal': 'From the journal',

  // Page: tours
  'tours.title': 'All tours',
  'tours.description':
    'Browse every guided tour by theme — heritage, food, landscape and city walks.',
  'tours.heading': 'Tours',
  'tours.lead': 'Browse by theme, or jump straight to a destination.',
  'tours.categories': 'Categories',
  'tours.duration': 'Duration',
  'tours.days': 'days',
  'tours.groupSize': 'Group size',
  'tours.from': 'From',
  'tours.perPerson': 'per person',
  'tours.included': "What's included",
  'tours.itinerary': 'Itinerary',
  'tours.noResults': 'No tours match this selection yet.',

  // Page: destinations
  'destinations.title': 'Destinations',
  'destinations.description':
    'Regions, cities and landscapes we travel through, with guidance on when to go.',
  'destinations.heading': 'Destinations',
  'destinations.lead': 'Where we go, and what makes each place worth the journey.',
  'destinations.toursHere': 'Tours in this destination',
  'destinations.bestTime': 'Best time to visit',

  // Page: about
  'about.title': 'About us',
  'about.description': 'Who we are, how we work, and why we keep our groups small.',
  'about.heading': 'About us',
  'about.lead': 'One family, the same valleys, and a filing cabinet of tapes.',

  // Page: heritage
  'heritage.title': 'Heritage',
  'heritage.description':
    'The history, architecture and craft traditions behind the places we visit.',
  'heritage.heading': 'Heritage',
  'heritage.lead': 'Felt, dye and the interlocking cut — what the patterns actually record.',

  // Page: guides
  'guides.title': 'Our guides',
  'guides.description':
    'The four people who lead our trips: an IFMGA mountain guide, a former USSR climbing champion, a Candidate Master of Sport, and the person who plans it all.',
  'guides.heading': 'Our guides',
  'guides.lead': 'Four people. Three of them are related, and all four live here.',

  // Page: practical
  'practical.title': 'Practical information',
  'practical.description':
    'Visas, transport, currency, weather and what to pack before you travel.',
  'practical.heading': 'Practical information',
  'practical.lead': 'The admin, handled before you arrive.',

  // Page: FAQ
  'faq.title': 'Frequently asked questions',
  'faq.description':
    'Short answers on booking, visas, altitude, money and what we are like to travel with, each linking to the page that covers it properly.',
  'faq.heading': 'Frequently asked questions',
  'faq.lead': 'If your question is not here, write to us.',

  // Page: reviews
  'reviews.title': 'Reviews',
  'reviews.description': 'What travellers say after walking these routes with us.',
  'reviews.heading': 'Reviews',
  'reviews.lead': 'Unedited, and occasionally unflattering.',

  // Page: contact
  'contact.title': 'Contact',
  'contact.description':
    'Ask us about a trip in Kyrgyzstan. A named person replies within one working day, in English, Russian, Kyrgyz or German, and a proposal is free.',
  'contact.heading': 'Contact',
  'contact.lead': 'We answer within one working day.',

  // Page: blog
  'blog.title': 'Journal',
  'blog.description': 'Field notes, route reports and reading lists from our guides.',
  'blog.heading': 'Journal',
  'blog.lead': 'Notes from the road, written between tours.',
  'blog.publishedOn': 'Published on',
  'blog.readingTime': 'min read',

  // Contact form
  'form.name': 'Your name',
  'form.email': 'Email address',
  'form.subject': 'Subject',
  'form.message': 'Message',
  'form.submit': 'Send message',
  'form.sending': 'Sending…',
  'form.optional': 'optional',
  'form.success': 'Thank you — your message is on its way.',

  // Form validation
  'error.required': 'This field is required.',
  'error.email': 'Enter a valid email address.',
  'error.tooShort': 'This is a little too short.',
  'error.tooLong': 'This is a little too long.',
  'error.generic': 'Something went wrong. Please try again.',

  // Errors
  'error.404.title': 'Page not found',
  'error.404.heading': 'We cannot find that page',
  'error.404.lead': 'The link may be out of date, or the page may have moved.',

  // Footer
  'footer.explore': 'Explore',
  'footer.company': 'Company',
  'footer.support': 'Support',
  'footer.rights': 'All rights reserved.',
  'footer.builtWith': 'Built for slow travel.',

  // Theme toggle
  'theme.label': 'Theme',
  'theme.light': 'Light',
  'theme.dark': 'Dark',
  'theme.system': 'System',

  // Units, figures and statistics
  'units.m': 'm',
  'units.km': 'km',
  'units.days': 'days',
  'units.nights': 'nights',
  'units.hours': 'h',
  'units.people': 'people',
  'stat.altitude': 'Altitude',
  'stat.maxAltitude': 'Max altitude',
  'stat.distance': 'Distance',
  'stat.duration': 'Duration',
  'stat.ascent': 'Ascent',
  'stat.descent': 'Descent',
  'stat.groupSize': 'Group size',
  'stat.coordinates': 'Coordinates',
  'difficulty.label': 'Difficulty',
  'difficulty.1': 'Gentle',
  'difficulty.2': 'Moderate',
  'difficulty.3': 'Demanding',
  'difficulty.4': 'Hard',
  'difficulty.5': 'Severe',
  'difficulty.outOf': 'out of 5',
  'season.label': 'Season',
  'season.runs': 'Departs',
  'season.closed': 'No departures',
  'elevation.label': 'Elevation profile',
  'elevation.dataTable': 'Elevation data',
  'price.from': 'From',
  'price.perPerson': 'per person',

  // Archive, guides, itinerary and interface controls
  'itinerary.label': 'Itinerary',
  'itinerary.day': 'Day',
  'itinerary.overnight': 'Overnight',
  'archive.label': 'Archive',
  'archive.format': 'Format',
  'archive.ref': 'Ref.',
  'archive.then': 'Then',
  'archive.now': 'Now',
  'archive.yearsApart': 'years apart',
  'archive.silent': 'Silent footage',
  'archive.fromArchive': 'From our archive',
  'guide.label': 'Guide',
  'guide.since': 'Guiding since',
  'guide.certified': 'Certified',
  'guide.languages': 'Languages',
  'trust.label': 'Why travel with us',
  'filter.label': 'Filter tours',
  'filter.category': 'Category',
  'filter.any': 'Any',
  'filter.clear': 'Clear filters',
  'filter.results': 'tours match',
  'sort.label': 'Sort by',
  'sort.recommended': 'Recommended',
  'sort.priceLow': 'Price, lowest',
  'sort.priceHigh': 'Price, highest',
  'sort.durationShort': 'Duration, shortest',
  'sort.altitudeHigh': 'Altitude, highest',
  'form.phone': 'Phone',
  'form.groupSize': 'Number of travellers',
  'form.preferredDates': 'Preferred dates',
  'form.tourOfInterest': 'Tour of interest',
  'form.requiredMark': 'required',
  'form.errorSummary': 'Please correct the fields below.',
  'form.enquiry': 'Send enquiry',
  'gallery.label': 'Gallery',
  'a11y.breadcrumb': 'Breadcrumb',
  'a11y.opensNewTab': 'opens in a new tab',
  'nav.openMenu': 'Open menu',
  'nav.closeMenu': 'Close menu',

  // Page content
  'about.timelineLabel': 'How we got here',
  'about.y1997': 'The first season',
  'about.y1997Body':
    'Mikhail takes four Dutch clients over Ala-Kul with a borrowed tent, the year he finishes his IFMGA carnet. Someone brings a camcorder; we still have the tape.',
  'about.y2003': 'The felt workshops begin',
  'about.y2003Body':
    'Gulnara apa agrees to teach the interlocking cut to visitors in Kochkor. Twenty-three years later her granddaughter runs the same course.',
  'about.y2011': 'Kel-Suu opens to visitors',
  'about.y2011Body':
    'The border zone permit becomes obtainable. We run the first crossing that August and lose two days to weather.',
  'about.y2019': 'The office takes over the planning',
  'about.y2019Body':
    'Anastasia takes over the itineraries and the permits. Mikhail still walks the Ala-Kul traverse every season.',
  'archive.sectionLabel': 'From the archive',
  'archive.sectionLead':
    'We have filmed and photographed every season since 1997. The early material is 4:3, soft and colour-shifted — we frame it as the record it is rather than cropping it to match.',
  'heritage.sameSlope': 'The same slope, 26 years apart',

  // Trust strip
  'trust.years': 'Years guiding',
  'trust.guides': 'Family guides',
  'trust.highest': 'Highest pass',

  // Language availability
  'lang.notAvailable': 'Not available in this language',

  // Tour detail page
  'tour.keyFacts': 'Key facts',
  'tour.overview': 'Overview',
  'tour.departures': 'Departure dates',
  'tour.nextDepartures': 'Next departures',
  'tour.noDepartures': 'No scheduled dates — this programme is arranged on request.',
  'tour.excluded': 'Not included',
  'tour.equipment': 'What to bring',
  'tour.guides': 'Your guides',
  'tour.related': 'Related tours',
  'tour.priceTiers': 'Price per person by group size',
  'tour.people': 'people',
  'tour.route': 'Route',
  'tour.startEnd': 'Start / end',
  'tour.vehicles': 'Vehicles',
  'tour.roadSurface': 'Road',
  'tour.driving': 'Driving',
  'tour.hiking': 'On foot',
  'tour.meals': 'Meals',
  'tour.draftNotice': 'This programme is not yet on sale. Pricing is being confirmed.',
  'tour.catalogueEmpty':
    'Our catalogue is being updated. Browse by category below, or write to us and we will send the current programmes.',
  'status.open': 'Places available',
  'status.limited': 'Few places left',
  'status.full': 'Sold out',
  'meals.breakfast': 'breakfast',
  'meals.lunch': 'lunch',
  'meals.dinner': 'dinner',
  'stay.hotel': 'Hotel',
  'stay.guesthouse': 'Guesthouse',
  'stay.yurt': 'Yurt',
  'stay.tent': 'Tent',
  'stay.mountain-hut': 'Mountain hut',
  'surface.asphalt': 'Asphalt',
  'surface.gravel': 'Gravel',
  'surface.dirt-track': 'Dirt track',
  'surface.4wd-track': '4WD track',

  // Catalogue filters and cards
  'filter.destination': 'Destination',
  'filter.duration': 'Duration',
  'filter.month': 'Month of travel',
  'filter.active': 'filters active',
  'filter.clearAll': 'Clear all',
  'filter.showing': 'Showing',
  'filter.of': 'of',
  'filter.noResults': 'Nothing matches all of those at once.',
  'filter.relaxHint': 'Try relaxing one of these:',
  'filter.wouldShow': 'would show',
  'filter.legend': 'Narrow the catalogue',
  'duration.1-3': '1–3 days',
  'duration.4-7': '4–7 days',
  'duration.8-14': '8–14 days',
  'duration.15': '15+ days',
  'card.visits': 'Visits',
  'card.groupCap': 'Max group',
  'card.season': 'Runs',
  'card.provisional': 'Price being confirmed',
  'catalog.winterLead': 'It is ski touring season',
  'catalog.winterLeadBody':
    'From November to March the high routes are shut and the skiing is at its best — dry continental snow in the Terskey Ala-Too, and almost nobody on it.',
  'catalog.summerLead': 'The passes are open',
  'catalog.summerLeadBody':
    'From June to September the high passes clear, the yurt camps go up on the summer pasture, and the border-zone tracks become drivable.',
  'catalog.seeCategory': 'See the programmes',
  'category.relatedDestinations': 'Where these tours go',
  'category.questions': 'Questions about this category',
  'category.programmes': 'Programmes',

  // Destinations
  'dest.gettingThere': 'Getting there',
  'dest.permit': 'Permit required',
  'dest.whatYouDo': 'What you do there',
  'dest.sleeping': 'Where you sleep',
  'dest.caveat': 'One honest caveat',
  'dest.firstHand': 'What we know first-hand',
  'dest.sources': 'Sources',
  'dest.sourcesNote':
    'Every figure on this page was checked against at least two independent sources. They are listed so you can check them too.',
  'dest.ourTours': 'Our tours that go there',
  'dest.nearby': 'Nearby',
  'dest.gallery': 'Gallery',
  'dest.accessRating': 'Ease of access',
  'dest.seasonOpen': 'Reachable',
  'dest.noTours': 'No tour in our catalogue currently goes here.',
  'dest.retrieved': 'retrieved',
  'dest.tourCount': 'tours',
  'dest.indexLead':
    'Every place we run tours to, in one list. No categories, no popular-versus-hidden split — just the country, alphabetically.',
  'dest.filterRegion': 'Region',
  'region.issyk-kul': 'Issyk-Kul',
  'region.naryn': 'Naryn',
  'region.chuy': 'Chuy',
  'region.talas': 'Talas',
  'region.osh': 'Osh',
  'region.jalal-abad': 'Jalal-Abad',
  'region.batken': 'Batken',

  // Vehicles and activities (destination pages)
  'vehicle.car': 'Any car',
  'vehicle.minibus': 'Minibus',
  'vehicle.4wd': '4WD only',
  'vehicle.on-foot': 'On foot',
  'vehicle.horseback': 'On horseback',
  'activity.trekking': 'Trekking',
  'activity.horse-riding': 'Horse riding',
  'activity.ski-touring': 'Ski touring',
  'activity.cycling': 'Cycling',
  'activity.cultural-visit': 'Cultural visit',
  'activity.craft-workshop': 'Craft workshop',
  'activity.wildlife-watching': 'Wildlife watching',
  'activity.photography': 'Photography',
  'activity.swimming': 'Swimming',
  'activity.hot-springs': 'Hot springs',
  'activity.yurt-stay': 'Yurt stay',
  'activity.archive-screening': 'Archive screening',
  'activity.mountaineering': 'Mountaineering',
  'activity.rock-climbing': 'Rock climbing',
  'activity.eagle-hunting': 'Eagle hunting',

  // Destinations index: the country
  'destIntro.p1':
    'Kyrgyzstan is a small country made almost entirely of mountains. Its average elevation is about 2 750 m, roughly 94 per cent of it lies above 1 000 m, and something close to a third of it is higher than 3 000 m. There is no coast, one major city, and two mountain systems — the Tien Shan across the north, east and centre, and the Pamir-Alay along the southern border. Almost everything worth travelling for is a consequence of that geometry: where the passes are, when they open, and which valleys the road gets into before the snow closes it again.',
  'destIntro.h2ranges': 'The ranges',
  'destIntro.p2':
    'Four ranges do most of the work. The **Kyrgyz Ala-Too** walls the northern capital and holds Ala-Archa, an hour from Bishkek. The **Kungey** and **Terskey Ala-Too** face each other across Issyk-Kul and carry everything the Karakol area is known for — Ala-Kul, Altyn-Arashan, Jeti-Oguz, Barskoon. Behind them the **Inner Tien Shan** flattens into the syrts: high, cold, treeless basins at 3 000 to 4 000 m where Song-Kul, Chatyr-Kul and Kel-Suu sit. In the far east the **Central Tien Shan** rises to Jengish Chokusu at 7 439 m and Khan Tengri above the Inylchek glacier. And in the south, across the Fergana valley, the **Alay** and **Trans-Alay** carry Lenin Peak at 7 134 m.',
  'destIntro.h2lakes': 'The lakes',
  'destIntro.p3':
    "Three lakes carry most of the country's tourism and they are nothing like one another. **Issyk-Kul** at 1 607 m is enormous, slightly saline, 668 m deep and never freezes; it has a resort north shore and a mountain south shore, and the two are different holidays. **Song-Kul** at 3 016 m is a summer pasture with a lake in the middle of it, reachable for four months and empty for eight. **Chatyr-Kul** at 3 530 m sits in the border zone with no settlement on it at all. Beyond those, the country is full of small alpine lakes — Ala-Kul, Kol-Ukok, Sary-Chelek, Kel-Suu — each of which is a day or more of walking, riding or rough driving from the nearest asphalt.",
  'destIntro.h2seasons': 'The seasons',
  'destIntro.p4':
    'Altitude decides the calendar, not the month. High passes hold snow into June and start closing again in September, which gives most of the high country a season of roughly ten to twelve weeks. Yurt camps stand only while the pasture is occupied — late June to early September in most places — so a booking in early October is a booking for an empty plateau. Below about 2 000 m the year is much longer: Issyk-Kul, Osh, Arslanbob and Bishkek are reachable in every month, and the shoulder seasons of May and late September are often the best travelling of the year. Winter is not a dead season but a different one, with ski touring at Jyrgalan and Suusamyr and the eagle-hunting season around Bokonbayevo.',
  'destIntro.h2regions': 'How the country divides',
  'destIntro.p5':
    'Administratively there are seven oblasts, but for travel the country divides into four. The **north** — Chuy, Bishkek, Chon-Kemin, Ala-Archa, Burana — is the arrival region and the only part with genuinely good roads. **Issyk-Kul** is the lake and the two ranges around it, and holds more of what visitors do than anywhere else. **Naryn and the inner Tien Shan** is the high, empty, syrt country: Song-Kul, Tash-Rabat, Kel-Suu, Chatyr-Kul, reached over unsurfaced passes and in some places behind a border permit. And the **south** — Osh, Jalal-Abad, Batken, the Fergana valley edge, Arslanbob, Sary-Chelek and the Alay — is hotter, lower, more Uzbek in culture and food, and a flight rather than a drive from the capital.',

  // Tour detail: places visited
  'tour.destinations': 'Where this goes',

  // Destinations: locale coverage
  'dest.onlyEnglish':
    'The individual place pages are being written in English first. The full list is here:',
  'dest.onlyEnglishLink': 'All destinations',

  // Photo gallery
  'gallery.heading': 'Photographs',
  'gallery.showRest': 'Show the remaining {n} photographs',
  'gallery.restNote': 'Held back so the page loads fast on a phone.',
  'gallery.open': 'View larger',
  'gallery.viewer': 'Photograph viewer',
  'gallery.previous': 'Previous photograph',
  'gallery.next': 'Next photograph',
  'gallery.close': 'Close',
  'gallery.counter': 'of',
  'gallery.credit': 'Photograph',
  'gallery.licence': 'Licence',
  'gallery.takenOn': 'Taken on',
  'gallery.fullSize': 'Full size',

  // Homepage
  'home.claim': 'A family from Kyrgyzstan running mountain journeys',
  'home.claimSub':
    'An IFMGA mountain guide, our own guesthouse on the Issyk-Kul south shore, and twenty-nine seasons of walking the same passes.',
  'home.since': 'Guiding since',
  'home.seasons': 'seasons',
  'home.planTrip': 'Plan a trip',
  'home.archiveHeading': 'We filmed it',
  'home.archiveLead':
    'Every season since the first has been filmed — on VHS, then Hi8, then digitally. The tapes are being catalogued and restored.',
  'home.archiveLink': 'The archive',
  'home.categoriesHeading': 'What we run',
  'home.categoriesLead':
    'Eight kinds of programme. Three of them are the reason people come to us rather than to somebody else.',
  'home.whyHeading': 'Four things you can check',
  'home.why1': '29 years, one family',
  'home.why1Body':
    'Mikhail took the first group over Ala-Kul in August 1997. Lyubov joined in 1999, Anastasia in 2002. Same family, same valleys, every season since.',
  'home.why2': 'An IFMGA guide, since 1997',
  'home.why2Body':
    'International Mountain Leader carnets, plus Wilderness First Responder across the team. The certification is named on each guide’s page so you can check it.',
  'home.why3': 'Our own guesthouse in Tamga',
  'home.why3Body':
    'On the Issyk-Kul south shore. Barskoon, Arabel at 3 800 m and Skazka are all day trips from the front door, so a week there is one bed and not five.',
  'home.why4': 'The same guide, every season',
  'home.why4Body':
    'Mikhail knows which of the three river crossings below Ala-Kul goes first in a warm July, because he has walked it every season since 1997. That is not something a guide flown in for the season can tell you.',
  'home.guidesHeading': 'Who takes you',
  'home.guidesLead':
    'Three people. You will have met whoever is taking you before you leave the road.',
  'home.destinationsHeading': 'Where the routes go',
  'home.destinationsLead':
    'Twenty-nine places, each with its elevation, its season, its road, and one honest drawback.',
  'home.allDestinations': 'All destinations',
  'home.reviewsHeading': 'What people said afterwards',
  'home.planningHeading': 'Planning',
  'home.runningNow': 'Running now',
  'home.bookNext': 'Book now for',
  'home.closingHeading': 'Ask us something specific',
  'home.closingBody':
    'Not “tell me about Kyrgyzstan” — ask whether the pass will be open in the second week of June, or whether your knees will manage the descent to Altyn-Arashan. Those we can answer properly.',
  'home.writesBack': 'writes back',

  // Season strip
  'home.openingNext': 'Opens next — book now for',
  'home.lastChance': 'Closing for the year — last months',

  // About, guides and the guesthouse
  'about.storyHeading': 'How this happened',
  'about.p1':
    'We started in 1997 with one guide, a borrowed tent and four clients who had found a handwritten note on a board in Karakol. Mikhail had finished his IFMGA carnet that spring. The first trip was the Ala-Kul traverse, which is still the route we run most often, and someone brought a camcorder — we still have the tape.',
  'about.p2':
    'What changed after that was scale rather than direction. Lyubov joined in 1999 and took the ground above 3 500 m. Alexander, who had been climbing at national level since the Soviet period, came in on the technical routes and in 2004 drew and built the house at Tamga. Anastasia joined in 2002 from an agency in Bishkek and took over the itineraries and the permits. Four people, one company, and the same valleys.',
  'about.p3':
    'We now run programmes across Kyrgyzstan, and expeditions into Kazakhstan and Uzbekistan where a route asks for it — the Central Tien Shan does not stop at the border, and a Silk Road itinerary that ends at Osh is half an itinerary. Kyrgyzstan is still where almost everything we do happens, and where all four of us live.',
  'about.principlesHeading': 'Four things we actually do',
  'about.pr1': 'Safety is a decision, not a policy',
  'about.pr1Body':
    'Mikhail turns groups round. He did it on K2 in winter and he does it on Ala-Kul in July. The practical version: we publish season windows as narrow as they really are rather than as wide as we could sell, because a group that arrives in the second week of June for a pass that opens in the third week is a safety problem, not a scheduling one.',
  'about.pr2': 'Itineraries change on the day',
  'about.pr2Body':
    'Before a Kel-Suu trip we phone the yurt camps in Kok-Kiya and ask what the water is doing, because the lake is dammed by soil and pebbles and can be half empty. We have turned that trip around at the road-head. The itinerary you are sent is what we intend; the itinerary you walk is what the mountain allows that week.',
  'about.pr3': 'We pay the households directly',
  'about.pr3Body':
    'The yurt camps, the horsemen and the felt families are booked by us and paid by us, not through an agency in the capital. The felt programme has used the same two households in Bokonbayevo since 2003. We carry rubbish out of the syrts because there is nobody up there to carry it out for us, and we do not camp on the Kel-Suu shore, which is inside a border zone and grazed.',
  'about.pr4': 'The person who answers is the person who goes',
  'about.pr4Body':
    'There is no sales team. Anastasia writes the itineraries and answers the email; Mikhail, Lyubov or Alexander is on the trip. Our groups are small enough that we have met you before the vehicle leaves the asphalt, and we would rather lose a booking than send a group out under a guide who has not walked the route.',
  'about.teamHeading': 'The four of us',
  'about.companyHeading': 'Company details',
  'about.legalName': 'Registered name',
  'about.registration': 'Registration',
  'about.address': 'Address',
  'about.licences': 'Licences',
  'about.memberships': 'Memberships',
  'about.heritageLink': 'The full timeline and the archive films',
  'guide.certifications': 'Certifications',
  'guide.ranges': 'Ranges',
  'guide.peaks': 'Summits',
  'guide.leads': 'Programmes led',
  'guide.basedIn': 'Based in',
  'guide.profile': 'Profile',
  'guide.noTours':
    'Programme list is being priced; ask us what this guide is running this season.',
  'house.title': 'The house at Tamga',
  'house.rooms': 'Rooms',
  'house.facilities': 'In the house',
  'house.meals': 'Meals',
  'house.nearby': 'From the gate',
  'house.staying': 'Tours that stay here',
  'house.booking': 'Booking it on its own',
  'house.designedBy': 'Designed and built by',
  'house.sleeps': 'sleeps',
  'house.ensuite': 'own bathroom',
  'house.shared': 'shared bathroom',
  'house.minutes': 'min',
  'house.openAllYear': 'Open all year',

  // Heritage and the archive
  'archive.noVideo': 'Your browser cannot play this file.',
  'archive.download': 'Download the MP4',
  'archive.captionsOn': 'Captioned. Nothing loads until you press play.',
  'archive.transcript': 'Transcript',
  'archive.tapeLog': 'Tape log',
  'archive.shotBy': 'Shot by',
  'archive.shotOn': 'Shot on',
  'archive.location': 'Location',
  'archive.appearing': 'Appearing',
  'archive.consent': 'Consent',
  'archive.consentGranted': 'Permission given',
  'archive.consentNotRequired': 'Nobody identifiable',
  'archive.consentPending': 'Permission not yet sought',
  'archive.consentRefused': 'Permission refused — not for publication',
  'archive.notDigitised': 'Held on tape, not yet transferred',
  'archive.notDigitisedBody':
    'We hold this reel and it is catalogued. It is not online yet — transfers are done one tape at a time from the original, and the master is archived before anything is published.',
  'archive.sameGround': 'Tours over the same ground',
  'archive.featuring': 'Places in this film',
  'archive.films': 'The films',
  'archive.filmsLead':
    'We have filmed since the first season. The tapes are being transferred one at a time, from the original, at the best quality the machine will give.',
  'archive.stills': 'Stills',
  'archive.thenAndNow': 'Then and now',
  'archive.timeline': '1997 to now',
  'archive.timecode': 'at',
  'archive.firstRan': 'We first ran this route in',
  'archive.watchFilm': 'Watch the film',
  'archive.filmFrom': 'Archive film from',
  'footer.since': 'Guiding the Tien Shan since 1997',

  // Timeline milestones
  'about.y2004': 'The house at Tamga',
  'about.y2004Body':
    'Alexander draws the guesthouse on the plot and starts building. Three seasons later the south-shore weeks stop being four guesthouses and become one bed.',
  'about.y2008': 'K2 in winter',
  'about.y2008Body':
    'Mikhail joins a winter expedition to K2 and comes back without the summit, which is the usual outcome. What he brought back instead is how we decide when to turn a group round.',
  'about.y2024': 'The tapes start coming back',
  'about.y2024Body':
    'We begin transferring the archive one tape at a time, from the originals. Masters are kept off-site; the web versions are derived from them.',

  // Practical hub and FAQ
  'practical.hubLead':
    'Twelve questions, answered properly. Each page answers in its first sentence and then explains, because that is how you want to read it and how a search result quotes it.',
  'practical.updated': 'Last checked',
  'practical.writtenBy': 'Written by',
  'practical.readFull': 'Read the full page',
  'practical.alsoAsked': 'Also asked',
  'practical.relevantTours': 'Relevant to these programmes',
  'practical.beforeYouGo': 'Worth reading before this trip',
  'compare.title': 'Choosing your trip in Kyrgyzstan',
  'compare.description':
    'Honest comparisons: trekking or horse riding, Song-Kul or Kel-Suu, when to come, and whether Kyrgyzstan suits a first Central Asia trip.',
  'compare.heading': 'Working out what to book',
  'compare.lead': 'Straight comparisons, including the cases where the answer is no.',
  'compare.readFull': 'Read the full comparison',
  'compare.checked': 'Figures checked',
  'compare.bestFor': 'Best for',
  'compare.notFor': 'Not for',
  'compare.against': 'When we would say no',
  'compare.places': 'The places involved',
  'compare.reading': 'Worth reading next',
  'compare.englishOnly': 'These comparisons are written in English first.',
  'compare.disclosure':
    'We run trips in all of the categories compared here, so we have an interest in you booking something. That is precisely why each page names the cases where we would turn the enquiry down — a comparison that never recommends against itself is not worth reading.',
  'nav.compare': 'Choosing a trip',
  'glossary.title': 'Glossary of Kyrgyz travel terms',
  'glossary.description':
    'Kyrgyz and mountain terms defined, plus every alternate spelling of the places we visit — Song-Kul, Issyk-Kul, Kel-Suu and the rest.',
  'glossary.heading': 'Glossary',
  'glossary.lead': 'The words we use, and the other spellings of the same places.',
  'glossary.placesHeading': 'Place names and their other spellings',
  'glossary.placesBlurb':
    'One place, several spellings, because Kyrgyz names reach English through Russian, through Kyrgyz Latin and through the Cyrillic directly. The first column is the spelling we use everywhere on this site. The rest are the same place.',
  'glossary.weUse': 'We write',
  'glossary.alsoWritten': 'Also written',
  'glossary.seeAlso': 'See',
  'glossary.consistency': 'Why this page exists',
  'glossary.englishOnly': 'The glossary is written in English.',
  'nav.glossary': 'Glossary',
  'practical.englishOnly': 'The full pages are written in English first.',
  'faq.lead2':
    'Short answers, grouped by when you need them. Each one links to the page that covers it properly.',
  'faq.booking': 'Booking and payment',
  'faq.beforeYouTravel': 'Before you travel',
  'faq.onTour': 'On tour',
  'faq.ourCompany': 'Our company',
  'faq.more': 'More on this',
  'cat.before-you-go': 'Before you go',
  'cat.visas-and-permits': 'Visas and permits',
  'cat.health-and-safety': 'Health and safety',
  'cat.money': 'Money',
  'cat.transport': 'Getting there',
  'cat.on-the-trail': 'On the trail',
  'cat.accommodation': 'Where you sleep',
  'cat.responsible-travel': 'Responsible travel',

  // Enquiry form and contact
  'enq.legend': 'Ask us about a trip',
  'enq.tour': 'Which trip',
  'enq.notSure': 'Not sure yet — help me choose',
  'enq.when': 'When, roughly',
  'enq.whenHint': 'Dates or just a month — either is fine',
  'enq.travellers': 'How many travellers',
  'enq.country': 'Country you are travelling from',
  'enq.channel': 'How would you like us to reply',
  'enq.channelEmail': 'Email',
  'enq.channelWhatsapp': 'WhatsApp',
  'enq.channelTelegram': 'Telegram',
  'enq.message': 'Anything you want us to know',
  'enq.messageHint':
    'What you want to see, how fit you are, who is coming, what worries you. The more specific the question, the better the answer.',
  'enq.send': 'Send enquiry',
  'enq.sending': 'Sending…',
  'enq.noObligation': 'A proposal is free and carries no obligation.',
  'enq.whoReplies': 'Who replies',
  'enq.within': 'Within',
  'enq.hours': 'hours',
  'enq.inLanguages': 'In these languages',
  'enq.whatHappens': 'What happens next',
  'enq.step1': 'A real person reads it — not an autoresponder deciding which template to send.',
  'enq.step2':
    'You get an itinerary and a price for your dates and your group size, not a brochure rate.',
  'enq.step3':
    'If we think the trip you asked for is wrong for your dates or your fitness, we say so.',
  'enq.orMessage': 'Or start a thread',
  'enq.orMessageNote': 'Most people find this faster than a form, and so do we.',
  'enq.prefill': 'Hello — I am interested in',
  'enq.prefillGeneral': 'Hello — I would like to ask about a trip in Kyrgyzstan.',
  'enq.notConfigured': 'The enquiry form is not connected yet. Please write to us directly.',
  'contact.office': 'Office',
  'contact.hours': 'Office hours',
  'contact.localTime': 'Local time now',
  'contact.guesthouse': 'The guesthouse',
  'contact.legal': 'Company details',
  'contact.detailsPending':
    'Our registered details, office address and phone number are being added to this page. In the meantime the form above reaches us.',
  'thanks.title': 'Thank you — your enquiry is on its way',
  'thanks.heading': 'That reached us',
  'thanks.body':
    'You will also have an email confirming what you sent. If it is not there in ten minutes, check the spam folder — and if it is still missing, write to us directly, because that means the form did not reach us either.',
  'thanks.whileYouWait': 'While you wait',
  'error.tooManyTravellers': 'Please enter a number between 1 and 30.',
  'error.tooFast':
    'That was submitted unusually quickly. Please check the form and send it again.',

  // Error pages and feeds
  'error.popular': 'Where most people go',
  'error.search': 'Search this site',
  'error.searchHint':
    'Opens a site-limited search. We do not run a search index of our own — this hands it to one that works.',
  'error.500.title': 'Something broke at our end',
  'error.500.heading': 'Something broke at our end',
  'error.500.lead':
    'Not your fault, and probably temporary. Try again in a minute; if it keeps happening, write to us and tell us what you were doing — that is genuinely useful.',
  'feed.title': 'Journal',
  'feed.description': 'Field notes from the Tien Shan, written by the people guiding there.',

  // Guesthouse description
  'house.description':
    'Our own eight-room guesthouse on the Issyk-Kul south shore, built by Alexander in 2004. Barskoon, Arabel and Skazka are day trips from the gate.',
} as const;

export default en;

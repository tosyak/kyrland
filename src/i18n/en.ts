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
  'og.country': 'Kyrgyzstan',
  'og.since': 'Since',
  'lang.englishFallback': 'Translation unavailable — open English',
  'lang.contextAdjusted':
    'Some selected options or the section are unavailable on this page. Please review your selection.',
  'lang.englishContent': 'The content below is in English; a translation is not yet available.',
  'tour.catalogueEmpty':
    'No approved programmes are currently published in this language. Contact us to discuss a trip.',
  'tour.cataloguePartial':
    'This language does not yet include every published programme. You can browse the available English tours or contact us.',
  'tour.englishCatalogue': 'Browse tours in English',
  'lang.noScriptContext':
    'Without JavaScript, language links work, but filters, selected trips and sections must be selected again.',
  'home.planningPending':
    'Planning articles are being reviewed. Contact us to discuss your trip.',
  'article.draftNotice':
    'Draft for editorial review. This article is not yet approved for publication.',
  'article.empty':
    'Articles are being prepared. No articles are currently published in this language.',
  'blog.readingUnderMinute': 'Less than 1 min read',
  'blog.author': 'Written by',
  'article.recordedDate': 'Manuscript date',
  'home.photoAlt':
    'A hiker on the rocky slope above the turquoise water of Ala-Kul, with snowy mountains beyond.',
  // Site
  'site.tagline': 'On the high passes since 1997',
  'site.description':
    'A family guiding outfit in the Kyrgyz Tien Shan. High passes, summer pasture and felt workshops, led by the people who live there. Since 1997.',

  // Navigation
  'nav.home': 'Home',
  'nav.tours': 'Tours',
  'nav.destinations': 'Destinations',
  'nav.about': 'About',
  'nav.faq': 'FAQ',
  'nav.contact': 'Contact',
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

  // Page: tours
  'tours.title': 'All tours',
  'tours.description':
    'Browse every guided tour by theme — heritage, food, landscape and city walks.',
  'tours.heading': 'Tours',
  'tours.lead': 'Find your trip by category and season.',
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
  'about.lead':
    'Kyrgyzstan is our home, and travel is part of our family’s story. Since 1997, we have been showing guests the country we know and love.',

  // Page: FAQ
  'faq.title': 'Kyrgyzstan travel FAQ: planning and booking',
  'faq.description':
    'Plan your Kyrgyzstan trip with answers on choosing a tour, booking, visas, border permits, insurance, altitude, accommodation, food and money.',
  'faq.heading': 'Kyrgyzstan travel FAQ',
  'faq.lead': 'If your question is not here, write to us.',

  'faq.tripFit': 'Choosing your trip',
  'faq.healthAndSafety': 'Health and safety',
  'faq.moneyAndConnection': 'Money and connection',
  'faq.eyebrow': 'Plan your journey',
  'faq.topics': 'Browse by topic',
  'faq.searchLabel': 'Search questions and answers',
  'faq.searchPlaceholder': 'Try “visa”, “vegetarian” or “horse”',
  'faq.searchHint': 'Search all answers, or browse the topics below.',
  'faq.clearSearch': 'Clear search',
  'faq.resultsOne': '{count} answer found',
  'faq.resultsMany': '{count} answers found',
  'faq.noResults': 'No matching answers',
  'faq.noResultsHint': 'Try a shorter phrase or clear the search to browse every topic.',
  'faq.expandAll': 'Expand answers',
  'faq.collapseAll': 'Collapse answers',
  'faq.sources': 'Source',
  'faq.reviewed': 'Content reviewed',
  'faq.stillQuestions': 'Still have a question?',
  'faq.contactLead':
    'Tell us your dates, group size and what you have in mind. We can discuss the details for your route.',
  'faq.contactAction': 'Discuss your trip',
  'faq.browseTours': 'Compare programmes',
  'faq.tripFitLead': 'Season, experience and finding a route that fits.',
  'faq.bookingLead': 'From the first enquiry to the written trip agreement.',
  'faq.entryLead': 'Documents, permits and getting to the start.',
  'faq.healthLead': 'Preparation for altitude and travel in remote places.',
  'faq.onTourLead': 'What to expect at overnight stops and on the trail.',
  'faq.moneyLead': 'Cash, connectivity and everyday essentials.',
  'faq.companyLead': 'The people behind your trip and respectful travel.',

  // Tour reviews
  'reviews.heading': 'Reviews',

  // Page: contact
  'contact.title': 'Contact',
  'contact.description':
    'Ask us about a trip in Kyrgyzstan. A named person replies within one working day, in English, Russian, Kyrgyz or German, and a proposal is free.',
  'contact.heading': 'Contact',
  'contact.lead': 'We answer within one working day.',

  // Article cards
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
  'footer.rights':
    'All rights reserved. Separately licensed photographs remain available under their stated licences.',
  'footer.builtWith': 'Built for slow travel.',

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
  'price.estimateFrom': 'Est. from',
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
  'guide.since': 'With Kyrgyzland since',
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

  // Trust strip
  'trust.years': 'Years guiding',
  'trust.guides': 'Family guides',
  'trust.highest': 'Highest pass',

  // Language availability
  'lang.notAvailable': 'Not available in this language',

  // Tour detail page
  'tour.keyFacts': 'Key facts',
  'tour.overview': 'Overview',
  'tour.mapTitle': 'Route map',
  'tour.googleMapAllDays': 'All days',
  'tour.googleMapDaysTitle': 'Daily routes on Google Maps',
  'tour.googleMapDaySelect': 'Itinerary day',
  'tour.googleMapType': 'Map type',
  'tour.googleMapSatellite': 'Satellite',
  'tour.googleMapTerrain': 'Terrain',
  'tour.googleMapLoading': 'Loading Google Maps…',
  'tour.googleMapUnavailable': 'Google Maps is unavailable. Choose a day to see its stops.',
  'tour.googleMapJavaScript': 'Enable JavaScript to view Google Maps. The itinerary is below.',
  'tour.googleMapDirectionsNote':
    'Google Maps shows approximate driving routes. The OpenStreetMap above shows the full track to the Arabel Plateau and the walking trails.',
  'tour.mapVisit': 'Stops and sights',
  'tour.mapSourceInfo': 'About the OpenStreetMap data source',
  'tour.mapSourceClose': 'Close',
  'tour.mapSourceExplanation':
    'OpenStreetMap is an open map maintained by volunteers. Its road and trail data is used to draw the route lines. The data is available under the ODbL licence.',
  'tour.mapStops': 'Places and itinerary days',
  'tour.mapNorth': 'N',
  'tour.mapRoad': 'By vehicle',
  'tour.mapBike': 'By bike',
  'tour.mapWalk': 'On foot',
  'tour.mapControls': 'Map controls',
  'tour.mapZoomIn': 'Zoom in',
  'tour.mapZoomOut': 'Zoom out',
  'tour.mapReset': 'Show the whole route',
  'tour.mapResetShort': 'Whole route',
  'tour.mapHelp':
    'Use plus and minus to zoom, the arrow keys to move around and Home to show the whole route.',
  'tour.departures': 'Departure dates',
  'tour.nextDepartures': 'Next departures',
  'tour.noDepartures':
    'Discuss your preferred dates with us; no confirmed departures are published.',
  'tour.excluded': 'Not included',
  'tour.equipment': 'What to bring',
  'tour.guides': 'Your guides',
  'tour.related': 'Related tours',
  'tour.priceTiers': 'Price per person by group size',
  'tour.priceGroupUnavailable': 'Group size unavailable',
  'tour.person': 'person',
  'tour.people': 'people',
  'tour.route': 'Route',
  'tour.startEnd': 'Start / end',
  'tour.vehicles': 'Vehicles',
  'tour.roadSurface': 'Road',
  'tour.driving': 'Driving',
  'tour.hiking': 'On foot',
  'tour.meals': 'Meals',
  'tour.draftNotice': 'This programme is a draft and is not yet on sale.',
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
  'filter.categories': 'Categories',
  'filter.seasons': 'Seasons',
  'filter.winter': 'Winter',
  'filter.spring': 'Spring',
  'filter.summer': 'Summer',
  'filter.autumn': 'Autumn',
  'filter.toggleHint': 'Choose one or more. Leave a group unselected to see all.',
  'filter.legend': 'Narrow the catalogue',
  'duration.1-3': '1–3 days',
  'duration.4-7': '4–7 days',
  'duration.8-14': '8–14 days',
  'duration.15': '15+ days',
  'card.visits': 'Visits',
  'card.groupCap': 'Max group',
  'card.season': 'Runs',
  'card.provisional': 'Price being confirmed',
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
  'dest.loadMore': 'Show more destinations',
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
  'activity.motorcycle-riding': 'Motorcycle riding',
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
  'gallery.creditDetails': 'Source and editing details',
  'gallery.source': 'Original photograph',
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
  'home.videoTitle': 'Kyrgyzland promotional video',
  'home.claim': 'Guiding around Kyrgyzstan since 1997',
  'home.claimSub':
    '{brand} is a family-run company organizing travel in Kyrgyzstan since 1997.',
  'home.since': 'Guiding since',
  'home.seasons': 'seasons',
  'home.planTrip': 'Plan a Trip',
  'home.archiveHeading': 'We filmed it',
  'home.archiveLead':
    'Every season since the first has been filmed — on VHS, then Hi8, then digitally. The tapes are being catalogued and restored.',
  'home.categoriesHeading': 'What we run',
  'home.categoriesLead':
    'Eight ways to travel in Kyrgyzstan, from day trips to multi-day journeys.',
  'home.whyHeading': 'Four things you can check',
  'home.why1': '29 years, one family',
  'home.why1Body':
    'Mikhail took the first group over Ala-Kul in August 1997. Lyubov joined in 1999, Anastasia in 2002. Same family, same valleys, every season since.',
  'home.why2': 'An IFMGA guide, since 1997',
  'home.why2Body':
    'International Mountain Leader carnets, plus Wilderness First Responder across the team. The certification is named on each guide’s page so you can check it.',
  'home.why4': 'The same guide, every season',
  'home.why4Body':
    'Mikhail knows which of the three river crossings below Ala-Kul goes first in a warm July, because he has walked it every season since 1997. That is not something a guide flown in for the season can tell you.',
  'home.guidesHeading': 'Who takes you',
  'home.guidesLead':
    'Three people. You will have met whoever is taking you before you leave the road.',
  'home.destinationsHeading': 'Where our routes take you',
  'home.destinationsLead':
    'From high-altitude lakes and mountain passes to broad valleys, with elevation, season and access details for every destination.',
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

  // About and guides
  'about.storyHeading': 'Our story',
  'about.p1':
    '**Kyrgyzland** began in 1997 as a family-run travel company welcoming guests to Kyrgyzstan and Central Asia. We are the Danichkin family, and Kyrgyzstan has long been our home. We love its remarkable landscapes and want our guests to experience them as we do.',
  'about.p2':
    'The story began long before the company did. When they were younger, Alexander and Lyubov Danichkin spent much of their time hiking in the mountains and working at mountaineering camps. The outdoors became central to our family life, so when the opportunity came to start a business, they chose what they knew and loved: adventure travel.',
  'about.p3':
    'From the beginning, Alexander and Lyubov’s children — Olga, Mikhail and Vitaliy — helped with the work. They grew up alongside the company, learned from their parents and gradually took on more of the family business. Kyrgyzland now brings together two generations of our family.',
  'about.p4':
    'We began with trekking and road trips through Kyrgyzstan’s mountains. Over the years, we have added new ways to travel and new regions to explore. Today, our journeys cover Kyrgyzstan and also take guests into neighbouring Kazakhstan and Uzbekistan.',
  'about.p5':
    'As the company grows, we stay true to what brought us here: personal care, a love for our home, and a wish to show it to you as we know and love it ourselves.',
  'about.teamHeading': 'The team',
  'about.companyHeading': 'Company details',
  'about.legalName': 'Registered name',
  'about.registration': 'Registration',
  'about.address': 'Address',
  'about.licences': 'Licences',
  'about.memberships': 'Memberships',
  'guide.certifications': 'Certifications',
  'guide.basedIn': 'Lives and works in',

  // Archive components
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
  'about.y2008': 'K2 in winter',
  'about.y2008Body':
    'Mikhail joins a winter expedition to K2 and comes back without the summit, which is the usual outcome. What he brought back instead is how we decide when to turn a group round.',
  'about.y2024': 'The tapes start coming back',
  'about.y2024Body':
    'We begin transferring the archive one tape at a time, from the originals. Masters are kept off-site; the web versions are derived from them.',

  // Practical hub and FAQ
  'practical.writtenBy': 'Written by',
  'practical.alsoAsked': 'Also asked',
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
  'glossary.consistencyBody':
    'We use one spelling for each place and list the alternatives here, so you can recognise the same places on different maps and signs. Other spellings are not necessarily wrong; consistency makes it easier to plan your journey.',
  'glossary.englishOnly': 'The glossary is written in English.',
  'nav.glossary': 'Glossary',
  'faq.lead2':
    'From choosing a route to your first night in a yurt. Find the practical details, then ask us about the arrangements for your trip.',
  'faq.booking': 'Booking and costs',
  'faq.beforeYouTravel': 'Entry and arrival',
  'faq.onTour': 'Stays and meals',
  'faq.ourCompany': 'About Kyrgyzland',
  'faq.more': 'More on this',
  'cat.before-you-go': 'Before you go',
  'cat.visas-and-permits': 'Visas and permits',
  'cat.health-and-safety': 'Health and safety',
  'cat.money': 'Money',
  'cat.transport': 'Getting there',
  'cat.on-the-trail': 'On the trail',
  'cat.accommodation': 'Where you sleep',
  'cat.responsible-travel': 'Responsible travel',

  'price.onRequest': 'Price on request',

  // Enquiry form and contact
  'thanks.lead': 'This page alone does not confirm that a message was delivered.',
  'enq.tourFallback':
    'Trips without a translation in this language are listed by their English names.',
  'enq.noScript':
    'Without JavaScript, select your trip below manually. After changing language, select it again. The form still validates and submits normally.',
  'enq.retryNote':
    'Submitting opens the form handler’s response. If an error appears or the connection fails, use your browser’s Back button to return and retry. If acceptance is unclear, check for an acknowledgement before sending again.',
  'enq.messageMinimum': 'If you include a message, please use at least 10 characters.',
  'enq.emailReply': 'Replies to this form use the email address you enter.',
  'contact.unavailable':
    'Online enquiries and confirmed direct contact details are currently unavailable. No message can be sent from this page. Please check back later.',
  'contact.directOnly':
    'Online enquiries are unavailable. Please use one of the contact methods listed below.',
  'contact.formAvailable':
    'Use the form below to ask about a trip. Your enquiry is submitted to our form handler.',
  'contact.directHeading': 'Contact us directly',
  'contact.channelUnavailable': 'not configured',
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
  'enq.notConfigured': 'The online enquiry form is not available.',
  'contact.office': 'Office',
  'contact.hours': 'Office hours',
  'contact.localTime': 'Local time now',
  'contact.legal': 'Company details',
  'thanks.title': 'Enquiry status',
  'thanks.heading': 'After submitting your enquiry',
  'thanks.body':
    'If the form handler redirected you here after accepting your enquiry, it has accepted the request for processing. Delivery to the company and a reply still need confirmation from the handler or the team. If you saw an error or no acknowledgement, return to Contact to check available options; avoid resending while acceptance is uncertain.',
  'error.tooManyTravellers': 'Enter a whole number from 1 to 30.',
  'error.tooFast': 'Please review the form, then send it again.',

  // Error pages
  'error.popular': 'Where most people go',
  'error.search': 'Search this site',
  'error.searchHint':
    'Opens a site-limited search. We do not run a search index of our own — this hands it to one that works.',
  'error.500.title': 'Something broke at our end',
  'error.500.heading': 'Something broke at our end',
  'error.500.lead':
    'Not your fault, and probably temporary. Try again in a minute; if it keeps happening, write to us and tell us what you were doing — that is genuinely useful.',
} as const;

export default en;

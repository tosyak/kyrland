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
  'site.name': 'Wanderlands',
  'site.tagline': 'Journeys through living heritage',
  'site.description':
    'Small-group cultural tours, heritage walks and expert local guides across the region.',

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
  'home.title': 'Cultural tours and heritage journeys',
  'home.description':
    'Discover small-group tours, historic routes and local guides. Plan your journey with people who live there.',
  'home.heroHeading': 'Travel slowly. Look closely.',
  'home.heroLead':
    'Small groups, local guides and routes built around the places that shaped them.',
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
  'about.lead': 'A small team of guides, historians and stubborn walkers.',

  // Page: heritage
  'heritage.title': 'Heritage',
  'heritage.description':
    'The history, architecture and craft traditions behind the places we visit.',
  'heritage.heading': 'Heritage',
  'heritage.lead': 'Context for what you are looking at, and why it survived.',

  // Page: guides
  'guides.title': 'Our guides',
  'guides.description': 'Meet the local guides who lead our tours.',
  'guides.heading': 'Our guides',
  'guides.lead': 'Licensed, local, and genuinely hard to interrupt.',

  // Page: practical
  'practical.title': 'Practical information',
  'practical.description':
    'Visas, transport, currency, weather and what to pack before you travel.',
  'practical.heading': 'Practical information',
  'practical.lead': 'The admin, handled before you arrive.',

  // Page: FAQ
  'faq.title': 'Frequently asked questions',
  'faq.description': 'Answers to the questions we are asked most often.',
  'faq.heading': 'Frequently asked questions',
  'faq.lead': 'If your question is not here, write to us.',

  // Page: reviews
  'reviews.title': 'Reviews',
  'reviews.description': 'What travellers say after walking these routes with us.',
  'reviews.heading': 'Reviews',
  'reviews.lead': 'Unedited, and occasionally unflattering.',

  // Page: contact
  'contact.title': 'Contact',
  'contact.description': 'Get in touch to plan a trip or ask a question.',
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
} as const;

export default en;

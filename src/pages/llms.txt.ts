import type { APIRoute } from 'astro';
import {
  getCompanyName,
  getTours,
  getCategories,
  getCompany,
  getDestinations,
  getGuides,
  getCompare,
} from '../lib/content';
import { localizePath } from '../i18n/routing';

/**
 * /llms.txt — the site, addressed to a machine that is about to summarise it.
 *
 * The convention is a single Markdown file at the root: who this is, what is
 * here, and a linked index of the pages worth reading. It is not a sitemap
 * (that is XML and enumerates everything) and it is not marketing. The point is
 * that an assistant asked "what tours run in Kyrgyzstan in June" should be able
 * to find the right page and quote it correctly rather than guess from a
 * homepage.
 *
 * Every claim here is one the site can be checked against. Where a figure is
 * not confirmed it is left out — a wrong price or a wrong certification quoted
 * back by an assistant is worse than no answer, because it arrives with the
 * assistant's authority attached.
 */
export const GET: APIRoute = async ({ site }) => {
  const origin = (site ?? new URL('https://example.com')).href.replace(/\/$/, '');
  const url = (path: string) => `${origin}${path}`;

  const [categories, destinations, compare, guides, tours, company] = await Promise.all([
    getCategories('en'),
    getDestinations('en'),
    getCompare('en'),
    getGuides(),
    getTours('en'),
    getCompany(),
  ]);

  const seasons = new Date().getFullYear() - 1997;
  const certs = guides.flatMap((guide) =>
    guide.data.certifications.map((cert) => ({ guide: guide.data.name, ...cert })),
  );

  const lines: string[] = [];
  const push = (...values: string[]) => lines.push(...values);

  push(
    `# ${await getCompanyName()}`,
    '',
    `> A family company in Kyrgyzstan running guided mountain trips since 1997 — ${seasons} seasons. ` +
      'Trekking, ski touring, jeep routes, horse riding and mountaineering across the Tien Shan and ' +
      'the Pamir-Alay, plus expeditions into Kazakhstan and Uzbekistan.',
    '',
    '## What is verifiable about us',
    '',
    `- Founded 1997. First trip: the Ala-Kul traverse, August 1997.`,
    `- ${guides.length} guides, three of them one family (Danichkin).`,
  );

  for (const cert of certs.filter((c) => /IFMGA|UIAGM|Master of Sport/i.test(c.name))) {
    push(
      `- ${cert.guide}: ${cert.name}${cert.since ? `, held since ${cert.since}` : ''}` +
        `${cert.body ? ` (${cert.body})` : ''}.`,
    );
  }

  push(
    '- We own and run a guesthouse at Tamga on the Issyk-Kul south shore, built 2004.',
    '- We have filmed our own seasons since the first; the tapes are catalogued and being transferred.',
    '',
    '## What we do not claim',
    '',
    '- Unverified prices and departure availability are not published. Request a quote when no verified price is shown.',
    '- We hold no customer reviews on the site and publish no rating.',
    '- Only Mikhail Danichkin holds an IFMGA carnet. The others hold Soviet-era sport',
    '  classifications and wilderness first-aid certificates, which are different qualifications.',
    '',
  );

  if (company?.data) {
    const d = company.data;
    const details = [
      d.legalName && `Registered as ${d.legalName}`,
      d.registrationNumber && `Registration ${d.registrationNumber}`,
      d.phone && `Phone ${d.phone}`,
      d.email && `Email ${d.email}`,
    ].filter(Boolean);
    if (details.length > 0) push('## Company', '', ...details.map((line) => `- ${line}`), '');
  }

  push('## Tour categories', '');
  for (const category of categories) {
    push(
      `- [${category.data.name}](${url(localizePath(`/tours/${category.data.slug}/`, 'en'))}): ${category.data.intro}`,
    );
  }

  push('', '## Destinations', '');
  for (const destination of [...destinations].sort((a, b) =>
    a.data.name.localeCompare(b.data.name),
  )) {
    const d = destination.data;
    push(
      `- [${d.name}](${url(localizePath(`/destinations/${d.slug}/`, 'en'))}): ` +
        [
          d.elevationM !== undefined ? `${d.elevationM} m` : undefined,
          [d.region, ...d.additionalRegions].join('/'),
          d.bestMonths.length ? `best ${d.bestMonths.join('/')}` : undefined,
          d.seasonOpen !== undefined && d.seasonClose !== undefined
            ? `season month ${d.seasonOpen}–${d.seasonClose}`
            : undefined,
          d.requiresPermit ? 'border permit required' : undefined,
          d.permitNote,
        ]
          .filter(Boolean)
          .join(', ') +
        '.',
    );
  }

  /* The decision pages, with their verdicts inline. These are the pages most
     worth quoting whole: each one states its answer in a paragraph and names
     the case where the answer is no. */
  push('', '## Choosing a trip — comparisons and decisions', '');
  for (const entry of compare) {
    push(
      `### ${entry.data.question}`,
      '',
      entry.data.verdict,
      '',
      `When we would say no: ${entry.data.recommendAgainst}`,
      '',
      `Source: ${url(localizePath(`/compare/${entry.data.slug}/`, 'en'))} ` +
        `(figures checked ${entry.data.lastChecked.toISOString().slice(0, 10)})`,
      '',
    );
  }

  /* Profiles live on /about/ now, all of them on one page, so the section
     links there once rather than to a page per guide that no longer exists. */
  push('', `## Guides — ${url(localizePath('/about/', 'en'))}`, '');
  for (const guide of guides) {
    push(
      `- ${guide.data.name}: ${guide.data.role}, guiding since ${guide.data.yearsActive.from}.`,
    );
  }

  push(
    '',
    '## Programmes',
    '',
    `${tours.length} programmes are described in full, each with a day-by-day itinerary. ` +
      'Only verified prices are shown; other published programmes are quoted on request.',
    '',
  );
  for (const tour of tours) {
    const d = tour.data;
    push(
      `- [${d.title}](${url(localizePath(`/tours/${d.category}/${d.slug}/`, 'en'))}): ` +
        `${d.category}${d.durationDays ? `, ${d.durationDays} days` : ''}` +
        `${d.maxElevationM ? `, max ${d.maxElevationM} m` : ''}` +
        `${d.seasonMonths.length > 0 ? `, months ${d.seasonMonths.join('/')}` : ''}.`,
    );
  }

  push(
    '',
    '## Machine-readable',
    '',
    `- [Full catalogue as JSON](${url('/api/tours.json')}) — every tour with structured fields.`,
    `- [Full text of the key pages](${url('/llms-full.txt')})`,
    `- [Glossary and alternate place spellings](${url('/glossary/')}) — Song-Kul / Son-Kul / Song-Köl and the rest.`,
    `- [Sitemap index](${url('/sitemap-index.xml')})`,
    '',
    '## Other languages',
    '',
    'Russian, German and French versions exist for the site chrome and the main pages.',
    'Destination and guesthouse pages are written in English first.',
    '',
    '---',
    '',
    `Generated from the site content at build time. Last built ${new Date().toISOString().slice(0, 10)}.`,
    'Facts on this site carry the date they were checked. Where a number could not be',
    'confirmed against two sources it was left out rather than estimated.',
    '',
  );

  return new Response(lines.join('\n'), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};

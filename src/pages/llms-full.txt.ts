import { commercial } from '../lib/commercial.mjs';
import type { APIRoute } from 'astro';
import {
  getCompanyName,
  getTours,
  getCategories,
  getCompare,
  getDestinations,
  getGuides,
} from '../lib/content';
import { localizePath } from '../i18n/routing';
import { GLOSSARY_GROUPS, TERMS } from '../data/glossary';

/**
 * /llms-full.txt — the same material as /llms.txt, with the text.
 *
 * The convention is that llms.txt is an index and llms-full.txt is the corpus:
 * everything worth reading, in one file, as plain Markdown, so a model that
 * cannot or will not crawl 245 pages can still get the substance in one fetch.
 *
 * What goes in is the text that answers questions — the
 * destination facts, the tour itineraries. What stays out is chrome, navigation
 * and anything that only makes sense as a page.
 */
export const GET: APIRoute = async ({ site }) => {
  const origin = (site ?? new URL('https://example.com')).href.replace(/\/$/, '');
  const url = (path: string) => `${origin}${path}`;

  const [compare, destinations, categories, tours, guides] = await Promise.all([
    getCompare('en'),
    getDestinations('en'),
    getCategories('en'),
    getTours('en'),
    getGuides(),
  ]);

  const out: string[] = [];
  const push = (...values: string[]) => out.push(...values);
  const guideBySlug = new Map(guides.map((guide) => [guide.data.slug, guide]));

  /* The rendered Markdown body of an entry, as authored. `body` is the raw
     source, which is what a model wants — no HTML to strip. */
  const body = (entry: { body?: string }) => (entry.body ?? '').trim();

  push(
    `# ${await getCompanyName()} — full text`,
    '',
    `Everything below is from ${origin}, generated at build time on ` +
      `${new Date().toISOString().slice(0, 10)}.`,
    '',
    'Only verified prices are published; otherwise request a quote for your dates and group size.',
    'Only Mikhail Danichkin holds an IFMGA carnet; the other guides hold different',
    'qualifications, named individually below.',
    '',
    '---',
    '',
  );

  /* Comparisons. Reproduced whole — verdict, every option with the case for
     and against it, and the section where the answer is no — because a
     comparison quoted without its downsides is an advertisement. */
  push('# Choosing a trip', '');
  for (const entry of compare) {
    const d = entry.data;
    const authorName =
      d.authorName ??
      (d.author ? guideBySlug.get(d.author)?.data.name : undefined) ??
      (await getCompanyName());
    push(
      `## ${d.question}`,
      '',
      `Source: ${url(localizePath(`/compare/${d.slug}/`, 'en'))}`,
      `Figures last checked: ${d.lastChecked.toISOString().slice(0, 10)}. ` +
        `Written by ${authorName}.`,
      '',
      d.verdict,
      '',
    );
    for (const option of d.options) {
      push(
        `### ${option.name}`,
        '',
        option.summary,
        '',
        ...option.facts.map((fact) => `- ${fact.label}: ${fact.value}`),
        ...(option.facts.length > 0 ? [''] : []),
        `Best for: ${option.bestFor.join('; ')}.`,
        '',
        `Not for: ${option.notFor.join('; ')}.`,
        '',
      );
    }
    push('### When we would say no', '', d.recommendAgainst, '', body(entry), '');
    for (const q of d.moreQuestions) {
      push(`### ${q.question}`, '', q.answer, '');
    }
    push('---', '');
  }

  /* The glossary, in full. An assistant that has this cannot mistake Song-Kul
     and Son-Kul for two lakes. */
  push('# Glossary', '');
  for (const group of GLOSSARY_GROUPS) {
    const terms = TERMS.filter((term) => term.group === group.id);
    if (terms.length === 0) continue;
    push(`## ${group.title}`, '');
    for (const term of terms) {
      push(
        `### ${term.term}`,
        ...(term.altNames ? ['', `Also written: ${term.altNames.join(', ')}.`] : []),
        '',
        term.definition,
        '',
      );
    }
  }
  push(
    'Place-name spellings: see the "Also written" line on each destination below, ' +
      `and ${url(localizePath('/glossary/', 'en'))}.`,
    '',
    '---',
    '',
  );

  push('# Destinations', '');
  for (const destination of [...destinations].sort((a, b) =>
    a.data.name.localeCompare(b.data.name),
  )) {
    const d = destination.data;
    push(
      `## ${d.name}`,
      '',
      `Source: ${url(localizePath(`/destinations/${d.slug}/`, 'en'))}`,
      ...(d.altNames.length > 0 ? [`Also written: ${d.altNames.join(', ')}.`] : []),
      [
        d.elevationM !== undefined ? `Elevation: ${d.elevationM} m.` : undefined,
        d.elevationNote,
        d.coordinates ? `Coordinates: ${d.coordinates.lat}, ${d.coordinates.lng}.` : undefined,
        d.coordinateNote,
        `Region: ${[d.region, ...d.additionalRegions].join(', ')}.`,
        d.seasonOpen !== undefined && d.seasonClose !== undefined
          ? `Season: months ${d.seasonOpen}–${d.seasonClose}.`
          : undefined,
        d.bestMonths.length ? `Best months: ${d.bestMonths.join('/')}.` : undefined,
        d.requiresPermit ? 'Border permit required.' : undefined,
        d.permitNote,
      ]
        .filter(Boolean)
        .join(' '),
      '',
      `Getting there: ${d.gettingThere
        .map(
          (route) =>
            `${route.from} — ${[
              route.hours !== undefined ? `${route.hours} h` : undefined,
              route.roadSurface,
              route.vehicle,
              route.note,
            ]
              .filter(Boolean)
              .join(', ')}`,
        )
        .join('; ')}.`,
      '',
      body(destination),
      '',
      `**The drawback:** ${d.caveat}`,
      '',
    );
    if (d.firstHand.length > 0) {
      push('First-hand notes from our guides:', '');
      for (const note of d.firstHand) {
        push(`- ${note.note}${note.guide ? ` — ${note.guide}` : ''}`);
      }
      push('');
    }
    push('---', '');
  }

  push('# Tour categories', '');
  for (const category of categories) {
    push(
      `## ${category.data.name}`,
      '',
      `Source: ${url(localizePath(`/tours/${category.data.slug}/`, 'en'))}`,
      '',
      body(category),
      '',
    );
    for (const item of category.data.faq) {
      push(`### ${item.question}`, '', item.answer, '');
    }
    push('---', '');
  }

  push('# Programmes', '');
  for (const tour of tours) {
    const d = tour.data;
    const { price } = commercial(d);
    push(
      `## ${d.title}`,
      '',
      `Source: ${url(localizePath(`/tours/${d.category}/${d.slug}/`, 'en'))}`,
      `Category: ${d.category}.` +
        `${d.durationDays ? ` Duration: ${d.durationDays} days.` : ''}` +
        `${d.maxElevationM ? ` Maximum elevation: ${d.maxElevationM} m.` : ''}` +
        `${d.difficulty ? ` Difficulty: ${d.difficulty} of 5.` : ''}` +
        `${d.seasonMonths.length > 0 ? ` Runs in months ${d.seasonMonths.join('/')}.` : ''}` +
        (price !== undefined
          ? ` ${d.priceIndicative ? 'Indicative price from' : 'Price from'}: ${d.currency} ${price}.`
          : ' Price: on request.'),
      '',
      d.summary,
      '',
    );
    if (price !== undefined && d.priceIndicative && d.priceNote) push(d.priceNote, '');
    if (d.itinerary.length > 0) {
      push('Itinerary:', '');
      for (const day of d.itinerary) {
        push(
          `- Day ${day.dayLabel ?? day.day}: ${day.title}. ${day.description}` +
            `${day.elevationM ? ` (${day.elevationM} m)` : ''}`,
        );
      }
      push('');
    }
    if (d.included.length > 0) push(`Included: ${d.included.join('; ')}.`, '');
    if (d.excluded.length > 0) push(`Not included: ${d.excluded.join('; ')}.`, '');
    push('---', '');
  }

  push('# Guides', '');
  for (const guide of guides) {
    const d = guide.data;
    push(
      `## ${d.name}`,
      '',
      `Source: ${url(localizePath('/about/', 'en'))}#${d.slug}`,
      `${d.role}. Guiding since ${d.yearsActive.from}.` +
        `${d.basedIn ? ` Based in ${d.basedIn}.` : ''}` +
        ` Languages: ${d.languages.join(', ')}.`,
      '',
      d.certifications.length > 0
        ? `Certifications: ${d.certifications
            .map(
              (c) => `${c.name}${c.since ? ` (${c.since})` : ''}${c.body ? `, ${c.body}` : ''}`,
            )
            .join('; ')}.`
        : 'No formal guiding certification listed.',
      '',
      d.bio,
      '',
    );
    if (d.peaks.length > 0) {
      push(
        `Summits: ${d.peaks
          .map((peak) => `${peak.name}${peak.elevationM ? ` ${peak.elevationM} m` : ''}`)
          .join('; ')}.`,
        '',
      );
    }
    push('---', '');
  }

  return new Response(out.join('\n'), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};

/**
 * Crawl the built site and report everything that would quietly cost traffic.
 *
 * Runs at the end of every build through src/integrations/audit.mjs. Anything
 * classed as an error **fails the build**; warnings are printed and do not.
 *
 * The hreflang checks are the reason this exists. A non-reciprocal alternate is
 * the most common mistake in a multilingual site, it is invisible in a browser,
 * and search engines respond by ignoring the whole cluster — so it has to be
 * impossible to ship rather than something somebody remembers to check.
 *
 * Run standalone:  node scripts/audit-build.mjs [dist] [--json]
 */
import { readdirSync, readFileSync, statSync, existsSync } from 'node:fs';
import { join, relative, posix } from 'node:path';

const DIST = process.argv[2] && !process.argv[2].startsWith('--') ? process.argv[2] : 'dist';
const asJson = process.argv.includes('--json');

/** Meta description length that search engines will truncate. */
const DESCRIPTION_MAX = 160;
const DESCRIPTION_MIN = 50;
/** Title length, including the site-name suffix. */
const TITLE_MAX = 65;

const errors = [];
const warnings = [];
const err = (page, rule, detail) => errors.push({ page, rule, detail });
const warn = (page, rule, detail) => warnings.push({ page, rule, detail });

/* ------------------------------------------------------------------ parse */

/*
 * Read one attribute.
 *
 * The delimiter is captured and back-referenced, so a double-quoted value
 * containing an apostrophe — "Issyk-Kul's south shore" — is read whole. A
 * character class excluding both quote types truncates at the apostrophe, which
 * silently made every description with one in it look far too short.
 */
const attr = (tag, name) => {
  const m = tag.match(new RegExp(`\\b${name}=(["'])([\\s\\S]*?)\\1`, 'i'));
  return m ? m[2] : undefined;
};
const decode = (value = '') =>
  value
    .replace(/&quot;/g, '"')
    .replace(/&#34;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');

function parse(html, route) {
  const links = [...html.matchAll(/<link\b[^>]*>/gi)].map((m) => m[0]);
  const metas = [...html.matchAll(/<meta\b[^>]*>/gi)].map((m) => m[0]);

  const alternates = links
    .filter((tag) => /rel=["']alternate["']/i.test(tag) && /hreflang=/i.test(tag))
    .map((tag) => ({ hreflang: attr(tag, 'hreflang'), href: attr(tag, 'href') }));

  const metaByName = (name) => {
    const tag = metas.find((m) => attr(m, 'name')?.toLowerCase() === name);
    return tag ? decode(attr(tag, 'content')) : undefined;
  };
  const metaByProperty = (property) => {
    const tag = metas.find((m) => attr(m, 'property')?.toLowerCase() === property);
    return tag ? decode(attr(tag, 'content')) : undefined;
  };

  /* Strip anything whose text is not page content before reading headings. */
  const body = html
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<template[\s\S]*?<\/template>/gi, '');

  const headings = [...body.matchAll(/<h([1-6])\b[^>]*>([\s\S]*?)<\/h\1>/gi)].map((m) => ({
    level: Number(m[1]),
    text: m[2]
      .replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim(),
    srOnly: /class=["'][^"']*\bsr-only\b/.test(m[0]),
  }));

  const images = [...body.matchAll(/<img\b[^>]*>/gi)].map((tag) => ({
    src: attr(tag[0], 'src'),
    alt: attr(tag[0], 'alt') ?? '',
    /* A bare `alt` with no value is valid HTML and means "decorative" — it is
       an alt attribute, not a missing one. Requiring `alt=` reports every
       correctly-marked decorative image as a failure. */
    hasAlt: /\balt(?=[\s>=])/i.test(tag[0]),
    /* The lightbox's swap target has no src until it is opened, and gets its
       dimensions from the thumbnail at that moment. */
    isPlaceholder: /\bdata-lightbox-img\b/i.test(tag[0]),
    width: attr(tag[0], 'width'),
    height: attr(tag[0], 'height'),
  }));

  const anchors = [...body.matchAll(/<a\b[^>]*>([\s\S]*?)<\/a>/gi)].map((m) => ({
    href: attr(m[0], 'href'),
    text: m[1]
      .replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim(),
    ariaLabel: attr(m[0], 'aria-label'),
  }));

  const jsonLd = [
    ...html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi),
  ]
    .map((m) => {
      try {
        return JSON.parse(m[1]);
      } catch {
        err(route, 'jsonld-invalid', 'a JSON-LD block does not parse');
        return undefined;
      }
    })
    .filter(Boolean);

  return {
    route,
    title: (html.match(/<title>([\s\S]*?)<\/title>/i)?.[1] ?? '').trim(),
    description: metaByName('description'),
    robots: metaByName('robots') ?? '',
    canonical: links.find((tag) => /rel=["']canonical["']/i.test(tag))
      ? attr(
          links.find((tag) => /rel=["']canonical["']/i.test(tag)),
          'href',
        )
      : undefined,
    alternates,
    ogTitle: metaByProperty('og:title'),
    ogImage: metaByProperty('og:image'),
    ogUrl: metaByProperty('og:url'),
    twitterCard: metaByName('twitter:card'),
    lang: html.match(/<html[^>]*\blang=["']([^"']+)["']/i)?.[1],
    headings,
    images,
    anchors,
    jsonLd,
    hasMain: /<main\b/i.test(html),
    hasNav: /<nav\b/i.test(html),
    hasFooter: /<footer\b/i.test(html),
  };
}

/* ------------------------------------------------------------------ walk */

if (!existsSync(DIST)) {
  console.error(`audit: no ${DIST}/ to check. Run a build first.`);
  process.exit(1);
}

const files = [];
(function walk(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) walk(full);
    else if (entry.name.endsWith('.html')) files.push(full);
  }
})(DIST);

const pages = files.map((file) => {
  const route =
    '/' + posix.dirname(relative(DIST, file).split('\\').join('/')).replace(/^\.$/, '');
  const clean = (route === '/' ? '/' : route.endsWith('/') ? route : `${route}/`).replace(
    /\/index\.html$/,
    '/',
  );
  return parse(readFileSync(file, 'utf8'), clean === '//' ? '/' : clean);
});

const byRoute = new Map(pages.map((page) => [page.route, page]));
const indexable = pages.filter((page) => !/noindex/i.test(page.robots));

/* --------------------------------------------------------- 1. metadata */

const titles = new Map();
const descriptions = new Map();

for (const page of indexable) {
  if (!page.title) err(page.route, 'title-missing', 'no <title>');
  if (!page.description) err(page.route, 'description-missing', 'no meta description');
  if (!page.canonical) err(page.route, 'canonical-missing', 'no rel=canonical');
  else if (!/^https?:\/\//i.test(page.canonical)) {
    err(page.route, 'canonical-relative', `canonical is not absolute: ${page.canonical}`);
  }
  if (!page.lang) err(page.route, 'lang-missing', '<html> has no lang attribute');

  if (page.title && page.title.length > TITLE_MAX) {
    warn(page.route, 'title-long', `${page.title.length} chars (over ${TITLE_MAX})`);
  }
  if (page.description) {
    if (page.description.length > DESCRIPTION_MAX) {
      warn(
        page.route,
        'description-long',
        `${page.description.length} chars (over ${DESCRIPTION_MAX})`,
      );
    } else if (page.description.length < DESCRIPTION_MIN) {
      warn(
        page.route,
        'description-short',
        `${page.description.length} chars (under ${DESCRIPTION_MIN})`,
      );
    }
  }

  /* Duplicates are only a problem within one locale — the same page in four
     languages legitimately shares a shape, and hreflang is what explains it. */
  const key = `${page.lang}::${page.title}`;
  titles.set(key, [...(titles.get(key) ?? []), page.route]);
  const dkey = `${page.lang}::${page.description}`;
  descriptions.set(dkey, [...(descriptions.get(dkey) ?? []), page.route]);

  if (!page.ogTitle) warn(page.route, 'og-missing', 'no og:title');
  if (!page.twitterCard) warn(page.route, 'twitter-missing', 'no twitter:card');
  if (!page.ogImage) warn(page.route, 'og-image-missing', 'no og:image');
}

for (const [key, routes] of titles) {
  if (routes.length > 1) {
    err(routes[1], 'title-duplicate', `same title in ${key.split('::')[0]} as ${routes[0]}`);
  }
}
for (const [key, routes] of descriptions) {
  if (routes.length > 1) {
    warn(
      routes[1],
      'description-duplicate',
      `same description in ${key.split('::')[0]} as ${routes[0]}`,
    );
  }
}

/* ------------------------------------------------- 2. hreflang clusters */

const pathOf = (href) => {
  try {
    return new URL(href).pathname;
  } catch {
    return undefined;
  }
};

for (const page of indexable) {
  if (page.alternates.length === 0) {
    err(page.route, 'hreflang-missing', 'page emits no hreflang alternates');
    continue;
  }

  const langs = page.alternates.map((a) => a.hreflang);
  if (!langs.includes('x-default')) {
    err(page.route, 'hreflang-no-xdefault', `cluster has no x-default: ${langs.join(', ')}`);
  }

  const duplicates = langs.filter((lang, i) => langs.indexOf(lang) !== i);
  if (duplicates.length > 0) {
    err(
      page.route,
      'hreflang-duplicate',
      `repeated hreflang: ${[...new Set(duplicates)].join(', ')}`,
    );
  }

  /* x-default must point at the English page, per the brief. */
  const xDefault = page.alternates.find((a) => a.hreflang === 'x-default');
  const english = page.alternates.find((a) => a.hreflang === 'en');
  if (xDefault && english && xDefault.href !== english.href) {
    err(
      page.route,
      'hreflang-xdefault-not-en',
      `x-default is ${xDefault.href}, en is ${english.href}`,
    );
  }

  /* Self-reference: a page must list itself among its own alternates. */
  const selfListed = page.alternates.some((a) => pathOf(a.href) === page.route);
  if (!selfListed) {
    err(page.route, 'hreflang-no-self', 'page is not in its own alternate cluster');
  }

  for (const alternate of page.alternates) {
    if (alternate.hreflang === 'x-default') continue;
    const target = pathOf(alternate.href);
    if (!target) {
      err(page.route, 'hreflang-bad-url', `alternate href is not absolute: ${alternate.href}`);
      continue;
    }

    const other = byRoute.get(target);
    if (!other) {
      err(
        page.route,
        'hreflang-target-missing',
        `${alternate.hreflang} → ${target} was not built`,
      );
      continue;
    }

    /* Reciprocity: the page it points at must point back at this one. */
    const pointsBack = other.alternates.some((a) => pathOf(a.href) === page.route);
    if (!pointsBack) {
      err(page.route, 'hreflang-not-reciprocal', `${target} does not list this page in return`);
    }

    /* And it must declare the language this page says it is. */
    if (other.lang && !other.lang.startsWith(alternate.hreflang)) {
      err(
        page.route,
        'hreflang-lang-mismatch',
        `declared ${alternate.hreflang} for ${target}, which is lang="${other.lang}"`,
      );
    }
  }

  /* Canonical must be this page, not a translation of it. */
  if (page.canonical) {
    const canonicalPath = pathOf(page.canonical);
    if (canonicalPath && canonicalPath !== page.route) {
      err(page.route, 'canonical-not-self', `canonical points at ${canonicalPath}`);
    }
  }
}

/* --------------------------------------------------- 3. internal links */

const exists = (href) => {
  const clean = href.split('#')[0].split('?')[0];
  if (clean === '') return true;
  const target = join(DIST, clean);
  return (
    (existsSync(target) && statSync(target).isFile()) || existsSync(join(target, 'index.html'))
  );
};

const linkedTo = new Set(['/']);
for (const page of pages) {
  for (const anchor of page.anchors) {
    const href = anchor.href;
    if (!href || !href.startsWith('/') || href.startsWith('//')) continue;
    if (!exists(href)) err(page.route, 'link-broken', `→ ${href}`);
    const target = href.split('#')[0].split('?')[0];
    linkedTo.add(target.endsWith('/') ? target : `${target}/`);

    /* Link text a screen-reader user can act on out of context. */
    const label = (anchor.ariaLabel ?? anchor.text).toLowerCase().trim();
    if (!label) {
      err(page.route, 'link-no-text', `empty link → ${href}`);
    } else if (['here', 'click here', 'read more', 'more', 'link', 'this'].includes(label)) {
      warn(page.route, 'link-vague', `"${label}" → ${href}`);
    }
  }
}

/* Orphans: indexable pages nothing links to. The sitemap does not count —
   a page no page links to is a page the crawler will deprioritise. */
for (const page of indexable) {
  if (!linkedTo.has(page.route) && page.route !== '/') {
    warn(page.route, 'orphan', 'no internal page links here');
  }
}

/* ------------------------------------------------ 4. headings and images */

for (const page of pages) {
  const h1s = page.headings.filter((h) => h.level === 1);
  if (h1s.length === 0) err(page.route, 'h1-missing', 'no <h1>');
  if (h1s.length > 1) err(page.route, 'h1-multiple', `${h1s.length} <h1> elements`);

  let previous = 0;
  for (const heading of page.headings) {
    if (previous > 0 && heading.level > previous + 1) {
      warn(
        page.route,
        'heading-skip',
        `h${previous} → h${heading.level} ("${heading.text.slice(0, 40)}")`,
      );
    }
    previous = heading.level;
  }

  for (const image of page.images.filter((i) => !i.isPlaceholder)) {
    if (!image.hasAlt) {
      err(
        page.route,
        'img-no-alt',
        `${image.src?.split('/').pop() ?? '(no src)'} has no alt attribute`,
      );
    }
    if (image.alt && /\.(jpe?g|png|webp|avif|gif)$/i.test(image.alt)) {
      err(page.route, 'img-alt-filename', `alt is a filename: ${image.alt}`);
    }
    if (!image.width || !image.height) {
      warn(
        page.route,
        'img-no-dimensions',
        `${image.src?.split('/').pop()} has no width/height`,
      );
    }
  }

  if (!page.hasMain) err(page.route, 'no-main', 'no <main> landmark');
  if (!page.hasNav) warn(page.route, 'no-nav', 'no <nav> landmark');
}

/* ------------------------------------------------------- 5. report */

if (asJson) {
  console.log(JSON.stringify({ pages: pages.length, errors, warnings }, null, 1));
} else {
  const group = (list) => {
    const byRule = new Map();
    for (const item of list) byRule.set(item.rule, [...(byRule.get(item.rule) ?? []), item]);
    return [...byRule.entries()].sort((a, b) => b[1].length - a[1].length);
  };

  console.log(`\naudit: ${pages.length} pages, ${indexable.length} indexable`);

  for (const [label, list] of [
    ['WARN', warnings],
    ['FAIL', errors],
  ]) {
    if (list.length === 0) continue;
    console.log(`\n${label} — ${list.length}`);
    for (const [rule, items] of group(list)) {
      console.log(`  ${rule} (${items.length})`);
      for (const item of items.slice(0, 5)) {
        console.log(`     ${item.page}  ${item.detail}`);
      }
      if (items.length > 5) console.log(`     …and ${items.length - 5} more`);
    }
  }

  if (errors.length === 0 && warnings.length === 0) console.log('  clean');
  else if (errors.length === 0) console.log(`\n${warnings.length} warning(s), no errors`);
}

process.exitCode = errors.length > 0 ? 1 : 0;

/**
 * axe-core over every page template and locale in the site's fixed light
 * colour scheme.
 *
 * Needs a server already running and a Chrome listening on the debugging port:
 *
 *   node scripts/check-a11y.mjs http://127.0.0.1:4321
 *
 * It refuses to pass on an empty build. Astro clears `dist/` when a build
 * starts, so a failed build leaves nothing behind and a crawl then reports a
 * perfect score against zero pages. A green run on a build that did not happen
 * is worse than no run at all.
 */
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const AXE = readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');

const BASE = (process.argv[2] ?? 'http://127.0.0.1:4321').replace(/\/$/, '');
const PORT = Number(process.env.CDP_PORT ?? 9222);
const asJson = process.argv.includes('--json');

const ALL = ['en', 'ru', 'de', 'fr'];
/** One representative URL per template. `only` is content coverage, not a fault. */
const TEMPLATES = [
  ['home', '/', ALL],
  ['tours index', '/tours/', ALL],
  ['tour category', '/tours/trekking/', ALL],
  ['tour detail', '/tours/trekking/aksuu-traverse/', ALL],
  ['destinations index', '/destinations/', ALL],
  ['destination detail', '/destinations/kel-suu/', ALL],
  ['faq', '/faq/', ALL],
  ['compare index', '/compare/', ALL],
  ['compare detail', '/compare/song-kul-or-kel-suu/', ALL],
  ['glossary', '/glossary/', ALL],
  ['about', '/about/', ALL],
  ['guesthouse', '/guesthouse/', ALL],
  ['contact', '/contact/', ALL],
  ['404', '/404.html', ['en']],
  ['styleguide', '/styleguide/', ['en']],
];
const prefix = (l, p) => (l === 'en' ? p : `/${l}${p}`);
const COLOR_SCHEMES = ['light'];

async function connect() {
  const list = await (await fetch(`http://127.0.0.1:${PORT}/json`)).json();
  const page = list.find((t) => t.type === 'page');
  if (!page) throw new Error(`no page target on CDP port ${PORT}`);
  const ws = new WebSocket(page.webSocketDebuggerUrl);
  let id = 0;
  const pending = new Map();
  await new Promise((r) => (ws.onopen = r));
  ws.onmessage = (e) => {
    const m = JSON.parse(e.data);
    if (m.id && pending.has(m.id)) {
      pending.get(m.id)(m.result ?? {});
      pending.delete(m.id);
    }
  };
  const call = (method, params = {}) =>
    new Promise((res) => {
      const i = ++id;
      pending.set(i, res);
      ws.send(JSON.stringify({ id: i, method, params }));
      setTimeout(() => {
        if (pending.has(i)) {
          pending.delete(i);
          res({ timeout: true });
        }
      }, 30000);
    });
  return { ws, call };
}

const findings = new Map();
let pagesChecked = 0;

for (const colorScheme of COLOR_SCHEMES) {
  const { ws, call } = await connect();
  await call('Page.enable');
  await call('Runtime.enable');
  await call('Emulation.setDeviceMetricsOverride', {
    width: 390,
    height: 844,
    deviceScaleFactor: 2,
    mobile: true,
  });
  await call('Emulation.setEmulatedMedia', {
    features: [{ name: 'prefers-color-scheme', value: colorScheme }],
  });

  for (const [, path, locales] of TEMPLATES) {
    for (const locale of locales) {
      const route = prefix(locale, path);
      await call('Page.navigate', { url: BASE + route });
      await new Promise((r) => setTimeout(r, 1400));
      await call('Runtime.evaluate', { expression: AXE });
      const { result } = await call('Runtime.evaluate', {
        returnByValue: true,
        awaitPromise: true,
        expression: `axe.run(document, { resultTypes: ['violations'],
          runOnly: { type: 'tag', values: ['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa','best-practice'] } })
          .then(r => JSON.stringify(r.violations.map(v => ({ id: v.id, impact: v.impact, help: v.help,
            nodes: v.nodes.slice(0, 3).map(n => ({ target: n.target.join(' ') })) }))))`,
      });
      if (!result?.value) {
        console.error(`check-a11y: no result for ${route} (colour scheme ${colorScheme})`);
        process.exitCode = 1;
        continue;
      }
      pagesChecked++;
      for (const v of JSON.parse(result.value)) {
        const key = `${v.id}|${colorScheme}`;
        if (!findings.has(key)) {
          findings.set(key, {
            id: v.id,
            colorScheme,
            impact: v.impact,
            help: v.help,
            pages: new Set(),
            nodes: new Set(),
          });
        }
        const f = findings.get(key);
        f.pages.add(route);
        for (const n of v.nodes) f.nodes.add(n.target);
      }
    }
  }
  ws.close();
}

/* A run that checked nothing is a failure, not a pass. */
const expected = COLOR_SCHEMES.length * TEMPLATES.reduce((n, [, , l]) => n + l.length, 0);
if (pagesChecked < expected) {
  console.error(
    `check-a11y: checked ${pagesChecked} of ${expected} page loads — is the build complete?`,
  );
  process.exitCode = 1;
}

const out = [...findings.values()].map((f) => ({
  id: f.id,
  colorScheme: f.colorScheme,
  impact: f.impact,
  help: f.help,
  pages: [...f.pages],
  nodes: [...f.nodes].slice(0, 5),
}));

if (asJson) {
  console.log(JSON.stringify({ pagesChecked, violations: out }, null, 1));
} else {
  console.log(`\naxe: ${pagesChecked} page loads in the fixed light colour scheme`);
  if (out.length === 0) console.log('  clean — no violations');
  else {
    console.log(`\nFAIL — ${out.length} distinct violation(s)`);
    for (const f of out) {
      console.log(
        `  ${f.id} [${f.impact}] colour-scheme=${f.colorScheme} on ${f.pages.length} page(s)`,
      );
      console.log(`    ${f.help}`);
      for (const n of f.nodes) console.log(`    - ${n}`);
      console.log(`    e.g. ${f.pages.slice(0, 3).join(', ')}`);
    }
  }
}
if (out.length > 0) process.exitCode = 1;

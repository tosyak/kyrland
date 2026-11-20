import { createServer } from 'node:http';
import { readFileSync, writeFileSync, existsSync, statSync, mkdirSync } from 'node:fs';
import { join, extname, resolve } from 'node:path';
import { createRequire } from 'node:module';
const evidence = resolve('audit-evidence/remediation-stage5');
const config = JSON.parse(readFileSync(join(evidence, 'workspaces.json'), 'utf8'));
const phase = process.argv[2] ?? 'before';
const dist = join(config[phase === 'before' ? 'before' : 'after'], 'dist');
const output = join(evidence, phase);
mkdirSync(output, { recursive: true });
let require = createRequire(import.meta.url);
const axe = readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
for (const name of ['@lhci/cli', '@lhci/utils', 'lighthouse'])
  require = createRequire(require.resolve(`${name}/package.json`));
const { default: puppeteer } = await import(require.resolve('puppeteer-core'));
const server = createServer((req, res) => {
  if (req.method !== 'GET') {
    res.writeHead(405);
    res.end();
    return;
  }
  let f = join(dist, new URL(req.url, 'http://local').pathname);
  if (existsSync(f) && statSync(f).isDirectory()) f = join(f, 'index.html');
  if (!existsSync(f)) {
    res.writeHead(404);
    res.end('not found');
    return;
  }
  res.setHeader(
    'Content-Type',
    {
      '.html': 'text/html',
      '.js': 'text/javascript',
      '.css': 'text/css',
      '.svg': 'image/svg+xml',
      '.avif': 'image/avif',
      '.webp': 'image/webp',
      '.png': 'image/png',
      '.jpg': 'image/jpeg',
      '.woff2': 'font/woff2',
    }[extname(f)] ?? 'application/octet-stream',
  );
  res.end(readFileSync(f));
});
await new Promise((r) => server.listen(4370, '127.0.0.1', r));
const browser = await puppeteer.launch({
  executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  headless: true,
  args: ['--no-sandbox'],
});
const report = { phase, checks: [], axe: [], consoleErrors: [] };
try {
  const page = await browser.newPage();
  await page.setRequestInterception(true);
  page.on('request', (r) =>
    r.url().startsWith('http://127.0.0.1:4370') || r.url().startsWith('data:')
      ? r.continue()
      : r.abort(),
  );
  page.on('pageerror', (e) => report.consoleErrors.push(e.message));
  await page.evaluateOnNewDocument((theme) => {
    localStorage.removeItem('theme');
    window.__auditTheme = theme;
  }, 'light');
  const ready = async () => {
    await page.evaluate(async () => {
      await document.fonts.ready;
      for (const img of document.images) {
        if (img.loading === 'lazy') img.loading = 'eager';
      }
      await Promise.all([...document.images].map((img) => img.decode().catch(() => {})));
    });
  };
  const metrics = () =>
    page.evaluate(() => {
      const el =
        document.querySelector('header > div > p span.opacity-80') ??
        [...document.querySelectorAll('header > div > p span')].find((e) =>
          /ALTITUDE|Altitude|Höhe|Высота/i.test(e.textContent),
        );
      const pair = el
        ? {
            color: getComputedStyle(el).color,
            opacity: getComputedStyle(el).opacity,
            background: getComputedStyle(el.closest('header > div')).backgroundColor,
            fontSize: getComputedStyle(el).fontSize,
          }
        : null;
      const bad = [...document.querySelectorAll('body *')]
        .filter((e) => {
          const r = e.getBoundingClientRect();
          const s = getComputedStyle(e);
          return (
            r.width > 0 &&
            s.position !== 'absolute' &&
            s.display !== 'none' &&
            (r.right > innerWidth + 1 || r.left < -1)
          );
        })
        .slice(0, 12)
        .map((e) => ({
          tag: e.tagName,
          class: e.className,
          text: e.textContent.slice(0, 65),
          width: e.getBoundingClientRect().width,
        }));
      return {
        viewport: innerWidth,
        scroll: document.documentElement.scrollWidth,
        overflow: bad,
        caption: pair,
        brokenImages: [...document.images]
          .filter((i) => !i.complete || !i.naturalWidth)
          .map((i) => i.src),
      };
    });
  const routes = [
    ['home', '/'],
    ['catalogue', '/tours/'],
    ['category', '/tours/trekking/'],
    ['tour', '/tours/trekking/aksuu-traverse/'],
    ['about', '/about/'],
    ['contact', '/contact/'],
    ['blog', '/blog/acclimatising-properly/'],
    ['guesthouse', '/guesthouse/'],
  ];
  for (const theme of ['light', 'dark']) {
    await page.emulateMediaFeatures([{ name: 'prefers-color-scheme', value: theme }]);
    for (const width of [320, 360, 390, 768, 1440]) {
      await page.setViewport({ width, height: 900, deviceScaleFactor: 1 });
      for (const [name, route] of routes) {
        const response = await page.goto('http://127.0.0.1:4370' + route, {
          waitUntil: 'networkidle0',
        });
        if (response.status() !== 200) throw Error(route + ' ' + response.status());
        await ready();
        const m = await metrics();
        report.checks.push({ name, theme, width, ...m });
        if ([390, 1440].includes(width))
          await page.screenshot({
            path: join(output, `${name}-${width}-${theme}.png`),
            fullPage: name === 'contact',
          });
        if (width === 390 && ['home', 'contact', 'blog', 'about'].includes(name)) {
          await page.addScriptTag({ content: axe });
          const a = await page.evaluate(async () =>
            (
              await window.axe.run(document, {
                runOnly: {
                  type: 'tag',
                  values: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice'],
                },
              })
            ).violations.map((v) => ({
              id: v.id,
              nodes: v.nodes.map((n) => ({ target: n.target, summary: n.failureSummary })),
            })),
          );
          report.axe.push({ name, theme, violations: a });
        }
      }
    }
  }
  for (const locale of ['en', 'ru', 'de', 'fr']) {
    await page.setViewport({ width: 320, height: 900 });
    await page.goto(
      'http://127.0.0.1:4370' + (locale === 'en' ? '' : '/' + locale) + '/contact/',
      { waitUntil: 'networkidle0' },
    );
    await ready();
    await page.addStyleTag({ content: 'html {font-size:200% !important}' });
    await page.evaluate(() => {
      const el = document.querySelector('#enq-message');
      if (el)
        el.value =
          'A realistic enquiry with a long place name and a long travel description. '.repeat(
            8,
          );
      const email = document.querySelector('#enq-email');
      if (email) email.value = 'a.very.long.email.address.for.layout@example.invalid';
    });
    report.checks.push({
      name: 'contact-text200-approximation',
      locale,
      width: 320,
      ...(await metrics()),
    });
    await page.screenshot({
      path: join(output, `contact-text200-${locale}-320.png`),
      fullPage: true,
    });
  }
  writeFileSync(join(output, 'results.json'), JSON.stringify(report, null, 2) + '\n');
  console.log(
    JSON.stringify(
      {
        checks: report.checks.length,
        overflow: report.checks
          .filter((c) => c.scroll > c.width + 1)
          .map((c) => ({
            name: c.name,
            theme: c.theme,
            locale: c.locale,
            width: c.width,
            scroll: c.scroll,
          })),
        axe: report.axe.filter((c) => c.violations.length),
        errors: report.consoleErrors,
      },
      null,
      2,
    ),
  );
} finally {
  await browser.close();
  server.close();
}

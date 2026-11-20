import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { writeFileSync } from 'node:fs';
let req = createRequire(import.meta.url);
for (const n of ['@lhci/cli', '@lhci/utils', 'lighthouse'])
  req = createRequire(req.resolve(n + '/package.json'));
const { default: p } = await import(req.resolve('puppeteer-core'));
const b = await p.launch({
  executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  headless: true,
});
const out = [];
try {
  const page = await b.newPage();
  await page.evaluateOnNewDocument(() => {
    window.__cls = 0;
    new PerformanceObserver((list) => {
      for (const e of list.getEntries()) if (!e.hadRecentInput) window.__cls += e.value;
    }).observe({ type: 'layout-shift', buffered: true });
    localStorage.removeItem('theme');
  });
  for (const phase of ['before', 'after'])
    for (const theme of ['light', 'dark']) {
      await page.emulateMediaFeatures([{ name: 'prefers-color-scheme', value: theme }]);
      for (const width of [360, 390, 768, 1440]) {
        await page.setViewport({ width, height: 900, deviceScaleFactor: 1 });
        for (const locale of ['en', 'ru', 'de', 'fr']) {
          await page.goto(
            `http://127.0.0.1:${phase === 'before' ? 4381 : 4380}` +
              (locale === 'en' ? '/' : `/${locale}/`),
            { waitUntil: 'networkidle0' },
          );
          await page.evaluate(async () => {
            await document.fonts.ready;
            await Promise.all(
              [...document.images]
                .filter((i) => i.loading !== 'lazy')
                .map((i) => i.decode().catch(() => {})),
            );
          });
          const m = await page.evaluate(() => ({
            width: innerWidth,
            scroll: document.documentElement.scrollWidth,
            cls: window.__cls,
            title: document.querySelector('h1').textContent,
            lead: document.querySelector('main > section p')?.textContent,
            cta: document.querySelector('main > section a')?.getAttribute('href'),
          }));
          if (phase === 'after') {
            assert.ok(m.scroll <= width + 1);
            assert.equal(m.cta, (locale === 'en' ? '' : '/' + locale) + '/contact/');
            assert.ok(m.lead.includes('Kyrgyzland'));
            assert.ok(m.cls < 0.02);
          }
          out.push({ phase, theme, width, locale, ...m });
          if (width === 390 && locale !== 'en')
            await page.screenshot({
              path: `audit-evidence/remediation-stage5/${phase}/home-${locale}-${width}-${theme}.png`,
            });
        }
      }
      for (const width of [390, 1440]) {
        await page.setViewport({ width, height: 900, deviceScaleFactor: 1 });
        for (const [route, id, name] of [
          ['/', '#categories-heading', 'activity-cards'],
          ['/about/', '#team', 'team-profiles'],
        ]) {
          await page.goto(`http://127.0.0.1:${phase === 'before' ? 4381 : 4380}${route}`, {
            waitUntil: 'networkidle0',
          });
          await page.evaluate(async () => {
            for (const img of document.images) img.loading = 'eager';
            await Promise.all([...document.images].map((i) => i.decode().catch(() => {})));
          });
          await page.$eval(id, (e) => e.scrollIntoView({ block: 'center' }));
          await page.screenshot({
            path: `audit-evidence/remediation-stage5/${phase}/${name}-${width}-${theme}.png`,
          });
        }
      }
    }
  writeFileSync(
    'audit-evidence/remediation-stage5/home-locales-cls.json',
    JSON.stringify(out, null, 2) + '\n',
  );
  console.log(
    `${out.length} homepage locale/theme/viewport checks passed, with comparable activity and team screenshots.`,
  );
} finally {
  await b.close();
}

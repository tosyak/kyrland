import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { writeFileSync } from 'node:fs';
let req = createRequire(import.meta.url);
for (const name of ['@lhci/cli', '@lhci/utils', 'lighthouse'])
  req = createRequire(req.resolve(name + '/package.json'));
const { default: puppeteer } = await import(req.resolve('puppeteer-core'));
const browser = await puppeteer.launch({
  executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  headless: true,
});
const results = [];
try {
  const page = await browser.newPage();
  for (const theme of ['light', 'dark'])
    for (const width of [390, 1440]) {
      await page.emulateMediaFeatures([{ name: 'prefers-color-scheme', value: theme }]);
      await page.setViewport({ width, height: 900, deviceScaleFactor: 1 });
      for (const [name, route, selector] of [
        ['featured', '/', '#featured-heading'],
        ['article', '/blog/journey-notes-test/', '[data-article-body]'],
      ]) {
        await page.goto('http://127.0.0.1:4382' + route, { waitUntil: 'networkidle0' });
        await page.evaluate(async () => {
          await document.fonts.ready;
          for (const img of document.images) img.loading = 'eager';
          await Promise.all([...document.images].map((img) => img.decode().catch(() => {})));
        });
        const scroll = await page.evaluate(() => document.documentElement.scrollWidth);
        assert.ok(scroll <= width + 1);
        if (name === 'featured') {
          const section = await page.$eval('#featured-heading', (el) => ({
            text: el.closest('section').textContent,
            images: el.closest('section').querySelectorAll('img').length,
          }));
          assert.match(section.text, /Aksuu Traverse/);
          assert.match(section.text, /Price on request/);
          assert.equal(section.images, 0);
          await page.$eval(selector, (el) => {
            el.scrollIntoView({ block: 'start', behavior: 'instant' });
            window.scrollBy({ top: -110, behavior: 'instant' });
          });
        } else {
          const body = await page.$eval(selector, (el) => el.textContent);
          assert.match(body, /This second paragraph proves/);
          assert.match(body, /Second detail from the body/);
          const link = await page.$eval('header a[data-track-to="ru"]', (el) =>
            el.getAttribute('href'),
          );
          assert.equal(link, '/ru/blog/zametki-test/');
        }
        await page.screenshot({
          path: `audit-evidence/remediation-stage5/after/fixture-${name}-${width}-${theme}.png`,
        });
        results.push({ name, theme, width, scroll, passed: true });
      }
    }
  writeFileSync(
    'audit-evidence/remediation-stage5/fixture-browser-results.json',
    JSON.stringify(results, null, 2) + '\n',
  );
  console.log('Approved fixture card and full article: eight visual/reflow checks passed.');
} finally {
  await browser.close();
}

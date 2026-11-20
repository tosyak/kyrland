/* global chrome */
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { writeFileSync } from 'node:fs';
let req = createRequire(import.meta.url);
for (const n of ['@lhci/cli', '@lhci/utils', 'lighthouse'])
  req = createRequire(req.resolve(n + '/package.json'));
const { default: p } = await import(req.resolve('puppeteer-core'));
const evidence = 'audit-evidence/remediation-stage5';
const report = { nativeZoom: [], themes: [], keyboard: [], enlargedValidation: [] };
const b = await p.launch({
  executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  headless: true,
  defaultViewport: null,
  args: ['--window-size=640,1000'],
});
try {
  const page = await b.newPage();
  await page.goto('chrome://settings/appearance');
  await page.evaluate(
    () => new Promise((resolve) => chrome.settingsPrivate.setDefaultZoom(2, resolve)),
  );
  for (const phase of ['before', 'after']) {
    for (const route of [
      '/',
      '/contact/',
      '/ru/contact/',
      '/about/',
      '/tours/',
      '/blog/acclimatising-properly/',
    ]) {
      await page.goto(`http://127.0.0.1:${phase === 'before' ? 4381 : 4380}${route}`, {
        waitUntil: 'networkidle0',
      });
      await page.evaluate(async () => {
        await document.fonts.ready;
        await Promise.all(
          [...document.images]
            .filter((i) => i.loading !== 'lazy')
            .map((i) => i.decode().catch(() => {})),
        );
      });
      const m = await page.evaluate(() => ({
        innerWidth,
        outerWidth,
        dpr: devicePixelRatio,
        scale: visualViewport.scale,
        rootFont: getComputedStyle(document.documentElement).fontSize,
        scrollWidth: document.documentElement.scrollWidth,
      }));
      assert.equal(m.dpr, 2);
      assert.equal(m.innerWidth, 320);
      if (phase === 'after') assert.ok(m.scrollWidth <= m.innerWidth + 1, route);
      report.nativeZoom.push({ phase, route, ...m });
      if (['/', '/contact/', '/ru/contact/'].includes(route))
        await page.screenshot({
          path: `${evidence}/${phase}/native-zoom200-${route === '/' ? 'home' : route.includes('/ru/') ? 'contact-ru' : 'contact'}-640.png`,
        });
    }
  }
  await page.goto('chrome://settings/appearance');
  await page.evaluate(
    () => new Promise((resolve) => chrome.settingsPrivate.setDefaultZoom(1, resolve)),
  );
  await page.setViewport({ width: 390, height: 900, deviceScaleFactor: 1 });
  for (const system of ['light', 'dark']) {
    await page.emulateMediaFeatures([{ name: 'prefers-color-scheme', value: system }]);
    for (const choice of ['light', 'dark', 'system']) {
      await page.goto('http://127.0.0.1:4380/', { waitUntil: 'networkidle0' });
      await page.click(`[data-theme-option="${choice}"]`);
      const state = await page.evaluate(() => {
        const el = document.querySelector('header > div > p > span:nth-child(3) > span');
        const cs = getComputedStyle(el),
          bg = getComputedStyle(el.closest('header > div')).backgroundColor;
        const canvas = document.createElement('canvas');
        canvas.width = canvas.height = 1;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        const rgb = (color) => {
          ctx.clearRect(0, 0, 1, 1);
          ctx.fillStyle = color;
          ctx.fillRect(0, 0, 1, 1);
          return [...ctx.getImageData(0, 0, 1, 1).data].slice(0, 3);
        };
        const luminance = (values) =>
          values
            .map((v) => {
              v /= 255;
              return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
            })
            .reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0);
        const fg = rgb(cs.color),
          back = rgb(bg);
        const f = luminance(fg),
          a = luminance(back);
        return {
          theme: document.documentElement.dataset.theme ?? 'system',
          color: cs.color,
          background: bg,
          rgb: fg,
          backgroundRgb: back,
          opacity: cs.opacity,
          contrast: (Math.max(f, a) + 0.05) / (Math.min(f, a) + 0.05),
          font: cs.fontSize,
        };
      });
      assert.ok(state.contrast > 5);
      assert.equal(state.opacity, '1');
      report.themes.push({ system, choice, ...state });
    }
  }
  for (const theme of ['light', 'dark']) {
    await page.goto('http://127.0.0.1:4380/ru/contact/', { waitUntil: 'networkidle0' });
    await page.click(`[data-theme-option="${theme}"]`);
    await page.keyboard.press('Tab');
    await new Promise((r) => setTimeout(r, 350));
    const focus = await page.evaluate(() => {
      const e = document.activeElement,
        s = getComputedStyle(e),
        r = e.getBoundingClientRect();
      return {
        label: e.getAttribute('aria-label') ?? e.textContent,
        outline: s.outlineStyle,
        width: s.outlineWidth,
        color: s.outlineColor,
        visible: r.x >= 0 && r.right <= innerWidth,
      };
    });
    assert.ok(focus.visible);
    assert.notEqual(focus.outline, 'none');
    report.keyboard.push({ theme, focus });
    await page.focus('[data-menu-toggle]');
    await page.keyboard.press('Enter');
    assert.equal(
      await page.$eval('[data-menu-toggle]', (e) => e.getAttribute('aria-expanded')),
      'true',
    );
    await page.keyboard.press('Escape');
    assert.equal(
      await page.$eval('[data-menu-toggle]', (e) => e.getAttribute('aria-expanded')),
      'false',
    );
    await page.screenshot({ path: `${evidence}/after/keyboard-focus-${theme}-390.png` });
  }
  for (const locale of ['en', 'ru', 'de', 'fr']) {
    await page.setViewport({ width: 320, height: 900, deviceScaleFactor: 1 });
    await page.goto(
      'http://127.0.0.1:4380' + (locale === 'en' ? '' : '/' + locale) + '/contact/',
      { waitUntil: 'networkidle0' },
    );
    await page.addStyleTag({ content: 'html{font-size:200% !important}' });
    await page.$eval('label[for="enq-name"]', (e) =>
      e.append(' — Vorname und vollständiger Familienname für die Reiseplanung'),
    );
    await page.$eval('#enq-message', (e) => (e.value = 'short'));
    await page.click('[data-enquiry-form] button[type="submit"]');
    const result = await page.evaluate(() => ({
      width: innerWidth,
      scroll: document.documentElement.scrollWidth,
      errors: document.querySelectorAll('[aria-invalid="true"]').length,
      focus: document.activeElement.id,
    }));
    assert.ok(result.scroll <= result.width + 1, locale);
    assert.ok(result.errors >= 2);
    report.enlargedValidation.push({ locale, ...result });
    await page.screenshot({ path: `${evidence}/after/validation-text200-${locale}-320.png` });
  }
  writeFileSync(`${evidence}/interactive-results.json`, JSON.stringify(report, null, 2) + '\n');
  console.log(JSON.stringify(report, null, 2));
} finally {
  await b.close();
}

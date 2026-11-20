/** Browser regressions against a LOCAL fixture build; never send real enquiries.
 * PUBLIC_ENQUIRY_ENDPOINT=/mock-enquiry SITE_URL=http://127.0.0.1:4350 pnpm run build
 * pnpm run check:enquiry -- /path/to/dist [evidence-directory]
 * Uses Chrome and puppeteer-core already installed by the Lighthouse toolchain.
 */
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { extname, join, resolve } from 'node:path';

let require = createRequire(import.meta.url);
for (const name of ['@lhci/cli', '@lhci/utils', 'lighthouse']) {
  require = createRequire(require.resolve(`${name}/package.json`));
}
const { default: puppeteer } = await import(require.resolve('puppeteer-core'));
const dist = resolve(process.argv[2] ?? 'dist');
let activeDist = dist;
const evidence = process.argv[3] && resolve(process.argv[3]);
if (evidence) mkdirSync(evidence, { recursive: true });
const base = 'http://127.0.0.1:4350';
const results = {};
const posts = [];
let response = 'success';
const server = createServer(async (req, res) => {
  if (req.method === 'POST' && req.url === '/mock-enquiry') {
    let body = '';
    for await (const chunk of req) body += chunk;
    const fields = Object.fromEntries(new URLSearchParams(body));
    posts.push(fields);
    if (response === 'network') {
      req.socket.destroy();
      return;
    }
    const status = response === 'success' ? 303 : Number(response);
    setTimeout(() => {
      if (status === 303) {
        const target = new URL(fields._redirect);
        assert.equal(target.origin, base, 'mock redirect must stay local');
        res.writeHead(303, { Location: target.href });
        res.end();
      } else {
        res.writeHead(status, { 'Content-Type': 'text/html; charset=utf-8' });
        res.end(
          '<h1>Local mock error</h1><p>Use browser Back to retry. No message was delivered.</p>',
        );
      }
    }, 200);
    return;
  }
  let file = join(activeDist, decodeURIComponent(new URL(req.url, base).pathname));
  if (!file.startsWith(`${activeDist}/`)) {
    res.writeHead(400);
    res.end();
    return;
  }
  if (existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html');
  if (!existsSync(file)) {
    res.writeHead(404);
    res.end();
    return;
  }
  res.setHeader(
    'Content-Type',
    {
      '.html': 'text/html; charset=utf-8',
      '.js': 'text/javascript',
      '.css': 'text/css',
      '.svg': 'image/svg+xml',
      '.woff2': 'font/woff2',
    }[extname(file)] ?? 'application/octet-stream',
  );
  res.end(readFileSync(file));
});
await new Promise((resolve) => server.listen(4350, '127.0.0.1', resolve));
let browser;
try {
  browser = await puppeteer.launch({
    executablePath:
      process.env.CHROME_PATH ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    headless: true,
    ignoreDefaultArgs: ['--disable-back-forward-cache'],
    args: ['--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1'],
  });
  const page = await browser.newPage();
  await page.setViewport({ width: 390, height: 844 });
  await page.evaluateOnNewDocument(() => {
    window.enquiryTestPageShows = [];
    window.enquiryTestAttempts = 0;
    window.addEventListener('pageshow', (event) =>
      window.enquiryTestPageShows.push(event.persisted),
    );
    document.addEventListener('site:track', (event) => {
      if (event.detail.name === 'enquiry_submitted') window.enquiryTestAttempts++;
    });
  });
  const go = async (path = '/contact/?tour=aksuu-traverse') => {
    await page.goto(base + path, { waitUntil: 'networkidle0' });
    await page.waitForSelector('[data-enquiry-form]');
    assert.equal(
      await page.$eval('form', (form) => form.action),
      `${base}/mock-enquiry`,
      'refuse a non-mock endpoint',
    );
  };
  const input = async (selector, value) => {
    await page.$eval(selector, (control) => {
      control.value = '';
    });
    if (value) await page.type(selector, value);
    else
      await page.$eval(selector, (control) =>
        control.dispatchEvent(new Event('input', { bubbles: true })),
      );
  };
  const fill = async () => {
    await input('#enq-name', '李');
    await input('#enq-email', 'local-test@example.invalid');
    await input('#enq-travellers', '2');
    await page.$eval('[data-started-at]', (control) => {
      control.value = String(Date.now() - 5000);
    });
  };
  const back = async () => {
    await page.goBack({ waitUntil: 'domcontentloaded', timeout: 2500 }).catch((error) => {
      if (error.name !== 'TimeoutError') throw error;
    });
    await page.waitForSelector('[data-enquiry-form]');
    assert.equal(await page.$eval('[data-submit]', (button) => button.disabled), false);
    assert.equal(await page.$eval('#enq-name', (control) => control.value), '李');
    assert.equal(
      await page.$eval('#enq-email', (control) => control.value),
      'local-test@example.invalid',
    );
  };

  await go();
  assert.equal(await page.$eval('form', (form) => form.noValidate), false);
  assert.equal(await page.$eval('#enq-tour', (control) => control.value), 'aksuu-traverse');
  assert.deepEqual(
    await page.$$eval('[name="channel"]', (controls) => controls.map((c) => c.value)),
    ['email'],
  );
  await page.click('[data-submit]');
  assert.equal(posts.length, 0);
  assert.equal(await page.evaluate(() => document.activeElement.id), 'enq-name');
  assert.equal(
    await page.$eval('#enq-email', (control) => control.getAttribute('aria-invalid')),
    'true',
  );
  results.requiredAndFocus = true;

  await fill();
  await input('#enq-name', '   ');
  await page.click('[data-submit]');
  assert.equal(await page.$eval('#enq-name', (control) => control.validity.valid), false);
  assert.equal(posts.length, 0);
  await input('#enq-name', '李');
  for (const value of ['', '0', '31', '-1', '1.5']) {
    await input('#enq-travellers', value);
    await page.click('[data-submit]');
    assert.equal(posts.length, 0, `invalid travellers ${value} cannot post`);
    assert.equal(
      await page.$eval('#enq-travellers', (control) => control.getAttribute('aria-invalid')),
      'true',
    );
    assert.equal(await page.evaluate(() => document.activeElement.id), 'enq-travellers');
  }
  for (const value of ['1', '30']) {
    await input('#enq-travellers', value);
    assert.equal(
      await page.$eval('#enq-travellers', (control) => control.validity.valid),
      true,
    );
  }
  await input('#enq-email', 'invalid');
  await page.click('[data-submit]');
  assert.equal(posts.length, 0);
  assert.match(
    await page.$eval('#enq-email', (c) => c.getAttribute('aria-describedby')),
    /enq-email-hint.*err-email/,
  );
  await input('#enq-email', 'local-test@example.invalid');
  assert.equal(
    await page.$eval('#enq-email', (c) => c.getAttribute('aria-describedby')),
    'enq-email-hint',
  );
  assert.equal(await page.$eval('#enq-email', (c) => c.getAttribute('aria-invalid')), null);
  await input('#enq-message', 'short');
  await page.click('[data-submit]');
  assert.equal(posts.length, 0);
  assert.match(
    await page.$eval('#enq-message', (c) => c.getAttribute('aria-describedby')),
    /enq-message-hint.*err-message/,
  );
  await input('#enq-message', 'A local test message only.');
  assert.equal(
    await page.$eval('#enq-message', (c) => c.getAttribute('aria-describedby')),
    'enq-message-hint',
  );
  results.constraintsAndHints = true;

  await page.$eval('[data-started-at]', (control) => {
    control.value = String(Date.now());
  });
  await page.click('[data-submit]');
  const timing = await page.$eval('[data-error-summary]', (el) => el.textContent);
  await page.$eval('#enq-email', (control) => {
    control.value = 'invalid';
  });
  await page.click('[data-submit]');
  const validation = await page.$eval('[data-error-summary]', (el) => el.textContent);
  assert.notEqual(validation, timing);
  assert.equal(await page.evaluate(() => document.activeElement.id), 'enq-email');
  results.summaryReset = { timing, validation };
  await fill();

  for (const mode of ['success', '400', '503', 'network']) {
    response = mode;
    const previous = posts.length;
    const previousAttempts = await page.evaluate(() => window.enquiryTestAttempts);
    const navigation = page
      .waitForNavigation({ waitUntil: 'domcontentloaded', timeout: 10000 })
      .catch((error) => {
        if (mode !== 'network') throw error;
      });
    // A second submit event must also be ignored, not just a second button click.
    await page.evaluate(() => {
      const form = document.querySelector('form');
      form.requestSubmit();
      form.requestSubmit();
    });
    await navigation;
    if (mode !== 'network') assert.equal(posts.length, previous + 1, `${mode}: one POST only`);
    else results.networkTransportAttempts = posts.length - previous;
    if (mode === 'success') {
      assert.ok(page.url().endsWith('/contact/thank-you/'));
      assert.match(await page.$eval('main', (main) => main.textContent), /does not confirm/);
    }
    await back();
    assert.equal(
      await page.evaluate(() => window.enquiryTestAttempts),
      previousAttempts + 1,
      'one frontend submission, including double-click/Enter',
    );
    results[`back-${mode}`] = await page.evaluate(() => ({
      pageshow: window.enquiryTestPageShows,
      label: document.querySelector('[data-submit]').textContent.trim(),
    }));
    await page.$eval('[data-started-at]', (control) => {
      control.value = String(Date.now() - 5000);
    });
  }
  assert.equal(posts[0].channel, 'email');
  assert.equal(posts[0].tour, 'aksuu-traverse');
  assert.equal(posts[0].travellers, '2');
  assert.equal(posts[0].source_page, '/contact/');
  results.nativePosts = posts.length;

  // The explicit BFCache event is a regression guard even on browsers that evict this page.
  await page.$eval('[data-submit]', (button) => {
    button.disabled = true;
    button.textContent = 'Sending…';
  });
  await page.evaluate(() =>
    window.dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true })),
  );
  assert.equal(await page.$eval('[data-submit]', (button) => button.disabled), false);
  results.explicitBfCacheRestore = true;

  await go(
    '/contact/?tour=aksuu-traverse&email=private@example.invalid&message=private#private',
  );
  for (const locale of ['ru', 'de', 'fr', 'en']) {
    const selector = `header a[data-track-to="${locale}"]`;
    const href = await page.$eval(selector, (a) => a.getAttribute('href'));
    const expected =
      locale === 'ru' ? (process.env.ENQUIRY_RU_TOUR ?? 'aksuu-traverse') : 'aksuu-traverse';
    assert.equal(new URL(href, base).searchParams.get('tour'), expected);
    assert.ok(
      [...new URL(href, base).searchParams.keys()].every((key) =>
        ['tour', 'context'].includes(key),
      ),
    );
    assert.equal(new URL(href, base).hash, '');
    await page.goto(new URL(href, base).href, { waitUntil: 'networkidle0' });
    assert.equal(await page.$eval('#enq-tour', (control) => control.value), expected);
  }
  await go('/contact/?tour=not-a-real-tour&name=private');
  assert.equal(await page.$eval('#enq-tour', (control) => control.value), '');
  assert.ok(
    (
      await page.$$eval('a[data-track="language_switched"]', (links) =>
        links.map((a) => a.href),
      )
    ).every((url) => !url.includes('?')),
  );
  await page.select('#enq-tour', 'aksuu-traverse');
  await page.waitForFunction(
    (ru) =>
      [...document.querySelectorAll('a[data-track="language_switched"]')].every(
        (link) =>
          new URL(link.href).searchParams.get('tour') ===
          (link.dataset.trackTo === 'ru' ? ru : 'aksuu-traverse'),
      ),
    {},
    process.env.ENQUIRY_RU_TOUR ?? 'aksuu-traverse',
  );
  results.languageContext = true;
  assert.equal(
    await page.evaluate(() =>
      JSON.stringify({ local: { ...localStorage }, session: { ...sessionStorage } }).includes(
        'private',
      ),
    ),
    false,
  );

  await page.focus('#enq-tour');
  const order = [];
  for (let i = 0; i < 7; i++) {
    await page.keyboard.press('Tab');
    order.push(
      await page.evaluate(() => document.activeElement.id || document.activeElement.tagName),
    );
  }
  assert.deepEqual(order.slice(0, 6), [
    'enq-when',
    'enq-travellers',
    'enq-name',
    'enq-email',
    'enq-country',
    'enq-message',
  ]);
  results.keyboardOrder = order;
  for (const width of [320, 390, 1440]) {
    await page.setViewport({ width, height: 900 });
    assert.equal(
      await page.$eval('form', (form) => form.scrollWidth <= form.clientWidth + 1),
      true,
      `form reflow ${width}`,
    );
    if (evidence)
      await page.screenshot({ path: join(evidence, `contact-${width}.png`), fullPage: true });
  }
  results.formReflow = true;
  // Check accessibility of the changed form; unrelated page-wide audit issues stay separate.
  const projectRequire = createRequire(import.meta.url);
  await page.addScriptTag({ path: projectRequire.resolve('axe-core/axe.min.js') });
  const axe = await page.evaluate(async () => window.axe.run(document.querySelector('form')));
  results.formAxe = axe.violations.map(({ id, impact, nodes }) => ({
    id,
    impact,
    count: nodes.length,
  }));
  assert.deepEqual(results.formAxe, []);

  await page.setJavaScriptEnabled(false);
  await go();
  assert.equal(await page.$eval('form', (form) => form.noValidate), false);
  assert.ok(await page.$eval('noscript', (el) => el.textContent.includes('manually')));
  await fill();
  await page.select('#enq-tour', 'aksuu-traverse');
  await input('#enq-travellers', '1.5');
  const previous = posts.length;
  await page.click('[data-submit]');
  assert.equal(posts.length, previous);
  await input('#enq-travellers', '1');
  // No-JS visitors send an empty timestamp; an external handler must allow this.
  await page.$eval('[data-started-at]', (control) => {
    control.value = '';
  });
  response = 'success';
  await Promise.all([
    page.waitForNavigation({ waitUntil: 'domcontentloaded' }),
    page.click('[data-submit]'),
  ]);
  assert.equal(posts.length, previous + 1);
  assert.equal(posts.at(-1).started_at, '');
  assert.equal(posts.at(-1).tour, 'aksuu-traverse');
  results.noJavaScript = true;

  await page.setJavaScriptEnabled(true);
  for (const [state, directory] of Object.entries({
    unavailable: process.env.ENQUIRY_UNAVAILABLE_DIST,
    direct: process.env.ENQUIRY_DIRECT_DIST,
  })) {
    if (!directory) continue;
    activeDist = resolve(directory);
    for (const locale of ['en', 'ru', 'de', 'fr']) {
      await page.goto(`${base}${locale === 'en' ? '' : `/${locale}`}/contact/`, {
        waitUntil: 'networkidle0',
      });
      assert.equal(await page.$('form[data-enquiry-form]'), null);
      const methods = await page.$$eval('main a', (links) =>
        links
          .map((a) => a.href)
          .filter((href) => /^(mailto:|tel:|https:\/\/(wa\.me|t\.me)\/)/.test(href)),
      );
      if (state === 'unavailable') {
        assert.deepEqual(methods, []);
        assert.equal(
          await page.$('main aside'),
          null,
          'no response promise without contact methods',
        );
      } else {
        for (const prefix of [
          'mailto:contact-test@example.invalid',
          'tel:+12025550123',
          'https://wa.me/12025550123',
          'https://t.me/local_test_fixture',
        ]) {
          assert.ok(
            methods.some((href) => href.startsWith(prefix)),
            `${locale}: ${prefix}`,
          );
        }
      }
      if (evidence && locale === 'en') {
        await page.setViewport({ width: 390, height: 844 });
        await page.screenshot({ path: join(evidence, `${state}-390.png`), fullPage: true });
      }
    }
    results[`contactState-${state}`] = '4 locales, fixture contacts only';
  }
  console.log(JSON.stringify(results, null, 2));
} finally {
  if (evidence)
    writeFileSync(join(evidence, 'browser-results.json'), JSON.stringify(results, null, 2));
  await browser?.close();
  server.close();
}

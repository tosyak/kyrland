import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { readFileSync, existsSync, statSync, writeFileSync } from 'node:fs';
import { join, extname } from 'node:path';
let require = createRequire(import.meta.url);
for (const name of ['@lhci/cli', '@lhci/utils', 'lighthouse'])
  require = createRequire(require.resolve(`${name}/package.json`));
const { default: puppeteer } = await import(require.resolve('puppeteer-core'));
const root =
  JSON.parse(readFileSync(new URL('./workspaces.json', import.meta.url))).base + '/before/dist';
const server = createServer((req, res) => {
  let file = join(root, new URL(req.url, 'http://localhost').pathname);
  if (existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html');
  if (!existsSync(file)) {
    res.writeHead(404);
    res.end();
    return;
  }
  res.setHeader(
    'Content-Type',
    { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' }[extname(file)] ||
      'application/octet-stream',
  );
  res.end(readFileSync(file));
});
await new Promise((resolve) => server.listen(4350, '127.0.0.1', resolve));
const browser = await puppeteer.launch({
  executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  headless: true,
});
const page = await browser.newPage();
const result = {};
let status = 503;
await page.setRequestInterception(true);
page.on('request', (req) => {
  if (req.method() === 'POST')
    req.respond({ status, contentType: 'text/html', body: '<h1>Local mock only</h1>' });
  else if (new URL(req.url()).hostname === '127.0.0.1') req.continue();
  else req.abort();
});
const go = () =>
  page.goto('http://127.0.0.1:4350/contact/?tour=aksuu-traverse', {
    waitUntil: 'networkidle0',
  });
const fill = async () => {
  await page.type('#enq-name', 'Local test');
  await page.type('#enq-email', 'test@example.invalid');
  await page.$eval('[data-started-at]', (e) => (e.value = String(Date.now() - 5000)));
};
try {
  await go();
  result.languageLink = await page.$eval('header a[hreflang="ru"]', (e) =>
    e.getAttribute('href'),
  );
  result.replyFields = await page.$$eval('input', (es) =>
    es.map((e) => ({ name: e.name, value: e.name === 'channel' ? e.value : undefined })),
  );
  await fill();
  await page.$eval('#enq-travellers', (e) => (e.value = '0'));
  await page.evaluate(() =>
    document.addEventListener('submit', (e) => {
      window.wouldSubmit = !e.defaultPrevented;
      e.preventDefault();
    }),
  );
  await page.click('[data-submit]');
  result.zeroTravellers = await page.evaluate(() => ({
    wouldSubmit: window.wouldSubmit,
    invalid: document.querySelector('#enq-travellers').getAttribute('aria-invalid'),
  }));
  await go();
  await fill();
  await page.$eval('[data-started-at]', (e) => (e.value = String(Date.now())));
  await page.click('[data-submit]');
  result.fastSummary = await page.$eval('[data-error-summary]', (e) => e.textContent);
  await page.$eval('#enq-email', (e) => (e.value = 'invalid'));
  await page.click('[data-submit]');
  result.staleSummary = await page.$eval('[data-error-summary]', (e) => e.textContent);
  await page.$eval('#enq-message', (e) => (e.value = 'short'));
  await page.click('[data-submit]');
  await page.type('#enq-message', ' fixed');
  result.describedByAfterClear = await page.$eval('#enq-message', (e) =>
    e.getAttribute('aria-describedby'),
  );
  for (status of [200, 503]) {
    await go();
    await fill();
    await Promise.all([page.waitForNavigation(), page.click('[data-submit]')]);
    await page.goBack({ waitUntil: 'domcontentloaded', timeout: 2500 }).catch(() => {});
    await page.waitForSelector('[data-submit]');
    result['backAfter' + status] = await page.$eval('[data-submit]', (e) => ({
      disabled: e.disabled,
      text: e.textContent,
    }));
  }
} finally {
  writeFileSync(
    new URL('./before-browser.json', import.meta.url),
    JSON.stringify(result, null, 2),
  );
  await browser.close();
  server.close();
}

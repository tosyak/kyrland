import { createRequire } from 'node:module';
let req = createRequire(import.meta.url);
for (const n of ['@lhci/cli', '@lhci/utils', 'lighthouse'])
  req = createRequire(req.resolve(n + '/package.json'));
const { default: p } = await import(req.resolve('puppeteer-core'));
const b = await p.launch({
  executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  headless: true,
});
try {
  const page = await b.newPage();
  for (const phase of ['before', 'after'])
    for (const theme of ['light', 'dark'])
      for (const width of [390, 1440]) {
        await page.setViewport({ width, height: 900, deviceScaleFactor: 1 });
        await page.emulateMediaFeatures([{ name: 'prefers-color-scheme', value: theme }]);
        for (const [route, id, name] of [
          ['/', '#categories-heading', 'activity-cards'],
          ['/about/', '#team', 'team-profiles'],
        ]) {
          await page.goto(`http://127.0.0.1:${phase === 'before' ? 4381 : 4380}${route}`, {
            waitUntil: 'networkidle0',
          });
          await page.evaluate(async () => {
            await document.fonts.ready;
            for (const img of document.images) img.loading = 'eager';
            await Promise.all([...document.images].map((i) => i.decode().catch(() => {})));
          });
          await page.$eval(id, (e) => {
            e.scrollIntoView({ block: 'start', behavior: 'instant' });
            window.scrollBy({
              top: -(document.querySelector('header').getBoundingClientRect().height + 16),
              behavior: 'instant',
            });
          });
          await page.screenshot({
            path: `audit-evidence/remediation-stage5/${phase}/${name}-${width}-${theme}.png`,
          });
        }
      }
  console.log('Section screenshots captured after instant scrolling and image decoding.');
} finally {
  await b.close();
}

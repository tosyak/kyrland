import { createRequire } from 'node:module';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { writeFileSync } from 'node:fs';
let req = createRequire(import.meta.url);
for (const n of ['@lhci/cli', '@lhci/utils', 'lighthouse'])
  req = createRequire(req.resolve(n + '/package.json'));
const { default: p } = await import(req.resolve('puppeteer-core'));
const b = await p.launch({
  executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  headless: true,
  args: ['--remote-debugging-port=9225'],
});
try {
  const r = await promisify(execFile)(
    process.execPath,
    ['scripts/check-a11y.mjs', 'http://127.0.0.1:4380', '--json'],
    { env: { ...process.env, CDP_PORT: '9225' }, maxBuffer: 10 * 1024 * 1024 },
  );
  writeFileSync('audit-evidence/remediation-stage5/a11y.json', r.stdout);
  writeFileSync('audit-evidence/remediation-stage5/a11y-stderr.log', r.stderr);
  console.log('a11y passed');
} catch (e) {
  writeFileSync('audit-evidence/remediation-stage5/a11y.json', e.stdout ?? '');
  writeFileSync('audit-evidence/remediation-stage5/a11y-stderr.log', e.stderr ?? '');
  process.exitCode = 1;
} finally {
  await b.close();
}

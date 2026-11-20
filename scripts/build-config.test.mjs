import assert from 'node:assert/strict';
import { test } from 'node:test';
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { resolveBuildEnvironment } from '../src/lib/build-environment.mjs';
import redirects from '../src/integrations/redirects.mjs';

// Synthetic test addresses only. No requests or deployment to these hosts.
const production = 'https://production--kyrgyzland-build-test.netlify.app';
const preview = 'https://deploy-preview-42--kyrgyzland-build-test.netlify.app';

test('production requires SITE_URL and never infers it from hosting defaults', () => {
  assert.throws(
    () =>
      resolveBuildEnvironment({
        CONTEXT: 'production',
        URL: production,
        DEPLOY_URL: production,
      }),
    /SITE_URL \(CONTEXT=production\)/,
  );
  assert.deepEqual(
    resolveBuildEnvironment({ CONTEXT: 'production', SITE_URL: `${production}/` }),
    {
      site: production,
      preview: false,
    },
  );
});

for (const value of [
  '',
  '$DEPLOY_PRIME_URL',
  '/relative',
  'https:example.com',
  'http://public.netlify.app',
  'https://example.com',
  'https://sub.example.org',
  'https://ci.invalid',
  'https://app.test',
  'https://localhost',
  'https://localhost.',
  'https://127.0.0.1',
  'https://[::1]',
  'https://your-domain.com',
  `${production}/page`,
  `${production}?x=1`,
  `${production}#x`,
  'https://user:secret@public.netlify.app',
  `${production}\\path`,
]) {
  test(`reject invalid/placeholder production origin: ${value.replace('user:secret@', '[credentials]@')}`, () => {
    assert.throws(
      () => resolveBuildEnvironment({ CONTEXT: 'production', SITE_URL: value }),
      /SITE_URL/,
    );
  });
}

for (const context of ['deploy-preview', 'branch-deploy']) {
  test(`${context} selects the deployment origin and ignores inherited production SITE_URL`, () => {
    const env = { CONTEXT: context, SITE_URL: production, URL: production };
    assert.deepEqual(
      resolveBuildEnvironment({ ...env, DEPLOY_PRIME_URL: preview, DEPLOY_URL: production }),
      {
        site: preview,
        preview: true,
      },
    );
    assert.equal(resolveBuildEnvironment({ ...env, DEPLOY_URL: preview }).site, preview);
    assert.throws(() => resolveBuildEnvironment(env), /DEPLOY_URL/);
    assert.throws(
      () =>
        resolveBuildEnvironment({
          ...env,
          DEPLOY_PRIME_URL: '$DEPLOY_PRIME_URL',
          DEPLOY_URL: preview,
        }),
      /DEPLOY_PRIME_URL/,
    );
  });
}

test('local and CI builds do not mistake NODE_ENV for Netlify CONTEXT', () => {
  assert.deepEqual(resolveBuildEnvironment({ NODE_ENV: 'production' }), {
    site: 'http://localhost:4321',
    preview: false,
  });
  assert.equal(
    resolveBuildEnvironment({ CI: 'true', SITE_URL: 'https://ci.invalid' }).site,
    'https://ci.invalid',
  );
  assert.equal(
    resolveBuildEnvironment({ CONTEXT: 'dev', SITE_URL: 'http://localhost:5000/' }).site,
    'http://localhost:5000',
  );
  assert.throws(() => resolveBuildEnvironment({ SITE_URL: '$DEPLOY_PRIME_URL' }), /SITE_URL/);
  assert.throws(() => resolveBuildEnvironment({ CONTEXT: 'prodution' }), /CONTEXT/);
  assert.throws(() => resolveBuildEnvironment({ NETLIFY: 'true' }), /CONTEXT/);
});

test('headers/redirects use the real Unicode path and isolate preview policy without losing CSP', (t) => {
  const out = mkdtempSync(join(tmpdir(), 'сборка с пробелом #%-'));
  t.after(() => rmSync(out, { recursive: true, force: true }));
  const script = 'document.documentElement.dataset.test = "ok";';
  const html = `<meta name="robots" content="noindex"><script>${script}</script>`;
  writeFileSync(join(out, 'index.html'), html);
  const run = (preview) => {
    redirects({ preview }).hooks['astro:build:done']({
      dir: pathToFileURL(`${out}/`),
      logger: { info() {} },
    });
    return readFileSync(join(out, '_headers'), 'utf8');
  };
  const previewHeaders = run(true);
  const rules = readFileSync(join(out, '_redirects'), 'utf8');
  const productionHeaders = run(false);
  assert.match(previewHeaders, /\/\*[\s\S]*?\n {2}X-Robots-Tag: noindex, nofollow\n/);
  assert.doesNotMatch(productionHeaders, /X-Robots-Tag/i);
  assert.equal(
    previewHeaders.replace('  X-Robots-Tag: noindex, nofollow\n', ''),
    productionHeaders,
  );
  assert.ok(
    productionHeaders.includes(
      `'sha256-${createHash('sha256').update(script).digest('base64')}'`,
    ),
  );
  for (const header of [
    'Content-Security-Policy',
    'Strict-Transport-Security',
    'X-Frame-Options',
    'X-Content-Type-Options',
    'Permissions-Policy',
    'Cache-Control',
  ]) {
    assert.ok(productionHeaders.includes(`${header}:`), header);
  }
  assert.equal(readFileSync(join(out, 'index.html'), 'utf8'), html);
  assert.equal(readFileSync(join(out, '_redirects'), 'utf8'), rules);
});

test('redirect checker validates destination fragments, not just HTTP 200', (t) => {
  const root = mkdtempSync(join(tmpdir(), 'redirect-fragments-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  mkdirSync(join(root, 'docs'));
  mkdirSync(join(root, 'dist/about'), { recursive: true });
  writeFileSync(
    join(root, 'docs/redirects.csv'),
    'old,new,locale,status\n/old,/about/#mikhail,en,301\n',
  );
  writeFileSync(join(root, 'dist/_redirects'), '/old /about/#mikhail 301\n');
  const check = () =>
    spawnSync(process.execPath, [resolve('scripts/check-redirects.mjs'), 'dist', '--json'], {
      cwd: root,
      encoding: 'utf8',
    });
  writeFileSync(join(root, 'dist/about/index.html'), '<h1 id="mikhail">Profile</h1>');
  let result = check();
  assert.equal(result.status, 0, result.stdout + result.stderr);
  writeFileSync(join(root, 'dist/about/index.html'), '<h1>Profile</h1>');
  result = check();
  assert.equal(result.status, 1, result.stdout + result.stderr);
  assert.match(result.stdout, /missing anchor #mikhail/);
});

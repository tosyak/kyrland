/** Full local simulations, sequential because Astro's dependency cache is shared. No deploys. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  cpSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { spawn } from 'node:child_process';

const root = process.cwd();
const evidence = process.env.BUILD_TEST_LOG_DIR && resolve(process.env.BUILD_TEST_LOG_DIR);
if (evidence) mkdirSync(evidence, { recursive: true });

function run(cwd, args, env) {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, args, {
      cwd,
      env,
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    let output = '';
    child.stdout.on('data', (chunk) => {
      output += chunk;
    });
    child.stderr.on('data', (chunk) => {
      output += chunk;
    });
    child.on('error', reject);
    child.on('close', (code) => resolve({ code, output }));
  });
}

function files(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    return entry.isDirectory() ? files(path) : [path];
  });
}

function verify(dist, origin, preview) {
  const headers = readFileSync(join(dist, '_headers'), 'utf8');
  assert.equal(/X-Robots-Tag: noindex, nofollow/.test(headers), preview);
  assert.match(headers, /Content-Security-Policy: .*sha256-/);
  const indexing = [];
  const counts = { canonical: 0, hreflang: 0, openGraph: 0, sitemap: 0 };
  const check = (value, kind) => {
    assert.equal(new URL(value).origin, origin, `${kind}: ${value}`);
    counts[kind]++;
  };
  for (const path of files(dist)) {
    const text = /\.(html|xml)$/.test(path) ? readFileSync(path, 'utf8') : '';
    if (path.endsWith('.html')) {
      for (const match of text.matchAll(/<link\b[^>]*>/g)) {
        const tag = match[0];
        const value = tag.match(/href="([^"]+)"/)?.[1];
        if (/rel="canonical"/.test(tag)) check(value, 'canonical');
        if (/hreflang=/.test(tag)) check(value, 'hreflang');
      }
      for (const match of text.matchAll(/<meta\b[^>]*property="og:(?:url|image)"[^>]*>/g)) {
        check(match[0].match(/content="([^"]+)"/)?.[1], 'openGraph');
      }
      indexing.push([
        path.slice(dist.length),
        text.match(/<meta[^>]*name="robots"[^>]*>/)?.[0] ?? '',
      ]);
    } else if (path.endsWith('.xml')) {
      for (const match of text.matchAll(/<(?:image:)?loc>([^<]+)<\//g))
        check(match[1], 'sitemap');
      for (const match of text.matchAll(/<xhtml:link[^>]*href="([^"]+)"/g))
        check(match[1], 'sitemap');
    }
  }
  for (const [kind, count] of Object.entries(counts))
    assert.ok(count > 0, `${kind} was checked`);
  assert.ok(
    indexing.some(([, meta]) => meta.includes('noindex')),
    'page-specific noindex survives',
  );
  assert.ok(
    readFileSync(join(dist, 'robots.txt'), 'utf8').includes(`${origin}/sitemap-index.xml`),
  );
  return {
    headers: headers.replace('  X-Robots-Tag: noindex, nofollow\n', ''),
    indexing,
    counts,
    redirects: readFileSync(join(dist, '_redirects'), 'utf8'),
  };
}

test('complete builds in production, deploy-preview, branch-deploy and local CI contexts', async (t) => {
  const temp = mkdtempSync(join(tmpdir(), 'kyrgyzland-contexts-'));
  t.after(() => rmSync(temp, { recursive: true, force: true }));
  const env = { ...process.env };
  for (const key of Object.keys(env)) {
    if (/^(SITE_URL|CONTEXT|NETLIFY|DEPLOY_.*|URL|SKIP_AUDIT|PUBLIC_.*)$/.test(key))
      delete env[key];
  }
  // No business configuration: these hosts are only strings in local output.
  const production = 'https://production--kyrgyzland-build-test.netlify.app';
  const cases = [
    {
      name: 'production',
      directory: 'normal',
      site: production,
      env: { CONTEXT: 'production', SITE_URL: production },
    },
    {
      name: 'deploy-preview',
      directory: 'проект с пробелами',
      site: 'https://deploy-preview-42--kyrgyzland-build-test.netlify.app',
      env: {
        CONTEXT: 'deploy-preview',
        SITE_URL: production,
        DEPLOY_PRIME_URL: 'https://deploy-preview-42--kyrgyzland-build-test.netlify.app',
        DEPLOY_URL: 'https://unique--kyrgyzland-build-test.netlify.app',
      },
    },
    {
      name: 'branch-deploy',
      directory: 'branch',
      site: 'https://branch--kyrgyzland-build-test.netlify.app',
      env: {
        CONTEXT: 'branch-deploy',
        SITE_URL: production,
        DEPLOY_URL: 'https://branch--kyrgyzland-build-test.netlify.app',
      },
    },
    {
      name: 'ci',
      directory: 'ci',
      site: 'https://ci.invalid',
      env: { CI: 'true', SITE_URL: 'https://ci.invalid' },
    },
  ];
  let baseline;
  for (const item of cases) {
    const cwd = join(temp, item.directory);
    mkdirSync(cwd);
    for (const input of [
      'src',
      'public',
      'docs',
      'scripts',
      'astro.config.mjs',
      'tsconfig.json',
      'package.json',
    ])
      cpSync(join(root, input), join(cwd, input), { recursive: true });
    symlinkSync(join(root, 'node_modules'), join(cwd, 'node_modules'), 'junction');
    const build = await run(cwd, ['node_modules/astro/astro.js', 'build'], {
      ...env,
      ...item.env,
    });
    if (evidence) writeFileSync(join(evidence, `after-${item.name}-build.log`), build.output);
    assert.equal(build.code, 0, `${item.name}:\n${build.output.slice(-12000)}`);
    assert.match(build.output, /no errors|0 error/);
    const artifacts = verify(join(cwd, 'dist'), item.site, /preview|branch/.test(item.name));
    if (baseline) {
      assert.equal(
        artifacts.headers,
        baseline.headers,
        'existing security/cache headers unchanged across contexts',
      );
      assert.equal(artifacts.redirects, baseline.redirects);
      assert.deepEqual(artifacts.indexing, baseline.indexing, 'page indexing policy unchanged');
    } else baseline = artifacts;
    const redirects = await run(cwd, ['scripts/check-redirects.mjs'], env);
    if (evidence)
      writeFileSync(join(evidence, `after-${item.name}-redirects.log`), redirects.output);
    assert.equal(redirects.code, 0, redirects.output);
    t.diagnostic(
      `${item.name} (${item.directory}): ${JSON.stringify(artifacts.counts)}; ${redirects.output.trim()}`,
    );
  }
  // Exercise Astro's entry point too, so invalid production config cannot silently fall back.
  for (const value of ['', 'https://example.com', '$DEPLOY_PRIME_URL']) {
    const result = await run(join(temp, 'normal'), ['node_modules/astro/astro.js', 'build'], {
      ...env,
      CONTEXT: 'production',
      SITE_URL: value,
    });
    assert.notEqual(result.code, 0);
    assert.match(result.output, /\[build-environment\] SITE_URL \(CONTEXT=production\)/);
    if (evidence)
      writeFileSync(
        join(
          evidence,
          `after-production-reject-${value ? (value.startsWith('$') ? 'literal' : 'placeholder') : 'missing'}.log`,
        ),
        result.output,
      );
  }
});

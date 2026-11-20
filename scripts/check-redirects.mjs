/**
 * Every row in docs/redirects.csv must reach a 200 in exactly one hop.
 *
 * "Exactly one hop" is the part that matters. A chain — old URL to another old
 * URL to the new one — loses a slice of link equity at each step, is slower for
 * the reader, and is the normal outcome of writing redirects by hand over time.
 * Google also gives up following after a handful. So this asserts the count, not
 * just the destination.
 *
 * It serves `dist/` itself rather than relying on `astro preview`, because
 * preview knows nothing about `_redirects` — that file is interpreted by the
 * host. This server implements the same rules the host will: exact-match
 * redirect first, then the file, then directory-shaped URLs, then 404. If the
 * emulation and the host ever disagree the test is worthless, so keep it dumb
 * and keep the rules exact-match only.
 *
 *   node scripts/check-redirects.mjs [dist]
 */
import { createServer } from 'node:http';
import { readFileSync, existsSync, statSync } from 'node:fs';
import { join, extname } from 'node:path';

const DIST = process.argv[2] && !process.argv[2].startsWith('--') ? process.argv[2] : 'dist';
const asJson = process.argv.includes('--json');

if (!existsSync(join(DIST, '_redirects'))) {
  console.error(`check-redirects: no ${DIST}/_redirects — run a build first.`);
  process.exit(1);
}

/* ------------------------------------------------------------ the rules */

const rules = new Map();
for (const line of readFileSync(join(DIST, '_redirects'), 'utf8').split('\n')) {
  const trimmed = line.trim();
  if (!trimmed || trimmed.startsWith('#')) continue;
  const [from, to, status] = trimmed.split(/\s+/);
  if (from.includes('*') || from.includes(':')) {
    console.error(
      `check-redirects: wildcard rule "${from}" — this checker only models exact matches.`,
    );
    process.exit(1);
  }
  rules.set(from, { to, status: Number(status) || 301 });
}

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.json': 'application/json',
  '.xml': 'application/xml',
  '.txt': 'text/plain; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.avif': 'image/avif',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.vtt': 'text/vtt',
  '.ico': 'image/x-icon',
};

const server = createServer((req, res) => {
  const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);

  const rule = rules.get(path);
  if (rule) {
    res.writeHead(rule.status, { Location: rule.to });
    res.end();
    return;
  }

  const candidates = [join(DIST, path)];
  if (path.endsWith('/')) candidates.push(join(DIST, path, 'index.html'));
  else candidates.push(join(DIST, `${path}.html`), join(DIST, path, 'index.html'));

  for (const file of candidates) {
    if (existsSync(file) && statSync(file).isFile()) {
      res.writeHead(200, { 'Content-Type': MIME[extname(file)] ?? 'application/octet-stream' });
      res.end(readFileSync(file));
      return;
    }
  }

  /* Directory-shaped URLs: the host adds the trailing slash. */
  if (!path.endsWith('/') && existsSync(join(DIST, path, 'index.html'))) {
    res.writeHead(301, { Location: `${path}/` });
    res.end();
    return;
  }

  res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
  res.end(readFileSync(join(DIST, '404.html')));
});

/* -------------------------------------------------------------- the test */

const csv = readFileSync(join('docs', 'redirects.csv'), 'utf8').split(/\r?\n/).slice(1);
const rows = [];
for (const line of csv) {
  if (!line.trim()) continue;
  const oldUrl = line.slice(0, line.indexOf(','));
  const rest = line.slice(line.indexOf(',') + 1);
  const newUrl = rest.slice(0, rest.indexOf(','));
  if (oldUrl && newUrl) rows.push({ oldUrl, newUrl });
}

// Generated language-fallback redirects also need a real, single-hop target.
const csvSources = new Set(rows.map((row) => row.oldUrl));
for (const [oldUrl, rule] of rules) {
  if (!csvSources.has(oldUrl)) rows.push({ oldUrl, newUrl: rule.to });
}

await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const port = server.address().port;
const base = `http://127.0.0.1:${port}`;

const failures = [];
let checked = 0;

for (const { oldUrl, newUrl } of rows) {
  // CSV destinations may now have an explicit translation/fallback alias.
  // The old source itself must still reach the final equivalent in one hop.
  let expected = newUrl;
  for (let i = 0; i < 6 && rules.has(expected); i++) expected = rules.get(expected).to;
  let url = oldUrl;
  let hops = 0;
  let status = 0;
  const chain = [];
  let body = '';
  /* Follow manually so the hop count is observed rather than assumed. */
  for (let i = 0; i < 6; i++) {
    const r = await fetch(base + url, { redirect: 'manual' });
    status = r.status;
    if (status >= 300 && status < 400) {
      const location = r.headers.get('location');
      chain.push(`${status} ${url} -> ${location}`);
      hops++;
      url = location;
      continue;
    }
    body = await r.text();
    break;
  }
  checked++;

  if (status !== 200) failures.push({ oldUrl, why: `ends in ${status}`, chain });
  else if (hops !== 1)
    failures.push({ oldUrl, why: `${hops} hop(s), expected exactly 1`, chain });
  else if (url !== expected)
    failures.push({ oldUrl, why: `landed on ${url}, expected ${expected}`, chain });
  else {
    const fragment = new URL(expected, base).hash.slice(1);
    if (fragment) {
      const ids = [...body.matchAll(/\bid=["']([^"']+)["']/g)].map((match) => match[1]);
      if (!ids.includes(decodeURIComponent(fragment))) {
        failures.push({ oldUrl, why: `missing anchor #${fragment} at ${expected}`, chain });
      }
    }
  }
}

/* A redirect that shadows a real page makes it unreachable, and nothing else
   in the build would notice. */
const shadowed = [...rules.keys()].filter(
  (from) =>
    existsSync(join(DIST, from, 'index.html')) || existsSync(join(DIST, `${from}.html`)),
);
for (const from of shadowed) {
  failures.push({ oldUrl: from, why: 'redirect shadows a real page in the build', chain: [] });
}

server.close();

if (asJson) {
  console.log(JSON.stringify({ checked, failures }, null, 1));
} else {
  console.log(`\nredirects: ${checked} rows checked against ${rules.size} rules`);
  if (failures.length === 0) {
    console.log('  clean — every row reaches a 200 in exactly one hop');
  } else {
    console.log(`\nFAIL — ${failures.length}`);
    for (const f of failures.slice(0, 20)) {
      console.log(`  ${f.oldUrl}: ${f.why}`);
      for (const step of f.chain) console.log(`     ${step}`);
    }
    if (failures.length > 20) console.log(`  …and ${failures.length - 20} more`);
  }
}
process.exitCode = failures.length > 0 ? 1 : 0;

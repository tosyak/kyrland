import { createServer } from 'node:http';
import { readFileSync, existsSync, statSync } from 'node:fs';
import { join, extname } from 'node:path';
const c = JSON.parse(readFileSync('audit-evidence/remediation-stage5/workspaces.json'));
const dist = join(c[process.argv[2] ?? 'after'], 'dist');
const port = Number(process.argv[3] ?? 4380);
createServer((req, res) => {
  if (req.method !== 'GET') {
    res.writeHead(405);
    res.end();
    return;
  }
  let f = join(dist, new URL(req.url, 'http://local').pathname);
  if (existsSync(f) && statSync(f).isDirectory()) f = join(f, 'index.html');
  if (!existsSync(f)) {
    res.writeHead(404);
    res.end('missing');
    return;
  }
  res.setHeader(
    'Content-Type',
    {
      '.html': 'text/html',
      '.js': 'text/javascript',
      '.css': 'text/css',
      '.svg': 'image/svg+xml',
      '.png': 'image/png',
      '.jpg': 'image/jpeg',
      '.avif': 'image/avif',
      '.webp': 'image/webp',
      '.woff2': 'font/woff2',
    }[extname(f)] ?? 'application/octet-stream',
  );
  res.end(readFileSync(f));
}).listen(port, '127.0.0.1', () => console.log(`Serving ${dist} on ${port}`));

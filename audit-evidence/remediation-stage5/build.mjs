import { readFileSync, writeFileSync, cpSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
const root = process.cwd(),
  evidence = resolve('audit-evidence/remediation-stage5');
const config = JSON.parse(readFileSync(join(evidence, 'workspaces.json'), 'utf8'));
for (const name of process.argv[2] ? [process.argv[2]] : ['after', 'fixture']) {
  const cwd = config[name];
  for (const folder of [
    'src/components',
    'src/layouts',
    'src/i18n',
    'src/lib',
    'src/pages',
    'src/integrations',
    'src/styles',
    'scripts',
    'docs',
  ])
    cpSync(join(root, folder), join(cwd, folder), { recursive: true });
  for (const file of [
    'src/content.config.ts',
    'astro.config.mjs',
    'package.json',
    '.github/workflows/ci.yml',
  ])
    cpSync(join(root, file), join(cwd, file));
  const env = {
    ...process.env,
    SITE_URL:
      name === 'fixture'
        ? 'https://stage5-production.netlify.app'
        : name === 'enquiry'
          ? 'http://127.0.0.1:4350'
          : 'http://127.0.0.1:4370',
    PUBLIC_ENQUIRY_ENDPOINT: '/mock-enquiry',
  };
  for (const key of ['CONTEXT', 'NETLIFY', 'DEPLOY_URL', 'DEPLOY_PRIME_URL']) delete env[key];
  if (name === 'fixture') env.CONTEXT = 'production';
  try {
    const r = await promisify(execFile)(
      process.execPath,
      [join(cwd, 'node_modules/astro/astro.js'), 'build'],
      { cwd, env, maxBuffer: 12 * 1024 * 1024 },
    );
    writeFileSync(join(evidence, `build-${name}.log`), r.stdout + r.stderr);
    console.log(name + ' passed');
  } catch (e) {
    writeFileSync(join(evidence, `build-${name}.log`), (e.stdout ?? '') + (e.stderr ?? ''));
    throw e;
  }
}

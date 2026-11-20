import { readFileSync, writeFileSync, cpSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
const root = process.cwd();
const evidence = resolve('audit-evidence/remediation-stage4');
const config = JSON.parse(readFileSync(join(evidence, 'workspaces.json'), 'utf8'));
const results = [];
for (const name of ['baseline', 'production', 'preview', 'browser']) {
  const cwd = config[name];
  for (const folder of [
    'src/components',
    'src/layouts',
    'src/i18n',
    'src/lib',
    'src/pages',
    'src/integrations',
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
  const env = { ...process.env };
  for (const key of [
    'CONTEXT',
    'NETLIFY',
    'DEPLOY_PRIME_URL',
    'DEPLOY_URL',
    'SITE_URL',
    'PUBLIC_ENQUIRY_ENDPOINT',
  ])
    delete env[key];
  if (name === 'baseline') env.SITE_URL = 'https://stage4-check.invalid';
  else if (name === 'browser') {
    env.SITE_URL = 'http://127.0.0.1:4350';
    env.PUBLIC_ENQUIRY_ENDPOINT = '/mock-enquiry';
  } else {
    env.CONTEXT = name === 'production' ? 'production' : 'deploy-preview';
    env.SITE_URL = 'https://stage4-production.netlify.app';
    env.PUBLIC_ENQUIRY_ENDPOINT = '/mock-enquiry';
    if (name === 'preview') env.DEPLOY_PRIME_URL = 'https://stage4-preview.netlify.app';
  }
  const start = Date.now();
  try {
    const { stdout, stderr } = await promisify(execFile)(
      process.execPath,
      [join(cwd, 'node_modules/astro/astro.js'), 'build'],
      { cwd, env, maxBuffer: 12 * 1024 * 1024 },
    );
    writeFileSync(join(evidence, `build-${name}.log`), stdout + stderr);
    results.push({ name, passed: true, seconds: Math.round((Date.now() - start) / 1000) });
    console.log(`${name}: passed`);
  } catch (error) {
    writeFileSync(
      join(evidence, `build-${name}.log`),
      (error.stdout ?? '') + (error.stderr ?? ''),
    );
    throw error;
  }
}
writeFileSync(join(evidence, 'build-matrix.json'), JSON.stringify(results, null, 2) + '\n');

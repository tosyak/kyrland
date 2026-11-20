import { isIP } from 'node:net';

/** Validate an origin, not a page URL. Never include environment values in errors. */
function origin(value, name, published) {
  const fail = () => {
    throw new Error(
      `[build-environment] ${name} must be an absolute ${published ? 'HTTPS public, non-placeholder' : 'HTTP(S)'} origin without credentials, path, query or fragment. See docs/build-environment.md.`,
    );
  };
  if (!value || !/^https?:\/\/[^/?#\\\s]+\/?$/.test(value)) return fail();
  let url;
  try {
    url = new URL(value);
  } catch {
    return fail();
  }
  if (url.username || url.password || url.pathname !== '/') return fail();
  if (published) {
    const host = url.hostname.replace(/\.$/, '');
    const reserved =
      /(^|\.)(localhost|local|internal|test|invalid|example)$|(^|\.)example\.(com|net|org)$/i;
    const placeholder =
      /(^|[.-])(placeholder|your-domain|yourdomain|change-me|changeme)([.-]|$)/i;
    if (
      url.protocol !== 'https:' ||
      isIP(host) ||
      !host.includes('.') ||
      !host.split('.').every((label) => /^[a-z\d](?:[a-z\d-]*[a-z\d])?$/i.test(label)) ||
      reserved.test(host) ||
      placeholder.test(host)
    )
      return fail();
  }
  return url.origin;
}

/** Only CONTEXT selects deployment policy; NODE_ENV=production also means a local build. */
export function resolveBuildEnvironment(env = process.env) {
  const context = env.CONTEXT || 'dev';
  if (
    !['production', 'deploy-preview', 'branch-deploy', 'dev'].includes(context) ||
    (env.NETLIFY === 'true' && !env.CONTEXT)
  ) {
    throw new Error(
      '[build-environment] Set a supported CONTEXT: production, deploy-preview, branch-deploy or dev.',
    );
  }
  const preview = context === 'deploy-preview' || context === 'branch-deploy';
  if (preview) {
    // SITE_URL and Netlify's URL can point at production; neither is a preview fallback.
    const name = env.DEPLOY_PRIME_URL ? 'DEPLOY_PRIME_URL' : 'DEPLOY_URL';
    return { site: origin(env[name], name, true), preview };
  }
  if (context === 'production') {
    return { site: origin(env.SITE_URL, 'SITE_URL (CONTEXT=production)', true), preview };
  }
  return { site: origin(env.SITE_URL || 'http://localhost:4321', 'SITE_URL', false), preview };
}

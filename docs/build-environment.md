# Build origins and preview headers

`src/lib/build-environment.mjs` resolves the origin once for Astro, metadata and
sitemaps. `CONTEXT` selects the deployment policy; `NODE_ENV=production` alone
does not (Astro also uses that mode for local static builds).

| Context                           | Origin precedence                                                                                 | Generated blanket indexing header         |
| --------------------------------- | ------------------------------------------------------------------------------------------------- | ----------------------------------------- |
| `production`                      | Explicit `SITE_URL`, required; no fallback to Netlify `URL` or a legacy domain                    | None                                      |
| `deploy-preview`, `branch-deploy` | `DEPLOY_PRIME_URL`, then `DEPLOY_URL` if the first is empty/missing; ignores `SITE_URL` and `URL` | `X-Robots-Tag: noindex, nofollow` on `/*` |
| `dev` or absent (local / CI)      | `SITE_URL`, otherwise `http://localhost:4321`                                                     | None                                      |

Unknown contexts fail. `NETLIFY=true` without `CONTEXT` fails as well. A present
but invalid higher-priority URL fails instead of silently choosing another one.
All URLs must be absolute origins: no credentials, path, query or fragment.
Deployment contexts require HTTPS and a public DNS hostname; reserved example,
test, invalid, local and IP addresses, plus common placeholder names, are rejected.
Validation does not prove domain ownership or DNS readiness.

Set the approved **production `SITE_URL` in Netlify's production environment,
with Builds scope**. No final business domain is supplied by this repository's
hosting configuration. Netlify supplies `CONTEXT` and deployment URLs itself.
For another host, explicitly set the matching `CONTEXT` and origin variables.
Do not publish a local/CI artifact as production: rebuild with production policy.

These configuration variables are read from **`process.env`** before Astro loads
`.env` files. Export them in the shell or configure them in the hosting/CI build
environment. Copying `SITE_URL` into `.env` alone does not configure Astro's origin.
Existing `PUBLIC_*` application variables keep Astro's usual `.env` handling.

```sh
# Local development; no business origin required.
pnpm run dev

# CI fixture origin, deliberately not deployable production configuration.
SITE_URL=https://ci.invalid pnpm run build

# Local simulations ONLY. These synthetic hosts are never contacted or deployed.
CONTEXT=production SITE_URL=https://production--kyrgyzland-build-test.netlify.app pnpm run build
CONTEXT=deploy-preview DEPLOY_PRIME_URL=https://deploy-preview-42--kyrgyzland-build-test.netlify.app pnpm run build
CONTEXT=branch-deploy DEPLOY_URL=https://branch--kyrgyzland-build-test.netlify.app pnpm run build

# Expected failures, before route generation:
CONTEXT=production SITE_URL= pnpm run build
CONTEXT=production SITE_URL=https://example.com pnpm run build

pnpm run check:build-config
pnpm run check:build-contexts
```

The full context test makes isolated temporary source copies, including a path
with spaces and Cyrillic, runs complete builds and the existing redirect checker,
then removes only its temporary copies. It checks metadata/sitemap origins,
fragments, unchanged security headers, redirects and page-level robots metadata.
It shares installed dependencies and runs builds sequentially; don't run another
Astro build against the same dependency cache concurrently. Set `BUILD_TEST_LOG_DIR`
to retain individual build logs. No audit bypass is used.

`dist/_headers` is generated for each build. Preview noindex is part of its `/*`
rule alongside existing security headers; production has no blanket noindex.
Existing page-specific robots meta tags (including draft pages) are unchanged.
Netlify/Corepack selects pnpm from `package.json#packageManager` (`12.4.1`), with
no competing version in `netlify.toml`. The lockfile is unchanged.

Official references checked 2026-09-22:

- [File-based configuration](https://docs.netlify.com/build/configure-builds/file-based-configuration/): TOML values do not expand shell variables; per-context headers belong in generated `_headers` files.
- [Build environment variables](https://docs.netlify.com/build/configure-builds/environment-variables/): meanings of `CONTEXT`, `DEPLOY_PRIME_URL`, `DEPLOY_URL` and Builds scope.
- [Dependency management](https://docs.netlify.com/build/configure-builds/manage-dependencies/): pnpm version selection via `packageManager`.
- [Astro environment variables](https://docs.astro.build/en/guides/environment-variables/): configuration is evaluated before `.env` loading.

Local tests verify generated artifacts, **not Netlify HTTP responses**. After an
authorized test deployment exists, verify its HTML response headers for preview
and production independently (including a draft page's own robots meta tag).
That hosting verification and the approved production origin remain pending;
this remediation does not deploy the site.
